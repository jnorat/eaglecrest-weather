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

# CAAC field observations (no observer names are saved)
import subprocess, urllib.parse as U
try:
    q={'start_date[gte]':(now-D.timedelta(days=14)).isoformat(),'start_date[lte]':(now+D.timedelta(days=1)).isoformat(),
       'page':1,'page_size':25,'sort_by':'start_date','sort_order':'desc','bbox':'-136.6,57.9,-132.5,59.1'}
    r=urllib.request.Request('https://api.avalanche.org/obs/v1/public/observation/list/?'+U.urlencode(q),headers={'User-Agent':'eaglecrest-weather personal page'})
    j=json.load(urllib.request.urlopen(r,timeout=30))
    out=[]
    for o in j.get('results',[]):
        if str(o.get('center_id','')).lower()!='caac': continue
        i=o.get('instability') or {}
        text=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',' '.join(filter(None,[o.get('instability_summary'),o.get('observation_summary')]))))).strip()
        if len(text)>350: text=text[:350].rsplit(' ',1)[0]+'…'
        av=[{'date':v.get('date') or o.get('start_date'),'place':v.get('location_name') or o.get('location_name'),'aspect':v.get('aspect'),'elev':v.get('elevation'),
             'size':v.get('d_size'),'problem':v.get('avalanche_problem'),'trigger':v.get('trigger'),'number':v.get('number'),
             'lat':(v.get('location_point') or {}).get('lat'),'lng':(v.get('location_point') or {}).get('lng'),
             'note':(v.get('comments') or '')[:220]} for v in (o.get('avalanches') or [])]
        if not av and o.get('avalanches_summary'): av=[{'date':o.get('start_date'),'place':o.get('location_name'),'note':str(o.get('avalanches_summary'))[:220]}]
        ph=[]
        for m in (o.get('media') or []):
            u=m.get('url')
            if m.get('type')=='image' and isinstance(u,dict) and str(u.get('large','')).startswith('https://'):
                ph.append({'t':u.get('thumbnail') or u['large'],'l':u['large'],'c':(m.get('caption') or '')[:140]})
        out.append({'id':o.get('id'),'date':o.get('start_date'),'place':o.get('location_name'),'zone':o.get('zone_name'),
            'photos':ph[:6],'avalanches':av,'signs':[n for k,n in (('avalanches_observed','Avalanches'),('cracking','Cracking'),('collapsing','Collapsing')) if i.get(k)],'text':text})
    json.dump(out,open('obs.json','w'),indent=1)
    subprocess.run(['git','add','obs.json'],check=False)
    print('observations',len(out))
except Exception as e:
    print('observations not fetched:',e)
