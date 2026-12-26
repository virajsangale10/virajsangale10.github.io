/* ============================================================
   Builds the page from js/data.js
   ============================================================ */
(() => {
  const P = { ...window.PROFILE, ...((window.PROFILE.versions || {})[window.SITE_VERSION] || {}) };
  const ROOT = window.SITE_ROOT || '';
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const file = u => esc(/^(https?|data):/.test(u) ? u : ROOT + u);
  const out = 'target="_blank" rel="noopener"';
  const todo = t => (window.SITE_PREVIEW && t ? `<p class="todo"><b>Only in this preview:</b> ${esc(t)}</p>` : '');

  $('#cv').href = ROOT + P.resumeFile;

  $('#home').innerHTML = `
    <div class="hero-text">
      <p class="role">${esc(P.title)}</p>
      <h1>${esc(P.headline)}</h1>
      <p class="intro">${esc(P.intro)}</p>
      <div class="cta">
        <a class="btn primary" href="mailto:${esc(P.email)}">Email me</a>
        <a class="btn" href="#work">See the work</a>
      </div>
    </div>
    <img class="photo" src="${file(P.photo)}" alt="${esc(P.name)} running along a city street" width="1591" height="1063">
    <dl class="stats">${P.stats.map(([n, t]) => `<div><dt>${esc(n)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
    ${todo(P.statsTodo)}`;

  const L = P.lead;
  $('#lead').innerHTML = `
    <div class="lead-top">
      <div>
        <p class="for">${esc(L.for)}</p>
        <h3>${esc(L.name)}</h3>
        <p class="lead-line">${esc(L.line)}</p>
      </div>
      <figure class="lanes">
        <svg viewBox="0 0 548 210" role="img" aria-label="${esc(L.lanes.join(', '))} lines joining into one: ${esc(L.done)}">
          ${L.lanes.map((n, i) => { const y = 35 + i * 70; return `<path d="M74 ${y}H170C270 ${y} 250 105 350 105H388"/><text x="0" y="${y + 6}">${esc(n)}</text>`; }).join('')}
          <circle cx="388" cy="105" r="8"/><text x="408" y="111">${esc(L.done)}</text>
        </svg>
        <figcaption>An illustration, not a product screen</figcaption>
      </figure>
    </div>
    <div class="cols">${L.parts.map(([h, t]) => `<div><h4>${esc(h)}</h4><p>${esc(t)}</p></div>`).join('')}</div>
    ${todo(L.todo)}`;

  $('#platforms').innerHTML = `
    <h3>${esc(P.platformsTitle)}</h3>
    <p class="sub">${esc(P.platformsIntro)}</p>
    <div class="cols">${P.platforms.map(([h, t]) => `<div><h4>${esc(h)}</h4><p>${esc(t)}</p></div>`).join('')}</div>
    ${P.quote ? `<blockquote><p>“${esc(P.quote.text)}”</p><cite>${esc(P.quote.name)}, ${esc(P.quote.role)}</cite></blockquote>` : todo(P.quoteTodo)}`;

  $('#projects').innerHTML = P.projects.map(p => `
    <article class="card">
      <img src="${file(p.shot)}" alt="Screenshot of ${esc(p.name)}" width="1500" height="1000" loading="lazy">
      <p class="for">${esc(p.for)}</p>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.line)}</p>
      <p class="decision"><b>Key decision:</b> ${esc(p.decisions[0][0].toLowerCase())}.</p>
      <div class="cta">
        <a class="btn small primary" href="#${esc(p.id)}" aria-label="Read the ${esc(p.name)} case study">1-minute case</a>
        <a class="btn small" href="${esc(p.live)}" ${out} aria-label="Try the ${esc(p.name)} demo">Try the demo</a>
      </div>
    </article>`).join('');

  $('#jobs').innerHTML = P.experience.map(e => `
    <article class="job">
      <p class="when">${esc(e.period)}</p>
      <div><h3>${esc(e.role)}</h3><p class="org">${esc(e.org)}</p>
      <ul>${e.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </article>`).join('') + P.education.map(([d, s, y]) => `
    <article class="job edu"><p class="when">${esc(y)}</p><div><h3>${esc(d)}</h3><p class="org">${esc(s)}</p></div></article>`).join('') + `
    <article class="job edu"><p class="when">Tools and skills</p><p>${P.skills.map(esc).join(', ')}</p></article>
    ${todo(P.experienceTodo)}`;

  $('#beyond-title').textContent = P.beyondTitle;
  $('#beyond-list').innerHTML = P.beyond.map(([n, h, t]) => `<div><p class="big">${esc(n)}</p><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('');

  $('#contact-title').textContent = P.contactTitle;
  $('#contact-intro').textContent = P.contactIntro;
  $('#contact-todo').innerHTML = todo(P.contactTodo);
  $('#contact-list').innerHTML = [
    ['Email', 'mailto:' + P.email, P.email],
    ['Phone', 'tel:' + P.phone.replace(/\s/g, ''), P.phone],
    ['LinkedIn', P.linkedin, P.name],
    ['CV', ROOT + P.resumeFile, 'Open the PDF'],
  ].map(([k, u, v]) => `<a href="${esc(u)}" ${/^(mailto|tel):/.test(u) ? '' : out}><span>${k}</span><b>${esc(v)}</b></a>`).join('');
  $('#more').innerHTML = `<a href="${esc(P.github)}" ${out}>GitHub</a><a href="${esc(P.instagram.url)}" ${out}>Running log, @${esc(P.instagram.handle)}</a>`;

  /* ---------- Case studies: /#upstream opens that one ---------- */
  const box = $('#case');
  let pushed = false, readAt = 0;
  const find = () => P.projects.find(p => p.id === location.hash.slice(1));
  function show(p) {
    $('#case-body').innerHTML = `
      <p class="for">${esc(p.for)}</p>
      <h2 id="case-title">${esc(p.name)}</h2>
      <p class="lead-line">${esc(p.line)}</p>
      <h3>The problem</h3><p>${esc(p.problem)}</p>
      <h3>My role</h3><p>${esc(p.role)}</p>
      <h3>Decisions that shaped it</h3>
      <ol>${p.decisions.map(([h, t]) => `<li><b>${esc(h)}</b><p>${esc(t)}</p></li>`).join('')}</ol>
      <h3>The result</h3><p>${esc(p.result)}</p>
      <p class="honest">${esc(p.honest)}</p>
      <div class="cta"><a class="btn primary" href="${esc(p.live)}" ${out}>Try the demo</a><a class="btn" href="${esc(p.code)}#readme" ${out}>Full write-up and code</a></div>`;
    if (!box.open) { readAt = scrollY; box.showModal(); document.documentElement.classList.add('locked'); }
    box.scrollTop = 0;
  }
  const stay = () => scrollTo({ top: readAt, behavior: 'instant' });
  function sync() {
    const p = find();
    if (p) return show(p);
    if (box.open) { box.close(); stay(); requestAnimationFrame(stay); }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !P.projects.some(p => '#' + p.id === a.hash)) return;
    e.preventDefault();
    history.pushState(null, '', a.hash);
    pushed = true;
    sync();
  });
  const close = () => box.close();
  $('#case-x').onclick = close;
  box.addEventListener('click', e => { if (e.target === box) close(); });
  box.addEventListener('close', () => {
    document.documentElement.classList.remove('locked');
    if (find()) { if (pushed) history.back(); else history.replaceState(null, '', location.pathname); }
    pushed = false;
  });
  addEventListener('popstate', sync);
  sync();
})();
