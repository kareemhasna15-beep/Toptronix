# TOPRONIX website

Finished website: the folder `public`. Open `public/index.html` (website) or `public/digital-catalog/index.html` (digital catalog) in a browser, or upload the folder to any web host.

## Change something
1. Fill in your details in `settings/site.js` (contact, company, social links, partner countries, news). Page text is in `settings/text.js`.
2. Run `node tools/build.mjs` (needs Node 20 or newer). It writes all pages again.
3. Run `node test/run-tests.mjs`. It checks all products, article numbers, links and the search.

`node tools/build.mjs --draft` marks everything that is still to be filled in. Run it without `--draft` before you upload.

## Where things are
- `public/digital-catalog/`: the digital catalog as a page of its own (search, 14 groups, 143 products, flipbook). Its text and order: `tools/digital-catalog.mjs`, its look: `public/digital-catalog/catalog.css`.
- `data/topronix-products.json`: all 143 products. The website shows only what is written there.
- `data/not-in-catalog.json`: 48 products from the old website that are not in the printed catalog. They are not shown.
- `tools/datasheets.py`: makes the 107 data sheet PDFs again after a product change (Python with playwright and Pillow, and Chrome).

## Put it online with Vercel
Import this folder as a project. `vercel.json` already says that `public` is the website. No build step is needed.
