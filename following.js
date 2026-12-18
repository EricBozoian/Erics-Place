const publishers = {NHPR:'nhpr.org', 'AP News':'apnews.com'};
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
    return url.protocol === 'https:' && ['news.google.com',domain,'www.'+domain].includes(url.hostname)
      && typeof item.title === 'string' && item.title.trim() && Number.isFinite(item.date);
  } catch { return false; }
}

function render() {
  stories.replaceChildren();
  const entries = Object.entries(results).flatMap(([source,items]) =>
    filter === 'All stories' || source === filter ? items.map(item => ({...item,source})) : []);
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
  filters.forEach(b => b.setAttribute('aria-pressed',b === button));
  render();
});

async function readFeed(domain) {
  const feed = 'https://news.google.com/rss/search?q=site%3A'+domain+'&hl=en-US&gl=US&ceid=US:en';
  const encoded = encodeURIComponent(feed);
  for (const endpoint of ['https://api.rss2json.com/v1/api.json?rss_url=', 'https://api.allorigins.win/raw?url=']) {
    try {
      const response = await fetch(endpoint+encoded, {cache:'no-store',signal:AbortSignal.timeout(9000)});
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
  await Promise.all(Object.entries(publishers).map(async ([source,domain]) => {
    try {
      results[source] = await readFeed(domain);
      render();
      try { localStorage.setItem(key(source), JSON.stringify(results[source])); } catch {}
    } catch {
      errors.push(source + (results[source]?.length ? ' showing saved headlines.' : ' unavailable. See publisher links below.'));
    }
  }));
  notice.textContent = 'Checked at ' + new Date().toLocaleTimeString() + ' · Refreshes every 15 minutes. ' + errors.join(' ');
  refresh.disabled = false;
}
for (const [source,domain] of Object.entries(publishers)) {
  try { results[source] = JSON.parse(localStorage.getItem(key(source)) || '[]').filter(item => valid(item,domain)); } catch {}
}
render();
refresh.onclick = update;
update();
setInterval(() => { if (!document.hidden) update(); }, 900000);
window.addEventListener('pageshow', e => { if (e.persisted) update(); });
