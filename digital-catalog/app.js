/* TOPRONIX digital catalog: search, product groups with filters, product pages.
   Addresses: index.html (overview), #car-engine-oil (group), #5w-40 (product), ?q=229.51 (search). */
(() => {
  const D = window.DC, { find, why, esc } = window.TXS, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const G = Object.fromEntries(D.groups.map(g => [g.s, g])), P = Object.fromEntries(D.products.map(p => [p.s, p])), over = $('#overview'), view = $('#view'), inp = $('#find'), hits = $('#hits'), PER = 30;
  // pictures: from the website folder, or cut out of picture sheets in the online preview (window.SHEETS)
  const empty = (w, h) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"/>`), pack = (im, alt, h = '') => { const [f, , , w, t] = im, s = window.SHEETS?.packs[f], st = h ? `--h:${h}%;` : ''; return s ? `<img src="${empty(w, t)}" alt="${esc(alt)}" width="${w}" height="${t}" style="${st}${window.SHEETS.css(s)}">` : `<picture><source type="image/avif" srcset="../assets/packs/${f.replace('.webp', h ? '.avif' : '-s.avif')}"><img src="../assets/packs/${f}" alt="${esc(alt)}" width="${w}" height="${t}" style="${st}" decoding="async"></picture>`; };
  const url = q => { try { if (!window.SHEETS) history.replaceState(null, '', location.pathname + (q ? '?q=' + encodeURIComponent(q) : '') + location.hash); } catch { /* opened as a file */ } };
  const HT = { r5: 100, r1: 76, p200: 100, p20: 50, b5: 100, b1: 70, c5: 100, c15: 77, a300: 86, s500: 96, s100: 78, q500: 92 };
  const count = n => `${n} product${n === 1 ? '' : 's'}`, photo = (g, alt, sizes, lazy) => `<picture><source type="image/avif" srcset="${g.w.map(x => `../assets/img/${g.img}-${x}.avif ${x}w`).join(', ')}" sizes="${sizes}"><img src="../assets/img/${g.img}-${g.f}.webp" alt="${esc(alt)}" width="700" height="467"${lazy ? ' loading="lazy" decoding="async"' : ''} style="object-position:50% ${g.pos}%;background:url(data:image/webp;base64,${g.lq}) center/cover"></picture>`;
  const tile = g => `<li><a class="tl" href="#${g.s}">${photo(g, g.a, '(max-width:700px) 34vw, 34vw', true)}<span><b>${esc(g.n)}</b>${count(D.products.filter(p => p.c === g.s).length)}</span></a></li>`, bg = g => photo(g, '', '(max-width:800px) 66vw, 62vw');
  const site = '../index.html', crumbs = a => { $('#crumb').innerHTML = [['Website', site], ...a].map(([n, h]) => `<li>${h != null ? `<a${n === 'Website' ? ' data-site="index.html"' : ''} href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join(''); };
  const row = (h, html) => `<section class="row"><div class="in"><h2>${h}</h2><div class="c">${html}</div></div></section>`;

  /* ---- search ---- */
  let tag = '', fwd = true;
  const look = s => tag && tag === s ? D.products.filter(p => p.x.includes(s) || p.r.includes(s)) : find(s).map(p => P[p.s]);
  const TX = Object.fromEntries(window.TX.p.map(p => [p.s, p]));
  function search() {
    const s = inp.value.trim(); $('#clear').hidden = !inp.value; hits.hidden = !s; inp.setAttribute('aria-expanded', !!s); url(s); if (!s) return;
    const r = look(s);
    hits.innerHTML = r.length ? `<p class="n">${count(r.length)}</p><ul>${r.map(p => { const w = why(TX[p.s], s); return `<li><a href="#${p.s}"><b>${esc(p.n)}</b><span>${esc([G[p.c].n, p.t].filter(Boolean).join(', '))}${w ? `<em>${esc(w.length > 110 ? w.slice(0, 108) + ' …' : w)}</em>` : ''}</span></a></li>`; }).join('')}</ul>` : `<p class="n">No matches for “${esc(s)}”. Try only the number, for example 229.51.</p>`;
  }
  inp.addEventListener('input', () => { tag = ''; search(); });
  $('#clear').addEventListener('click', () => { inp.value = ''; search(); inp.focus(); });
  $('.find').addEventListener('keydown', e => { const a = $$('a', hits), i = a.indexOf(document.activeElement); if (e.key === 'ArrowDown' && a.length) { e.preventDefault(); a[Math.min(i + 1, a.length - 1)].focus(); } if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); i ? a[i - 1].focus() : inp.focus(); } if (e.key === 'Enter' && document.activeElement === inp && a.length) { e.preventDefault(); a[0].click(); } if (e.key === 'Escape') { hits.hidden = true; inp.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.find')) hits.hidden = true; const f = $('.pop'); if (f && !f.hidden && !e.target.closest('.fil')) closeFilters(); });
  inp.addEventListener('focus', () => { if (inp.value.trim()) hits.hidden = false; });

  /* ---- group with table ---- */
  const size = k => k.replace(/^\d+ x /, '').replace(/(\d)(ml|L)$/, '$1 $2').replace(',', '.'), num = s => parseFloat(s) * (/ml/.test(s) ? .001 : 1), uniq = a => [...new Set(a)], mem = {};
  const closeFilters = () => $$('.pop').forEach(p => { p.hidden = true; p.previousElementSibling.setAttribute('aria-expanded', false); });
  function group(g) {
    const L = D.products.filter(p => p.c === g.s), st = mem[g.s] ??= { page: 1, q: '', v: [], t: [], k: [] }, opt = { v: uniq(L.map(p => p.v).filter(Boolean)), t: uniq(L.map(p => p.t).filter(Boolean)), k: uniq(L.flatMap(p => p.k.map(k => size(k[1])))).filter(s => /\d/.test(s)).sort((a, b) => num(a) - num(b)) };
    const names = { v: 'Viscosity', t: 'Composition', k: 'Pack size' }, groups = ['v', 't', 'k'].filter(k => opt[k].length > 1), many = L.length > PER, cv = opt.v.length > 0, ct = opt.t.length > 0;
    const pager = many ? `<div class="pager"><button type="button" data-p="-1">Previous</button><span>Page <b></b></span><button type="button" data-p="1">Next</button></div>` : '';
    const filters = groups.length && L.length > 3 ? `<div class="fil"><button type="button" class="btn q" data-filters aria-expanded="false">Filters<u></u></button><div class="pop" hidden>${groups.map(k => `<fieldset><legend>${names[k]}</legend>${opt[k].map(o => `<label><input type="checkbox" name="${k}" value="${esc(o)}">${esc(o)}</label>`).join('')}</fieldset>`).join('')}<button type="button" class="btn s" data-reset>Clear filters</button></div></div>` : '';
    crumbs([['Digital catalog', '#'], [g.n]]); document.title = g.n + ' | TOPRONIX digital catalog';
    view.innerHTML = `<section class="gh"><div class="bg">${bg(g)}</div><div class="in"><h1>${esc(g.n)}</h1><p>${esc(g.d)}</p></div></section>
<section class="tab"><div class="in"><div class="tools"><p class="cnt" role="status"></p>${L.length > 3 ? `<input type="search" placeholder="Search in this group" aria-label="Search in this group">` : ''}${filters}${pager}</div>
<table class="list"><thead><tr><th>Name</th>${cv ? '<th>Viscosity</th>' : ''}${ct ? '<th>Composition</th>' : ''}${cv || ct ? '' : '<th>Pack sizes</th>'}<th><span class="vh">Open</span></th></tr></thead><tbody></tbody></table>${many ? `<div class="tools end">${pager}</div>` : ''}</div></section>
<section class="more"><div class="in"><h2>Other groups</h2><ul class="strip">${D.groups.filter(x => x !== g).map(tile).join('')}</ul></div></section>`;
    const draw = () => {
      const w = st.q.trim() ? new Set(look(st.q.trim()).map(p => p.s)) : null, r = L.filter(p => (!w || w.has(p.s)) && (!st.v.length || st.v.includes(p.v)) && (!st.t.length || st.t.includes(p.t)) && (!st.k.length || p.k.some(k => st.k.includes(size(k[1]))))), N = Math.max(1, Math.ceil(r.length / PER)); st.page = Math.min(Math.max(1, st.page), N);
      const a = (st.page - 1) * PER, s = r.slice(a, a + PER);
      $('tbody', view).innerHTML = s.length ? s.map(p => `<tr><th scope="row"><a href="#${p.s}">${esc(p.n)}</a></th>${cv ? `<td data-l="Viscosity">${esc(p.v)}</td>` : ''}${ct ? `<td data-l="Composition">${esc(p.t)}</td>` : ''}${cv || ct ? '' : `<td data-l="Sizes">${esc(uniq(p.k.map(k => size(k[1]))).join(', '))}</td>`}<td><a class="btn s" href="#${p.s}" tabindex="-1" aria-hidden="true">Open</a></td></tr>`).join('') : `<tr class="none"><td colspan="4">No product matches. Clear the filters or search in the <a href="#">whole catalog</a>.</td></tr>`;
      $('.cnt', view).textContent = r.length ? N > 1 ? `Showing ${a + 1} to ${a + s.length} of ${r.length} products` : count(r.length) : 'No products';
      $$('.pager', view).forEach(p => { p.hidden = N < 2; $('b', p).textContent = st.page + ' of ' + N; $$('button', p).forEach(b => { b.disabled = +b.dataset.p < 0 ? st.page < 2 : st.page >= N; }); });
      const c = st.v.length + st.t.length + st.k.length; $$('[data-filters] u', view).forEach(u => { u.textContent = c ? `(${c})` : ''; }); $$('.pop input', view).forEach(i => { i.checked = st[i.name].includes(i.value); }); $$('.tools input[type=search]', view).forEach(i => { if (i !== document.activeElement) i.value = st.q; });
    };
    const card = $('.tab', view);
    card.addEventListener('click', e => {
      const b = e.target.closest('button'), tr = e.target.closest('tbody tr:not(.none)');
      if (tr && !e.target.closest('a')) return void (location.hash = $('a', tr).getAttribute('href')); if (!b) return;
      if (b.dataset.p) { st.page += +b.dataset.p; draw(); card.scrollIntoView({ block: 'start' }); }
      if ('filters' in b.dataset) { const p = b.nextElementSibling, o = p.hidden; closeFilters(); p.hidden = !o; b.setAttribute('aria-expanded', o); }
      if ('reset' in b.dataset) { st.v = []; st.t = []; st.k = []; st.page = 1; draw(); }
    });
    card.addEventListener('change', e => { const i = e.target; if (i.type !== 'checkbox') return; st[i.name] = i.checked ? [...st[i.name], i.value] : st[i.name].filter(x => x !== i.value); st.page = 1; draw(); });
    card.addEventListener('input', e => { if (e.target.type === 'search') { st.q = e.target.value; st.page = 1; draw(); } });
    draw();
  }

  /* ---- product ---- */
  const tags = a => `<ul class="tags">${a.map(x => `<li><button type="button" data-tag="${esc(x)}">${esc(x)}</button></li>`).join('')}</ul>`;
  function product(p) {
    const g = G[p.c], facts = [['Viscosity', p.v], ['Composition', p.t], ['Fuel', p.f]].filter(x => x[1]), warn = `<p class="warn">${esc(D.warn)}</p>`, packs = p.i.map(im => pack(im, `TOPRONIX XTRON ${p.n}, ${im[1]}`, HT[im[2]] || 86)).join('');
    crumbs([['Digital catalog', '#'], [g.n, '#' + g.s], [p.n]]); document.title = p.n + ' | TOPRONIX digital catalog';
    view.innerHTML = `<section class="ph1"><div class="bg">${bg(g)}</div><div class="in two"><div><h1>${esc(p.n)}</h1>${(p.d.length ? p.d : [p.z]).map(t => `<p>${esc(t)}</p>`).join('')}${facts.length ? `<dl class="dl">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}<p class="act">${p.pdf ? `<a class="btn" href="../${p.pdf}" download>Data sheet (PDF)</a>` : ''}<a class="btn q" data-site="contact.html?product=${p.s}" href="../contact.html?product=${p.s}">Ask about this product</a></p></div><button type="button" class="packs z" aria-label="Enlarge picture">${packs}</button></div></section>
${row('Use', p.b.length ? `<ul class="dot">${p.b.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : `<div class="txt"><p>${esc(g.d)}</p></div>`)}
${p.x.length ? row('Specifications', `${p.l ? `<p>${esc(p.l)}</p>` : ''}${tags(p.x)}${p.r.length ? '' : warn}`) : ''}
${p.r.length ? row('Recommended use', tags(p.r) + warn) : ''}
${p.q.length ? row('Properties', `<table class="props"><thead><tr><th>Property</th><th>Value</th><th>Test method</th></tr></thead><tbody>${p.q.map(q => `<tr><td>${esc(q[0])}</td><td>${esc(q[1])}</td><td>${esc(q[2])}</td></tr>`).join('')}</tbody></table><p class="small">Typical values, not a sales specification.</p>`) : ''}
${row('Packaging', `<table class="art"><thead><tr><th>Article</th><th>Package</th></tr></thead><tbody>${p.k.map(k => `<tr>${k[0] ? `<td>${esc(k[0])}</td><td>${esc(k[1])}</td>` : `<td colspan="2">${esc(k[1])}</td>`}</tr>`).join('')}</tbody></table>`)}
${row('Downloads', `<table class="art"><tbody>${p.pdf ? `<tr><td>Data sheet ${esc(p.n)}</td><td><a href="../${p.pdf}" download aria-label="Download data sheet ${esc(p.n)}">Download PDF</a></td></tr>` : ''}<tr><td>Product range 2027, ${D.pages} pages</td><td><a href="../docs/topronix-catalog.pdf" download aria-label="Download the catalog">Download PDF</a></td></tr></tbody></table>`)}`;
    $('.packs', view).addEventListener('click', () => { let d = $('dialog'); if (!d) { d = document.createElement('dialog'); document.body.append(d); d.addEventListener('click', () => d.close()); } d.innerHTML = `<div class="packs">${packs}</div><button type="button" class="btn">Close</button>`; d.showModal(); });
    $$('[data-tag]', view).forEach(b => b.addEventListener('click', () => { tag = inp.value = b.dataset.tag; location.hash = ''; setTimeout(() => inp.focus({ preventScroll: true }), 60); }));
  }

  /* ---- addresses ---- */
  const pos = {}; let at = null;
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)); if (h === 'main') return; if (at !== null) pos[at] = scrollY; const back = !fwd; fwd = false; at = h;
    const p = P[h], g = G[h], home = !p && !g; over.hidden = !home; view.hidden = home; hits.hidden = true;
    if (home) { view.innerHTML = ''; crumbs([['Digital catalog']]); document.title = 'TOPRONIX digital catalog'; if (inp.value.trim()) search(); } else { p ? product(p) : group(g); }
    scrollTo({ top: back ? pos[h] || 0 : 0, behavior: 'instant' });
  }
  document.addEventListener('click', () => { fwd = true; }, true);
  addEventListener('hashchange', route);
  $('#tiles').innerHTML = D.groups.map(tile).join('');
  const q0 = new URLSearchParams(location.search).get('q'); if (q0) inp.value = q0;
  route(); window.TXV.run.book?.();
})();
