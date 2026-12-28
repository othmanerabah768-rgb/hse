/* ===== accueil + hub matériel ===== */
const secH=(tx,btn)=>{const d=el('div','sec');d.appendChild(el('span',null,tx));if(btn)d.appendChild(btn);return d};
function viewHome(m){
warnBox(m);homeHero(m);try{favRow(m)}catch(_){}
const nb=el('button','btn sm pri','+ Tâche');nb.onclick=()=>taskForm();
m.appendChild(secH('☀️ Aujourd’hui',nb));viewTd(m);
try{agenda(m,1)}catch(_){}try{iaCard(m)}catch(_){}
{const nt=db.nt||[],mb=el('button','btn sm','Tout voir ›');mb.onclick=()=>goto_('nt');m.appendChild(secH('📝 Mur d’idées'+(nt.length?' · '+nt.length:''),mb));quickNote(m);wallNotes(m,false)}
{const c=el('div','tile wide');c.style.margin='14px 16px 0';const e=el('div','e');e.appendChild(icoDiv('dsh'));const tx=el('div','tx');tx.append(el('b',null,'Dashboard'),el('span',null,'Indicateurs : écarts, plan d’action, checklists, travaux…'));c.append(e,tx);c.onclick=()=>goto_('dsh');m.appendChild(c)}}
function viewSst(m){
const O=db.ec.filter(x=>x.st!=='done'),oe=O.length,oa=db.am.filter(x=>x.st!=='done').length,g=el('div','hub'),lt=[...O,...db.am.filter(x=>x.st!=='done')].filter(late).length,p=n=>O.filter(x=>gr(x)===n).length;
const it=[];try{rjHub(it)}catch(_){}if(p(1))it.push(p(1)+' écart(s) P1 urgent(s) ouvert(s)');if(lt)it.push(lt+' action(s) en retard');{const n=pdpAll().filter(x=>x.st==='sign').length;if(n)it.push(n+' plan(s) de prévention à faire signer')}if(twLateN())it.push(twLateN()+' permis de travaux ouvert(s) depuis 3 jours ou plus');if(oe-p(1)>0&&!p(1))it.push(oe+' écart(s) ouvert(s)');
g.appendChild(hero('📋','À traiter en priorité',it,'Voir le plan d’action','pl'));
const pp=el('div','pp');[[1,'#e03b3b'],[2,'#e08a1e'],[3,'#2383e2']].forEach(([n,c])=>{const i=el('i','P'+n+' · '+p(n));i.style.background=c;pp.appendChild(i)});
g.appendChild(tile2('ec','Écarts',oe+' ouvert(s)','ec',p(1)>0,{mid:pp}));
g.appendChild(tile2('pl','Plan d’action',(oe+oa)+' action(s) à suivre','pl',lt>0,{badge:lt||0}));if(!lt)g.lastChild.querySelector('.bdg')?.remove();
g.appendChild(tile2('am','Améliorations',oa+' ouverte(s)','am',0));
g.appendChild(tile2('fl','Fiches d’enquête',db.ec.filter(x=>x.fi).length+' fiche(s)','fl',0));
{const op=twAll().filter(x=>x.st!=='done').length,tl=twLateN();g.appendChild(tile2('tw','Registre de travaux',op+' en cours'+(tl?' · '+tl+' permis en retard':''),'tw',tl>0,{badge:tl||0}));if(!tl)g.lastChild.querySelector('.bdg')?.remove()}
{const o=pdpAll().filter(x=>x.st!=='done').length,sg=pdpAll().filter(x=>x.st==='sign').length;g.appendChild(tile2('📑','Plans de prévention',o+' en cours'+(sg?' · '+sg+' à signer':''),'pdp',0))}
g.appendChild(tile2('📷','Documents',scnAll().length?scnAll().length+' copie(s)':'Photo → copie + remplissage','scn',0));
{const A=incStats();g.appendChild(tile2('inc','Incidents',A.op+' ouvert(s)'+(A.sans!=null?' · '+A.sans+' j sans accident':''),'inc',A.op>0,{badge:A.op||0}));if(!A.op)g.lastChild.querySelector('.bdg')?.remove()}
{const a=simStats(),f=fmStats();g.appendChild(tile2('🔁','Simulations',(()=>{const M=simMonth();return M.L.length?(M.done.length+' / '+M.L.length+' prévue(s) ce mois'):(a.cm?'✅ faite ce mois':'⏳ pas encore ce mois')})()+' · '+a.yr+' cette année','sim',!a.cm&&rjDX()>=20));g.appendChild(tile2('🎓','Formations',f.n+' cette année · '+f.pp+' personne(s)','fm',0));{const L=obData();g.appendChild(tile2('🎯','Mes objectifs',L.filter(o=>o.s==='ok').length+' / '+L.length+' atteints','ob',L.some(o=>o.s==='bad')))}}
{const A=aspStats();g.appendChild(tile2('🌿','Aspects environnementaux',A.n+' aspect(s)'+(A.sig?' · '+A.sig+' significatif(s)':''),'asp',A.sa>0))}
{const A=mchAll(),t=A.length?mchStats()[0]:null;g.appendChild(tile2('⚙️','Machines',!A.length?'Importer la liste':A.length+' machines'+(t&&t.ec+t.inc?' · '+t.n+' : '+(t.ec+t.inc)+' problème(s)':''),'mch',0))}
{const t_=tile2('📤','Rapports et exports','Journalier · mensuel · Excel · Présentation','rp',0,{wide:1});t_.onclick=repHub;g.appendChild(t_)}
m.append(el('div','sub','SST et environnement : écarts, plan d’action, incidents, aspects environnementaux.'),g)}
