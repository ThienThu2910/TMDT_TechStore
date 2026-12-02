from source_pages import *
from PIL import Image,ImageDraw,ImageOps
from io import BytesIO
from urllib.parse import urljoin
keys=('ultra5','ssd2')
rows=read('variants.json');board=Image.new('RGB',(620,290),'white');dr=ImageDraw.Draw(board)
class Scan(HTMLParser):
    def __init__(self):super().__init__();self.candidates=[]
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if t!='img':return
        for k,v in attrs:
            if not v:continue
            if k in ('src','data-src','data-desktop-src','data-mobile-src','data-lazy-src') and 'samsung.com/is/image/samsung/' in v and 'gallery' in v and not '{' in v:self.candidates.append((v,a.get('alt',''),k))
for i,k in enumerate(keys):
    s=rows[k];_,_,body=get(s['url']);p=Scan();p.feed(body);pattern='s928' if k=='ultra5' else 'v9e2t0'
    hits=[x for x in p.candidates if pattern in x[0].lower() and (k!='ultra5' or 'gray' in x[0].lower() or 's928bzt' in x[0].lower())]
    for v,alt,attr in list(dict.fromkeys(hits))[:5]:
        u=urljoin(s['url'],v)
        try:
            with urllib.request.urlopen(u,timeout=10) as res:im=Image.open(BytesIO(res.read(7*1024*1024))).convert('RGB')
            im.thumbnail((300,245));board.paste(im,(310*i,25));dr.text((310*i+5,5),k,fill='black');s['visualReference']=u;print(k,alt[:60]);break
        except Exception as e:print(k,str(e)[:50])
board.save(P/'ref-extra.jpg');(P/'variants.json').write_text(json.dumps(rows,ensure_ascii=False),'utf8')

