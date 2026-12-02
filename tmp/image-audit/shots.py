from source_pages import *
from io import BytesIO
from PIL import Image,ImageDraw
from audit_assets import D,np
import hashlib
src=read('guides.json');rows=[]
for g in src:
    with urllib.request.urlopen('https://www.ifixit.com/api/2.0/guides/'+str(g['id']),timeout=15) as resp:doc=json.load(resp)
    for no,st in enumerate(doc['steps'][:2],1):
        media=st.get('media',{});vals=media.get('data',[])
        if not isinstance(vals,list):continue
        for j,v in enumerate(vals[:2],1):
            u=v.get('original')
            if not u:continue
            try:
                with urllib.request.urlopen(u,timeout=12) as resp:data=resp.read(20*1024*1024);mime=resp.headers.get_content_type()
                with Image.open(BytesIO(data)) as im:im.verify()
                with Image.open(BytesIO(data)) as im:
                    f=P/'devices'/f"{g['id']}-{no}-{j}";f.write_bytes(data)
                    row={**g,'step':no,'position':j,'url':u,'file':str(f.relative_to(P)),'width':im.width,'height':im.height,'bytes':len(data),'format':im.format,'mime':mime,'magic':data[:12].hex(),'sha256':hashlib.sha256(data).hexdigest(),'figure':v.get('guid'),'directlyInGuide':True,'imageOnDevice':False}
                    vals2=(D@np.array(im.convert('L').resize((32,32),Image.Resampling.LANCZOS),dtype=float)@D.T).flatten();row['phash']=format(sum(int(v>np.median(vals2[1:]))<<(63-j) for j,v in enumerate(vals2)),'016x')
                    rows.append(row)
            except Exception as e:print(e)
board=Image.new('RGB',(1000,((len(rows)+3)//4)*175),'white');d=ImageDraw.Draw(board)
for i,r in enumerate(rows):
    with Image.open(P/r['file']) as im:
        im.thumbnail((240,145));board.paste(im,(250*(i%4),175*(i//4)))
    d.text((250*(i%4),175*(i//4)+145),str(i)+' '+str(r['id'])+' step '+str(r['step']),fill='black')
board.save(P/'guide-steps.jpg');(P/'shots.json').write_text(json.dumps(rows,ensure_ascii=False),'utf8')

