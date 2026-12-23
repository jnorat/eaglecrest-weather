import json,os,urllib.request,datetime as D,re
H={"User-Agent":"eaglecrest-powder-alert"}
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=30))
def span(t):
    a,d=t.split('/'); m=re.match(r'P(?:(\d+)D)?(?:T(?:(\d+)H)?)?',d); s=D.datetime.fromisoformat(a)
    return s,s+D.timedelta(days=int(m[1] or 0),hours=int(m[2] or 0))
def total(vals,now,hours=24):
    end=now+D.timedelta(hours=hours); mm=0
    for v in vals:
        s,e=span(v['validTime']); o=(min(e,end)-max(s,now)).total_seconds()
        if o>0: mm+=v['value']*o/(e-s).total_seconds()
    return mm/25.4
if not os.environ.get('NTFY_TOPIC'): raise SystemExit('NTFY_TOPIC not set yet')
now=D.datetime.now(D.timezone.utc)
base,peak=[total(get(f"https://api.weather.gov/gridpoints/AJK/{x},161")['properties']['snowfallAmount']['values'],now) for x in (192,191)]
if max(base,peak)>=4 or os.environ.get('TEST'):
    msg=f'Next 24 h: base {base:.1f}", peak {peak:.1f}"'
    urllib.request.urlopen(urllib.request.Request("https://ntfy.sh/"+os.environ['NTFY_TOPIC'],data=msg.encode(),headers={"Title":"Eaglecrest powder alert"}),timeout=30)
