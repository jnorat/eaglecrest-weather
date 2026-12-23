(()=>{
const TZ='America/Juneau', G='https://api.weather.gov/gridpoints/AJK/';
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain=h=>{const d=new DOMParser().parseFromString(String(h||'').replace(/<\/(p|li)>/g,' </$1>'),'text/html');return d.body.textContent.replace(/\s+/g,' ').trim()};
const day=t=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(new Date(t));
const hr=t=>+new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',hourCycle:'h23'}).format(new Date(t));
const label=k=>new Date(k+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'});
const json=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};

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
.bcpin{background:#0D99FF;border:3px solid #fff;border-radius:50%;box-shadow:0 1px 4px #000}.bcpin.mine{background:#ED7D31}
#bc .bcf{background:#FFC000;color:#000;border-radius:8px;padding:1px 7px;font:600 12px sans-serif}
.bcx{background:#1D5185;color:#fff;padding:4px 14px 12px}.bcx h4{margin:12px 0 4px;font:600 15px 'Gill Sans','Gill Sans MT',sans-serif;color:#FFC000;text-transform:uppercase}.bcx p{margin:5px 0;line-height:1.45;font-size:14px}.bcx a{color:#fff}.bcx .bcf{background:#FFC000;color:#000;border-radius:8px;padding:1px 7px;font:600 12px sans-serif}.bcp summary{cursor:pointer;font-size:14px}
#bcmap{height:440px;border-radius:14px;margin-top:8px;color:#000}
#bc .bcb{background:#0D99FF;border:0;border-radius:10px;padding:7px 12px;margin:6px 6px 0 0;font-size:13px}`;
document.head.appendChild($('style','',css));
const root=$('div');root.id='bc';document.body.appendChild(root);
const b2=$('button','bch','Terrain map ▾<br><span style="font:400 13px Roboto,sans-serif">Tap to look for terrain to ride</span>'),p2=$('div');p2.hidden=true;root.append(b2,p2);
const L_={'-1':'No rating',0:'No rating',1:'Low',2:'Moderate',3:'Considerable',4:'High',5:'Extreme'};
let data;
const fetchAll=()=>data=data||Promise.allSettled([
  json('https://api.avalanche.org/v2/public/products?avalanche_center_id=CAAC'),
  json('https://raw.githubusercontent.com/jnorat/eaglecrest-weather/main/eagle.json?'+Date.now()),
  json(G+'191,161'),json(G+'192,161')]);
const av=x=>`<p><b>${esc((x.forecast_zone||[]).map(z=>z.name).join(', '))} · ${L_[x.danger_rating]||'No rating'}</b> · issued ${label(day(x.published_time))}</p><p>${esc(plain(x.bottom_line))}</p>`;
async function fill(box,k){
  box.innerHTML='<p>Loading…</p>';
  const [ca,ea,pk,bs]=await fetchAll();
  if([ca,pk,bs].some(r=>r.status!='fulfilled'))data=null;
  let h='<h4>Backcountry</h4>';
  for(const [res,name] of [[pk,'Peak'],[bs,'Base']]){
    if(res.status!='fulfilled'){h+=`<p>${name}: overnight wind and warming could not load.</p>`;continue}
    const n=nights(res.value.properties).find(n=>n.k==k);
    h+=n?`<p><b>${name} overnight, 6 PM to 8 AM</b>${flags(n)}<br>${nightText(n)}</p>`:`<p>${name}: no overnight detail yet.</p>`}
  if(ca.status=='fulfilled'){
    const all=ca.value.filter(x=>(x.product_type=='forecast'||x.product_type=='summary')&&day(x.published_time)<=k).sort((a,b)=>b.published_time.localeCompare(a.published_time));
    const top=['Douglas Island','Juneau'].map(z=>all.find(x=>(x.forecast_zone||[]).some(f=>f.name==z))).filter((x,i,a)=>x&&a.indexOf(x)==i);
    h+=top.map(x=>(day(x.published_time)<k?'<p><i>No CAAC forecast for this day yet. Most recent:</i></p>':'')+av(x)).join('');
    const prev=all.filter(x=>!top.includes(x)).slice(0,5);
    if(prev.length)h+=`<details class="bcp"><summary>Previous CAAC forecasts</summary>${prev.map(av).join('')}</details>`;
    h+='<p><a href="https://coastalakavalanche.org/forecast/" target="_blank" rel="noopener">Full CAAC forecast</a></p>';
  }else h+='<p>CAAC forecast could not load.</p>';
  h+='<h4>Eaglecrest</h4>';
  const rep=ea.status=='fulfilled'?ea.value.filter(r=>r.date<=k).slice(-1)[0]:null;
  h+=rep?`<p><b>Report from ${label(rep.date)}</b></p><p>${esc(rep.text)}</p>`:'<p>No saved report yet.</p>';
  h+='<p><a href="https://skieaglecrest.com/conditions/" target="_blank" rel="noopener">Full Eaglecrest report</a></p>';
  box.innerHTML=h;
}
document.addEventListener('toggle',e=>{const d=e.target;if(!d.open||!d.dataset||!d.dataset.d)return;
  let box=d.querySelector('.bcx');if(!box){box=$('div','bcx');d.appendChild(box)}fill(box,d.dataset.d)},true);
// keep open days open when the page redraws with fresh data
const app=document.getElementById('app'),open=new Set();
app.addEventListener('click',e=>{const s=e.target.closest('summary.dy');if(!s)return;const d=s.parentElement;d.open?open.delete(d.dataset.d):open.add(d.dataset.d)});
new MutationObserver(()=>app.querySelectorAll('details[data-d]').forEach(d=>{if(open.has(d.dataset.d))d.open=true})).observe(app,{childList:true});

const SPOTS=[
  ['Dan Moller trailhead',58.29165,-134.43148],
  ['Cropley Lake',58.26430,-134.52643],
  ['Jumbo (Mt Bradley) summit',58.24856,-134.41300],
  ['Eaglecrest base',58.2777,-134.531]];
const UNPLACED=['Banana chute','Shit for Brains','Icy Gulch','Trick or Treat','Dan Moller cabin / bowl'];
const load=()=>{try{return JSON.parse(localStorage.getItem('bcPins'))||{}}catch(e){return {}}};
const save=o=>{try{localStorage.setItem('bcPins',JSON.stringify(o))}catch(e){}};
const script=(src)=>new Promise((ok,no)=>{const s=$('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const elev=async(la,lo)=>+(await json(`https://epqs.nationalmap.gov/v1/json?x=${lo}&y=${la}&units=Feet&wkid=4326`)).value;
const cache={};
function terrain(la,lo){const key=la+','+lo;return cache[key]=cache[key]||(async()=>{
  const d=60,dy=d/111320,dx=d/(111320*Math.cos(la*Math.PI/180));
  const [c,n,s,e,w]=await Promise.all([elev(la,lo),elev(la+dy,lo),elev(la-dy,lo),elev(la,lo+dx),elev(la,lo-dx)]);
  const gx=(e-w)*0.3048/(2*d),gy=(n-s)*0.3048/(2*d),slope=Math.round(Math.atan(Math.hypot(gx,gy))*180/Math.PI);
  const az=(Math.atan2(-gx,-gy)*180/Math.PI+360)%360;
  return {ft:Math.round(c),slope,aspect:slope<3?'flat':['N','NE','E','SE','S','SW','W','NW'][Math.round(az/45)%8]}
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
  p2.append(div,tools,panel,$('p','','Pins are approximate and terrain numbers come from a coarse sample. Not for navigation or avalanche decisions. Check CAAC first.'));
  const map=L.map(div).setView([58.278,-134.46],12);
  L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenStreetMap contributors, SRTM · © OpenTopoMap (CC-BY-SA)'}).addTo(map);
  let placing=null; const markers={};
  async function show(name,la,lo){
    panel.innerHTML=`<details open><summary>${esc(name)}</summary><p>Loading…</p></details>`;
    const id=show.id=(show.id||0)+1;
    const [t,w]=await Promise.allSettled([terrain(la,lo),(async()=>{const p=await json(`https://api.weather.gov/points/${la.toFixed(4)},${lo.toFixed(4)}`);return (await json(p.properties.forecastGridData)).properties})()]);
    if(id!=show.id)return;
    let h=`<summary>${esc(name)}</summary><p><b>${t.status=='fulfilled'?kpi(t.value):'Terrain data unavailable'}</b></p>`;
    if(w.status=='fulfilled'){
      const snow=hourly(w.value.snowfallAmount),now=Date.now(),per={};
      const total=hrs=>{let mm=0;for(const v of w.value.snowfallAmount.values){const [a,d]=v.validTime.split('/');const m=d.match(/P(?:(\d+)D)?(?:T(?:(\d+)H)?)?/),n=((+m[1]||0)*24+(+m[2]||0))*36e5,s=Date.parse(a);const o=Math.min(s+n,now+hrs*36e5)-Math.max(s,now);if(o>0)mm+=v.value*o/n}return (mm/25.4).toFixed(1)};
      h+=`<p>New snow: <b>${total(24)}"</b> in 24 h · <b>${total(48)}"</b> in 48 h</p>`;
      h+=nights(w.value).filter(n=>n.k>=day(now)).slice(0,4).map(n=>`<h4>${label(n.k)} night${flags(n)}</h4><p>${nightText(n)}</p>`).join('');
    }else h+='<p>Weather unavailable for this point.</p>';
    h+=`<p><a href="https://www.windy.com/${la.toFixed(3)}/${lo.toFixed(3)}?${la.toFixed(3)},${lo.toFixed(3)},12" target="_blank" rel="noopener">Open in Windy</a></p>`;
    panel.innerHTML=`<details open>${h}</details>`;
  }
  function pin(name,la,lo,mine){
    if(markers[name])markers[name].remove();
    const m=markers[name]=L.marker([la,lo],{title:name,icon:L.divIcon({className:mine?'bcpin mine':'bcpin',iconSize:[22,22]})}).addTo(map);
    m.bindTooltip(esc(name),{direction:'top'});
    m.on('mouseover',async()=>{try{m.setTooltipContent(`<b>${esc(name)}</b><br>${kpi(await terrain(la,lo))}`)}catch(e){}});
    m.on('click',()=>show(name,la,lo));
  }
  SPOTS.forEach(s=>pin(...s));
  Object.entries(load()).forEach(([n,[a,o]])=>pin(n,a,o,true));
  tools.append($('p','','Place your own spots: tap a name, then tap the map.'));
  for(const n of UNPLACED){const b=$('button','bcb',n);b.onclick=()=>{placing=n;panel.innerHTML=`<p>Tap the map where <b>${esc(n)}</b> is.</p>`};tools.append(b)}
  const out=$('button','bcb','Show my pin locations');out.onclick=()=>{panel.innerHTML='<p>'+(Object.entries(load()).map(([n,p])=>esc(n)+': '+p.join(', ')).join('<br>')||'No pins placed yet.')+'</p>'};tools.append(out);
  map.on('click',e=>{const la=+e.latlng.lat.toFixed(5),lo=+e.latlng.lng.toFixed(5);
    if(placing){const all=load();all[placing]=[la,lo];save(all);pin(placing,la,lo,true);show(placing,la,lo);placing=null}
    else show('Dropped point',la,lo)});
};
})();
