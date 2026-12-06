// Prints the CV PDFs from js/data.js with Microsoft Edge (Windows):
//   assets/Viraj_Sangale_Product_Manager_CV.pdf   ← resume
//   assets/Viraj_Sangale_Founders_Office_CV.pdf   ← versions.cos.resume
// Run after editing CV content:   node tools/make-cvs.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const root = path.join(__dirname, '..');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

// Load the site data and the CV template from js/apps.js
const win = {};
new Function('window', fs.readFileSync(path.join(root, 'js/data.js'), 'utf8'))(win);
const P = win.PROFILE;
const apps = fs.readFileSync(path.join(root, 'js/apps.js'), 'utf8');
const css = apps.match(/const RESUME_CSS = `([\s\S]*?)`;/)[1];
const fn = apps.match(/function resumeHTML\(R = P\.resume\) \{[\s\S]*?\n\}\n/)[0];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shortUrl = u => (u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const resumeHTML = new Function('P', 'esc', 'shortUrl', fn + '; return resumeHTML;')(P, esc, shortUrl);

const cos = P.versions.cos;
const CVS = [
  { file: P.resumeFile, R: P.resume },
  { file: cos.resumeFile, R: { ...cos.resume, skills: cos.resume.skills || cos.skills } },
];

const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  for (const { file, R } of CVS) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-'));
    const html = path.join(tmp, 'cv.html');
    fs.writeFileSync(html, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(P.name)} - CV</title><style>${css}</style></head><body><div class="page">${resumeHTML(R)}</div></body></html>`);
    const out = path.join(root, file);
    if (fs.existsSync(out)) fs.unlinkSync(out);
    spawn(EDGE, ['--headless', '--disable-gpu', `--user-data-dir=${path.join(tmp, 'edge')}`, '--no-pdf-header-footer',
      `--print-to-pdf=${out}`, 'file:///' + html.split(path.sep).join('/')], { stdio: 'ignore' });
    // Edge can hand off to another process, so wait for the file instead of the process
    let size = -1;
    for (let i = 0; i < 60; i++) {
      await wait(500);
      if (fs.existsSync(out)) {
        const now = fs.statSync(out).size;
        if (now > 0 && now === size) break;
        size = now;
      }
    }
    if (!fs.existsSync(out)) throw new Error('Edge did not write ' + file);
    const pages = (fs.readFileSync(out, 'latin1').match(/\/Type\s*\/Page\b/g) || []).length;
    console.log(`${file}: ${fs.statSync(out).size} bytes, ${pages} page(s)`);
  }
})();
