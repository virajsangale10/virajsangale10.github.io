/* ============================================================
   Shell — boot, lock screen, menu bar, dock, desktop, search,
   control panel, notifications
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const MB_H = 25;
const LOGO = `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6zm0 4.3a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z"/><circle cx="12" cy="12" r="2.4"/></svg>`;

/* ---------- Appearance ---------- */
const System = {
  theme: localStorage.getItem('pf-theme') || 'light',
  wallpaper: localStorage.getItem('pf-wp') || '1',
  isDark() { return this.theme === 'dark' || (this.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); },
  apply() {
    document.body.classList.toggle('dark', this.isDark());
    document.querySelectorAll('#wallpaper').forEach(w => {
      w.className = w.className.replace(/\s*wp-\d+/g, '') + ' wp-' + this.wallpaper;
    });
    document.dispatchEvent(new Event('system-change'));
  },
  setTheme(t) { this.theme = t; localStorage.setItem('pf-theme', t); this.apply(); },
  toggleTheme() { this.setTheme(this.isDark() ? 'light' : 'dark'); },
  setWallpaper(id) { this.wallpaper = id; localStorage.setItem('pf-wp', id); this.apply(); },
};
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => System.theme === 'auto' && System.apply());

/* ---------- Notifications ---------- */
function Notify(title, body, opts = {}) {
  const n = document.createElement('div');
  n.className = 'notif';
  n.innerHTML = `<div class="n-ic">${opts.icon || ICONS.about}</div><div class="n-text"><div class="n-top"><b>${esc(title)}</b><span>now</span></div><div>${esc(body)}</div></div>`;
  $('#notifications').prepend(n);
  void n.offsetWidth;
  setTimeout(() => n.classList.add('in'), 20);
  const kill = () => { n.classList.add('out'); setTimeout(() => n.remove(), 350); };
  n.addEventListener('click', () => { opts.onClick && opts.onClick(); kill(); });
  setTimeout(kill, opts.duration || 6500);
}

/* ---------- Clock ---------- */
function fmtTime(d, ampm = true) {
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return ampm ? `${h}:${m} ${ap}` : `${h}:${m}`;
}
function tick() {
  const d = new Date();
  $('#mb-clock').textContent = isMobile() ? fmtTime(d) : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '') + ' ' + fmtTime(d);
}

/* ---------- Boot + lock ---------- */
function boot(onDone) {
  const b = $('#boot');
  b.classList.remove('hidden');
  b.style.opacity = '1';
  $('.boot-logo', b).innerHTML = LOGO;
  const bar = $('.boot-bar span', b);
  bar.style.width = '0';
  const dur = sessionStorage.getItem('pf-booted') ? 700 : 2400;
  let t0 = null;
  function frame(now) {
    t0 ??= now;
    const p = Math.min(1, (now - t0) / dur);
    const v = p < .45 ? p / .45 * .55 : p < .6 ? .55 : .55 + (p - .6) / .4 * .45;
    bar.style.width = (v * 100) + '%';
    if (p < 1) return requestAnimationFrame(frame);
    sessionStorage.setItem('pf-booted', '1');
    setTimeout(() => {
      onDone();
      b.style.opacity = '0';
      setTimeout(() => b.classList.add('hidden'), 600);
    }, 250);
  }
  requestAnimationFrame(frame);
}

/* After the boot screen: open Projects and say hello */
function welcome() {
  setTimeout(() => WM.open('files', { loc: 'projects' }), 450);
  setTimeout(() => Notify('Welcome 👋', isMobile()
    ? 'Tap folders to open them, or use the dock below.'
    : 'Double-click folders, drag windows around, or press Ctrl + K to search.', {
    icon: ICONS.files, onClick: () => WM.open('files', { loc: 'projects' }),
  }), 1500);
}

function shutDown() {
  Menubar.close();
  $('#shutdown').classList.remove('hidden');
}

/* ---------- Menus ---------- */
function buildMenu(defs, done) {
  const m = document.createElement('div');
  m.className = 'menu';
  m.innerHTML = defs.map((d, i) => d === '-'
    ? '<div class="sep"></div>'
    : `<div class="mi ${d[1] ? '' : 'disabled'}" data-i="${i}"><span>${esc(d[0])}</span>${d[2] ? `<span class="kbd">${d[2]}</span>` : ''}</div>`).join('');
  m.addEventListener('click', e => {
    const it = e.target.closest('.mi');
    if (!it || it.classList.contains('disabled')) return;
    const fn = defs[+it.dataset.i][1];
    done();
    fn();
  });
  return m;
}

const closeCurrent = () => { const c = WM.current(); c && WM.close(c.id); };
const minCurrent = () => { const c = WM.current(); c && WM.minimize(c.id); };
const zoomCurrent = () => { const c = WM.current(); c && c.app.resizable !== false && WM.toggleMax(c.id); };

const MENUS = {
  logo: () => [
    ['About This Portfolio', () => WM.open('about')],
    '-',
    ['Settings…', () => WM.open('settings'), '⌘,'],
    '-',
    ['Restart…', () => location.reload()],
    ['Shut Down…', shutDown],
  ],
  app: () => [
    [`About ${Menubar.appName}`, () => WM.open('about')],
    '-',
    ['Settings…', () => WM.open('settings'), '⌘,'],
    '-',
    [`Hide ${Menubar.appName}`, WM.current() ? minCurrent : null, '⌘H'],
    [`Quit ${Menubar.appName}`, WM.current() ? closeCurrent : null, '⌘Q'],
  ],
  file: () => [
    ['New Message', () => WM.open('contact'), '⌘N'],
    ['Open…', () => Spotlight.open(), '⌘O'],
    '-',
    ['Close Window', WM.current() ? closeCurrent : null, '⌘W'],
  ],
  edit: () => [['Undo', null, '⌘Z'], ['Redo', null, '⇧⌘Z'], '-', ['Cut', null, '⌘X'], ['Copy', null, '⌘C'], ['Paste', null, '⌘V'], ['Select All', null, '⌘A']],
  view: () => [
    ['Enter Full Screen', WM.current() ? zoomCurrent : null, '⌃⌘F'],
    ['Show All Windows', WM.list().some(w => !w.minimized) ? () => Mission.enter() : null, 'F3'],
    '-',
    [System.isDark() ? 'Light Appearance' : 'Dark Appearance', () => System.toggleTheme()],
    ['Change Wallpaper…', () => WM.open('settings', { pane: 'wallpaper' })],
  ],
  go: () => [
    ['Projects', () => WM.open('files', { loc: 'projects' }), '⇧⌘P'],
    ['Skills', () => WM.open('files', { loc: 'skills' }), '⇧⌘S'],
    ['Experience', () => WM.open('files', { loc: 'experience' }), '⇧⌘E'],
    ['Desktop', () => WM.open('files', { loc: 'desktop' }), '⇧⌘D'],
    '-',
    ['Terminal', () => WM.open('terminal')],
  ],
  window: () => {
    const list = WM.list();
    return [
      ['Minimize', WM.current() ? minCurrent : null, '⌘M'],
      ['Zoom', WM.current() ? zoomCurrent : null],
      ...(list.length ? ['-'] : []),
      ...list.map(w => [(w === WM.current() ? '✓  ' : '     ') + (w.app.dockLabel || w.app.title), () => WM.open(w.id)]),
    ];
  },
  help: () => [
    ['Open Terminal and type "help"', () => WM.open('terminal')],
    ['Read Me', () => WM.open('readme')],
    ['Contact Me', () => WM.open('contact')],
  ],
};

const Menubar = {
  appName: 'Files', openKey: null, menuEl: null, itemEl: null,
  setApp(n) { this.appName = n; $('#mb-app').textContent = n; },
  init() {
    $('.mb-item.logo').innerHTML = LOGO;
    $('#mb-battery').innerHTML = G.battery;
    $('#mb-wifi').innerHTML = G.wifi;
    $('#mb-search').innerHTML = G.search;
    $('#mb-cc').innerHTML = G.cc;
    const bar = $('#menubar');
    bar.addEventListener('pointerdown', e => {
      const it = e.target.closest('[data-menu]');
      if (!it) return;
      e.stopPropagation();
      this.openKey === it.dataset.menu ? this.close() : this.open(it);
    });
    bar.addEventListener('pointerover', e => {
      const it = e.target.closest('[data-menu]');
      if (it && this.openKey && this.openKey !== it.dataset.menu) this.open(it);
    });
    document.addEventListener('pointerdown', e => {
      if (this.openKey && !e.target.closest('.menu')) this.close();
    });
    $('#mb-search').addEventListener('click', () => Spotlight.toggle());
    $('#mb-cc').addEventListener('click', () => { NC.hide(); CC.toggle(); });
    $('#mb-clock').addEventListener('click', () => NC.toggle());
  },
  open(item) {
    this.close();
    CC.hide();
    hideContext();
    this.openKey = item.dataset.menu;
    this.itemEl = item;
    item.classList.add('active');
    const m = buildMenu(MENUS[this.openKey](), () => this.close());
    const r = item.getBoundingClientRect();
    m.style.left = Math.max(4, Math.min(r.left, innerWidth - 250)) + 'px';
    m.style.top = (MB_H + 1) + 'px';
    $('#desktop').appendChild(m);
    this.menuEl = m;
  },
  close() {
    this.menuEl?.remove();
    this.itemEl?.classList.remove('active');
    this.openKey = this.menuEl = this.itemEl = null;
  },
};

/* Right-click menu */
let ctxMenu = null;
function showContext(x, y, defs) {
  hideContext();
  Menubar.close();
  ctxMenu = buildMenu(defs, hideContext);
  ctxMenu.style.left = x + 'px';
  ctxMenu.style.top = y + 'px';
  $('#desktop').appendChild(ctxMenu);
  const r = ctxMenu.getBoundingClientRect();
  if (r.right > innerWidth) ctxMenu.style.left = (x - r.width) + 'px';
  if (r.bottom > innerHeight) ctxMenu.style.top = (y - r.height) + 'px';
}
function hideContext() { ctxMenu?.remove(); ctxMenu = null; }
document.addEventListener('pointerdown', e => { if (ctxMenu && !e.target.closest('.menu')) hideContext(); });
document.addEventListener('contextmenu', e => {
  if (e.target.closest('input, textarea, [contenteditable]')) return;
  e.preventDefault();
  const dk = e.target.closest('.dock-item');
  if (dk) {
    const id = dk.dataset.app, open = WM.isOpen(id), app = APPS[id];
    const defs = app.link
      ? [['Open', () => WM.open(id)]]
      : [
          ...(open ? [['Show All Windows', () => Mission.enter()], '-'] : []),
          [open ? 'Show' : 'Open', () => WM.open(id)],
          ...(open ? [['Hide', () => WM.minimize(id)], ['Quit', () => WM.close(id)]] : []),
        ];
    showContext(0, 0, defs);
    const r = dk.getBoundingClientRect();
    ctxMenu.style.left = Math.max(4, r.left + r.width / 2 - ctxMenu.offsetWidth / 2) + 'px';
    ctxMenu.style.top = (r.top - ctxMenu.offsetHeight - 10) + 'px';
    return;
  }
  const icon = e.target.closest('.d-icon');
  if (icon) {
    const item = DESKTOP_ITEMS[+icon.dataset.i];
    Desktop.select(icon);
    showContext(e.clientX, e.clientY, [['Open', item.open], '-', ['Get Info', () => WM.open('about')], ['Rename', null], '-', ['Move to Trash', null]]);
  } else if (e.target.closest('#desktop-icons')) {
    showContext(e.clientX, e.clientY, [
      ['New Folder', null, '⇧⌘N'],
      '-',
      ['Get Info', () => WM.open('about'), '⌘I'],
      ['Change Wallpaper…', () => WM.open('settings', { pane: 'wallpaper' })],
      '-',
      ['Clean Up', () => Desktop.layout(true)],
      ['Sort By', null],
      ['Show View Options', null, '⌘J'],
    ]);
  }
});

/* ---------- Dock ---------- */
const DOCK = ['files', 'about', 'notes', 'terminal', 'contact', 'resume', 'settings', '|', 'instagram', 'github', 'linkedin', '|', 'trash'];
const Dock = {
  init() {
    const inner = $('.dock-inner');
    inner.innerHTML = DOCK.filter(id => id === '|' || !APPS[id].link || APPS[id].link()).map(id => id === '|'
      ? '<div class="dock-sep"></div>'
      : `<div class="dock-item" data-app="${id}"><div class="label">${APPS[id].dockLabel || APPS[id].title}</div>${ICONS[APPS[id].icon]}<div class="dot"></div></div>`).join('');
    inner.addEventListener('click', e => {
      const it = e.target.closest('.dock-item');
      if (it) WM.open(it.dataset.app);
    });
    const items = [...inner.querySelectorAll('.dock-item')];
    const RANGE = 170, MAX = .62;
    inner.addEventListener('mousemove', e => {
      if (isMobile()) return;
      items.forEach(it => {
        const r = it.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        const s = d < RANGE ? 1 + MAX * (Math.cos(d / RANGE * Math.PI) + 1) / 2 : 1;
        it.style.setProperty('--s', s.toFixed(3));
      });
    });
    inner.addEventListener('mouseleave', () => items.forEach(it => it.style.setProperty('--s', 1)));
  },
  update() {
    document.querySelectorAll('.dock-item').forEach(it => it.classList.toggle('running', WM.isOpen(it.dataset.app)));
  },
  bounce(id) {
    const it = $(`.dock-item[data-app="${id}"]`);
    if (!it) return;
    it.classList.remove('bounce');
    void it.offsetWidth;
    it.classList.add('bounce');
    setTimeout(() => it.classList.remove('bounce'), 1150);
  },
  rectOf(id) {
    const it = $(`.dock-item[data-app="${id}"]`);
    return it ? it.getBoundingClientRect() : null;
  },
};

/* ---------- Desktop icons ---------- */
const Desktop = {
  icons: [],
  init() {
    const c = $('#desktop-icons');
    c.innerHTML = DESKTOP_ITEMS.map((d, i) => `<div class="d-icon" data-i="${i}"><div class="img">${d.icon}</div><span>${esc(d.label)}</span></div>`).join('');
    this.icons = [...c.querySelectorAll('.d-icon')];
    this.layout(true);
    addEventListener('resize', () => this.layout());
    c.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      CC.hide();
      const ic = e.target.closest('.d-icon');
      if (ic) {
        if (!(e.metaKey || e.ctrlKey || e.shiftKey) && !ic.classList.contains('selected')) this.clear();
        ic.classList.add('selected');
        this.drag(ic, e);
      } else {
        this.clear();
        WM.blurAll();
        this.marquee(e);
      }
    });
    c.addEventListener('dblclick', e => {
      const ic = e.target.closest('.d-icon');
      if (ic) DESKTOP_ITEMS[+ic.dataset.i].open();
    });
  },
  layout(force) {
    this.icons.forEach((el, i) => {
      if (force) delete el.dataset.moved;
      if (!el.dataset.moved) {
        el.style.left = (innerWidth - 104) + 'px';
        el.style.top = (14 + i * 100) + 'px';
      }
    });
  },
  clear() { this.icons.forEach(i => i.classList.remove('selected')); },
  select(ic) { this.clear(); ic.classList.add('selected'); },
  drag(ic, e) {
    const sx = e.clientX, sy = e.clientY, ox = ic.offsetLeft, oy = ic.offsetTop;
    let moved = false;
    const mv = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      ic.dataset.moved = '1';
      ic.style.left = Math.max(0, Math.min(innerWidth - 90, ox + dx)) + 'px';
      ic.style.top = Math.max(0, Math.min(innerHeight - MB_H - 100, oy + dy)) + 'px';
    };
    const up = () => {
      removeEventListener('pointermove', mv);
      removeEventListener('pointerup', up);
      if (!moved && isMobile()) DESKTOP_ITEMS[+ic.dataset.i].open();   // phones: single tap opens
      if (moved) {
        // Snap to the desktop grid, like Finder
        const x0 = innerWidth - 104, y0 = 14, gx = 100, gy = 100;
        const col = Math.max(0, Math.min(Math.floor(x0 / gx), Math.round((x0 - ic.offsetLeft) / gx)));
        const row = Math.max(0, Math.round((ic.offsetTop - y0) / gy));
        ic.style.transition = 'left .18s ease-out, top .18s ease-out';
        ic.style.left = (x0 - col * gx) + 'px';
        ic.style.top = (y0 + row * gy) + 'px';
        setTimeout(() => { ic.style.transition = ''; }, 200);
      }
    };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
  },
  marquee(e) {
    const c = $('#desktop-icons');
    const box = document.createElement('div');
    box.className = 'marquee';
    c.appendChild(box);
    const sx = e.clientX, sy = e.clientY - MB_H;
    const mv = ev => {
      const x = ev.clientX, y = ev.clientY - MB_H;
      const l = Math.min(sx, x), t = Math.min(sy, y), w = Math.abs(x - sx), h = Math.abs(y - sy);
      Object.assign(box.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' });
      this.icons.forEach(ic => {
        const il = ic.offsetLeft, it = ic.offsetTop, ir = il + ic.offsetWidth, ib = it + ic.offsetHeight;
        ic.classList.toggle('selected', il < l + w && ir > l && it < t + h && ib > t);
      });
    };
    const up = () => { box.remove(); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
  },
};

/* ---------- Search ---------- */
const Spotlight = {
  sel: 0, results: [],
  init() {
    $('.sp-ic').innerHTML = G.search;
    this.input = $('#sp-input');
    this.list = $('.sp-results');
    this.input.addEventListener('input', () => this.search());
    this.input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); this.move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); this.move(-1); }
      else if (e.key === 'Enter') this.run(this.sel);
      else if (e.key === 'Escape') this.close();
    });
    $('#spotlight').addEventListener('pointerdown', e => { if (!e.target.closest('.sp-box')) this.close(); });
    this.list.addEventListener('click', e => { const r = e.target.closest('.sp-row'); if (r) this.run(+r.dataset.i); });
    this.list.addEventListener('pointermove', e => {
      const r = e.target.closest('.sp-row');
      if (r && +r.dataset.i !== this.sel) { this.sel = +r.dataset.i; this.paint(); }
    });
  },
  index() {
    const apps = Object.entries(APPS).filter(([id, a]) => id !== 'readme' && (!a.link || a.link())).map(([id, a]) => ({ title: a.dockLabel || a.title, sub: 'Application', group: 'Applications', icon: ICONS[a.icon], run: () => WM.open(id) }));
    const folders = [['Projects', 'projects'], ['Skills', 'skills'], ['Experience', 'experience']].map(([t, l]) => ({ title: t, sub: 'Folder', group: 'Folders', icon: FILE.folder, run: () => WM.open('files', { loc: l }) }));
    const projects = P.projects.map(p => ({ title: p.name, sub: p.tagline, group: 'Projects', icon: FILE.folder, run: () => WM.open('files', { loc: 'project:' + p.id }) }));
    const docs = DESKTOP_ITEMS.filter(d => d.label.includes('.')).map(d => ({ title: d.label, sub: d.kind, group: 'Documents', icon: d.icon, run: d.open }));
    const skills = Object.entries(P.skills).flatMap(([c, l]) => l.map(s => ({ title: s, sub: `Skill · ${c}`, group: 'Skills', icon: `<div class="sk-mini" style="--h:${hue(s)}">${esc(s.slice(0, 2))}</div>`, run: () => WM.open('files', { loc: 'skills' }) })));
    const cmds = [
      { title: 'Dark Mode', sub: 'Toggle appearance', group: 'Commands', icon: ICONS.settings, run: () => System.toggleTheme() },
      { title: 'Change Wallpaper', sub: 'Settings', group: 'Commands', icon: ICONS.settings, run: () => WM.open('settings', { pane: 'wallpaper' }) },    ];
    return [...apps, ...folders, ...projects, ...docs, ...skills, ...cmds];
  },
  isOpen() { return !$('#spotlight').classList.contains('hidden'); },
  open() {
    Menubar.close(); CC.hide(); hideContext();
    $('#spotlight').classList.remove('hidden');
    this.input.value = '';
    this.search();
    setTimeout(() => this.input.focus(), 10);
  },
  close() { $('#spotlight').classList.add('hidden'); },
  toggle() { this.isOpen() ? this.close() : this.open(); },
  search() {
    const q = this.input.value.trim().toLowerCase();
    if (!q) { this.results = []; this.list.innerHTML = ''; return; }
    this.results = this.index().map(it => {
      const t = it.title.toLowerCase();
      const s = t.startsWith(q) ? 3 : t.split(/[\s.]+/).some(w => w.startsWith(q)) ? 2 : t.includes(q) ? 1 : (it.sub || '').toLowerCase().includes(q) ? .5 : 0;
      return { ...it, s };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 9);
    this.sel = 0;
    let html = '', last = null;
    this.results.forEach((r, i) => {
      const sec = i === 0 ? 'Top Hit' : r.group;
      if (sec !== last) { html += `<div class="sp-sec">${sec}</div>`; last = sec; }
      html += `<div class="sp-row" data-i="${i}"><div class="sp-ri">${r.icon}</div><b>${esc(r.title)}</b><small>${esc(r.sub || '')}</small></div>`;
    });
    this.list.innerHTML = html || '<div class="sp-sec">No results</div>';
    this.paint();
  },
  paint() {
    this.list.querySelectorAll('.sp-row').forEach(r => r.classList.toggle('on', +r.dataset.i === this.sel));
    this.list.querySelector('.sp-row.on')?.scrollIntoView({ block: 'nearest' });
  },
  move(d) {
    if (!this.results.length) return;
    this.sel = (this.sel + d + this.results.length) % this.results.length;
    this.paint();
  },
  run(i) { const r = this.results[i]; if (!r) return; this.close(); r.run(); },
};

/* ---------- Control panel ---------- */
const CC = {
  wifi: true, bt: true, focus: false, bright: 100, vol: 60,
  isOpen() { return !$('#control-center').classList.contains('hidden'); },
  toggle() { this.isOpen() ? this.hide() : this.show(); },
  show() { Menubar.close(); $('#control-center').classList.remove('hidden'); this.render(); },
  hide() { $('#control-center').classList.add('hidden'); },
  render() {
    const el = $('#control-center');
    el.innerHTML = `
      <div class="cc-row">
        <div class="cc-tile cc-big">
          <div class="cc-tog ${this.wifi ? 'on' : ''}" data-cc="wifi"><span class="cc-c">${G.wifi}</span><span><b>Wi-Fi</b><small>${this.wifi ? 'Connected' : 'Off'}</small></span></div>
          <div class="cc-tog ${this.bt ? 'on' : ''}" data-cc="bt"><span class="cc-c">${G.bt}</span><span><b>Bluetooth</b><small>${this.bt ? 'On' : 'Off'}</small></span></div>
          <div class="cc-tog" data-cc="status"><span class="cc-c green">${G.briefcase}</span><span><b>Status</b><small>${esc(P.status)}</small></span></div>
        </div>
        <div class="cc-col">
          <div class="cc-tile cc-small ${System.isDark() ? 'on' : ''}" data-cc="dark"><span class="cc-c">${G.moon}</span><b>Dark Mode</b></div>
          <div class="cc-tile cc-small ${this.focus ? 'on' : ''}" data-cc="focus"><span class="cc-c">${G.person}</span><b>Focus</b></div>
        </div>
      </div>
      <div class="cc-tile"><b class="cc-l">Display</b><input type="range" class="cc-range" data-r="bright" min="30" max="100" value="${this.bright}"></div>
      <div class="cc-tile"><b class="cc-l">Sound</b><input type="range" class="cc-range" data-r="vol" min="0" max="100" value="${this.vol}"></div>`;
    el.querySelectorAll('.cc-range').forEach(r => this.paintRange(r));
    el.onclick = e => {
      const t = e.target.closest('[data-cc]');
      if (!t) return;
      const k = t.dataset.cc;
      if (k === 'dark') System.toggleTheme();
      else if (k === 'status') { this.hide(); WM.open('contact'); return; }
      else this[k] = !this[k];
      this.render();
    };
    el.oninput = e => {
      const r = e.target.closest('.cc-range');
      if (!r) return;
      this[r.dataset.r] = +r.value;
      this.paintRange(r);
      if (r.dataset.r === 'bright') $('#dim').style.opacity = ((100 - this.bright) / 100 * .75).toFixed(2);
    };
  },
  paintRange(r) { r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); },
};
document.addEventListener('pointerdown', e => { if (CC.isOpen() && !e.target.closest('#control-center, #mb-cc')) CC.hide(); });

/* ---------- Phone: home screen ---------- */
const MOBILE_MQ = matchMedia('(max-width: 700px), (max-height: 500px) and (pointer: coarse)');
const isMobile = () => document.body.classList.contains('mobile');
function applyMobile() { document.body.classList.toggle('mobile', MOBILE_MQ.matches); }
MOBILE_MQ.addEventListener?.('change', applyMobile);

/* Called by the window manager whenever windows open or close */
window.onWindowsChange = () => Dock.update();

/* ---------- Desktop widgets: photo, calendar, sticky note ---------- */
function calendarHTML() {
  const d = new Date(), y = d.getFullYear(), m = d.getMonth();
  const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
  let cells = '<span></span>'.repeat(first);
  for (let i = 1; i <= days; i++) cells += `<span class="${i === d.getDate() ? 'today' : ''}">${i}</span>`;
  return `<div class="cal-m">${d.toLocaleDateString('en-US', { month: 'long' }).toUpperCase()}</div>
    <div class="cal-g">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => `<b>${x}</b>`).join('')}${cells}</div>`;
}

const Widgets = {
  init() {
    const S = P.sticky || { title: P.name, lines: [] };
    const igPhotos = IG.photos || [];
    // Photo widget: your photo, or a slideshow of your Instagram pictures, or a placeholder
    const slides = P.photo ? [P.photo] : igPhotos;
    $('#widgets').innerHTML = `
      <div class="wg wg-photo" title="${esc(P.name)}">${slides.length
        ? slides.map((s, i) => `<img src="${esc(s)}" alt="" class="${i === 0 ? 'on' : ''}">`).join('')
        : `<div class="ph-empty">${G.image}<span>Your photo here</span></div>`}</div>
      <div class="wg wg-cal">${calendarHTML()}</div>
      <div class="wg wg-ig" title="@${esc(IG.handle)}">
        <div class="wg-ig-grid">${[0, 1, 2, 3].map(i => `<div>${igTile(i, igPhotos[i])}</div>`).join('')}</div>
        <div class="wg-ig-bar">${ICONS.instagram}<span>@${esc(IG.handle)}</span></div>
      </div>
      <div class="sticky">
        <div class="st-bar"><span class="st-close"></span></div>
        <div class="st-body" contenteditable="true" spellcheck="false">
          <h3>${esc(S.title)}</h3>${S.lines.map(l => `<p>${esc(l)}</p>`).join('')}${S.sign ? `<div class="st-sign">${esc(S.sign)}</div>` : ''}
        </div>
      </div>`;
    this.layout();
    addEventListener('resize', () => this.layout());
    $('.wg-photo').addEventListener('dblclick', () => WM.open('about'));
    $('.wg-cal').addEventListener('click', () => NC.toggle());
    $('.wg-ig').addEventListener('click', () => WM.open('instagram'));
    if (slides.length > 1) {
      let k = 0;
      setInterval(() => {
        const imgs = document.querySelectorAll('.wg-photo img');
        imgs[k].classList.remove('on');
        k = (k + 1) % imgs.length;
        imgs[k].classList.add('on');
      }, 5000);
    }
    $('.st-sign')?.addEventListener('click', () => WM.open('contact'));
    // Drag the sticky by its top strip
    const st = $('.sticky');
    $('.st-bar').addEventListener('pointerdown', e => {
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY, ox = st.offsetLeft, oy = st.offsetTop;
      const mv = ev => {
        st.dataset.moved = '1';
        st.style.left = Math.max(0, Math.min(innerWidth - 60, ox + ev.clientX - sx)) + 'px';
        st.style.top = Math.max(0, Math.min(innerHeight - MB_H - 40, oy + ev.clientY - sy)) + 'px';
      };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
      addEventListener('pointermove', mv);
      addEventListener('pointerup', up);
    });
  },
  layout() {
    const m = isMobile(), size = m ? 132 : 164, gap = 16, x = m ? 14 : 20, y = m ? 14 : 20;
    const ph = $('.wg-photo'), cal = $('.wg-cal'), ig = $('.wg-ig'), st = $('.sticky');
    [ph, cal, ig].forEach(e => { e.style.width = e.style.height = size + 'px'; e.style.top = y + 'px'; });
    ph.style.left = x + 'px';
    // Phones: Instagram takes the calendar's spot if there's room; otherwise just the photo
    const second = m ? ig : cal;
    const roomForTwo = x + size * 2 + gap <= innerWidth - 104 - 6;
    cal.style.display = m ? 'none' : '';
    second.style.left = (x + size + gap) + 'px';
    if (m) ig.style.display = roomForTwo ? '' : 'none';
    else {
      ig.style.left = (x + (size + gap) * 2) + 'px';
      ig.style.display = x + (size + gap) * 3 <= innerWidth - 110 ? '' : 'none';
    }
    st.style.width = (m ? Math.min(240, innerWidth - 104 - x - 8) : 268) + 'px';
    if (!st.dataset.moved) { st.style.left = x + 'px'; st.style.top = (y + size + 22) + 'px'; }
  },
};

/* ---------- Notification panel (click the clock) ---------- */
const NC = {
  isOpen() { return $('#nc').classList.contains('open'); },
  toggle() { this.isOpen() ? this.hide() : this.show(); },
  show() {
    Menubar.close(); CC.hide();
    const d = new Date();
    $('#nc').innerHTML = `
      <div class="nc-w">
        <div class="nc-cal">
          <div class="nc-day"><b>${d.toLocaleDateString('en-US', { weekday: 'long' })}</b><span>${d.getDate()}</span></div>
          <div class="nc-events">${(P.today || []).map(ev => `<div class="ev" style="--c:${esc(ev.color || '#0a7aff')}"><i></i><div><b>${esc(ev.title)}</b><small>${esc(ev.time)}</small></div></div>`).join('') || '<div class="muted">No events today</div>'}</div>
        </div>
      </div>
      <div class="nc-w nc-profile" data-open="about">
        ${avatarHTML()}
        <div><b>${esc(P.name)}</b><small>${esc(P.title)}</small></div>
        <span class="nc-pill"><i></i>${esc(P.status)}</span>
      </div>
      <div class="nc-w nc-note" data-open="contact">
        <div class="nc-head">Note</div>
        <div class="nc-hand">${(P.sticky?.lines || []).slice(0, 3).map(l => `<div>${esc(l.split(' — ')[0])}</div>`).join('')}</div>
      </div>`;
    $('#nc').classList.add('open');
  },
  hide() { $('#nc').classList.remove('open'); },
};
document.addEventListener('pointerdown', e => { if (NC.isOpen() && !e.target.closest('#nc, #mb-clock, .wg-cal')) NC.hide(); });
document.addEventListener('click', e => {
  const t = e.target.closest('#nc [data-open]');
  if (t) { NC.hide(); WM.open(t.dataset.open); }
});

/* ---------- Window overview (all open windows side by side) ---------- */
const Mission = {
  on: false,
  toggle() { this.on ? this.exit() : this.enter(); },
  enter() {
    if (isMobile()) return;
    const wins = WM.list().filter(w => !w.minimized);
    if (!wins.length) return;
    Menubar.close(); CC.hide(); NC.hide();
    this.on = true;
    document.body.classList.add('mission');
    const n = wins.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
    const padX = 50, top = MB_H + 50, areaW = innerWidth - padX * 2, areaH = innerHeight - top - 120;
    const cw = areaW / cols, ch = areaH / rows;
    wins.forEach((w, i) => {
      const el = w.el, r = el.getBoundingClientRect();
      const c = i % cols, row = Math.floor(i / cols);
      const s = Math.min((cw - 40) / r.width, (ch - 50) / r.height, 1);
      const cx = padX + cw * c + cw / 2, cy = top + ch * row + ch / 2;
      el.classList.add('mc-anim');
      el.style.transform = `translate(${cx - (r.left + r.width / 2)}px, ${cy - (r.top + r.height / 2)}px) scale(${s})`;
    });
  },
  exit(focusId) {
    if (!this.on) return;
    this.on = false;
    document.body.classList.remove('mission');
    WM.list().forEach(w => {
      if (w.minimized) return;
      w.el.style.transform = '';
      setTimeout(() => w.el.classList.remove('mc-anim'), 420);
    });
    if (focusId) WM.focus(focusId);
  },
};
document.addEventListener('pointerdown', e => {
  if (!Mission.on) return;
  const w = e.target.closest('.window');
  if (w) {
    e.stopPropagation(); e.preventDefault();
    const win = WM.list().find(x => x.el === w);
    Mission.exit(win && win.id);
  } else if (e.target.closest('#mission-bg')) Mission.exit();
}, true);

/* ---------- Keyboard ---------- */
document.addEventListener('keydown', e => {
  const mod = e.metaKey || e.ctrlKey;
  const typing = e.target.closest && e.target.closest('input, textarea, [contenteditable]');
  if (mod && (e.key.toLowerCase() === 'k' || e.code === 'Space')) { e.preventDefault(); Spotlight.toggle(); return; }
  if (e.key === 'F3' || (e.ctrlKey && e.key === 'ArrowUp')) { e.preventDefault(); Mission.toggle(); return; }
  // Space on a selected desktop file opens it (like Quick Look)
  if (e.code === 'Space' && !mod && !typing) {
    const sel = $('.d-icon.selected');
    if (sel) { e.preventDefault(); DESKTOP_ITEMS[+sel.dataset.i].open(); return; }
  }
  if (e.key === 'Escape') { Menubar.close(); hideContext(); CC.hide(); NC.hide(); Mission.exit(); if (Spotlight.isOpen()) Spotlight.close(); }
});

/* ---------- Start ---------- */
document.title = `${P.name} — Portfolio`;
applyMobile();
System.apply();
Menubar.init();
Dock.init();
Desktop.init();
Widgets.init();
Spotlight.init();
tick();
setInterval(tick, 1000);
$('#shutdown .sd-btn').addEventListener('click', () => {
  $('#shutdown').classList.add('hidden');
  WM.list().forEach(w => WM.close(w.id));
  sessionStorage.removeItem('pf-booted');
  boot(welcome);
});
boot(welcome);
