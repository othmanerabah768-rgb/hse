/* ===== v126 : protection des données ===== */
const SNAPDB='hse-snap'+(WSID==='main'?'':'-'+WSID);
/* v2 : les photos des copies sont rangées une seule fois dans « p » (clé = empreinte) ; chaque copie ne garde que des références, au lieu de 7 copies de chaque photo */
const snapIdb=()=>new Promise((ok,ko)=>{const q=indexedDB.open(SNAPDB,2);q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains('s'))d.createObjectStore('s',{keyPath:'k'});if(!d.objectStoreNames.contains('p'))d.createObjectStore('p')};q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>d.close();ok(d)};q.onerror=()=>ko(q.error);q.onblocked=()=>ko(new Error('blocked'))});
const idbReq=q=>new Promise((ok,ko)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
async function snapAll(){try{const d=await snapIdb();return await new Promise(ok=>{const q=d.transaction('s').objectStore('s').getAll();q.onsuccess=()=>ok((q.result||[]).sort((a,b)=>b.t-a.t));q.onerror=()=>ok([])})}catch(_){return []}}
async function snapPut(k,o,tag){if(typeof o==='string')o=JSON.parse(o);const d=await snapIdb();
const P=new Map();for(const x of phList(o,isPh))P.set(x,await phHash(x));
const js=JSON.stringify(P.size?phWalk(o,x=>P.has(x)?PHR+P.get(x):x):o);
const have=new Set(await idbReq(d.transaction('p').objectStore('p').getAllKeys()));
await new Promise((ok,ko)=>{const t=d.transaction(['s','p'],'readwrite');t.objectStore('s').put({k,t:Date.now(),tag:tag||'auto',n:js.length,np:P.size,ph:1,js});P.forEach((h,x)=>{if(!have.has(h)){t.objectStore('p').put(x,h);have.add(h)}});t.oncomplete=ok;t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error||new Error('abort'))});
const all=await snapAll(),keep=all.filter(x=>x.tag==='auto').slice(0,7).map(x=>x.k).concat(all.filter(x=>x.tag!=='auto').slice(0,2).map(x=>x.k)),del=all.filter(x=>!keep.includes(x.k));
const used=new Set();all.forEach(x=>{if(keep.includes(x.k)&&x.ph)for(const r of phList(JSON.parse(x.js),isRef))used.add(r.slice(6))});
const delP=[...have].filter(h=>!used.has(h));
if(del.length||delP.length)await new Promise(ok=>{const t=d.transaction(['s','p'],'readwrite');del.forEach(x=>t.objectStore('s').delete(x.k));delP.forEach(h=>t.objectStore('p').delete(h));t.oncomplete=ok;t.onerror=ok;t.onabort=ok})}
/* copie → données : on remet les photos rangées à part (les références introuvables seront complétées par le cloud) */
async function snapData(x){const o=JSON.parse(x.js);if(!x.ph)return o;const d=await snapIdb(),st=d.transaction('p').objectStore('p'),H=new Map();
await Promise.all([...phList(o,isRef)].map(r=>idbReq(st.get(r.slice(6))).then(v=>{if(v)H.set(r,v)},()=>{})));
return phWalk(o,v=>H.get(v)||v)}
let _snT=0;async function snapMaybe(force){try{if(!db||mem||!(db.ec.length+db.am.length+db.mat.length))return;const day=today();if(!force&&LS.g('oss-snd')===day)return;if(force&&Date.now()-_snT<3e5)return;_snT=Date.now();await snapPut('auto-'+day,db,'auto');LS.s('oss-snd',day)}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)snapMaybe(true)});
const bkName=()=>'hse-sauvegarde-'+(WSC.main?'':COMP.replace(/[^A-Za-z0-9]+/g,'-')+'-')+today()+'.json';
async function shareBackup(then){const js=JSON.stringify(db),nm=bkName();let f=null,ok=false;
for(const ty of ['application/json','text/plain']){try{const x=new File([js],nm,{type:ty});if(navigator.canShare&&navigator.canShare({files:[x]})){f=x;break}}catch(_){}}
if(f){try{await navigator.share({files:[f],title:'Sauvegarde OSS · '+COMP});ok=true}catch(e){if(e&&e.name==='AbortError')return}}
if(!ok){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([js],{type:'application/json'}));a.download=nm;document.body.appendChild(a);a.click();a.remove();ok=true}catch(e){info('Sauvegarde impossible.');return}}
LS.s('oss-lb',String(Date.now()));toast(f?'Sauvegarde envoyée ✅':'Sauvegarde enregistrée ✅');if(then)then()}
function snapList(box,close){snapAll().then(L=>{box.innerHTML='';if(!L.length){box.appendChild(stRow('🕓','Aucune copie pour l’instant','La première sera créée automatiquement',null,STC.cloud));return}
L.forEach(x=>{const dt=new Date(x.t),lab=(x.tag==='auto'?'':'↩ Avant restauration · ')+dt.toLocaleDateString('fr-FR',{weekday:'short',day:'2-digit',month:'short'})+' · '+dt.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
box.appendChild(stAct(x.tag==='auto'?'🕓':'↩️',lab,Math.round(x.n/1024)+' Ko'+(x.np?' + '+x.np+' photo'+(x.np>1?'s':''):'')+' · toucher pour restaurer',()=>ask('Restaurer cette copie ? Vos données actuelles seront remplacées (une copie de sécurité est gardée).',async()=>{try{const nd=await snapData(x);await snapPut('avant-'+Date.now(),db,'avant');db=nd;ensureIds();await save();$('#dlg').close();render();toast('Copie restaurée ✅')}catch(e){info('Restauration impossible.')}},'Restaurer'),STC.cloud))})})}
