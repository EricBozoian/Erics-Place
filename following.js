const sources = [
  {
    "n": "NHPR",
    "d": "nhpr.org",
    "u": "https://www.nhpr.org/latest-from-nhpr",
    "c": [
      "News"
    ]
  },
  {
    "n": "AP News",
    "d": "apnews.com",
    "u": "https://apnews.com/",
    "c": [
      "News"
    ]
  },
  {
    "n": "ProPublica",
    "d": "propublica.org",
    "u": "https://www.propublica.org/",
    "f": "https://www.propublica.org/feeds/propublica/main",
    "c": [
      "News"
    ]
  },
  {
    "n": "BBC",
    "d": "bbc.com",
    "u": "https://www.bbc.com",
    "f": "https://feeds.bbci.co.uk/news/rss.xml",
    "aliases": [
      "bbc.co.uk"
    ],
    "c": [
      "News"
    ]
  },
  {
    "n": "Mother Jones",
    "d": "motherjones.com",
    "u": "https://www.motherjones.com/",
    "f": "https://www.motherjones.com/feed/",
    "c": [
      "News"
    ]
  },
  {
    "n": "The Intercept",
    "d": "theintercept.com",
    "u": "https://theintercept.com/",
    "f": "https://theintercept.com/feed/?rss",
    "c": [
      "News"
    ]
  },
  {
    "n": "Wired",
    "d": "wired.com",
    "u": "https://www.wired.com/",
    "f": "https://www.wired.com/feed/rss",
    "c": [
      "News",
      "AI"
    ]
  },
  {
    "n": "404 Media",
    "d": "404media.co",
    "u": "https://www.404media.co/",
    "f": "https://www.404media.co/rss/",
    "c": [
      "News",
      "AI"
    ]
  },
  {
    "n": "Outside Online",
    "d": "outsideonline.com",
    "u": "https://www.outsideonline.com/featured",
    "f": "https://www.outsideonline.com/feed/",
    "c": [
      "News"
    ]
  },
  {
    "n": "Gardening Know How",
    "d": "gardeningknowhow.com",
    "u": "https://www.gardeningknowhow.com/",
    "c": [
      "Gardening"
    ],
    "f": "https://www.gardeningknowhow.com/feeds.xml",
    "maxAgeDays": 365
  },
  {
    "n": "UNH Extension — Yard & Garden",
    "d": "extension.unh.edu",
    "u": "https://extension.unh.edu/agriculture-gardens/yard-garden",
    "q": "(gardening OR garden OR lawn OR plants OR hydroponics)",
    "c": [
      "Gardening",
      "Yard maintenance"
    ],
    "f": "https://extension.unh.edu/blog/feed/Yard-%26-Garden/rss.xml",
    "extraFeeds": [
      "https://extension.unh.edu/blog/feed/Vegetable-Gardening/rss.xml",
      "https://extension.unh.edu/blog/feed/Granite-State-Gardening/rss.xml"
    ],
    "maxAgeDays": 365
  },
  {
    "n": "Savvy Gardening",
    "d": "savvygardening.com",
    "u": "https://savvygardening.com/",
    "f": "https://savvygardening.com/feed/",
    "c": [
      "Gardening"
    ],
    "maxAgeDays": 365
  },
  {
    "n": "Garden Betty",
    "d": "gardenbetty.com",
    "u": "https://gardenbetty.com/",
    "f": "https://gardenbetty.com/feed/",
    "c": [
      "Gardening"
    ],
    "maxAgeDays": 365
  },
  {
    "n": "Lawn Love — Lawn Care",
    "d": "lawnlove.com",
    "u": "https://lawnlove.com/blog/",
    "q": "(lawn OR yard OR landscape)",
    "c": [
      "Yard maintenance"
    ]
  },
  {
    "n": "Family Handyman",
    "d": "familyhandyman.com",
    "u": "https://www.familyhandyman.com/",
    "f": "https://www.familyhandyman.com/feed/",
    "c": [
      "Home repair",
      "Yard maintenance"
    ]
  },
  {
    "n": "This Old House",
    "d": "thisoldhouse.com",
    "u": "https://www.thisoldhouse.com/",
    "c": [
      "Home repair"
    ]
  },
  {
    "n": "CraftGossip",
    "d": "craftgossip.com",
    "u": "https://craftgossip.com/",
    "c": [
      "Crafting"
    ],
    "f": "https://craftgossip.com/feed/"
  },
  {
    "n": "Make: Craft & Design",
    "d": "makezine.com",
    "u": "https://makezine.com/category/craft/",
    "f": "https://makezine.com/category/craft/feed/",
    "q": "(craft OR DIY OR design OR projects)",
    "c": [
      "Crafting"
    ]
  },
  {
    "n": "Fine Woodworking",
    "d": "finewoodworking.com",
    "u": "https://www.finewoodworking.com/section/workshop-tips",
    "c": [
      "Woodworking"
    ],
    "f": "https://www.finewoodworking.com/feed"
  },
  {
    "n": "Popular Woodworking",
    "d": "popularwoodworking.com",
    "u": "https://www.popularwoodworking.com/editors-blog/",
    "aliases": [
      "popularwoodworking.live"
    ],
    "c": [
      "Woodworking"
    ],
    "f": "https://www.popularwoodworking.com/feed/"
  },
  {
    "n": "Rock & Gem — Lapidary",
    "d": "rockngem.com",
    "u": "https://www.rockngem.com/category/lapidary/",
    "q": "(lapidary OR cabbing OR faceting OR polishing OR cutting OR tumbling)",
    "c": [
      "Lapidary"
    ],
    "f": "https://www.rockngem.com/feed/"
  },
  {
    "n": "One Useful Thing",
    "d": "oneusefulthing.org",
    "u": "https://www.oneusefulthing.org/",
    "f": "https://www.oneusefulthing.org/feed",
    "c": [
      "AI"
    ]
  },
  {
    "n": "The Rundown AI",
    "d": "therundown.ai",
    "u": "https://www.therundown.ai/articles",
    "aliases": [
      "therundownai.beehiiv.com"
    ],
    "c": [
      "AI"
    ],
    "f": "https://www.therundown.ai/feed"
  },
  {
    "n": "OpenAI — News & Updates",
    "d": "openai.com",
    "u": "https://openai.com/news/product-releases/",
    "f": "https://openai.com/news/rss.xml",
    "c": [
      "AI"
    ]
  },
  {
    "n": "The Decoder",
    "d": "the-decoder.com",
    "u": "https://the-decoder.com/",
    "c": [
      "AI"
    ],
    "f": "https://the-decoder.com/feed/"
  },
  {
    "n": "PC Gamer",
    "d": "pcgamer.com",
    "u": "https://www.pcgamer.com/news/",
    "f": "https://www.pcgamer.com/rss/",
    "c": [
      "Computer games"
    ]
  },
  {
    "n": "Rock Paper Shotgun",
    "d": "rockpapershotgun.com",
    "u": "https://www.rockpapershotgun.com/",
    "f": "https://www.rockpapershotgun.com/feed/",
    "c": [
      "Computer games"
    ]
  }
];

const selector = document.querySelector('#publisher');
const notice = document.querySelector('#notice');
const refresh = document.querySelector('#refresh');
const filters = [...document.querySelectorAll('[data-topic]')];
const stories = document.querySelector('#stories');
let topic = 'All stories';
const results = Object.create(null);
const state = Object.create(null);
let checkedTime = null;
const key = source => 'erics-place-v1:' + source.n;
const matches = source => topic === 'All stories' || source.c.includes(topic);
const visibleSources = () => sources.filter(s => matches(s) && (!selector.value || selector.value === s.n));

function valid(item, source) {
  try {
    const url = new URL(item.link);
    return url.protocol === 'https:' &&
      (url.hostname === 'news.google.com' || [source.d,...(source.aliases || [])].some(d => url.hostname === d || url.hostname.endsWith('.'+d))) &&
      typeof item.title === 'string' && item.title.trim() && !/^(terms (and|&) conditions|privacy policy|cookie policy|subscribe|contact us)(\s|$)/i.test(item.title) && Number.isFinite(item.date) && (!source.maxAgeDays || item.date >= Date.now()-source.maxAgeDays*86400000);
  } catch { return false; }
}
function updateSelector() {
  selector.replaceChildren(new Option('All sources',''));
  for (const source of sources.filter(matches)) selector.add(new Option(source.n,source.n));
}
function render() {
  const visible = visibleSources();
  const done = visible.filter(s => state[s.n] === 'ok' || state[s.n] === 'error');
  const errors = visible.filter(s => state[s.n] === 'error');
  const good = done.length-errors.length;
  if (refresh.disabled && done.length < visible.length) notice.textContent = 'Checking '+(topic === 'All stories' ? 'headlines' : topic.toLowerCase()+' headlines')+' ('+done.length+' of '+visible.length+' sources)…';
  else if (done.length) notice.textContent = (checkedTime ? 'Checked at '+checkedTime+' · ' : '')+good+' of '+visible.length+' sources updated.' + (errors.length ? ' Temporarily unavailable: '+errors.map(s => s.n).join(', ')+'. Saved articles shown where available.' : '');
  stories.replaceChildren();
  const entries = visible
    .flatMap(s => (results[s.n] || []).map(item => ({...item,source:s.n})));
  const seen = new Set();
  if (!entries.length) {
    stories.textContent = refresh.disabled ? 'Looking for stories…' : 'No live headlines available. Open a publisher below or try Refresh.';
    for (const source of sources.filter(s => matches(s) && (!selector.value || selector.value === s.n))) {
      const row = document.createElement('article');
      const link = document.createElement('a');
      link.href = source.u;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = source.n + ' — browse latest articles';
      row.append(link);
      stories.append(row);
    }
  }
  for (const item of entries.sort((a,b) => b.date-a.date)) {
    if (seen.has(item.link)) continue;
    seen.add(item.link);
    const row = document.createElement('article');
    const meta = document.createElement('div');
    const label = document.createElement('b');
    label.textContent = item.source + (state[item.source] === 'error' ? ' (saved)' : '');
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
selector.onchange = render;
filters.forEach(button => button.onclick = () => {
  topic = button.dataset.topic;
  filters.forEach(b => b.setAttribute('aria-pressed',b === button));
  updateSelector();
  render();
});

function readXml(raw) {
  const xml = new DOMParser().parseFromString(raw,'application/xml');
  return [...xml.querySelectorAll('item, entry')].map(node => ({
    title:node.querySelector('title')?.textContent,
    link:node.querySelector('link[rel="alternate"]')?.getAttribute('href') ||
      node.querySelector('link')?.getAttribute('href') || node.querySelector('link')?.textContent,
    pubDate:node.querySelector('pubDate, published, updated')?.textContent
  }));
}
async function readFeed(source) {
  const query = 'site:'+source.d + (source.q ? ' '+source.q : '');
  const google = 'https://news.google.com/rss/search?q='+encodeURIComponent(query)+'&hl=en-US&gl=US&ceid=US:en';
  const rss = 'https://api.rss2json.com/v1/api.json?rss_url=';
  const xmlReader = 'https://api.allorigins.win/raw?url=';
  const routes = source.f ? [[rss,source.f],[xmlReader,source.f],...(source.extraFeeds || []).flatMap(f => [[rss,f],[xmlReader,f]]),[rss,google],[xmlReader,google]] : [[rss,google],[xmlReader,google]];
  for (const domain of [source.d,...(source.aliases || [])]) {
    if (!source.q && domain === source.d) continue;
    // Broader fallback for publisher sites whose topical search is temporarily empty.
    const fallback = 'https://news.google.com/rss/search?q='+encodeURIComponent('site:'+domain)+'&hl=en-US&gl=US&ceid=US:en';
    routes.push([rss,fallback],[xmlReader,fallback]);
  }
  for (const [endpoint,feed] of routes) {
    try {
      const response = await fetch(endpoint+encodeURIComponent(feed), {cache:'no-store',signal:AbortSignal.timeout(9000)});
      if (!response.ok) continue;
      const items = endpoint === rss ? (await response.json()).items : readXml(await response.text());
      if (!Array.isArray(items)) continue;
      const seen = new Set();
      const rows = items.map(({title,link,pubDate}) => ({
        title:title?.replace(/ - (AP News|The Associated Press|New Hampshire Public Radio|NHPR)$/i,''),
        link, date: Date.parse(pubDate?.replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)$/, '$1T$2Z'))
      })).filter(item => valid(item,source) && !seen.has(item.title) && seen.add(item.title));
      if (rows.length) return rows.sort((a,b) => b.date-a.date).slice(0,source.n === 'NHPR' || source.n === 'AP News' ? 10 : 6);
    } catch { /* Try another feed reader. */ }
  }
  throw Error('Feed unavailable');
}

async function update() {
  if (refresh.disabled) return;
  refresh.disabled = true;
  checkedTime = null;
  for (const source of sources) state[source.n] = 'pending';
  const queue = [...sources];
  // Start the selected topic first, and prioritize gardening sources on the initial load.
  queue.sort((a,b) => Number(b.c.includes('Gardening'))-Number(a.c.includes('Gardening')));
  render();
  async function load(source) {
    try {
      results[source.n] = await readFeed(source);
      try { localStorage.setItem(key(source), JSON.stringify(results[source.n])); } catch {}
      state[source.n] = 'ok';
    } catch { state[source.n] = 'error'; }
    render();
  }
  await Promise.all(Array.from({length:5}, async () => {
    while (queue.length) {
      const i = queue.findIndex(matches);
      await load(queue.splice(i < 0 ? 0 : i,1)[0]);
    }
  }));
  checkedTime = new Date().toLocaleTimeString();
  refresh.disabled = false;
  render();
}
for (const source of sources) {
  try { results[source.n] = JSON.parse(localStorage.getItem(key(source)) || '[]').filter(item => valid(item,source)); } catch {}
}
updateSelector();
render();
refresh.onclick = update;
update();
setInterval(() => { if (!document.hidden) update(); }, 900000);
window.addEventListener('pageshow', e => { if (e.persisted) update(); });
