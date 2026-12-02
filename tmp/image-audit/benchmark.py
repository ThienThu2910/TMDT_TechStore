from source_pages import *
from io import BytesIO
from PIL import Image,ImageDraw
vs=read('variants.json');out=Image.new('RGB',(1000,500),'white');d=ImageDraw.Draw(out)
for j,(key,v) in enumerate(vs.items()):
    urls=[x['image'] for x in v.get('products',[]) if x.get('image')]
    if not urls:
        _,_,s=get(v['url']);doc=Doc();doc.feed(s);ims=[x for x in doc.images if 's928' in str(x).lower() and 'gallery' in str(x).lower()]
        if ims:
            urls=[s for s in (ims[0]['data-src'],ims[0]['src']) if s and 'gallery' in s]
    if not urls:continue
    u=urls[0]
    if u.startswith('//'):u='https:'+u
    try:
        with urllib.request.urlopen(u,timeout=15) as r:im=Image.open(BytesIO(r.read(8*1024*1024))).convert('RGBA')
        im.thumbnail((190,250));out.paste(im,(200*j,40),im);d.text((200*j+5,10),key,fill='black')
        v['visualReference']=u
    except Exception as e:print(e)
out.save(P/'sku-reference.jpg')
(P/'variants.json').write_text(json.dumps(vs,ensure_ascii=False),'utf8')

