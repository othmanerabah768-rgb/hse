/* ===== v86 : Simulations, Formations, Objectifs (fonction animateur HSE) ===== */
const MOIS=['Janv','Févr','Mars','Avr','Mai','Juin','Juil','Août','Sept','Oct','Nov','Déc'];
const SIMSEED=[['Exercices d’évacuation',[6,7,11,12]],['Incendie citerne de gasoil',[6]],['Incendie installations électriques',[5,9]],['Incendie atelier Menuiserie',[6]],['Incendie engins',[5]],['Incendie magasins de stockage',[6]],['Incendie / Explosion bonbonnes gaz butane et acétylène',[9]],['Incendie / Explosion réservoirs (SILANE, huiles, solvant…)',[9]],['Incendie machines',[3,9]],['Coupure d’électricité',[4]],['Déversement d’un produit chimique',[5,9]],['Blocage de l’ascenseur',[]],['Coupure d’eau (lors d’un incendie)',[1,9]],['Accident grave',[9]],['Apparition d’un malaise',[7]],['Simulation complète de désastre',[]]].map(a=>({n:a[0],m:a[1]}));
const SIMT=SIMSEED.map(a=>a.n),FMT=['Équipe de première intervention','Utilisation des produits chimiques','Évacuation','Seconde intervention'],PTR=['Porte principale magasin A','Porte principale magasin B','Porte principale magasin C'],ORG=['Moi (animateur HSE)','Bureau / externe'];
const simAll=()=>db.sim||(db.sim=[]),fmAll=()=>db.fm||(db.fm=[]);
const simTypes=()=>[...new Set([...SIMT,...(db.simt||[]),...simAll().map(x=>x.typ).filter(Boolean)])],fmTypes=()=>[...new Set([...FMT,...(db.fmt||[]),...fmAll().map(x=>x.typ).filter(Boolean)])];
function pParse(txt){const dir=db.ppl=db.ppl||{};
return String(txt||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{let m='',n='';const s=l.replace(/[;,\t|]+/g,' ').replace(/\s+/g,' '),mm=s.match(/(^|\s)([A-Za-z]{0,3}\d{2,10})(?=\s|$)/);
if(mm){m=mm[2];n=s.replace(mm[2],'').replace(/\s+/g,' ').trim()}else n=s;
if(m&&!n&&dir[m])n=dir[m];if(m&&n)dir[m]=n;
if(!m&&n){const k=Object.keys(dir).find(k=>dir[k].toLowerCase()===n.toLowerCase());if(k)m=k}
return {m,n}})}
const pTxt=a=>(a||[]).map(p=>[p.m,p.n].filter(Boolean).join(' ')).join('\n'),pCnt=x=>(x.part||[]).length||(+x.np||0);
const pField=()=>({k:'ptx',l:'Participants : سطر لكل واحد (matricule + nom). تقدر تلصق اللائحة كاملة',t:'area',hint:val=>{const L=pParse(val),nm=L.filter(p=>!p.m).length;return el('div','meta',L.length+' participant(s)'+(nm?' · '+nm+' بلا matricule':''))}});
const tSec=s=>{s=String(s||'').trim();if(!s)return 0;const m=s.match(/^(\d+)\s*[:'’m]\s*(\d{0,2})/);if(m)return (+m[1])*60+(+m[2]||0);const n=parseFloat(s.replace(',','.'));return isNaN(n)?0:Math.round(n*60)},fSec=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const simPl=()=>db.simpl||(db.simpl=JSON.parse(JSON.stringify(SIMSEED)));
const SIMAL={'évacuation':'Exercices d’évacuation','secours / malaise':'Apparition d’un malaise','déversement / produit chimique':'Déversement d’un produit chimique'};
const simNorm=s=>{s=String(s||'').toLowerCase().replace(/[’']/g,"'").trim();const q=Object.keys(SIMAL).find(k=>k.replace(/[’']/g,"'")===s);return q?SIMAL[q].toLowerCase().replace(/[’']/g,"'"):s};
const simSame=(a,b)=>simNorm(a)===simNorm(b);
const simDone=(n,mi,yr)=>simAll().some(x=>x.st!=='plan'&&(x.date||'').slice(0,4)===yr&&+(x.date||'').slice(5,7)===mi&&simSame(x.typ,n));
function simMonth(){const yr=today().slice(0,4),mi=+today().slice(5,7),L=simPl().filter(r=>r.m.includes(mi));return {L,done:L.filter(r=>simDone(r.n,mi,yr)),todo:L.filter(r=>!simDone(r.n,mi,yr))}}
function simLate(){const yr=today().slice(0,4),mi=+today().slice(5,7),o=[];simPl().forEach(r=>r.m.forEach(m=>{if(m<mi&&!simDone(r.n,m,yr))o.push({n:r.n,m})}));return o}
function simStats(){const A=simAll(),dn=A.filter(x=>x.st!=='plan'),cm=today().slice(0,7),yr=today().slice(0,4);
return {n:dn.length,yr:dn.filter(x=>(x.date||'').slice(0,4)===yr).length,cm:dn.filter(x=>(x.date||'').slice(0,7)===cm).length,last:dn.map(x=>x.date).sort().pop()||'',pl:A.filter(x=>x.st==='plan').length,pm:simMonth().todo.map(r=>r.n).join(', ')}}
function simForm(x,pre){
const base=x||Object.assign({date:today(),heure:nowT(),st:'done',org:ORG[0]},pre||{}),pl=base.st==='plan',v=Object.assign({},base,{ptx:pTxt(base.part)});
const F=[{k:'date',l:pl?'Date prévue':'Date',t:'date',h:'📍 Quand et où ?'}];if(!pl)F.push({k:'heure',l:'Heure',t:'time'});
F.push({k:'z',l:'Site / zone',t:'zone'},{k:'typ',l:'Type de simulation',t:'select',p:'— Choisir —',o:simTypes(),h:'🔁 Quoi ?'},{k:'typ2',l:'Autre type (si absent de la liste)'},{k:'sc',l:'Scénario',t:'area',mic:1});
if(!pl)F.push({k:'org',l:'Réalisée par',t:'select',o:ORG},{k:'pt',l:'Point de rassemblement',t:'select',p:'— Choisir —',o:PTR,h:'🚪 Déroulement'},{k:'tev',l:'Temps d’évacuation (mm:ss)'},{k:'nbe',l:'Personnes évacuées',t:'num'},{k:'dur',l:'Durée totale (minutes)',t:'num'},
Object.assign(pField(),{h:'👥 Participants'}),{k:'np',l:'Nombre de participants (si pas de liste)',t:'num'},{k:'ok',l:'✅ Points forts',t:'area',h:'📝 Bilan'},{k:'ko',l:'⚠️ Points faibles / à corriger',t:'area',mic:1},{k:'ph',l:'Photos ou fiche de présence',t:'photo',x:1});
openForm({title:x?'Modifier la simulation '+x.id:pl?'📅 Programmer une simulation':'🔁 Nouvelle simulation',req:'date',v,fields:F,
check:v=>!(v.typ||v.typ2)?'Choisissez le type de simulation.':'',
save:v=>{if(v.typ2){v.typ=v.typ2;if(!SIMT.includes(v.typ2)){db.simt=db.simt||[];if(!db.simt.includes(v.typ2))db.simt.push(v.typ2)}}delete v.typ2;v.part=pParse(v.ptx);delete v.ptx;
if(x)Object.assign(x,v);else{db.s.sim=(db.s.sim||0)+1;v.id='SIM-'+String(db.s.sim).padStart(3,'0');simAll().unshift(v);logAdd('Simulation · '+v.typ)}},
extra:pl&&x?{l:'✔ Marquer réalisée',f:v=>{v.st='done';v.heure=v.heure||nowT()}}:null,
del:x?()=>{db.sim=simAll().filter(i=>i!==x)}:null})}
function simTxt(x){const L=['*Simulation '+x.id+' — '+x.typ+'*','Date : '+dq(x.date)+(x.heure?' à '+x.heure:'')];
if(x.z)L.push('Lieu : '+x.z);if(x.pt)L.push('Point de rassemblement : '+x.pt);if(pCnt(x))L.push('Participants : '+pCnt(x));if(x.tev)L.push('Temps d’évacuation : '+x.tev);
if(x.sc)L.push('Scénario : '+x.sc);if(x.ok)L.push('Points positifs : '+x.ok);if(x.ko)L.push('Points à améliorer : '+x.ko);return L.join('\n')}
function simProgDlg(mi){const d=$('#dlg');d.innerHTML='';d.className='';d.className='';d.appendChild(el('h2',null,'📅 Programme · '+MOIS[mi-1]));const cur=(db.simp||{})[mi]||'',w=el('div','chips'),i=el('input');i.placeholder='Ou écrire un autre type…';i.value=cur;
simTypes().forEach(o=>{const c=el('button',o===cur?'on':'',o);c.type='button';c.onclick=()=>{i.value=o;[...w.children].forEach(y=>y.classList.toggle('on',y===c))};w.appendChild(c)});d.append(w,i);
const r=el('div','row'),ok=el('button','btn pri','Enregistrer'),cl=el('button','btn','Vider'),no=el('button','btn','Annuler');
ok.onclick=()=>{const q=i.value.trim();db.simp=db.simp||{};if(q)db.simp[mi]=q;else delete db.simp[mi];if(q&&!simTypes().includes(q)){db.simt=db.simt||[];db.simt.push(q)}save();d.close();render()};cl.onclick=()=>{i.value='';ok.onclick()};no.onclick=()=>d.close();r.append(ok,cl,no);d.appendChild(r);if(!d.open)d.showModal()}
function simGrid(m,s,dn,yr){
const cm=+today().slice(5,7),P=simPl(),M=simMonth(),LT=simLate(),c=card('📅 Planning des simulations '+yr,null);
c.appendChild(el('div','meta','PS-03/FC-19 · Imacab. 🟨 prévue · ✔ faite · 🟥 en retard. Touchez une case jaune pour enregistrer la simulation.'));
if(M.L.length){const b=el('div','note');b.style.marginTop='8px';b.append(el('b',null,'📌 '+MOIS[cm-1]+' : '+M.done.length+' / '+M.L.length+' faite(s)'));
M.L.forEach(r=>{const ok=simDone(r.n,cm,yr),row=el('div','mini');row.style.cssText='display:flex;align-items:center;gap:8px;margin-top:6px';const lb=el('span',null,(ok?'✔ ':'⏳ ')+r.n);lb.style.flex='1';row.appendChild(lb);
if(!ok){const bt=el('button','btn sm pri','＋ Faite');bt.onclick=()=>simForm(null,{typ:r.n,date:today()});row.appendChild(bt)}b.appendChild(row)});c.appendChild(b)}
else c.appendChild(el('div','meta','📌 '+MOIS[cm-1]+' : aucune simulation prévue.'));
if(LT.length){const b=el('div','note');b.style.cssText='margin-top:8px;border-color:#dc2626';b.appendChild(el('b',null,'🟥 En retard ('+LT.length+')'));(s.late?LT:LT.slice(0,3)).forEach(o=>{const row=el('div','mini');row.style.cssText='display:flex;align-items:center;gap:8px;margin-top:6px';const lb=el('span',null,MOIS[o.m-1]+' · '+o.n);lb.style.flex='1';row.appendChild(lb);const bt=el('button','btn sm','＋ Faite');bt.onclick=()=>simForm(null,{typ:o.n,date:today()});row.appendChild(bt);b.appendChild(row)});if(LT.length>3){const mb=el('button','btn sm',s.late?'▲ Réduire':'▼ Voir les '+(LT.length-3)+' autres');mb.style.marginTop='8px';mb.onclick=()=>{s.late=!s.late;render()};b.appendChild(mb)}c.appendChild(b)}
const ed=!!s.edit,sc=el('div');sc.style.cssText='overflow-x:auto;margin-top:10px;-webkit-overflow-scrolling:touch';
const tb=el('table');tb.style.cssText='border-collapse:separate;border-spacing:2px;font-size:11px;min-width:100%';
const hr=el('tr'),h0=el('th',null,'Situation');h0.style.cssText='position:sticky;left:0;background:var(--card);text-align:left;min-width:118px;max-width:118px;z-index:1;font-size:11px';hr.appendChild(h0);
for(let i=1;i<=12;i++){const h=el('th',null,MOIS[i-1]);h.style.cssText='min-width:34px;font-size:10px;padding:2px 0;'+(i===cm?'color:var(--acc);border-bottom:2px solid var(--acc)':'color:var(--mute)');hr.appendChild(h)}tb.appendChild(hr);
P.forEach(r=>{const tr=el('tr'),td=el('td',null,r.n);td.style.cssText='position:sticky;left:0;background:var(--card);min-width:118px;max-width:118px;font-size:11px;line-height:1.2;padding:3px 2px;z-index:1';if(ed){td.style.color='var(--acc)';td.onclick=()=>simRowForm(r)}tr.appendChild(td);
for(let i=1;i<=12;i++){const pl=r.m.includes(i),dn2=simDone(r.n,i,yr),b=el('td',null,dn2?'✔':(pl&&i<cm?'!':''));
b.style.cssText='height:30px;text-align:center;border-radius:6px;font-weight:700;border:1px solid var(--line);'+(pl?(dn2?'background:#86efac;color:#14532d':(i<cm?'background:#fecaca;color:#991b1b':'background:#fde047;color:#422006')):(dn2?'background:#bbf7d0;color:#14532d':''))+(ed||pl&&!dn2?';cursor:pointer':'');
b.onclick=()=>{if(ed){if(pl)r.m=r.m.filter(q=>q!==i);else r.m=[...r.m,i].sort((a,b)=>a-b);save();render()}else if(pl&&!dn2)simForm(null,{typ:r.n,date:today()});else if(dn2){s.tab='done';s.f=simTypes().find(y=>simSame(y,r.n))||r.n;render()}};tr.appendChild(b)}tb.appendChild(tr)});
sc.appendChild(tb);c.appendChild(sc);setTimeout(()=>{try{sc.scrollLeft=Math.max(0,(cm-3)*36)}catch(_){}},50);
const rw=el('div','mini');rw.style.cssText='margin-top:8px;display:flex;gap:8px;flex-wrap:wrap';
const eb=el('button','btn sm'+(ed?' pri':''),ed?'✔ Terminer la modification':'✏️ Modifier le programme');eb.onclick=()=>{s.edit=!ed;render()};rw.appendChild(eb);
if(ed){const ab=el('button','btn sm','➕ Ajouter une situation');ab.onclick=()=>simRowForm(null);rw.appendChild(ab);rw.appendChild(el('div','meta','En mode modification : touchez une case pour la prévoir ou l’enlever, touchez un nom pour le renommer ou le supprimer.'))}
c.appendChild(rw);m.appendChild(c)}
function simRowForm(r){const v={n:r?r.n:''};openForm({title:r?'Modifier la situation':'➕ Nouvelle situation d’urgence',req:'n',v,fields:[{k:'n',l:'Situation d’urgence'}],
save:v=>{const n=String(v.n||'').trim();if(!n)return;if(r)r.n=n;else simPl().push({n,m:[]});if(!SIMT.includes(n)){db.simt=db.simt||[];if(!db.simt.includes(n))db.simt.push(n)}},
del:r?()=>{db.simpl=simPl().filter(q=>q!==r)}:null})}
function viewSim(m){
const s=S.sim||(S.sim={tab:'done',f:''}),A=simAll(),I=simStats(),yr=today().slice(0,4),dn=A.filter(x=>x.st!=='plan'),pl=A.filter(x=>x.st==='plan');
m.appendChild(el('div','sub','Simulations : سجل كل simulation درتيها، مع برنامج شهري واختياري. نقط التجمع: '+PTR.length+'.'));
{const k=el('div','kpis'),K=(n,l,sb,bad)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));return c};
k.append(K(I.cm?'✅':'⏳','Ce mois',I.cm?I.cm+' faite(s)':(I.pm?'prévue : '+I.pm:'pas encore'),!I.cm&&rjDX()>=20),K(I.yr,'Cette année','simulation(s)',false),K(I.last?frs(I.last):'—','Dernière','',false),K(I.pl,'Programmées','à venir',false));m.appendChild(k)}
simGrid(m,s,dn,yr);
{const ev=dn.filter(x=>tSec(x.tev)).sort((a,b)=>a.date.localeCompare(b.date)).slice(-6);if(ev.length>=2){const c=card('⏱ Temps d’évacuation (secondes)',null);c.appendChild(chartH(ev.map(x=>({l:frs(x.date),v:tSec(x.tev),c:'#2383e2'})),'Temps d’évacuation'));m.appendChild(c)}}
const tabs=el('div','tabs');[['done','Réalisées ('+dn.length+')'],['plan','Programmées ('+pl.length+')']].forEach(([v,l])=>{const b=el('button','chip'+(s.tab===v?' on':''),l);b.onclick=()=>{s.tab=v;render()};tabs.appendChild(b)});
const pb=el('button','btn sm','📅 Programmer');pb.onclick=()=>simForm(null,{st:'plan',date:addD(today(),7)});tabs.appendChild(pb);m.appendChild(tabs);
const fc=el('div','chips q qf');[['','Tous'],...simTypes().map(t=>[t,t])].forEach(([v,l])=>{const b=el('button',(s.f||'')===v?'on':'',l);b.type='button';b.onclick=()=>{s.f=v;render()};fc.appendChild(b)});m.appendChild(fc);
const box=el('div','list');m.appendChild(box);
const rows=(s.tab==='plan'?pl:dn).filter(x=>!s.f||x.typ===s.f).sort((a,b)=>s.tab==='plan'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
if(!rows.length){box.appendChild(s.tab==='plan'?emptyBox('Aucune simulation programmée.','📅 Programmer',()=>simForm(null,{st:'plan',date:addD(today(),7)})):emptyBox('Aucune simulation enregistrée. Après ta prochaine simulation, note-la ici.','＋ Ajouter',()=>simForm()));return}
rows.forEach(x=>{const c=el('div','item'),h=el('div');h.append(el('b',null,x.id+' '),el('span','badge',x.typ||''));if(x.st==='plan'){const b=el('span','badge '+(x.date<today()?'slate':'sopen'),x.date<today()?'En retard':'Programmée');b.style.marginLeft='6px';h.appendChild(b)}c.appendChild(h);
c.appendChild(cps([x.date&&'📅 '+frs(x.date)+(x.heure&&x.st!=='plan'?' · '+x.heure:''),x.z&&'🏭 '+x.z,x.org&&x.st!=='plan'&&'👤 '+x.org,x.pt&&'🚪 '+x.pt,pCnt(x)&&'👥 '+pCnt(x),x.tev&&'⏱ '+x.tev,+x.nbe&&'🚶 '+x.nbe+' évacuées']));
if(x.sc)c.appendChild(el('div','desc',x.sc));if(x.ok)c.appendChild(el('div','note','✅ '+x.ok));if(x.ko)c.appendChild(el('div','note','⚠️ '+x.ko));
if(x.ph){const i=el('img','ct');thumbOf(x.ph,i,160);i.alt='';c.appendChild(i);if((x.phx||[]).length)c.appendChild(el('div','meta','📷 +'+x.phx.length))}
{const rw=el('div','mini');rw.style.marginTop='8px';
if(x.st==='plan'){const b=el('button','btn sm pri','✔ Marquer réalisée');b.onclick=ev=>{ev.stopPropagation();x.st='done';x.heure=x.heure||nowT();save();render();ossyPop('cheer','✔ برافو على الـ simulation!')};rw.appendChild(b)}
else{if(x.ko){if(x.ec)rw.appendChild(el('span','badge sok','✔ Écart '+x.ec));else{const b=el('button','btn sm','➡ Plan d’action');b.onclick=ev=>{ev.stopPropagation();trForm('ec',null,{desc:'Suite à la simulation '+x.id+' : '+x.ko.slice(0,160),z:x.z||'',src:'Simulation '+x.id,_after:v=>{x.ec=v.id}})};rw.appendChild(b)}}
const sb=el('button','btn sm','📤 Partager');sb.onclick=ev=>{ev.stopPropagation();shareIt(simTxt(x),[[x.ph,'photo'],...(x.phx||[]).map((s,q)=>[s,'photo'+(q+2)])].filter(a=>a[0]))};rw.appendChild(sb)}
c.appendChild(rw)}
c.onclick=()=>{if(c._sw)return;simForm(x)};
box.appendChild(swipeItem(c,{ra:x.st==='plan'?'✔ Réalisée':'✏️ Modifier',la:'🗑 Supprimer',
right:()=>{if(x.st==='plan'){x.st='done';x.heure=x.heure||nowT();save();render()}else{render();simForm(x)}},
left:()=>{const b=trashSnap(),i=simAll().indexOf(x);db.sim=simAll().filter(q=>q!==x);trashDiff(b);save();render();undoBar('Supprimé',()=>{simAll().splice(Math.min(i,simAll().length),0,x);db.trash=(db.trash||[]).filter(q=>q.x!==x)})}}))})}
function fmStats(){const A=fmAll(),yr=today().slice(0,4),Y=A.filter(x=>(x.date||'').slice(0,4)===yr),u=new Set(),by={};
A.forEach(x=>{const b=by[x.typ]=by[x.typ]||{n:0,pp:new Set(),last:''};if((x.date||'').slice(0,4)===yr){b.n++;(x.part||[]).forEach(p=>b.pp.add(p.m||p.n))}if((x.date||'')>b.last)b.last=x.date});
let an=0;Y.forEach(x=>{const P=(x.part||[]).filter(p=>p&&(p.m||p.n));if(P.length)P.forEach(p=>u.add(p.m||p.n));else an+=+x.np||0});return {n:Y.length,pp:u.size+an,tot:A.length,last:A.map(x=>x.date).sort().pop()||'',by}}
function fmForm(x,pre){
const base=x||Object.assign({date:today(),org:ORG[0],role:'Animateur',mode:'Théorie + pratique'},pre||{}),v=Object.assign({},base,{ptx:pTxt(base.part)});
openForm({title:x?'Modifier la formation '+x.id:'🎓 Nouvelle formation',req:'date',v,
fields:[{k:'date',l:'Date',t:'date',h:'📍 Quand ?'},{k:'typ',l:'Type de formation',t:'select',p:'— Choisir —',o:fmTypes(),h:'🎓 Quoi ?'},{k:'typ2',l:'Autre type (si absent de la liste)'},
{k:'org',l:'Réalisée par',t:'select',o:ORG,tip:'إلى كان المكتب ولا شركة خارجية هي اللي كدير التكوين، اختار Bureau / externe.'},{k:'role',l:'Mon rôle',t:'select',o:['Animateur','Observateur']},
{k:'mode',l:'Contenu',t:'select',o:['Théorie + pratique','Théorie','Pratique']},{k:'dur',l:'Durée (heures)',t:'num'},{k:'svc',l:'Service / groupe'},
Object.assign(pField(),{h:'👥 Participants (fiche de présence)'}),{k:'np',l:'Nombre de participants (si pas de liste)',t:'num'},
{k:'obs',l:'Observations',t:'area',mic:1,h:'📝 Notes'},{k:'ph',l:'Photo(s) de la fiche de présence',t:'photo',x:1}],
check:v=>!(v.typ||v.typ2)?'Choisissez le type de formation.':'',
save:v=>{if(v.typ2){v.typ=v.typ2;if(!FMT.includes(v.typ2)){db.fmt=db.fmt||[];if(!db.fmt.includes(v.typ2))db.fmt.push(v.typ2)}}delete v.typ2;v.part=pParse(v.ptx);delete v.ptx;
if(x)Object.assign(x,v);else{db.s.fm=(db.s.fm||0)+1;v.id='FOR-'+String(db.s.fm).padStart(3,'0');fmAll().unshift(v);logAdd('Formation · '+v.typ)}},
del:x?()=>{db.fm=fmAll().filter(i=>i!==x)}:null})}
function fmTxt(x){const L=['*Formation '+x.id+' — '+x.typ+'*','Date : '+dq(x.date)];
if(x.svc)L.push('Service : '+x.svc);if(x.mode)L.push('Mode : '+x.mode);if(pCnt(x))L.push('Participants : '+pCnt(x));if(x.obs)L.push('Observation : '+x.obs);return L.join('\n')}
function viewFm(m){
const s=S.fm||(S.fm={q:'',f:''}),A=fmAll(),I=fmStats();
m.appendChild(el('div','sub','Formations : التكوينات اللي كتديرها أو كتراقبها، بالأسماء وmatricule ديال المشاركين.'));
{const k=el('div','kpis'),K=(n,l,sb)=>{const c=el('div','kpi');c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));return c};
k.append(K(I.n,'Formations','cette année'),K(I.pp,'Personnes formées','cette année (uniques)'),K(I.last?frs(I.last):'—','Dernière',''),K(I.tot,'Total','enregistrées'));m.appendChild(k)}
const types=fmTypes().filter(t=>I.by[t]);
if(types.length){const c=card('Par type',null);types.forEach(t=>{const b=I.by[t],r=el('div','meta',t+' · '+b.n+' formation(s) cette année · '+b.pp.size+' personne(s) · dernière : '+(b.last?frs(b.last):'—'));r.style.margin='4px 0';c.appendChild(r)});m.appendChild(c)}
rcCard(m);
const bar=el('div','bar'),q=el('input');q.type='search';q.placeholder='Rechercher : nom, matricule, type, service…';q.value=s.q;bar.appendChild(q);
const fc=el('div','chips q qf');[['','Tous'],...fmTypes().map(t=>[t,t])].forEach(([v,l])=>{const b=el('button',(s.f||'')===v?'on':'',l);b.type='button';b.onclick=()=>{s.f=v;render()};fc.appendChild(b)});
const pc=el('div'),box=el('div','list');m.append(bar,fc,pc,box);
const draw=()=>{const w=nrm(s.q.trim()),rows=A.filter(x=>(!w||nrm([x.id,x.typ,x.svc,x.org,x.obs,pTxt(x.part)].join(' ')).includes(w))&&(!s.f||x.typ===s.f)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));box.innerHTML='';pc.innerHTML='';
if(w.length>=2){const P={};A.forEach(x=>(x.part||[]).forEach(p=>{if(nrm((p.m||'')+' '+(p.n||'')).includes(w)){const k=p.m||p.n,o=P[k]=P[k]||{p,L:[]};o.L.push(x)}}));
Object.values(P).slice(0,3).forEach(o=>{const c=el('div','item'),h=el('div');h.appendChild(el('b',null,'👤 '+(o.p.n||'—')+(o.p.m?' · '+o.p.m:'')));c.appendChild(h);c.appendChild(el('div','meta',o.L.length+' formation(s) :'));o.L.sort((a,b)=>b.date.localeCompare(a.date)).forEach(x=>c.appendChild(el('div','meta','• '+x.typ+' · '+frs(x.date))));pc.appendChild(c)})}
if(!rows.length){box.appendChild(A.length?emptyBox('Aucun résultat.'):emptyBox('Aucune formation enregistrée. Note ici les formations que tu animes ou observes.','＋ Ajouter',()=>fmForm()));return}
rows.forEach(x=>{const c=el('div','item'),h=el('div');h.append(el('b',null,x.id+' '),el('span','badge',x.typ||''));c.appendChild(h);
c.appendChild(cps([x.date&&'📅 '+frs(x.date),x.org&&'🏢 '+x.org,x.role&&'🎯 '+x.role,x.mode,+x.dur&&'⏳ '+x.dur+' h',x.svc&&'🏭 '+x.svc,pCnt(x)&&'👥 '+pCnt(x)]));
if(x.obs)c.appendChild(el('div','note',x.obs));
if(x.ph){const i=el('img','ct');thumbOf(x.ph,i,160);i.alt='';c.appendChild(i);if((x.phx||[]).length)c.appendChild(el('div','meta','📷 +'+x.phx.length))}
{const rw=el('div','mini');rw.style.marginTop='8px';const sb=el('button','btn sm','📤 Partager');sb.onclick=ev=>{ev.stopPropagation();shareIt(fmTxt(x),[[x.ph,'photo'],...(x.phx||[]).map((s,q)=>[s,'photo'+(q+2)])].filter(a=>a[0]))};rw.appendChild(sb);const dp=el('button','btn sm','⧉ Dupliquer');dp.onclick=ev=>{ev.stopPropagation();fmForm(null,Object.assign({},x,{date:today(),id:undefined,ph:'',part:x.part}))};rw.appendChild(dp);c.appendChild(rw)}
c.onclick=()=>{if(c._sw)return;fmForm(x)};
box.appendChild(swipeItem(c,{ra:'✏️ Modifier',la:'🗑 Supprimer',right:()=>{render();fmForm(x)},
left:()=>{const b=trashSnap(),i=fmAll().indexOf(x);db.fm=fmAll().filter(q=>q!==x);trashDiff(b);save();render();undoBar('Supprimé',()=>{fmAll().splice(Math.min(i,fmAll().length),0,x);db.trash=(db.trash||[]).filter(q=>q.x!==x)})}}))})};
q.oninput=()=>{s.q=q.value;draw()};draw()}
/* objectifs de l'animateur (mesurés automatiquement) */
const OBPL={m:'Ce mois',y:'Cette année',n:'Sans date limite'},objcAll=()=>db.objc||(db.objc=[]);
function objcVis(x){const d=today();return x.per==='m'?x.pk===d.slice(0,7):x.per==='y'?x.pk===d.slice(0,4):true}
function objForm(x){
const rv={'Ce mois':'m','Cette année':'y','Sans date limite':'n'},v=x?{l:x.l,t:x.t,u:x.u,v:x.v,n:x.n,perl:OBPL[x.per||'n'],mdl:x.mdl||'Atteindre au moins'}:{perl:'Ce mois',mdl:'Atteindre au moins',v:0};
openForm({title:x?'Modifier l’objectif':'🎯 Nouvel objectif',req:'l',v,
fields:[{k:'l',l:'Objectif (ex. 4 simulations, 20 visites…)',h:'🎯 Quoi ?'},{k:'t',l:'Valeur à atteindre',t:'num'},{k:'u',l:'Unité (facultatif : simulations, visites…)'},
{k:'perl',l:'Période',t:'select',o:['Ce mois','Cette année','Sans date limite'],h:'📅 Quand ?'},{k:'mdl',l:'Type',t:'select',o:['Atteindre au moins','Ne pas dépasser']},
{k:'v',l:'Déjà réalisé (actuel)',t:'num',h:'📈 Où j’en suis'},{k:'n',l:'Notes',t:'area',mic:1}],
check:v=>!String(v.l||'').trim()?'Donnez un titre à l’objectif.':(v.t===''||v.t==null||isNaN(+v.t))?'Indiquez la valeur à atteindre.':'',
save:v=>{const per=rv[v.perl]||'m',d=today(),pk=per==='m'?d.slice(0,7):per==='y'?d.slice(0,4):'',o={l:String(v.l).trim(),t:+v.t,u:v.u||'',v:+v.v||0,n:v.n||'',per,mdl:v.mdl||'Atteindre au moins'};
if(x){const ch=x.per!==per;Object.assign(x,o);if(ch)x.pk=pk}else{o.pk=pk;o.id=Date.now().toString(36);objcAll().unshift(o)}},
del:x?()=>{db.objc=objcAll().filter(i=>i!==x)}:null})}
function obData(){
const t=today(),yr=t.slice(0,4),cm=t.slice(0,7),mon=+t.slice(5,7),day=+t.slice(8),T=db.obj||{},L=[],num=(k,d)=>T[k]!=null&&T[k]!==''?+T[k]:d;
const S_=simAll().filter(x=>x.st!=='plan'),dm=new Set(S_.filter(x=>(x.date||'').slice(0,4)===yr).map(x=>+x.date.slice(5,7))),curDone=dm.has(mon),tg=mon-(curDone||rjDX()>=25?0:1),vs=[...dm].filter(i=>i<=mon).length;
L.push({k:'sim',ic:'🔁',l:'Une simulation chaque mois',v:vs,t:Math.max(tg,0),m:'high',go:'sim',h:vs+' mois sur '+mon+' avec simulation ('+yr+')'});
let wd=0,td=0;for(let d=cm+'-01';d<=t;d=addD(d,1)){if(!okDay(d,MA))continue;if((db.tr||{})[d])td++;if(d<t||(db.tr||{})[d])wd++}
L.push({k:'tour',ic:'🚶',l:'Tournée SST chaque jour ouvré',v:td,t:wd,m:'high',go:'dh',h:td+' tournées sur '+wd+' jours ouvrés ce mois'});
const nd=num('p1d',7),p1=db.ec.filter(x=>x.st!=='done'&&gr(x)===1&&x.date&&dAgo(x.date)>nd).length;
L.push({k:'p1',ic:'🔴',l:'Écart P1 traité en '+nd+' jours',v:p1,t:0,m:'low',go:'ec',ed:'p1d',edv:nd,edl:'Nombre de jours maximum pour traiter un écart P1',h:p1+' écart(s) P1 ouvert(s) depuis plus de '+nd+' jours'});
L.push({k:'late',ic:'⏰',l:'Aucune action en retard',v:[...db.ec,...db.am].filter(late).length,t:0,m:'low',go:'pl',h:'Actions du plan d’action dont l’échéance est passée'});
const at=num('acc',0);L.push({k:'acc',ic:'🚑',l:'Accidents avec arrêt cette année',v:incAll().filter(x=>x.typ==='Accident avec arrêt'&&(x.date||'').slice(0,4)===yr).length,t:at,m:'low',go:'inc',ed:'acc',edv:at,edl:'Maximum d’accidents avec arrêt cette année',h:'Objectif : '+(at===0?'zéro accident':'maximum '+at)});
const ft=num('fm',12);L.push({k:'fm',ic:'🎓',l:'Formations cette année',v:fmStats().n,t:ft,m:'high',go:'fm',ed:'fm',edv:ft,edl:'Nombre de formations visées cette année',h:'Formations animées ou observées'});
const qt=num('qam',1);L.push({k:'qam',ic:'👀',l:'Quasi-accidents déclarés ce mois',v:incStats().qam,t:qt,m:'high',go:'inc',ed:'qam',edv:qt,edl:'Nombre de quasi-accidents à déclarer par mois',h:'Déclarer = prévenir',mo:1});
const ck=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length;L.push({k:'ck',ic:'✅',l:'Checklists faites ce mois',v:ck,t:CKN.length,m:'high',go:'ck',h:ck+' / '+CKN.length+' checklists',mo:1});
objcAll().filter(objcVis).forEach(x=>{L.push({k:'cx'+x.id,ic:'🎯',l:x.l,v:+x.v||0,t:+x.t||0,m:x.mdl==='Ne pas dépasser'?'low':'high',h:[OBPL[x.per||'n'],x.n].filter(Boolean).join(' · '),mo:x.per==='m'?1:0,cu:x})});
L.forEach(o=>{o.s=o.m==='low'?(o.v<=o.t?'ok':'bad'):(o.t<=0||o.v>=o.t?'ok':(o.mo&&day<25)||o.v/o.t>=.7?'warn':'bad')});return L}
const OBC={ok:'#2a9d8f',warn:'#e08a1e',bad:'#e03b3b'},OBL={ok:'✅ Atteint',warn:'🟠 En cours',bad:'🔴 À corriger'};
function obEdit(o){askText(o.edl+' :',String(o.edv),val=>{const n=parseFloat(String(val).replace(',','.'));if(isNaN(n)||n<0){info('Entrez un nombre valide.');return}db.obj=db.obj||{};db.obj[o.ed]=n;save();render()})}
