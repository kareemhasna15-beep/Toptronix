# Makes the picture files of the website from the originals in source/pictures.
#   python source/tools/pictures.py            only what is new or changed
#   python source/tools/pictures.py --all      everything
# Every picture comes out as AVIF in several widths (small and fast) and as one WebP for old browsers.
# Packs in assets/packs get two AVIF sizes. source/data/pictures.json keeps the sizes and a tiny preview
# that is shown while the picture loads. Needs Python with Pillow 11.3 or newer.
import base64, hashlib, io, json, pathlib, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[2]; SRC = R/'source/pictures'; OUT = R/'assets/img'; PACKS = R/'assets/packs'; DATA = R/'source/data/pictures.json'
WIDTHS = [320, 480, 720, 1080, 1440, 2000, 2560]; ALL = '--all' in sys.argv

def preview(im):
    t = im.convert('RGB'); t.thumbnail((20, 20)); b = io.BytesIO(); t.save(b, 'WEBP', quality=20, method=6); return base64.b64encode(b.getvalue()).decode()

def photo(f):
    im = Image.open(f).convert('RGB'); w, h = im.size; ws = [x for x in WIDTHS if x < w*.93] + [w]
    for x in ws: im.resize((x, round(h*x/w)), Image.LANCZOS).save(OUT/f'{f.stem}-{x}.avif', quality=52 if x < 1200 else 48, speed=5)
    x = min(w, 1080); im.resize((x, round(h*x/w)), Image.LANCZOS).save(OUT/f'{f.stem}-{x}.webp', quality=74, method=6)
    return f.stem, {'w': w, 'h': h, 's': ws, 'f': x, 'p': preview(im)}

def pack(f):
    im = Image.open(f).convert('RGBA'); w, h = im.size
    im.save(f.with_suffix('.avif'), quality=60, speed=5); x = 300; im.resize((round(w*x/h), x), Image.LANCZOS).save(f.with_name(f.stem+'-s.avif'), quality=58, speed=5)

if __name__ == '__main__':
    old = json.loads(DATA.read_text()) if DATA.exists() and not ALL else {}; new = {}; todo = []
    for f in sorted(SRC.glob('*.*')):
        k = hashlib.md5(f.read_bytes()).hexdigest()[:10]
        if old.get(f.stem, {}).get('k') == k and all((OUT/f'{f.stem}-{x}.avif').exists() for x in old[f.stem]['s']): new[f.stem] = old[f.stem]
        else: todo.append((f, k))
    packs = [f for f in sorted(PACKS.glob('*.webp')) if ALL or not f.with_name(f.stem+'-s.avif').exists()]
    with ProcessPoolExecutor() as ex:
        for (f, k), (n, d) in zip(todo, ex.map(photo, [t[0] for t in todo])): new[n] = {'k': k, **d}
        list(ex.map(pack, packs, chunksize=4))
    keep = {f'{n}-{x}.avif' for n, d in new.items() for x in d['s']} | {f"{n}-{d['f']}.webp" for n, d in new.items()}
    for f in OUT.iterdir():
        if f.name not in keep and not f.name.startswith('skin-'): f.unlink()
    DATA.write_text(json.dumps(dict(sorted(new.items())), separators=(',', ':')))
    print(len(todo), 'pictures and', len(packs), 'packs made,', round(sum(f.stat().st_size for f in OUT.iterdir())/1e6, 1), 'MB in assets/img')
