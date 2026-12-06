/* ============================================================
   Icons — all drawn in SVG/CSS (no copyrighted assets)
   ============================================================ */

/* Small line glyphs (24px grid, inherit currentColor) */
const _g = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const G = {
  folder: _g('<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/>'),
  person: _g('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>'),
  star: _g('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>'),
  briefcase: _g('<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>'),
  doc: _g('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  monitor: _g('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  trash: _g('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
  chevL: _g('<path d="M15 5l-7 7 7 7" stroke-width="2.2"/>'),
  chevR: _g('<path d="M9 5l7 7-7 7" stroke-width="2.2"/>'),
  grid: _g('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
  list: _g('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" stroke-width="2"/>'),
  search: _g('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  send: _g('<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>'),
  wifi: _g('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0" stroke-width="2"/><circle cx="12" cy="19.3" r="1.2" fill="currentColor"/>'),
  battery: `<svg viewBox="0 0 30 14" style="width:25px"><rect x=".75" y=".75" width="25" height="12.5" rx="3.5" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.2"/><rect x="2.6" y="2.6" width="17" height="8.8" rx="2" fill="currentColor"/><path d="M27.5 4.8v4.4a2.2 2.2 0 0 0 0-4.4z" fill="currentColor" fill-opacity=".5"/></svg>`,
  cc: _g('<rect x="3" y="5" width="18" height="6" rx="3"/><circle cx="17.5" cy="8" r="1.4" fill="currentColor"/><rect x="3" y="13" width="18" height="6" rx="3"/><circle cx="6.5" cy="16" r="1.4" fill="currentColor"/>'),
  moon: _g('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  sun: _g('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>'),
  bt: _g('<path d="M7 7l10 10-5 4V3l5 4L7 17"/>'),
  download: _g('<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>'),
  zoomIn: _g('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8 11h6M11 8v6"/>'),
  zoomOut: _g('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8 11h6"/>'),
  image: _g('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 16l-5-5-9 9"/>'),
  info: _g('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01" stroke-width="2.2"/>'),
  phone: _g('<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  mail: _g('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>'),
  link: _g('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  code: _g('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>'),
  camera: _g('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".8" fill="currentColor"/>'),
  grid9: _g('<path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>'),
};

/* App icons: rounded tile + glyph */
const _tile = (bg, glyph, cls = '') => `<div class="ico ${cls}" style="--bg:${bg}">${glyph}</div>`;

/* File icons (desktop / folders) */
const FILE = {
  folder: `<svg viewBox="0 0 64 64"><path d="M5 15a4 4 0 0 1 4-4h14.5l5 5H55a4 4 0 0 1 4 4v4H5z" fill="#2b8ad8"/><rect x="5" y="20" width="54" height="36" rx="4" fill="#5db7f3"/><rect x="5" y="20" width="54" height="3.5" rx="1.75" fill="#8fd0fa"/></svg>`,
  pdf: `<svg viewBox="0 0 64 64"><path d="M14 4h25l13 13v43H14z" fill="#fff" stroke="#c9c9ce" stroke-width="1.5"/><path d="M39 4v13h13" fill="#eeeef2" stroke="#c9c9ce" stroke-width="1.5" stroke-linejoin="round"/><g stroke="#dedee3" stroke-width="2"><path d="M20 24h16M20 29h26M20 34h22M20 39h26"/></g><rect x="20" y="46" width="26" height="9" rx="2" fill="#ff3b30"/><text x="33" y="53" font-size="7" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">PDF</text></svg>`,
  txt: `<svg viewBox="0 0 64 64"><path d="M14 4h25l13 13v43H14z" fill="#fff" stroke="#c9c9ce" stroke-width="1.5"/><path d="M39 4v13h13" fill="#eeeef2" stroke="#c9c9ce" stroke-width="1.5" stroke-linejoin="round"/><g stroke="#b9b9c0" stroke-width="1.6"><path d="M20 22h14M20 27h26M20 32h24M20 37h26M20 42h18M20 47h25M20 52h20"/></g></svg>`,
  zip: `<svg viewBox="0 0 64 64"><path d="M14 4h25l13 13v43H14z" fill="#fff" stroke="#c9c9ce" stroke-width="1.5"/><path d="M39 4v13h13" fill="#eeeef2" stroke="#c9c9ce" stroke-width="1.5" stroke-linejoin="round"/><g fill="#8e8e93"><rect x="28" y="6" width="5" height="4"/><rect x="33" y="10" width="5" height="4"/><rect x="28" y="14" width="5" height="4"/><rect x="33" y="18" width="5" height="4"/><rect x="28" y="22" width="5" height="4"/><rect x="29" y="28" width="8" height="10" rx="2"/></g></svg>`,
};

const ICONS = {
  files: _tile('linear-gradient(180deg,#7dd3ff 0%,#1d8cf0 100%)',
    `<svg viewBox="0 0 64 64"><path d="M8 17a4 4 0 0 1 4-4h13l5 5h22a4 4 0 0 1 4 4v24a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill="#cfe9ff"/><path d="M8 24h48v22a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill="#fff"/></svg>`),
  about: _tile('linear-gradient(180deg,#ffc56e 0%,#f08a24 100%)',
    `<svg viewBox="0 0 64 64"><rect x="9" y="11" width="46" height="42" rx="6" fill="#fff"/><circle cx="32" cy="27" r="7.5" fill="#f39a3a"/><path d="M18 46c2-7.5 7.5-10.5 14-10.5S44 38.5 46 46z" fill="#f39a3a"/></svg>`),
  notes: _tile('linear-gradient(180deg,#ffd84a 0%,#f6c619 26%,#fffdf6 26%,#f1eee4 100%)',
    `<svg viewBox="0 0 64 64"><g stroke="#cfc9b4" stroke-width="1.6"><path d="M0 31h64M0 40h64M0 49h64M0 58h64"/></g><g fill="#e8b10c"><circle cx="10" cy="8" r="1.4"/><circle cx="16" cy="8" r="1.4"/><circle cx="22" cy="8" r="1.4"/><circle cx="28" cy="8" r="1.4"/><circle cx="34" cy="8" r="1.4"/><circle cx="40" cy="8" r="1.4"/><circle cx="46" cy="8" r="1.4"/><circle cx="52" cy="8" r="1.4"/></g></svg>`, 'full'),
  terminal: _tile('linear-gradient(180deg,#4c4c50 0%,#1c1c1e 100%)',
    `<svg viewBox="0 0 64 64"><rect x="7" y="9" width="50" height="46" rx="6" fill="#0b0b0c" stroke="#5c5c61" stroke-width="1.2"/><path d="M16 23l9 7-9 7" stroke="#e8e8e8" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 39h14" stroke="#e8e8e8" stroke-width="3.6" stroke-linecap="round"/></svg>`, 'full'),
  contact: _tile('linear-gradient(180deg,#5fd0ff 0%,#0a6cf0 100%)',
    `<svg viewBox="0 0 64 64"><rect x="5" y="14" width="54" height="37" rx="5" fill="#fff"/><path d="M7 17l25 19 25-19" fill="none" stroke="#2f8ef3" stroke-width="3" stroke-linejoin="round"/></svg>`),
  resume: _tile('linear-gradient(180deg,#ffffff 0%,#e6e6eb 100%)',
    `<svg viewBox="0 0 64 64"><path d="M14 4h26l12 12v44H14z" fill="#fff" stroke="#c7c7cc" stroke-width="2"/><path d="M40 4v12h12" fill="#ececf0" stroke="#c7c7cc" stroke-width="2" stroke-linejoin="round"/><path d="M20 24h16M20 54h24" stroke="#d1d1d6" stroke-width="2.4"/><rect x="8" y="33" width="36" height="15" rx="3" fill="#ff3b30"/><text x="26" y="44.5" font-size="10.5" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">PDF</text></svg>`),
  settings: _tile('linear-gradient(180deg,#e0e0e4 0%,#8e8e93 100%)',
    `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="18" fill="none" stroke="#48484a" stroke-width="9" stroke-dasharray="5.6 3.82"/><circle cx="32" cy="32" r="14" fill="#5a5a5e"/><circle cx="32" cy="32" r="6.5" fill="#d1d1d6"/></svg>`, 'full'),
  github: _tile('linear-gradient(180deg,#3d3d40 0%,#0e0e0f 100%)',
    `<svg viewBox="0 0 64 64"><path d="M23 20l-12 12 12 12M41 20l12 12-12 12" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 15l-8 34" stroke="#8ab4ff" stroke-width="4.5" stroke-linecap="round"/></svg>`),
  linkedin: _tile('linear-gradient(180deg,#2d8fdc 0%,#0a66c2 100%)',
    `<svg viewBox="0 0 64 64"><text x="32" y="47" font-size="40" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial,Helvetica,sans-serif">in</text></svg>`),
  instagram: _tile('radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285aeb 90%)',
    `<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="4.5"><rect x="11" y="11" width="42" height="42" rx="12"/><circle cx="32" cy="32" r="10"/><circle cx="44.5" cy="19.5" r="2.2" fill="#fff" stroke="none"/></svg>`),
  trash: `<div class="ico bare full"><svg viewBox="0 0 64 64"><path d="M13 15h38l-3.6 43a4 4 0 0 1-4 3.7H20.6a4 4 0 0 1-4-3.7z" fill="rgba(255,255,255,.42)" stroke="rgba(255,255,255,.85)" stroke-width="1.4"/><g stroke="rgba(110,110,120,.5)" stroke-width="1.3"><path d="M20 21l2.2 36M26.5 21l1 36M32 21v36M37.5 21l-1 36M44 21l-2.2 36"/></g><ellipse cx="32" cy="15" rx="19" ry="3.6" fill="rgba(255,255,255,.7)" stroke="rgba(255,255,255,.95)" stroke-width="1"/></svg></div>`,
  txt: `<div class="ico bare full">${FILE.txt}</div>`,
};
