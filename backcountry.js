(()=>{
const TZ='America/Juneau', G='https://api.weather.gov/gridpoints/AJK/';
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain=h=>{const d=new DOMParser().parseFromString(String(h||'').replace(/<\/(p|li)>/g,' </$1>'),'text/html');return d.body.textContent.replace(/\s+/g,' ').trim()};
const day=t=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(new Date(t));
const hr=t=>+new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',hourCycle:'h23'}).format(new Date(t));
const label=k=>new Date(k+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'});
const json=async u=>{const r=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw new Error(r.status);return r.json()};

function hourly(s){const out={};if(!s)return out;for(const v of s.values){const [a,d]=v.validTime.split('/');const m=d.match(/P(?:(\d+)D)?(?:T(?:(\d+)H)?)?/);const n=(+m[1]||0)*24+(+m[2]||0);let t=Date.parse(a);for(let i=0;i<n;i++,t+=36e5)out[t]=v.value}return out}
const mph=k=>k*0.621371, F=c=>c*9/5+32;
function nights(p){
  const w=hourly(p.windSpeed),g=hourly(p.windGust),T=hourly(p.temperature),out={};
  for(const t of Object.keys(T).map(Number).sort((a,b)=>a-b)){
    const h=hr(t); if(h>=8&&h<18)continue;
    const k=day(h<8?t-864e5:t); (out[k]=out[k]||[]).push(t);
  }
  return Object.entries(out).map(([k,ts])=>{
    let wind=0,gust=0,windy=0,thaw=0,low=999,high=-999,rise=0;
    for(const t of ts){const s=mph(w[t]||0),x=mph(g[t]||0),f=F(T[t]);
      wind=Math.max(wind,s);gust=Math.max(gust,x);if(s>=20)windy++;if(f>32)thaw++;
      low=Math.min(low,f);high=Math.max(high,f);rise=Math.max(rise,f-low)}
    return {k,hours:ts.length,wind:Math.round(wind),gust:Math.round(gust),windy,thaw,high:Math.round(high),rise:Math.round(rise)}
  });
}
const nightText=n=>`Max wind <b>${n.wind}</b> mph (gusts ${n.gust}) · 20+ mph for about <b>${n.windy} h</b><br>High ${n.high}° · warms up to ${n.rise}° · above freezing about <b>${n.thaw} h</b>`;
const flags=n=>(n.windy>=6?' <i class="bcf">Long wind</i>':'')+((n.thaw>=6||n.rise>=8)?' <i class="bcf">Warming</i>':'');

const css=`#bc{max-width:1100px;margin:14px auto;padding:0 12px;color:#fff;font-family:Roboto,system-ui,sans-serif}
#bc button{font:inherit;color:inherit;cursor:pointer}
#bc .bch{width:100%;text-align:left;background:#1D5185;border:0;border-radius:14px;padding:14px 16px;margin-top:10px;font:600 18px 'Gill Sans','Gill Sans MT',sans-serif}
#bc details{background:#1D5185;border-radius:12px;margin-top:8px;padding:10px 14px}
#bc summary{cursor:pointer;font-weight:600}
#bc h4{margin:12px 0 4px;font:600 13px 'Gill Sans','Gill Sans MT',sans-serif;color:#FFC000;text-transform:uppercase}
#bc p{margin:4px 0;line-height:1.45;font-size:14px}
#bc p>a{color:#fff}
.bcpin{background:#0D99FF;border:3px solid #fff;border-radius:50%;box-shadow:0 1px 4px #000}.bcpin.mine{background:#ED7D31}.bcpin.rep{background:#ED1C24}
#bc .bcf{background:#FFC000;color:#000;border-radius:8px;padding:1px 7px;font:600 12px sans-serif}
.bcx{background:#1D5185;color:#fff;padding:4px 14px 12px}#bcfront{background:none;padding:0}.bcgo{cursor:pointer;font-size:14px;line-height:1.6}.bcgo .bcr{font-size:34px}#app>.g .t{padding:8px 10px}#app>.g .big{font-size:34px;line-height:1.15}.bcx h4{margin:12px 0 4px;font:600 15px 'Gill Sans','Gill Sans MT',sans-serif;color:#FFC000;text-transform:uppercase}.bcx p{margin:5px 0;line-height:1.45;font-size:14px}.bcx a{color:#fff}.bcx .bcf{background:#FFC000;color:#000;border-radius:8px;padding:1px 7px;font:600 12px sans-serif}.bcp summary{cursor:pointer;font-size:14px}#bcsafe{border:2px solid #FFC000;border-radius:12px;padding:8px 12px;margin:10px 0;font:14px Roboto,sans-serif;color:#fff}#bcsafe a{color:#fff}#bcage{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px;font:12px Roboto,sans-serif;color:#fff}#bcage span{background:#1D5185;border-radius:8px;padding:3px 8px}#bcage span.old{background:#6b7280}#bchero{margin-top:10px;border-top:2px solid rgba(0,0,0,.25);padding-top:8px}.bch1{font:600 20px 'Gill Sans','Gill Sans MT',sans-serif}.bch2{font-size:13px}.bcfold{background:#1D5185;border-radius:12px;padding:10px 14px;margin-top:8px;color:#fff}.bcfold>summary{cursor:pointer;font:600 15px 'Gill Sans','Gill Sans MT',sans-serif}.bcfold>.t{background:none;padding:6px 0 0;text-align:left}.bct .bcfold{background:#0b1f36}.bcv{position:relative;padding-top:56%;margin:8px 0 2px}.bcv iframe{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:10px}.bcfrom{font-size:11px;color:#A5A5A5;margin:12px 2px}#bcoff{background:#FFC000;color:#000;padding:10px 14px;font:600 14px Roboto,sans-serif;text-align:center}.bct{border:3px solid;border-radius:14px;padding:10px 12px;background:#0b1f36}.bcd{font:600 14px 'Gill Sans','Gill Sans MT',sans-serif;text-transform:uppercase}.bcr{font:600 24px 'Gill Sans','Gill Sans MT',sans-serif;margin:2px 0}.bct ul{margin:4px 0;padding-left:18px;font-size:14px}.bct hr{border:0;border-top:1px solid #4472C4}.bcx p.bcs{font-size:11px;color:#A5A5A5;margin:2px 0 6px}.bcx p.bcs a{color:#A5A5A5}
.bco summary{cursor:pointer;font-size:14px;padding:4px 0}.bco img{width:96px;height:96px;object-fit:cover;border-radius:8px;margin:4px 6px 4px 0}#bc details.bch summary{font:600 18px 'Gill Sans','Gill Sans MT',sans-serif}#bc details.bch details{background:#0b1f36}#bc details.bch li{margin:4px 0;font-size:14px;line-height:1.4}#bc details.bch .bcs{font-size:11px}#bc details.bch ol,#bc details.bch p{font-weight:400}.bcfoot{text-align:center;margin:28px 0 20px;font:600 14px 'Gill Sans','Gill Sans MT',sans-serif}.bcfoot svg{width:170px;height:170px}
#bcmap{height:440px;border-radius:14px;margin-top:8px;color:#000}
#bc .bcb{background:#0D99FF;border:0;border-radius:10px;padding:7px 12px;margin:6px 6px 0 0;font-size:13px}`;
document.head.appendChild($('style','',css));
const root=$('div');root.id='bc';document.body.appendChild(root);
const b2=$('button','bch','Terrain map ▾<br><span style="font:400 13px Roboto,sans-serif">Tap to look for terrain to ride</span>'),p2=$('div');p2.hidden=true;root.append(b2,p2);
const L_={'-1':'No rating',0:'No rating',1:'Low',2:'Moderate',3:'Considerable',4:'High',5:'Extreme'};
let data;
const RAW='https://raw.githubusercontent.com/jnorat/eaglecrest-weather/main/';
const fetchAll=()=>data=data||Promise.allSettled([
  json('https://api.avalanche.org/v2/public/products?avalanche_center_id=CAAC'),
  json(RAW+'eagle.json?'+Date.now()),
  json(G+'191,161'),json(G+'192,161'),
  Promise.reject('CAAC field reports not available'),
  json('https://api.open-meteo.com/v1/forecast?latitude=58.2754&longitude=-134.5439&elevation=730&past_days=3&forecast_days=10&hourly=temperature_2m,snowfall,rain,wind_speed_10m,wind_gusts_10m,wind_direction_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=GMT')]);
const src=(...l)=>`<p class="bcs">Source: ${l.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' · ')}</p>`;
const CAAC=['Coastal Alaska Avalanche Center','https://coastalakavalanche.org/forecast/'],OBS=['CAAC observations','https://coastalakavalanche.org/observations/'],
  OM=['Open-Meteo weather model','https://open-meteo.com/'],NWS=['National Weather Service','https://forecast.weather.gov/MapClick.php?lat=58.2754&lon=-134.5439'],EC=['Eaglecrest Ski Area','https://skieaglecrest.com/conditions/'];
const DIR=['N','NE','E','SE','S','SW','W','NW'];
const shift=(k,n)=>new Date(Date.parse(k+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
function daily(m){const h=m.hourly,out={};
  h.time.forEach((t,i)=>{if(h.temperature_2m[i]==null)return;const k=day(t+'Z');(out[k]=out[k]||[]).push({f:h.temperature_2m[i],snow:(h.snowfall[i]||0),rain:h.rain[i]||0,w:h.wind_speed_10m[i]||0,g:h.wind_gusts_10m[i]||0,d:h.wind_direction_10m[i]})});
  return out}
function sum(hours){if(!hours.length)return null;let x=0,y=0;
  for(const h of hours){const q=h.w>=12?h.w*h.w:0,r=h.d*Math.PI/180;x+=q*Math.sin(r);y+=q*Math.cos(r)}
  return {lo:Math.round(Math.min(...hours.map(h=>h.f))),hi:Math.round(Math.max(...hours.map(h=>h.f))),
    snow:hours.reduce((a,h)=>a+h.snow,0),rain:hours.reduce((a,h)=>a+h.rain,0),wind:Math.round(Math.max(...hours.map(h=>h.w))),gust:Math.round(Math.max(...hours.map(h=>h.g))),
    windy:hours.filter(h=>h.w>=15).length,thaw:hours.filter(h=>h.f>32).length,from:x||y?Math.round((Math.atan2(x,y)*180/Math.PI+360)%360/45)%8:null}}
function read(days,k,obs){
  const s=sum([...(days[shift(k,-1)]||[]),...(days[k]||[])]); if(!s||!days[k])return null;
  const flags=[];
  if(s.snow>=12)flags.push(`Heavy new load: ${s.snow.toFixed(0)}" of snow in 2 days`);else if(s.snow>=6)flags.push(`New load: ${s.snow.toFixed(0)}" of snow in 2 days`);
  if(s.rain>=0.1)flags.push(`Rain: ${s.rain.toFixed(1)}" at about 2,400 ft`);
  if(s.windy>=6)flags.push(`Wind transport: 15+ mph for about ${s.windy} h`);
  if(s.thaw>=6||s.hi-s.lo>=10)flags.push(`Warming: ${s.lo}° to ${s.hi}°`);
  const sig=(obs||[]).filter(o=>o.signs.length&&o.date<=k&&o.date>=shift(k,-5));
  if(sig.length)flags.push(`Instability reported: ${[...new Set(sig.flatMap(o=>o.signs))].join(', ').toLowerCase()}`);
  let avoid=null,less=null;
  if(s.from!=null&&s.windy>=3){const lee=(s.from+4)%8;avoid=[DIR[(lee+7)%8],DIR[lee],DIR[(lee+1)%8]];less=[DIR[(s.from+7)%8],DIR[s.from],DIR[(s.from+1)%8]]}
  return {s,flags,avoid,less}}
const DC={0:['#6b7280','#fff'],1:['#50B848','#000'],2:['#FFF200','#000'],3:['#F7941E','#000'],4:['#ED1C24','#fff'],5:['#231F20','#fff']};
const RC={1:'#4472C4',2:'#FFC000',3:'#ED7D31',4:'#000',5:'#000'};
const av=x=>`<p><b>${esc((x.forecast_zone||[]).map(z=>z.name).join(', '))} · ${L_[x.danger_rating]||'No rating'}</b> · issued ${label(day(x.published_time))}</p><p>${esc(plain(x.bottom_line))}</p>`;
async function fill(box,k){
  box.innerHTML='<p>Loading…</p>';
  const [ca,ea,pk,bs,ob,om]=await fetchAll();
  if([ca,pk,bs,om].some(r=>r.status!='fulfilled'))data=null;
  const obs=ob.status=='fulfilled'?ob.value:null, days=om.status=='fulfilled'?daily(om.value):null;
  const all=ca.status=='fulfilled'?ca.value.filter(x=>(x.product_type=='forecast'||x.product_type=='summary')&&day(x.published_time)<=k&&Date.parse(k)-Date.parse(x.published_time)<30*864e5).sort((a,b)=>b.published_time.localeCompare(a.published_time)):[];
  const top=['Douglas Island','Juneau'].map(z=>all.find(x=>(x.forecast_zone||[]).some(f=>f.name==z))).filter((x,i,a)=>x&&a.indexOf(x)==i);
  const main=top[0], rated=main&&main.danger_rating>0&&Date.parse(k)-Date.parse(main.published_time)<48*36e5;
  // CAAC aspects only from a rated forecast issued within the last 2 days
  let problems=[];
  const fc=all.find(x=>x.product_type=='forecast'&&Date.parse(k)-Date.parse(x.published_time)<2*864e5);
  if(fc)try{problems=(await json('https://api.avalanche.org/v2/public/product/'+fc.id)).forecast_avalanche_problems||[]}catch(e){}
  const r=days&&read(days,k,obs);

  let h=`<h4>Backcountry</h4><div class="bct" style="border-color:${rated?RC[main.danger_rating]:'#A5A5A5'}"><div class="bcd">${label(k)}</div>`;
  h+=ca.status!='fulfilled'?'<div class="bcr">CAAC could not load</div>':`<div class="bcr">CAAC: ${rated?L_[main.danger_rating]:'No danger rating'}</div>${main?`<p>${esc((main.forecast_zone||[]).map(z=>z.name).join(', '))}, issued ${label(day(main.published_time))}</p>`:''}`;
  h+=(r&&r.avoid?`<p>Likely wind-loaded: <b>${r.avoid.join(', ')}</b></p>`:'')+'<details class="bcfold"><summary>Aspects and warning signs</summary><p><b>CAAC aspects to avoid:</b> '+(problems.length?problems.map(p=>{const by={};for(const l of p.location||[]){const [a,e]=l.split(' ');(by[e]=by[e]||[]).push(a)}return `${esc(p.name)} (${Object.entries(by).map(([e,a])=>esc(e+': '+(a.length==8?'all aspects':a.join(', ')))).join('; ')})`}).join('<br>'):'none published for this day. Read their text below.')+'</p>';
  h+=src(CAAC)+'<hr>';
  if(r){
    h+=`<p><b>My weather read</b> (not a danger rating${obs?'':', field reports not included'}): ${r.flags.length?r.flags.length+' warning sign'+(r.flags.length>1?'s':''):'no major weather warning signs'}</p>${r.flags.length?'<ul>'+r.flags.map(f=>`<li>${esc(f)}</li>`).join('')+'</ul>':''}`;
    h+=r.avoid?`<p><b>Avoid, likely wind-loaded:</b> ${r.avoid.join(', ')}</p><p><b>Less wind-loaded:</b> ${r.less.join(', ')}. Not the same as safe; these can be scoured or icy.</p><p>Based on wind from the ${DIR[r.s.from]} over that day and the day before.</p>`:'<p>Wind too light or short to pick loaded aspects.</p>';
    h+=src(OM,OBS);
  }else h+='<p>My weather read: not available for this day.</p>';
  h+='</details></div>';

  const sl=(obs||[]).flatMap(o=>o.avalanches||[]).filter(a=>a.date<=k&&a.date>=shift(k,-7));
  if(sl.length)h+='<h4>Avalanches, past week</h4>'+sl.map(slide).join('')+src(OBS);
  h+='<h4>Recent observations</h4>';
  const list=(obs||[]).filter(o=>o.date<=k).slice(0,4);
  h+=list.length?list.map(o=>`<details class="bco"><summary>${label(o.date)} · ${esc(o.place||o.zone||'')}${(o.signs||[]).map(s=>` <i class="bcf">${s}</i>`).join('')}${(o.photos||[]).length?` · ${o.photos.length} photo${o.photos.length>1?'s':''}`:''}</summary><p>${esc(o.text||'No written summary.')}</p>${(o.photos||[]).map(p=>`<a href="${esc(p.l)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(p.t)}" alt="${esc(p.c||'Observation photo')}"></a>${p.c?`<p class="bcs">${esc(p.c)}</p>`:''}`).join('')}</details>`).join(''):`<p>${obs?'No observations in the last 2 weeks.':'CAAC does not allow this page to load their observations or photos. <b><a href="https://coastalakavalanche.org/observations/" target="_blank" rel="noopener">Open CAAC observations and avalanches</a></b> (needs signal)'}</p>`;
  h+=src(OBS);

  h+='<h4>CAAC forecast</h4>'+(top.length?top.map(av).join(''):'<p>Nothing recent from CAAC.</p>');
  const prev=all.filter(x=>!top.includes(x)).slice(0,5);
  if(prev.length)h+=`<details class="bcp"><summary>Previous CAAC updates</summary>${prev.map(av).join('')}</details>`;
  h+=src(CAAC);

  if(days){const today=day(Date.now());
    h+='<h4>Last 2 days, about 2,400 ft</h4>'+[shift(today,-2),shift(today,-1)].map(d=>{const s=sum(days[d]||[]);return s?`<p><b>${label(d)}</b>: ${s.lo}° to ${s.hi}° · snow ${s.snow.toFixed(1)}" · rain ${s.rain.toFixed(2)}"<br>Wind to ${s.wind} mph, gusts ${s.gust}${s.from!=null?', mostly from '+DIR[s.from]:''}</p>`:''}).join('')+'<p>Modeled, not measured on the mountain.</p>'+src(OM)}

  h+='<h4>Overnight ahead</h4>';
  for(const [res,name] of [[pk,'Peak'],[bs,'Base']]){
    if(res.status!='fulfilled'){h+=`<p>${name}: could not load.</p>`;continue}
    const n=nights(res.value.properties).find(n=>n.k==k);
    h+=n?`<p><b>${name}, 6 PM to 8 AM</b>${flags(n)}<br>${nightText(n)}</p>`:`<p>${name}: no overnight detail for this day.</p>`}
  h+=src(NWS);

  h+='<h4>Eaglecrest</h4>';
  const rep=ea.status=='fulfilled'?ea.value.filter(r=>r.date<=k).slice(-1)[0]:null;
  h+=rep?`<p><b>Report from ${label(rep.date)}</b></p><p>${esc(rep.text)}</p>`:'<p>No saved report yet.</p>';
  h+=src(EC);
  box.innerHTML=h;foldHeads(box);
}
const trig=t=>!t?'':t[0]=='N'?'natural':t[0]=='A'?'human or artificial':t;
function slide(a){const bits=[a.problem,a.aspect&&a.aspect+' aspect',a.elev&&(+a.elev).toLocaleString()+' ft',a.size&&'size D'+a.size,trig(a.trigger)&&'trigger: '+trig(a.trigger),a.number>1&&a.number+' slides'].filter(Boolean);
  const map=a.lat?` · <a href="https://www.openstreetmap.org/?mlat=${+a.lat}&mlon=${+a.lng}#map=14/${+a.lat}/${+a.lng}" target="_blank" rel="noopener">map</a>`:'';
  return `<p><b>${label(a.date)} · ${esc(a.place||'Location not given')}</b>${map}<br>${esc(bits.join(' · '))}${a.note?'<br>'+esc(a.note):''}</p>`}
let front='',loadedAt=0,stamps=[],hero='';
const when=t=>new Date(t).toLocaleString('en-US',{timeZone:TZ,weekday:'short',hour:'numeric'});
function rain(p){const now=Date.now(),t=[];
  for(const v of (p.weather&&p.weather.values)||[]){if(!(v.value||[]).some(x=>/rain|drizzle/.test(x.weather||'')))continue;
    const [a,d]=v.validTime.split('/'),m=d.match(/P(?:(\d+)D)?(?:T(?:(\d+)H)?)?/),s=Date.parse(a),e=s+((+m[1]||0)*24+(+m[2]||0))*36e5;
    if(e<=now||s>now+72*36e5)continue;
    if(t.length&&s<=t[t.length-1][1])t[t.length-1][1]=Math.max(t[t.length-1][1],e);else t.push([Math.max(s,now),e])}
  return t}
const next24=(p,key)=>{const now=Date.now();let sum=0;for(const v of (p[key]&&p[key].values)||[]){const [a,d]=v.validTime.split('/'),m=d.match(/P(?:(\d+)D)?(?:T(?:(\d+)H)?)?/),n=((+m[1]||0)*24+(+m[2]||0))*36e5,s=Date.parse(a);const o=Math.min(s+n,now+864e5)-Math.max(s,now);if(o>0)sum+=v.value*o/n}return sum};
function buildHero(pk,bs,rated,level,r){
  const snow=pk.status=='fulfilled'?next24(pk.value.properties,'snowfallAmount')/25.4:null;
  const wet=[['base',bs],['peak',pk]].map(([n,x])=>{if(x.status!='fulfilled')return `${n}: not loaded`;const w=rain(x.value.properties);return w.length?`${n}: ${when(w[0][0])} to ${when(w[0][1])}${w.length>1?' and later':''}`:`${n}: none forecast`});
  const up=(snow>=10)||(r&&(r.flags.length>=2||r.s.rain>=0.1||r.s.snow>=12));
  const out=rated?`CAAC rating: ${level}`:up?'Avalanche danger likely rising':r&&snow!=null?'Watch for changes':'Avalanche outlook not loaded';
  hero=`<div class="bch1">${out}</div><div class="bch2">${rated?'Official CAAC rating.':'My weather read, not a CAAC forecast. No current CAAC rating.'}</div><div class="bch2"><b>Rain, next 72 h</b> · ${wet.join(' · ')}</div>`}
const openFolds=new Set();
function fold(title,nodes,key){const d=$('details','bcfold');d.dataset.k=key||title;d.append($('summary','',title),...nodes);d.open=openFolds.has(d.dataset.k);
  d.addEventListener('toggle',()=>d.open?openFolds.add(d.dataset.k):openFolds.delete(d.dataset.k));return d}
function foldHeads(el){for(const h4 of [...el.querySelectorAll(':scope > h4')].slice(el.classList.contains('bcx')?1:0)){
  const nodes=[];let n=h4.nextSibling;while(n&&n.nodeName!='H4'){nodes.push(n);n=n.nextSibling}
  const d=$('details','bcfold');d.append($('summary','',h4.innerHTML),...nodes);h4.replaceWith(d)}}
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<60?m+' min ago':m<48*60?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'};
const safe=$('div','',`<b>Not an avalanche forecast.</b> Check <a href="https://coastalakavalanche.org/forecast/" target="_blank" rel="noopener">CAAC</a> before you go. Emergency: call 911.`);safe.id='bcsafe';
const age=$('div');age.id='bcage';
document.getElementById('st').after(safe,age);
function ages(){if(!loadedAt)return;age.innerHTML=stamps.map(([n,t,max])=>`<span class="${!t||Date.now()-t>max*36e5?'old':''}">${n}: ${t?ago(t):'not loaded'}</span>`).join('')+`<span>Page checked ${ago(loadedAt)}</span>`}
setInterval(ages,60000);
async function buildFront(){
  const [ca,ea,pk,bs,ob,om]=await fetchAll(), k=day(Date.now());
  loadedAt=Date.now();
  const newest=ca.status=='fulfilled'&&ca.value.filter(x=>x.product_type=='forecast'||x.product_type=='summary').map(x=>x.published_time).sort().pop(), last=ea.status=='fulfilled'&&ea.value.slice(-1)[0];
  stamps=[['NWS forecast',pk.status=='fulfilled'&&Date.parse(pk.value.properties.updateTime),12],['CAAC update',newest&&Date.parse(newest),48],['Eaglecrest report',last&&Date.parse(last.date+'T12:00:00-09:00'),72]];ages();
  const rep=ea.status=='fulfilled'&&ea.value.slice(-1)[0];
  eag=(rep?`<b>Report from ${label(rep.date)}</b><div class="sm">${esc(rep.text.slice(0,220))}…</div>`:'<b>Report not loaded</b>')+'<div class="sm">Check lift status with Eaglecrest: <a style="color:inherit" href="https://skieaglecrest.com/conditions/" target="_blank" rel="noopener">conditions page</a></div>';
  const all=ca.status=='fulfilled'?ca.value.filter(x=>(x.product_type=='forecast'||x.product_type=='summary')&&day(x.published_time)<=k&&Date.parse(k)-Date.parse(x.published_time)<30*864e5).sort((a,b)=>b.published_time.localeCompare(a.published_time)):[];
  const m=all.find(x=>(x.forecast_zone||[]).some(f=>f.name=='Douglas Island'))||all[0], old=m&&Date.now()-Date.parse(m.published_time)>48*36e5, rated=m&&!old&&m.danger_rating>0;
  const obs=ob.status=='fulfilled'?ob.value:null, r=om.status=='fulfilled'?read(daily(om.value),k,obs):null;
  let h=`<h2>Backcountry today</h2><div class="bct bcgo" role="button" tabindex="0" style="border-color:#fff;background:${DC[rated?m.danger_rating:0][0]};color:${DC[rated?m.danger_rating:0][1]}"><div class="bcd">${label(k)}</div>`;
  h+=ca.status!='fulfilled'?'<div class="bcr">CAAC could not load</div>':`<div class="bcr">${rated?L_[m.danger_rating]:(old?'No current CAAC rating':'No CAAC rating')}</div><div>${m?`CAAC update for ${esc(m.forecast_zone.map(z=>z.name).join(', '))}, ${label(day(m.published_time))}`:'No recent CAAC update'}</div>`;
  if(r&&r.avoid)h+=`<div>Likely wind-loaded: <b>${r.avoid.join(', ')}</b></div>`;
  if(m&&false){const t=plain(m.bottom_line);h+=`<div><i>CAAC: ${esc(t.length>160?t.slice(0,160).replace(/\s+\S*$/,'')+'…':t)}</i></div>`}
  h+=r?`<div>${r.flags.length} weather warning sign${r.flags.length==1?'':'s'}${obs?'':' (field reports not included)'}</div>`:'<div>My weather read is not available.</div>';
  h+=`<div><u>Tap for details</u></div></div>`+src(CAAC,OM);
  const slides=(obs||[]).flatMap(o=>o.avalanches||[]).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3);
  h+=`<details class="bcfold"><summary>Recent avalanches reported</summary><div>${slides.length?slides.map(slide).join(''):`<p>${obs?'None reported to CAAC in the last 2 weeks. That does not mean none happened.':'CAAC does not allow this page to load their reports, so none are shown here. <b><a href="https://coastalakavalanche.org/observations/" target="_blank" rel="noopener">Open CAAC observations and avalanches</a></b> (needs signal)'}</p>`}</div>`+src(OBS)+'</details>';
  buildHero(pk,bs,rated,rated?L_[m.danger_rating]:'',r);
  front=h;for(const id of ['bcfront','bchero']){const x=document.getElementById(id);if(x)x.remove()}place()}
const app=document.getElementById('app');
let eag='';
function lifts(){if(!eag)return;const h=[...app.querySelectorAll('h2')].find(h=>h.textContent=='Lifts');
  const box=h?h.nextElementSibling:app.querySelector('.bcfold[data-k=eag] > .t');if(box&&box.innerHTML!=eag)box.innerHTML=eag}
function tidy(){
  const hr=app.querySelector('.hero');if(hr&&hero&&!document.getElementById('bchero')){const d=$('div','',hero);d.id='bchero';hr.append(d)}
  for(const h of [...app.querySelectorAll(':scope > h2')]){const t=h.textContent;
    if(!/^(Lifts|Latest from Eaglecrest|Measured on the mountain|Forecaster notes)/.test(t)||!h.nextElementSibling)continue;
    const k=/^(Lifts|Latest)/.test(t)?'eag':t, d=fold(k=='eag'?'Latest from Eaglecrest':t,[h.nextElementSibling],k);h.replaceWith(d)}
  const wk=app.querySelector('.wk'),legend=wk&&wk.nextElementSibling;
  if(legend&&legend.classList.contains('sm'))legend.replaceWith(fold('How to read the week',[legend.cloneNode(true)]))}
function place(){lifts();tidy();const g=app.querySelector('.g');if(!front||!g||document.getElementById('bcfront'))return;
  const d=$('div','bcx',front);d.id='bcfront';g.after(d)}
function openToday(){const d=app.querySelector('details[data-d]');if(!d)return;if(!d.open)d.querySelector('summary').click();d.scrollIntoView({behavior:'smooth'})}
app.addEventListener('click',e=>{if(e.target.closest('.bcgo'))openToday()});
app.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.closest('.bcgo'))openToday()});

// offline: keep a saved copy and say clearly how old it is
let oldest=0;
function banner(){let b=document.getElementById('bcoff');
  if(navigator.onLine&&!oldest){if(b)b.remove();return}
  if(!b){b=$('div');b.id='bcoff';document.body.prepend(b)}
  b.textContent='Offline or weak signal. Showing saved data'+(oldest?' from '+new Date(oldest).toLocaleString('en-US',{timeZone:TZ,weekday:'short',hour:'numeric',minute:'2-digit'})+' Juneau time':'')+'. Conditions may have changed.'}
if('serviceWorker' in navigator){
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.stale){oldest=oldest?Math.min(oldest,e.data.stale):e.data.stale;banner()}});
  navigator.serviceWorker.startMessages&&navigator.serviceWorker.startMessages();
  const first=!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  // first visit: reload the data once the worker is in control so it gets saved
  if(first)navigator.serviceWorker.addEventListener('controllerchange',()=>{data=null;buildFront().catch(()=>{});if(typeof live=='function')live()},{once:true});
}
addEventListener('offline',banner);
addEventListener('online',()=>{oldest=0;data=null;banner();buildFront().catch(()=>{});if(typeof live=='function')live()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){oldest=0;data=null;banner();buildFront().catch(()=>{})}});
banner();

document.addEventListener('toggle',e=>{const d=e.target;if(!d.open||!d.dataset||!d.dataset.d)return;
  let box=d.querySelector('.bcx');if(!box){box=$('div','bcx');d.appendChild(box)}fill(box,d.dataset.d)},true);
// keep open days open when the page redraws with fresh data
const open=new Set();
app.addEventListener('click',e=>{const s=e.target.closest('summary.dy');if(!s)return;const d=s.parentElement;d.open?open.delete(d.dataset.d):open.add(d.dataset.d)});
new MutationObserver(()=>{place();app.querySelectorAll('details[data-d]').forEach(d=>{if(open.has(d.dataset.d))d.open=true})}).observe(app,{childList:true});
buildFront().catch(e=>console.error(e));

const SPOTS=[
  ['Dan Moller trailhead',58.29165,-134.43148],
  ['Cropley Lake',58.26430,-134.52643],
  ['Jumbo (Mt Bradley) summit',58.24856,-134.41300],
  ['Eaglecrest base',58.2777,-134.531],
  ['Troy Bowl',58.2703,-134.4777],['Mt Troy',58.26699,-134.47642],['East Bowl Chutes',58.26025,-134.50208],['Upper East Side',58.25676,-134.5045]];
// hand-noted from CAAC observations on Dec 23, 2026. They do not update.
const NOTES={'Troy Bowl':'CAAC forecaster observation, Dec 22.','Mt Troy':'Avalanches observed, reported Dec 21.','Upper East Side':'Avalanche observed Dec 19: natural storm slab, north aspect, about 2,800 ft, size D2.','East Bowl Chutes':'East Chutes: collapsing or cracking reported Dec 16.'};
const UNPLACED=['Banana chute','SFB','Icy Gulch','Trick or Treat','Dan Moller cabin / bowl'];
const load=()=>{try{const o=JSON.parse(localStorage.getItem('bcPins'))||{};if(o['Shit for Brains']){o.SFB=o['Shit for Brains'];delete o['Shit for Brains']}return o}catch(e){return {}}};
const save=o=>{try{localStorage.setItem('bcPins',JSON.stringify(o))}catch(e){}};
const script=(src)=>new Promise((ok,no)=>{const s=$('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const cache={};
function terrain(la,lo){const key=la+','+lo;return cache[key]=cache[key]||(async()=>{
  const d=90,dy=d/111320,dx=d/(111320*Math.cos(la*Math.PI/180));
  const q=await json(`https://api.open-meteo.com/v1/elevation?latitude=${[la,la+dy,la-dy,la,la].join()}&longitude=${[lo,lo,lo,lo+dx,lo-dx].join()}`);
  const [c,n,s,e,w]=q.elevation;
  const gx=(e-w)/(2*d),gy=(n-s)/(2*d),slope=Math.round(Math.atan(Math.hypot(gx,gy))*180/Math.PI);
  const az=(Math.atan2(-gx,-gy)*180/Math.PI+360)%360;
  return {ft:Math.round(c*3.28084),slope,aspect:slope<3?'flat':['N','NE','E','SE','S','SW','W','NW'][Math.round(az/45)%8]}
})().catch(e=>{delete cache[key];throw e})}
const kpi=t=>`${t.ft.toLocaleString()} ft · ${t.slope}° slope · faces ${t.aspect}`;

let mapped=false;
b2.onclick=async()=>{
  p2.hidden=!p2.hidden; if(mapped||p2.hidden)return; mapped=true;
  p2.innerHTML='<p>Loading map…</p>';
  try{
    const css=$('link');css.rel='stylesheet';css.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(css);
    await script('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js');
  }catch(e){mapped=false;p2.innerHTML='<p>The map did not load. Close and reopen to retry.</p>';return}
  p2.innerHTML='';
  const div=$('div');div.id='bcmap';
  const tools=$('div'),panel=$('div','','<p>Tap a pin, or anywhere on the map, for terrain and weather.</p>');
  p2.append(div,tools,panel,$('p','','Pins are approximate and terrain numbers come from a coarse sample. Not for navigation or avalanche decisions. Check CAAC first. Elevation: Open-Meteo.com.'));
  const map=L.map(div).setView([58.278,-134.46],12);
  L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenStreetMap contributors, SRTM · © OpenTopoMap (CC-BY-SA)'}).addTo(map);
  let placing=null; const markers={};
  async function show(name,la,lo){
    panel.innerHTML=`<details open><summary>${esc(name)}</summary><p>Loading…</p></details>`;
    const id=show.id=(show.id||0)+1;
    const [t,w]=await Promise.allSettled([terrain(la,lo),(async()=>{const p=await json(`https://api.weather.gov/points/${la.toFixed(4)},${lo.toFixed(4)}`);return (await json(p.properties.forecastGridData)).properties})()]);
    if(id!=show.id)return;
    const note=NOTES[name]?`<p><i class="bcf">Reported</i> ${NOTES[name]} Noted Dec 23; check <a href="https://coastalakavalanche.org/observations/" target="_blank" rel="noopener">CAAC observations</a> for newer reports.</p>`:'';
    let h=`<summary>${esc(name)}</summary>${note}<p><b>${t.status=='fulfilled'?kpi(t.value):'Terrain data unavailable'}</b></p>`;
    if(w.status=='fulfilled'){
      const snow=hourly(w.value.snowfallAmount),now=Date.now(),per={};
      const total=hrs=>{let mm=0;for(const v of w.value.snowfallAmount.values){const [a,d]=v.validTime.split('/');const m=d.match(/P(?:(\d+)D)?(?:T(?:(\d+)H)?)?/),n=((+m[1]||0)*24+(+m[2]||0))*36e5,s=Date.parse(a);const o=Math.min(s+n,now+hrs*36e5)-Math.max(s,now);if(o>0)mm+=v.value*o/n}return (mm/25.4).toFixed(1)};
      h+=`<p>New snow: <b>${total(24)}"</b> in 24 h · <b>${total(48)}"</b> in 48 h</p>`;
      h+=nights(w.value).filter(n=>n.k>=day(now)).slice(0,4).map(n=>`<h4>${label(n.k)} night${flags(n)}</h4><p>${nightText(n)}</p>`).join('');
    }else h+='<p>Weather unavailable for this point.</p>';
    h+=`<p><a href="https://www.windy.com/${la.toFixed(3)}/${lo.toFixed(3)}?${la.toFixed(3)},${lo.toFixed(3)},12" target="_blank" rel="noopener">Open in Windy</a></p>`;
    panel.innerHTML=`<details open>${h.replace(/<h4>(.*?)<\/h4>(<p>.*?<\/p>)/g,'<details class="bcfold"><summary>$1</summary>$2</details>')}<p style="font-size:11px;color:#A5A5A5">Source: National Weather Service (weather), Open-Meteo.com (elevation)</p></details>`;
  }
  function pin(name,la,lo,mine){
    if(markers[name])markers[name].remove();
    const m=markers[name]=L.marker([la,lo],{title:name,icon:L.divIcon({className:mine?'bcpin mine':NOTES[name]?'bcpin rep':'bcpin',iconSize:[22,22]})}).addTo(map);
    m.bindTooltip(esc(name),{direction:'top'});
    m.on('mouseover',async()=>{try{m.setTooltipContent(`<b>${esc(name)}</b><br>${kpi(await terrain(la,lo))}`)}catch(e){}});
    m.on('click',()=>show(name,la,lo));
  }
  if(Date.now()>Date.parse('2026-12-30T12:00:00Z'))for(const n in NOTES)delete NOTES[n];
  SPOTS.forEach(s=>pin(...s));
  Object.entries(load()).forEach(([n,[a,o]])=>pin(n,a,o,true));
  tools.append($('p','',Object.keys(NOTES).length?'Red pins: places in CAAC reports as of Dec 23 (they turn blue after Dec 30). No red does not mean safe.':'Check CAAC observations for recent reports.'),$('p','','Place your own spots: tap a name, then tap the map.'));
  for(const n of UNPLACED){const b=$('button','bcb',n);b.onclick=()=>{placing=n;panel.innerHTML=`<p>Tap the map where <b>${esc(n)}</b> is.</p>`};tools.append(b)}
  const out=$('button','bcb','Show my pin locations');out.onclick=()=>{panel.innerHTML='<p>'+(Object.entries(load()).map(([n,p])=>esc(n)+': '+p.join(', ')).join('<br>')||'No pins placed yet.')+'</p>'};tools.append(out);
  map.on('click',e=>{const la=+e.latlng.lat.toFixed(5),lo=+e.latlng.lng.toFixed(5);
    if(placing){const all=load();all[placing]=[la,lo];save(all);pin(placing,la,lo,true);show(placing,la,lo);placing=null}
    else show('Dropped point',la,lo)});
};
// snow test how-to and footer
const box=(w,label,taps)=>`<svg viewBox="0 0 220 130" style="width:220px;height:130px" role="img" aria-label="${label}">
<path d="M30 55 L${30+w} 55 L${50+w} 38 L50 38Z" fill="#fff" stroke="#000"/><path d="M30 55 h${w} v50 h-${w}Z" fill="#dbe7f3" stroke="#000"/>
<path d="M${30+w} 55 L${50+w} 38 v50 L${30+w} 105Z" fill="#b8cbe0" stroke="#000"/><path d="M30 82 h${w}" stroke="#ED7D31" stroke-width="3" stroke-dasharray="6 4"/>
${taps?'<rect x="36" y="40" width="34" height="12" rx="2" fill="#FFC000" stroke="#000"/><path d="M53 8 v24 m-7 -7 l7 8 l7 -8" stroke="#FFC000" stroke-width="4" fill="none"/>':''}
<text x="30" y="122" font-size="12" fill="#fff">${label}</text></svg>`;
const vid=(id,t,by)=>`<div class="bcv"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${id}" title="${t}" allow="encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="bcs">Video: ${by} on YouTube. Needs signal.</p>`;
const how=(t,steps,read,pic,v)=>`<details><summary>${t}</summary>${v?vid(...v):''}${pic}<ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol><p>${read}</p></details>`;
const tests=$('details','bch');
tests.innerHTML='<summary>Snow tests: quick how-to</summary>'
 +how('Hand pit (about 2 minutes)',['Pick a small, safe slope facing the same way and at a similar height to what you want to ride.','Dig to about arm depth with your hand, pole or board.','Run a finger down the wall. Feel for hard over soft layers, crusts and sugary grains.','Cut out a small block and pull it toward you with steady force.'],'A block that pops off cleanly and suddenly is a warning. This is a quick check, not a standard test.',box(50,'small block, pull toward you',false),['dngxcZk87fY','How to perform a hand shear test','Backcountry Skiing Canada'])
 +how('Compression test (CT)',['Isolate a column 30 cm × 30 cm, about 1 m deep or so.','Lay the shovel blade flat on top.','Tap 10 times from the wrist, then 10 from the elbow, then 10 from the shoulder.','Count the tap where it breaks, and watch how it breaks.'],'CTE: taps 1–10. CTM: 11–20. CTH: 21–30. CTN: no break. Sudden, flat breaks matter most, even on a high count.',box(50,'30 cm wide × 30 cm upslope',true),['UfeeWbQ2fAc','How to perform a compression test','Backcountry Skiing Canada'])
 +how('Extended column test (ECT)',['Isolate a column 90 cm across the slope × 30 cm upslope.','Cut all the way around it, including the back wall.','Put the shovel blade on one end.','Tap 10 from the wrist, 10 from the elbow, 10 from the shoulder. Watch whether the crack runs across.'],'ECTP: the crack runs the whole column, on the tap it starts or one more. Treat that as a red flag. ECTN: it starts but stops. ECTX: no break.',box(150,'90 cm wide × 30 cm upslope',true),['9zpAFxUhmWg','Extended column test','West Central Montana Avalanche Foundation'])
 +'<p>A test that does not break does not mean the slope is safe. Get trained (AIARE or similar), carry beacon, shovel and probe, and ride with a partner.</p>'
 +src(['Avalanche.org','https://avalanche.org/']);
root.append(tests);
root.append($('p','bcfrom','Forecast, snow, rain and wind: NOAA National Weather Service. Hourly history and wind loading: Open-Meteo model. Avalanche text: CAAC. Resort report: Eaglecrest. OpenSnow is linked in Forecaster notes; its data is not copied here.'));
const foot=$('div','bcfoot',`<svg viewBox="0 0 200 200" role="img" aria-label="Snowboarder badge: this one is for my homie">
<circle cx="100" cy="100" r="96" fill="#1D5185" stroke="#FFC000" stroke-width="5"/>
<circle cx="146" cy="52" r="15" fill="#FFC000"/>
<path d="M14 142 L68 72 L92 102 L122 58 L186 142 A96 96 0 0 1 14 142Z" fill="#fff"/>
<path d="M68 72 L57 87 L68 84 L76 92 L80 87ZM122 58 L108 79 L121 74 L130 85 L138 79Z" fill="#A5A5A5"/>
<g stroke="#000" stroke-width="6" stroke-linecap="round" fill="none"><path d="M96 98 L104 116 L92 126 L96 140M104 116 L118 126 L114 141M99 104 L78 98M99 104 L122 96"/></g>
<circle cx="93" cy="88" r="9" fill="#ED7D31"/>
<path d="M72 141 Q106 154 140 139" stroke="#ED7D31" stroke-width="8" stroke-linecap="round" fill="none"/>
<text x="100" y="172" text-anchor="middle" font-size="15" font-weight="700" fill="#1D5185">FOR MY HOMIE</text></svg><div>This one’s for my homie. Send it smart.</div>`);
root.append(foot);
})();
