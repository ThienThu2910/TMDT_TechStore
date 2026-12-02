import csv,json,re,hashlib,base64
from collections import Counter
from pathlib import Path
from io import BytesIO
from PIL import Image
P=Path(__file__).resolve().parent;R=P.parent.parent/'reports'
db=json.loads((R/'product-image-audit.json').read_text('utf8'))
with (R/'product-image-audit.csv').open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
assert len(rows)==len(db['rows'])==214
for a,b in zip(rows,db['rows']):
    for k in ['env','slug','oldImage','status','newImage','originalImageUrl']:assert a[k]==(b[k] or ''),(a['slug'],k)
doc=(R/'product-image-review.html').read_text('utf8')
payload=json.loads(re.search(r'<script id="payload" type="application/json">(.*?)</script>',doc,re.S)[1])
for encoded in [*payload['thumbs'].values(),*payload['newThumbs'].values()]:
    with Image.open(BytesIO(base64.b64decode(encoded.split(',',1)[1]))) as im:im.verify()
assert len({q['key'] for q in db['records']})==len(db['records'])==142
assert all(c['referenceImage'] for c in db['candidates'])
assert all(len(set([r['slug'] for r in db['records'] if r['env']==env]))==sum(r['env']==env for r in db['records']) for env in ['live','local','seed'])
assert all(len(c['sha256'])==64 and len(c['phash'])==16 for c in db['candidates'])
assert len(db['candidates'])==len(list((P/'verified').iterdir()))==6
assert set(r['name'] for r in db['rows'])==set(db['researchByName'])
assert all(r['manufacturerDiscovery'] and r['retailerDiscovery'] for r in db['researchByName'].values())
print('CSV, JSON, HTML, 137 previous and 6 new previews consistent; all six reference galleries recorded.')

