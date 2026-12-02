from source_pages import *
from PIL import Image,ImageDraw,ImageOps
from io import BytesIO
import hashlib
from audit_assets import D,np
entries=[(172358,'Sony_WH-1000XM5'),(158210,'JBL_Flip_6'),(179145,'JBL_Flip_6'),(159779,'Logitech_MX_Master_3S'),(178619,'iPhone_16_Pro_Max'),(177281,'iPhone_16'),(179754,'iPhone_16_Pro')]
rows=[]
for gid,dev in entries:
    try:
        du='https://www.ifixit.com/Device/'+dev;_,_,site=get(du)
        with urllib.request.urlopen('https://www.ifixit.com/api/2.0/guides/'+str(gid),timeout=12) as res:guide=json.load(res)
        row={'id':gid,'page':guide.get('url'),'title':guide['title'],'device':du,'category':guide.get('category'),'author':guide.get('author',{}).get('text') or guide.get('author',{}).get('username'),'guideLinked':str(gid) in site,'type':guide.get('type')}
        g=guide.get('image') or {};u=g.get('original')
        if not u:continue
        row.update(url=u,imageOnDevice=g['guid'] in site,figure=g['guid'])
        with urllib.request.urlopen(u,timeout=12) as res:data=res.read(16*1024*1024);row.update(http=res.status,mime=res.headers.get_content_type())
        with Image.open(BytesIO(data)) as im:im.verify()
        with Image.open(BytesIO(data)) as im:
            row.update(width=im.width,height=im.height,format=im.format,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),magic=data[:12].hex())
            vals=(D@np.array(im.convert('L').resize((32,32),Image.Resampling.LANCZOS),dtype=float)@D.T).flatten();row['phash']=format(sum(int(v>np.median(vals[1:]))<<(63-j) for j,v in enumerate(vals)),'016x')
            f=P/'devices'/str(gid);f.write_bytes(data);row['file']=str(f.relative_to(P));im.thumbnail((550,370));im.convert('RGB').save(P/f'guide-{gid}.jpg')
        rows.append(row)
    except Exception as e:print(e)
(P/'guides.json').write_text(json.dumps(rows,ensure_ascii=False),'utf8')
print([(r['id'],r['author'],r['category'],r['guideLinked'],r['imageOnDevice'],r['width'],r['height']) for r in rows])

