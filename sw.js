const C='hse-cache-v253';
const F=['./','index.html','manifest.webmanifest','eagle-192.png','eagle-512.png','eagle-maskable-512.png','base.webp','eyes_closed.webp','mouth_closed.webp','mouth_open.webp','wave_up.webp','wave_down.webp','think.webp','worry.webp','cheer.webp','wink.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
/* Alfred (autre application, même adresse web) partage ce stockage : on n’efface que les anciennes versions d’OSS */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hse-cache-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* réseau d'abord, mais si le réseau traîne plus de 3 s (signal faible) on ouvre la copie du téléphone ; la nouvelle version continue de se télécharger pour la prochaine ouverture. Les adresses avec « ? » (vérification de mise à jour) ne sont pas gardées en cache */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
const u=new URL(e.request.url);
const net=fetch(e.request).then(n=>{if(n&&n.ok&&!u.search){const cp=n.clone();return caches.open(C).then(c=>c.put(e.request,cp)).then(()=>n,()=>n)}return n});
e.waitUntil(net.catch(()=>{}));
e.respondWith((u.search?Promise.resolve():caches.match(e.request)).then(hit=>{const fb=()=>Promise.resolve(hit||caches.match('index.html'));if(!hit&&e.request.mode!=='navigate')return net.catch(fb);
return new Promise(ok=>{let done=false;const t=setTimeout(()=>{if(!done){done=true;fb().then(r=>ok(r||net))}},3000);
net.then(n=>{if(!done){done=true;clearTimeout(t);ok(n)}},()=>{if(!done){done=true;clearTimeout(t);fb().then(r=>ok(r||Response.error()))}})})}))});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
/* v228 : brief du matin même application fermée. L'application prépare les messages (IndexedDB « oss-nt », clé « plan ») ; Chrome réveille ce fichier de temps en temps (periodicsync) et on affiche le brief du jour une seule fois, après l'heure choisie */
const ntDb=()=>new Promise((ok,ko)=>{const r=indexedDB.open('oss-nt',1);r.onupgradeneeded=()=>{try{r.result.createObjectStore('k')}catch(_){}};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const ntOp=(d,mode,fn)=>new Promise((ok,ko)=>{const t=d.transaction('k',mode),q=fn(t.objectStore('k'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>ko(t.error)});
async function ntBrief(){const d=await ntDb();try{const p=await ntOp(d,'readonly',s=>s.get('plan'));if(!p||!p.on)return;const n=new Date(),z=v=>String(v).padStart(2,'0'),t=n.getFullYear()+'-'+z(n.getMonth()+1)+'-'+z(n.getDate()),hm=z(n.getHours())+':'+z(n.getMinutes());
if(hm<(p.time||'08:00'))return;if(await ntOp(d,'readonly',s=>s.get('shown'))===t)return;const x=(p.days||{})[t];if(!x)return;
await ntOp(d,'readwrite',s=>s.put(t,'shown'));await self.registration.showNotification(x.t,{body:x.b,tag:'oss-brief',icon:'eagle-192.png',badge:'eagle-192.png',lang:'fr'})}finally{d.close()}}
self.addEventListener('periodicsync',e=>{if(e.tag==='oss-brief')e.waitUntil(ntBrief().catch(()=>{}))});
