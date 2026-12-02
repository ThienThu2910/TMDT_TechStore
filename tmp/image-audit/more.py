from source_pages import *
links={'s9':'삼성전자-보도자료-삼성전자-갤럭시-탭-s9-fe·갤럭시','a9':'삼성전자-갤럭시-탭-a9-출시','s10':'삼성전자-갤럭시-탭-s10-시리즈-공개'}
allpages=read('samsung.json')
for k,v in links.items():allpages[k]=inspect('https://news.samsung.com/kr/'+v)
(P/'samsung.json').write_text(json.dumps(allpages,ensure_ascii=False),'utf8')
for k in links:
    print(k,[(j,x['alt']) for j,x in enumerate(allpages[k].get('figures',[])) if j<28]);print(allpages[k].get('captions',[])[:12])
for k,n in [('ultra',5),('fe',1),('ssd',2)]:
    t=get(allpages[k]['url'])[2];src=allpages[k]['figures'][n]['src'];i=t.find(src);print(k,t[i-480:i+900])

