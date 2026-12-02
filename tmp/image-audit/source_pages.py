import json,re,sys,urllib.parse,urllib.request,urllib.error,html,time
from pathlib import Path
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
P=Path(__file__).resolve().parent
def read(n):return json.loads((P/n).read_text('utf-8-sig'))
def clean(s):return ' '.join(html.unescape(str(s)).split())[:280]
def get(u):
    u=urllib.parse.quote(u,safe=':/?&=%+;@#!,()')
    with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'TechStore-ImageAudit/1.0'}),timeout=12) as r:
        if 'html' not in r.headers.get_content_type():return r.geturl(),r.status,''
        return r.geturl(),r.status,r.read(4000000).decode('utf-8','replace')
class Doc(HTMLParser):
    def __init__(self):
        super().__init__();self.title='';self.intitle=False;self.ld=None;self.products=[];self.images=[];self.meta={};self.parts=[]
    def handle_starttag(self,t,a):
        a=dict(a)
        if t=='title':self.intitle=True
        if t=='script' and a.get('type','').lower()=='application/ld+json':self.ld=''
        if t=='img' and len(self.images)<750:self.images.append({k:a.get(k,'') for k in ('alt','src','data-src','srcset','class')})
        if t=='meta':self.meta[a.get('property') or a.get('name')]=a.get('content','')
    def handle_data(self,s):
        if self.intitle:self.title+=s
        if self.ld is not None:self.ld+=s
        if len(s.strip())>2 and len(s)<800 and len(self.parts)<7000:self.parts.append(clean(s))
    def handle_endtag(self,t):
        if t=='title':self.intitle=False
        if t=='script' and self.ld is not None:
            try:
                def visit(x):
                    if isinstance(x,dict):
                        typ=x.get('@type');types=typ if isinstance(typ,list) else [typ]
                        if 'Product' in types or 'ProductGroup' in types:self.products.append({k:x.get(k) for k in ('@type','name','sku','model','color','image','mpn','url') if x.get(k)})
                        for v in x.values():visit(v)
                    elif isinstance(x,list):
                        for v in x:visit(v)
                visit(json.loads(self.ld))
            except Exception:pass
            self.ld=None
def inspect(u):
    obj={'url':u}
    try:
        url,code,src=get(u);obj.update(http=code,finalUrl=url)
        if not src:return obj
        d=Doc();d.feed(src)
        obj.update(title=clean(d.title),ogTitle=clean(d.meta.get('og:title','')),products=d.products[:18],ogImage=d.meta.get('og:image'),description=clean(d.meta.get('description') or d.meta.get('og:description') or ''))
        if 'news.samsung.com/kr/' in u:
            obj['figures']=[i for i in d.images if 'img.kr.news.samsung.com' in (i['src'] or '') and i['alt'] and len(i['alt'])>6][:40]
            obj['captions']=[s for s in d.parts if '▲' in s or '256GB' in s or '2TB' in s or '512GB' in s][:45]
    except urllib.error.HTTPError as e:obj['http']=e.code
    except Exception as e:obj['error']=str(e)[:120]
    return obj
if __name__=='__main__':
    if sys.argv[1]=='samsung':
        links={'fe':'삼성전자갤럭시-s24-fe-공개','ssd':'삼성전자-성능과-범용성-모두-갖춘-소비자용-ssd-990-evo-출','tab':'삼성전자-갤럭시-탭-s10-시리즈-국내-출시','ultra':'세상과-소통하는-방식을-혁신하는-새로운-ai폰의-시'}
        out={k:inspect('https://news.samsung.com/kr/'+v) for k,v in links.items()}
        (P/'samsung.json').write_text(json.dumps(out,ensure_ascii=False),'utf-8')
    else:
        seeds=read('seed.json');models=read('models.json'); searches=[json.loads(f.read_text('utf-8-sig')) for f in (P/'search').glob('*.json')]
        sources={}
        for s in searches:
            hits=s['hits'];name=s['name'];tokens=re.findall(r'[a-z0-9]+',name.lower())
            def score(h):
                t=h['title'].lower();u=h['url'].lower()
                return sum((4 if any(c.isdigit() for c in k) else 1) for k in set(tokens) if k in t) - 9*any(k in u for k in ['.pdf','/community','/newsroom','/community/','discussions.']) - 4*any(k in t for k in ['refurbished','review','versus',' vs '])
            links=[i['url'] for i in sorted(hits,key=score,reverse=True) if '.pdf' not in i['url'].lower()][:2]
            links+= [r['sourceUrl'] for r in seeds if r['name']==name and r.get('sourceUrl') and len(urllib.parse.urlsplit(r['sourceUrl']).path)>1]
            sources[name]=list(dict.fromkeys(links))
        cache=read('pages.json') if (P/'pages.json').exists() else {}
        urls=sorted(set(u for l in sources.values() for u in l)-set(cache))
        with ThreadPoolExecutor(max_workers=7) as ex:
            for row in ex.map(inspect,urls):cache[row['url']]=row
        (P/'pages.json').write_text(json.dumps(cache,ensure_ascii=False),'utf-8')
        (P/'source-index.json').write_text(json.dumps(sources,ensure_ascii=False),'utf-8')
        print(len(sources),len(cache))

