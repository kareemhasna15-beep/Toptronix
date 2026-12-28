# TOPRONIX website

Online: https://kareemhasna15-beep.github.io/Toptronix/

The website is everything at the top of this repository. The folder `source` holds what it is made from. Every push to `main` puts the site online through GitHub Pages.

## Change something
1. Fill in your details in `source/settings/site.js` (contact, company, social links, partner countries, news). Page text is in `source/settings/text.js`.
2. Run `node source/tools/build.mjs` (needs Node 20 or newer). It writes all pages again.
3. Run `node source/test/run-tests.mjs`. It checks all products, article numbers, links and the search.
4. Commit and push.

`node source/tools/build.mjs --draft` marks everything that is still to be filled in. Run it without `--draft` before you push.

## Where things are
- `digital-catalog/`: the digital catalog as a page of its own. Its order: `source/tools/digital-catalog.mjs`, its look: `assets/site.css` and `digital-catalog/catalog.css`.
- `source/data/topronix-products.json`: all 143 products. The website shows only what is written there.
- `source/data/not-in-catalog.json`: 48 products that are not in the printed catalog. They are not shown.
- `source/pictures/`: the original photos. After a new one run `python source/tools/pictures.py`.
- `oil/`: pages per viscosity, carmaker and specification, made from the product data.
- `source/tools/datasheets.py`: makes the data sheet PDFs again after a product change (Python with playwright and Pillow, and Chrome).

## Own web address
Write it into `siteUrl` in `source/settings/site.js`, build and push. Then add the address under Settings, Pages, Custom domain.

## Google
In Google Search Console add the web address, choose "HTML tag", and write the code into `googleVerification` in `source/settings/site.js`. After the push press Verify and send in `sitemap.xml`.
