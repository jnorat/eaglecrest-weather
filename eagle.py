import json,re,html,datetime as D,urllib.request
from zoneinfo import ZoneInfo
req=urllib.request.Request('https://skieaglecrest.com/conditions/',headers={'User-Agent':'Mozilla/5.0 (eaglecrest-weather personal page)'})
h=urllib.request.urlopen(req,timeout=30).read().decode('utf-8','replace')
h=re.sub(r'(?is)<(script|style|noscript)\b.*?</\1>',' ',h)
t=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',h)))
a=t.find('MOUNTAIN REPORT'); b=t.find('NORDIC REPORT',a)
if a<0 or b<0: raise SystemExit('Report section not found')
s=t[a:b]
m=re.search(r'(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}), \d{1,2}:\d\d ?[AP]M',s)
if not m: raise SystemExit('Report date not found')
now=D.datetime.now(ZoneInfo('America/Juneau')).date()
d=D.datetime.strptime(f'{m[1]} {m[2]} {now.year}','%B %d %Y').date()
if d>now+D.timedelta(days=1): d=d.replace(year=d.year-1)
body=s[m.end():].strip()
if len(body)>400: body=body[:400].rsplit(' ',1)[0]+'…'
try: hist=json.load(open('eagle.json'))
except FileNotFoundError: hist=[]
hist=[r for r in hist if r['date']!=d.isoformat()]+[{'date':d.isoformat(),'text':body}]
json.dump(sorted(hist,key=lambda r:r['date'])[-30:],open('eagle.json','w'),indent=1)

