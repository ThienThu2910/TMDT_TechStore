from pathlib import Path
from collections import Counter,defaultdict
from urllib.parse import urlsplit,unquote
import json,re,csv,base64,hashlib,itertools,html,unicodedata
from io import BytesIO
from PIL import Image
P=Path(__file__).resolve().parent;ROOT=P.parent.parent;R=ROOT/'reports';R.mkdir(exist_ok=True)
def read(n):return json.loads((P/n).read_text('utf-8-sig'))
def data(path):return 'data:image/jpeg;base64,'+base64.b64encode(path.read_bytes()).decode()
def indexed(folder):return {o['name']:o['hits'] for file in (P/folder).glob('*.json') if (o:=json.loads(file.read_text('utf-8-sig')))}
date='2026-12-01';assets=read('assets.json');A={r['url']:r for r in assets};allrows={e:read(e+'.json') for e in ['live','local','seed']};candidates=read('staged.json')
names={m['name'] for rows in allrows.values() for m in rows}
staged={name:q for q in candidates for name in [q['name'],*q.get('aliases',[])]}
search=indexed('search');retail=indexed('retail');ix=read('source-index.json');pages=read('pages.json');retpages=read('retail-pages.json');oldseed={r['images'][0]:r.get('sourceUrl') for r in allrows['seed'] if r['images']}
def research(name):
    fam={'ASUS ROG Zephyrus G14':'ASUS ROG Zephyrus G14 Ryzen 9 RTX 4070','Sony WH-1000XM5':'Sony WH-1000XM5 chống ồn','Dell UltraSharp 27 4K':'Dell UltraSharp 27 4K U2723QE'}.get(name,name)
    h=search.get(name,search.get(fam,[]));ret=retail.get(name,[])
    src=[pages[u] for u in ix.get(fam,[]) if u in pages]
    src+= [retpages[z['url']] for z in ret if z['url'] in retpages]
    return {'manufacturerDiscovery':h,'retailerDiscovery':ret,'opened':[r['url'] for r in src],'sharedResearchForMoreSpecificName':fam if fam!=name else None}
researches={n:research(n) for n in sorted(names)}
notes={}
for ln in (P/'observations.txt').read_text('utf8').splitlines():
    ids,obs=ln.split(' ',1)
    for group in ids.split(','):
        ends=list(map(int,group.split('-')));notes.update({n:obs for n in range(ends[0],ends[-1]+1)})
sha=defaultdict(list);cross=defaultdict(set)
for a in assets:
    if a.get('sha256'):
        sha[a['sha256']].append(a['index'])
        cross[a['sha256']].update(i[2] for i in a['refs'])
def keyname(n):return {'Sony WH-1000XM5 chống ồn':'Sony WH-1000XM5'}.get(n,n)
near=defaultdict(list);pairs=[]
for a,b in itertools.combinations([a for a in assets if a.get('phash') and a['refs']],2):
    if a['sha256']==b['sha256']:continue
    na={keyname(r[2]) for r in a['refs']};nb={keyname(r[2]) for r in b['refs']}
    if len(na|nb)<2:continue
    distance=(int(a['phash'],16)^int(b['phash'],16)).bit_count()
    if distance<=5:
        pairs.append([a['index'],b['index'],distance]);near[a['index']].append(b['index']);near[b['index']].append(a['index'])
ad={42,46,61,65,66,74,90,92,94,98,101,102,105,107,109,110,111,123}
partial={3,15,93}
def assessment(a,name):
    i=a['index'];idx=next((n for n in sha.get(a.get('sha256'),[]) if n in notes),i);note=notes.get(idx)
    if a.get('error'):
        if a.get('http') in (404,410) or a['error']=='LOCAL_MISSING':return 'BROKEN_IMAGE',['BROKEN_IMAGE'],'Đường dẫn trả lỗi hoặc tệp local thiếu.'
        return 'UNVERIFIED',['UNVERIFIED'],'Chưa xem được ảnh. '+a['error']
    bad=idx in {2,4,5,17,19,82,131,137} or (idx in {6,7} and 'Samsung' in name) or (idx in {13,14} and 'AirPods' in name)
    wrongvar=idx==34
    if idx==6 and 'Samsung' in name:bad=True
    if idx==17 and name.startswith('MacBook'):bad=False
    low=idx in ad|partial or max(a['width'],a['height'])<600
    repeated=len({keyname(s) for s in cross[a['sha256']]})>1 or bool(near[i])
    flags=[k for k,v in [('WRONG_PRODUCT',bad),('WRONG_VARIANT',wrongvar),('LOW_QUALITY',low),('DUPLICATE_SUSPECTED',repeated)] if v]
    if not flags:flags=['UNVERIFIED']
    if not note:note='Tệp đã giải mã; chưa có bằng chứng nhận dạng model.'
    return flags[0],flags,note
techkeys=['index','url','http','finalUrl','mime','format','magic','width','height','bytes','sha256','phash','error']
assetCatalog=[{**{k:a[k] for k in techkeys if k in a},'referenceCount':len(a['refs']),'canonicalLocalPath':a['url'].lstrip('/') if not a['url'].startswith('https://') else None} for a in assets]
rows=[];records=[];aliases={};modelnotes={'LG UltraGear 27 inch 2K 165Hz':'Thiếu mã 27… của LG. Nhiều mẫu cùng kích thước, độ phân giải và tần số.','Samsung Odyssey G5 32 inch 2K 165Hz':'Thiếu mã LS32…/mã vùng và thông tin cong/phẳng.','Corsair Vengeance DDR5 32GB 6000MHz':'Cần part number đầy đủ để xác định RGB, màu, timing, số thanh và phiên bản.','Anker MagGo 3-in-1 Qi2 Charging Station':'Nhiều mã Anker và kiểu gập/đế phẳng cùng tên; cần mã A…','Dell UltraSharp 27 4K':'Tên seed/local rút gọn; chưa thể đồng nhất với U2723QE.','ASUS ROG Zephyrus G14':'Tên thiếu năm và mã GA…; không mặc định cấu hình RTX 4070.','Apple AirPods 4 chống ồn chủ động':'Tên xác định ANC. Thư viện chỉ ghi AirPods 4 chung chưa đủ đưa ảnh vào demo.','Logitech MX Master 3S':'Cần đối chiếu biến thể Bolt/Bluetooth, tránh MX Master 3; metadata ảnh tham khảo iFixit ghi mxmaster3.jpg.','Huawei MatePad 11.5 S PaperMatte 256GB':'Phân biệt bản 11.5, 11.5 S và đời mới khi mở trang thông số.','Keychron K8 Pro RGB Hot-swap':'Phân biệt vỏ, layout ANSI/ISO, switch và bản RGB có hot-swap.'}
colors=lambda r:next((v for k,v in r.get('specs',[]) if k.casefold() in ['color','màu','màu sắc','màu máy']),None)
def choose_ref(r,n,z):
    if z:return z.get('skuPage',z.get('page'))
    s=researches[n]
    candidates2=[(u,{**pages,**retpages}.get(u,{})) for u in s['opened']]
    cand=[(u,t) for u,t in candidates2 if t.get('http')==200 and t.get('title') and len(urlsplit(u).path)>1]
    # Only a research reference. The URL is never used as the product's image.
    tokens=set(re.findall(r'[a-z0-9]+',n.lower()))
    def score(t):
        label=(t.get('title') or '').lower()
        return sum((3 if any(c.isdigit() for c in word) else 1) for word in tokens if word in label)
    return max(cand,key=lambda x:score(x[1]))[0] if cand else None
for env,data_rows in allrows.items():
    for r in data_rows:
        n=r['name'];slug=r['slug'];cid=r.get('id');cat=r.get('categoryName') or r['category'];z=staged.get(n);specific=modelnotes.get(n,'');sp=r.get('specs',[]);color=colors(r)
        key=f'{env}/{cid if cid is not None else slug}'; source=choose_ref(r,n,z)
        rowimgs=r.get('imageRows',r['images']);record={'key':key,'env':env,'id':cid,'slug':slug,'name':n,'category':cat,'brand':r['brand'],'model':n,'specs':sp,'variant':'; '.join(dict.fromkeys(k+': '+v for k,v in sp)),'color':color,'productStatus':r.get('status','active' if env=='live' else 'seed'),'candidate':z['key'] if z else None,'scopeNote':specific,'referencePage':source,'imageCount':len(rowimgs)}
        records.append(record)
        for pos,im in enumerate(rowimgs or [None]):
            if isinstance(im,list):im_id,url,alt,order=im
            else:im_id,url,alt,order=None,im,None,pos
            a=A.get(url,{})
            if a:status,flags,note=assessment(a,n)
            else:status,flags,note='MISSING',['MISSING'],'Không có ánh xạ ảnh.'
            srcitem=pages.get(source,{}) or retpages.get(source,{})
            reviewsrc=oldseed.get(url) if url else None
            origin='Nguồn chuỗi ảnh cũ chưa chứng minh quyền tái sử dụng.'
            if reviewsrc:origin='Seed ghi trang nguồn cho URL này; quyền đối với tệp cũ chưa xác nhận.'
            elif url and 'images.unsplash.com' in url:origin='Ảnh stock Unsplash; URL CDN chưa chứng minh model. Chưa truy được tác giả từ ánh xạ.'
            if z:action='Đề xuất ảnh đã xác minh; chờ duyệt trước khi đổi.'
            else:action='Đề xuất dùng placeholder có sẵn nếu duyệt; cần xác minh thủ công.'
            row={**record,'position':pos+1,'imageId':im_id,'sortOrder':order,'originalAltText':alt,'oldImage':url,'asset':a.get('index'),'status':status,'flags':flags,'oldSourcePage':reviewsrc,'oldRights':origin,'visual':note,'reason':action,'candidatePage':z['page'] if z else None,'newImage':z['localPath'] if z else None,'originalImageUrl':z['url'] if z else None,'identityEvidence':z['identity'] if z else specific or ('Trang đối chiếu đã mở: '+srcitem.get('title','')+'; chưa đủ cả ba lớp và quyền sử dụng của ảnh.' if srcitem.get('title') else 'Chưa xác nhận SKU và bức ảnh đủ điều kiện.'),'date':date}
            rows.append(row)
def metric(rr):
    return {'productRecords':len({r['key'] for r in rr}),'imageMappings':sum(r['oldImage'] is not None for r in rr),'primaryStatus':dict(Counter(r['status'] for r in rr)),'allFlags':dict(Counter(f for r in rr for f in r['flags'])),'productsWithCandidate':len({r['key'] for r in rr if r['candidate']}),'productsWithoutCandidate':len({r['key'] for r in rr if not r['candidate']})}
stats={e:metric([r for r in rows if r['env']==e]) for e in allrows};stats['all']=metric(rows)
allpages={**pages,**retpages}
usedpaths={x['url'].lstrip('/') for x in assets if x['refs'] and not x['url'].startswith('https://')}
unassigned=[f.name for f in (ROOT/'uploads/products').iterdir() if f.suffix.lower() in ('.jpg','.jpeg','.webp','.png') and 'uploads/products/'+f.name not in usedpaths]
# Store full old row metadata in the same report; seed declares images but never supplies DB image IDs.
guideRows=read('guides.json');deviceOrigins=read('originals.json')
researchImgs=[{k:g.get(k) for k in ['page','url','title','device','author','figure','width','height','sha256','guideLinked','imageOnDevice']} for g in guideRows]
other=[{'page':d['page'],'url':d['url'],'guid':d.get('sourceFigure'),'width':d['width'],'height':d['height'],'originalName':d['mediaMeta'].get('exif',{}).get('FileName'),'reason':'Ảnh đại diện trên trang thiết bị iFixit. API xác định quan hệ với trang; nguồn tác giả riêng của packshot chưa đủ rõ hoặc trang gộp nhiều biến thể.'} for d in deviceOrigins]
groups=[]
for sh,ids in sha.items():
    if len({keyname(s) for s in cross[sh]})<2:continue
    groups.append({'sha256':sh,'assets':ids,'productNames':sorted(cross[sh]),'reason':'Cùng byte được dùng cho các tên khác nhau. Xem kết luận trực quan trên từng ánh xạ; nếu chỉ khác cấu hình cần hãng xác nhận thiết kế.'})
db={'checked':date,'stage':5,'application':'Chờ người dùng phê duyệt','stats':stats,'distinctSlugs':len({r['slug'] for r in records}),'distinctRecordedNames':len(names),'records':records,'rows':rows,'assets':assetCatalog,'candidates':candidates,'researchByName':researches,'openedPages':allpages,'deviceResearch':other,'repairPhotoResearch':researchImgs,'sameFileAcrossProducts':groups,'nearDuplicates':pairs,'unassignedLocalFiles':sorted(unassigned),'originalMappingSnapshots':allrows}
db['visualRejections']={
 'Samsung Gallery S24 FE':'Ảnh minh họa chỉnh ảnh AI, giao diện cuộc gọi và banner bị loại; chọn ảnh 5 màu không có chữ quảng cáo.',
 'Galaxy Tab S9 FE':'Trong chính bài hãng có ảnh ghi chú chung nhưng thân máy màu sáng với hai camera sau. Loại ảnh này; bản S9 FE chấp nhận có một camera và đối chiếu được với SKU Wi-Fi.',
 'Samsung Galaxy Tab S10+':'Bài công bố gồm cả S10 Ultra. Các ảnh được khảo sát nhiều ảnh có người hoặc không xác định đúng bản Plus. Ảnh Tab S12 Ultra cũ không phù hợp.',
 'JBL Flip 6, Logitech MX Master 3S':'Các tệp có tác giả trong bộ ảnh iFixit cho thấy loa đang cạy vỏ, chuột đã mở hoặc góc nhỏ của sản phẩm. Không đưa vào danh sách ảnh chính để duyệt.',
 'iPhone 16, iPhone 16 Pro, iPhone 16 Pro Max':'Ảnh mở máy ở hai bước đầu cho thấy cáp, cận cảnh cổng hoặc thao tác dán băng keo; thiếu khung hình nguyên máy rõ ràng.',
 'Kingston FURY Renegade 1TB':'Chính sách Kingston yêu cầu được đại diện hãng cho phép khi sử dụng lại nội dung. TechStore không có thỏa thuận riêng.',
 }
db['rightsReferencePages']=['https://www.kingston.com/unitedkingdom/en/company/legal-statement','https://www.ifixit.com/Info/Licensing','https://creativecommons.org/licenses/by-nc-sa/3.0/',candidates[0]['rightsUrl']]
db['sourceScope']={'live':'API catalog và số hàng phpMyAdmin. ID ảnh, alt, sort_order gốc đối chiếu bộ SQL triển khai; API chỉ có URL theo thứ tự.','local':'MySQL XAMPP, gồm cả archived. Chuỗi địa chỉ ảnh tương đối giữ nguyên.','seed':'Dữ liệu khai báo, chưa cấp ID. Không cộng như các sản phẩm riêng của hosting.'}
(R/'product-image-audit.json').write_text(json.dumps(db,ensure_ascii=False,indent=1),'utf8')
cols=['env','id','slug','name','brand','model','category','productStatus','variant','color','position','imageId','sortOrder','originalAltText','oldImage','oldSourcePage','oldRights','status','flags','oldHttp','oldMime','oldWidth','oldHeight','oldBytes','oldSha256','oldPhash','visual','scopeNote','referencePage','identityEvidence','candidateStatus','candidatePage','originalImageUrl','newImage','newWidth','newHeight','newBytes','newSha256','newPhash','newColor','newVisual','newRights','rightsUrl','reason','date']
with (R/'product-image-audit.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=cols,extrasaction='ignore');writer.writeheader()
    for r in rows:
        a=A.get(r['oldImage'],{});c=next((v for v in candidates if v['key']==r['candidate']),{})
        wr={**r,'flags':' | '.join(r['flags']),'candidateStatus':c.get('status','MANUAL_REVIEW'),'newColor':c.get('color'),'newVisual':c.get('visual'),'newRights':c.get('rights'),'rightsUrl':c.get('rightsUrl')}
        for pre,o,keys in [('old',a,['http','mime','width','height','bytes','sha256','phash']),('new',c,['width','height','bytes','sha256','phash'])]:
            for k in keys:wr[pre+k.capitalize()]=o.get(k)
        writer.writerow(wr)

