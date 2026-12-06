// Makes the role versions of the site from index.html:
//   p/index.html  → product roles (uses versions.pm in js/data.js)
//   c/index.html  → Founder's Office / Chief of Staff roles (versions.cos)
// Run after any change to index.html:   node tools/make-versions.cjs
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const VERSIONS = { p: 'pm', c: 'cos' };

for (const [folder, key] of Object.entries(VERSIONS)) {
  let html = src
    .replace(/(href|src)="(css|js|assets)\//g, '$1="../$2/')
    .replace('<title>', '<meta name="robots" content="noindex">\n<title>');
  const marker = '  <script src="../js/data.js';
  if (!html.includes(marker)) throw new Error('data.js script tag not found in index.html');
  html = html.replace(marker, `  <script>window.SITE_VERSION = '${key}'; window.SITE_ROOT = '../';</script>\n${marker}`);
  fs.mkdirSync(path.join(root, folder), { recursive: true });
  fs.writeFileSync(path.join(root, folder, 'index.html'), html);
  console.log(`wrote ${folder}/index.html (${key})`);
}
