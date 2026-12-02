from source_pages import *
from audit_assets import D,np
from PIL import Image,ImageDraw,ImageOps
from io import BytesIO
import hashlib
out=[]
for r in read('device-images.json').values():
    if not r.get('file') or 'www.ifixit.com/Device/' not in r['page']:continue
    row=dict(r)
    try:
        api='https://www.ifixit.com/api/2.0/media/images/'+r['sourceFigure'];row['api']=api
        with urllib.request.urlopen(api,timeout=10) as res:meta=json.load(res)
        row['mediaMeta']={k:v for k,v in meta.items() if k not in ('data','raw')}; info=meta.get('image',meta)
        if info.get('guid',r['sourceFigure'])!=r['sourceFigure']:raise ValueError('GUID mismatch')
        u=info.get('original')
        if not isinstance(u,str) or '/'+r['sourceFigure'] not in u:raise ValueError('no original URL returned')
        with urllib.request.urlopen(u,timeout=12) as res:
            data=res.read(16500000);row.update(url=u,mime=res.headers.get_content_type(),http=res.status)
        with Image.open(BytesIO(data)) as im:im.verify()
        with Image.open(BytesIO(data)) as im:
            row.update(width=im.width,height=im.height,format=im.format,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),magic=data[:12].hex(),credits={str(k):str(v)[:150] for k,v in im.getexif().items() if k in (315,33432)})
            vals=(D@np.array(im.convert('L').resize((32,32),Image.Resampling.LANCZOS),dtype=float)@D.T).flatten();row['phash']=format(sum(int(v>np.median(vals[1:]))<<(63-j) for j,v in enumerate(vals)),'016x')
            f=P/'devices'/(r['sourceFigure']+'-original');f.write_bytes(data);row['file']=str(f.relative_to(P))
    except Exception as e:row['errorOriginal']=str(e)[:200]
    out.append(row)
(P/'originals.json').write_text(json.dumps(out,ensure_ascii=False),'utf8')
for x in out:print(x['page'].split('/')[-1],x['width'],x.get('credits'),str(x.get('mediaMeta',{}))[:190],x.get('errorOriginal',''))

