# Makes the product data sheets (PDF) from data/topronix-products.json. Needs Python with playwright and Pillow, and Chrome.
import json,asyncio,html,base64,io,os,tempfile,pathlib
from PIL import Image
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=json.load(open(R+'/data/topronix-products.json',encoding='utf-8')); S={c['slug']:c['title'] for c in D['sections']}; e=lambda s:html.escape(str(s or ''))
F=pathlib.Path(R).parent.joinpath('assets').as_uri()+'/'; TMP=os.path.join(tempfile.gettempdir(),'topronix-sheet.html')
def pack(f):
    a=Image.open(R+'/../assets/'+f).convert('RGBA'); a.thumbnail((560,620)); b=Image.new('RGB',a.size,(228,230,232)); b.paste(a,mask=a.getchannel('A')); o=io.BytesIO(); b.save(o,'JPEG',quality=88); return 'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
sent=json.load(open(R+'/data/sentences.json'))
CSS=f'''@font-face{{font-family:B;font-weight:400;src:url({F}fonts/barlow-latin-400-normal.woff2)}}@font-face{{font-family:B;font-weight:600;src:url({F}fonts/barlow-latin-600-normal.woff2)}}@font-face{{font-family:C;font-weight:300;src:url({F}fonts/barlow-condensed-latin-300-italic.woff2)}}@font-face{{font-family:C;font-weight:600;src:url({F}fonts/barlow-condensed-latin-600-italic.woff2)}}@font-face{{font-family:C;font-weight:700;src:url({F}fonts/barlow-condensed-latin-700-italic.woff2)}}@font-face{{font-family:Y;src:url({F}fonts/barlow-symbols-400-normal.woff2);unicode-range:U+2248,U+2264,U+2265,U+212E}}
@page{{size:A4;margin:12mm 0 15mm}}@page:first{{margin-top:0}}*{{box-sizing:border-box}}body{{margin:0;font:9.6pt/1.42 B,Y;color:#17191C}}
.h{{background:#E4E6E8;padding:0 16mm;height:88mm;position:relative;border-bottom:.8mm solid #17191C}}.lg{{position:absolute;right:16mm;top:0;width:58mm;background:#0B0A0B;padding:8mm 6mm 5mm;border-bottom:.7mm solid #C39A35;border-radius:0 0 2mm 2mm}}.lg img{{width:100%;display:block}}
.t{{position:absolute;left:16mm;top:24mm;width:104mm}}.k{{font:300 15pt/1.1 C;text-transform:uppercase}}h1{{font:700 34pt/1 C;margin:2mm 0 4mm;text-transform:uppercase}}.p{{position:absolute;right:16mm;bottom:4mm;height:54mm;width:66mm;display:flex;justify-content:center;align-items:flex-end}}.p img{{max-height:54mm;max-width:66mm}}
.f{{display:flex;gap:2.5mm;position:absolute;left:16mm;bottom:6mm}}.f div{{background:#17191C;color:#fff;padding:1.8mm 4mm;font-size:8pt;border-bottom:.6mm solid #C39A35}}.f b{{display:block;font:600 13pt/1.1 C}}
main{{padding:6mm 16mm 0}}h2{{font:600 14pt/1.1 C;margin:5mm 0 2mm;break-after:avoid}}h2:first-child{{margin-top:0}}.cols{{columns:3;column-gap:6mm;font-size:8.8pt;margin:0;padding:0;list-style:none}}.cols li{{break-inside:avoid;margin-bottom:.6mm;padding-left:3mm;text-indent:-3mm;overflow-wrap:anywhere}}.cols li:before{{content:"";display:inline-block;width:1.8mm;height:.5mm;background:#C39A35;margin-right:1.2mm;vertical-align:middle}}
table{{width:100%;border-collapse:collapse;font-size:9pt}}th{{text-align:left;font:600 11pt/1.2 C;background:#CDD0D4;padding:1.2mm 2.5mm}}td{{padding:1.05mm 2.5mm;border-bottom:.2mm solid #B3B7BD}}tr{{break-inside:avoid}}.n{{font-size:8pt;color:#454A51;margin:3mm 0 0}}'''
FOOT='<div style="font:7.5pt Arial;color:#454A51;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>TOPRONIX XTRON data sheet</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome'); c=await b.new_page(); tot=0; pages={}
        for x in D['products']:
            if not x['properties']: continue
            t=(x['type'] or '').replace('Semi Synthetic','Semi-synthetic').replace('Fully Synthetic','Fully synthetic')
            li=lambda a:'<ul class="cols">'+''.join(f'<li>{e(v)}</li>' for v in a)+'</ul>'
            facts=''.join(f'<div>{a}<b>{e(v)}</b></div>' for a,v in (('Viscosity',x['viscosity']),('Composition',t),('Fuel type',x['fuel'])) if v)
            h=f'''<!doctype html><html lang="en"><meta charset=utf-8><title>TOPRONIX XTRON {e(x['name'])} data sheet</title><style>{CSS}</style><div class=h><div class=lg><img src="{F}brand/topronix-lockup.svg"></div><div class=t><div class=k>{e(S[x['section']])}</div><h1>{e(x['name'])}</h1>{''.join(f'<div>{e(v)}</div>' for v in (x['description'] or [sent[x['slug']]])) if sum(map(len,x['description']))<330 else ''}</div><div class=p><img src="{pack(x['images'][0]['file'])}"></div><div class=f>{facts}</div></div><main>'''
            if sum(map(len,x['description']))>=330: h+=''.join(f'<p>{e(v)}</p>' for v in x['description'])
            if x['benefits']: h+='<h2>Benefits</h2>'+li(x['benefits']).replace('cols','cols" style="columns:1')
            h+='<h2>Properties</h2><table><tr><th>Property<th>Value<th>Test method</tr>'+''.join(f"<tr><td>{e(q['property'])}<td>{e(q['value'])}<td>{e(q.get('test'))}</tr>" for q in x['properties'])+'</table>'
            if x['specifications']: h+=f"<h2>Specifications</h2>{'<p>'+e(x['specification_lead_in'])+'</p>' if x['specification_lead_in'] else ''}"+li(x['specifications'])
            if x['recommended_use']: h+='<h2>Recommended use</h2>'+li(x['recommended_use'])
            h+='<h2>Available packaging</h2><ul class="cols">'+''.join(f"<li>{e(k['art_no'])}: {e(k['pack'])}</li>" for k in x['packs'])+'</ul>'
            h+="<p class=n>Typical values, not a sales specification. Check the specification in your owner's manual before use.</p></main></html>"
            open(TMP,'w',encoding='utf-8').write(h); await c.goto(pathlib.Path(TMP).as_uri()); o=f"{R}/../docs/topronix-{x['slug']}-data-sheet.pdf"
            await c.pdf(path=o,prefer_css_page_size=True,print_background=True,display_header_footer=True,header_template='<span></span>',footer_template=FOOT); tot+=os.path.getsize(o)
        print('sheets',len([1 for x in D['products'] if x['properties']]),round(tot/1e6,1),'MB'); await b.close()
asyncio.run(main())
