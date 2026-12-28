/* Category tables (search, filters, pages of 30) and the data sheet list */
(() => { const run = () => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const box = $('[data-table]');
  if (box) {
    const rows = $$('tbody tr', box), q = $('#tq', box), sel = $$('[data-f]', box), pagers = $$('.pager', box), tog = $('[data-toggle]', box), PER = 30, u = new URLSearchParams(window.TXV ? TXV.q : location.search);
    let page = +u.get('page') || 1;
    if (q && u.get('q')) q.value = u.get('q');
    sel.forEach(s => { const v = u.get(s.dataset.f); if (v && [...s.options].some(o => o.value === v)) s.value = v; });
    const open = o => { $('#filters', box).hidden = !o; tog.setAttribute('aria-expanded', o); };
    if (tog) { tog.addEventListener('click', () => open($('#filters', box).hidden)); if (sel.some(s => s.value)) open(true); }
    const draw = keep => {
      const f = Object.fromEntries(sel.map(s => [s.dataset.f, s.value])), w = q ? q.value.toLowerCase().split(/\s+/).map(norm).filter(Boolean) : [];
      const hit = rows.filter(r => (!f.v || r.dataset.v === f.v) && (!f.t || r.dataset.t === f.t) && (!f.k || r.dataset.k.includes('|' + f.k + '|')) && [f.m, f.b].every(m => !m || r.dataset.m.split(' ').includes(m)) && (!w.length || (h => w.every(x => h.includes(x)))(r._h ??= norm(r.dataset.q))));
      const N = Math.max(1, Math.ceil(hit.length / PER)); if (!keep) page = 1; page = Math.min(Math.max(1, page), N);
      const a = (page - 1) * PER, show = new Set(hit.slice(a, a + PER)); rows.forEach(r => { r.hidden = !show.has(r); });
      $('.cnt', box).textContent = !hit.length ? 'No products' : N > 1 ? `Showing ${a + 1} to ${a + show.size} of ${hit.length} products` : `${hit.length} product${hit.length === 1 ? '' : 's'}`;
      $('.none', box).hidden = hit.length > 0; $('table', box).hidden = !hit.length;
      pagers.forEach(p => { p.hidden = N < 2; $('b', p).textContent = page; $('i', p).textContent = N; $$('button', p).forEach(b => { b.disabled = +b.dataset.p < 0 ? page < 2 : page >= N; }); });
      const n = new URLSearchParams(); if (q && q.value.trim()) n.set('q', q.value.trim()); sel.forEach(s => s.value && n.set(s.dataset.f, s.value)); if (page > 1) n.set('page', page);
      if (!window.TXV) try { history.replaceState(null, '', location.pathname + (String(n) ? '?' + n : '')); } catch { /* opened as a file */ }
    };
    q && q.addEventListener('input', () => draw()); sel.forEach(s => s.addEventListener('change', () => draw()));
    pagers.forEach(p => p.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; page += +b.dataset.p; draw(true); box.scrollIntoView({ block: 'start' }); }));
    draw(true);
  }
  const ml = $('[data-filterlist]');
  if (ml) {
    const rows = $$('tbody tr', ml), q = $('input', ml), c = $('select', ml);
    const draw = () => { const w = norm(q.value); let n = 0; rows.forEach(r => { const ok = (!c.value || r.dataset.c === c.value) && norm(r.cells[0].textContent).includes(w); r.hidden = !ok; n += ok; }); $('.cnt', ml).textContent = `${n} data sheet${n === 1 ? '' : 's'}`; $('.none', ml).hidden = n > 0; };
    q.addEventListener('input', draw); c.addEventListener('change', draw);
  }
};
  window.TXV ? TXV.run.list = run : run();
})();
