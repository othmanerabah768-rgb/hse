/* ===== v204 : chaque espace de travail a sa propre ligne dans la table ws_state (l'espace principal reste dans state) ===== */
const SBT=WSC.main?'state':'ws_state',SBF=WSC.main?'':'&ws=eq.'+encodeURIComponent(WSID);
const wsMeta=()=>({name:WSC.name,col:WSC.col,logo:WSC.logo||'',anim:WSC.anim||['',''],resp:WSC.resp||['',''],zones:WSC.zones||[],ria:WSC.ria||[]});
const wsDelGet=()=>{try{return JSON.parse(localStorage.getItem('oss-wsdel')||'[]')}catch(e){return []}};
function wsDelCloud(id){try{localStorage.setItem('oss-wsdel',JSON.stringify(wsDelGet().concat(id)))}catch(e){}
if(sess())sbFetch('ws_state?ws=eq.'+encodeURIComponent(id)+'&select=ws',{method:'DELETE',headers:{Prefer:'return=representation'}}).catch(()=>{})}
/* les espaces créés sur un autre téléphone apparaissent ici */
async function wsPull(){try{const rows=await sbFetch('ws_state?select=ws,meta'),del=wsDelGet();let n=[];
for(const r of rows){if(!r.ws||!r.meta||!r.meta.name||del.includes(r.ws)||WSR.list.find(w=>w.id===r.ws))continue;
const m=await phIn(r.meta);WSR.list.push(Object.assign({id:r.ws},m));n.push(m.name)}
if(n.length&&wsSave())toast('☁ Espace reçu du cloud : '+n.join(', '))}catch(e){}}
/* envoi : PATCH conditionnel (seulement si le cloud n'a pas changé depuis raw), sinon on recommence en fusionnant */
async function cloudUp(raw){
const lm0=lmGet(),snap=JSON.parse(JSON.stringify(db)),known=raw==null?null:await phKnown(await baseGet()),o={data:await phOut(snap,known),updated_at:new Date().toISOString()};
if(!WSC.main){o.ws=WSID;o.meta=await phOut(wsMeta())}
const body=JSON.stringify(o);
const rows=raw==null?await sbFetch(SBT+'?on_conflict='+(WSC.main?'owner':'owner,ws')+'&select=updated_at',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body})
:await sbFetch(SBT+'?updated_at=eq.'+encodeURIComponent(raw)+SBF+'&select=updated_at',{method:'PATCH',headers:{Prefer:'return=representation'},body});
if(!rows.length)return false;
const t=Date.parse(rows[0].updated_at);LS.s('oss-ls',String(t));LS.s('oss-lm',String(lmGet()!==lm0?t+1:t));await baseSet(t,snap);return true}
/* réception : si ce téléphone a des modifications non envoyées, on fusionne au lieu d'écraser */
async function cloudDown(){
const base=await baseGet(),rows=await sbFetch(SBT+'?select=data,updated_at'+SBF);if(!rows.length)return false;
const rd=await phIn(rows[0].data),t=Date.parse(rows[0].updated_at);
await baseSet(t,JSON.parse(JSON.stringify(rd)));
SY.busy=true;try{const dirty=lmGet()>lsGet();
db=dirty?mrgDb(base,db,rd):rd;ensureIds();db.s=db.s||{ec:db.ec.length,am:db.am.length};
LS.s('oss-ls',String(t));LS.s('oss-lm',String(dirty?t+1:t));await save()}finally{SY.busy=false}
render();return true}
async function syncNow(){
if(!sess()||!db||mem){return}
if(SY.run)return;SY.run=true;clearTimeout(SY.t);
try{
setSt('sync');
if(!navigator.onLine)throw {code:'net'};
if(!lsGet()&&!lmGet())LS.s('oss-lm',String(Date.now()));
for(let n=0;;n++){
if(n>4)throw {code:'',txt:'le cloud change sans arrêt, nouvel essai automatique bientôt.'};
const meta=await sbFetch(SBT+'?select=updated_at'+SBF);
if(!meta.length){await cloudUp(null);break}
const raw=meta[0].updated_at,cl=Date.parse(raw);
if(cl>lsGet()){await cloudDown();continue}
if(lmGet()>lsGet()){if(await cloudUp(raw))break;continue}
if(LS.g('oss-bt')!==String(lsGet())){const t=lsGet(),snap=JSON.parse(JSON.stringify(db));await baseSet(t,snap);if(lsGet()===t)LS.s('oss-bt',String(t))}
break}
{const n0=phList(db,isRef).size;if(n0){const d2=await phIn(db);if(phList(d2,isRef).size<n0){SY.busy=true;try{db=d2;await save()}finally{SY.busy=false}render()}}}
await wsPull();
if(WSC.main)phClean().then(n=>{if(n)toast('🧹 '+n+' ancienne'+(n>1?'s':'')+' photo'+(n>1?'s':'')+' supprimée'+(n>1?'s':'')+' du stockage cloud')}).catch(()=>{});
setSt('ok',(PH.err?'⚠️ Photos pas encore dans le stockage cloud ('+PH.err+'). ':'')+'Dernière synchronisation : '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}));
}catch(e){
if(e&&e.code==='auth')setSt('auth','Reconnectez-vous pour continuer la synchronisation.');
else if(e&&e.code===404&&/ws_state/.test(e.txt||''))setSt('err','Synchronisation des espaces pas encore activée dans Supabase (table ws_state).');
else if(e&&(e.code==='net'||e instanceof TypeError))setSt('net','Pas de connexion : la synchronisation reprendra automatiquement.');
else setSt('err','Erreur '+(e&&e.code||'')+' '+((e&&e.txt)||e&&e.message||'').slice(0,120));
}finally{SY.run=false;if(SY.st==='ok'&&lmGet()>lsGet()){clearTimeout(SY.t);SY.t=setTimeout(()=>syncNow(),3000)}}}
const cntPh=o=>{let n=0;const w=v=>{if(typeof v==='string'){if(v.startsWith('data:image')||isRef(v))n++}else if(v&&typeof v==='object')Object.values(v).forEach(w)};w(o);return n};
const dsum=d=>({mat:(d.mat||[]).length,ec:(d.ec||[]).length,am:(d.am||[]).length,nt:(d.nt||[]).length,pr:(d.pr||[]).length,ph:cntPh(d),kb:Math.round(JSON.stringify(d).length/1024)});
async function cloudCheck(out){
out.textContent='Vérification…';
try{if(!navigator.onLine)throw new Error('Pas de connexion internet.');
const rows=await sbFetch(SBT+'?select=data,updated_at'+SBF);
if(!rows.length){out.textContent='Aucune sauvegarde dans le cloud pour le moment. Touchez « Synchroniser maintenant ».';return}
const a=dsum(db),b=dsum(rows[0].data),L=[['Équipements','mat'],['Écarts','ec'],['Améliorations','am'],['Notes','nt'],['Mesures pression','pr'],['Photos','ph']];
const bad=L.filter(([n,k])=>a[k]!==b[k]);
out.textContent=(bad.length?'⚠️ Différences entre ce téléphone et le cloud :':'✔ Le cloud contient exactement les mêmes données que ce téléphone.')+'\n'+L.map(([n,k])=>n+' : téléphone '+a[k]+' · cloud '+b[k]+(a[k]!==b[k]?'  ⚠️':'')).join('\n')+'\nTaille : téléphone '+a.kb+' Ko · cloud '+b.kb+' Ko (photos à part : '+phList(rows[0].data,isRef).size+' dans le stockage)'+(PH.err?'\n⚠️ Stockage photos : '+PH.err:'')+'\nDernière sauvegarde cloud : '+new Date(rows[0].updated_at).toLocaleString('fr-FR')+(a.kb>6000?'\n⚠️ Les données sont volumineuses ('+Math.round(a.kb/1024)+' Mo) : si la synchronisation échoue, prévenez-moi.':'');
}catch(e){out.textContent='Vérification impossible : '+((e&&(e.message||e.txt||e.code))||'erreur')}}
window.addEventListener('online',()=>syncNow());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syncNow();else if(sess()&&lmGet()>lsGet()){clearTimeout(SY.t);syncNow()}});
setInterval(()=>{if(document.visibilityState==='visible'&&sess())syncNow()},90000);
