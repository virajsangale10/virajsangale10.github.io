/* ============================================================
   Apps — every window's content lives here
   ============================================================ */
const P = window.PROFILE;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const avatarHTML = (cls = '') => `<div class="avatar ${cls}">${P.avatar ? `<img src="${esc(P.avatar)}" alt="">` : esc(P.initials)}</div>`;
const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const firstName = (P.name || '').split(' ')[0] || 'there';
const shortUrl = u => (u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

const DESKTOP_ITEMS = [
  { label: 'Projects', icon: FILE.folder, kind: 'Folder', open: () => WM.open('files', { loc: 'projects' }) },
  { label: 'Resume.pdf', icon: FILE.pdf, kind: 'PDF Document', open: () => WM.open('resume') },
  { label: 'ReadMe.txt', icon: FILE.txt, kind: 'Plain Text', open: () => WM.open('readme') },
];

const WALLPAPERS = [
  { id: '1', name: 'Hills' },
  { id: '2', name: 'Flow' },
  { id: '3', name: 'Dunes' },
  { id: '4', name: 'Night' },
];

const APPS = {
  files:    { title: 'Files', icon: 'files', width: 900, height: 600, custom: true, minWidth: 480, render: renderFiles },
  about:    { title: 'About Me', icon: 'about', width: 340, height: 500, resizable: false, render: renderAbout },
  notes:    { title: 'Notes', icon: 'notes', width: 780, height: 500, custom: true, minWidth: 460, render: renderNotes },
  terminal: { title: 'Terminal', icon: 'terminal', width: 680, height: 430, cls: 'terminal-win', render: renderTerminal },
  contact:  { title: 'New Message', dockLabel: 'Mail', icon: 'contact', width: 620, height: 500, custom: true, render: renderContact },
  resume:   { title: 'Resume.pdf', dockLabel: 'Resume', icon: 'resume', width: 740, height: 660, custom: true, minWidth: 420, render: renderResume },
  settings: { title: 'Settings', icon: 'settings', width: 720, height: 480, custom: true, minWidth: 560, render: renderSettings },
  readme:   { title: 'ReadMe.txt', icon: 'txt', width: 520, height: 440, render: renderReadme },
  trash:    { title: 'Trash', icon: 'trash', width: 560, height: 360, render: renderTrash },
  instagram: { title: '@' + (P.instagram?.handle || ''), dockLabel: 'Instagram', icon: 'instagram', width: 440, height: 640, minWidth: 360, render: renderInstagram },
  github:   { title: 'GitHub', icon: 'github', link: () => P.links.github },
  linkedin: { title: 'LinkedIn', icon: 'linkedin', link: () => P.links.linkedin },
};

/* ============================================================
   Files
   ============================================================ */
function renderFiles(body, win, args) {
  const sb = (loc, g, label) => `<div class="sb-item" data-loc="${loc}">${G[g]}<span>${label}</span></div>`;
  body.innerHTML = `
    <div class="finder">
      <aside class="sidebar">
        <div class="sb-top" data-drag></div>
        <div class="sb-group">Favorites</div>
        ${sb('projects', 'folder', 'Projects')}${sb('about', 'person', 'About Me')}${sb('skills', 'star', 'Skills')}${sb('experience', 'briefcase', 'Experience')}${sb('resume', 'doc', 'Resume')}
        <div class="sb-group">Locations</div>
        ${sb('desktop', 'monitor', 'Desktop')}${sb('trash', 'trash', 'Trash')}
      </aside>
      <section class="f-main">
        <div class="toolbar">
          <button class="tb-btn back" title="Back">${G.chevL}</button>
          <button class="tb-btn fwd" title="Forward">${G.chevR}</button>
          <div class="tb-title"></div>
          <div class="tb-spacer"></div>
          <div class="seg"><button data-view="grid" title="Icons">${G.grid}</button><button data-view="list" title="List">${G.list}</button></div>
          <input class="tb-search" placeholder="Search" spellcheck="false">
        </div>
        <div class="f-content"></div>
        <div class="statusbar"></div>
      </section>
    </div>`;

  const $q = s => body.querySelector(s);
  const content = $q('.f-content');
  const TITLES = { projects: 'Projects', skills: 'Skills', experience: 'Experience', desktop: 'Desktop' };
  let hist = [], hi = -1, view = 'grid', cur = 'projects', items = [];

  function go(loc, push = true) {
    if (['about', 'resume', 'trash'].includes(loc)) return WM.open(loc);
    if (push) { hist = hist.slice(0, hi + 1); hist.push(loc); hi = hist.length - 1; }
    cur = loc;
    $q('.tb-search').value = '';
    draw();
    content.scrollTop = 0;
  }

  function listFor(loc) {
    if (loc === 'projects') return P.projects.map(p => ({ name: p.name, icon: FILE.folder, kind: 'Folder', date: p.year || '—', open: () => go('project:' + p.id) }));
    if (loc === 'desktop') return DESKTOP_ITEMS.map(d => ({ name: d.label, icon: d.icon, kind: d.kind, date: '—', open: d.open }));
    return null;
  }

  function itemsHTML(list) {
    if (!list.length) return `<div class="muted" style="text-align:center;padding:40px">No items</div>`;
    if (view === 'grid') {
      return `<div class="f-grid">${list.map((it, i) => `<div class="f-item" data-i="${i}"><div class="f-ic">${it.icon}</div><span>${esc(it.name)}</span></div>`).join('')}</div>`;
    }
    return `<table class="f-list"><thead><tr><th>Name</th><th>Date</th><th>Kind</th></tr></thead><tbody>${list.map((it, i) =>
      `<tr class="f-row" data-i="${i}"><td><span class="li-ic">${it.icon}</span>${esc(it.name)}</td><td>${esc(it.date)}</td><td>${esc(it.kind)}</td></tr>`).join('')}</tbody></table>`;
  }

  function projectHTML(p) {
    const btn = (href, icon, label, cls) => `<a class="pl-btn ${cls}" href="${esc(href)}" target="_blank" rel="noopener">${icon}<span><b>${label}</b><small>${esc(shortUrl(href))}</small></span></a>`;
    return `<div class="pl-bar">
        ${p.live ? btn(p.live, G.link, 'Open live demo', 'demo') : ''}
        ${p.code ? btn(p.code, G.code, 'GitHub repo', 'repo') : ''}
        ${p.live || p.code ? '' : '<div class="pl-note">Company products: no public demo or code to share.</div>'}
      </div>
      <div class="rd"><div class="rd-head">${G.doc} README.md</div><div class="rd-body md"><p class="muted">Loading…</p></div></div>`;
  }

  async function loadReadme(p) {
    const box = content.querySelector('.rd-body');
    const ctx = { repo: p.code };
    const show = md => { box.innerHTML = Markdown.render(md, ctx); };
    let local = '';
    try {
      const r = await fetch(p.readme);
      if (!r.ok) throw new Error(r.status);
      local = await r.text();
      if (!box.isConnected) return;
      show(local);
    } catch (err) {
      if (box.isConnected) box.innerHTML = `<p>The README couldn't load.${p.code ? ` <a href="${esc(p.code)}#readme" target="_blank" rel="noopener">Read it on GitHub</a>.` : ''}</p>`;
    }
    if (!p.code) return;
    // Use GitHub's version if it is newer and the visitor hasn't started scrolling
    try {
      const r = await fetch(p.code.replace('https://github.com/', 'https://raw.githubusercontent.com/') + '/main/README.md');
      const md = r.ok ? await r.text() : '';
      const same = md.replace(/\r/g, '') === local.replace(/\r/g, '');
      if (md && !same && box.isConnected && content.scrollTop < 10) show(md);
    } catch (err) { /* offline or blocked: keep the saved copy */ }
  }

  function skillsHTML(q) {
    return Object.entries(P.skills).map(([cat, list]) => {
      const l = list.filter(s => s.toLowerCase().includes(q));
      if (!l.length) return '';
      return `<div class="sk-group"><div class="sk-head"><span>${esc(cat)}</span><span>${l.length}</span></div>
        <div class="f-grid">${l.map(s => `<div class="f-item"><div class="sk-ic" style="--h:${hue(s)}">${esc(s.slice(0, 2))}</div><span>${esc(s)}</span></div>`).join('')}</div></div>`;
    }).join('') || `<div class="muted" style="text-align:center;padding:40px">No matches</div>`;
  }

  function experienceHTML() {
    return `<div class="tl">
      <div class="tl-h">Work</div>
      ${P.experience.map(e => `<div class="tl-item"><div class="tl-dot"></div><div class="tl-card">
        <div class="tl-top"><b>${esc(e.role)}</b><span class="muted">${esc(e.period)}</span></div>
        <div class="muted">${esc(e.org)}</div>
        ${e.points?.length ? `<ul>${e.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      </div></div>`).join('')}
      ${P.leadership?.length ? `<div class="tl-h gap">Leadership</div>${P.leadership.map(e => `<div class="tl-item"><div class="tl-dot lead"></div><div class="tl-card">
        <div class="tl-top"><b>${esc(e.role)}</b><span class="muted">${esc(e.period)}</span></div>
        <div class="muted">${esc(e.org)}</div>
        ${e.points?.length ? `<ul>${e.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      </div></div>`).join('')}` : ''}
      ${P.education?.length ? `<div class="tl-h gap">Education</div>${P.education.map(e => `<div class="tl-item"><div class="tl-dot alt"></div><div class="tl-card">
        <div class="tl-top"><b>${esc(e.degree)}</b><span class="muted">${esc(e.period)}</span></div><div class="muted">${esc(e.school)}</div>
      </div></div>`).join('')}` : ''}
    </div>`;
  }

  function draw() {
    const q = $q('.tb-search').value.trim().toLowerCase();
    const proj = cur.startsWith('project:') ? P.projects.find(p => 'project:' + p.id === cur) : null;
    const name = proj ? proj.name : TITLES[cur];
    $q('.tb-title').textContent = name;
    win.setTitle(name);
    body.querySelectorAll('.sb-item').forEach(s => s.classList.toggle('active', s.dataset.loc === (proj ? 'projects' : cur)));
    $q('.back').disabled = hi <= 0;
    $q('.fwd').disabled = hi >= hist.length - 1;
    const list = listFor(cur);
    $q('.seg').style.visibility = list ? '' : 'hidden';
    $q('.tb-search').style.visibility = proj || cur === 'experience' ? 'hidden' : '';
    body.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.view === view));
    content.style.padding = list && view === 'list' ? '6px 10px' : '';

    let status;
    if (proj) {
      content.innerHTML = projectHTML(proj);
      content.style.padding = '0';
      loadReadme(proj);
      status = `<span class="crumb">${G.folder} Projects</span> › <span class="crumb">${G.folder} ${esc(proj.name)}</span>`;
    } else if (cur === 'skills') {
      content.innerHTML = skillsHTML(q);
      status = `${Object.values(P.skills).flat().length} items`;
    } else if (cur === 'experience') {
      content.innerHTML = experienceHTML();
      status = `${P.experience.length + (P.leadership?.length || 0) + (P.education?.length || 0)} items`;
    } else {
      items = list.filter(i => i.name.toLowerCase().includes(q));
      content.innerHTML = itemsHTML(items);
      status = `${items.length} item${items.length === 1 ? '' : 's'}`;
    }
    $q('.statusbar').innerHTML = `<div style="margin:auto;display:flex;align-items:center;gap:4px">${status}</div>`;
  }

  body.querySelector('.sidebar').addEventListener('click', e => { const s = e.target.closest('.sb-item'); if (s) go(s.dataset.loc); });
  $q('.back').onclick = () => { if (hi > 0) { hi--; cur = hist[hi]; draw(); content.scrollTop = 0; } };
  $q('.fwd').onclick = () => { if (hi < hist.length - 1) { hi++; cur = hist[hi]; draw(); content.scrollTop = 0; } };
  $q('.seg').onclick = e => { const b = e.target.closest('button'); if (b) { view = b.dataset.view; draw(); } };
  $q('.tb-search').oninput = draw;
  content.addEventListener('click', e => {
    content.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
    const it = e.target.closest('.f-item, .f-row');
    if (it) it.classList.add('sel');
    // Phones: a single tap opens (no double-click on touch)
    if (it && document.body.classList.contains('mobile') && it.dataset.i && items[+it.dataset.i]) items[+it.dataset.i].open();
  });
  content.addEventListener('dblclick', e => {
    const it = e.target.closest('[data-i]');
    if (it && items[+it.dataset.i]) items[+it.dataset.i].open();
  });
  win.onArgs = a => a.loc && go(a.loc);
  go(args.loc || 'projects');
}

/* ============================================================
   About Me
   ============================================================ */
function renderAbout(body) {
  const focus = Object.values(P.skills).flat().slice(0, 3).join(', ');
  body.innerHTML = `
    <div class="about">
      ${avatarHTML('xl')}
      <h1>${esc(P.name)}</h1>
      <div class="muted">${esc(P.title)}</div>
      <div class="status-pill"><i></i>${esc(P.status)}</div>
      <dl class="about-rows">
        <dt>Location</dt><dd>${esc(P.location)}</dd>
        <dt>Email</dt><dd>${esc(P.email)}</dd>
        ${P.phone ? `<dt>Phone</dt><dd>${esc(P.phone)}</dd>` : ''}
        <dt>Focus</dt><dd>${esc(focus)}</dd>
        <dt>Projects</dt><dd>${P.projects.length}</dd>
      </dl>
      <p class="about-bio">${esc(P.bio.split(/(?<=\.)\s/)[0])}</p>
      <div class="about-btns">
        <button class="btn" data-a="more">More Info…</button>
        <button class="btn primary" data-a="mail">Contact</button>
      </div>
      <div class="muted tiny">© ${new Date().getFullYear()} ${esc(P.name)}</div>
    </div>`;
  body.querySelector('.about-btns').onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'more') WM.open('files', { loc: 'experience' });
    if (a === 'mail') WM.open('contact');
  };
}

/* ============================================================
   Terminal
   ============================================================ */
function renderTerminal(body, win) {
  body.innerHTML = `<div class="term"><div class="term-out"></div><div class="term-line"><span class="t-prompt"></span><input class="term-in" spellcheck="false" autocomplete="off" autocapitalize="off"></div></div>`;
  const term = body.querySelector('.term'), out = body.querySelector('.term-out'), input = body.querySelector('.term-in');
  const user = (firstName || 'guest').toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest';
  let cwd = '~';
  const promptHTML = () => `<span class="t-user">guest@${esc(user)}</span> <span class="t-dir">${cwd}</span> %`;
  const setPrompt = () => body.querySelector('.t-prompt').innerHTML = promptHTML();
  const print = (html, cls = '') => {
    const d = document.createElement('div');
    d.className = 't-row ' + cls;
    d.innerHTML = html;
    out.appendChild(d);
    term.scrollTop = term.scrollHeight;
  };
  const hist = [];
  let hp = 0;

  const FILES = { '~': ['projects/', 'skills.txt', 'experience.txt', 'contact.txt', 'resume.pdf', 'readme.txt'] };
  const projById = id => P.projects.find(p => p.id === id.replace(/\/$/, '').toLowerCase());
  const CAT = {
    'skills.txt': () => Object.entries(P.skills).map(([c, l]) => `<span class="t-acc">${esc(c.padEnd(11))}</span>${esc(l.join(', '))}`).join('\n'),
    'experience.txt': () => P.experience.map(e => `<span class="t-acc">${esc(e.role)}</span> @ ${esc(e.org)} <span class="t-dim">(${esc(e.period)})</span>${(e.points || []).map(p => `\n  • ${esc(p)}`).join('')}`).join('\n\n'),
    'contact.txt': () => [`email     ${esc(P.email)}`, ...(P.phone ? [`phone     ${esc(P.phone)}`] : []),`github    ${esc(shortUrl(P.links.github))}`, `linkedin  ${esc(shortUrl(P.links.linkedin))}`].join('\n'),
    'readme.txt': () => esc(P.readme),
    'resume.pdf': () => { WM.open('resume'); return '<span class="t-dim">Binary file — opened it in Resume instead.</span>'; },
  };

  const CMDS = {
    help: () => [
      '<span class="t-acc">Available commands</span>',
      ...[
        ['whoami', 'who I am'], ['about', 'a short bio'], ['ls', 'list files'], ['cd <dir>', 'change directory'],
        ['cat <file>', 'print a file'], ['open <name>', 'open a project, file or app'], ['projects', 'list my projects'],
        ['skills', 'what I work with'], ['experience', 'where I\'ve worked'], ['contact', 'how to reach me'],
        ['neofetch', 'system info'], ['theme dark|light', 'switch appearance'], ['clear', 'clear the screen'], ['exit', 'close Terminal'],
      ].map(([c, d]) => `  <span class="t-key">${esc(c.padEnd(18))}</span>${esc(d)}`),
    ].join('\n'),
    whoami: () => `${esc(P.name)} — ${esc(P.title)}`,
    about: () => esc(P.bio),
    pwd: () => cwd === '~' ? `/Users/${esc(user)}` : `/Users/${esc(user)}/projects`,
    ls: arg => {
      const dir = (arg || '').replace(/\/$/, '');
      if (cwd === '~/projects' || dir === 'projects') return P.projects.map(p => `<span class="t-dir">${esc(p.id)}/</span>`).join('  ');
      if (dir && cwd === '~' && !FILES['~'].includes(dir)) return `<span class="t-err">ls: ${esc(dir)}: No such file or directory</span>`;
      return FILES['~'].map(f => f.endsWith('/') ? `<span class="t-dir">${f}</span>` : f).join('  ');
    },
    cd: arg => {
      const a = (arg || '~').replace(/\/$/, '');
      if (a === '~' || a === '..' || a === '/') cwd = '~';
      else if (a === 'projects' && cwd === '~') cwd = '~/projects';
      else if (cwd === '~/projects' && projById(a)) { open(a); return `<span class="t-dim">Opened ${esc(projById(a).name)} in Files.</span>`; }
      else return `<span class="t-err">cd: no such directory: ${esc(a)}</span>`;
      setPrompt();
    },
    cat: arg => {
      if (!arg) return '<span class="t-err">usage: cat &lt;file&gt;</span>';
      const f = CAT[arg.toLowerCase()];
      return f ? f() : `<span class="t-err">cat: ${esc(arg)}: No such file or directory</span>`;
    },
    open: arg => open(arg),
    projects: () => P.projects.map(p => `<span class="t-dir">${esc(p.id.padEnd(14))}</span>${esc(p.tagline)}`).join('\n') + '\n<span class="t-dim">Tip: open &lt;name&gt; to see a project.</span>',
    skills: () => CAT['skills.txt'](),
    experience: () => CAT['experience.txt'](),
    contact: () => CAT['contact.txt'](),
    resume: () => { WM.open('resume'); return '<span class="t-dim">Opening Resume…</span>'; },
    neofetch: () => {
      const art = ['   ╭─────────╮ ', '   │ ▸_      │ ', '   │         │ ', '   ╰────┬────╯ ', '      ──┴──    ', '               ', '               '];
      const info = [
        `<span class="t-user">guest@${esc(user)}</span>`,
        '<span class="t-dim">────────────────</span>',
        `<span class="t-acc">Name</span>     ${esc(P.name)}`,
        `<span class="t-acc">Role</span>     ${esc(P.title)}`,
        `<span class="t-acc">Location</span> ${esc(P.location)}`,
        `<span class="t-acc">Projects</span> ${P.projects.length}`,
        `<span class="t-acc">Status</span>   ${esc(P.status)}`,
      ];
      return art.map((a, i) => `<span class="t-dir">${a}</span>${info[i] || ''}`).join('\n');
    },
    theme: arg => {
      if (!['dark', 'light', 'auto'].includes(arg)) return '<span class="t-err">usage: theme dark|light|auto</span>';
      System.setTheme(arg);
      return `Appearance set to ${arg}.`;
    },
    date: () => new Date().toString(),
    echo: arg => esc(arg),
    history: () => hist.map((h, i) => `${String(i + 1).padStart(4)}  ${esc(h)}`).join('\n'),
    clear: () => { out.innerHTML = ''; },
    sudo: () => '<span class="t-err">Nice try. This incident will be reported. 😄</span>',
    hire: () => { WM.open('contact'); return '<span class="t-user">Great choice!</span> Opening Mail…'; },
    exit: () => { setTimeout(() => win.close(), 150); },
  };

  function open(arg) {
    const a = (arg || '').trim().toLowerCase().replace(/\/$/, '');
    if (!a) return '<span class="t-err">usage: open &lt;name&gt;</span>';
    const p = projById(a) || P.projects.find(x => x.name.toLowerCase() === a);
    if (p) { WM.open('files', { loc: 'project:' + p.id }); return `<span class="t-dim">Opening ${esc(p.name)}…</span>`; }
    if (a === 'projects' || a === '.') { WM.open('files', { loc: 'projects' }); return ''; }
    if (a === 'resume.pdf' || a === 'resume') { WM.open('resume'); return ''; }
    if (a === 'readme.txt' || a === 'readme') { WM.open('readme'); return ''; }
    const appId = Object.keys(APPS).find(k => k === a || (APPS[k].dockLabel || APPS[k].title).toLowerCase() === a);
    if (appId) { WM.open(appId); return ''; }
    return `<span class="t-err">The file ${esc(arg)} does not exist.</span>`;
  }

  function run(line) {
    print(`${promptHTML()} ${esc(line)}`);
    const trimmed = line.trim();
    if (!trimmed) return;
    hist.push(trimmed);
    hp = hist.length;
    const [cmd, ...rest] = trimmed.split(/\s+/);
    const fn = CMDS[cmd.toLowerCase()];
    if (!fn) return print(`zsh: command not found: ${esc(cmd)}`, 't-err');
    const res = fn(rest.join(' '));
    if (res) print(res);
  }

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { run(input.value); input.value = ''; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hp > 0) input.value = hist[--hp]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hp = Math.min(hist.length, hp + 1); input.value = hist[hp] || ''; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const parts = input.value.split(' ');
      const last = parts.pop().toLowerCase();
      const pool = parts.length ? [...FILES['~'], ...P.projects.map(p => p.id)] : Object.keys(CMDS);
      const m = pool.filter(x => x.startsWith(last));
      if (m.length === 1) input.value = [...parts, m[0]].join(' ');
      else if (m.length > 1) print(m.join('  '), 't-dim');
    } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.innerHTML = ''; }
  });
  term.addEventListener('click', () => { if (!getSelection().toString()) input.focus(); });

  setPrompt();
  print(`<span class="t-dim">Last login: ${new Date().toDateString()} on ttys000</span>`);
  print(`Welcome! Type <span class="t-key">help</span> to see what you can do.\n`);
  setTimeout(() => input.focus(), 60);
}

/* ============================================================
   Mail (contact)
   ============================================================ */
function renderContact(body) {
  body.innerHTML = `
    <div class="mail">
      <div class="toolbar full">
        <div class="tb-head"><b>New Message</b><small>to ${esc(P.name)}</small></div>
        <div class="tb-spacer"></div>
        <button class="tb-btn send-btn" title="Send">${G.send}</button>
      </div>
      <div class="mf"><label>To:</label><span class="to-chip">${esc(P.name)}</span></div>
      <div class="mf"><label>From:</label><input class="m-from" type="text" placeholder="Your name"></div>
      <div class="mf"><label>Subject:</label><input class="m-sub" placeholder="Let's work together"></div>
      <textarea class="m-body" placeholder="Hi ${esc(firstName)}, …"></textarea>
      <div class="mail-foot">
        <a class="link-chip" href="mailto:${esc(P.email)}">${G.mail}${esc(P.email)}</a>
        ${P.phone ? `<a class="link-chip" href="tel:${esc(P.phone.replace(/\s/g, ''))}">${G.phone}${esc(P.phone)}</a>` : ''}
        ${P.links.github ? `<a class="link-chip" href="${esc(P.links.github)}" target="_blank" rel="noopener">${G.code}GitHub</a>` : ''}
        ${P.links.linkedin ? `<a class="link-chip" href="${esc(P.links.linkedin)}" target="_blank" rel="noopener">${G.link}LinkedIn</a>` : ''}
      </div>
    </div>`;
  const $q = s => body.querySelector(s);
  $q('.send-btn').onclick = () => {
    const msg = $q('.m-body');
    if (!msg.value.trim()) {
      msg.classList.remove('shake'); void msg.offsetWidth; msg.classList.add('shake');
      msg.focus();
      return;
    }
    const from = $q('.m-from').value.trim();
    const subject = $q('.m-sub').value.trim() || 'Hello from your portfolio';
    const text = msg.value + (from ? `\n\n— ${from}` : '');
    location.href = `mailto:${P.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    Notify('Mail', 'Opening your email app to send the message…', { icon: ICONS.contact });
  };
  setTimeout(() => $q('.m-from').focus(), 60);
}

/* ============================================================
   Resume
   ============================================================ */
const RESUME_CSS = `
.page{width:calc(620px*var(--z,1));min-height:calc(877px*var(--z,1));font-size:calc(9.1px*var(--z,1));background:#fff;color:#111;padding:2.8em 4.4em;
  box-shadow:0 2px 14px rgba(0,0,0,.2);font-family:Arial,Helvetica,sans-serif;line-height:1.3;user-select:text;-webkit-user-select:text;flex-shrink:0}
.page *{margin:0;padding:0;box-sizing:border-box}
.page h1{font-size:2.3em;text-align:center;text-transform:uppercase;line-height:1.15;color:#000}
.page .r-title{font-size:1.15em;font-weight:700;text-align:center;margin-top:.2em}
.page .r-contact{text-align:center;margin-top:.35em}
.page a{color:inherit;text-decoration:none}
.page h2{font-size:1.1em;text-transform:uppercase;letter-spacing:.03em;color:#000;margin:.8em 0 .4em;padding-bottom:.15em;border-bottom:1.5px solid #111}
.page .r-item{margin-bottom:.35em}
.page .r-row{display:flex;justify-content:space-between;gap:1em}
.page .r-row span{font-weight:700;white-space:nowrap}
.page .r-role{font-weight:700;font-style:italic}
.page ul{padding-left:1.5em;margin-top:.1em}
.page li{margin-bottom:.1em}
@media print{@page{size:A4;margin:0}body{margin:0}.page{box-shadow:none;width:210mm;min-height:0;--z:1.28;box-sizing:border-box}}`;
document.head.insertAdjacentHTML('beforeend', `<style>${RESUME_CSS}</style>`);

// R: which CV (P.resume is the PM CV; versions.cos.resume is the Founder's Office CV)
function resumeHTML(R = P.resume) {
  const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
  const contact = [esc(P.location), ...(P.phone ? [link('tel:' + P.phone.replace(/\s/g, ''), P.phone)] : []), link('mailto:' + P.email, P.email), ...[P.links.linkedin, P.links.github].filter(Boolean).map(u => link(u, shortUrl(u)))].join(' | ');
  const list = pts => `<ul>${(pts || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
  return `<h1>${esc(P.name)}</h1><div class="r-title">${esc(R.headline)}</div><div class="r-contact">${contact}</div>
    <h2>Professional summary</h2><p>${esc(R.summary)}</p>
    <h2>Work experience</h2>${P.experience.filter(e => !e.hideOnResume).map(e => `<div class="r-item"><div class="r-row"><b>${esc(e.org)}</b><span>${esc(e.period)}</span></div><div class="r-role">${esc(e.role)}</div>${list((R.points && R.points[e.org]) || e.resumePoints || e.points)}</div>`).join('')}
    <h2>${esc(R.projectsTitle || 'Product projects')}</h2><ul>${R.projects.map(p => `<li><b>${esc(p.name)}</b> (${link('https://' + p.link + '/', p.link)}): ${esc(p.text)}</li>`).join('')}</ul>
    <h2>Skills</h2>${Object.entries(R.skills || P.skills).map(([c, l]) => `<div><b>${esc(c)}:</b> ${esc(l.join(', '))}</div>`).join('')}
    <h2>Leadership &amp; extracurricular</h2><ul>${P.leadership.map(e => `<li><b>${esc(e.org)}</b> (${esc(e.role)}): ${esc(e.points.join('. '))}.</li>`).join('')}</ul>
    <h2>Education</h2>${P.education.map(e => `<div class="r-row"><div><b>${esc(e.degree)}</b>, ${esc(e.school)}</div><span>${esc(e.period)}</span></div>`).join('')}`;
}

function renderResume(body, win) {
  body.innerHTML = `
    <div class="preview">
      <div class="toolbar full">
        <div class="tb-head"><b>Resume.pdf</b><small>Page 1 of 1</small></div>
        <div class="tb-spacer"></div>
        <button class="tb-btn" data-z="-" title="Zoom Out">${G.zoomOut}</button>
        <span class="pv-zoom"></span>
        <button class="tb-btn" data-z="+" title="Zoom In">${G.zoomIn}</button>
        <button class="tb-btn" data-dl title="Download">${G.download}</button>
      </div>
      <div class="pv-scroll"><div class="page">${resumeHTML()}</div></div>
    </div>`;
  const page = body.querySelector('.page'), scroll = body.querySelector('.pv-scroll');
  let z = 1;
  const setZ = v => { z = Math.max(.4, Math.min(2, v)); page.style.setProperty('--z', z); body.querySelector('.pv-zoom').textContent = Math.round(z * 100) + '%'; };
  const fit = () => setZ(Math.min(1.15, (scroll.clientWidth - 48) / 620));
  requestAnimationFrame(fit);
  win.onResize = fit;
  body.querySelector('.toolbar').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.z) setZ(z + (b.dataset.z === '+' ? .1 : -.1));
    if ('dl' in b.dataset) downloadResume();
  });
}

function downloadResume() {
  if (P.resumeFile) {
    const a = document.createElement('a');
    a.href = P.resumeFile;
    a.download = P.resumeFile.split('/').pop();
    a.click();
    return;
  }
  // No PDF provided — print the built-in resume (the print dialog can "Save as PDF")
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0';
  document.body.appendChild(f);
  f.contentDocument.write(`<!DOCTYPE html><html><head><title>${esc(P.name)} — Resume</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet"><style>${RESUME_CSS}</style></head><body><div class="page">${resumeHTML()}</div></body></html>`);
  f.contentDocument.close();
  setTimeout(() => { f.contentWindow.print(); setTimeout(() => f.remove(), 1000); }, 400);
}

/* ============================================================
   Notes
   ============================================================ */
function renderNotes(body) {
  body.innerHTML = `
    <div class="notes">
      <aside class="sidebar n-side"><div class="sb-top" data-drag></div><div class="n-list"></div></aside>
      <section class="n-main"><div class="toolbar"><div class="tb-spacer"></div><span class="muted" style="font-size:12px">${P.notes.length} notes</span></div><article class="n-body"></article></section>
    </div>`;
  const list = body.querySelector('.n-list'), art = body.querySelector('.n-body');
  let active = 0;
  function draw() {
    list.innerHTML = P.notes.map((n, i) => `<div class="n-item ${i === active ? 'active' : ''}" data-i="${i}"><b>${esc(n.title)}</b><small>${esc(n.date)}  ${esc(n.body.split('\n')[0])}</small></div>`).join('');
    const n = P.notes[active];
    art.innerHTML = `<div class="n-date">${esc(n.date)}</div><h2>${esc(n.title)}</h2>${n.body.split('\n').map(l => `<p>${esc(l)}</p>`).join('')}`;
  }
  list.onclick = e => { const it = e.target.closest('.n-item'); if (it) { active = +it.dataset.i; draw(); } };
  draw();
}

/* ============================================================
   Settings
   ============================================================ */
function renderSettings(body, win, args) {
  const PANES = {
    appearance: { label: 'Appearance', ic: G.sun, c: '#3a3a3c' },
    wallpaper: { label: 'Wallpaper', ic: G.image, c: '#32ade6' },
    about: { label: 'About', ic: G.info, c: '#8e8e93' },
  };
  body.innerHTML = `
    <div class="settings">
      <aside class="sidebar s-side">
        <div class="sb-top" data-drag></div>
        <div class="s-profile">${avatarHTML()}<div><b>${esc(P.name)}</b><small>Portfolio Owner</small></div></div>
        ${Object.entries(PANES).map(([k, p]) => `<div class="sb-item" data-pane="${k}"><span class="set-ic" style="background:${p.c}">${p.ic}</span><span>${p.label}</span></div>`).join('')}
      </aside>
      <section class="s-main">
        <div class="toolbar"><button class="tb-btn" disabled>${G.chevL}</button><button class="tb-btn" disabled>${G.chevR}</button><div class="tb-title"></div></div>
        <div class="s-content"></div>
      </section>
    </div>`;
  const content = body.querySelector('.s-content');
  let pane = PANES[args.pane] ? args.pane : 'appearance';

  function draw() {
    body.querySelector('.tb-title').textContent = PANES[pane].label;
    body.querySelectorAll('[data-pane]').forEach(s => s.classList.toggle('active', s.dataset.pane === pane));
    if (pane === 'appearance') {
      content.innerHTML = `<div class="s-group"><h4>Appearance</h4><div class="s-opts">
        ${['light', 'dark', 'auto'].map(t => `<div class="s-opt ${System.theme === t ? 'on' : ''}" data-theme="${t}"><div class="prev ${t}"></div><span>${t[0].toUpperCase() + t.slice(1)}</span></div>`).join('')}
      </div></div>`;
    } else if (pane === 'wallpaper') {
      content.innerHTML = `<div class="s-group"><h4>Wallpaper</h4><div class="wp-grid">
        ${WALLPAPERS.map(w => `<div data-wp="${w.id}"><div class="wp-thumb ${System.wallpaper === w.id ? 'on' : ''}"><div class="wallpaper wp-${w.id}"></div></div><div class="wp-name">${w.name}</div></div>`).join('')}
      </div></div>`;
    } else {
      content.innerHTML = `<div class="s-group">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:12px">${avatarHTML('lg')}<div><b style="font-size:17px">${esc(P.name)}</b><div class="muted">${esc(P.title)}</div></div></div>
        <div class="s-row"><span>Location</span><span>${esc(P.location)}</span></div>
        <div class="s-row"><span>Email</span><span>${esc(P.email)}</span></div>
        ${P.phone ? `<div class="s-row"><span>Phone</span><span>${esc(P.phone)}</span></div>` : ''}
        <div class="s-row"><span>Projects</span><span>${P.projects.length}</span></div>
        <div class="s-row"><span>Skills</span><span>${Object.values(P.skills).flat().length}</span></div>
        <div class="s-row"><span>Version</span><span>1.0</span></div>
      </div>`;
    }
  }
  const onSys = () => draw();
  document.addEventListener('system-change', onSys);
  win.onClose = () => document.removeEventListener('system-change', onSys);
  body.querySelector('.s-side').onclick = e => { const it = e.target.closest('[data-pane]'); if (it) { pane = it.dataset.pane; draw(); } };
  content.onclick = e => {
    const t = e.target.closest('[data-theme]'); if (t) System.setTheme(t.dataset.theme);
    const w = e.target.closest('[data-wp]'); if (w) System.setWallpaper(w.dataset.wp);
  };
  win.onArgs = a => { if (PANES[a.pane]) { pane = a.pane; draw(); } };
  draw();
}

/* ============================================================
   Instagram
   ============================================================ */
const IG = P.instagram || { handle: '', url: '', photos: [] };
const IG_HUES = [205, 330, 25, 160, 265, 45, 190, 350, 120];
const igTile = (i, src) => src
  ? `<img src="${esc(src)}" alt="" loading="lazy">`
  : `<div class="ig-ph" style="--h:${IG_HUES[i % IG_HUES.length]}">${G.camera}</div>`;

function renderInstagram(body) {
  const photos = IG.photos || [];
  const tiles = photos.length ? photos : Array(9).fill('');
  body.innerHTML = `
    <div class="ig">
      <div class="ig-head">
        <div class="ig-ring">${avatarHTML('lg')}</div>
        <div class="ig-stats">
          <div><b>${photos.length || '—'}</b><small>posts</small></div>
          <div><b>${P.projects.length}</b><small>projects</small></div>
          <div><b>30K</b><small>trail finish</small></div>
        </div>
      </div>
      <div class="ig-bio">
        <b>${esc(P.name)}</b>
        <span class="muted">@${esc(IG.handle)}</span>
        <p>${esc(IG.bio || '')}</p>
      </div>
      <div class="ig-actions">
        <a class="btn primary lg" href="${esc(IG.url)}" target="_blank" rel="noopener">View on Instagram</a>
        <button class="btn lg" data-mail>Message</button>
      </div>
      <div class="ig-tabs"><span class="on">${G.grid9}</span></div>
      ${photos.length ? '' : `<div class="ig-empty">More photos on <a href="${esc(IG.url)}" target="_blank" rel="noopener">@${esc(IG.handle)}</a> 📸</div>`}
      <div class="ig-grid">${tiles.map((src, i) => `<div class="ig-cell" data-i="${i}">${igTile(i, src)}</div>`).join('')}</div>
    </div>
    <div class="ig-view hidden"><button class="ig-x">✕</button><button class="ig-nav ig-prev">${G.chevL}</button><div class="ig-big"></div><button class="ig-nav ig-next">${G.chevR}</button></div>`;

  const view = body.querySelector('.ig-view'), big = body.querySelector('.ig-big');
  let cur = 0;
  const show = i => {
    if (!photos.length) return;
    cur = (i + photos.length) % photos.length;
    big.innerHTML = `<img src="${esc(photos[cur])}" alt="">`;
    view.classList.remove('hidden');
  };
  body.querySelector('.ig-grid').addEventListener('click', e => {
    const c = e.target.closest('.ig-cell');
    if (!c) return;
    photos.length ? show(+c.dataset.i) : window.open(IG.url, '_blank', 'noopener');
  });
  body.querySelector('.ig-x').onclick = () => view.classList.add('hidden');
  body.querySelector('.ig-prev').onclick = () => show(cur - 1);
  body.querySelector('.ig-next').onclick = () => show(cur + 1);
  body.querySelector('[data-mail]').onclick = () => WM.open('contact');
}

/* ============================================================
   ReadMe + Trash
   ============================================================ */
function renderReadme(body) {
  body.innerHTML = `<div class="textedit"><div class="te-page" contenteditable="true" spellcheck="false">${esc(P.readme)}</div></div>`;
}

function renderTrash(body) {
  const junk = [
    { name: 'portfolio-v1-FINAL-final.zip', icon: FILE.zip },
    { name: 'bugs.txt', icon: FILE.txt },
  ];
  body.innerHTML = `
    <div class="trash">
      <div class="trash-bar"><span>Items in the Trash are… kept forever, apparently.</span><button class="btn" data-empty>Empty</button></div>
      <div class="f-grid">${junk.map(j => `<div class="f-item"><div class="f-ic">${j.icon}</div><span>${esc(j.name)}</span></div>`).join('')}</div>
    </div>`;
  body.querySelector('[data-empty]').onclick = () => Notify('Trash', 'These stay — they\'re a reminder of how far I\'ve come. 🙈', { icon: ICONS.trash });
  body.querySelector('.f-grid').addEventListener('click', e => {
    body.querySelectorAll('.f-item').forEach(x => x.classList.remove('sel'));
    e.target.closest('.f-item')?.classList.add('sel');
  });
  body.querySelector('.f-grid').addEventListener('dblclick', e => {
    if (e.target.closest('.f-item')) Notify('Trash', 'Some things are better left unopened.', { icon: ICONS.trash });
  });
}
