const C='hse-cache-v216';
const F=['./','index.html','manifest.webmanifest','eagle-192.png','eagle-512.png','eagle-maskable-512.png','base.webp','eyes_closed.webp','mouth_closed.webp','mouth_open.webp','wave_up.webp','wave_down.webp','think.webp','worry.webp','cheer.webp','wink.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* réseau d'abord, mais si le réseau traîne plus de 3 s (signal faible) on ouvre la copie du téléphone ; la nouvelle version continue de se télécharger pour la prochaine ouverture. Les adresses avec « ? » (vérification de mise à jour) ne sont pas gardées en cache */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
const u=new URL(e.request.url);
const net=fetch(e.request).then(n=>{if(n&&n.ok&&!u.search){const cp=n.clone();return caches.open(C).then(c=>c.put(e.request,cp)).then(()=>n,()=>n)}return n});
e.waitUntil(net.catch(()=>{}));
e.respondWith((u.search?Promise.resolve():caches.match(e.request)).then(hit=>{const fb=()=>Promise.resolve(hit||caches.match('index.html'));if(!hit&&e.request.mode!=='navigate')return net.catch(fb);
return new Promise(ok=>{let done=false;const t=setTimeout(()=>{if(!done){done=true;fb().then(r=>ok(r||net))}},3000);
net.then(n=>{if(!done){done=true;clearTimeout(t);ok(n)}},()=>{if(!done){done=true;clearTimeout(t);fb().then(r=>ok(r||Response.error()))}})})}))});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
