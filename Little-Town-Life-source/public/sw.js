const cacheName='little-town-v1';
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(['/','/manifest.webmanifest','/assets/icon-192.png']))));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(r.mode==='navigate')event.respondWith(fetch(r).then(async res=>{if(res.ok)(await caches.open(cacheName)).put('/',res.clone());return res}).catch(()=>caches.match('/')));
else if(u.pathname.startsWith('/_next/static/')||u.pathname.startsWith('/assets/'))event.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(async res=>{if(res.ok)(await caches.open(cacheName)).put(r,res.clone());return res})))});
