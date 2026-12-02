from audit_assets import *
f=P/'costco-source.jpg';data=f.read_bytes()
with Image.open(f) as im:im.verify()
with Image.open(f) as im:
    a=read('assets.json');r=next(x for x in a if x['index']==112)
    vals=(D@np.array(im.convert('L').resize((32,32),Image.Resampling.LANCZOS),dtype=float)@D.T).flatten()
    r.update(sha256=hashlib.sha256(data).hexdigest(),magic=data[:12].hex(),bytes=len(data),width=im.width,height=im.height,format=im.format,mime='image/jpeg',http=200,phash=format(sum(int(v>np.median(vals[1:]))<<(63-j) for j,v in enumerate(vals)),'016x'),finalUrl=r['url']);r.pop('error',None)
    r['transport']='HTTP GET qua curl dùng kho chứng chỉ Windows';im.thumbnail((420,280));im.convert('RGB').save(P/'thumbs'/'112.jpg',quality=84);save('assets.json',a)

