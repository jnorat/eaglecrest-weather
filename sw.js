const C='ec-v2', TILES='ec-tiles';
const SHELL=['./','index.html','backcountry.js','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(SHELL.map(async u=>{
  const r=await fetch(u,{mode:u.startsWith('http')?'no-cors':'same-origin',cache:'reload'});await c.put(u,r)}))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// drop cache-busting and moving time windows so the saved copy is found again
function key(u){const x=new URL(u);
  if(x.origin===self.location.origin||x.host==='raw.githubusercontent.com')x.search='';
  if(x.host==='api.weather.gov'&&x.pathname.includes('/observations'))x.search='';
  if(x.pathname.startsWith('/obs/v1/'))x.search='';
  return x.href}
const good=r=>r&&(r.ok||r.type==='opaque');
async function stamp(r){if(r.type==='opaque')return r;const h=new Headers(r.headers);h.set('x-saved',Date.now());return new Response(await r.blob(),{status:r.status,headers:h})}
async function handle(e){
  const req=e.request, url=new URL(req.url);
  if(url.host.endsWith('tile.opentopomap.org')||url.host.startsWith('avalanche-org-media.')){
    const c=await caches.open(TILES), hit=await c.match(req.url); if(hit)return hit;
    const r=await fetch(req); if(good(r)){await c.put(req.url,r.clone());const k=await c.keys();if(k.length>500)await c.delete(k[0])} return r}
  const c=await caches.open(C), k=key(req.url);
  const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),8000);
  try{const r=await fetch(req,{signal:ctl.signal}); clearTimeout(t);
    if(good(r)){await c.put(k,await stamp(r.clone()));return r}
    return (await c.match(k))||r}
  catch(err){clearTimeout(t);const hit=await c.match(k); if(!hit)throw err;
    const at=+hit.headers.get('x-saved'), cl=e.clientId&&await self.clients.get(e.clientId);
    if(cl&&at)cl.postMessage({stale:at});
    return hit}
}
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith('http'))e.respondWith(handle(e))});
