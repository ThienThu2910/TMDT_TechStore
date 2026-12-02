from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from urllib.parse import urlsplit,unquote
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from collections import Counter
import json,hashlib,math
from PIL import Image,ImageOps,ImageDraw
import numpy as np
P=Path(__file__).resolve().parent
ROOT=P.parent.parent
def read(n):return json.loads((P/n).read_text(encoding='utf-8-sig'))
def save(n,x):(P/n).write_text(json.dumps(x,ensure_ascii=False),encoding='utf-8')
records={}
for env in ('live','local','seed'):
    for row in read(env+'.json'):
        for img in row['images']:
            u=img[1] if isinstance(img,list) else img
            records.setdefault(u,[]).append([env,row['slug'],row['name']])
for f in sorted((ROOT/'uploads/products').iterdir()):
    if f.suffix.lower() in ('.webp','.jpg','.jpeg','.png'):
        records.setdefault('/uploads/products/'+f.name,[])
(P/'thumbs').mkdir(exist_ok=True)
D=np.cos(np.pi/64*(2*np.arange(32)[None,:]+1)*np.arange(8)[:,None])
def inspect(it):
    i,(u,refs)=it
    obj={'index':i,'url':u,'refs':refs}
    try:
        if u.lstrip('/').startswith('uploads/products/') and '/' not in u.lstrip('/').removeprefix('uploads/products/'):
            f=ROOT/u.lstrip('/')
            if not f.is_file():obj['error']='LOCAL_MISSING';return obj
            data=f.read_bytes()
        elif u.startswith('https://'):
            req=Request(u,headers={'User-Agent':'TechStore-ImageAudit/1.0','Accept':'image/*'})
            with urlopen(req,timeout=12) as r:
                obj.update(http=r.status,mime=r.headers.get_content_type(),finalUrl=r.geturl())
                if not obj['mime'].startswith('image/'):obj['error']='NON_IMAGE_RESPONSE';return obj
                data=r.read(16*1024*1024+1)
        else:obj['error']='UNSUPPORTED_URL';return obj
        if len(data)>16*1024*1024:obj['error']='TOO_LARGE_TO_INSPECT';return obj
        obj.update(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),magic=data[:12].hex())
        with Image.open(BytesIO(data)) as original:
            original.verify()
        with Image.open(BytesIO(data)) as original:
            obj['format']=original.format
            im=ImageOps.exif_transpose(original).convert('RGBA')
            bg=Image.new('RGB',im.size,'white')
            bg.paste(im,mask=im.getchannel('A'))
            obj['width'],obj['height']=bg.size
            if 'mime' not in obj:obj['mime']=Image.MIME.get(original.format)
            vals=(D@np.array(bg.convert('L').resize((32,32),Image.Resampling.LANCZOS),dtype=float)@D.T).flatten()
            obj['phash']=format(sum(int(v>np.median(vals[1:]))<<(63-j) for j,v in enumerate(vals)),'016x')
            bg.thumbnail((420,280))
            bg.save(P/'thumbs'/f'{i:03d}.jpg',quality=84)
    except HTTPError as e:obj.update(http=e.code,error='HTTP_'+str(e.code))
    except Exception as e:obj['error']=type(e).__name__+': '+str(e)[:190]
    return obj
if __name__=='__main__':
    with ThreadPoolExecutor(max_workers=8) as ex:items=list(ex.map(inspect,enumerate(records.items(),1)))
    save('assets.json',items)
    usable=[a for a in items if a.get('width')]
    seen=set();unique=[]
    for a in usable:
        if a['sha256'] in seen:continue
        seen.add(a['sha256']);unique.append(a)
    for start in range(0,len(unique),20):
        batch=unique[start:start+20];out=Image.new('RGB',(1000,math.ceil(len(batch)/4)*138),'#dedede');draw=ImageDraw.Draw(out)
        for j,a in enumerate(batch):
            x=j%4*250;y=j//4*138
            with Image.open(P/'thumbs'/f"{a['index']:03d}.jpg") as im:
                im.thumbnail((246,113));out.paste(im,(x+(250-im.width)//2,y))
            draw.text((x+8,y+114),str(a['index'])+'  '+str(a['width'])+'x'+str(a['height']),fill='black')
        out.save(P/f'sheet-{start//20+1}.jpg',quality=89)
    print(len(items),len(usable),len(unique),Counter(a.get('error','OK').split(':')[0] for a in items))

