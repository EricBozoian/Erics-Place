(() => {
  const repo = 'EricBozoian/Erics-Place';
  const web = 'https://github.com/' + repo + '/issues';
  const api = 'https://api.github.com/repos/' + repo + '/issues';
  const paper = {number:1, title:'Into the Digital Wilderness'};
  const date = value => new Date(value).toLocaleString([], {dateStyle:'medium', timeStyle:'short'});
  const owner = user => user?.id === 181126296;
  const name = user => owner(user) ? 'Eric' : '@' + (user?.login || 'deleted');
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function external(text, href) {
    const a = el('a', text);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  function button(text, fn) {
    const b = el('button', text);
    b.onclick = fn;
    return b;
  }
  async function list(path) {
    const items = [];
    let url = api + path + 'per_page=100';
    for (let page = 1; ; page++) {
      const response = await fetch(url + '&page=' + page, {cache:'no-store', signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw Error('Unable to load');
      items.push(...await response.json());
      if (!response.headers.get('link')?.includes('rel="next"')) return items;
    }
  }

  function compose(host, number, parent) {
    if (host.childElementCount) { host.querySelector('textarea').focus(); return; }
    const url = web + '/' + number;
    const input = el('textarea');
    input.placeholder = parent ? 'Reply to ' + name(parent.user) : 'Add a comment…';
    input.setAttribute('aria-label', input.placeholder);
    input.maxLength = 60000;
    const prefix = parent ? 'Reply to ' + url + '#issuecomment-' + parent.id + '\n\n' : '';
    const note = el('p','Your draft stays here until you copy it, paste it into GitHub and click Comment. Posts are public.');
    const open = external('Open GitHub ↗', url + '#issuecomment-new');
    const copy = button('Copy & continue to GitHub ↗', async () => {
      if (!input.value.trim()) { input.focus(); return; }
      const message = prefix + input.value.trim();
      try {
        await navigator.clipboard.writeText(message);
        note.textContent = 'Copied. Paste into the GitHub comment box and click Comment. Return here and refresh comments.';
        window.open(open.href, '_blank', 'noopener,noreferrer');
      } catch {
        const manual = el('textarea');
        manual.value = message;
        manual.readOnly = true;
        manual.setAttribute('aria-label','Text to copy');
        note.replaceChildren('Copy the text below, including any reply link, then paste it on GitHub.',manual);
        manual.select();
      }
    });
    host.append(input,copy,button('Cancel',()=>host.replaceChildren()),note,open);
    input.focus();
  }

  function displayComments(root, comments, number) {
    const branches = new Map();
    root.replaceChildren();
    if (!comments.length) root.append(el('p','No comments yet. Be the first to join in.'));
    for (const c of comments) {
      const body = c.body || '';
      const prefix = 'Reply to ' + web + '/' + number + '#issuecomment-';
      const first = body.split('\n',1)[0].trim();
      const parent = first.startsWith(prefix) && branches.get(first.slice(prefix.length));
      const row = el('div', '', 'comment');
      const author = el('strong', name(c.user) + (parent || owner(c.user) ? ' replied' : ''), owner(c.user) ? 'owner' : '');
      const stamp = external(date(c.created_at), web + '/' + number + '#issuecomment-' + c.id);
      const draft = el('div','','draft');
      const children = el('div','','children');
      const collapse = button('Hide replies', () => {
        children.hidden = !children.hidden;
        collapse.textContent = children.hidden ? 'Show replies' : 'Hide replies';
      });
      collapse.hidden = true;
      if (parent) parent.collapse.hidden = false;
      const depth = parent ? parent.depth + 1 : 0;
      if (depth > 4) row.classList.add('deep');
      row.append(author,' · ',stamp,el('p',parent ? body.slice(first.length).trim() : body,'message'),
        button('Reply',()=>compose(draft,number,c)),collapse,draft,children);
      (parent ? parent.children : root).append(row);
      branches.set(String(c.id),{children,collapse,depth});
    }
  }

  function discussion(host, number) {
    const root = el('div');
    const draft = el('div','','draft');
    const status = el('p','Loading comments…');
    status.setAttribute('role','status');
    const refresh = button('Refresh comments', load);
    const direct = external('Comment on GitHub ↗', web + '/' + number + '#issuecomment-new');
    host.replaceChildren(button('Write a comment',()=>compose(draft,number)),refresh,draft,status,root,direct);
    async function load() {
      refresh.disabled = true;
      try {
        const comments = await list('/' + number + '/comments?');
        if (root.querySelector('.draft textarea')) {
          status.textContent = 'Finish or cancel your reply before refreshing.';
          return;
        }
        displayComments(root,comments,number);
        status.textContent = comments.length + ' comment' + (comments.length === 1 ? '' : 's') + ' · Sign in on GitHub to post publicly.';
      } catch {
        status.textContent = 'Couldn’t refresh comments. You can still read and post on GitHub.';
      } finally { refresh.disabled = false; }
    }
    load();
  }

  const home = document.querySelector('#comments .conversation');
  if (home) return discussion(home,1);
  const topics = document.querySelector('#topics');
  const thread = document.querySelector('#thread');
  const reload = document.querySelector('#reload');
  let all = [paper];
  function select() {
    const topic = all.find(t => '#' + t.number === location.hash) || all[0];
    for (const link of topics.querySelectorAll('a')) link.setAttribute('aria-current',String(link.hash === '#' + topic.number));
    thread.replaceChildren(el('h2',topic.title));
    if (topic.number === 1) {
      const link = el('a','Read the original essay →');
      link.href = 'index.html#paper';
      thread.append(link);
    } else {
      thread.append(el('p',name(topic.user) + ' · ' + date(topic.created_at)), el('p',topic.body,'message'));
    }
    const host = el('div','','conversation');
    thread.append(host);
    discussion(host,topic.number);
  }
  async function loadTopics() {
    reload.disabled = true;
    try {
      const data = await list('?state=open&sort=updated&direction=desc&');
      all = data.filter(t => !t.pull_request && /^\[Forum\]\s*\S/i.test(t.title))
        .map(t => ({...t,title:t.title.replace(/^\[Forum\]\s*/i,'')}));
      all.push(paper);
      topics.replaceChildren();
    } catch {
      topics.replaceChildren(el('p','Couldn’t refresh topics. Open threads on GitHub for the full list.'));
    }
    for (const topic of all) {
      const a = el('a',topic.title);
      a.href = '#' + topic.number;
      a.append(el('small',topic.number === 1 ? 'Eric’s paper' : name(topic.user) + ' · ' + topic.comments + ' comments'));
      topics.append(a);
    }
    reload.disabled = false;
    select();
  }
  reload.onclick = loadTopics;
  window.addEventListener('hashchange',select);
  loadTopics();
})();
