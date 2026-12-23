/* ===== v204 : photos dans Supabase Storage (bucket « photos »). Le cloud ne garde que des références « sbimg:<empreinte> » ; sur le téléphone les photos restent entières, rien ne change pour le reste de l'app ===== */
const PHR='sbimg:',isRef=v=>typeof v==='string'&&v.length===38&&/^sbimg:[0-9a-f]{32}$/.test(v),isPh=v=>typeof v==='string'&&v.length>200&&v.startsWith('data:image/');
const PH={h:new Map(),off:0,err:''};
const phWalk=(v,f)=>typeof v==='string'?f(v):Array.isArray(v)?v.map(x=>phWalk(x,f)):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).map(k=>[k,phWalk(v[k],f)])):v;
const phList=(v,t,L)=>{L=L||new Set();if(typeof v==='string'){if(t(v))L.add(v)}else if(v&&typeof v==='object')for(const k in v)phList(v[k],t,L);return L};
async function sbUid(){const t=await sbTok();return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}
async function phHash(s){let h=PH.h.get(s);if(h)return h;const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));h=[...new Uint8Array(b)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('');PH.h.set(s,h);return h}
async function pool(L,n,f){L=[...L];let i=0;await Promise.all([...Array(Math.min(n,L.length))].map(async()=>{while(i<L.length)await f(L[i++])}))}
const phUpGet=uid=>{try{const j=JSON.parse(localStorage.getItem('oss-phup')||'null');return new Set(j&&j.u===uid?j.l:[])}catch(e){return new Set()}};
const phUpSet=(uid,S)=>{try{localStorage.setItem('oss-phup',JSON.stringify({u:uid,l:[...S]}))}catch(e){}};
async function phPut(uid,h,s){
const m=/^data:([^;,]+);base64,/.exec(s);let body,ct;
if(m){const b=atob(s.slice(m[0].length)),u=new Uint8Array(b.length);for(let j=0;j<b.length;j++)u[j]=b.charCodeAt(j);body=new Blob([u],{type:m[1]});ct=m[1]}else{body=s;ct='text/plain'}
const tk=await sbTok(),r=await fetch(SB.url+'/storage/v1/object/photos/'+uid+'/'+h,{method:'POST',headers:{apikey:SB.key,Authorization:'Bearer '+tk,'Content-Type':ct},body});
if(r.ok)return;const t=await r.text().catch(()=>'');if(r.status===409||/Duplicate|already exists/i.test(t))return;throw {code:r.status,txt:t}}
async function phGet(uid,h){
const tk=await sbTok(),r=await fetch(SB.url+'/storage/v1/object/authenticated/photos/'+uid+'/'+h,{headers:{apikey:SB.key,Authorization:'Bearer '+tk}});
if(r.status===400||r.status===404)return null;
if(!r.ok)throw {code:r.status,txt:'photo introuvable pour le moment'};
const ct=(r.headers.get('content-type')||'').split(';')[0].trim();let s;
if(!ct.startsWith('image/'))s=await r.text();else{const u=new Uint8Array(await r.arrayBuffer());let b='';for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode.apply(null,u.subarray(i,i+32768));s='data:'+ct+';base64,'+btoa(b)}
PH.h.set(s,h);return s}
/* envoi : chaque nouvelle photo part une seule fois dans le stockage ; si le stockage n'est pas prêt, la photo reste dans la base comme avant */
/* known = empreintes déjà présentes dans la dernière version synchronisée : une photo qui « réapparaît » (restauration d'une copie, photo nettoyée du stockage) est renvoyée même si ce téléphone croit l'avoir déjà envoyée */
async function phKnown(b){if(b===undefined)return null;const K=new Set();for(const s of phList(b,isRef))K.add(s.slice(6));for(const s of phList(b,isPh))K.add(await phHash(s));return K}
async function phOut(d,known){
const L=phList(d,isPh);if(!L.size||Date.now()<PH.off)return d;
const uid=await sbUid(),up=phUpGet(uid),M=new Map();let bad=null;
await pool(L,3,async s=>{if(bad)return;const h=await phHash(s);
if(!up.has(h)||(known&&!known.has(h))){try{await phPut(uid,h,s);up.add(h)}catch(e){if(e instanceof TypeError||(e&&(e.code==='auth'||e.code==='net')))throw e;bad=e;return}}
M.set(s,PHR+h)});
phUpSet(uid,up);
if(bad){PH.off=Date.now()+600000;PH.err='Erreur '+(bad.code||'')+' '+String(bad.txt||'').slice(0,100)}else PH.err='';
return M.size?phWalk(d,s=>M.get(s)||s):d}
/* réception : on remplace chaque référence par la photo (déjà sur le téléphone, ou téléchargée) */
async function phIn(d){
const R=phList(d,isRef);if(!R.size)return d;
const want=new Set([...R].map(s=>s.slice(6))),H=new Map();
for(const s of phList(db,isPh)){const h=await phHash(s);if(want.has(h))H.set(h,s)}
const miss=[...want].filter(h=>!H.has(h));
if(miss.length){const uid=await sbUid();await pool(miss,4,async h=>{const s=await phGet(uid,h);if(s)H.set(h,s)})}
return phWalk(d,s=>isRef(s)&&H.has(s.slice(6))?H.get(s.slice(6)):s)}

/* photo pas encore reçue du cloud : une vignette claire au lieu d'une image cassée (écrans, rapports, impressions) */
const PH_PL='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240"><rect width="320" height="240" rx="16" fill="#e8edf3"/><text x="160" y="108" font-size="52" text-anchor="middle">📷</text><text x="160" y="156" font-size="17" text-anchor="middle" fill="#4b5563" font-family="system-ui,sans-serif">Photo pas encore téléchargée</text><text x="160" y="182" font-size="13" text-anchor="middle" fill="#6b7280" font-family="system-ui,sans-serif">elle arrivera à la prochaine synchronisation</text></svg>');
document.addEventListener('error',e=>{const i=e.target;if(i&&i.tagName==='IMG'&&isRef(i.getAttribute('src')||''))i.src=PH_PL},true);
/* nettoyage du stockage : une fois par semaine, on supprime les photos que plus aucune donnée n'utilise (ni le cloud de chaque espace, ni la corbeille, ni ce téléphone) depuis plus de 30 jours */
async function phStore(method,path,body){const tk=await sbTok(),r=await fetch(SB.url+'/storage/v1/object/'+path,{method,headers:{apikey:SB.key,Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw {code:r.status,txt:await r.text().catch(()=>'')};return r.json().catch(()=>[])}
async function phClean(force){
if(!sess()||!navigator.onLine||!db||mem)return 0;
const K='oss-phcl',last=+LS.g(K)||0;if(!force&&Date.now()-last<7*864e5)return 0;
const uid=await sbUid(),used=new Set(),add=v=>{for(const s of phList(v,isRef))used.add(s.slice(6))};
const st=await sbFetch('state?select=data');st.forEach(r=>add(r.data));
try{(await sbFetch('ws_state?select=data,meta')).forEach(r=>{add(r.data);add(r.meta)})}catch(e){if(!(e&&e.code===404))throw e}
add(db);for(const s of phList(db,isPh))used.add(await phHash(s));
if(!used.size)return 0;
const old=Date.now()-30*864e5,del=[];
for(let off=0;;off+=1000){const L=await phStore('POST','list/photos',{prefix:uid,limit:1000,offset:off,sortBy:{column:'name',order:'asc'}});
L.forEach(o=>{if(o&&o.id&&/^[0-9a-f]{32}$/.test(o.name)&&!used.has(o.name)&&Date.parse(o.created_at||o.updated_at||0)<old)del.push(o.name)});if(L.length<1000)break}
let n=0;for(let i=0;i<del.length;i+=100){const r=await phStore('DELETE','photos',{prefixes:del.slice(i,i+100).map(h=>uid+'/'+h)});n+=Array.isArray(r)?r.length:0}
if(n){const up=phUpGet(uid);del.forEach(h=>up.delete(h));phUpSet(uid,up)}
LS.s(K,String(Date.now()));return n}
