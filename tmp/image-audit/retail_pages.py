from source_pages import *
from urllib.parse import urlparse
def cleanhit(h,n):
    words=set(re.findall('[a-z0-9]+',n.lower()))
    return sum((5 if any(z.isdigit() for z in k) else 1) for k in words if k in h['title'].lower())-10*any(w in h['url'] for w in ['/tin-tuc','/sforum','/hoi-dap','/tin-tuc/'])
out=read('retail-pages.json') if (P/'retail-pages.json').exists() else {}
data=[json.loads(f.read_text('utf8')) for f in (P/'retail').glob('*.json')]
urls={h['url'] for r in data for h in sorted(r['hits'],key=lambda h:cleanhit(h,r['name']),reverse=True)[:1]}
with ThreadPoolExecutor(max_workers=6) as exe:
    for row in exe.map(inspect,sorted(urls-set(out))):out[row['url']]=row
(P/'retail-pages.json').write_text(json.dumps(out,ensure_ascii=False),'utf8')
print(len(out),sum(r.get('http')==200 for r in out.values()))

