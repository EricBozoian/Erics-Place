const bookmarks = {
  'ProPublica':'propublica.org', 'BBC':'bbc.com', 'Mother Jones':'motherjones.com',
  'The Intercept':'theintercept.com', 'Wired':'wired.com', 'Outside Online':'outsideonline.com',
  'GearJunkie':'gearjunkie.com', '404 Media':'404media.co'
};
const publishers = {NHPR:'nhpr.org', 'AP News':'apnews.com', ...bookmarks};
const selector = document.querySelector('#publisher');
for (const [name,domain] of Object.entries(bookmarks)) {
  selector.add(new Option(name,name));
  const link = [...document.querySelectorAll('aside a')].find(a => a.hostname.replace(/^www\./,'') === domain);
  if (link) link.prepend('★ ');
}
selector.onchange = render;
const notice = document.querySelector('#notice');
const refresh = document.querySelector('#refresh');
const filters = document.querySelectorAll('.filters button');
const stories = document.querySelector('#stories');
let filter = 'All stories';
const results = {};
const key = source => 'erics-place-v1:' + source;

function valid(item, domain) {
  try {
    const url = new URL(item.link);
    return url.protocol === 'https:' && (['news.google.com',domain,'www.'+domain].includes(url.hostname) || (domain === 'bbc.com' && url.hostname === 'www.bbc.co.uk'))
      && typeof item.title === 'string' && item.title.trim() && Number.isFinite(item.date);
  } catch { return false; }
}

function render() {
  stories.replaceChildren();
  const entries = Object.entries(results).flatMap(([source,items]) =>
    filter === 'All stories' || source === filter ||
    (filter === 'My Bookmarks' && source in bookmarks && (!selector.value || selector.value === source)) ? items.map(item => ({...item,source})) : []);
  if (!entries.length) stories.textContent = refresh.disabled ? 'Looking for stories…' : 'No headlines available for this filter. Try Refresh or open the bookmark.';
  for (const item of entries.sort((a,b) => b.date-a.date)) {
    const row = document.createElement('article');
    const meta = document.createElement('div');
    const label = document.createElement('b');
    label.textContent = item.source;
    meta.append(label, '  ·  ' + new Date(item.date).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}));
    const link = document.createElement('a');
    link.href = item.link;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.title;
    row.append(meta,link);
    stories.append(row);
  }
}
filters.forEach(button => button.onclick = () => {
  filter = button.textContent;
  selector.hidden = filter !== 'My Bookmarks';
  selector.value = '';
  filters.forEach(b => b.setAttribute('aria-pressed',b === button));
  render();
});

const directFeeds = {
  'bbc.com':'https://feeds.bbci.co.uk/news/rss.xml',
  'propublica.org':'https://www.propublica.org/feeds/propublica/main',
  'motherjones.com':'https://www.motherjones.com/feed/',
  'theintercept.com':'https://theintercept.com/feed/?rss',
  'wired.com':'https://www.wired.com/feed/rss',
  'outsideonline.com':'https://www.outsideonline.com/feed/',
  'gearjunkie.com':'https://gearjunkie.com/feed',
  '404media.co':'https://www.404media.co/rss/'
};
async function readFeed(domain) {
  const feed = 'https://news.google.com/rss/search?q=site%3A'+domain+'&hl=en-US&gl=US&ceid=US:en';
  const rss = 'https://api.rss2json.com/v1/api.json?rss_url=';
  const xmlReader = 'https://api.allorigins.win/raw?url=';
  const direct = directFeeds[domain];
  const routes = direct ? [[rss,direct],[rss,feed],[xmlReader,direct]] : [[rss,feed],[xmlReader,feed]];
  for (const [endpoint,source] of routes) {
    try {
      const response = await fetch(endpoint+encodeURIComponent(source), {cache:'no-store',signal:AbortSignal.timeout(14000)});
      if (!response.ok) continue;
      let items;
      if (endpoint.includes('rss2json')) {
        items = (await response.json()).items;
      } else {
        const xml = new DOMParser().parseFromString(await response.text(),'application/xml');
        items = [...xml.querySelectorAll('item')].map(node => ({
          link:node.querySelector('link')?.textContent,
          title:node.querySelector('title')?.textContent,
          pubDate:node.querySelector('pubDate')?.textContent
        }));
      }
      const seen = new Set();
      const rows = items.map(({title,link,pubDate}) => ({
        title:title?.replace(/ - (AP News|The Associated Press|New Hampshire Public Radio|NHPR)$/i,''),
        link, date: Date.parse(pubDate?.replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)$/, '$1T$2Z'))
      })).filter(item => valid(item,domain) && !seen.has(item.title) && seen.add(item.title));
      if (rows.length) return rows.sort((a,b) => b.date-a.date).slice(0,10);
    } catch { /* Try the other feed reader. */ }
  }
  throw Error('Feed unavailable');
}

async function update() {
  if (refresh.disabled) return;
  refresh.disabled = true;
  notice.textContent = 'Checking for headlines…';
  const errors = [];
  const queue = Object.entries(publishers);
  async function load([source,domain]) {
    try {
      results[source] = (await readFeed(domain)).slice(0, source in bookmarks ? 4 : 10);
      render();
      try { localStorage.setItem(key(source), JSON.stringify(results[source])); } catch {}
    } catch {
      errors.push(source);
    }
  }
  await Promise.all(Array.from({length:4}, async () => {
    while (queue.length) await load(queue.shift());
  }));
  notice.textContent = 'Checked at ' + new Date().toLocaleTimeString() + ' · Refreshes every 15 minutes. ' + (errors.length ? 'Could not update ' + errors.join(', ') + '. Saved stories shown where available.' : '');
  refresh.disabled = false;
  render();
}
for (const [source,domain] of Object.entries(publishers)) {
  try { results[source] = JSON.parse(localStorage.getItem(key(source)) || '[]').filter(item => valid(item,domain)); } catch {}
}
render();
refresh.onclick = update;
update();
setInterval(() => { if (!document.hidden) update(); }, 900000);
window.addEventListener('pageshow', e => { if (e.persisted) update(); });
