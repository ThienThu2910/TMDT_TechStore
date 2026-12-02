from source_pages import *
from urllib.parse import urljoin,urlparse
from html import unescape
def inspect_device(it):
    name,u=it;row={'name':name,'url':u}
    try:
        final,code,src=get(u);d=Doc();d.feed(src); row.update(http=code,title=clean(d.title),finalUrl=final)
        row['image']=d.meta.get('og:image');row['matchingImages']=[{k:v for k,v in i.items() if v} for i in d.images if 'guide-images' in str(i) and ('device' in (i.get('class','')).lower() or i.get('src')==row['image'])][:5]
        row['imageLinks']=[unescape(x) for x in re.findall(r'href=["\']([^"\']+)["\']',src) if 'guide-images' in x][:4]
        row['desc']=clean(d.meta.get('description',''));row['product']=d.products[:2]
        row['specText']=[s for s in d.parts if len(s)<400 and re.search(r'128\s?GB|256\s?GB|512\s?GB|model number|matte|finish|colou?r|ANC|USB-C|40\s?mm|wireless|1\s?TB',s,re.I)][:25]
        row['imageOwnership']=[s for s in d.parts if len(s)<450 and re.search(r'image credit|image courtesy|images? (via|courtesy of)|photo credit|image (from|provided by)|courtesy of',s,re.I)][:5]
    except Exception as e:row['error']=str(e)[:180]
    return row
if __name__=='__main__':
    searchdir=P/'repair';urls={}
    for f in searchdir.glob('*.json'):
        s=json.loads(f.read_text('utf8'));h=[x for x in s['hits'] if '/Device/' in x['url'] and '#' not in x['url']]
        relevant=[x for x in h if urlparse(x['url']).path.startswith('/Device/')]
        for x in relevant[:2]:urls[x['url']]=s['name']
    out=read('devices.json') if (P/'devices.json').exists() else {}
    with ThreadPoolExecutor(max_workers=6) as ex:
        for row in ex.map(inspect_device,[(n,u) for u,n in urls.items() if u not in out]):out[row['url']]=row
    (P/'devices.json').write_text(json.dumps(out,ensure_ascii=False),'utf8')
    print([(r['name'],r.get('title'),r.get('image'),r.get('imageLinks',[])[:1]) for r in out.values()][:5])

