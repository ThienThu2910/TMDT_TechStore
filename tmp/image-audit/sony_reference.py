from source_pages import *
from io import BytesIO
from PIL import Image
u='https://www.sony.com.vn/electronics/tai-nghe-choang-dau-tai-nghe/wh-1000xm5'
f,c,s=get(u);doc=Doc();doc.feed(s)
ss=[x for p in doc.products if p.get('image') for x in (p['image'] if isinstance(p['image'],list) else [p['image']]) if isinstance(x,str)]
if doc.meta.get('og:image'):ss.append(doc.meta['og:image'])
for x in ss:
    if x.startswith('//'):x='https:'+x
    if not x.startswith('https://'):continue
    try:
        with urllib.request.urlopen(x,timeout=12) as res:i=Image.open(BytesIO(res.read(12*1024*1024))).convert('RGB')
        i.thumbnail((650,520));i.save(P/'sony-ref.jpg');(P/'sony-ref.json').write_text(json.dumps({'url':x,'page':u,'title':doc.title}),'utf8');print(doc.title,x);break
    except Exception as e:print(str(e)[:90])

