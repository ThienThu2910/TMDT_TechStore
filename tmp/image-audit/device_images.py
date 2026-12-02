from source_pages import *
from html import unescape
from PIL import Image,ImageOps,ImageDraw
from io import BytesIO
import hashlib
from audit_assets import D,np
def fetch(it):
    u,dev=it;row={'page':u,'name':dev['title'],'icon':dev.get('image')}
    try:
        if not dev.get('image'):return row
        orig=dev['image'];key=re.search(r'/igi/([A-Za-z0-9]+)',orig)
        if not key:return row
        final,code,src=get(u)
        s=unescape(src.replace('\\/','/'))
        variants=list(dict.fromkeys(re.findall(r'https://guide-images\.cdn\.ifixit\.com/igi/'+key[1]+r'(?:\.[a-zA-Z0-9]+)?',s)))
        row['variants']=variants
        # Only use a URL explicitly present in the device's own main image data.
        for suffix in ('.full','.huge','.large','.standard','.medium'):
            pick=next((x for x in variants if x.endswith(suffix)),None)
            if pick:break
        if not pick:return row
        pos=s.find(key[1]);row['sameIconOccurrences']=s.count(key[1]);row['sourceFigure']=key[1]
        row['url']=pick
        with urllib.request.urlopen(urllib.request.Request(pick,headers={'User-Agent':'TechStore-ImageAudit/1.0'}),timeout=12) as r:
            data=r.read(8*1024*1024+1);row.update(http=r.status,mime=r.headers.get_content_type())
        with Image.open(BytesIO(data)) as im:im.verify()
        with Image.open(BytesIO(data)) as im:
            row.update(width=im.width,height=im.height,format=im.format,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),magic=data[:12].hex())
            vals=(D@np.array(im.convert('L').resize((32,32),Image.Resampling.LANCZOS),dtype=float)@D.T).flatten();row['phash']=format(sum(int(v>np.median(vals[1:]))<<(63-j) for j,v in enumerate(vals)),'016x')
            f=P/'devices'/key[1];f.parent.mkdir(exist_ok=True);f.write_bytes(data)
            row['file']=str(f.relative_to(P))
    except Exception as e:row['error']=str(e)[:150]
    return row
if __name__=='__main__':
    devs=read('devices.json')
    out=read('device-images.json') if (P/'device-images.json').exists() else {}
    # Device names selected individually; exclude series, other releases, families and parts.
    names={'iPhone_16','iPhone_16_Pro','iPhone_16_Pro_Max','Google_Pixel_9','Airpods_Pro_2_(USB-C)','MacBook_Air_13"_2024','Sony_WH-1000XM5','Sony_WF-1000XM5','JBL_Flip_6','Samsung_Galaxy_A55','Samsung_Galaxy_S24_FE','iPad_Air_6_11"','MacBook_Pro_14"_Late_2023_(M3_Pro_and_M3_Max)','Logitech_MX_Master_3S','Bose_QuietComfort_Ultra_Headphones','Apple_Watch_SE_2','iPad_mini_7','AirPods_4','Apple_AirPods_4','Marshall_Emberton_II'}
    with ThreadPoolExecutor(max_workers=5) as ex:
        for row in ex.map(fetch,[(u,r) for u,r in devs.items() if u not in out and r.get('http')==200 and urllib.parse.unquote(urllib.parse.urlsplit(u).path).rstrip('/').split('/')[-1] in names]):out[row['page']]=row
    (P/'device-images.json').write_text(json.dumps(out,ensure_ascii=False),'utf8')
    vals=[r for r in out.values() if r.get('file')];board=Image.new('RGB',(900,max(1,(len(vals)+3)//4)*178),'#eeeeee');draw=ImageDraw.Draw(board)
    for i,r in enumerate(vals):
        x=i%4*225;y=i//4*178
        with Image.open(P/r['file']) as im:
            im.thumbnail((210,146));board.paste(im,(x,y))
        draw.text((x,y+146),str(i)+' '+r['page'].split('/')[-1][:26],fill='black')
    if vals:board.save(P/'device-sheet.jpg')
    print([(i,r['name'][:40],r['width'],r['height'],r.get('variants')) for i,r in enumerate(vals)])

