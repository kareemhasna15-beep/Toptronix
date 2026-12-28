# Puts the TOPRONIX security hologram on the label of the pack pictures in assets/packs.
#   python source/tools/hologram.py new-pack.webp ...     only for new pictures without a hologram, once per picture
# After that run source/tools/pictures.py --all. The position belongs to the shape of the pack.
import json, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = pathlib.Path(__file__).resolve().parents[2]; PACKS = R/'assets/packs'
# shape: left, top (as a share of the picture), side in pixels
POS = {'r5': (.566, .597, 64), 'r1': (.695, .492, 54), 'p200': (.688, .451, 46), 'p20': (.668, .436, 72), 'b5': (.628, .565, 76), 'b1': (.70, .655, 48),
       'c5': (.62, .568, 74), 'c15': (.655, .60, 54), 'a300': (.5, .428, 48), 's100': (.5, .495, 50), 's500': (.5, .445, 56), 'q500': (.655, .58, 56)}

def foil(n=720):
    y, x = np.mgrid[0:n, 0:n]/n
    h = .55+.20*np.sin(5.2*x+3.1*y)+.16*np.sin(9*(x-y)+1.3)+.10*np.sin(14*y-6*x)          # colour play of the foil
    s = .42+.18*np.sin(7*(x+y)); v = .86+.12*np.sin(11*(x*.7+y)+.8)
    i = (h % 1)*6; f = i-np.floor(i); p, q, t = v*(1-s), v*(1-s*f), v*(1-s*(1-f)); k = np.floor(i).astype(int) % 6
    rgb = np.stack([np.choose(k, [v, q, p, p, t, v]), np.choose(k, [t, v, v, q, p, p]), np.choose(k, [p, p, t, v, v, q])], -1)
    rgb = rgb*.62+np.array([.78, .86, .95])*.38
    im = Image.fromarray((np.clip(rgb, 0, 1)*255).astype('uint8')).convert('RGBA')
    T = Image.open(pathlib.Path(__file__).with_name('hologram-mark.png')).getchannel('A')
    big = Image.new('L', (n*2, n*2)); w = n//4; m = T.resize((w, round(T.height*w/T.width)), Image.LANCZOS)
    for r in range(9):
        for c in range(7): big.paste(m, (round(c*w*1.45+(r % 2)*w*.72), round(r*m.height*1.42)))
    big = big.rotate(-14, Image.BICUBIC).crop((n//2, n//2, n//2+n, n//2+n))
    d = Image.new('RGBA', (n, n), (38, 66, 104, 0)); d.putalpha(big.point(lambda a: int(a*.72))); l = Image.new('RGBA', (n, n), (255, 255, 255, 0)); l.putalpha(big.point(lambda a: int(a*.85)))
    im.alpha_composite(l.transform((n, n), Image.AFFINE, (1, 0, 4, 0, 1, 4))); im.alpha_composite(d)
    g = Image.new('L', (n, n)); ImageDraw.Draw(g).polygon([(n*.02, n), (n*.42, 0), (n*.62, 0), (n*.22, n)], fill=120); g = g.filter(ImageFilter.GaussianBlur(n/16)); w_ = Image.new('RGBA', (n, n), (255, 255, 255, 0)); w_.putalpha(g); im.alpha_composite(w_)
    e = ImageDraw.Draw(im); e.rounded_rectangle((3, 3, n-4, n-4), n//16, outline=(236, 241, 246, 255), width=n//26)
    a = Image.new('L', (n, n)); ImageDraw.Draw(a).rounded_rectangle((0, 0, n-1, n-1), n//15, fill=255); im.putalpha(a); return im

def stamp(im, shape, F):
    x, y, s = POS[shape]; x = round(im.width*x-(s/2 if x == .5 else 0)); y = round(im.height*y); im.alpha_composite(F.resize((s, s), Image.LANCZOS), (x, y)); return im

if __name__ == '__main__':
    F = foil(); F.save('/tmp/foil.png') if '--art' in sys.argv else None
    D = json.loads((R/'source/data/topronix-products.json').read_text(encoding='utf-8')); shape = {i['file'].split('/')[-1]: i['shape'] for p in D['products'] for i in p['images']}
    for n in [a for a in sys.argv[1:] if a.endswith('.webp')]:
        n = pathlib.Path(n).name; stamp(Image.open(PACKS/n).convert('RGBA'), shape[n], F).save(PACKS/n, 'WEBP', quality=88, method=6)
