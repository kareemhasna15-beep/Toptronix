# TOPRONIX website: rules for Claude Code

Static website for the lubricant brand TOPRONIX XTRON. Plain HTML, CSS and JavaScript, built with Node 20, no framework, no packages to install.

## Commands
- `node source/tools/build.mjs` writes every page into the top folder. Never edit the HTML files by hand, they are overwritten. GitHub Pages shows the top folder of `main`, so every push is live.
- `node source/tools/build.mjs --draft` marks what is still to be filled in. Always build without `--draft` at the end.
- `node source/test/run-tests.mjs` must pass before you say you are done.
- `node source/tools/serve.mjs` opens a preview at http://localhost:8090. Look at every page you changed at 1440 px and 390 px before you say it looks right.

## Where things are
| What | File |
|---|---|
| Contact, company, partners, news | `source/settings/site.js` (the owner fills this in) |
| All page text | `source/settings/text.js` |
| Page layouts | `source/tools/build.mjs` |
| Look | `assets/site.css` |
| Digital catalog, a page of its own | `source/tools/digital-catalog.mjs`, `digital-catalog/app.js` and `catalog.css` |
| Products | `source/data/topronix-products.json` |

## Facts
- Product data comes only from `source/data/topronix-products.json`. Never invent, round or complete a specification, article number, pack size or lab value.
- No claim without proof: ISO 9001 and 14001, the ISO 17025 laboratory and the hologram stay hidden until the switches in `source/settings/site.js` are on.
- Page 4 of the online catalog (`flipbook/004.webp` and `docs/topronix-catalog.pdf`) leaves these claims out as well. Keep it that way until the maker confirms them.
- Say "specifications" and "recommended use", never "approved by".
- Never write the manufacturer's own brand or product line names, and never "Toptronix". The brand is spelled TOPRONIX. The test checks this (further names: `source/test/private-names.txt`, not in git).
- `properties_on_hold` in the data marks lab values that are wrong in the source (5W-30 SP has the values of a coolant). Do not show them. When the maker sends the right ones, fill `properties` and run `python source/tools/datasheets.py`.
- If something is missing, leave it out or ask the owner. No placeholder text on the live site.

## Design
The owner wants it bold and full of pictures. He rejected a plain white "data sheet" version, so do not strip the pictures out again.

**Website** (`assets/site.css`): black header with the red and gold stripe, light grey pages, dark bands in between.
- First screen: the grey packs in front of the pressed grid, with the black label plate on the left.
- Wide dark photos with the text on their quiet side (`wide()` in `source/tools/build.mjs`), photos in the shape of the label window (`win()`), slanted photo tiles for the 14 product groups.
- Headings: Barlow Condensed bold italic, capitals, one weight and one colour. Product names italic.
- Colours: light `#E4E6E8`, graphite `#1D1F22`, black `#0B0A0B`, label gold `#C9A04A` for thin edges, `#F0D48C` for the current menu item. Red only for hover and warnings.

**Digital catalog** (`digital-catalog/`): the same style in dark (`catalog.css`), with car, truck and machine photos. It is a page of its own and opens from the white button in the menu.

### Do not bring these back
- Headings with one word in another weight or colour, gradient lines under headings
- Rows of round icons, number counters, badges, testimonials
- Buttons with a cut-off corner, big drop shadows, cards inside cards
- A photo beside a carmaker's name that has nothing to do with that maker
- Packs in any colour but grey, gold oil splashes in the background

### New pictures
Photorealistic, dark or evening light, no logos, no text, no licence plates, empty space on the left for the text. Save as WebP: `name-1400.webp` and `name-2400.webp`, plus `name-m-900.webp` for phones.

## Search engines
- `siteUrl` in `source/settings/site.js` holds the web address. Change it when the site gets its own domain. From it the build writes `sitemap.xml` with pictures, the canonical addresses and the preview picture for shared links.
- Keep page titles short and different on every page. Google builds the links under the search result from the menu, the footer and the titles.
- `motor-oil-made-in-germany.html` and `german-oil.html` are for people who search for the product, not the brand.

## Writing
Say what a thing is or does, with a name or a number in it. If a sentence would also fit another company, delete it.
- No slogans, no praise of ourselves, no "stands for", "without compromise", "from the first drop to the last", "whatever your needs".
- No pairs like "You get X. You know Y." and no rhetorical questions.
- Buttons say what happens: "Find oil", "Download PDF".
