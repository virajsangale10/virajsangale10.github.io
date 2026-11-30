/* ============================================================
   Window manager — open, focus, drag, resize, minimize, zoom, close
   ============================================================ */
const WM = (() => {
  const MB = 25;
  const DOCK_SPACE = 84;
  const wins = {};
  let z = 100, cascade = 0, current = null;

  const LIGHTS = `<div class="lights">
    <button class="light close" data-act="close" aria-label="Close"><svg viewBox="0 0 10 10"><path d="M2.6 2.6l4.8 4.8M7.4 2.6L2.6 7.4" stroke="#4d0000" stroke-width="1.3" stroke-linecap="round"/></svg></button>
    <button class="light min" data-act="min" aria-label="Minimize"><svg viewBox="0 0 10 10"><path d="M2 5h6" stroke="#985700" stroke-width="1.4" stroke-linecap="round"/></svg></button>
    <button class="light max" data-act="max" aria-label="Zoom"><svg viewBox="0 0 10 10"><path d="M2.6 7V2.6H7zM7.4 3v4.4H3z" fill="#006500"/></svg></button>
  </div>`;
  const RESIZERS = ['e', 'w', 's', 'se', 'sw'].map(d => `<div class="rz ${d}" data-dir="${d}"></div>`).join('');
  const NO_DRAG = 'button, input, textarea, select, a, .seg, [contenteditable], [data-nodrag]';
  const small = () => document.body.classList.contains('mobile');
  const changed = () => window.onWindowsChange && window.onWindowsChange();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function open(id, args) {
    const app = APPS[id];
    if (!app) return;
    if (app.link) { const url = app.link(); if (url) window.open(url, '_blank', 'noopener'); return; }

    const ex = wins[id];
    if (ex) {
      if (ex.minimized) restore(id);
      focus(id);
      if (args && ex.onArgs) ex.onArgs(args);
      return ex;
    }

    Dock.bounce(id);
    const el = document.createElement('div');
    el.className = `window opening ${app.custom ? 'custom' : ''} ${app.cls || ''}`;
    const vw = innerWidth, vh = innerHeight;
    const w = Math.min(app.width || 700, vw - 24);
    const h = Math.min(app.height || 460, vh - MB - DOCK_SPACE - 10);
    const off = (cascade++ % 6) * 26;
    const left = clamp(Math.round((vw - w) / 2 - 65 + off), 0, Math.max(0, vw - w));
    const top = clamp(Math.round(MB + (vh - MB - DOCK_SPACE - h) / 2 - 40 + off), MB + 4, Math.max(MB + 4, vh - DOCK_SPACE - h));
    el.style.cssText = `left:${left}px;top:${top}px;width:${w}px;height:${h}px`;
    el.innerHTML = `<div class="titlebar">${LIGHTS}<div class="title">${app.title}</div></div><div class="win-body"></div>${app.resizable === false ? '' : RESIZERS}`;
    if (app.resizable === false) el.querySelector('.light.max').classList.add('disabled');
    document.getElementById('windows').appendChild(el);

    const win = {
      id, el, app, minimized: false, maxed: false, prev: null, onArgs: null, onClose: null,
      setTitle(t) { el.querySelector('.title').textContent = t; },
      close: () => close(id),
    };
    wins[id] = win;

    // Windows grow out of their dock icon
    const dr = Dock.rectOf(id);
    if (dr && !small()) {
      el.classList.add('from-dock');
      el.style.transformOrigin = `${dr.left + dr.width / 2 - left}px ${dr.top + dr.height / 2 - top}px`;
    }
    el.addEventListener('animationend', () => {
      el.classList.remove('opening', 'from-dock');
      el.style.transformOrigin = '';
    }, { once: true });
    el.addEventListener('pointerdown', () => focus(id), true);
    el.querySelector('.lights').addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      e.stopPropagation();
      const a = b.dataset.act;
      if (a === 'close') close(id);
      else if (a === 'min') minimize(id);
      else if (a === 'max' && app.resizable !== false) toggleMax(id);
    });
    setupDrag(win);
    setupResize(win);

    if (small()) toggleMax(id, true);   // phones: every window fills the screen
    focus(id);
    changed();
    try { app.render(el.querySelector('.win-body'), win, args || {}); }
    catch (err) { console.error(err); }
    return win;
  }

  function setupDrag(win) {
    const el = win.el;
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0 || small()) return;
      const zone = e.target.closest('.titlebar, .toolbar, [data-drag]');
      if (!zone || !el.contains(zone) || e.target.closest(NO_DRAG)) return;
      if (win.maxed) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop, w = el.offsetWidth;
      const move = ev => {
        el.style.left = clamp(ox + ev.clientX - sx, 80 - w, innerWidth - 80) + 'px';
        el.style.top = clamp(oy + ev.clientY - sy, MB, innerHeight - 40) + 'px';
      };
      const up = () => {
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', up);
        document.body.classList.remove('dragging');
      };
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      document.body.classList.add('dragging');
    });
    el.addEventListener('dblclick', e => {
      const zone = e.target.closest('.titlebar, .toolbar, [data-drag]');
      if (zone && !e.target.closest(NO_DRAG) && win.app.resizable !== false) toggleMax(win.id);
    });
  }

  function setupResize(win) {
    const el = win.el;
    el.querySelectorAll('.rz').forEach(h => h.addEventListener('pointerdown', e => {
      if (small()) return;
      e.preventDefault();
      e.stopPropagation();
      const dir = h.dataset.dir, sx = e.clientX, sy = e.clientY;
      const r = { l: el.offsetLeft, w: el.offsetWidth, h: el.offsetHeight };
      const minW = win.app.minWidth || 380, minH = win.app.minHeight || 240;
      const move = ev => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (dir.includes('e')) el.style.width = Math.max(minW, r.w + dx) + 'px';
        if (dir.includes('s')) el.style.height = Math.max(minH, r.h + dy) + 'px';
        if (dir.includes('w')) {
          const nw = Math.max(minW, r.w - dx);
          el.style.width = nw + 'px';
          el.style.left = (r.l + r.w - nw) + 'px';
        }
      };
      const up = () => {
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', up);
        document.body.classList.remove('dragging');
        win.onResize && win.onResize();
      };
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      document.body.classList.add('dragging');
    }));
  }

  function maxRect() {
    if (small()) {
      const dock = document.querySelector('.dock-inner');
      const dockH = dock ? dock.offsetHeight + 10 : 66;
      return { left: 4, top: MB + 4, width: innerWidth - 8, height: innerHeight - MB - 8 - dockH };
    }
    return { left: 0, top: MB, width: innerWidth, height: innerHeight - MB - DOCK_SPACE };
  }

  function toggleMax(id, instant) {
    const w = wins[id];
    if (!w) return;
    if (small() && w.maxed) return;   // phones: windows stay full size
    const el = w.el;
    if (!instant) {
      el.classList.add('animating');
      setTimeout(() => { el.classList.remove('animating'); w.onResize && w.onResize(); }, 340);
    }
    if (!w.maxed) {
      w.prev = { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height };
      const r = maxRect();
      Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      w.maxed = true;
      el.classList.add('maxed');
    } else {
      Object.assign(el.style, w.prev);
      w.maxed = false;
      el.classList.remove('maxed');
    }
  }

  function minimize(id) {
    const w = wins[id];
    if (!w || w.minimized) return;
    const el = w.el;
    const r = el.getBoundingClientRect();
    const t = Dock.rectOf(id);
    const tx = t ? (t.left + t.width / 2) - (r.left + r.width / 2) : 0;
    const ty = t ? (t.top + t.height / 2) - (r.top + r.height / 2) : innerHeight - r.top;
    el.classList.add('minimizing');
    el.style.transform = `translate(${tx}px, ${ty}px) scale(.06)`;
    el.style.opacity = '0';
    w.minimized = true;
    setTimeout(() => { if (w.minimized) el.style.visibility = 'hidden'; }, 460);
    focusTop();
  }

  function restore(id) {
    const w = wins[id];
    if (!w) return;
    const el = w.el;
    el.style.visibility = '';
    void el.offsetWidth;
    el.style.transform = '';
    el.style.opacity = '';
    w.minimized = false;
    setTimeout(() => { if (!w.minimized) el.classList.remove('minimizing'); }, 470);
  }

  function focus(id) {
    const w = wins[id];
    if (!w) return;
    Object.values(wins).forEach(o => o.el.classList.toggle('focused', o === w));
    if (current !== id || +w.el.style.zIndex !== z) w.el.style.zIndex = ++z;
    current = id;
    Menubar.setApp(w.app.dockLabel || w.app.title);
    changed();
  }

  function blurAll() {
    Object.values(wins).forEach(o => o.el.classList.remove('focused'));
    current = null;
    Menubar.setApp('Files');
    changed();
  }

  function focusTop() {
    const top = Object.values(wins).filter(w => !w.minimized).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
    top ? focus(top.id) : blurAll();
  }

  function close(id) {
    const w = wins[id];
    if (!w) return;
    w.onClose && w.onClose();
    w.el.classList.add('closing');
    delete wins[id];
    if (current === id) current = null;
    setTimeout(() => w.el.remove(), 170);
    focusTop();
    changed();
  }

  addEventListener('resize', () => {
    Object.values(wins).forEach(w => {
      if (w.maxed) {
        const r = maxRect();
        Object.assign(w.el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      }
    });
  });

  return {
    open, close, minimize, restore, toggleMax, focus, blurAll,
    isOpen: id => !!wins[id],
    list: () => Object.values(wins),
    current: () => (current ? wins[current] : null),
  };
})();
