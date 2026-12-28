/* ===== corbeille et journal ===== */
const TRK=['ec','am','mat','nt','tk','pr','tw','inc','asp','sim','fm','pdp','scn'],TRL={scn:'Document',pdp:'Plan de prévention',sim:'Simulation',fm:'Formation',asp:'Aspect environnemental',inc:'Incident',tw:'Travaux',ec:'Écart',am:'Amélioration',mat:'Équipement',nt:'Note',tk:'Tâche',pr:'Mesure de pression'};
function trashPurge(){if(!db.trash)return;const lim=Date.now()-30*864e5;db.trash=db.trash.filter(r=>r.ts>lim)}
function trashSnap(){const o={};TRK.forEach(k=>o[k]=(db[k]||[]).slice());return o}
function trashDiff(b){TRK.forEach(k=>{(b[k]||[]).forEach(x=>{if(!(db[k]||[]).includes(x))(db.trash=db.trash||[]).unshift({k,ts:Date.now(),x})})});trashPurge()}
function logAdd(a){(db.log=db.log||[]).unshift({ts:Date.now(),a});if(db.log.length>300)db.log.length=300}
const lbl=(k,x)=>k==='scn'?x.t:k==='pdp'?x.id+' · '+(x.ent||''):k==='sim'||k==='fm'?x.id+' · '+(x.typ||''):k==='asp'?x.id+' · '+(x.asp||'').slice(0,50):k==='inc'?x.id+' · '+x.typ:k==='tw'?twBn(x)+' · '+x.svc:k==='ec'||k==='am'?x.id+' · '+(x.desc||'').slice(0,50):k==='mat'?x.t+' n° '+x.n:k==='nt'?(x.t||'').slice(0,50):k==='tk'?x.t:'Pression '+x.v+' bar '+x.d;
function trashDlg(){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'🗑 Corbeille'));d.appendChild(el('p','meta','Les éléments supprimés restent 30 jours. Touchez « Restaurer » pour les récupérer.'));
trashPurge();const L=db.trash||[];
if(!L.length)d.appendChild(el('p','meta','La corbeille est vide.'));
L.forEach(r=>{const c=el('div','cl'),tx=el('div');tx.append(el('b',null,TRL[r.k]),el('small',null,lbl(r.k,r.x)+' · supprimé le '+new Date(r.ts).toLocaleDateString('fr-FR')));
const b=el('button','btn sm','Restaurer');b.onclick=()=>{(db[r.k]=db[r.k]||[]).unshift(r.x);db.trash=db.trash.filter(z=>z!==r);logAdd('Restauré · '+TRL[r.k]+' '+lbl(r.k,r.x));save();trashDlg();render()};c.append(tx,b);d.appendChild(c)});
const r=el('div','row'),no=el('button','btn','Fermer');no.onclick=()=>d.close();r.appendChild(no);d.appendChild(r);if(!d.open)d.showModal()}
function logDlg(){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'📜 Journal des modifications'));
const L=db.log||[];if(!L.length)d.appendChild(el('p','meta','Aucune modification enregistrée.'));
L.slice(0,80).forEach(r=>{const c=el('div','cl'),tx=el('div');tx.append(el('b',null,r.a),el('small',null,new Date(r.ts).toLocaleString('fr-FR')));c.appendChild(tx);d.appendChild(c)});
const r=el('div','row'),no=el('button','btn','Fermer');no.onclick=()=>d.close();r.appendChild(no);d.appendChild(r);if(!d.open)d.showModal()}
