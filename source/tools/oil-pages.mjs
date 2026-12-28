/* Pages for people who search for an oil, not for the brand: one per viscosity, maker and specification (folder oil/).
   Everything on them comes from data/topronix-products.json. A page is made only if at least three products belong on it. */
export const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const LABEL = { 'mercedes-benz': k => /^2/.test(k) ? 'MB ' + k : k, bmw: k => 'BMW ' + k, 'volkswagen-audi': k => /^(VW|TL)/.test(k) ? k : 'VW ' + k, porsche: k => 'Porsche ' + k, renault: k => 'Renault ' + k, psa: k => 'PSA ' + k, 'fiat-chrysler': k => /^MS/.test(k) ? 'Chrysler ' + k : 'Fiat ' + k, caterpillar: k => 'Caterpillar ' + k, ford: k => 'Ford ' + k, scania: k => 'Scania ' + k, mtu: k => 'MTU ' + k, deutz: k => 'Deutz ' + k, zf: k => 'ZF ' + k, allison: k => 'Allison ' + k, mack: k => 'Mack ' + k };
const TAKE = { 'mercedes-benz': /^(229|228\.[135]|226\.5)/, bmw: /^Longlife/, 'volkswagen-audi': /^VW 50[24578] /, porsche: /^(A40|C30)/, 'gm-opel': /^dexos/, renault: /^(RN07|RLD)/, psa: /^B71/, 'fiat-chrysler': /^(MS-6395|9\.55535-S)/, man: /^MAN 3[24]/, cummins: /./, caterpillar: /^(TO|ECF)/, api: /^API (SP|SN|SL|CK|CI|CG|GL)/, acea: /./, ilsac: /./, jaso: /MA2/, din: /51524/, nmma: /./ };

export function oilIndex({ P, FAMILIES, hits, uniq }) {
  const M = new Map(), codes = new Map(), V = new Map();
  for (const p of P) {
    if (p.viscosity && /engine|two-wheeler|marine/.test(p.section)) V.set(p.viscosity, [...(V.get(p.viscosity) || []), p]);
    for (const h of hits(p)) {
      const m = M.get(h.maker) || M.set(h.maker, new Map()).get(h.maker); if (!m.has('')) m.set('', new Set()); m.get('').add(p);
      for (const k of h.codes) { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(p); }
    }
  }
  const makers = FAMILIES.filter(f => f.group !== 'Standards' && (M.get(f.id)?.get('').size || 0) >= 3).map(f => ({ id: f.id, name: f.name.replace(' cars and trucks', ''), group: f.group, products: [...M.get(f.id).get('')], codes: [...M.get(f.id)].filter(([k]) => k).map(([k, s]) => [k, [...s]]).sort((a, b) => b[1].length - a[1].length), file: `oil/${f.id}.html` }));
  const names = new Set();
  for (const f of FAMILIES) for (const [k, s] of M.get(f.id) || []) { if (!k || s.size < 3 || !TAKE[f.id]?.test(k)) continue; const label = (LABEL[f.id] || (x => x))(k), sl = slug(label); if (names.has(sl)) continue; names.add(sl); codes.set(f.id + '|' + k, { maker: f.id, group: f.group, makerName: f.name, code: k, label, products: [...s], file: `oil/${sl}.html` }); }
  const visc = [...V].filter(([, l]) => l.length >= 3).map(([v, l]) => ({ v, n: l.length, products: l, file: `oil/${slug(v)}-engine-oil.html` })).sort((a, b) => parseInt(a.v) - parseInt(b.v) || parseInt(a.v.split('-')[1]) - parseInt(b.v.split('-')[1]));
  return { makers, codes, visc };
}

export function oilPages({ page, D, T, C, sec, IDX, FAMILIES, hits, uniq, esc, crumb, crumbLd, row, pic, type, SITE, DC, packSize }) {
  const { makers, codes, visc } = IDX, TI = D.technical_information, maker = id => makers.find(m => m.id === id), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const J = Object.fromEntries(TI.sae_j300.rows.map(r => [r[0], r])), desc = {};
  for (const t of TI.manufacturer_specifications_engine_oils) for (const [k, x] of t.rows) for (const c of k.replace(/ \(.*\)/, '').split(' / ')) desc[t.title + '|' + c.replace(/^(MB|MAN M|MAN) /, '').trim()] = x;
  const DT = { 'mercedes-benz': 'Mercedes-Benz', bmw: 'BMW', 'volkswagen-audi': 'Volkswagen / Audi', porsche: 'Porsche', man: 'MAN' };
  const acea = Object.fromEntries((TI.acea_key_parameters.rows || []).flatMap(r => r[0].split('/').map(x => [x, r]))), gear = Object.fromEntries(TI.api_gear_oil_classes.rows.map(r => [r[0], r]));
  const about = c => { const d = desc[`${DT[c.maker]}|${c.code.replace(/^MAN /, '')}`]; if (d) return d; if (c.maker === 'acea') { const a = acea[c.code.replace('ACEA ', '')]; if (a) return `${a[7]}. The standard asks for a high-temperature viscosity (HTHS at 150 °C) of ${a[1]} mPa·s and a sulphated ash content of ${a[3]} %.`; } if (/API GL/.test(c.code)) return gear[c.code.replace('API ', '')]?.[2] || ''; return ''; };
  const table = (r, L) => `<table class="list"><thead><tr><th>Name</th><th>Viscosity</th><th>Composition</th><th>Group</th><th><span class="vh">Open</span></th></tr></thead><tbody>${L.map(p => `<tr><th scope="row"><a href="${r}products/${p.slug}.html">${esc(p.name)}</a></th><td>${esc(p.viscosity || '')}</td><td>${esc(type(p))}</td><td>${esc(sec[p.section].title)}</td><td><a class="btn s" href="${r}products/${p.slug}.html" aria-label="Open ${esc(p.name)}">Open</a></td></tr>`).join('')}</tbody></table>`;
  const tags = (r, a) => `<ul class="codes">${a.map(([n, f]) => `<li><a class="pick" href="${r}${f}">${esc(n)}</a></li>`).join('')}</ul>`;
  const list = (L, SITE) => ({ '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: L.length, itemListElement: L.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: `TOPRONIX XTRON ${p.name}`, ...(SITE ? { url: `${SITE}/products/${p.slug}.html` } : {}) })) });
  const head = (r, path, h, t, im) => `${crumb(r, path)}<section class="relief oh"><div class="in two"><div><h1>${esc(h)}</h1>${t.map(x => `<p>${x}</p>`).join('')}</div><div class="packs">${im.map((f, i) => pic(r, 'assets/' + f, '', { eager: !i, style: `--h:${[100, 76, 76][i]}%` })).join('')}</div></div></section>`;
  const packs = L => { const five = L.find(p => p.images.some(i => i.shape === 'r5')) || L[0], one = L.find(p => p !== five && p.images.some(i => i.shape === 'r1')) || five; return uniq([five.images[0].file, (one.images.find(i => i.shape === 'r1') || one.images.at(-1)).file]); };
  const bysec = L => uniq(L.map(p => p.section)).map(s => `${L.filter(p => p.section === s).length} in the group ${sec[s].title}`).join(', ');
  const crumbs = n => [['Home', 'index.html'], ['Oil Finder', 'oil-finder.html'], [n]], ld = (n, f, L) => [crumbLd([['TOPRONIX', 'index.html'], ['Oil Finder', 'oil-finder.html'], [n]]), list(L, SITE)];
  const note = `<p class="warn">${T.finder.warning}</p>`;
  const codeOf = L => [...codes.values()].filter(c => c.group !== 'Standards').map(c => [c, L.filter(p => c.products.includes(p)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);

  for (const v of visc) {
    const [a, b] = v.v.split('-'), w = J[a], h = J[b], cold = w[2].match(/at (-\d+)/)[1].replace('-', '−'), L = v.products, cs = codeOf(L).slice(0, 14), t = uniq(L.map(type).filter(Boolean)).map(x => x.toLowerCase());
    page(v.file, {
      title: `${v.v} engine oil made in Germany: ${plural(v.n, 'oil')} | TOPRONIX`, desc: `${plural(v.n, 'TOPRONIX engine oil')} in SAE ${v.v}, ${t.join(', ')}, blended and filled in Germany. Specifications, lab values and pack sizes for each oil.`, ld: ld(`${v.v} engine oil`, v.file, L), img: 'assets/' + packs(L)[0],
      body: r => `${head(r, crumbs(`${v.v} engine oil`), `${v.v} engine oil`, [`TOPRONIX XTRON has ${plural(v.n, 'engine oil')} in the grade ${v.v}: ${bysec(L)}. All are blended and filled in Germany.`, `Two oils can both be ${v.v} and still be made for different engines. The specification in your owner's manual decides.`], packs(L))}
${row('The oils', table(r, L) + note)}
${row(`What ${v.v} means`, `<div class="txt"><p><b>${a}</b> is the value for the cold engine. By the standard SAE J300 the oil can still be pumped at ${cold} °C.</p><p><b>${b}</b> is the value for the hot engine: a viscosity of ${h[3].replace('.', '.')} to ${h[4].replace('< ', 'under ')} mm²/s at 100 °C.</p></div>`)}
${cs.length ? row('Specifications in this grade', `<p>${v.v} oils from TOPRONIX list these specifications of the vehicle makers:</p>${tags(r, cs.map(([c]) => [c.label, c.file]))}`) : ''}
${row('Other grades', tags(r, visc.filter(x => x !== v).map(x => [x.v, x.file])))}`,
    });
  }
  for (const m of makers) {
    const L = m.products, cs = m.codes.map(([k]) => codes.get(m.id + '|' + k)).filter(Boolean), g = uniq(L.map(p => sec[p.section].title)), DTn = DT[m.id], rest = m.codes.filter(([k]) => !codes.has(m.id + '|' + k)).map(x => x[0]);
    page(m.file, {
      title: `Oil for ${m.name}: ${L.length} products | TOPRONIX`, desc: `TOPRONIX oils and fluids for ${m.name}: ${plural(L.length, 'product')}${m.codes.length ? `, for example for ${m.codes.slice(0, 4).map(([k]) => k).join(', ')}` : ''}. Blended and filled in Germany, with data sheets.`.slice(0, 160), ld: ld(`Oil for ${m.name}`, m.file, L), img: 'assets/' + packs(L)[0],
      body: r => `${head(r, crumbs(`Oil for ${m.name}`), `Oil for ${m.name}`, [`${plural(L.length, 'TOPRONIX product')} list ${esc(m.name)} or a ${esc(m.name)} specification: ${esc(g.join(', '))}.`, `Look in the owner's manual for the specification, then choose the oil that lists it.`], packs(L))}
${cs.length ? row('By specification', cs.map(c => `<div class="sp"><h3><a href="${r}${c.file}">${esc(c.label)}</a></h3>${about(c) ? `<p>${esc(about(c))}</p>` : ''}<p>${c.products.map(p => `<a href="${r}products/${p.slug}.html">${esc(p.name)}</a>`).join(', ')}</p></div>`).join('')) : ''}
${row(cs.length ? 'All products' : 'The products', table(r, L) + (rest.length ? `<p class="small">Other codes in these products: ${esc(rest.join(', '))}.</p>` : '') + note)}
${row('Good to know', `<div class="txt"><p>${esc(m.name)} is a trademark of its owner. The list shows which products are made for or recommended for a specification. It is not an approval document. <a href="${r}trademark.html">Trademark notice</a></p></div>`)}
${row('Other makers', tags(r, makers.filter(x => x.group === m.group && x !== m).map(x => [x.name, x.file])))}`,
    });
  }
  for (const c of codes.values()) {
    const L = c.products, vs = uniq(L.map(p => p.viscosity).filter(Boolean)), m = maker(c.maker), kin = codeOf(L).filter(([x]) => x !== c).slice(0, 12), kind = L.every(p => /engine|two-wheeler|marine/.test(p.section)) ? 'engine oil' : 'oil';
    page(c.file, {
      title: `${c.label} ${kind}: ${plural(L.length, 'product')} | TOPRONIX`, desc: `${plural(L.length, 'TOPRONIX product')} made for ${c.label}${vs.length ? ` in ${vs.slice(0, 5).join(', ')}` : ''}. Blended and filled in Germany, with specifications, lab values and pack sizes.`, ld: ld(c.label, c.file, L), img: 'assets/' + packs(L)[0],
      body: r => `${head(r, crumbs(c.label), `${c.label} ${kind}`, [`${plural(L.length, 'TOPRONIX product')} list ${esc(c.label)}${vs.length > 1 ? `, in the grades ${vs.slice(0, -1).join(', ')} and ${vs.at(-1)}` : vs.length ? `, in the grade ${vs[0]}` : ''}.`, ...(about(c) ? [esc(about(c))] : [])], packs(L))}
${row('The products', table(r, L) + note)}
${kin.length ? row('Also listed by these oils', tags(r, kin.map(([x]) => [x.label, x.file]))) : ''}
${row('More', `<p>${m ? `<a href="${r}${m.file}">All products for ${esc(m.name)}</a><br>` : ''}<a href="${r}oil-finder.html">Search another specification</a><br><a href="${r}faq.html">Questions about oil</a></p>`)}`,
    });
  }
  return visc.length + makers.length + codes.size;
}
