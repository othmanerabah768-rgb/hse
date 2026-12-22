/* ===== v231 : Ossy IA dans les écrans, semaine, rapport et mémoire ===== */
/* 1) ✨ dans les formulaires : « ✨ صحح » sous chaque zone de texte (corrige / traduit en français pro),
      « 💡 Ossy يقترح » dans écart / amélioration (action, cause, priorité, hiérarchie, échéance…)
      et dans chaque permis de travail (coche risques, moyens de prévention, EPI).
   2) Analyse de la semaine : risque qui se répète, zone à surveiller, tendance, 3 actions (1 appel / semaine, carte du Dashboard).
   3) Rapport mensuel / annuel : section « Conclusion et recommandations » écrite par l'IA, modifiable, dans le PDF
      (générée seule pour un mois terminé, à la demande pour le mois en cours).
   4) Mémoire du site : ce qu'Ossy sait (notes ajoutées + ce qu'il déduit : zones, personnes, équipements, sous-traitants),
      envoyée avec chaque question ; l'agent peut proposer « retenir » (carte à confirmer). */
/* ---------- appel IA simple ---------- */
function ozOk(fn){const c=iaCfg(),p=iaProv();if(!p){info('Ajoutez d’abord une clé IA : Paramètres → Assistant IA.');return}
if(!c.conf||S.ozOk){fn();return}ask('Envoyer à '+IA_P[p].n+' (service externe) ?'+(c.anon?'\nNoms de personnes masqués.':''),()=>{S.ozOk=1;fn()},'Envoyer')}
async function ozAI(sys,user,json){const c=iaCfg(),p=iaProv();if(!p)throw {status:0,msg:'Ajoutez d’abord une clé IA : Paramètres → Assistant IA.'};
let m=c[p+'m'];if(!m){m=iaPick(p,await iaModels(p,iaKey(c,p)));c[p+'m']=m;iaSv(c)}
const out=String(await iaCall(p,iaKey(c,p),m,sys+' '+ozMemSys(),iaAnon(String(user),c),null,json)||'').trim();if(!out)throw {status:0,msg:'réponse vide'};
const t=iagDeanon(out,c);return json?vxParse(t):iagClean(t)}
const ozBusy=(b,on,tx)=>{if(on){b._t=b.textContent;b.disabled=true;b.textContent=tx||'⏳ Ossy…'}else{b.disabled=false;b.textContent=b._t||b.textContent}};
/* ---------- 4) mémoire du site ---------- */
const ozMem=()=>(db.mem=Array.isArray(db.mem)?db.mem:[]);
function ozMemAdd(t){t=String(t||'').trim();if(!t)return false;const M=ozMem();if(M.some(x=>nrm(x.t)===nrm(t)))return false;M.unshift({id:uid(),t:t.slice(0,300),d:today()});save();return true}
function ozMemAuto(){const L=[],top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n);
try{const z=zl().filter(a=>a!=='Non classé');if(z.length)L.push('Zones du site : '+z.join(', ')+'.')}catch(_){}
try{const R={};[...db.ec,...db.am].forEach(x=>{if(!x.resp)return;const r=R[x.resp]=R[x.resp]||{n:0,z:{}};r.n++;if(x.z)r.z[x.z]=(r.z[x.z]||0)+1});
 const t=top(Object.fromEntries(Object.entries(R).map(([k,v])=>[k,v.n])),8);if(t.length)L.push('Responsables d’actions fréquents : '+t.map(([k,n])=>k+' ('+n+' actions'+(()=>{const zz=top(R[k].z,1)[0];return zz?', surtout '+zz[0]:''})()+')').join(' ; ')+'.')}catch(_){}
try{const E={};db.mat.forEach(a=>{const k=a.t||a.c||'?';E[k]=(E[k]||0)+1});const t=top(E,8);if(t.length)L.push('Équipements suivis : '+t.map(([k,n])=>n+' '+k).join(', ')+'.')}catch(_){}
try{const F=twFreq('svc'),t=top(F,5);if(t.length)L.push('Sous-traitants / services fréquents (travaux) : '+t.map(([k,n])=>k+' ('+n+')').join(', ')+'.')}catch(_){}
try{const C={};db.ec.filter(x=>(x.date||'')>=addD(today(),-180)).forEach(x=>{const k=(x.z||'—')+' / '+(x.cause||'cause ?');C[k]=(C[k]||0)+1});const t=top(C,4).filter(a=>a[1]>=2);if(t.length)L.push('Problèmes qui reviennent (6 mois, zone / cause) : '+t.map(([k,n])=>k+' ×'+n).join(' ; ')+'.')}catch(_){}
return L}
function ozMemSys(){const N=ozMem().slice(0,40).map(x=>'- '+x.t),A=ozMemAuto();if(!N.length&&!A.length)return '';
let t='Mémoire du site (à utiliser pour mieux répondre, sans la réciter) :'+(N.length?'\nNotes de l’utilisateur :\n'+N.join('\n'):'')+(A.length?'\nCe que l’application sait :\n'+A.join('\n'):'');
try{t=iaAnon(t,iaCfg())}catch(_){}return t.slice(0,3500)}
function ozMemDlg(){const d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';
const hd=el('div','obh'),b=el('span','ob2');b.innerHTML=ossySvg('think','mem'+Date.now()%1e4,false);const tt=el('div');tt.append(el('h2',null,'🧠 Mémoire d’Ossy'),el('div','meta',bdx('شنو كيعقل عليه Ossy فالسيت ديالك')));hd.append(b,tt);d.appendChild(hd);
const bd=el('div','fb');d.appendChild(bd);
bd.appendChild(el('div','fs','📝 Ce que tu lui as appris'));const ls=el('div','ozml');bd.appendChild(ls);
const draw=()=>{ls.innerHTML='';const M=ozMem();if(!M.length)ls.appendChild(el('div','meta',bdx('مازال ما علمتيه والو. مثلا: «Zone B = atelier soudure» ولا «Karim = chef maintenance».')));
 M.forEach(x=>{const r=el('div','ozmr'),t=el('span',null,x.t);t.dir='auto';const del=el('button','btn sm','✕');del.title='Oublier';del.onclick=()=>{db.mem=ozMem().filter(q=>q!==x);save();draw()};r.append(t,del);ls.appendChild(r)})};draw();
const f=el('div','ozma'),i=el('input');i.placeholder='Ex. Zone B = atelier soudure, 2 équipes';i.dir='auto';const ad=el('button','btn pri','＋');ad.type='button';
ad.onclick=()=>{if(ozMemAdd(i.value)){i.value='';draw();toast('🧠 Ossy a retenu')}else if(i.value.trim())info('Déjà dans la mémoire.')};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ad.click()}};f.append(i,ad);bd.appendChild(f);
const A=ozMemAuto();bd.appendChild(el('div','fs','🔎 Ce qu’il déduit tout seul de tes données'));if(!A.length)bd.appendChild(el('div','meta','Rien pour l’instant.'));A.forEach(t=>bd.appendChild(el('div','note ozmn',t)));
const r=el('div','row'),x=el('button','btn','Fermer');x.onclick=()=>d.close();r.appendChild(x);d.appendChild(r);if(!d.open)d.showModal()}
/* l'agent peut proposer de retenir */
IAG_ACT.retenir={l:'Retenir',t:'Mémoire du site',ic:'🧠',chk:a=>!a.fait?'fait manquant':'',show:a=>[['À retenir',a.fait]],run:a=>{ozMemAdd(a.fait);return 'Ossy a retenu'}};
IAG_TOOLS.push(['retenir','PROPOSE d’ajouter à la mémoire d’Ossy un fait durable sur le site (organisation, zones, personnes et rôles, équipements, consignes, habitudes). À utiliser quand l’utilisateur dit « retiens », « عقل », « تفكر » ou donne une information durable. L’utilisateur confirme.',{fait:S_('Le fait, une phrase courte en français')},['fait']]);
iagSys=(function(old){return function(){return old.apply(this,arguments)+' Si l’utilisateur donne une information durable sur son site, appelle retenir. '+ozMemSys()}})(iagSys);
/* ---------- 1) ✨ dans les formulaires ---------- */
const OZ_FIX='Tu corriges un texte saisi sur le terrain par un animateur HSE. Réécris-le en français professionnel, clair et court (traduis s’il est en darija ou en arabe), même sens, sans rien inventer. Réponds UNIQUEMENT par le texte corrigé, sans guillemets ni commentaire.';
function ozFix(ta){if(!ta||ta._oz)return;ta._oz=1;const w=el('div','ozfx'),b=el('button','ozbt','✨ صحح');b.type='button';b.title='Corriger / traduire en français';w.appendChild(b);
let un=null;b.onclick=()=>{const v=ta.value.trim();if(!v){info(bdx('كتب شي حاجة عاد Ossy يصححها.'));return}
 ozOk(async()=>{ozBusy(b,1);try{const r=await ozAI(OZ_FIX,v);if(r&&r!==v){const old=ta.value;ta.value=r;ta.dispatchEvent(new Event('input'));if(un)un.remove();un=el('button','ozbt ozun','↩');un.type='button';un.title='Annuler';un.onclick=()=>{ta.value=old;ta.dispatchEvent(new Event('input'));un.remove();un=null};w.appendChild(un)}}catch(e){info(iaErr(e))}finally{ozBusy(b,0)}})};
ta.insertAdjacentElement('afterend',w);return w}
function ozFld(bd,label){const L=[...bd.querySelectorAll('label')].find(l=>l.textContent===label);if(!L)return null;let n=L.nextElementSibling;
while(n&&!/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)){if(n.tagName==='LABEL'||n.classList.contains('fs'))return null;n=n.nextElementSibling}return n}
const ozPut=(i,v)=>{if(!i||v==null||v==='')return false;if(i.tagName==='SELECT'&&![...i.options].some(o=>o.value===v))return false;i.value=v;i.dispatchEvent(new Event('change'));i.dispatchEvent(new Event('sync'));i.dispatchEvent(new Event('input'));return true};
function ozSuggestEc(o,bd){const F={};o.fields.forEach(f=>{const i=ozFld(bd,f.l);if(i)F[f.k]=i});if(!F.desc||!F.act)return;
const w=ozFix(F.act)||F.act.nextElementSibling,b=el('button','ozbt ozsg','💡 Ossy يقترح');b.type='button';b.title='Proposer l’action, la cause, la priorité…';w.prepend(b);
b.onclick=()=>{const desc=F.desc.value.trim();if(!desc){info(bdx('كتب الوصف ديال المشكل اللول.'));F.desc.focus();return}
 ozOk(async()=>{ozBusy(b,1,'⏳ Ossy كيفكر…');try{
  const sys=iaBase+' Pour cet écart HSE, propose le traitement. Réponds UNIQUEMENT en JSON : {"action":"action corrective concrète en français, 1 à 2 phrases","cause":"une valeur exacte parmi : '+CAUSES.join(', ')+'","priorite":"1, 2 ou 3","hierarchie":"une valeur exacte parmi : '+HC.join(', ')+'","type":"Corrective ou Préventive","delai_jours":nombre,"pourquoi":"cause racine en 1 phrase (5 pourquoi)"}. Priorité 1 = danger immédiat. Préfère les mesures hautes dans la hiérarchie (élimination, substitution, protection collective) quand c’est réaliste.';
  const a=await ozAI(sys,'Écart : '+desc+(F.z&&F.z.value?'\nZone : '+F.z.value:'')+(F.loc&&F.loc.value?'\nEmplacement : '+F.loc.value:''),true);
  const n=[];const old=F.act.value;if(a.action){F.act.value=String(a.action).trim();F.act.dispatchEvent(new Event('input'));n.push('action')}
  if(F.cause&&!F.cause.value&&ozPut(F.cause,a.cause))n.push('cause');
  if(F.g&&!F.g.value&&ozPut(F.g,IAG_G[String(a.priorite||'').charAt(0)]))n.push('priorité');
  if(F.hc&&!F.hc.value&&ozPut(F.hc,a.hierarchie))n.push('hiérarchie');
  if(F.typ&&!F.typ.value&&ozPut(F.typ,a.type))n.push('type');
  if(F.ech&&!F.ech.value&&+a.delai_jours>0&&ozPut(F.ech,addD(today(),Math.min(90,Math.round(+a.delai_jours)))))n.push('échéance');
  if(F.why&&!F.why.value.trim()&&a.pourquoi){F.why.value=String(a.pourquoi).trim();n.push('5 pourquoi')}
  const s=w.querySelector('.ozok')||el('div','meta ozok');s.textContent='✅ Ossy a rempli : '+n.join(', ')+'. Vérifie avant d’enregistrer.';w.appendChild(s);
  if(old.trim()&&old!==F.act.value){const u=el('button','ozbt ozun','↩ Action d’avant');u.type='button';u.onclick=()=>{F.act.value=old;u.remove()};w.appendChild(u)}
 }catch(e){info(iaErr(e))}finally{ozBusy(b,0)}})}}
openForm=(function(old){return function(o){old(o);try{const bd=$('#dlg .fb');if(!bd)return;
 if(/écart|amélioration/i.test(o.title||'')&&o.fields.some(f=>f.k==='act'))ozSuggestEc(o,bd);
 o.fields.filter(f=>f.t==='area').forEach(f=>ozFix(ozFld(bd,f.l)))}catch(_){}}})(openForm);
twForm=(function(old){return function(x){old(x);try{$('#dlg .fb').querySelectorAll('textarea').forEach(ozFix)}catch(_){}}})(twForm);
twPmForm=(function(old){return function(x,p){old(x,p);try{const d=$('#dlg'),bd=d.querySelector('.fb'),T=TWT[p.k]||TWT.aut;if(!T.G||!T.G.length)return;
 const w=el('div','ozpm'),b=el('button','btn ozsg','💡 Ossy يقترح الإجراءات');b.type='button';const st=el('div','meta');w.append(b,st);bd.prepend(w);
 const grp=g=>{const h=[...bd.querySelectorAll('.fs')].find(q=>q.textContent===g.l);if(!h)return {};let n=h.nextElementSibling,ch=null,ta=null;while(n&&!n.classList.contains('fs')){if(!ch&&n.classList.contains('chips'))ch=n;if(!ta&&n.tagName==='TEXTAREA')ta=n;n=n.nextElementSibling}return {ch,ta}};
 b.onclick=()=>ozOk(async()=>{ozBusy(b,1,'⏳ Ossy كيقرا الخدمة…');try{
  const sys=iaBase+' Tu prépares un permis de travail « '+T.n+' ». À partir de la nature des travaux, choisis dans chaque liste les éléments qui s’appliquent (valeurs EXACTES des listes, rien d’autre) et ajoute si besoin un complément court. Réponds UNIQUEMENT en JSON : {"choix":{"<clé>":["valeur exacte",…]},"autres":{"<clé>":"complément court ou vide"}}. Listes : '+JSON.stringify(Object.fromEntries(T.G.filter(g=>g.o&&g.o.length).map(g=>[g.k,{titre:g.l,valeurs:g.o}])));
  const a=await ozAI(sys,'Travaux : '+(x.desc||'(non décrit)')+'\nZone : '+(x.z||'—')+'\nIntervenant : '+(x.svc||'—'),true);let n=0;
  T.G.forEach(g=>{const want=((a.choix||{})[g.k]||[]).map(String),{ch,ta}=grp(g);
   if(ch&&g.o)g.o.forEach(o=>{if(!want.includes(o))return;const bt=[...ch.querySelectorAll('button')].find(q=>q.textContent===o);if(bt&&!bt.classList.contains('on')){bt.click();n++}});
   const ot=String((a.autres||{})[g.k]||'').trim();if(ta&&ot&&!ta.value.trim()){ta.value=ot;n++}});
  st.textContent=n?'✅ Ossy a coché / rempli '+n+' élément(s). Vérifie, enlève ce qui ne va pas, puis Enregistre.':'Ossy n’a rien trouvé à ajouter.'}
 catch(e){info(iaErr(e))}finally{ozBusy(b,0)}})}catch(_){}}})(twPmForm);
/* ---------- 2) analyse de la semaine ---------- */
const ozWk=()=>rpMon(today());
function ozWeekGet(){try{const o=JSON.parse(LS.g('oss-ozw')||'null');return o&&o.k===ozWk()?o:null}catch(_){return null}}
function ozWeekFacts(){const t=today(),f=addD(t,-28),L=[];
L.push('SEMAINE (7 jours) :\n'+iaFacts(7),'4 SEMAINES :\n'+iaFacts(28));
const E=db.ec.filter(x=>(x.date||'')>=f).slice(0,40).map(x=>'- '+x.date+' · '+(x.z||'—')+' · '+(x.cause||'cause ?')+' · P'+(gr(x)||'?')+' · '+(x.st==='done'?'clos':'ouvert')+' · '+String(x.desc||'').slice(0,90));
if(E.length)L.push('ÉCARTS DES 4 DERNIÈRES SEMAINES :\n'+E.join('\n'));
const I=incAll().filter(x=>(x.date||'')>=f).slice(0,15).map(x=>'- '+x.date+' · '+(x.typ||'')+' · '+(x.z||'—')+' · '+String(x.desc||'').slice(0,90));if(I.length)L.push('INCIDENTS :\n'+I.join('\n'));
try{L.push('TENDANCES 6 MOIS :\n'+iaFacts2())}catch(_){}
return L.join('\n\n')}
async function ozWeekMake(){const sys=iaBase+' Tu es Ossy et tu fais l’analyse de la semaine pour '+(UNM||'l’animateur')+'. Écris en darija marocaine (lettres arabes) avec les termes techniques en français. Texte brut, sans Markdown, 170 mots maximum, avec ces parties (emoji + titre court) : 🔁 le risque ou problème qui se répète le plus (avec les chiffres) ; 📍 la zone où se concentrer et pourquoi ; 📈 la tendance par rapport aux semaines d’avant ; ✅ 3 actions concrètes pour la semaine prochaine (tirets) ; 💪 une phrase d’encouragement. N’invente aucun chiffre ; s’il y a trop peu de données, dis-le simplement.';
const t=await ozAI(sys,ozWeekFacts());const o={k:ozWk(),t,at:Date.now()};LS.s('oss-ozw',JSON.stringify(o));return o}
function ozWeekDlg(){const d=$('#dlg');d.innerHTML='';d.className='';const hd=el('div','obh'),av=el('span','ob2 bird');av.innerHTML=ossySvg('think','wk'+Date.now()%1e4,false);
const tt=el('div');tt.append(el('h2',null,'📈 Analyse de la semaine'),el('div','meta','Semaine du '+frs(ozWk())));hd.append(av,tt);d.appendChild(hd);
const box=el('div','ozwk');d.appendChild(box);const r=el('div','row'),re=el('button','btn','🔄 Refaire'),ch=el('button','btn','💬 Discuter'),cp=el('button','btn','📋'),x=el('button','btn pri','Fermer');
const show=o=>{box.innerHTML='';String(o.t).split('\n').forEach(l=>{const p=el('div',/^\s*-/.test(l)?'ozli':null,l||'\u00a0');p.dir='auto';box.appendChild(p)});av.innerHTML=ossySvg('happy','wk'+Date.now()%1e4,false);av.classList.add('talk');setTimeout(()=>av.classList.remove('talk'),1800)};
const run=()=>ozOk(async()=>{box.innerHTML='';box.appendChild(el('div','meta ozld',bdx('⏳ Ossy كيحلل السيمانة ديالك…')));re.disabled=true;try{show(await ozWeekMake())}catch(e){box.innerHTML='';box.appendChild(el('div','note','⚠️ '+iaErr(e)))}finally{re.disabled=false}});
re.onclick=run;ch.onclick=()=>{const o=ozWeekGet();d.close();ozAsk('بناء على تحليل السيمانة'+(o?' («'+o.t.slice(0,300)+'…»)':'')+'، فصّل ليا شنو ندير هاد السيمانة.')};cp.onclick=()=>{const o=ozWeekGet();if(o)iaCopy(o.t).then(ok=>toast(ok?'Copié':'Copie impossible'))};x.onclick=()=>d.close();
r.classList.add('ozwr');r.append(re,ch,cp,x);d.appendChild(r);if(!d.open)d.showModal();const o=ozWeekGet();if(o)show(o);else run()}
function ozWeekCard(){const c=el('button','ozwc');c.type='button';const o=ozWeekGet(),av=el('span','ozwa');av.innerHTML=ossySvg(o?'happy':'think','wc',false);
const tx=el('div');tx.append(el('b',null,'📈 Analyse de la semaine'),el('span',null,o?o.t.replace(/\s+/g,' ').slice(0,110)+'…':bdx('Ossy يحلل ليك السيمانة: شنو كيتعاود وفين تركز')));tx.lastChild.dir='auto';c.append(av,tx,el('i',null,'›'));c.onclick=ozWeekDlg;return c}
viewDsh=(function(old){return function(m){old(m);try{if(ozHasIa())m.prepend(ozWeekCard())}catch(_){}}})(viewDsh);
/* ---------- 3) conclusion du rapport ---------- */
const ozRpK=(k,ref)=>k+'|'+ref;
const ozRpDone=(k,ref)=>k==='M'?ref<today().slice(0,7):k==='A'?ref<today().slice(0,4):false;
function ozRpFacts(k,ref){const R=rpRange(k,ref),T=rpData(R.a,R.b),P=rpData(R.pa,R.pb),O=rpOpen(R.b),ck=rpCk(k,ref),cnt=(a,f)=>{const o={};a.forEach(x=>{const v=f(x)||'—';o[v]=(o[v]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,6).map(a=>a.join(' : ')).join(' ; ')||'—'};
return ['Période : '+R.lab+' (précédente : '+R.plab+').',
'Écarts créés : '+T.ecC.length+' (précédente '+P.ecC.length+') ; clôturés : '+T.ecD.length+' (précédente '+P.ecD.length+') ; P1 créés : '+T.ecC.filter(e=>gr(e)===1).length+'.',
'Écarts ouverts '+O.lab+' : '+O.ecO.length+' ; actions en retard : '+O.lt.length+'.',
'Zones des écarts : '+cnt(T.ecC,e=>e.z)+'.','Causes 5M : '+cnt(T.ecC,e=>e.cause)+'.',
'Améliorations créées : '+T.amC.length+' ; réalisées : '+T.amD.length+'.',
'Incidents : '+T.I.length+' (précédente '+P.I.length+') dont accidents : '+T.at.length+' ; quasi-accidents : '+T.qa.length+'.',
'Permis de travail : '+T.pm.length+' ; formations : '+T.fm.length+' ; simulations : '+T.sm.length+'.',
'Pression RIA : '+T.pr.length+' mesures, '+T.lo.length+' sous 2,5 bar.','Checklists : '+ck[0]+' / '+ck[1]+'.',
'Exemples d’écarts : '+T.ecC.slice(0,12).map(e=>'['+(e.z||'—')+', P'+(gr(e)||'?')+'] '+String(e.desc||'').slice(0,80)).join(' | '),
'Incidents : '+T.I.slice(0,8).map(e=>'['+(e.typ||'')+'] '+String(e.desc||'').slice(0,80)).join(' | ')].join('\n')}
async function ozRpMake(k,ref){const sys=iaBase+' Tu rédiges la partie « Conclusion et recommandations » d’un '+(k==='M'?'rapport mensuel':'rapport annuel')+' SST destiné à la direction. Français professionnel, factuel, sans Markdown. Réponds UNIQUEMENT en JSON : {"conclusion":"un paragraphe de 4 à 6 phrases : bilan, points forts, points faibles, évolution par rapport à la période précédente","recommandations":["4 à 6 recommandations concrètes et priorisées pour la période suivante"]}. N’utilise que les chiffres fournis.';
const a=await ozAI(sys,ozRpFacts(k,ref),true),rc=(Array.isArray(a.recommandations)?a.recommandations:[]).map(s=>String(s).trim()).filter(Boolean);
const t=String(a.conclusion||'').trim()+(rc.length?'\n\nRecommandations :\n'+rc.map(s=>'• '+s).join('\n'):'');if(!t.trim())throw {status:0,msg:'réponse vide'};
(db.rpc=db.rpc||{})[ozRpK(k,ref)]={t,at:today()};save();return t}
async function rpHook(k,ref,h){if(k!=='M'&&k!=='A')return;const o=(db.rpc||{})[ozRpK(k,ref)];if(!o||!String(o.t||'').trim())return;
h.sec('Conclusion et recommandations');String(o.t).split('\n').forEach(l=>h.txt(l||' ',22));}
drawRapportP=(function(old){return async function(k,ref){
 try{if((k==='M'||k==='A')&&ozRpDone(k,ref)&&!(db.rpc||{})[ozRpK(k,ref)]&&ozHasIa()&&navigator.onLine!==false&&!iaCfg().conf){const key=ozRpK(k,ref);S.ozRp=S.ozRp||{};
  if(!S.ozRp[key])S.ozRp[key]=ozRpMake(k,ref).then(t=>{setTimeout(()=>{try{const ta=$('.ozrt');if(view==='rp'&&ta&&!ta.value)render()}catch(_){}},50);return t}).catch(()=>null);await Promise.race([S.ozRp[key],new Promise(r=>setTimeout(r,30000))])}}catch(_){}
 return old.apply(this,arguments)}})(drawRapportP);
viewRp=(function(old){return function(m){old(m);try{const s=S.rp||{},k=s.k,ref=(s.r||{})[k];if((k!=='M'&&k!=='A')||!ref)return;const key=ozRpK(k,ref),o=(db.rpc||{})[key];
 const c=el('div','card ozrp'),h=el('div','ozrh');h.append(el('b',null,'✨ Conclusion et recommandations'),el('span','meta',o?'Écrite par Ossy · modifiable':'Ossy l’écrit à partir des chiffres de la période'));c.appendChild(h);
 const ta=el('textarea','ozrt');ta.rows=7;ta.value=o?o.t:'';ta.placeholder='Pas encore de conclusion. Touchez « ✨ Écrire avec Ossy ».';c.appendChild(ta);
 ta.onchange=()=>{(db.rpc=db.rpc||{})[key]={t:ta.value.trim(),at:today(),ed:1};save();render()};
 const r=el('div','row'),g=el('button','btn pri',o&&o.t?'🔄 Réécrire':'✨ Écrire avec Ossy');g.type='button';
 g.onclick=()=>ozOk(async()=>{ozBusy(g,1,'⏳ Ossy écrit…');try{await ozRpMake(k,ref);render()}catch(e){info(iaErr(e))}finally{ozBusy(g,0)}});r.appendChild(g);
 if(o&&o.t){const x=el('button','btn','Retirer du rapport');x.type='button';x.onclick=()=>{db.rpc[key]={t:'',at:today()};save();render()};r.appendChild(x)}
 if(!ozHasIa())g.onclick=()=>info('Ajoutez d’abord une clé IA : Paramètres → Assistant IA.');
 c.appendChild(r);const ap=[...m.querySelectorAll('.sec')].find(q=>q.textContent==='Aperçu');if(ap)ap.before(c);else m.appendChild(c)}catch(_){}}})(viewRp);
/* ---------- raccourcis dans Ossy et le brief ---------- */
viewIa=(function(old){return function(m){old(m);try{const hb=m.querySelector('.iahd>div:last-child');if(hb&&m.querySelector('.iach')){const b=el('button','btn sm','🧠');b.title='Mémoire d’Ossy';b.onclick=ozMemDlg;hb.prepend(b)}
 const sg=m.querySelector('.iasg');if(sg){const w=el('button','chip ozc','📈 تحليل السيمانة');w.type='button';w.onclick=ozWeekDlg;const me=el('button','chip','🧠 شنو كتعقل؟');me.type='button';me.onclick=ozMemDlg;const p=sg.querySelector('.chip:not(.ozp):not(.ozc)');sg.insertBefore(w,p);sg.appendChild(me)}}catch(_){}}})(viewIa);
ossyBrief=(function(old){return function(){old.apply(this,arguments);try{if(!ozHasIa())return;const r=$('#dlg .row');if(!r)return;const b=el('button','btn','📈 Analyse semaine');b.onclick=ozWeekDlg;r.prepend(b)}catch(_){}}})(ossyBrief);
