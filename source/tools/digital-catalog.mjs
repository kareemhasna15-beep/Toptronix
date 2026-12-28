/* The digital catalog: a page of its own with its own header (digital-catalog/). Called by build.mjs.
   index.html is the frame. app.js shows the 14 groups and 143 products from data.js.
   Look: assets/site.css like the website, turned dark by catalog.css. */
const ORDER = ['car-engine-oil', 'hybrid-engine-oil', 'heavy-duty-engine-oil', 'two-wheeler-oil', 'marine-outboard-oil', 'agricultural-oil', 'gear-oil', 'automatic-transmission-fluid', 'special-fluids', 'coolant-fluid', 'brake-fluid', 'additives-for-cars', 'care-products', 'hydraulic-oil'];
export function digitalCatalog({ D, T, esc, sentence, type, hasSheet, sheetPath, dim, book, cphoto, PHOTO, POS, files, NPAGES, PX, img: photo, ver, url, share }) {
  const sec = Object.fromEntries(D.sections.map(c => [c.slug, c])), C = ORDER.map(s => sec[s]);
  if (C.length !== D.sections.length || C.some(c => !c)) throw new Error('digital catalog: a product group is missing in ORDER');
  const img = im => [im.file.replace('packs/', ''), im.size, im.shape, ...dim('assets/' + im.file)];
  files.set('digital-catalog/data.js', `/* made by tools/build.mjs from data/topronix-products.json */\nwindow.DC=${JSON.stringify({
    groups: C.map(c => ({ s: c.slug, n: c.title, d: c.intro, img: cphoto(c), w: PX[cphoto(c)].s, f: PX[cphoto(c)].f, lq: PX[cphoto(c)].p, pos: POS[cphoto(c)] ?? 40, a: PHOTO[c.slug] })),
    products: D.products.map(p => ({ s: p.slug, c: p.section, n: p.name, v: p.viscosity || '', t: type(p), f: p.fuel || '', d: p.description, z: sentence(p), b: p.benefits, l: p.specification_lead_in || '', x: p.specifications, r: p.recommended_use, q: p.properties.map(q => [q.property, q.value, q.test || '']), k: p.packs.map(k => [k.art_no || '', k.pack]), i: p.images.map(img), pdf: hasSheet(p) ? sheetPath(p) : '' })),
    warn: T.finder.warning, pages: NPAGES,
  }).replace(/</g, '\\u003c')};\n`);
  files.set('digital-catalog/index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Digital catalog | TOPRONIX</title>
<meta name="description" content="All ${D.products.length} TOPRONIX XTRON products: search by name, article number, viscosity, specification or recommended use, with data sheets and the ${NPAGES}-page catalog.">
${url ? `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n<meta property="og:image" content="${share}">\n` : ''}<meta property="og:site_name" content="TOPRONIX">
<meta property="og:title" content="Digital catalog | TOPRONIX">
<meta name="theme-color" content="#0B0A0B">
<link rel="icon" href="../favicon.ico" sizes="48x48">
<link rel="icon" href="../assets/brand/icon-192.png" type="image/png" sizes="192x192">
<link rel="stylesheet" href="../${ver('assets/site.css')}">
<link rel="stylesheet" href="${ver('digital-catalog/catalog.css').slice(16)}">
</head>
<body data-root="../">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="in"><nav class="path" aria-label="Breadcrumb"><ol id="crumb"><li><a data-site="index.html" href="../index.html">Website</a></li><li><span aria-current="page">Digital catalog</span></li></ol></nav><a class="logo" href="#"><img src="../assets/brand/topronix-lockup.svg" width="449" height="68" alt="TOPRONIX digital catalog"></a></div></header>
<main id="main">
<section id="overview">
<div class="dh">${photo('../', 'lineup', 'Sports car, truck, motorcycle, tractor and excavator side by side in a dark hall', '100vw', { eager: true, phone: 'lineup-m' })}<div class="in"><div><h1>Digital catalog</h1><p>${D.products.length} products in ${C.length} groups</p></div>
<div class="find"><label for="find">Search by name, article number, viscosity, specification or recommended use</label><div class="fi"><input id="find" type="search" placeholder="5W-40, 229.51 or 910210001" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="hits"><button type="button" class="btn s" id="clear" hidden>Clear</button></div><div id="hits" hidden></div></div></div></div>
<div class="in"><h2 class="vh">Product groups</h2><ul class="grid" id="tiles"></ul></div>
<section class="more"><div class="in"><h2>Product range 2027</h2><p>The printed catalog, ${NPAGES} pages.</p>${book('../')}</div></section>
</section>
<section id="view" hidden tabindex="-1"></section>
</main>
<noscript><p class="in">The digital catalog needs JavaScript. The same products are on the <a href="../catalog.html">TOPRONIX website</a>.</p></noscript>
<script>window.TXV={q:'',run:{}}</script>
${['minisearch', 'data', 'search', 'page-flip', 'book'].map(j => `<script src="../${ver(`assets/js/${j}.js`)}"></script>`).join('\n')}
<script src="${ver('digital-catalog/data.js').slice(16)}"></script>
<script src="${ver('digital-catalog/app.js').slice(16)}"></script>
</body>
</html>
`);
}
