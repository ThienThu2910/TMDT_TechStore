from source_pages import *
variants={
'ultra5':'https://www.samsung.com/uy/business/smartphones/galaxy-s/galaxy-s24-ultra-titanium-gray-256gb-sm-s928bztkltu/',
's94':'https://www.samsung.com/br/tablets/galaxy-tab-s/galaxy-tab-s9-fe-wifi-gray-128gb-sm-x510nzadzto/',
'a91':'https://www.samsung.com/in/tablets/galaxy-tab-a/galaxy-tab-a9-plus-wifi-graphite-128gb-sm-x210nzaeins/',
'fe7':'https://www.samsung.com/ph/smartphones/galaxy-s/galaxy-s24-fe-graphite-256gb-sm-s721bzkcphl/',
'ssd2':'https://www.samsung.com/uk/business/memory-storage/nvme-ssd/990-evo-2tb-nvme-pcie-mz-v9e2t0bw/'}
out={}
for key,url in variants.items():
    row=inspect(url);out[key]=row
    print(key,row.get('http'),row.get('title'),row.get('ogImage'),[(x.get('name'),x.get('sku')) for x in row.get('products',[])][:3])
(P/'variants.json').write_text(json.dumps(out,ensure_ascii=False),'utf8')

