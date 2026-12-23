/* ===== v76 : ISO 45001 — incidents + hiérarchie des mesures ===== */
const HC=['1 · Élimination','2 · Substitution','3 · Protection collective','4 · Mesure administrative','5 · EPI'],HCC=['#17a673','#4aa86b','#2383e2','#e08a1e','#e03b3b'];
const INCT=[['Accident avec arrêt','🚑','#e03b3b'],['Accident sans arrêt','🩹','#e08a1e'],['Soin bénin','💊','#c99a00'],['Quasi-accident','👀','#2383e2'],['Maladie professionnelle','🫁','#8a5cc2'],['Dégât matériel','🔧','#7a7a7a'],['Déversement / pollution','🛢','#2a9d8f']];
const incAll=()=>db.inc||(db.inc=[]),incT=n=>INCT.find(t=>t[0]===n)||INCT[3],incAcc=x=>x.typ==='Accident avec arrêt'||x.typ==='Accident sans arrêt';
function incStats(){const A=incAll(),cm=today().slice(0,7),acc=A.filter(incAcc).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),ty={};A.forEach(x=>{ty[x.typ]=(ty[x.typ]||0)+1});
return {n:A.length,op:A.filter(x=>x.st!=='done').length,cm:A.filter(x=>(x.date||'').slice(0,7)===cm).length,qam:A.filter(x=>x.typ==='Quasi-accident'&&(x.date||'').slice(0,7)===cm).length,acc:acc.length,sans:(acc.find(x=>/^\d{4}-\d{2}-\d{2}/.test(x.date||''))||{}).date?Math.max(0,dAgo(acc.find(x=>/^\d{4}-\d{2}-\d{2}/.test(x.date||'')).date)):(acc.length?0:null),jr:A.reduce((s,x)=>s+(+x.jr||0),0),ty}}
function hcStats(){const c=[0,0,0,0,0];[...db.ec,...db.am,...incAll()].forEach(x=>{const i=HC.indexOf(x.hc);if(i>=0)c[i]++});return {c,n:c.reduce((a,b)=>a+b,0)}}
function incForm(x,pre){
const base=x||Object.assign({date:today(),heure:nowT(),st:'open'},pre||{}),cs=base.cs||[],v=Object.assign({},base);for(let i=0;i<5;i++)v['w'+(i+1)]=cs[i]||'';
const W=n=>({k:'w'+n,l:'Pourquoi ? ('+n+')'});
openForm({title:x?'Modifier l’incident '+x.id:'🚨 Nouvel incident',req:'desc',v,
fields:[{k:'date',l:'Date',t:'date',h:'📍 Quand et où ?'},{k:'heure',l:'Heure',t:'time'},{k:'z',l:'Zone',t:'zone'},{k:'loc',l:'Emplacement précis — facultatif'},
{k:'typ',l:'Type d’événement',t:'select',p:'— Choisir —',o:INCT.map(t=>t[0]),h:'🚨 Quoi ?',tip:'Quasi-accident = ما وقعت حتى إصابة ولكن كانت قريبة. التصريح بيه هو أحسن وقاية.'},
{k:'desc',l:'Que s’est-il passé ?',t:'area',mic:1},
{k:'dm',l:'Domaine',t:'select',o:['SST','Environnement'],h:'🌿 Domaine et impact environnemental',tip:'إيلا كان تسرب، تلوث أو نفايات، اختار Environnement وعمر الحقول لتحت.'},{k:'prod',l:'Produit concerné (huile, solvant, eau usée…) — si environnement'},{k:'qte',l:'Quantité estimée (L, kg…)'},{k:'mil',l:'Milieu atteint',t:'select',p:'— Choisir —',o:['Sol','Eau / égout','Air','Rien : retenu / contenu']},
{k:'vic',l:'Personne concernée (nom) — facultatif',h:'👤 Qui ?'},{k:'fn',l:'Fonction / service'},{k:'jr',l:'Jours d’arrêt (si accident avec arrêt)',t:'num'},
Object.assign(W(1),{h:'🔎 Analyse des causes : 5 pourquoi',tip:'سول «علاش؟» على الحادث، وعاود السؤال على كل جواب، حتى توصل للسبب الحقيقي (5 مرات تقريبا).'}),W(2),W(3),W(4),W(5),
{k:'rc',l:'Cause racine',t:'area'},
{k:'act',l:'Action corrective / préventive',t:'area',mic:1,h:'🛠 Que faire ?'},{k:'hc',l:'Hiérarchie de la mesure',t:'select',p:'— Choisir —',o:HC,tip:'الأفضل: 1 حيد الخطر نهائيا. EPI هو آخر حل.'},{k:'resp',l:'Responsable',t:'resp'},{k:'ech',l:'Échéance',t:'date'}],
check:v=>!v.typ?'Choisissez le type d’événement.':'',
save:v=>{if(v.typ==='Déversement / pollution'&&!v.dm)v.dm='Environnement';v.cs=[1,2,3,4,5].map(i=>(v['w'+i]||'').trim()).filter(Boolean);for(let i=1;i<=5;i++)delete v['w'+i];
if(x)Object.assign(x,v);else{db.s.inc=(db.s.inc||0)+1;v.id='INC-'+String(db.s.inc).padStart(3,'0');v.st=v.st||'open';incAll().unshift(v);logAdd('Incident · '+v.typ)}},
extra:base.st==='done'?{l:'Rouvrir',f:v=>{v.st='open';v.dd=''}}:{l:'✔ Clôturer',f:v=>{v.st='done';v.dd=today();setTimeout(ossyWin,400)}},
del:x?()=>{db.inc=incAll().filter(i=>i!==x)}:null})}
function incTxt(x){const L=['*Incident '+x.id+' — '+x.typ+'*','Date : '+dq(x.date)+(x.heure?' à '+x.heure:'')];
if(x.z||x.mch)L.push('Lieu : '+[x.z,x.mch].filter(Boolean).join(' · '));if(x.vic)L.push('Personne concernée : '+x.vic);
if(x.dm==='Environnement')L.push('Impact environnemental : '+[x.prod,x.qte,x.mil].filter(Boolean).join(' · '));
L.push('Description : '+(x.desc||''));
if((x.cs||[]).length)L.push('Analyse (5 pourquoi) : '+x.cs.join(' → '));if(x.rc)L.push('Cause racine : '+x.rc);
if(x.act)L.push('Action corrective : '+x.act);if(x.hc)L.push('Niveau de maîtrise : '+x.hc.slice(4));if(x.resp)L.push('Responsable : '+x.resp);
return L.join('\n')}
function viewInc(m){
const s=S.inc||(S.inc={tab:'open',q:'',f:''}),A=incAll(),I=incStats(),op=A.filter(x=>x.st!=='done'),dn=A.filter(x=>x.st==='done');
m.appendChild(el('div','sub','Incidents : accidents, soins, quasi-accidents. Analyse des causes (5 pourquoi) et action corrective.'));
{const k=el('div','kpis'),K=(n,l,sb,bad)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));return c};
k.append(K(I.sans==null?'🏆':I.sans+' j','Sans accident',I.sans==null?'aucun accident enregistré':'depuis le dernier accident',false),K(I.op,'Incidents ouverts',I.n+' au total',I.op>0),K(I.cm,'Ce mois',I.qam+' quasi-accident(s)',false),K(I.jr,'Jours d’arrêt','cumul enregistré',I.jr>0));m.appendChild(k)}
const tabs=el('div','tabs');[['open','En cours ('+op.length+')'],['done','Clôturés ('+dn.length+')']].forEach(([v,t])=>{const b=el('button','chip'+(s.tab===v?' on':''),t);b.onclick=()=>{s.tab=v;render()};tabs.appendChild(b)});
const bar=el('div','bar'),q=el('input');q.type='search';q.placeholder='Rechercher…';q.value=s.q;bar.appendChild(q);
const fc=el('div','chips q qf');[['','Tous'],['env','🌿 Environnement'],...INCT.map(t=>[t[0],t[1]+' '+t[0]])].forEach(([v,l])=>{const b=el('button',(s.f||'')===v?'on':'',l);b.type='button';b.onclick=()=>{s.f=v;render()};fc.appendChild(b)});
const box=el('div','list');m.append(tabs,bar,fc,box);
const draw=()=>{const w=s.q.toLowerCase(),rows=(s.tab==='open'?op:dn).filter(x=>(!w||[x.id,x.z,mchOf(x),x.vic,x.desc,x.typ,x.act].join(' ').toLowerCase().includes(w))&&(!s.f||(s.f==='env'?(x.dm==='Environnement'||x.typ==='Déversement / pollution'):x.typ===s.f)));box.innerHTML='';
if(!rows.length){box.appendChild(s.tab==='open'?emptyBox('Aucun incident en cours. Si tu vois un quasi-accident, déclare-le ici.','＋ Déclarer',()=>incForm()):emptyBox('Aucun incident clôturé pour le moment.'));return}
rows.forEach(x=>{const T=incT(x.typ),c=el('div','item'+(x.st==='done'?' done':''));c.style.borderLeft='5px solid '+T[2];
const h=el('div');h.append(el('b',null,x.id+' '));const tb=el('span','badge',T[1]+' '+x.typ);tb.style.cssText='background:'+T[2]+';color:#fff';h.appendChild(tb);if(x.st==='done')h.appendChild(el('span','badge sok','Clôturé le '+frs(x.dd)));c.appendChild(h);
c.appendChild(cps([x.date&&'📅 '+frs(x.date)+(x.heure?' · '+x.heure:''),x.z&&'🏭 '+x.z,x.mch&&'⚙️ '+x.mch,x.vic&&'👤 '+x.vic+(x.fn?' ('+x.fn+')':''),+x.jr&&'🛌 '+x.jr+' j d’arrêt']));
if(x.dm==='Environnement'){const ev=[x.prod,x.qte,x.mil].filter(Boolean).join(' · ');c.appendChild(cps(['🌿 Environnement'+(ev?' · '+ev:'')]))}
c.appendChild(el('div','desc',x.desc));
if((x.cs||[]).length)c.appendChild(el('div','note','🔎 5 pourquoi : '+x.cs.join(' → ')));
if(x.rc)c.appendChild(el('div','note','Cause racine : '+x.rc));
if(x.act)c.appendChild(el('div','note','Action : '+x.act));
{const mt=[x.resp&&'👤 '+x.resp,x.hc&&'🛡 '+x.hc.slice(4),x.ech&&'⏰ '+frs(x.ech)];if(mt.filter(Boolean).length)c.appendChild(cps(mt))}
{const rw=el('div','mini');rw.style.marginTop='8px';
if(x.ec)rw.appendChild(el('span','badge sok','✔ Écart '+x.ec));else{const pb=el('button','btn sm','➡ Plan d’action');pb.onclick=ev=>{ev.stopPropagation();trForm('ec',null,{desc:'Suite à '+x.id+' : '+(x.desc||'').slice(0,160),z:x.z,act:x.act,resp:x.resp,ech:x.ech,hc:x.hc,dm:x.dm,src:'Incident '+x.id,_after:v=>{x.ec=v.id}})};rw.appendChild(pb)}
const sb=el('button','btn sm','📤 Partager');sb.onclick=ev=>{ev.stopPropagation();shareIt(incTxt(x))};rw.appendChild(sb);c.appendChild(rw)}
c.onclick=()=>{if(c._sw)return;incForm(x)};
box.appendChild(swipeItem(c,{ra:x.st==='done'?'↺ Rouvrir':'✔ Clôturer',la:'🗑 Supprimer',
right:()=>{const was=x.st,wd=x.dd;if(was==='done'){x.st='open';x.dd=''}else{x.st='done';x.dd=today();setTimeout(ossyWin,300)}save();render();undoBar(was==='done'?'Rouvert':'Clôturé',()=>{x.st=was;x.dd=wd||''})},
left:()=>{const b=trashSnap(),i=incAll().indexOf(x);db.inc=incAll().filter(q=>q!==x);trashDiff(b);save();render();undoBar('Supprimé',()=>{incAll().splice(Math.min(i,incAll().length),0,x);db.trash=(db.trash||[]).filter(q=>q.x!==x)})}}))})};
q.oninput=()=>{s.q=q.value;draw()};draw()}
function hcDash(m){const h=hcStats(),c=card('Hiérarchie des mesures',null);
if(!h.n)c.appendChild(el('div','meta','Aucune mesure classée. Choisissez la hiérarchie dans les écarts et les incidents (ISO 45001).'));
else{c.appendChild(el('div','meta','Mesures classées : '+h.n+' · plus c’est haut, plus c’est efficace'));c.appendChild(chartH(HC.map((l,i)=>({l:l.slice(4),v:h.c[i],c:HCC[i]})),'Hiérarchie des mesures'))}
m.appendChild(c)}
function incDash(m){const I=incStats();m.appendChild(el('div','dgh','🚨 Incidents'));
const k=el('div','kpis'),K=(n,l,sb,bad)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));c.onclick=()=>goto_('inc');return c};
k.append(K(I.sans==null?'🏆':I.sans+' j','Sans accident',I.sans==null?'aucun accident':'depuis le dernier',false),K(I.op,'Incidents ouverts',I.n+' au total',I.op>0),K(I.cm,'Ce mois',I.qam+' quasi-accident(s)',false),K(I.jr,'Jours d’arrêt','cumul',I.jr>0));m.appendChild(k);
const c=card('Incidents : analyse',null);if(!I.n)c.appendChild(el('div','meta','Aucun incident enregistré.'));else c.appendChild(chartH(INCT.filter(t=>I.ty[t[0]]).map(t=>({l:t[1]+' '+t[0],v:I.ty[t[0]],c:t[2]})),'Incidents par type'));
c.onclick=()=>goto_('inc');c.style.cursor='pointer';m.appendChild(c)}
