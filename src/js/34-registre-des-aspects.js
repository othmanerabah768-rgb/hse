/* ===== v81 : registre des aspects environnementaux (ISO 14001, 6.1.2) ===== */
const ASPT=6,ASPC=['Normale','Anormale','Urgence'],ASPL=['1 · Faible','2 · Moyenne','3 · Élevée'];
const aspAll=()=>db.asp||(db.asp=[]),aspN=x=>(parseInt(x.g)||0)*(parseInt(x.f)||0),aspSig=x=>aspN(x)>=ASPT,aspCol=x=>aspSig(x)?'#e03b3b':aspN(x)>=3?'#e08a1e':'#2a9d8f';
const ASPX=[['Changement d’huile','Huile usagée','Pollution du sol ou de l’eau'],['Machines et éclairage','Consommation d’électricité','Épuisement des ressources, émissions'],['Production','Chutes de câble / déchets','Déchets à éliminer ou recycler'],['Stockage de produits chimiques','Fuite ou déversement','Pollution du sol ou de l’eau'],['Utilisation d’eau','Consommation d’eau','Épuisement de la ressource'],['Extincteurs et RIA','Eau d’extinction / poudre','Rejet dans le milieu'],['Chariots et camions','Gaz d’échappement','Pollution de l’air'],['Machines bruyantes','Bruit','Gêne pour le voisinage']];
function aspStats(){const A=aspAll(),S_=A.filter(aspSig);return {n:A.length,sig:S_.length,sa:S_.filter(x=>!x.ec).length,ur:A.filter(x=>x.cond==='Urgence').length}}
function aspForm(x,pre){
const af=pre&&pre._after;if(pre){pre=Object.assign({},pre);delete pre._after}
const base=x||Object.assign({cond:'Normale',g:'',f:''},pre||{});
openForm({title:x?'Modifier l’aspect '+x.id:'🌿 Nouvel aspect environnemental',req:'asp',v:Object.assign({},base),
fields:[{k:'z',l:'Zone',t:'zone',h:'📍 Où ?'},{k:'act',l:'Activité (ce que vous faites)',tip:'النشاط: شنو كتدير؟ مثلا «تغيير الزيت» ولا «الإضاءة».',h:'🏭 Quoi ?'},
{k:'asp',l:'Aspect : l’élément qui touche l’environnement (la cause)',tip:'الجانب (aspect) هو السبب: الزيت المستعمل، الكهرباء، النفايات، الضجيج…'},
{k:'imp',l:'Impact : ce qui arrive à l’environnement (la conséquence)',tip:'التأثير (impact) هو النتيجة: تلوث التربة، استنزاف الماء…'},
{k:'cond',l:'Situation',t:'select',o:ASPC,tip:'Normale = خدمة عادية · Anormale = توقف أو صيانة · Urgence = حادث. المعيار كيطلب نفكرو فالتلاتة.'},
{k:'g',l:'Gravité de l’impact',t:'select',p:'— Choisir —',o:ASPL,h:'📊 Évaluation',tip:'3 = تأثير كبير ولا صعب الإصلاح · 1 = تأثير صغير.'},{k:'f',l:'Fréquence',t:'select',p:'— Choisir —',o:ASPL,tip:'3 = كل نهار ولا بزاف · 1 = نادر.'},
{k:'mai',l:'Maîtrise existante (rétention, procédure, formation…)',t:'area',h:'🛡 Maîtrise'},{k:'resp',l:'Responsable',t:'resp'}],
check:v=>!v.g||!v.f?'Choisissez la gravité et la fréquence pour calculer la note.':'',
save:v=>{if(x)Object.assign(x,v);else{db.s.asp=(db.s.asp||0)+1;v.id='ASP-'+String(db.s.asp).padStart(3,'0');aspAll().unshift(v);logAdd('Aspect environnemental · '+(v.asp||'').slice(0,40));if(af)af(v)}},
del:x?()=>{db.asp=aspAll().filter(i=>i!==x)}:null})}
function viewAsp(m){
const s=S.asp||(S.asp={q:'',f:''}),A=aspAll(),I=aspStats();
m.appendChild(el('div','sub','Registre des aspects environnementaux (ISO 14001, 6.1.2) : activité, aspect, impact, note = gravité × fréquence. Note ≥ '+ASPT+' = aspect significatif.'));
{const k=el('div','kpis'),K=(n,l,sb,bad)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));return c};
k.append(K(I.n,'Aspects','dans le registre',false),K(I.sig,'Significatifs','note ≥ '+ASPT,I.sig>0),K(I.sa,'Sans action','significatifs à traiter',I.sa>0),K(I.ur,'Urgence','situations d’urgence',false));m.appendChild(k)}
const bar=el('div','bar'),q=el('input');q.type='search';q.placeholder='Rechercher…';q.value=s.q;bar.appendChild(q);
const fc=el('div','chips q qf');[['','Tous'],['sig','⚠️ Significatifs'],['Anormale','Anormale'],['Urgence','Urgence']].forEach(([v,l])=>{const b=el('button',(s.f||'')===v?'on':'',l);b.type='button';b.onclick=()=>{s.f=v;render()};fc.appendChild(b)});
const box=el('div','list');m.append(bar,fc,box);
const draw=()=>{const w=s.q.toLowerCase(),rows=A.filter(x=>(!w||[x.id,x.z,x.act,x.asp,x.imp,x.resp].join(' ').toLowerCase().includes(w))&&(!s.f||(s.f==='sig'?aspSig(x):x.cond===s.f))).sort((a,b)=>aspN(b)-aspN(a));box.innerHTML='';
if(!rows.length){box.appendChild(A.length?emptyBox('Aucun résultat.'):emptyBox('Aucun aspect enregistré. Commence par une activité de ton atelier (ex. changement d’huile).','＋ Ajouter',()=>aspForm()));if(!A.length){const ex=el('div','note');ex.appendChild(el('b',null,'Idées pour commencer (exemples) :'));ASPX.slice(0,5).forEach(e=>{const b=el('button','btn sm',e[0]);b.style.cssText='display:block;margin-top:6px;text-align:start';b.onclick=()=>aspForm(null,{act:e[0],asp:e[1],imp:e[2]});ex.appendChild(b)});box.appendChild(ex)}return}
rows.forEach(x=>{const c=el('div','item');c.style.borderLeft='5px solid '+aspCol(x);
const h=el('div');h.append(el('b',null,x.id+' '));const nb=el('span','badge','Note '+aspN(x)+(aspSig(x)?' · Significatif':''));nb.style.cssText='background:'+aspCol(x)+';color:#fff';h.appendChild(nb);if(x.cond&&x.cond!=='Normale'){const cb=el('span','badge',x.cond);cb.style.marginLeft='6px';h.appendChild(cb)}c.appendChild(h);
c.appendChild(cps([x.z&&'🏭 '+x.z,'G'+(parseInt(x.g)||0)+' × F'+(parseInt(x.f)||0),x.resp&&'👤 '+x.resp,x.src&&'🔗 '+x.src]));
c.appendChild(el('div','desc',x.act||''));c.appendChild(el('div','note','Aspect : '+(x.asp||'—')));if(x.imp)c.appendChild(el('div','note','Impact : '+x.imp));if(x.mai)c.appendChild(el('div','note','🛡 '+x.mai));
{const rw=el('div','mini');rw.style.marginTop='8px';if(x.ec)rw.appendChild(el('span','badge sok','✔ Écart '+x.ec));else if(aspSig(x)){const pb=el('button','btn sm','➡ Plan d’action');pb.onclick=ev=>{ev.stopPropagation();trForm('ec',null,{dm:'Environnement',z:x.z,desc:'Aspect environnemental significatif '+x.id+' : '+[x.act,x.asp,x.imp].filter(Boolean).join(' · ').slice(0,200),resp:x.resp,src:'Aspect '+x.id,_after:v=>{x.ec=v.id}})};rw.appendChild(pb)}
if(rw.children.length)c.appendChild(rw)}
c.onclick=()=>{if(c._sw)return;aspForm(x)};
box.appendChild(swipeItem(c,{ra:'✏️ Modifier',la:'🗑 Supprimer',right:()=>{render();aspForm(x)},
left:()=>{const b=trashSnap(),i=aspAll().indexOf(x);db.asp=aspAll().filter(q=>q!==x);trashDiff(b);save();render();undoBar('Supprimé',()=>{aspAll().splice(Math.min(i,aspAll().length),0,x);db.trash=(db.trash||[]).filter(q=>q.x!==x)})}}))})};
q.oninput=()=>{s.q=q.value;draw()};draw()}
function aspDash(m){const I=aspStats();m.appendChild(el('div','dgh','🌿 Environnement'));
const k=el('div','kpis'),K=(n,l,sb,bad)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));c.onclick=()=>goto_('asp');return c};
const en=db.ec.filter(x=>x.dm==='Environnement'&&x.st!=='done').length,ei=incAll().filter(x=>(x.dm==='Environnement'||x.typ==='Déversement / pollution')&&x.st!=='done').length;
k.append(K(I.sig,'Aspects significatifs','sur '+I.n+' aspects',I.sa>0),K(I.sa,'Sans action','à traiter',I.sa>0),K(en,'Écarts env.','ouverts',en>0),K(ei,'Incidents env.','ouverts',ei>0));m.appendChild(k)}
