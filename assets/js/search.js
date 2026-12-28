/* Product search for the catalog and the Oil Finder. Runs in the browser with MiniSearch. */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const R = document.body.dataset.root, X = window.TX, clean = s => s.toLowerCase().replace(/[^a-z0-9.]+/g, '').replace(/\.(?!\d)/g, '');
  // every word, every part of a word, and neighbouring words joined: "5W-40" also as "5w40", "dexos 2" also as "dexos2"
  const words = s => { const w = String(s).split(/[\s,;/()]+/).map(clean).filter(Boolean), out = new Set(w); String(s).split(/[^A-Za-z0-9.]+/).map(clean).filter(Boolean).forEach(x => out.add(x)); for (let i = 1; i < w.length; i++) out.add(w[i - 1] + w[i]); for (let i = 2; i < w.length; i++) if (/^\d+$/.test(w[i]) && /^\d+$/.test(w[i - 1])) out.add(w[i - 2] + w[i - 1] + w[i]); return [...out]; };
  const m = new MiniSearch({ idField: 's', fields: ['n', 'v', 'a', 'x', 't', 'c'], storeFields: [], tokenize: words, processTerm: t => t, extractField: (d, f) => f === 'a' ? d.a.join(' ') : f === 'x' ? d.x.join(' ; ') : f === 'c' ? X.c[d.c] : d[f] });
  m.addAll(X.p); const by = Object.fromEntries(X.p.map(p => [p.s, p]));
  const qwords = s => String(s).split(/[\s,;/()]+/).map(clean).filter(Boolean);
  const opt = { tokenize: qwords, combineWith: 'AND', boost: { n: 5, v: 4, a: 3 }, prefix: t => t.length > 1, fuzzy: t => /\d/.test(t) || t.length < 5 ? false : .2 };
  const find = s => {
    let w = qwords(s); if (!w.length) return [];
    let r = m.search(s, opt);
    if (!r.length && w.length > 1) r = m.search(w.join(''), opt);                    // "5w 40", "dexos 2"
    if (!r.length && w.length > 1) r = m.search(w.slice(1).join(''), opt).filter(x => (by[x.id].x.join(' ') + ' ' + X.c[by[x.id].c] + by[x.id].n).toLowerCase().includes(w[0].slice(0, 2)));  // "VW 50400"
    const j = w.join(''), top = p => clean(p.n) === j ? 0 : clean(p.n).endsWith(j) || clean(p.n).startsWith(j) ? 1 : 2;
    return r.map(x => by[x.id]).map((p, i) => [top(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  };
  const why = (p, s) => { const w = qwords(s).filter(t => t.length > 1), j = w.join(''); if (!w.length) return ''; if (clean(p.n + p.v).includes(j)) return ''; const a = p.a.find(x => clean(x).startsWith(w[0])); if (a) return 'Article ' + a; const t = p.x.filter(x => { const c = clean(x); return c.includes(j) || w.every(k => c.includes(k)); }); return t.slice(0, 2).join(', '); };
  const table = (list, note) => `<table class="list"><thead><tr><th>Name</th><th>Product group</th><th>Composition</th><th><span class="vh">Open</span></th></tr></thead><tbody>${list.map(p => { const h = note(p); return `<tr><th scope="row"><a href="${R}products/${p.s}.html">${esc(p.n)}</a>${h ? `<span class="hit">${esc(h.length > 170 ? h.slice(0, 168) + ' …' : h)}</span>` : ''}</th><td data-l="Group">${esc(X.c[p.c])}</td><td data-l="Composition">${esc(p.t)}</td><td><a class="btn s" href="${R}products/${p.s}.html" aria-label="Open ${esc(p.n)}">Open</a></td></tr>`; }).join('')}</tbody></table>`;
  window.TXS = { find, why, table, esc, clean };

  const run = () => {
  const q = document.getElementById('q'), out = document.getElementById('results'), tiles = document.getElementById('tiles');
  if (!q) return;
  const put = s => { if (!window.TXV) try { history.replaceState(null, '', location.pathname + s); } catch { /* opened as a file */ } };
  let all = false;
  const draw = () => {
    const s = q.value.trim(); out.hidden = !s; tiles.hidden = !!s; if (!s) return put('');
    const r = find(s), n = all ? r.length : 40;
    out.innerHTML = r.length ? `<div class="tools"><p class="cnt" style="margin:0">${r.length} product${r.length === 1 ? '' : 's'} for “${esc(s)}”</p></div>${table(r.slice(0, n), p => why(p, s))}${r.length > n ? `<p style="margin-top:16px"><button class="btn s" type="button" id="more">Show all ${r.length}</button></p>` : ''}` : `<p class="none">Nothing found for “${esc(s)}”. Check the spelling, or type only the number, for example 229.51.</p>`;
    put('?q=' + encodeURIComponent(s));
  };
  q.addEventListener('input', () => { all = false; draw(); });
  out.addEventListener('click', e => { if (e.target.id === 'more') { all = true; draw(); } if (e.target.id === 'clear') { put(''); out.hidden = true; tiles.hidden = false; } });
  const u = new URLSearchParams(window.TXV ? TXV.q : location.search);
  if (u.get('spec')) { const t = u.get('spec'), r = X.p.filter(p => p.x.includes(t)); out.hidden = false; tiles.hidden = true; out.innerHTML = `<div class="tools"><p class="cnt" style="margin:0">${r.length} product${r.length === 1 ? '' : 's'} with <b>${esc(t)}</b></p><button class="btn s" type="button" id="clear">Show all groups</button></div>${table(r, () => '')}<p class="warn">${esc(X.w)}</p>`; }
  else if (u.get('q')) { q.value = u.get('q'); draw(); }
  };
  window.TXV ? TXV.run.search = run : run();
})();
