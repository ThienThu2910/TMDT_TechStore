from source_pages import *
from urllib.request import Request,urlopen
from html import unescape
from io import BytesIO
from PIL import Image
import hashlib,uuid
from audit_assets import D,np,ROOT
N=P/'candidates';N.mkdir(exist_ok=True)
items=[]
for k,nums in {'ultra':[5],'fe':[1,2,3,6,7],'ssd':[1,2],'s9':[3,4,5],'a9':[1,2]}.items():
    r=read('samsung.json')[k]
    htmltext=get(r['url'])[2]
    for j in nums:
        fig=r['figures'][j]
        pos=htmltext.find(fig['src']); preceding=htmltext[max(0,pos-1600):pos];imgtag=htmltext[htmltext.rfind('<img',0,pos):htmltext.find('>',pos)+1]
        href=re.search(r'<a\b[^>]*?href=["\']([^"\']+)["\'][^>]*>\s*(?:<[^>]+>\s*)?$',preceding[:preceding.rfind('<img')],re.I)
        variants=[(int(width),unescape(u)) for u,width in re.findall(r'(https?[^\s,"\']+)\s+(\d+)w',imgtag)]
        u=fig['src']
        if variants:u=max(variants)[1]
        if href and re.search(r'\.(jpg|jpeg|png)$',href[1],re.I):u=unescape(href[1])
        if urllib.parse.urlsplit(u).hostname!='img.kr.news.samsung.com':continue
        with urlopen(Request(urllib.parse.quote(u,safe=':/%?=&'),headers={'User-Agent':'TechStore-ImageAudit/1.0'}),timeout=15) as resp:
            data=resp.read(15*1024*1024);status=resp.status;mime=resp.headers.get_content_type()
        with Image.open(BytesIO(data)) as im:im.verify()
        with Image.open(BytesIO(data)) as im:
            size=im.size;fmt=im.format;gray=im.convert('L').resize((32,32),Image.Resampling.LANCZOS)
            vals=(D@np.array(gray,dtype=float)@D.T).flatten();ph=format(sum(int(v>np.median(vals[1:]))<<(63-z) for z,v in enumerate(vals)),'016x')
        ext={'JPEG':'jpg','PNG':'png'}[fmt];f=N/(k+str(j)+'.'+ext);f.write_bytes(data)
        items.append(dict(key=f.stem,path=str(f.relative_to(ROOT)).replace(chr(92),'/'),url=u,page=r['url'],caption=fig['alt'],width=size[0],height=size[1],mime=mime,format=fmt,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),phash=ph,magic=data[:12].hex(),http=status))
(P/'samsung-assets.json').write_text(json.dumps(items,ensure_ascii=False),'utf8')
print([(r['key'],r['width'],r['height'],r['bytes']) for r in items])

