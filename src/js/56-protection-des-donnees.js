/* ===== v126 : protection des données ===== */
const SNAPDB='hse-snap'+(WSID==='main'?'':'-'+WSID);
const snapIdb=()=>new Promise((ok,ko)=>{const q=indexedDB.open(SNAPDB,1);q.onupgradeneeded=()=>q.result.createObjectStore('s',{keyPath:'k'});q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
async function snapAll(){try{const d=await snapIdb();return await new Promise(ok=>{const q=d.transaction('s').objectStore('s').getAll();q.onsuccess=()=>ok((q.result||[]).sort((a,b)=>b.t-a.t));q.onerror=()=>ok([])})}catch(_){return []}}
async function snapPut(k,js,tag){const d=await snapIdb();await new Promise((ok,ko)=>{const t=d.transaction('s','readwrite');t.objectStore('s').put({k,t:Date.now(),tag:tag||'auto',n:js.length,js});t.oncomplete=ok;t.onerror=()=>ko(t.error)});
const all=await snapAll(),keep=all.filter(x=>x.tag==='auto').slice(0,7).map(x=>x.k).concat(all.filter(x=>x.tag!=='auto').slice(0,2).map(x=>x.k)),del=all.filter(x=>!keep.includes(x.k));
if(del.length)await new Promise(ok=>{const t=d.transaction('s','readwrite');del.forEach(x=>t.objectStore('s').delete(x.k));t.oncomplete=ok;t.onerror=ok})}
let _snT=0;async function snapMaybe(force){try{if(!db||mem||!(db.ec.length+db.am.length+db.mat.length))return;const day=today();if(!force&&LS.g('oss-snd')===day)return;if(force&&Date.now()-_snT<3e5)return;_snT=Date.now();await snapPut('auto-'+day,JSON.stringify(db),'auto');LS.s('oss-snd',day)}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)snapMaybe(true)});
const bkName=()=>'hse-sauvegarde-'+(WSC.main?'':COMP.replace(/[^A-Za-z0-9]+/g,'-')+'-')+today()+'.json';
async function shareBackup(then){const js=JSON.stringify(db),nm=bkName();let f=null,ok=false;
for(const ty of ['application/json','text/plain']){try{const x=new File([js],nm,{type:ty});if(navigator.canShare&&navigator.canShare({files:[x]})){f=x;break}}catch(_){}}
if(f){try{await navigator.share({files:[f],title:'Sauvegarde OSS · '+COMP});ok=true}catch(e){if(e&&e.name==='AbortError')return}}
if(!ok){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([js],{type:'application/json'}));a.download=nm;document.body.appendChild(a);a.click();a.remove();ok=true}catch(e){info('Sauvegarde impossible.');return}}
LS.s('oss-lb',String(Date.now()));toast(f?'Sauvegarde envoyée ✅':'Sauvegarde enregistrée ✅');if(then)then()}
function snapList(box,close){snapAll().then(L=>{box.innerHTML='';if(!L.length){box.appendChild(stRow('🕓','Aucune copie pour l’instant','La première sera créée automatiquement',null,STC.cloud));return}
L.forEach(x=>{const dt=new Date(x.t),lab=(x.tag==='auto'?'':'↩ Avant restauration · ')+dt.toLocaleDateString('fr-FR',{weekday:'short',day:'2-digit',month:'short'})+' · '+dt.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
box.appendChild(stAct(x.tag==='auto'?'🕓':'↩️',lab,Math.round(x.n/1024)+' Ko · toucher pour restaurer',()=>ask('Restaurer cette copie ? Vos données actuelles seront remplacées (une copie de sécurité est gardée).',async()=>{try{await snapPut('avant-'+Date.now(),JSON.stringify(db),'avant');db=JSON.parse(x.js);ensureIds();await save();$('#dlg').close();render();toast('Copie restaurée ✅')}catch(e){info('Restauration impossible.')}},'Restaurer'),STC.cloud))})})}
