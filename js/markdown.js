/* ============================================================
   Markdown → HTML for project READMEs.
   All text is escaped first; only http(s)/mailto links are kept.
   ctx = { repo: 'https://github.com/user/name' } resolves relative links.
   ============================================================ */
const Markdown = (() => {
  const e = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LIST = /^(\s*)([-*+]|\d+\.)(\s+)(.*)$/;
  const isSep = l => l !== undefined && l.includes('-') && l.includes('|') && /^\s*\|?[\s:|-]+\|?\s*$/.test(l);
  const isTable = (ls, i) => ls[i].includes('|') && isSep(ls[i + 1]);
  const startsBlock = (ls, i) => /^(#{1,6}\s|\s*```|>|\s*(-{3,}|\*{3,})\s*$)/.test(ls[i]) || LIST.test(ls[i]) || isTable(ls, i);

  function url(u, ctx, img) {
    if (/^(https?:|mailto:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith('//') || !ctx.repo) return '';
    const p = u.replace(/^\.?\//, '');
    if (img) return ctx.repo.replace('https://github.com/', 'https://raw.githubusercontent.com/') + '/main/' + p;
    return p.startsWith('#') ? ctx.repo + p : ctx.repo + '/blob/main/' + p;
  }

  function inline(src, ctx) {
    const stash = [];
    const keep = h => `\u0000${stash.push(h) - 1}\u0000`;
    let s = src.replace(/\u0000/g, '');
    s = s.replace(/`([^`]+)`/g, (_, c) => keep(`<code>${e(c)}</code>`));
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => { const h = url(u, ctx, true); return keep(h ? `<img src="${e(h)}" alt="${e(a)}">` : e(a)); });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => { const h = url(u, ctx); const x = style(e(t)); return keep(h ? `<a href="${e(h)}" target="_blank" rel="noopener">${x}</a>` : x); });
    s = s.replace(/https?:\/\/[^\s<>*)\u0000]+/g, u => keep(`<a href="${e(u)}" target="_blank" rel="noopener">${e(u)}</a>`));
    s = style(e(s));
    while (/\u0000\d+\u0000/.test(s)) s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[+i]);
    return s;
  }
  const style = s => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));

  function blocks(ls, ctx) {
    let out = '', i = 0;
    while (i < ls.length) {
      const l = ls[i];
      if (!l.trim()) { i++; continue; }
      let m;
      if ((m = l.match(/^(\s*)```/))) {
        const pad = m[1].length, code = [];
        for (i++; i < ls.length && !/^\s*```\s*$/.test(ls[i]); i++) code.push(ls[i].slice(Math.min(pad, ls[i].search(/\S|$/))));
        i++;
        out += `<pre><code>${e(code.join('\n'))}</code></pre>`;
      } else if ((m = l.match(/^(#{1,6})\s+(.*?)\s*#*$/))) {
        out += `<h${m[1].length}>${inline(m[2], ctx)}</h${m[1].length}>`; i++;
      } else if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) {
        out += '<hr>'; i++;
      } else if (l.startsWith('>')) {
        const q = [];
        while (i < ls.length && ls[i].startsWith('>')) q.push(ls[i++].replace(/^>\s?/, ''));
        out += `<blockquote>${blocks(q, ctx)}</blockquote>`;
      } else if (isTable(ls, i)) {
        const head = cells(l); let rows = '';
        for (i += 2; i < ls.length && ls[i].trim() && ls[i].includes('|'); i++) {
          const c = cells(ls[i]);
          rows += `<tr>${head.map((_, k) => `<td>${inline(c[k] || '', ctx)}</td>`).join('')}</tr>`;
        }
        out += `<div class="md-table"><table><thead><tr>${head.map(h => `<th>${inline(h, ctx)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
      } else if ((m = l.match(LIST))) {
        const base = m[1].length, num = /\d/.test(m[2]), start = parseInt(m[2], 10);
        let items = '';
        while (i < ls.length && (m = ls[i].match(LIST)) && m[1].length === base && /\d/.test(m[2]) === num) {
          const w = base + m[2].length + m[3].length, it = [m[4]];
          for (i++; i < ls.length; i++) {
            const n = ls[i];
            if (!n.trim()) { if (i + 1 < ls.length && /^\s*$/.test(ls[i + 1]) === false && ls[i + 1].search(/\S/) > base) { it.push(''); continue; } break; }
            if (n.search(/\S/) > base) it.push(n.slice(Math.min(w, n.search(/\S/))));
            else break;
          }
          const h = blocks(it, ctx);
          items += `<li>${h.replace(/^<p>([\s\S]*?)<\/p>/, '$1')}</li>`;
          let j = i; while (j < ls.length && !ls[j].trim()) j++;
          const nx = j < ls.length && ls[j].match(LIST);
          if (nx && nx[1].length === base && /\d/.test(nx[2]) === num) i = j;
        }
        out += num ? `<ol start="${start}">${items}</ol>` : `<ul>${items}</ul>`;
      } else {
        const p = [l.trim()];
        for (i++; i < ls.length && ls[i].trim() && !startsBlock(ls, i); i++) p.push(ls[i].trim());
        out += `<p>${inline(p.join(' '), ctx)}</p>`;
      }
    }
    return out;
  }
  return { render: (md, ctx = {}) => blocks(md.replace(/\r\n?/g, '\n').split('\n'), ctx) };
})();
