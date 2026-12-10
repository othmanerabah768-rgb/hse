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
async function phOut(d){
const L=phList(d,isPh);if(!L.size||Date.now()<PH.off)return d;
const uid=await sbUid(),up=phUpGet(uid),M=new Map();let bad=null;
await pool(L,3,async s=>{if(bad)return;const h=await phHash(s);
if(!up.has(h)){try{await phPut(uid,h,s);up.add(h)}catch(e){if(e instanceof TypeError||(e&&(e.code==='auth'||e.code==='net')))throw e;bad=e;return}}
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
