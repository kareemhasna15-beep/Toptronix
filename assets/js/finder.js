/* Oil Finder: manual search, and maker → specification. It shows only what is written in the product data. */
(() => { const run = () => {
  if (!document.getElementById('fq')) return;
  const X = window.TX, { find, why, table, esc } = window.TXS, $ = i => document.getElementById(i), u = new URLSearchParams(window.TXV ? TXV.q : location.search);
  const put = s => { if (!window.TXV) try { history.replaceState(null, '', location.pathname + s); } catch { /* opened as a file */ } }, warn = `<p class="warn">${esc(X.w)}</p>`;
  const q = $('fq'), draw = () => { const s = q.value.trim(); if (!s) { $('fres').innerHTML = ''; return; } const r = find(s); $('fres').innerHTML = r.length ? `<p style="font-weight:500">${r.length} product${r.length === 1 ? '' : 's'}${r.length > 40 ? ', the first 40 are shown' : ''}</p>${table(r.slice(0, 40), p => why(p, s))}${warn}` : `<p class="none">Nothing found for “${esc(s)}”. Type only the number, for example 504 00, or choose a maker below.</p>`; };
  q.addEventListener('input', () => { put(q.value.trim() ? '?q=' + encodeURIComponent(q.value.trim()) : ''); draw(); });
  let mk = '', code = '';
  const nat = new Intl.Collator('en', { numeric: true });
  function show(move) {
    document.querySelectorAll('[data-maker]').forEach(b => b.setAttribute('aria-pressed', b.dataset.maker === mk));
    const m = X.m[mk]; if (!m) { $('mres').innerHTML = ''; return; }
    const codes = Object.keys(m.c).sort(nat.compare), set = code && m.c[code] ? m.c[code] : m.p, ids = Object.keys(set).map(Number).sort((a, b) => a - b);
    $('mres').innerHTML = `<h3 style="margin-bottom:10px" tabindex="-1">${esc(m.n)}</h3>${codes.length ? `<div class="codes" role="group" aria-label="Specification"><button class="pick" type="button" data-code="" aria-pressed="${!code}">All</button>${codes.map(c => `<button class="pick" type="button" data-code="${esc(c)}" aria-pressed="${c === code}">${esc(c)}</button>`).join('')}</div>` : ''}<p style="font-weight:500;margin:18px 0 8px">${ids.length} product${ids.length === 1 ? ' lists' : 's list'} ${esc(code ? (code.toLowerCase().startsWith(m.n.toLowerCase()) ? code : m.n + ' ' + code) : m.n)}</p>${table(ids.map(i => X.p[i]), p => [...new Set(set[X.p.indexOf(p)])].join(', '))}${warn}`;
    if (move) $('mres').scrollIntoView({ block: 'start' });
  }
  $('by').addEventListener('click', e => {
    const a = e.target.closest('[data-maker]'), b = e.target.closest('[data-code]'); if (!a && !b) return;
    if (a) { mk = a.dataset.maker === mk ? '' : a.dataset.maker; code = ''; } else code = b.dataset.code;
    put(mk ? '?maker=' + mk + (code ? '&code=' + encodeURIComponent(code) : '') : ''); show(!!a && !!mk);
  });
  if (u.get('maker') && X.m[u.get('maker')]) { mk = u.get('maker'); code = u.get('code') || ''; show(true); } else if (u.get('q')) { q.value = u.get('q'); draw(); }
};
  window.TXV ? TXV.run.finder = run : run();
})();
