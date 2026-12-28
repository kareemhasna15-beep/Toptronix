/* Builds every page of the TOPRONIX website into the top folder of the repository.   node source/tools/build.mjs   (add --draft to mark what is still to be filled in)
   Needs only Node 20 or newer. Products: data/topronix-products.json. Your details: settings/site.js. Page text: settings/text.js */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import S from '../settings/site.js'; import T0 from '../settings/text.js'; import { FAMILIES, hits } from './standards.mjs'; import { digitalCatalog } from './digital-catalog.mjs'; import { home } from './home.mjs'; import { oilIndex, oilPages } from './oil-pages.mjs';
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, '..'); // ROOT = source/, OUT = the website
const TODAY = new Date().toISOString().slice(0, 10);
const DRAFT = process.argv.includes('--draft');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/topronix-products.json'), 'utf8')), P = D.products, C = D.sections;
const hasSheet = p => fs.existsSync(path.join(OUT, sheetPath(p))), sheetPath = p => `docs/topronix-${p.slug}-data-sheet.pdf`;
const nSheets = P.filter(p => p.properties.length).length;
const T = JSON.parse(JSON.stringify(T0).replaceAll('{sheets}', nSheets).replaceAll('{products}', P.length).replaceAll('{articles}', P.flatMap(p => p.packs).filter(k => k.art_no).length));
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLIP = fs.readFileSync(path.join(ROOT, 'data/label-window.svg'), 'utf8').replace('width="0" height="0"', 'width="0" height="0" style="position:absolute" aria-hidden="true"').trim(); // the shape of the label window
/* style and script files carry a version, so that nobody sees a new page with an old style from the browser's memory */
export const ver = f => { const t = files.get(f) ?? (fs.existsSync(path.join(OUT, f)) ? fs.readFileSync(path.join(OUT, f)) : ''); return f + '?v=' + crypto.createHash('md5').update(t).digest('hex').slice(0, 8); };
const has = v => Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== '';
const plain = s => s.replace(/<[^>]+>/g, '');
const todo = t => DRAFT ? `<span class="todo">To be filled in: ${esc(t)}</span>` : '';
const sec = Object.fromEntries(C.map(c => [c.slug, c]));
const files = new Map();

/* pictures: width and height are read from the WebP file */
const dimCache = {};
function dim(f) {
  if (dimCache[f]) return dimCache[f];
  const b = fs.readFileSync(path.join(OUT, f)), k = b.toString('latin1', 12, 16);
  return dimCache[f] = k === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : k === 'VP8L' ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + (b.readUInt32LE(21) >> 14 & 0x3fff)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
/* photos: AVIF in several widths made by pictures.py, WebP for old browsers, and a tiny preview while the photo loads */
export const PX = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/pictures.json'), 'utf8'));
const set = (r, n) => PX[n].s.map(x => `${r}assets/img/${n}-${x}.avif ${x}w`).join(', '), old = (r, n) => `${r}assets/img/${n}-${PX[n].f}.webp`;
const img = (r, n, alt, sizes, { eager, cls, style = '', phone, phoneSizes } = {}) => { const p = PX[n]; if (!p) throw new Error('picture missing: ' + n); return `<picture>${phone ? `<source media="(max-width:800px)" type="image/avif" srcset="${set(r, phone)}" sizes="${phoneSizes || '66vw'}" width="${PX[phone].w}" height="${PX[phone].h}">` : ''}<source type="image/avif" srcset="${set(r, n)}" sizes="${sizes}">${phone ? `<source media="(max-width:800px)" srcset="${old(r, phone)}" width="${PX[phone].w}" height="${PX[phone].h}">` : ''}<img src="${old(r, n)}" width="${p.w}" height="${p.h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${cls ? ` class="${cls}"` : ''} style="background:url(data:image/webp;base64,${p.p}) center/cover${style ? ';' + style : ''}"></picture>`; };
/* packs with a transparent background; small = for lists */
const pic = (r, f, alt, { eager, cls, style, small } = {}) => { const [w, h] = dim(f); return `<picture><source type="image/avif" srcset="${r}${f.replace('.webp', small ? '-s.avif' : '.avif')}"><img src="${r}${f}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''}></picture>`; };

/* words for one product */
const NOUN = { 'hybrid-engine-oil': 'engine oil for hybrid cars', 'car-engine-oil': 'engine oil for passenger cars', 'heavy-duty-engine-oil': 'engine oil for truck diesel engines', 'marine-outboard-oil': 'engine oil for four-stroke outboard motors', 'gear-oil': 'gear oil', 'automatic-transmission-fluid': 'transmission fluid', 'hydraulic-oil': 'hydraulic oil', 'brake-fluid': 'brake fluid', 'coolant-fluid': 'coolant' };
export function sentence(p) {
  let n = NOUN[p.section] || sec[p.section].title.toLowerCase();
  if (p.section === 'two-wheeler-oil') n = /2T/.test(p.name) ? 'two-stroke engine oil for motorcycles' : 'four-stroke engine oil for motorcycles';
  if (p.section === 'agricultural-oil') n = /STOU/.test(p.name) ? 'universal tractor oil (STOU)' : /UTTO/.test(p.name) ? 'universal tractor transmission oil (UTTO)' : 'transmission oil for farm and construction machines';
  if (p.section === 'hydraulic-oil') n += `, type ${p.name.replace(/^HYDRAULIC /, '').replace(/ (\d+)$/, ', ISO VG $1')}`;
  if (p.section === 'coolant-fluid') n += `, type ${p.name.replace(/^COOLANT /, '')}`;
  if (p.section === 'brake-fluid') n += `, ${p.name.replace(/^BRAKE FLUID /, '')}`;
  const t = p.type ? p.type.replace('Semi Synthetic', 'Semi-synthetic').toLowerCase().replace('synthetic', 'synthetic') + ' ' : '';
  const s = t + n; return s[0].toUpperCase() + s.slice(1) + (p.viscosity ? `, SAE ${p.viscosity.replace(/^SAE /, '')}` : '') + '.';
}
const type = p => p.type ? p.type.replace('Semi Synthetic', 'Semi-synthetic').replace('Fully Synthetic', 'Fully synthetic') : '';
const packSize = k => k.replace(/^\d+ x /, '').replace(/(\d)(ml|L)$/, '$1 $2').replace(',', '.');
const sizeNum = s => parseFloat(s) * (/ml/.test(s) ? .001 : 1);

/* ---------- page frame ---------- */
const DC = 'digital-catalog/index.html', SITE = has(S.siteUrl) ? S.siteUrl.replace(/\/$/, '') : '';
const shown = new Map(); // pictures of each page, for the sitemap
const addr = f => `${SITE}/${f.replace(/(^|\/)index\.html$/, '$1')}`; // the one address of a page, the same as in the links
const NAV = [['Home', 'index.html'], ['Company', 'company.html', [['Quality assurance', 'quality.html']]], ['Partner', 'partner.html', [['Our partners', 'our-partners.html']]], ['Oil Finder', 'oil-finder.html'], ['Media Center', 'media-center.html'], ['Contact', 'contact.html'], ['Digital catalog', DC]];
const LEGAL = [['Privacy', 'privacy.html'], ['Imprint', 'imprint.html'], ['Trademark notice', 'trademark.html'], ['Media Center', 'media-center.html'], ['Partner', 'partner.html'], ['FAQ', 'faq.html']];
const IDX = oilIndex({ P, FAMILIES, hits, uniq: a => [...new Set(a)] });
const parents = { 'quality.html': 'company.html', 'our-partners.html': 'partner.html' };
function page(file, { title, desc, body, js = [], ld, index = true, img = '', cls = '' }) {
  if (index) shown.set(file, img || old('', 'hero'));
  const r = '../'.repeat(file.split('/').length - 1), cur = parents[file] || file;
  const li = ([n, h, sub]) => `<li${h === DC ? ' class="go"' : h === 'media-center.html' ? ' class="tab"' : ''}><a href="${r}${h}"${h === cur ? ' aria-current="page"' : ''}>${n}</a>${sub ? `<ul class="sub">${sub.map(([a, b]) => `<li><a href="${r}${b}"${b === file ? ' aria-current="page"' : ''}>${a}</a></li>`).join('')}</ul>` : ''}</li>`;
  const K = S.contact, soc = Object.entries(S.social).filter(([, v]) => has(v)), url = SITE ? addr(file) : '';
  const fonts = `${S.fontHeadings !== 'Barlow Condensed' ? `--head:"${S.fontHeadings}","Barlow Condensed",sans-serif;` : ''}${S.fontText !== 'Barlow' ? `--text:"${S.fontText}","Barlow",sans-serif;` : ''}`;
  files.set(file, `<!doctype html>
<html lang="en">
<head>${file === '404.html' && SITE ? `<base href="${esc(SITE)}/">` : ''}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${index ? '' : '<meta name="robots" content="noindex">\n'}${url ? `<link rel="canonical" href="${esc(url)}">\n<meta property="og:url" content="${esc(url)}">\n` : ''}<meta property="og:site_name" content="TOPRONIX">
<meta property="og:type" content="website">
${SITE ? `<meta property="og:image" content="${esc(SITE + '/' + (img || 'assets/brand/share.jpg'))}">\n${img ? '' : '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'}<meta name="twitter:card" content="${img ? 'summary' : 'summary_large_image'}">\n` : ''}<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${file === 'index.html' && has(S.googleVerification) ? `<meta name="google-site-verification" content="${esc(S.googleVerification)}">\n` : ''}<meta name="theme-color" content="#0B0A0B">
<script>document.documentElement.className='js'</script>
<link rel="icon" href="${r}favicon.ico" sizes="48x48">
<link rel="icon" href="${r}assets/brand/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="${r}assets/brand/icon-180.png">
<link rel="preload" href="${r}assets/fonts/barlow-condensed-latin-700-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}assets/fonts/barlow-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}${ver('assets/site.css')}">${fonts ? `<style>:root{${fonts}}</style>` : ''}
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body data-root="${r}"${cls ? ` class="${cls}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
${CLIP}
<header class="top"><div class="in"><a class="logo" href="${r}index.html" aria-label="TOPRONIX home"><img src="${r}assets/brand/topronix-lockup.svg" width="449" height="68" alt="TOPRONIX Premium Quality"></a>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
<nav class="nav" id="nav" aria-label="Main menu"><ul>${NAV.map(li).join('')}</ul></nav></div></header>
<main id="main">
${body(r)}
</main>
<footer><div class="in"><div class="fl"><img src="${r}assets/brand/topronix-lockup.svg" width="449" height="68" alt="TOPRONIX" loading="lazy"></div>
<div class="cols"><div><h2>TOPRONIX</h2>${has(S.company.name) ? `<p>${esc(S.company.name)}</p>` : ''}${has(K.address) ? `<p>${esc(K.address).replace(/\n/g, '<br>')}</p>` : todo('company name and address')}<ul>${has(K.phone) ? `<li>Phone <a href="tel:${esc(K.phone.replace(/[^\d+]/g, ''))}">${esc(K.phone)}</a></li>` : ''}${has(K.email) ? `<li>Email <a href="mailto:${esc(K.email)}">${esc(K.email)}</a></li>` : ''}${has(K.whatsapp) ? `<li>WhatsApp <a href="https://wa.me/${K.whatsapp.replace(/\D/g, '')}">${esc(K.whatsapp)}</a></li>` : ''}<li><a href="${r}contact.html">Contact form</a></li><li><a href="${r}company.html">Company</a></li><li><a href="${r}quality.html">Quality assurance</a></li><li><a href="${r}partner.html">Become a partner</a></li>${soc.map(([n, v]) => `<li><a href="${esc(v)}" rel="noopener">${n[0].toUpperCase() + n.slice(1).replace('edin', 'edIn').replace('utube', 'uTube').replace('iktok', 'ikTok')}</a></li>`).join('')}</ul>${has(K.phone) && has(K.email) ? '' : todo('phone, email, social links')}</div>
<div><h2>Products</h2><ul><li><a href="${r}${DC}">Digital catalog</a></li><li><a href="${r}catalog.html">All products</a></li><li><a href="${r}motor-oil-made-in-germany.html">Motor oil made in Germany</a></li><li><a href="${r}german-oil.html">German oil</a></li><li><a href="${r}media-center.html">Data sheets</a></li></ul></div>
<div><h2>Engine oil</h2><ul class="c2">${IDX.visc.map(v => `<li><a href="${r}${v.file}">${v.v}</a></li>`).join('')}</ul></div>
<div><h2>Oil Finder</h2><ul>${['mercedes-benz', 'bmw', 'volkswagen-audi', 'porsche', 'ford'].map(id => IDX.makers.find(m => m.id === id)).map(m => `<li><a href="${r}${m.file}">Oil for ${esc(m.name)}</a></li>`).join('')}<li><a href="${r}oil-finder.html">All makers</a></li></ul></div></div></div>
<div class="lg"><ul class="in">${LEGAL.map(([n, h]) => `<li><a href="${r}${h}">${n}</a></li>`).join('')}</ul></div></footer>
<script src="${r}${ver('assets/js/site.js')}" defer></script>${js.map(j => `\n<script src="${r}${ver(`assets/js/${j}.js`)}" defer></script>`).join('')}
</body>
</html>
`);
}
const crumbLd = a => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: a.map(([name, f], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(SITE && f ? { item: addr(f) } : {}) })) });
const ps = a => [].concat(a).map(t => `<p>${t}</p>`).join('');
const crumb = (r, items) => `<div class="path"><nav class="in" aria-label="Breadcrumb"><ol>${items.map(([n, h]) => `<li>${h ? `<a href="${r}${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav></div>`;
/* one block of a page, laid out like a line on a data sheet: topic left, content right */
const row = (h, html, id = '') => `<section class="row"${id ? ` id="${id}"` : ''}><div class="in"><h2>${h}</h2><div class="c">${html}</div></div></section>`;
const head = (h, p = '', right = '') => `<div class="ph"><div class="in">${right ? '<div class="two">' : ''}<div><h1>${h}</h1>${p ? ps(p) : ''}</div>${right ? right + '</div>' : ''}</div></div>`;
/* a wide picture with the text on its quiet side; on phones the picture stands above the text */
const wide = (r, n, alt, html, { cls = '', w = '', x = '', y = '', eager } = {}) => `<section class="wide${cls ? ' ' + cls : ''}"${w || x || y ? ` style="${w ? `--w:${w};` : ''}${x ? `--x:${x};` : ''}${y ? `--y:${y}` : ''}"` : ''}>${img(r, n, alt, '100vw', { eager, phone: PX[n + '-m'] && n + '-m' })}<div class="in">${html}</div></section>`;
const top = (r, n, alt, h, p, o = {}) => wide(r, n, alt, `<h1>${h}</h1>${ps(p)}${o.more || ''}`, { cls: 'hd', eager: true, ...o });
const win = (r, n, alt, { flip, ratio = '3/2' } = {}) => `<div class="win${flip ? ' flip' : ''}" style="--r:${ratio}">${img(r, n, alt, '(max-width:1000px) 60vw, 46vw')}</div>`;
const dl = a => `<dl class="dl">${a.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const NPAGES = fs.readdirSync(path.join(OUT, 'flipbook')).filter(f => f.endsWith('.webp')).length;
const book = r => `<div class="book" data-book="${NPAGES}"><button class="ar p" type="button" hidden>Previous pages</button><div class="st-host"><button class="cover" type="button"><picture><source type="image/avif" srcset="${r}flipbook/001.avif"><img src="${r}flipbook/001.webp" width="1000" height="1414" alt="Cover of the TOPRONIX XTRON product range 2027" loading="lazy" decoding="async"></picture><span class="vh">Open the catalog</span></button></div><button class="ar n" type="button">Next pages</button>
<div class="bar"><output>1 / ${NPAGES}</output><button type="button" data-a="full">Full screen</button><a href="${r}docs/topronix-catalog.pdf" download>Download PDF</a></div></div>`;
const PHOTO = { 'hybrid-engine-oil': 'Hybrid car charging on a city street', 'car-engine-oil': 'Racing car on a track', 'heavy-duty-engine-oil': 'Truck on a country road', 'two-wheeler-oil': 'Motorcycle on a mountain road', 'marine-outboard-oil': 'Motor boat with outboard engine', 'gear-oil': 'Gear wheels on a steel table', 'automatic-transmission-fluid': 'Automatic transmission, cut open', 'special-fluids': 'All-wheel-drive car on a muddy forest track', 'agricultural-oil': 'Tractor working in a field', 'hydraulic-oil': 'Excavator on a building site', 'brake-fluid': 'Wheel with brake disc and red caliper', 'coolant-fluid': 'Car on a road in deep winter', 'additives-for-cars': 'Engine, cut open to show the pistons', 'care-products': 'Black car being polished by hand' };
const POS = { hybrid: 32, car: 24, truck: 28, moto: 38, marine: 32, gear: 34, atf: 36, 'special-fluids': 62, agri: 34, hydraulic: 55, brake: 32, coolant: 30, additives: 38, care: 30 };
const cphoto = c => c.photo.replace('scenes/', '').replace('.webp', '');
const photo = (r, c, sizes, eager) => { const n = cphoto(c); return img(r, n, PHOTO[c.slug], sizes, { eager, style: `object-position:50% ${POS[n] ?? 40}%` }); };
const tile = (r, c, cls = '') => `<a class="tile${cls}" href="${r}catalog/${c.slug}.html" data-in>${photo(r, c, '(max-width:700px) 34vw, (max-width:1000px) 50vw, 34vw')}<span>${esc(c.title)}<small>${of(c.slug).length} product${of(c.slug).length === 1 ? '' : 's'}</small></span></a>`;
const JB = ['page-flip', 'book'], fam = Object.fromEntries(FAMILIES.map(f => [f.id, f])), uniq = a => [...new Set(a)];
const ok = S.confirmed, wt = t => D.about.why_topronix.find(x => x.title === t).text;
const cnt = m => P.filter(p => hits(p).some(h => h.maker === m)).length;
const HT = { r5: 100, r1: 76, p200: 100, p20: 50, b5: 100, b1: 70, c5: 100, c15: 77, a300: 86, s500: 96, s100: 78, q500: 92 };
const of = s => P.filter(p => p.section === s);

/* the grades of a group in one line, from the product names */
const low = s => s[0] + s.slice(1).toLowerCase();
function grades(c) {
  const L = of(c.slug);
  if (c.slug === 'hydraulic-oil') return ['HLP', 'HVLP', 'HLPD'].map(t => { const n = L.map(p => (p.name.match(new RegExp(`${t} (\\d+)$`)) || [])[1]).filter(Boolean).map(Number); return `${t} ${Math.min(...n)} to ${Math.max(...n)}`; }).join(', ');
  const n = L.map(p => p.viscosity || p.name.replace(/^(ATF|COOLANT|BRAKE FLUID|ADDITIVE|CARE|AGRI) /, '').replace(/^MOTO 2T.*/, '2T').replace(/ \((RED|COLORLESS)\)/, ''));
  return uniq(n.map(x => /^(additives|care)/.test(c.slug) || c.slug === 'special-fluids' && x !== 'CHF' ? low(x) : x)).join(', ');
}
const thumb = c => { const L = of(c.slug); return ({ 'heavy-duty-engine-oil': 'hd-10w-40-20l', 'hydraulic-oil': 'hydraulic-hlp-46-200l' }[c.slug] && `packs/${{ 'heavy-duty-engine-oil': 'hd-10w-40-20l', 'hydraulic-oil': 'hydraulic-hlp-46-200l' }[c.slug]}.webp`) || L[Math.floor(L.length / 2)].images[0].file; };
const groups = r => `<ul class="idx">${C.map(c => `<li><a href="${r}catalog/${c.slug}.html"><span class="im">${pic(r, 'assets/' + thumb(c), '', { small: true })}</span><b>${esc(c.title)}</b><span class="g">${esc(grades(c)).split(', ').map(x => x.length < 13 ? `<span>${x}</span>` : x).join(', ')}</span><span class="n">${of(c.slug).length} product${of(c.slug).length === 1 ? '' : 's'}</span></a></li>`).join('')}</ul>`;
const line = (r, a) => `<div class="line">${a.map(([f, h, alt]) => pic(r, `assets/packs/${f}.webp`, alt, { style: `--h:${h}%` })).join('')}</div>`;

/* ---------- home ---------- */
const TOP = ['mercedes-benz', 'bmw', 'volkswagen-audi', 'porsche', 'ford', 'gm-opel', 'renault', 'man', 'volvo'].map(id => { const n = {}; for (const p of P) for (const h of hits(p)) if (h.maker === id) for (const k of h.codes) (n[k] ??= new Set()).add(p.slug); return [id, fam[id].name, Object.entries(n).filter(([k]) => !/^(G 0|TL 7|973|DBL|GS|M Series|DEXRON|RGD|RXD|MAN 3(24|39|41|42)|M97|Mercon|32|23)/.test(k)).sort((a, b) => b[1].size - a[1].size).slice(0, 7).map(x => x[0]).sort(new Intl.Collator('en', { numeric: true }).compare), cnt(id)]; });
const specUrl = (id, k) => IDX.codes.get(id + '|' + k)?.file || `oil-finder.html?maker=${id}&code=${encodeURIComponent(k)}`, makerUrl = id => IDX.makers.find(m => m.id === id)?.file || `oil-finder.html?maker=${id}`;
const VISC = IDX.visc.map(v => ({ ...v, im: (v.products.find(p => p.section === 'car-engine-oil') || v.products[0]).images.at(-1).file })), viscUrl = v => IDX.visc.find(x => x.v === v).file;
home({ page, S, T, C, P, DC, SITE, JB, NPAGES, TOP, has, esc, ps, img, pic, win, wide, tile, book, todo, wt, specUrl, viscUrl, makerUrl, VISC });

/* ---------- company, quality, partner ---------- */
/* two pages for people who search for the product, not for the brand */
const ENG = ['car-engine-oil', 'hybrid-engine-oil', 'heavy-duty-engine-oil', 'two-wheeler-oil', 'marine-outboard-oil'], nEng = P.filter(p => ENG.includes(p.section)).length;
const glist = (r, a) => `<ul class="idx">${a.map(s => sec[s]).map(c => `<li><a href="${r}catalog/${c.slug}.html"><span class="im">${pic(r, 'assets/' + thumb(c), `TOPRONIX ${c.title}`, { small: true })}</span><b>${esc(c.title)}</b><span class="g">${of(c.slug).length} product${of(c.slug).length === 1 ? '' : 's'}: ${esc(grades(c))}</span></a></li>`).join('')}</ul>`;
page('motor-oil-made-in-germany.html', {
  title: 'Motor oil made in Germany | TOPRONIX', desc: `TOPRONIX motor oil is blended and filled in Germany: ${nEng} engine oils from 0W-8 to 20W-50 for cars, hybrids, trucks, motorcycles and boats, with specifications and data sheets.`, img: 'assets/img/garage-1080.webp',
  body: r => `${top(r, 'garage', 'Dark grey sports car in a concrete garage', 'Motor oil made in Germany', T.motorOil.intro.replace('{engine}', nEng), { w: '470px', x: '30%', more: `<p class="act"><a class="btn" href="${r}oil-finder.html">Find your oil</a><a href="${r}${DC}">Digital catalog</a></p>` })}
${row('Engine oils', glist(r, ENG))}
${row('By viscosity', `<ul class="codes">${IDX.visc.map(v => `<li><a class="pick" href="${r}${v.file}">${v.v}</a></li>`).join('')}</ul>`)}
${row('Which motor oil do I need?', `<div class="txt">${ps(T.motorOil.which)}</div>`)}
${row('Specifications', `<table class="mk1"><tbody>${TOP.map(([id, n, k]) => `<tr><th scope="row"><a href="${r}${makerUrl(id)}">${esc(n)}</a></th><td>${k.map(x => `<a href="${r}${esc(specUrl(id, x))}">${esc(x.replace(/^(VW|MAN) /, ''))}</a>`).join('')}</td></tr>`).join('')}</tbody></table>`)}
${row('More answers', `<p><a href="${r}faq.html">FAQ about oil</a></p>`)}`,
});
page('german-oil.html', {
  title: 'German oil for engines, gearboxes and hydraulics | TOPRONIX', desc: `German oil from TOPRONIX: engine, gear, transmission, hydraulic and agricultural oils, blended and filled in Germany, in packs from 1 litre to 200 litres.`, img: 'assets/img/filling-1080.webp',
  body: r => `${top(r, 'filling', 'Steel drums on the conveyor of a filling hall', 'German oil', T.germanOil.intro, { w: '460px', more: `<p class="act"><a class="btn" href="${r}${DC}">Digital catalog</a><a href="${r}company.html">Company</a></p>` })}
${row('Engine', `<p>${nEng} engine oils for cars, hybrids, trucks, motorcycles and boats. <a href="${r}motor-oil-made-in-germany.html">Motor oil made in Germany</a></p>`)}
${row('Gearbox, hydraulics, farm', glist(r, ['gear-oil', 'automatic-transmission-fluid', 'special-fluids', 'hydraulic-oil', 'agricultural-oil']))}
${row('Brakes, cooling, care', glist(r, ['brake-fluid', 'coolant-fluid', 'additives-for-cars', 'care-products']))}
${row('Packs', `<div class="txt"><p>${T.company.packs}</p></div>`)}
${row('Buy or sell', `<div class="txt"><p>${T.germanOil.buy}</p><p class="act"><a class="btn" href="${r}partner.html">Partner</a><a href="${r}contact.html">Contact</a></p></div>`)}`,
});
page('company.html', {
  title: 'Company: the brand and its products | TOPRONIX', desc: `TOPRONIX is a lubricant brand from Germany: ${P.length} products in 14 groups for workshops, fleets, shops and industry.`,
  body: r => `${top(r, 'filling', 'Steel drums on the conveyor of a filling hall', 'Company', T.company.about, { w: '460px' })}
<section><div class="in two">${win(r, 'workshop', 'Tidy car workshop with a steel bench')}<div><h2>14 product groups</h2><p>${T.company.range}</p><p class="act"><a class="btn" href="${r}${DC}">Digital catalog</a><a href="${r}catalog.html">All products</a></p></div></div></section>
<section class="relief"><div class="in two"><div><h2>From 100 ml to 200 litres</h2><p>${T.company.packs}</p></div><div class="packs" style="height:clamp(260px,30vw,420px)">${[['hydraulic-hlp-46-200l', 100, 'Hydraulic oil HLP 46, 200 litre drum'], ['hd-10w-40-20l', 48, 'HD 10W-40, 20 litre canister'], ['5w-40-5l', 46, '5W-40, 5 litre canister'], ['5w-30-1l', 34, '5W-30, 1 litre bottle']].map(([f, h, a]) => pic(r, `assets/packs/${f}.webp`, a, { style: `--h:${h}%` })).join('')}</div></div></section>
<section class="dark"><div class="in pair"><div><h2>Specifications</h2><p>${T.company.specs}</p><p class="act"><a class="btn" href="${r}oil-finder.html">Oil Finder</a></p></div><div><h2>Data sheets</h2><p>${T.quality.intro}</p><p class="act"><a class="btn" href="${r}quality.html">Quality assurance</a></p>${todo('company history in your own words (optional)')}</div></div></section>`,
});
page('quality.html', {
  title: 'Quality assurance | TOPRONIX', desc: 'What the values on a TOPRONIX data sheet mean: viscosity, pour point, flash point and TBN.',
  body: r => `<section class="ph" style="padding-bottom:clamp(44px,5vw,76px)"><div class="in two"><div><h1>Quality assurance</h1><p>${T.quality.intro}</p>${Object.values(ok).some(Boolean) ? `${ok.iso9001and14001 ? `<p>${esc(wt('ISO-certified production'))}</p>` : ''}${ok.iso17025lab ? `<p>${esc(wt('Lab-monitored quality'))}</p>` : ''}${ok.securityHologram ? `<p>${esc(wt('Security hologram'))}</p>` : ''}` : todo('proof for ISO 9001 and 14001, ISO 17025 laboratory, security hologram')}<p class="act"><a class="btn" href="${r}media-center.html">All ${nSheets} data sheets</a></p></div>${win(r, 'tubes', 'Glass tubes with amber oil in a laboratory rack', { flip: true })}</div></section>
<section class="dark"><div class="in"><h2>How to read a data sheet</h2><ul class="facts">${T.quality.read.map(([a, x]) => `<li><h3>${a}</h3><p>${x}</p></li>`).join('')}</ul></div></section>`,
});
const field = (n, l, t = 'text', x = '') => `<label${t === 'textarea' ? ' class="f"' : ''}>${l}${t === 'textarea' ? `<textarea name="${n}" id="f-${n}" data-label="${l}"${x}></textarea>` : `<input type="${t}" name="${n}" id="f-${n}" data-label="${l}"${x}>`}</label>`;
const can = has(S.formEndpoint) || has(S.contact.email) || has(S.contact.whatsapp);
const send = () => `<div class="f act">${has(S.formEndpoint) ? '<button class="btn" type="submit" data-act="send">Send</button>' : ''}${has(S.contact.email) ? '<button class="btn" type="button" data-act="email">Send by email</button>' : ''}${has(S.contact.whatsapp) ? '<button class="btn" type="button" data-act="whatsapp">Send on WhatsApp</button>' : ''}<button class="btn${can ? ' q' : ''}" type="button" data-act="copy">Copy text</button></div>
<p class="f small">${has(S.formEndpoint) ? 'We use your details only to answer your message.' : can ? 'Your own email or WhatsApp app opens with the text filled in. Nothing is sent before you send it there.' : 'Copy your message and send it to your TOPRONIX contact. This page does not send or store anything.'}</p>${can ? '' : todo('email or WhatsApp, so that the form can send')}<p class="status" role="status"></p>`;
const formAttr = k => `class="form" data-form="${k}"${has(S.formEndpoint) ? ` data-endpoint="${esc(S.formEndpoint)}"` : ''} data-email="${esc(S.contact.email)}" data-wa="${esc(S.contact.whatsapp.replace(/\D/g, ''))}" novalidate`;
const PU = D.packing_units;
page('partner.html', {
  title: 'Partner: sell TOPRONIX in your country | TOPRONIX', desc: `Sell TOPRONIX lubricants in your country: ${P.length} products, pack sizes from 100 ml to 200 litres, data sheets and packing units.`,
  body: r => `${top(r, 'port2', 'Steel drums on pallets in a container port at first light', 'Partner', T.partner.intro, { w: '430px', more: '<p class="act"><a class="btn" href="#apply">Send an application</a></p>' })}
<section class="dark"><div class="in"><h2>What you get</h2><ul class="facts">${T.partner.facts.map(([a, x]) => `<li><h3>${a}</h3><p>${x}</p></li>`).join('')}</ul></div></section>
<section><div class="in two t"><div><h2>Packing units</h2><table><thead><tr><th>Size</th><th>Packing unit</th><th>Per pallet</th></tr></thead><tbody>${PU.units.map(u => `<tr><td>${esc(u.size)}</td><td>${esc(u.packing_unit)}</td><td>${esc(u.per_pallet)}</td></tr>`).join('')}</tbody></table><p class="small" style="margin-top:14px">Pallet size ${esc(PU.per_pallet)}.</p></div><div><h2>Transport</h2><table><thead><tr><th>Vehicle</th><th>Pallets</th></tr></thead><tbody>${PU.transport.map(t => `<tr><td>${esc(t.transport)}</td><td>${esc(t.pallets)}</td></tr>`).join('')}</tbody></table><p class="small" style="margin-top:14px">${esc(PU.note)}</p></div></div></section>
<section class="relief" id="apply"><div class="in"><h2>Send an application</h2><p>${T.partner.form}</p><form ${formAttr('partner')} data-title="Partnership application">${field('company', 'Company', 'text', ' autocomplete="organization"')}${field('name', 'Name *', 'text', ' autocomplete="name" required')}${field('country', 'Country', 'text', ' autocomplete="country-name"')}<label>Type of business<select name="kind" data-label="Type of business"><option value="">Please choose</option><option>Importer</option><option>Wholesaler</option><option>Workshop supplier</option><option>Workshop or fleet</option><option>Shop</option><option>Other</option></select></label>${field('email', 'Email *', 'email', ' autocomplete="email" required')}${field('phone', 'Phone', 'tel', ' autocomplete="tel"')}${field('message', 'Message', 'textarea')}${send()}</form></div></section>`,
});
const W = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/world-dots.json'), 'utf8')), ISO = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/countries.json'), 'utf8'));
const on = new Set(S.countries.map(c => ISO[c.code.toUpperCase()]?.[0])), CONT = ['Asia', 'Africa', 'Europe', 'South America', 'North America', 'Oceania'].filter(k => S.countries.some(c => ISO[c.code.toUpperCase()]?.[1] === k));
page('our-partners.html', {
  title: 'Our partners | TOPRONIX', desc: 'Importers and distributors of TOPRONIX lubricants around the world.',
  body: r => `${top(r, 'ship', 'Container ship leaving a harbour in the evening', 'Our partners', has(S.countries) ? T.partners.text : T.partners.textEmpty, { w: '440px', more: `<p class="act"><a class="btn" href="${r}partner.html#apply">Become a sales partner</a></p>` })}
<section><div class="in"><svg class="map" viewBox="0 0 ${W.w} ${W.h}" role="img" aria-label="${has(S.countries) ? `World map with ${S.countries.length} partner countries marked` : 'World map'}">${Object.entries(W.dots).map(([id, ds]) => `<g${on.has(id) ? ' class="on"' : ''}>${ds.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${on.has(id) ? 4.2 : 3}"/>`).join('')}</g>`).join('')}</svg></div></section>
${has(S.countries) ? row('Countries', `<div class="codes" role="group" aria-label="Continent">${CONT.map((k, i) => `<button class="pick" type="button" data-cont="${k}" aria-pressed="${!i}">${k}</button>`).join('')}</div>${CONT.map((k, i) => `<ul class="persons" data-list="${k}"${i ? ' hidden' : ''}>${S.countries.filter(c => ISO[c.code.toUpperCase()]?.[1] === k).map(c => `<li><h3>${esc(c.name)}</h3><p>${esc(c.partner)}</p></li>`).join('')}</ul>`).join('')}`) : todo('partner countries')}`,
});

/* ---------- contact, media, faq, legal ---------- */
page('contact.html', {
  title: 'Contact | TOPRONIX', desc: 'Ask about a TOPRONIX product, an order or a partnership.',
  body: r => `<section class="wide hd" style="--w:470px;--x:60%">${img(r, 'road2', 'Winding road through dark hills in the evening', '100vw', { eager: true })}<div class="in"><h1>Contact</h1><p>${T.contact}</p></div></section>
${has(S.contact.phone) || has(S.contact.email) || has(S.contact.address) ? row('Address', dl([...(has(S.contact.address) ? [[esc(S.company.name) || 'TOPRONIX', esc(S.contact.address).replace(/\n/g, '<br>')]] : []), ...(has(S.contact.phone) ? [['Phone', `<a href="tel:${esc(S.contact.phone.replace(/[^\d+]/g, ''))}">${esc(S.contact.phone)}</a>`]] : []), ...(has(S.contact.email) ? [['Email', `<a href="mailto:${esc(S.contact.email)}">${esc(S.contact.email)}</a>`]] : [])])) : todo('address, phone, email')}
${row('Message', `<form ${formAttr('contact')} data-title="Message from the TOPRONIX website">${field('name', 'Name *', 'text', ' autocomplete="name" required')}${field('email', 'Email *', 'email', ' autocomplete="email" required')}${field('subject', 'Subject')}<label>Product<select name="product" id="f-product" data-label="Product"><option value="">No particular product</option>${C.map(c => `<optgroup label="${esc(c.title)}">${of(c.slug).map(p => `<option value="${p.slug}">${esc(p.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>${field('message', 'Message *', 'textarea', ' required')}${send()}</form>`)}
${has(S.contactPersons) ? row('Contact persons', `<ul class="persons">${S.contactPersons.map(c => `<li><h3>${esc(c.name)}</h3><p>${esc(c.role)}${has(c.phone) ? `<br><a href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${esc(c.phone)}</a>` : ''}${has(c.email) ? `<br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}</p></li>`).join('')}</ul>`) : todo('contact persons')}
${row('Before you write', `<p>Common questions about grades, specifications and mixing oils are answered in the <a href="${r}faq.html">FAQ</a>.</p>`)}`,
});
const sheets = P.filter(hasSheet);
page('media-center.html', {
  title: 'Media Center: catalog and data sheets | TOPRONIX', desc: `Download the TOPRONIX XTRON catalog and ${sheets.length} product data sheets.`, js: ['list'],
  body: r => `<section class="dark"><div class="in"><h1>Media Center</h1><p>${T.media}</p><div class="dlc" style="margin-top:36px"><img src="${r}flipbook/001.webp" width="1000" height="1414" alt="Cover of the catalog"><div><h2 style="font-size:32px">Product range 2027</h2><p>${NPAGES} pages, PDF, ${(fs.statSync(path.join(OUT, 'docs/topronix-catalog.pdf')).size / 1e6).toFixed(0)} MB</p><p class="act"><a class="btn" href="${r}docs/topronix-catalog.pdf" download>Download PDF</a><a href="${r}catalog.html#book">Leaf through online</a></p></div></div></div></section>
<section><div class="in"><h2 style="margin-bottom:22px">Data sheets</h2><div data-filterlist><div class="tools"><p class="cnt" role="status">${sheets.length} data sheets</p><label class="vh" for="ms">Search data sheets</label><input type="search" id="ms" placeholder="Product name"><label class="vh" for="mc">Group</label><select id="mc"><option value="">All groups</option>${C.filter(c => sheets.some(p => p.section === c.slug)).map(c => `<option value="${c.slug}">${esc(c.title)}</option>`).join('')}</select></div>
<table class="list"><thead><tr><th>Product</th><th>Group</th><th><span class="vh">Data sheet</span></th></tr></thead><tbody>${sheets.map(p => `<tr data-c="${p.section}"><th scope="row"><a href="${r}products/${p.slug}.html">${esc(p.name)}</a></th><td>${esc(sec[p.section].title)}</td><td><a class="btn s" href="${r}${sheetPath(p)}" download aria-label="Download data sheet ${esc(p.name)}">PDF</a></td></tr>`).join('')}</tbody></table><p class="none" hidden>No data sheet found. Try a shorter name.</p></div></div></section>`,
});
page('faq.html', {
  title: 'FAQ: questions about oil | TOPRONIX', desc: 'Which oil is right for my vehicle, what do the numbers mean, can oils be mixed? Answers from TOPRONIX.',
  ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: T.faq.flatMap(([, q]) => q).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  body: r => `${head('FAQ', 'Questions and answers about grades, specifications, mixing and storing oil.')}${T.faq.map(([g, q]) => row(g, q.map(([a, b]) => `<details><summary>${esc(a)}</summary><div><p>${esc(b)}</p></div></details>`).join(''))).join('\n')}${row('Another question', `<p><a class="btn" href="${r}contact.html">Write to us</a></p>`)}`,
});
const legal = (f, t, d, b) => page(f, { title: `${t} | TOPRONIX`, desc: d, body: r => head(t) + b(r) });
legal('privacy.html', 'Privacy', 'How this website handles your data.', () => `${has(S.company.name) ? row('Who is responsible', `<p>${esc(S.company.name)}${has(S.contact.address) ? '<br>' + esc(S.contact.address).replace(/\n/g, '<br>') : ''}${has(S.contact.email) ? '<br>' + esc(S.contact.email) : ''}</p>`) : todo('name and address of the company responsible')}
${row('What this website does', '<div class="txt"><p>It uses no cookies, no analytics and no advertising trackers. Fonts, pictures and scripts come from this website itself.</p><p>When you open a page, the hosting provider processes the technical data needed to deliver it, such as your IP address, the time and the page requested.</p></div>')}
${row('Search and Oil Finder', '<div class="txt"><p>Both run in your browser. What you type there is not sent anywhere.</p></div>')}
${row('Forms', `<div class="txt"><p>${has(S.formEndpoint) ? 'When you press Send, your entries go to the form service we use to receive messages. We use them only to answer you.' : 'What you type stays in your browser until you copy it or open it in your own email or WhatsApp app and send it there.'}</p></div>`)}
${has(S.video) ? row('Video', '<div class="txt"><p>The video on the home page is loaded from YouTube only after you click it. YouTube then receives your IP address.</p></div>') : ''}${row('Your rights', '<div class="txt"><p>You can ask which data we hold about you and have it corrected or deleted. You can also complain to a data protection authority.</p></div>')}`);
legal('imprint.html', 'Imprint', 'Provider of this website.', () => has(S.company.name) ? row('Provider', dl([['Company', esc(S.company.name)], ['Address', esc(S.contact.address).replace(/\n/g, '<br>')], ['Represented by', esc(S.company.director)], ['Phone', esc(S.contact.phone)], ['Email', esc(S.contact.email)], ['Register', esc(S.company.register)], ['VAT number', esc(S.company.vat)]].filter(x => x[1]))) : row('Provider', `<p>The company details are published here before this website opens to the public.</p>${todo('company name, address, register, VAT number, director')}`));
legal('trademark.html', 'Trademark notice', 'Trademarks named on this website.', () => row('Our names', `<div class="txt"><p>TOPRONIX and XTRON are the brand and series names of the products on this website${has(S.company.name) ? ` and belong to ${esc(S.company.name)}` : ''}.</p></div>`) + row('Other names', '<div class="txt"><p>Names of vehicle makers, machine makers and lubricant standards belong to their owners. We name them only to say which specification a product is made for or recommended for. This does not mean that these companies have tested, approved or recommended the product.</p></div>'));

/* ---------- catalog ---------- */
const searchBox = (id, ph, l) => `<div class="search"><label for="${id}">${l}</label><input type="search" id="${id}" placeholder="${ph}" autocomplete="off" spellcheck="false"></div>`;
const JC = ['minisearch', 'data', 'search'];
page('catalog.html', {
  title: 'Product range | TOPRONIX XTRON', desc: `All ${P.length} TOPRONIX XTRON products in 14 groups. Search by name, article number, viscosity, specification or recommended use.`, js: [...JC, ...JB],
  body: r => `<section class="relief"><div class="in"><h1>All products</h1>${searchBox('q', '5W-40, 229.51 or 910210001', 'Name, article number, viscosity or specification')}</div></section>
<section style="padding-top:clamp(30px,3.4vw,48px)"><div class="in"><div id="results" class="sheet" hidden aria-live="polite"></div><div class="tiles t4" id="tiles" style="margin-top:0">${C.map(c => tile(r, c)).join('')}</div></div></section>
<section id="book" style="padding-top:0"><div class="in"><h2>Product range 2027</h2>${book(r)}</div></section>`,
});
for (const c of C) {
  const L = of(c.slug), H = new Map(L.map(p => [p, uniq(hits(p).map(h => h.maker))]));
  const visc = uniq(L.map(p => p.viscosity).filter(Boolean)), types = uniq(L.map(type).filter(Boolean)), mk = FAMILIES.filter(f => L.some(p => H.get(p).includes(f.id)));
  const sizes = uniq(L.flatMap(p => p.packs.map(k => packSize(k.pack)))).filter(s => /\d/.test(s)).sort((a, b) => sizeNum(a) - sizeNum(b));
  const sel = (n, l, o) => o.length > 1 ? `<label>${l}<select data-f="${n}"><option value="">All</option>${o.map(x => Array.isArray(x) ? `<option value="${x[0]}">${esc(x[1])}</option>` : `<option>${esc(x)}</option>`).join('')}</select></label>` : '';
  const std = mk.filter(f => f.group === 'Standards'), brand = mk.filter(f => f.group !== 'Standards');
  const filt = [sel('v', 'Viscosity', visc), sel('t', 'Composition', types), sel('m', 'Standard', std.map(f => [f.id, f.name])), sel('b', 'Maker', brand.map(f => [f.id, f.name])), sel('k', 'Pack size', sizes)].join('');
  const pager = L.length > 30 ? `<div class="pager" hidden><button type="button" data-p="-1">Previous</button><span>Page <b>1</b> of <i>1</i></span><button type="button" data-p="1">Next</button></div>` : '';
  page(`catalog/${c.slug}.html`, {
    title: `${c.title} made in Germany: ${L.length} product${L.length === 1 ? '' : 's'} | TOPRONIX`, img: 'assets/' + thumb(c), ld: [crumbLd([['TOPRONIX', 'index.html'], ['All products', 'catalog.html'], [c.title]]), { '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: L.length, itemListElement: L.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: `TOPRONIX XTRON ${p.name}`, ...(SITE ? { url: addr(`products/${p.slug}.html`) } : {}) })) }], desc: c.intro.length > 155 ? c.intro.slice(0, c.intro.lastIndexOf(' ', 152)) + ' …' : c.intro, js: ['list'],
    body: r => `${crumb(r, [['Home', 'index.html'], ['All products', 'catalog.html'], [c.title]])}<section class="gh"><div class="bg">${photo(r, c, '(max-width:800px) 66vw, 62vw', true).replace(/alt="[^"]*"/, 'alt=""')}</div><div class="in"><h1>${esc(c.title)}</h1><p>${esc(c.intro)}</p><p class="small" style="color:#C3C7CD">${esc(c.list_heading)}: ${esc(c.list.join(', '))}.</p></div></section>
<section style="padding-top:clamp(28px,3vw,44px)"><div class="in" data-table><div class="tools"><p class="cnt" role="status">${L.length} product${L.length === 1 ? '' : 's'}</p>${L.length > 4 ? `<label class="vh" for="tq">Search in this group</label><input type="search" id="tq" placeholder="Search in this group">` : ''}${filt && L.length > 4 ? '<button class="btn q" type="button" data-toggle aria-expanded="false" aria-controls="filters">Filters</button>' : ''}${pager}</div>${filt && L.length > 4 ? `<div class="filters" id="filters" hidden>${filt}</div>` : ''}
<table class="list"><thead><tr><th>Name</th>${visc.length ? '<th>Viscosity</th>' : ''}${types.length ? '<th>Composition</th>' : ''}${visc.length || types.length ? '' : '<th>Sizes</th>'}<th><span class="vh">Open</span></th></tr></thead><tbody>
${L.map(p => `<tr data-v="${esc(p.viscosity || '')}" data-t="${esc(type(p))}" data-m="${H.get(p).join(' ')}" data-k="|${uniq(p.packs.map(k => packSize(k.pack))).join('|')}|" data-q="${esc([p.name, p.viscosity, ...p.specifications, ...p.recommended_use, ...p.packs.map(k => k.art_no)].filter(Boolean).join(' ').toLowerCase())}"><th scope="row"><a href="${r}products/${p.slug}.html">${esc(p.name)}</a></th>${visc.length ? `<td data-l="Viscosity">${esc(p.viscosity || '')}</td>` : ''}${types.length ? `<td data-l="Composition">${esc(type(p))}</td>` : ''}${visc.length || types.length ? '' : `<td data-l="Sizes">${esc(uniq(p.packs.map(k => packSize(k.pack))).join(', '))}</td>`}<td><a class="btn s" href="${r}products/${p.slug}.html" aria-label="Open ${esc(p.name)}">Open</a></td></tr>`).join('\n')}
</tbody></table><p class="none" hidden>No product matches. Remove a filter or search in the <a href="${r}catalog.html">whole range</a>.</p>${pager ? `<div class="tools end">${pager}</div>` : ''}</div></section>`,
  });
}
const spec = (r, a) => `<ul class="tags">${a.map(x => `<li><a href="${r}catalog.html?spec=${encodeURIComponent(x)}">${esc(x)}</a></li>`).join('')}</ul>`;
/* title and description of a product for the search result: name, kind of oil, first specifications */
const KIND = { 'hybrid-engine-oil': 'hybrid engine oil', 'car-engine-oil': 'engine oil', 'heavy-duty-engine-oil': 'truck engine oil', 'two-wheeler-oil': 'motorcycle oil', 'marine-outboard-oil': 'outboard engine oil', 'gear-oil': 'gear oil', 'automatic-transmission-fluid': 'transmission fluid', 'special-fluids': 'fluid', 'agricultural-oil': 'tractor oil', 'hydraulic-oil': 'hydraulic oil', 'brake-fluid': 'brake fluid', 'coolant-fluid': 'coolant', 'additives-for-cars': 'car additive', 'care-products': 'car care' };
const pname = p => { const n = p.name.replace(/^(HYBRID|HYDRAULIC|GEAR|BRAKE FLUID|COOLANT|ADDITIVE|CARE|AGRI|MOTO|MARINE) /, ''), t = /^(additives|care|special)/.test(p.section) && !/^CHF/.test(n) ? n.split(' ').map(w => w[0] + w.slice(1).toLowerCase()).join(' ') : n; return `${t} ${KIND[p.section]}`.replace(/fluid fluid$/i, 'fluid'); };
const listed = p => uniq([...p.specifications, ...p.recommended_use].map(x => x.replace(/\s*\/\s*/g, '/')).filter(x => x.length < 24)), first = p => { const L = listed(p), m = L.filter(x => /^(MB \d|VW \d|BMW L|Porsche [AC]|dexos|MAN |DIN 5152)/i.test(x)); return uniq([...m.filter(x => /504|507|229\.5|Longlife-04|dexos2|228/.test(x)), ...m, ...L]); };
const ptitle = p => { const t = pname(p), a = []; for (const x of first(p)) if (a.length < 3 && /\d/.test(x) && `${t}: ${[...a, x].join(', ')} | TOPRONIX`.length <= 62) a.push(x); const e = a.length ? ': ' + a.join(', ') : ' made in Germany'; return `${t}${`${t}${e} | TOPRONIX`.length > 66 ? '' : e} | TOPRONIX`; };
const pdesc = p => { const z = uniq(p.packs.map(k => packSize(k.pack))).filter(x => /\d/.test(x)), a = /^(additives|care)/.test(p.section) ? KIND[p.section] : sentence(p).replace(/\.$/, ''), sp = first(p).slice(0, 4).join(', '); let d = `TOPRONIX XTRON ${p.name}: ${a[0].toLowerCase() + a.slice(1)}, made in Germany.`; for (const x of [sp && ` Recommended for ${sp}.`, z.length && ` Packs: ${z.join(', ')}.`, hasSheet(p) && ' Data sheet as PDF.']) if (x && (d + x).length <= 160) d += x; return d; };
for (const p of P) {
  const c = sec[p.section], L = of(p.section), i = L.indexOf(p), rel = [1, 2, 3].map(k => L[(i + k) % L.length]).filter((x, k, a) => x !== p && a.indexOf(x) === k);
  const facts = [['Viscosity', p.viscosity], ['Composition', type(p)], ['Fuel', p.fuel]].filter(x => has(x[1]));
  page(`products/${p.slug}.html`, {
    title: ptitle(p), desc: pdesc(p),
    img: 'assets/' + p.images[0].file,
    ld: [crumbLd([['TOPRONIX', 'index.html'], ['All products', 'catalog.html'], [c.title, `catalog/${c.slug}.html`], [p.name]]), { '@context': 'https://schema.org', '@type': 'Product', name: `TOPRONIX XTRON ${p.name}`, brand: { '@type': 'Brand', name: 'TOPRONIX' }, category: c.title, description: p.description.join(' ') || sentence(p), ...(p.packs.some(k => k.art_no) ? { sku: p.packs.find(k => k.art_no).art_no } : {}), countryOfOrigin: { '@type': 'Country', name: 'Germany' }, additionalProperty: [...facts, ...(p.specifications.length ? [['Specifications', p.specifications.join(', ')]] : [])].map(([name, value]) => ({ '@type': 'PropertyValue', name, value })), ...(SITE ? { url: addr(`products/${p.slug}.html`), image: p.images.map(im => SITE + '/assets/' + im.file) } : {}) }],
    body: r => `${crumb(r, [['Home', 'index.html'], ['All products', 'catalog.html'], [c.title, `catalog/${c.slug}.html`], [p.name]])}<section class="relief pr"><div class="in two"><div><h1>${esc(p.name)}</h1>${(p.description.length ? p.description : [sentence(p)]).map(t => `<p>${esc(t)}</p>`).join('')}${facts.length ? dl(facts.map(([a, b]) => [a, esc(b)])) : ''}<p class="act">${hasSheet(p) ? `<a class="btn" href="${r}${sheetPath(p)}" download>Data sheet (PDF)</a>` : ''}<a class="btn q" href="${r}contact.html?product=${p.slug}">Ask about this product</a></p></div>
<div class="packs">${p.images.map((im, k) => pic(r, 'assets/' + im.file, `TOPRONIX XTRON ${p.name}, ${im.size} pack`, { eager: !k, style: `--h:${HT[im.shape] || 80}%` })).join('')}</div></div></section>
${row('Use', p.benefits.length ? `<ul class="dot">${p.benefits.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : `<div class="txt"><p>${esc(c.intro)}</p></div>`)}
${p.specifications.length ? row('Specifications', `${p.specification_lead_in ? `<p>${esc(p.specification_lead_in)}</p>` : ''}${spec(r, p.specifications)}`) : ''}
${p.recommended_use.length ? row('Recommended use', `${spec(r, p.recommended_use)}<p class="warn">${T.finder.warning}</p>`) : p.specifications.length ? `<div class="in"><p class="warn" style="margin-bottom:26px">${T.finder.warning}</p></div>` : ''}
${p.properties.length ? row('Properties', `<table class="props"><thead><tr><th>Property</th><th>Value</th><th>Test method</th></tr></thead><tbody>${p.properties.map(q => `<tr><td>${esc(q.property)}</td><td>${esc(q.value)}</td><td>${esc(q.test || '')}</td></tr>`).join('')}</tbody></table><p class="small">Typical values, not a sales specification.</p>`) : ''}
${row('Packaging', `<table class="art"><thead><tr><th>Article</th><th>Package</th></tr></thead><tbody>${p.packs.map(k => k.art_no ? `<tr><td>${esc(k.art_no)}</td><td>${esc(k.pack)}</td></tr>` : `<tr><td colspan="2">${esc(k.pack)}</td></tr>`).join('')}</tbody></table>`)}
${rel.length ? row(`More in this group`, `<ul class="idx s">${rel.map(x => `<li><a href="${r}products/${x.slug}.html"><span class="im">${pic(r, 'assets/' + x.images[0].file, '', { small: true })}</span><b><em>${esc(x.name)}</em></b><span class="g">${esc([x.viscosity && !x.name.includes(x.viscosity) ? x.viscosity : '', type(x)].filter(Boolean).join(', ') || uniq(x.packs.map(k => packSize(k.pack))).join(', '))}</span></a></li>`).join('')}</ul><p><a href="${r}catalog/${c.slug}.html">All in ${esc(c.title)}</a></p>`) : ''}`,
  });
}

/* ---------- oil finder ---------- */
const TI = D.technical_information, tables = Object.values(TI).flat().filter(t => t && t.rows);
page('oil-finder.html', {
  title: 'Oil Finder: search by specification or carmaker | TOPRONIX', desc: 'Find the TOPRONIX oil that lists the specification from your owner\'s manual: Mercedes-Benz, BMW, Volkswagen, Porsche, Ford, GM, API, ACEA and more.', js: [...JC, 'finder'],
  body: r => `${top(r, 'mech', 'Mechanic checking the oil level at an open engine', 'Oil Finder', T.finder.intro, { w: '460px' })}
${row('Search', `${searchBox('fq', 'VW 504 00 or 229.51', 'Specification, viscosity, product name or article number')}<div id="fres" aria-live="polite"></div>`)}
<section class="row" id="by"><div class="in"><h2>Choose a maker</h2><div class="c"><noscript><p class="warn">This selection needs JavaScript. You can also browse the <a href="${r}catalog.html">product range</a>.</p></noscript>${uniq(FAMILIES.map(f => f.group)).map(g => `<h3>${g}</h3><ul class="codes">${FAMILIES.filter(f => f.group === g && cnt(f.id)).map(f => `<li><button class="pick" type="button" data-maker="${f.id}" aria-pressed="false">${esc(f.name)}</button></li>`).join('')}</ul>`).join('')}<div id="mres" aria-live="polite"></div></div></div></section>
${has(S.olyslagerUrl) ? row('Choose a vehicle', `<iframe src="${esc(S.olyslagerUrl)}" title="Oil finder by vehicle" loading="lazy" style="width:100%;height:900px;border:0"></iframe>`) : todo('address of the Olyslager oil finder (search by car model)')}
${row('Engine oil by viscosity', `<ul class="codes">${IDX.visc.map(v => `<li><a class="pick" href="${r}${v.file}">${v.v}</a></li>`).join('')}</ul>`)}
${row('Oil by maker', `<ul class="tags">${IDX.makers.map(m => `<li><a href="${r}${m.file}">Oil for ${esc(m.name)}</a></li>`).join('')}</ul>`)}
${row('Oil by specification', `<ul class="tags">${[...IDX.codes.values()].map(c => `<li><a href="${r}${c.file}">${esc(c.label)}</a></li>`).join('')}</ul>`)}
${row('What the codes mean', tables.map(t => `<details><summary>${esc(t.title)}</summary><div class="scroll"><table><thead><tr>${t.columns.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(row => `<tr>${(Array.isArray(row) ? row : Object.values(row)).map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>${t.footnote ? `<p class="small">${esc(t.footnote)}</p>` : ''}</div></details>`).join(''))}`,
});
const nOil = oilPages({ page, D, T, C, sec, IDX, FAMILIES, hits, uniq, esc, crumb, crumbLd, row, pic, type, SITE, DC, packSize });
page('404.html', { title: 'Page not found | TOPRONIX', desc: 'This page does not exist.', index: false, body: r => head('Page not found', ['The address is wrong or the page has moved.', `<a class="btn" href="${r}catalog.html">Product range</a>`]) });

/* ---------- data for search and finder ---------- */
const idx = Object.fromEntries(P.map((p, i) => [p.slug, i])), M = {};
for (const p of P) for (const h of hits(p)) { const m = M[h.maker] ??= { n: fam[h.maker].name, p: {}, c: {} }; (m.p[idx[p.slug]] ??= []).push(h.text); for (const k of h.codes) ((m.c[k] ??= {})[idx[p.slug]] ??= []).push(h.text); }
files.set('assets/js/data.js', `/* made by tools/build.mjs from data/topronix-products.json */\nwindow.TX=${JSON.stringify({ c: Object.fromEntries(C.map(c => [c.slug, c.title])), p: P.map(p => ({ s: p.slug, n: p.name, c: p.section, v: p.viscosity || '', t: type(p), a: p.packs.map(k => k.art_no).filter(Boolean), x: [...p.specifications, ...p.recommended_use], i: p.images[0].file })), m: M, w: T.finder.warning }).replace(/</g, '\\u003c')};\n`);
if (SITE) shown.set(DC, old('', 'lineup'));
{ let d = ''; for (const ds of Object.values(W.dots)) for (const [x, y] of ds) d += `M${x} ${y}h0`; files.set('assets/brand/world.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.w} ${W.h}"><path d="${d}" fill="none" stroke="#8A929B" stroke-width="6" stroke-linecap="round"/></svg>\n`); }
files.set('robots.txt', `User-agent: *\nAllow: /\n${has(S.siteUrl) ? `Sitemap: ${S.siteUrl.replace(/\/$/, '')}/sitemap.xml\n` : ''}`);

digitalCatalog({ D, T, esc, sentence, type, hasSheet, sheetPath, dim, book, cphoto, PHOTO, POS, files, NPAGES, PX, img, ver, url: SITE ? addr(DC) : '', share: SITE + '/assets/brand/share.jpg' });
/* sitemap: every page with its picture and the day it last changed (kept in data/lastmod.json) */
if (SITE) {
  const LM = path.join(ROOT, 'data/lastmod.json'), was = fs.existsSync(LM) ? JSON.parse(fs.readFileSync(LM, 'utf8')) : {}, now = {};
  for (const f of shown.keys()) { const k = crypto.createHash('md5').update(files.get(f).replace(/<(header|footer)[\s\S]*?<\/\1>/g, '')).digest('hex').slice(0, 10); now[f] = was[f]?.[0] === k ? was[f] : [k, TODAY]; }
  fs.writeFileSync(LM, JSON.stringify(now));
  files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[...shown].map(([f, im]) => `<url><loc>${addr(f)}</loc><lastmod>${now[f][1]}</lastmod><image:image><image:loc>${SITE}/${im}</image:loc></image:image></url>`).join('\n')}\n</urlset>\n`);
}
fs.writeFileSync(path.join(ROOT, 'data/sentences.json'), JSON.stringify(Object.fromEntries(P.map(p => [p.slug, sentence(p)])))); // used by tools/datasheets.py
for (const d of ['products', 'catalog', 'oil']) for (const f of fs.existsSync(path.join(OUT, d)) ? fs.readdirSync(path.join(OUT, d)) : []) if (!files.has(`${d}/${f}`)) fs.rmSync(path.join(OUT, d, f));
for (const [f, c] of files) { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), c); }
console.log(`${[...files.keys()].filter(f => f.endsWith('.html')).length} pages built${DRAFT ? ' (draft: open points are marked)' : ''}, ${sheets.length} data sheets linked`);
