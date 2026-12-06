// CV layout used by tools/make-cvs.cjs (one-page A4 CV, printed with Microsoft Edge)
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

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shortUrl = u => (u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

// P: the profile from js/data.js. Returns resumeHTML(R) for a given CV config.
module.exports = (P) => {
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
  return { css: RESUME_CSS, esc, resumeHTML };
};
