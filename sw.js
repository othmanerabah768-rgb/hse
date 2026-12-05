const C='hse-cache-v95';
const F=['./','index.html','manifest.webmanifest','eagle-192.png','eagle-512.png','eagle-maskable-512.png','ossy/base.webp','ossy/eyes_closed.webp','ossy/mouth_closed.webp','ossy/mouth_open.webp','ossy/wave_up.webp','ossy/wave_down.webp','ossy/think.webp','ossy/worry.webp','ossy/cheer.webp','ossy/wink.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(fetch(e.request).then(n=>{if(n&&n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp))}return n}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
