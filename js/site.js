/* ============================================================
   The site (phone and laptop): one scrolling page built from js/data.js
   ============================================================ */
(() => {
  const P = window.PROFILE;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const short = u => (u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const first = P.name.split(' ')[0];

  // Which version this page is: main (mix), /p/ (product) or /c/ (Founder's Office)
  const V = (P.versions && P.versions[window.SITE_VERSION]) || {};
  const ROOT = window.SITE_ROOT || '';
  const url = u => (!u || /^(https?:|mailto:|tel:)/.test(u)) ? u : ROOT + u;
  const order = V.projectOrder || P.projects.map(p => p.id);
  const PROJECTS = order.map(id => P.projects.find(p => p.id === id)).filter(Boolean);
  const CV = url(V.resumeFile || P.resumeFile);

  // Facts from the CV
  const STATS = V.stats || [
    ['~2 yrs', "in a founder's office"],
    ['30%+', 'client efficiency on a finance app I led'],
    ['50–60%', 'less manual work on internal platforms'],
    ['21.1 km', 'half marathon finisher'],
  ];
  const STEPS = V.steps || [
    ['Understand', 'Talk to users and read the data until the real cause shows up.'],
    ['Decide', 'Write the PRD and make the trade-offs with engineering, ops and finance.'],
    ['Build', 'Prototype it myself when that is the fastest way to a decision.'],
    ['Launch', 'Ship it with SOPs, so it never depends on one person.'],
    ['Improve', 'Run feedback loops on adoption, usability and workflows.'],
  ];
  const ICON = {
    demo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
  };

  /* ---------- Hero ---------- */
  $('#home').innerHTML = `
    <div class="hero-top">
      <p class="hand">hi, I'm</p>
      <div class="status"><i></i>${esc(P.status)}</div>
    </div>
    <h1><span class="l">${esc(first)}</span> <span class="l out">${esc(P.name.split(' ').slice(1).join(' '))}</span></h1>
    <div class="hero-main">
      <p class="hero-role">${esc(V.title || P.title)}</p>
      <p class="hero-bio">${esc(V.intro || P.bio.split(/(?<=\.)\s/)[0])}</p>
      <div class="cta">
        <a class="btn big primary" href="#work">See my work</a>
        <a class="btn big" href="#contact">Say hi</a>
      </div>
    </div>
    ${P.photo ? `<figure class="photo"><img src="${esc(url(P.photo))}" alt="${esc(P.name)} running" loading="eager"></figure>` : ''}`;
  $('#about').textContent = P.about || '';
  // If the photo can't load, hide its frame instead of showing a broken image
  document.querySelectorAll('.photo img').forEach(img => img.addEventListener('error', () => img.closest('.photo').remove()));
  $('#top-cv').href = CV;

  $('#stats').innerHTML = STATS.map(([n, t]) => `<div class="stat"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join('');

  /* ---------- Projects ---------- */
  $('#route').innerHTML = PROJECTS.map((p, i) => `
    <article class="cp">
      <button class="cp-shot" data-open="${esc(p.id)}" aria-hidden="true" tabindex="-1">
        ${p.shot ? `<img src="${esc(url(p.shot))}" alt="" width="1500" height="1000" loading="lazy">`
          : `<span class="cp-words">${(p.words || [p.name]).map(w => `<span>${esc(w)}</span>`).join('')}</span>`}
      </button>
      <div class="cp-text">
        <p class="cp-km">KM ${String(i + 1).padStart(2, '0')}<span>${esc(p.year)}</span></p>
        <h3>${esc(p.name)}</h3>
        <p class="cp-tag">${esc(p.tagline)}</p>
        <button class="cp-more" data-open="${esc(p.id)}" aria-label="Read the story of ${esc(p.name)}">Read the story <i aria-hidden="true">→</i></button>
        ${p.live || p.code ? `<div class="cp-links">
          ${p.live ? `<a class="btn primary" href="${esc(p.live)}" target="_blank" rel="noopener">${ICON.demo}Live demo</a>` : ''}
          ${p.code ? `<a class="btn" href="${esc(p.code)}" target="_blank" rel="noopener">${ICON.code}Code</a>` : ''}
        </div>` : '<p class="cp-note">Company work · no public demo</p>'}
      </div>
    </article>`).join('');

  /* ---------- How I work ---------- */
  $('#steps').innerHTML = STEPS.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('');

  /* ---------- Journey ---------- */
  const job = (e, open) => `<details class="job" ${open ? 'open' : ''}>
      <summary><span class="job-when">${esc(e.period)}</span><b>${esc(e.role)}</b><span class="job-org">${esc(e.org)}</span></summary>
      <ul>${(e.points || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    </details>`;
  $('#journey-list').innerHTML = P.experience.filter(e => !e.hideOnResume).map((e, i) => job(e, i === 0)).join('')
    + P.education.map(e => `<div class="edu"><span class="job-when">${esc(e.period)}</span><b>${esc(e.degree)}</b><span class="job-org">${esc(e.school)}</span></div>`).join('');
  $('#skills').innerHTML = Object.entries(V.skills || P.skills).map(([c, l]) => `<div class="sk"><p>${esc(c)}</p><div>${l.map(s => `<span>${esc(s)}</span>`).join('')}</div></div>`).join('');

  /* ---------- Off the clock ---------- */
  const lead = P.leadership || [];
  $('#off').innerHTML = `
    ${lead.map(e => `<div class="off-card"><b>${esc(e.org)}</b><span class="job-org">${esc(e.role)}</span><p>${esc(e.points.join('. '))}.</p></div>`).join('')}
    ${P.instagram?.url ? `<a class="btn big ig" href="${esc(P.instagram.url)}" target="_blank" rel="noopener">See the runs on @${esc(P.instagram.handle)}</a>` : ''}`;

  /* ---------- Contact ---------- */
  const links = [
    ['Email', 'mailto:' + P.email, P.email],
    ...(P.phone ? [['Phone', 'tel:' + P.phone.replace(/\s/g, ''), P.phone]] : []),
    ['LinkedIn', P.links.linkedin, 'Connect'],
    ['GitHub', P.links.github, short(P.links.github)],
    ['Instagram', P.instagram?.url, '@' + (P.instagram?.handle || '')],
    ['CV (PDF)', CV, 'Download'],
  ].filter(l => l[1]);
  $('#contact-list').innerHTML = links.map(([t, u, s], i) => `
    <a class="c-row ${i === 0 ? 'primary' : ''}" href="${esc(u)}" ${/^(mailto|tel):/.test(u) ? '' : 'target="_blank" rel="noopener"'}>
      <b>${esc(t)}</b><span>${esc(s)}</span><i aria-hidden="true">→</i>
    </a>`).join('');

  /* ---------- Project sheet (README) ---------- */
  const sheet = $('#sheet'), body = $('#sheet-body'), scrim = $('#scrim');
  let readAt = 0; // where the page was when the project opened
  async function openSheet(id, push = true) {
    const p = P.projects.find(x => x.id === id);
    if (!p) return;
    if (push) history.pushState({ sheet: id }, '', '#' + id);
    $('#sheet-title').textContent = p.name;
    body.innerHTML = `
      ${p.live || p.code ? `<div class="sheet-links">
        ${p.live ? `<a class="btn big primary" href="${esc(p.live)}" target="_blank" rel="noopener">${ICON.demo}Open live demo</a>` : ''}
        ${p.code ? `<a class="btn big" href="${esc(p.code)}" target="_blank" rel="noopener">${ICON.code}GitHub repo</a>` : ''}
      </div>` : ''}
      <div class="md"><p>Loading…</p></div>`;
    if (sheet.hidden) readAt = scrollY;
    sheet.hidden = false;
    scrim.hidden = false;
    requestAnimationFrame(() => { sheet.classList.add('open'); scrim.classList.add('open'); });
    document.body.classList.add('locked');
    body.scrollTop = 0;
    $('#sheet-x').focus();
    const box = body.querySelector('.md');
    try {
      const r = await fetch(url(p.readme));
      if (!r.ok) throw new Error(r.status);
      box.innerHTML = Markdown.render(await r.text(), { repo: p.code });
    } catch (err) {
      box.innerHTML = `<p>This couldn't load.${p.code ? ` <a href="${esc(p.code)}#readme" target="_blank" rel="noopener">Read it on GitHub</a>.` : ''}</p>`;
    }
  }
  function closeSheet(fromHistory) {
    if (sheet.hidden) return;
    sheet.classList.remove('open');
    scrim.classList.remove('open');
    document.body.classList.remove('locked');
    setTimeout(() => { sheet.hidden = true; scrim.hidden = true; }, 280);
    if (!fromHistory && history.state && history.state.sheet) history.back();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (b) openSheet(b.dataset.open);
  });
  $('#sheet-x').onclick = () => closeSheet(false);
  scrim.onclick = () => closeSheet(false);
  addEventListener('popstate', e => { e.state && e.state.sheet ? openSheet(e.state.sheet, false) : closeSheet(true); });
  // Going back to a URL like /#work makes the browser jump to that section: return to where the reader was
  const stay = () => scrollTo({ top: readAt, behavior: 'instant' });
  addEventListener('popstate', e => { if (!sheet.hidden && !(e.state && e.state.sheet)) { stay(); requestAnimationFrame(stay); } });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(false); });
  // Links like /#creditdesk open that project
  const fromHash = () => {
    const id = location.hash.slice(1);
    if (!P.projects.some(p => p.id === id)) return;
    history.replaceState(null, '', location.pathname);
    openSheet(id);
  };
  addEventListener('hashchange', fromHash);
  fromHash();

  /* ---------- Active tab + reveal on scroll ---------- */
  const tabs = [...document.querySelectorAll('.tabs a, .top-nav a')];
  const watch = ['home', 'work', 'journey', 'contact'].map(id => document.getElementById(id));
  const setTab = () => {
    const y = scrollY + innerHeight * 0.35;
    let cur = 'home';
    watch.forEach(s => { if (s.offsetTop <= y) cur = s.id; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = 'contact';
    tabs.forEach(t => t.classList.toggle('on', t.dataset.tab === cur));
  };
  addEventListener('scroll', setTab, { passive: true });
  setTab();

  // Simple fade-in, only used if the GSAP animations (js/motion.js) can't run
  if (!window.gsap && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.sec h2, .cp, .steps li, .job, .edu, .sk, .off > *, .c-row, .stat').forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
})();
