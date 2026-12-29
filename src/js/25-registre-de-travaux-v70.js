/* ===== Registre de travaux v70 ===== */
const TW_FN=['Responsable de filière','Chef de ligne','Agent de maintenance','Agent technique','Agent 5S','Animateur HSE'];
const TW_SV=['Service maintenance','Service chaudronnerie','Euromel','Rio Steal','Les Ateliers Mr'];
const TW_EPI_C=['Lunettes de protection','Gants de protection','Masque respiratoire','Bouchons anti-bruit','Chaussures de protection'];
const TWT={
hau:{n:'Travail en hauteur',i:'🪜',ref:'PS-01/FO-03 · V03',X:[],X2:[],G:[
{k:'mat',l:'Matériels utilisés',o:['Échelle simple','Échelle double','Échelle coulisse','Échafaudage','Nacelle'],t:'Autre matériel à préciser'},
{k:'ri',l:'Risques identifiés',o:['Plan de stationnement incliné (risque de renversement de la nacelle)','Chute de hauteur','Chute d’objet','Machine en marche','Travail en co-activité','Passage du palan','Proximité de passages engins/piétons','Risque électrique (manipulation des équipements sous tension)','Travaux sur canalisation pleine (eau, air…)','Manipulation des parties tranchantes','Manipulation des pièces lourdes'],t:'Autre à préciser'},
{k:'mp',l:'Moyens de prévention et/ou de protection',c:1,o:['Consignation électrique','Fermeture des vannes de la canalisation','Arrêt de la machine','Fiche de vérification d’harnais de sécurité, de la longe et de l’absorbeur d’énergie','Balisage de la zone de travail','Suivi des travaux par un animateur SST','Port des équipements de protection individuelle'],t:'Autre à préciser'},
{k:'ep',l:'EPI à utiliser',c:1,o:['Harnais','Absorbeur d’énergie','Longe avec mousquetons','Casque de protection','Lunettes de protection','Gants de protection','Masque respiratoire','Bouchons anti-bruit','Chaussures de protection'],t:'Autre EPI à préciser'}]},
feu:{n:'Permis de feu',i:'🔥',ref:'PS-01/FO-07 · V06',X:[],X2:[],G:[
{k:'tx',l:'Type de travaux',o:['Chalumeau','Meulage','Tronçonnage','Arc électrique'],t:'Autre à préciser'},
{k:'ri',l:'Risques identifiés',o:['Produits inflammables à proximité (silane, PE, PVC, cartons)','Machine en marche','Travail en hauteur','Proximité de passages engins/piétons','Risque électrique (manipulation des équipements sous tension)','Travail en co-activité','Manipulation des parties tranchantes','Manipulation des pièces lourdes'],t:'Autre à préciser'},
{k:'rd',l:'Risques et/ou dommages potentiels',o:['Explosion','Incendie','Éclatement du disque','Projection des étincelles','Exposition aux poussières','Écrasement','Fracture','Exposition au bruit','Trébuchement','Brûlures','Plaies'],t:'Autre à préciser'},
{k:'mp',l:'Moyens de prévention et/ou de protection',c:1,o:['Consignation de l’équipement','Arrêt de la machine','Déplacement de produits inflammables','Utilisation de la nacelle','Couverture anti-feu','Arrosage de la zone de travail','Balisage','Vérification de l’état de la tronçonneuse : câbles de branchement, disque, carter de protection','Vérification de l’état des bouteilles d’acétylène et d’oxygène : clapet anti-retour, flexibles, position des bouteilles, serrage des raccords, état des roues de chariot','Nettoyage de la zone de travail','Suivi des travaux par un animateur SST'],t:'Autre à préciser'},
{k:'pi',l:'Moyens de première intervention en cas d’incendie',x:1,t:'Type(s) et nombre(s) d’extincteur(s)'},
{k:'ep',l:'EPI à utiliser',c:1,o:['Masque de soudure','Lunettes de protection','Gants de protection','Manchette de protection','Masque respiratoire','Bouchons anti-bruit','Chaussures de protection'],t:'Autre EPI à préciser'}]},
chi:{n:'Produits chimiques liquides',i:'🧪',ref:'PS-01/FO-37 · V05',X:[['np','Nom du produit'],['qd','Quantité demandée (L)'],['lu','Lieu d’utilisation'],['ut','Nom(s) et prénom(s) d’utilisateur(s)']],X2:[['qr','Quantité restante (L)'],['zs','Zone de stockage']],G:[
{k:'pg',l:'Identification des pictogrammes de danger',o:['Produit toxique','Produit irritant','Produit inflammable','Produit comburant','Produit explosif','Produit dangereux pour l’environnement','Produit corrosif','Produit sous pression']},
{k:'ri',l:'Risques identifiés',o:['Produit classé ATEX','Produits non compatibles','Risque électrique (intervention sur des équipements sous tension)','Espace confiné','Machine en marche','Présence des sources de feu à côté','Intervention sur des parties tranchantes','Travail en hauteur','Travail en co-activité'],t:'Autre à préciser'},
{k:'mp',l:'Moyens de prévention et/ou de protection',c:1,o:['Consignation de l’équipement','Arrêt de la machine','Arrêt des sources de feu','Balisage','Suivi des travaux par un animateur SST'],t:'Autre à préciser'},
{k:'pi',l:'Moyens de première intervention en cas d’incendie',x:1,t:'Type(s) et nombre(s) d’extincteur(s)'},
{k:'ep',l:'EPI à utiliser',c:1,o:['Masque facial','Lunettes de protection','Gants de protection','Tenue de travail jetable','Masque respiratoire','Bouchons anti-bruit','Chaussures de protection'],t:'Autre EPI à préciser'},
{k:'fn',l:'En fin de travaux',o:['Matière première','Déchet']}]},
net:{n:'Permis de nettoyage',i:'🧽',ref:'PS-01/FO-20 · V02',X:[['mz','Machine / zone'],['en','Équipement(s) à nettoyer'],['mpu','Matériels et produits à utiliser']],X2:[['df','Date fin']],G:[
{k:'ri',l:'Identification et analyse des dangers',o:['Machine en marche ou énergie résiduelle','Produits chimiques de nettoyage','Sol glissant','Risque électrique (équipements sous tension)','Parties tranchantes ou chaudes','Projection de liquide','Inhalation de vapeurs','Espace confiné','Travail en hauteur','Travail en co-activité'],t:'Autre danger à préciser'},
{k:'mp',l:'Actions correctives et/ou préventives',c:1,o:['Consignation de l’équipement','Arrêt de la machine','Balisage de la zone','Signalisation du sol glissant','Ventilation de la zone','Fiche de données de sécurité (FDS) du produit disponible','Suivi des travaux par un animateur SST'],t:'Autres actions (une par ligne : action | responsable | délai)'},
{k:'ep',l:'EPI à utiliser',c:1,o:['Lunettes de protection','Gants de protection','Masque respiratoire','Tenue de travail jetable ou étanche','Chaussures de protection','Bouchons anti-bruit'],t:'Autre EPI à préciser'}]},
con:{n:'Consignation / Déconsignation',i:'🔒',ref:'PS-01/FO-36 · V02',X:[['c1','Chargé de consignation 1 (nom / fonction)'],['c2','Chargé de consignation 2 (nom / fonction)'],['dmn','Demande de travaux de maintenance N°'],['mc','Matériel(s) ou équipement(s) à consigner']],X2:[['dd','Déconsignation réalisée le (date et heure)'],['dcc','Chargé de déconsignation (nom)']],G:[
{k:'ty',l:'Type de consignation',o:['Consignation électrique','Consignation mécanique']},
{k:'mp',l:'Consignations effectuées (cocher celles qui s’appliquent)',c:1,o:['Électrique : séparation de l’équipement des sources de tension électrique','Électrique : condamnation en position d’ouverture des organes de séparation','Électrique : identification sur place de l’ouvrage (balisage + panneau de signalisation)','Électrique : vérification de l’absence de tension électrique','Mécanique : coupure de l’énergie pneumatique','Mécanique : coupure de l’énergie hydraulique','Mécanique : désaccouplement ou immobilisation d’un élément de transmission','Mécanique : identification sur place de l’ouvrage (balisage + panneau de signalisation)'],t:'Autre(s) à préciser'},
{k:'mu',l:'Matériels utilisés',o:['Multimètre','Testeur de tension','Pince à dénuder','Pince coupante','Tournevis'],t:'Autre outillage à préciser'},
{k:'ep',l:'EPI à utiliser',c:1,o:['Gants diélectriques','Gants anti-coupure','Chaussures diélectriques','Masque facial','Lunettes de protection'],t:'Autre EPI à préciser'},
{k:'vs',l:'Validation (le permis n’est opérationnel qu’après validation du service SST)',c:1,o:['Visa du service SST obtenu']}]},
aut:{n:'Autre permis',i:'📄',ref:'',X:[],X2:[],G:[
{k:'ri',l:'Risques identifiés',o:[],t:'Risques à préciser'},
{k:'mp',l:'Moyens de prévention et/ou de protection',c:1,o:[],t:'Moyens à préciser (un par ligne)'},
{k:'ep',l:'EPI à utiliser',c:1,o:['Casque de protection','Lunettes de protection','Gants de protection','Masque respiratoire','Bouchons anti-bruit','Chaussures de protection'],t:'Autre EPI à préciser'}]}};
const HFI=[['Harnais de sécurité · éléments de sécurité',['État des sangles (coupures, usure, brûlures, traces de produits chimiques, dommages divers)','État des coutures de sécurité (fils coupés, distendus, usés)','État des anneaux d’accrochage (déformation, marque, usure, corrosion)','État des boucles de fermeture (déformation, marque, usure, corrosion)','Compatibilité et état du connecteur','État des protections (gaine tubulaire pontet, protection cuisses)','Vérification du bon passage de la sangle dans la boucle de fermeture'],'h'],
['Harnais de sécurité · éléments de confort',['État du dosseret, tours de cuisse, gilet, plaque dorsale, écarteur, porte matériel, passants','État des coutures de maintien','Fonctionnement des boucles de réglage'],'h'],
['Longe',['État de la corde (coupure, usure générale, point dur, point mou, brûlure)','État des coutures de sécurité (fils coupés, déchirés, distendus, usés)','État des mousquetons (déformé, marqué, fissuré, usé, corrodé)','Compatibilité des connecteurs (mousquetons)'],'l'],
['Absorbeur d’énergie',['État de la sangle (coupure, usure, brûlure)','État des coutures de sécurité (fils coupés, déchirés, distendus, usés)','État des mousquetons (déformé, marqué, fissuré, usé, corrodé)','État des éléments de verrouillage (rivet, vis d’assemblage)'],'a']];
const nowT=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const twAll=()=>db.tw||(db.tw=[]);
const twBn=x=>x.bon?'Bon n° '+x.bon:'Travaux du '+frs(x.date);
const twFind=id=>twAll().find(a=>a.id===id);
const twFreq=(k)=>{const c={};twAll().forEach(x=>{if(x[k])c[x[k]]=(c[x[k]]||0)+1});return c};
const twSvcs=()=>{const c=twFreq('svc');return [...new Set([...TW_SV,...Object.keys(c)])].sort((a,b)=>(c[b]||0)-(c[a]||0)||TW_SV.indexOf(a)-TW_SV.indexOf(b))};
const twNames=()=>{const m={};twAll().slice().reverse().forEach(x=>{if(x.dem)m[x.dem]=x.fn||m[x.dem]||''});return m};
const twDays=(p,x)=>{const b=(p.pro&&p.pro.length?p.pro[p.pro.length-1].d:null)||p.d||x.date;return b?dAgo(b):0};
const twLate=(p,x)=>p.st!=='done'&&twDays(p,x)>=3;
const twLateN=()=>twAll().filter(x=>x.st!=='done').reduce((n,x)=>n+x.pm.filter(p=>twLate(p,x)).length,0);
const twNoCopy=()=>twAll().filter(x=>x.st!=='done').reduce((n,x)=>n+x.pm.filter(p=>p.st!=='done'&&!p.ph).length,0);
function twItems(p){const T=TWT[p.k]||TWT.aut,L=[];T.G.filter(g=>g.c).forEach(g=>{(p.g[g.k]||[]).forEach(o=>L.push(g.k+'|'+o));if(g.t&&(p.go||{})[g.k]&&g.k==='mp')(p.go[g.k]).split('\n').map(s=>s.trim()).filter(Boolean).forEach(s=>L.push(g.k+'|'+s))});return L}
const twFicheKey=k=>/^mp\|Fiche de vérification/.test(k);
function twCond(p){const it=twItems(p),ok=it.filter(k=>twFicheKey(k)?(p.fn||[]).length>0:(p.ok||[]).includes(k));return {n:it.length,ok:ok.length,all:it.length>0&&ok.length===it.length}}
function twBadges(p,x){
const B=[],c=twCond(p);
if(p.st==='done')B.push(['✔ Clôturé','ok']);
else{if(twLate(p,x))B.push(['⏱ '+twDays(p,x)+' j','bad']);
if(!p.num)B.push(['📝 N° à saisir','warn']);
if(!c.n)B.push(['📝 À compléter','warn']);else B.push([c.all?'✅ Autorisé':'⏳ Conditions '+c.ok+'/'+c.n,c.all?'ok':'warn']);
if(!p.ph)B.push(['⚠ Sans copie signée','bad'])}
return B}
function twChips(list,sel,multi,onch,lab){const w=el('div','chips');const build=()=>{w.innerHTML='';list.forEach(o=>{const c=el('button',null,lab?lab(o):o);c.type='button';c.classList.toggle('on',sel.includes(o));c.onclick=()=>{const i=sel.indexOf(o);if(i>=0)sel.splice(i,1);else{if(!multi)sel.length=0;sel.push(o)}build();onch&&onch()};w.appendChild(c)})};build();return w}
function twSheet(title){const d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';if(!d._sh){d._sh=1;d.addEventListener('close',()=>{d.className=''})}d.appendChild(el('h2',null,title));const bd=el('div','fb');d.appendChild(bd);return [d,bd]}
function twField(bd,lab,type,val,ph){bd.appendChild(el('label',null,lab));const i=el(type==='area'?'textarea':'input');if(type==='area')i.rows=3;else i.type=type||'text';i.value=val||'';if(ph)i.placeholder=ph;bd.appendChild(i);return i}
function twBtns(d,okL,okF,extra){const r=el('div','row'),ok=el('button','btn pri',okL||'Enregistrer'),no=el('button','btn','Annuler');ok.onclick=okF;no.onclick=()=>d.close();r.append(ok,no);(extra||[]).forEach(e=>r.appendChild(e));d.appendChild(r);if(!d.open)d.showModal()}
function twForm(x){
const nw=!x,v=x||{bon:'',date:today(),heure:nowT(),svc:'',dem:'',fn:'',z:'',desc:''},[d,bd]=twSheet(nw?'🛠 Nouveau travail':'Modifier le travail');
bd.appendChild(el('div','fs','1 · Qui fait les travaux ?'));
const sv=twField(bd,'Service / sous-traitant','text',v.svc,'Choisir ou écrire…');const sl=[];
bd.appendChild(twChips(twSvcs().slice(0,8),sl,0,()=>{sv.value=sl[0]||''}));
bd.appendChild(el('div','fs','2 · Où ?'));
const z=twField(bd,'Zone d’intervention','text',v.z,'Choisir ou écrire…');const zs=[];bd.appendChild(twChips(zl().filter(a=>a!=='Non classé').slice(0,12),zs,0,()=>{z.value=zs[0]||''}));
let mc=null;if(mchAll().length||v.mch){mc=twField(bd,'Machine — facultatif','text',v.mch);bd.appendChild(mchField(mc,()=>z.value,a=>{if(a.z)z.value=a.z}))}
bd.appendChild(el('div','fs','3 · Quoi ?'));
const ds=twField(bd,'Nature des travaux','area',v.desc,'Décrire en quelques mots…');{const mb=micBox(ds);if(mb)bd.appendChild(mb)}
const ty=[];if(nw){bd.appendChild(el('div','fs','4 · Quels permis ?'));bd.appendChild(twChips(Object.keys(TWT),ty,1,null,k=>TWT[k].i+' '+TWT[k].n));bd.appendChild(el('div','meta','Touchez ceux dont les travaux ont besoin. Aucun, si pas de permis.'))}
const mo=el('details','twmore');mo.open=!nw;mo.appendChild(el('summary',null,'➕ Plus de détails (n° de bon, date, demandeur…)'));bd.appendChild(mo);
const bon=twField(mo,'N° du bon de travaux (facultatif)','text',v.bon,'Ex. 1041895');bon.inputMode='numeric';
const dt=twField(mo,'Date de la demande','date',v.date),hr=twField(mo,'Heure','time',v.heure);
const dm=twField(mo,'Demandeur (nom)','text',v.dem,'Nom et prénom');const pk=el('div','pick');mo.appendChild(pk);const nm=twNames();
const fn=twField(mo,'Fonction','text',v.fn,'Choisir ou écrire…');
dm.oninput=dm.onfocus=()=>{pk.innerHTML='';const q=dm.value.toLowerCase().trim();Object.keys(nm).filter(n=>q&&n.toLowerCase().includes(q)&&n!==dm.value).slice(0,5).forEach(n=>{const r=el('div','pk',n+(nm[n]?' · '+nm[n]:''));r.onclick=()=>{dm.value=n;if(nm[n])fn.value=nm[n];pk.innerHTML=''};pk.appendChild(r)})};
const fnl=[];mo.appendChild(twChips(TW_FN,fnl,0,()=>{fn.value=fnl[0]||''}));
twBtns(d,nw?'Créer':'Enregistrer',()=>{
const b=bon.value.trim();
if(b&&twAll().some(a=>a!==x&&String(a.bon).trim()===b)){info('Ce numéro de bon existe déjà dans le registre.');return}
if(!sv.value.trim()){info('Indiquez le service ou le sous-traitant.');return}
const o=nw?{id:uid(),st:'open',pm:[],ph:[]}:x;
Object.assign(o,{bon:b,date:dt.value||today(),heure:hr.value,svc:sv.value.trim(),dem:dm.value.trim(),fn:fn.value.trim(),z:z.value.trim(),desc:ds.value.trim()});if(mc)o.mch=mchCanon(mc.value);
if(nw){Object.keys(TWT).filter(k=>ty.includes(k)).forEach(k=>o.pm.push(twNewPm(k,o)));twAll().unshift(o);logAdd('Travaux · '+twBn(o))}
save();d.close();S.twId=o.id;goto_('twd');if(nw)twMade(o)})}
/* travail tout juste créé : complété par le fichier 88 */
function twMade(x){}
function twNewPm(k,x){return {u:uid(),k,num:'',d:today(),h1:'',h2:'',svc2:x.svc,eq:[],chg:'',rep:'',g:{},go:{},x:{},ok:[],ph:'',st:'open',fn:[],pro:[]}}
function twPmForm(x,p){
const T=TWT[p.k]||TWT.aut,[d,bd]=twSheet(T.i+' '+T.n);
bd.appendChild(el('div','note',x.svc+(x.dem?' · '+x.dem+(x.fn?' ('+x.fn+')':''):'')+(x.z?' · '+x.z:'')));
if(T.ref)bd.appendChild(el('div','meta','Formulaire '+T.ref));
const X={};T.X.forEach(([k,l])=>{X[k]=twField(bd,l,'text',(p.x||{})[k])});
const G={},GO={};
T.G.forEach(g=>{bd.appendChild(el('div','fs',g.l));if(g.o&&g.o.length){G[g.k]=(p.g[g.k]||[]).slice();bd.appendChild(twChips(g.o,G[g.k],1))}
if(g.t){GO[g.k]=twField(bd,g.t,'area',(p.go||{})[g.k]);GO[g.k].rows=2}});
T.X2.forEach(([k,l])=>{X[k]=twField(bd,l,'text',(p.x||{})[k])});
const mo=el('details','twmore');mo.appendChild(el('summary',null,'➕ Détails du permis (n°, horaires, équipe…) · facultatif'));bd.appendChild(mo);
const num=twField(mo,'N° du permis','text',p.num,'Numéro donné pour ce permis');
const dt=twField(mo,'Date d’exécution','date',p.d),h1=twField(mo,'Heure début','time',p.h1),h2=twField(mo,'Heure fin','time',p.h2);
const s2=twField(mo,'Exécution : service / sous-traitant','text',p.svc2||x.svc);
mo.appendChild(el('label',null,'Équipe d’intervention'));const eq=[];for(let i=0;i<6;i++){const q=el('input');q.placeholder='Mr '+(i+1);q.value=(p.eq||[])[i]||'';mo.appendChild(q);eq.push(q)}
const chg=twField(mo,'Chargé d’opération','text',p.chg),rep=twField(mo,'Représentant de sous-traitant','text',p.rep);
const h={v:p.ph};phField(bd,h,'📷 Copie du permis signé');
twBtns(d,'Enregistrer',()=>{
Object.assign(p,{num:num.value.trim(),d:dt.value,h1:h1.value,h2:h2.value,svc2:s2.value.trim(),eq:eq.map(q=>q.value.trim()).filter(Boolean),chg:chg.value.trim(),rep:rep.value.trim(),ph:h.v||''});
p.x={};Object.keys(X).forEach(k=>p.x[k]=X[k].value.trim());p.g={};Object.keys(G).forEach(k=>p.g[k]=G[k]);p.go={};Object.keys(GO).forEach(k=>p.go[k]=GO[k].value.trim());
const it=twItems(p);p.ok=(p.ok||[]).filter(k=>it.includes(k));save();d.close();render()})}
function twFiche(x,p,f){
const nw=!f,v=f||{d:today(),ctl:LS.g('oss-ctl')||FIC.emit,u:'',h1:'',hc:nowT(),h2:'',z:x.z||'',hn:'',ln:'',an:'',pts:{},cc:{},ph:''},[d,bd]=twSheet('Fiche harnais · longe · absorbeur');
bd.appendChild(el('div','meta','Formulaire PS-01/FO-34 · V01 · Une fiche par personne'));
const dt=twField(bd,'Date de contrôle','date',v.d),ctl=twField(bd,'Contrôleur','text',v.ctl);
const nmL=[...(p.eq||[]),p.chg].filter(Boolean),us=twField(bd,'Utilisateur','text',v.u,'Nom de la personne');if(nmL.length)bd.appendChild(twChips(nmL,[],0,null)),[...bd.lastChild.children].forEach(b=>b.onclick=()=>{us.value=b.textContent});
const hs=twField(bd,'Heure début','time',v.h1),hc=twField(bd,'Heure de contrôle','time',v.hc),he=twField(bd,'Heure fin','time',v.h2),zz=twField(bd,'Zone de travail','text',v.z);
const hn=twField(bd,'Harnais n°','text',v.hn),ln=twField(bd,'Longe n°','text',v.ln),an=twField(bd,'Absorbeur n°','text',v.an);
const pts={...v.pts};let n=0;
HFI.forEach(([t,L])=>{const h=el('div','fs',t);bd.appendChild(h);const all=el('button','btn sm','Tout Oui');all.type='button';const rows=[];
L.forEach(l=>{const k='p'+(n++),r=el('div','fp'),tx=el('span',null,l),b=el('div','fpb');['Oui','Non'].forEach(o=>{const c=el('button',null,o);c.type='button';c.dataset.o=o;c.onclick=()=>{pts[k]=pts[k]===o?'':o;paint()};b.appendChild(c)});r.append(tx,b);bd.appendChild(r);rows.push([k,b])});
const paint=()=>rows.forEach(([k,b])=>[...b.children].forEach(c=>c.classList.toggle('on',pts[k]===c.dataset.o)));paint();
all.onclick=()=>{rows.forEach(([k])=>pts[k]='Oui');paint()};h.appendChild(all)});
bd.appendChild(el('div','fs','Conclusion'));const cc={...v.cc},cr=[['h','Harnais de sécurité'],['l','Longe'],['a','Absorbeur d’énergie']];
cr.forEach(([k,l])=>{const r=el('div','fp'),b=el('div','fpb');['Conforme','Non conforme'].forEach(o=>{const c=el('button',null,o);c.type='button';c.onclick=()=>{cc[k]=cc[k]===o?'':o;pa()};b.appendChild(c)});r.append(el('span',null,l),b);bd.appendChild(r);const pa=()=>[...b.children].forEach(c=>c.classList.toggle('on',cc[k]===c.textContent));pa()});
const h={v:v.ph};phField(bd,h,'📷 Copie de la fiche signée');
twBtns(d,'Enregistrer',()=>{
if(!us.value.trim()){info('Indiquez le nom de l’utilisateur.');return}
const okk={};let i=0;HFI.forEach(([,L,g])=>{const ok=L.every((_,j)=>pts['p'+(i+j)]==='Oui');i+=L.length;okk[g]=okk[g]===undefined?ok:okk[g]&&ok});Object.keys(okk).forEach(k=>{if(!cc[k]&&okk[k])cc[k]='Conforme'});
const o={d:dt.value,ctl:ctl.value.trim(),u:us.value.trim(),h1:hs.value,hc:hc.value,h2:he.value,z:zz.value.trim(),hn:hn.value.trim(),ln:ln.value.trim(),an:an.value.trim(),pts,cc,ph:h.v||''};
try{LS.s('oss-ctl',o.ctl)}catch(e){}
if(nw){o.u0=uid();(p.fn=p.fn||[]).push(o)}else Object.assign(f,o);
save();d.close();render()},nw?[]:[(()=>{const b=el('button','btn bad2','🗑');b.onclick=()=>ask('Supprimer cette fiche ?',()=>{p.fn=p.fn.filter(a=>a!==f);save();d.close();render()},'Supprimer');return b})()])}
function twPmType(x){
const [d,bd]=twSheet('＋ Ajouter un permis'),ty=[];bd.appendChild(twChips(Object.keys(TWT),ty,0,null,k=>TWT[k].i+' '+TWT[k].n));
twBtns(d,'Ajouter',()=>{if(!ty.length){info('Choisissez un type de permis.');return}const k=Object.keys(TWT).filter(a=>ty.includes(a))[0],p=twNewPm(k,x);x.pm.push(p);save();d.close();render();twPmForm(x,p)})}
function twProlong(x,p){
const [d,bd]=twSheet('⏱ Prolonger le permis');bd.appendChild(el('div','meta','Les travaux continuent : la nouvelle date remet le compteur à zéro.'));
const dt=twField(bd,'Prolongé jusqu’au','date',addD(today(),3)),why=twField(bd,'Raison','area','');
twBtns(d,'Prolonger',()=>{(p.pro=p.pro||[]).push({d:today(),to:dt.value,why:why.value.trim()});save();d.close();render()})}
function twPhotoPick(cb){const fi=el('input');fi.type='file';fi.accept='image/*';fi.onchange=async()=>{if(fi.files[0]){try{cb(await shrink(fi.files[0]))}catch(e){info('Image illisible.')}}};fi.click()}
function twView(src,del){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='';const i=el('img');i.src=src;i.style.cssText='width:100%;border-radius:12px';d.appendChild(i);const r=el('div','row'),c=el('button','btn pri','Fermer');c.onclick=()=>d.close();r.appendChild(c);
if(del){const b=el('button','btn bad2','🗑 Supprimer');b.onclick=()=>ask('Supprimer cette photo ?',()=>{del();d.close()},'Supprimer');r.appendChild(b)}d.appendChild(r);if(!d.open)d.showModal()}
function twShare(x){
const L=['*Travaux — '+twBn(x)+'*','Date : '+dq(x.date||x.dd||today()),'Service : '+x.svc,'Demandeur : '+x.dem+(x.fn?' ('+x.fn+')':''),x.z&&'Zone : '+x.z,x.mch&&'Machine : '+x.mch,x.desc&&'Travaux : '+x.desc,'Statut : '+(x.st==='done'?'Terminé':'En cours')].filter(Boolean);
const im=[];x.pm.forEach(p=>{const T=TWT[p.k]||TWT.aut,c=twCond(p);L.push('• '+T.n+(p.num?' n° '+p.num:'')+' — '+(p.st==='done'?'clôturé':c.all?'autorisé':'conditions '+c.ok+'/'+c.n));if(p.ph)im.push([p.ph,'permis-'+(p.num||p.k)])});
(x.ph||[]).forEach((o,i)=>im.push([o.i,'travaux-'+(i+1)]));shareIt(L.join('\n'),im)}
function twClose(x){
const op=x.pm.filter(p=>p.st!=='done');
ask(op.length?'Terminer ce travail ? '+op.length+' permis ouvert(s) seront clôturés.':'Marquer ce travail comme terminé ?',()=>{const n=new Date().toISOString();op.forEach(p=>{p.st='done';p.fin=n});x.st='done';x.dd=today();save();render();setTimeout(()=>ossyWin('✔ الخدمة تسالات والـ permis تسدو. خدمة مزيانة!'),250)},'Terminer')}
function twAspLink(x,p){
const T=TWT[p.k],xx=p.x||{},fin=(p.g&&p.g.fn)||[],cur=p.asp&&aspAll().find(a=>a.id===p.asp);
if(cur){const b=el('button','btn sm','🌿 '+cur.id);b.onclick=()=>{S.asp=S.asp||{q:'',f:''};S.asp.q=cur.id;goto_('asp')};return b}
const b=el('button','btn sm','🌿 Ajouter au registre environnemental');
b.onclick=()=>{const pre=p.k==='chi'?{act:'Utilisation de produit chimique'+(xx.np?' : '+xx.np:'')+(xx.lu?' ('+xx.lu+')':''),asp:'Produit chimique'+(xx.np?' : '+xx.np:'')+(fin.includes('Déchet')?' · déchet en fin de travaux':'')+(xx.qd?' · '+xx.qd+' L':''),imp:'Pollution du sol ou de l’eau, déchet dangereux'}:{act:'Nettoyage'+(xx.en?' : '+xx.en:xx.mz?' : '+xx.mz:''),asp:'Eaux de nettoyage, produits utilisés, chiffons souillés'+(xx.mpu?' ('+xx.mpu+')':''),imp:'Pollution de l’eau et production de déchets'};
aspForm(null,Object.assign(pre,{z:x.z||'',src:(/^Permis/.test(T.n)?'':'Permis ')+T.n+' · '+twBn(x),_after:v=>{p.asp=v.id;save();render()}}))};
return b}
const TWSTL=['Remplir le permis','Contrôle avant démarrage','Copie signée','Clôture'];
function twStep(p){const c=twCond(p);return p.st==='done'?4:!c.n?0:!c.all?1:!p.ph?2:3}
function twNextTxt(p){const s=twStep(p);return s===0?'✏️ remplir le permis':s===1?'☑ cocher les conditions':s===2?'📷 copie signée':s===3?'✔ clôturer':''}
function twPmMenu(x,p){
const T=TWT[p.k]||TWT.aut,[d,bd]=twSheet(T.i+' '+T.n);d.querySelector('.row')&&0;
const B=(l,f)=>{const b=el('button','btn',l);b.style.cssText='width:100%;margin:5px 0;text-align:left;padding:13px';b.onclick=()=>{d.close();f()};bd.appendChild(b)};
B('✏️ Modifier le permis (tous les champs)',()=>twPmForm(x,p));
B('🔢 Numéro du permis'+(p.num?' : '+p.num:''),()=>askText('N° du permis','Numéro donné pour ce permis',n=>{p.num=n||'';save();render()}));
if(p.st!=='done')B('⏱ Prolonger le permis',()=>twProlong(x,p));
B(p.ph?'📷 Remplacer la copie signée':'📷 Ajouter la copie signée',()=>twPhotoPick(s=>{p.ph=s;save();render()}));
B('✨ Remplir depuis une photo',()=>scnStart({x,p}));
if(p.ph)B('🗑 Retirer la copie signée',()=>{p.ph='';save();render()});
if(p.k==='hau'&&p.st!=='done')B('🪢 Nouvelle fiche harnais',()=>twFiche(x,p));
if((p.k==='chi'||p.k==='net')){const b=twAspLink(x,p);b.style.cssText='width:100%;margin:5px 0;text-align:left;padding:13px';bd.appendChild(b)}
if(p.st==='done')B('↺ Rouvrir le permis',()=>{p.st='open';delete p.fin;x.st='open';delete x.dd;save();render()});
B('🗑 Supprimer le permis',()=>ask('Supprimer ce permis ?',()=>{x.pm=x.pm.filter(a=>a!==p);save();render()},'Supprimer'));
const r=el('div','row'),c=el('button','btn','Fermer');c.onclick=()=>d.close();r.appendChild(c);d.appendChild(r);if(!d.open)d.showModal()}
function twPmCard(x,p){
const T=TWT[p.k]||TWT.aut,c=el('div','item twp'),s=twStep(p),cd=twCond(p);
const h=el('div','twh');h.style.cssText='display:flex;align-items:center;gap:8px';const tt=el('b',null,T.i+' '+T.n);tt.style.flex='1';h.appendChild(tt);
const nb=el('button','btn sm',p.num?'n° '+p.num:'＋ N°');nb.onclick=()=>askText('N° du permis','Numéro donné pour ce permis',n=>{p.num=n||'';save();render()});h.appendChild(nb);
const mb=el('button','btn sm','⋯');mb.setAttribute('aria-label','Plus d’actions');mb.onclick=()=>twPmMenu(x,p);h.appendChild(mb);c.appendChild(h);
const pg=el('div','twpg');for(let i=0;i<4;i++)pg.appendChild(el('span',s>i?'on':s===i?'cur':''));c.appendChild(pg);
c.appendChild(el('div','twst',s===4?'✔ Permis clôturé':'Étape '+(s+1)+'/4 · '+TWSTL[s]+(s===1?' · '+cd.ok+'/'+cd.n:'')+(twLate(p,x)?' · ⏱ '+twDays(p,x)+' j':'')));
const inf=[p.d&&frs(p.d),(p.h1||p.h2)&&(p.h1||'…')+'–'+(p.h2||'…'),p.svc2&&p.svc2!==x.svc&&p.svc2,(p.eq||[]).length&&'👥 '+p.eq.length].filter(Boolean).join(' · ');if(inf)c.appendChild(el('div','meta',inf));
if((p.pro||[]).length){const l=p.pro[p.pro.length-1];c.appendChild(el('div','meta','⏱ Prolongé le '+frs(l.d)+(l.to?' jusqu’au '+frs(l.to):'')+(l.why?' · '+l.why:'')))}
const it=twItems(p);
if(it.length){const dd=el('details','twmore');dd.open=s===1;dd.appendChild(el('summary',null,'☑ Contrôle avant démarrage · '+cd.ok+'/'+cd.n+(cd.all?' ✅':'')));
it.forEach(k=>{const lab=k.split('|').slice(1).join('|'),au=twFicheKey(k),on=au?(p.fn||[]).length>0:(p.ok||[]).includes(k),r=el('button','twk'+(on?' on':''));r.type='button';r.append(el('i',null,on?'✔':''),el('span',null,lab+(au?' ('+(p.fn||[]).length+' fiche'+((p.fn||[]).length>1?'s':'')+')':'')));
r.onclick=()=>{if(p.st==='done')return;if(au){info('Cette condition est validée par les fiches harnais : ajoutez une fiche.');return}p.ok=p.ok||[];const i=p.ok.indexOf(k);if(i>=0)p.ok.splice(i,1);else p.ok.push(k);if(twCond(p).all&&!p.auth)p.auth=new Date().toISOString();if(!twCond(p).all)delete p.auth;save();render()};dd.appendChild(r)});
if(p.k==='hau'){dd.appendChild(el('div','fs','Fiches harnais ('+(p.fn||[]).length+')'));(p.fn||[]).forEach(f=>{const r=el('div','twf'),cc=f.cc||{};r.append(el('b',null,f.u),el('span','meta',[f.hn&&'H n° '+f.hn,f.ln&&'L n° '+f.ln,f.an&&'A n° '+f.an,frs(f.d)].filter(Boolean).join(' · ')+' · '+(['h','l','a'].map(k=>cc[k]==='Conforme'?'✔':cc[k]?'✖':'·').join(' '))));r.onclick=()=>twFiche(x,p,f);dd.appendChild(r)});
if(p.st!=='done'){const b=el('button','btn sm','＋ Fiche harnais');b.onclick=()=>twFiche(x,p);dd.appendChild(b)}}
c.appendChild(dd)}
if(p.ph){const w=el('div','phv'),i=el('img');i.src=p.ph;i.onclick=()=>twView(p.ph);w.appendChild(i);w.style.maxWidth='140px';c.appendChild(w)}
if(s===0){const b=el('button','btn pri twgo','✏️ Remplir le permis');b.onclick=()=>twPmForm(x,p);c.appendChild(b)}
else if(s===1)c.appendChild(el('div','meta','👆 Touchez chaque condition vérifiée sur place.'));
else if(s===2){const b=el('button','btn pri twgo','📷 Prendre la copie signée');b.onclick=()=>twPhotoPick(u=>{p.ph=u;save();render()});c.appendChild(b)}
else if(s===3){const b=el('button','btn pri twgo','✔ Clôturer le permis');b.onclick=()=>{p.st='done';p.fin=new Date().toISOString();save();render();try{ossyPop('cheer','✔ الـ permis تسد. برافو!')}catch(_){}};c.appendChild(b)}
return c}
function viewTwd(m){
const x=twFind(S.twId);if(!x){goto_('tw');return}
const tb=el('div','tabs'),bb=el('button','chip','← Travaux');bb.onclick=()=>goto_('tw');tb.appendChild(bb);m.appendChild(tb);
const c=el('div','item twd'),h=el('div');h.append(el('b',null,twBn(x)),el('span','badge '+(x.st==='done'?'twok':'twwarn'),x.st==='done'?'Terminé':'En cours'));c.appendChild(h);
c.appendChild(el('div',null,x.svc+(x.z?' · '+x.z:'')));
c.appendChild(el('div','meta',[x.dem&&x.dem+(x.fn?' ('+x.fn+')':''),fr(x.date)+(x.heure?' à '+x.heure:'')].filter(Boolean).join(' · ')));
if(x.desc)c.appendChild(el('div','desc',x.desc));
const r=el('div','mini');
[['✏ Modifier',()=>twForm(x)],['📤 Partager',()=>twShare(x)]].forEach(([l,f])=>{const b=el('button','btn sm',l);b.onclick=f;r.appendChild(b)});
const dl=el('button','btn sm bad2','🗑');dl.setAttribute('aria-label','Supprimer');dl.onclick=()=>ask('Supprimer ce travail et ses permis ?',()=>{const bf=trashSnap();db.tw=twAll().filter(a=>a!==x);trashDiff(bf);logAdd('Supprimé · Travaux '+twBn(x));save();goto_('tw');toast('تحيد (كاين فـ Corbeille)')},'Supprimer');r.appendChild(dl);c.appendChild(r);m.appendChild(c);
m.appendChild(el('div','fs','Permis ('+x.pm.length+')'));
if(!x.pm.length)m.appendChild(el('div','meta','Aucun permis pour ce travail. Ajoutez-en un si nécessaire.'));
x.pm.forEach(p=>m.appendChild(twPmCard(x,p)));
{const b=el('button','btn','＋ Ajouter un permis');b.style.cssText='width:100%;margin:6px 0';b.onclick=()=>twPmType(x);m.appendChild(b)}
const ph=el('div','fs','📷 Photos des travaux ('+(x.ph||[]).length+'/6)');m.appendChild(ph);
const g=el('div','twg');(x.ph||[]).forEach((o,i)=>{const im=el('img');im.src=o.i;im.title=o.t&&new Date(o.t).toLocaleString('fr-FR');im.onclick=()=>twView(o.i,()=>{x.ph.splice(i,1);save();render()});g.appendChild(im)});m.appendChild(g);
if((x.ph||[]).length<6){const b=el('button','btn sm','📷 Ajouter une photo');b.onclick=()=>twPhotoPick(s=>{(x.ph=x.ph||[]).push({t:new Date().toISOString(),i:s});save();render()});m.appendChild(b)}
if(x.st!=='done'){const op=x.pm.filter(p=>p.st!=='done');if(x.pm.length&&!op.length){const w=el('div','note');w.textContent='✅ Tous les permis sont clôturés : vous pouvez terminer le travail.';m.appendChild(w)}
const b=el('button','btn pri','🏁 Terminer le travail');b.style.cssText='width:100%;margin:14px 0;padding:15px;font-size:16px;font-weight:700;border-radius:14px';b.onclick=()=>twClose(x);m.appendChild(b)}
else{const b=el('button','btn','↺ Rouvrir le travail');b.style.cssText='width:100%;margin:14px 0';b.onclick=()=>{x.st='open';delete x.dd;save();render()};m.appendChild(b)}}
function twStats(){const A=twAll(),cm=today().slice(0,7),op=A.filter(x=>x.st!=='done'),dn=A.filter(x=>x.st==='done'),P=A.flatMap(x=>x.pm.map(p=>[p,x])),
pop=P.filter(([p,x])=>x.st!=='done'&&p.st!=='done'),dl=dn.filter(x=>x.dd&&x.date).map(x=>(PD(x.dd)-PD(x.date))/864e5).filter(n=>n>=0),
ty={},sv_={};P.forEach(([p])=>{const n=(TWT[p.k]||TWT.aut).n;ty[n]=(ty[n]||0)+1});A.forEach(x=>{const s=(x.svc||'Non précisé').trim();sv_[s]=(sv_[s]||0)+1});
return {n:A.length,op:op.length,dn:dn.length,pop:pop.length,late:twLateN(),nc:twNoCopy(),dm:dn.filter(x=>(x.dd||'').slice(0,7)===cm).length,avg:dl.length?Math.round(dl.reduce((a,b)=>a+b,0)/dl.length):null,
fi:P.reduce((n,[p])=>n+(p.fn||[]).length,0),ty,sv:sv_}}
function twKpis(go){const s=twStats(),K=(n,l,sb,bad,v)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',n),el('div','l',l),el('div','ks',sb));c.onclick=()=>go?goto_(v):0;return c};
const k=el('div','kpis');k.append(K(s.op,'Travaux en cours',s.dn+' terminé(s) au total',false,'tw'),K(s.pop,'Permis ouverts',s.late?s.late+' en retard (≥ 3 j)':'aucun en retard',s.late>0,'tw'),
K(s.nc,'Sans copie signée',s.nc?'à scanner / photographier':'tout est signé',s.nc>0,'tw'),K(s.dm,'Terminés ce mois',(s.avg!=null?s.avg+' j en moyenne':'durée : —')+' · '+s.fi+' fiche(s) harnais',false,'tw'));return k}
function twDash(m){const s=twStats();m.appendChild(el('div','dgh','🛠 Registre de travaux'));m.appendChild(twKpis(true));
const top=(o,c)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([l,v])=>({l,v,c}));
const c=card('Travaux : analyse',null);
if(!s.n){c.appendChild(el('div','meta','Aucun travail enregistré pour le moment.'))}else{
c.appendChild(el('div','meta','Permis par type (tous)'));if(Object.keys(s.ty).length)c.appendChild(chartH(top(s.ty,'var(--c2)'),'Permis par type'));else c.appendChild(el('div','meta','Aucun permis.'));
c.appendChild(el('div','meta','Travaux par service / sous-traitant'));c.appendChild(chartH(top(s.sv,'var(--acc)'),'Travaux par service'))}
c.onclick=()=>goto_('tw');c.style.cursor='pointer';m.appendChild(c)}
function viewTw(m){
const f=S.tw=S.tw||{tab:'open',q:''},A=twAll(),tb=el('div','tabs'),bb=el('button','chip','← QHSE');bb.onclick=()=>goto_('sst');tb.appendChild(bb);m.appendChild(tb);
const op=A.filter(x=>x.st!=='done'),dn=A.filter(x=>x.st==='done'),lt=twLateN(),nc=twNoCopy(),st=twStats();
m.appendChild(el('div','sub','Un travail = un dossier. Ouvrez-le : chaque permis vous guide étape par étape.'));
{const w=el('div','twb');w.style.margin='4px 16px 10px';[[op.length+' en cours','ok'],[st.pop+' permis ouvert(s)',st.pop?'warn':'ok'],lt&&['⏱ '+lt+' en retard','bad'],nc&&['⚠ '+nc+' sans copie signée','bad']].filter(Boolean).forEach(([t,k])=>w.appendChild(el('span','badge tw'+k,t)));m.appendChild(w)}
const nw=el('button','btn pri','🛠 Nouveau travail');nw.style.cssText='width:100%;margin:0 0 10px;padding:14px;font-size:16px;font-weight:700;border-radius:14px';nw.onclick=()=>twForm();m.appendChild(nw);
const sr=el('input');sr.type='search';sr.placeholder='🔎 N° de bon, service, demandeur, zone…';sr.value=f.q;m.appendChild(sr);
const tabs=el('div','tabs');[['open','En cours ('+op.length+')'],['done','Terminés ('+dn.length+')']].forEach(([k,l])=>{const b=el('button','chip'+(f.tab===k?' on':''),l);b.onclick=()=>{f.tab=k;render()};tabs.appendChild(b)});m.appendChild(tabs);
const box=el('div','list');m.appendChild(box);
const draw=()=>{box.innerHTML='';const q=nrm(f.q||''),L=(f.tab==='open'?op:dn).filter(x=>!q||nrm([x.bon,x.svc,x.dem,x.fn,x.z,x.mch,x.desc,...x.pm.map(p=>p.num)].join(' ')).includes(q)).sort((a,b)=>(b.pm.some(p=>twLate(p,b))-a.pm.some(p=>twLate(p,a)))||(b.date||'').localeCompare(a.date||''));
if(!L.length){box.appendChild(emptyBox(q?'Aucun résultat.':f.tab==='open'?'Aucun travail en cours.':'Aucun travail terminé.',f.tab==='open'&&!q?'＋ Nouveau travail':null,()=>twForm()));return}
L.forEach(x=>{const c=el('div','item'),h=el('div');h.append(el('b',null,twBn(x)));if(x.pm.some(p=>twLate(p,x)))h.appendChild(el('span','badge twbad','⏱ retard'));c.appendChild(h);
c.appendChild(el('div',null,x.svc+(x.z?' · '+x.z:'')));if(x.desc)c.appendChild(el('div','desc',x.desc.slice(0,90)));c.appendChild(el('div','meta',(x.dem?x.dem+' · ':'')+frs(x.date)));
if(x.pm.length){const w=el('div','twb');x.pm.forEach(p=>{const T=TWT[p.k]||TWT.aut,s=twStep(p),k=p.st==='done'?'ok':twLate(p,x)||s===2?'bad':s===3?'ok':'warn';w.appendChild(el('span','badge tw'+k,T.i+' '+T.n+' · '+(s===4?'✔':(s+1)+'/4')))});c.appendChild(w);
if(x.st!=='done'){const nx=x.pm.find(p=>p.st!=='done');if(nx){const T=TWT[nx.k]||TWT.aut;c.appendChild(el('div','twnx','👉 '+twNextTxt(nx)+' · '+T.n))}else c.appendChild(el('div','twnx','👉 🏁 terminer le travail'))}}
if((x.ph||[]).length)c.appendChild(el('div','meta','📷 '+x.ph.length));
c.onclick=()=>{S.twId=x.id;goto_('twd')};box.appendChild(c)})};
sr.oninput=()=>{f.q=sr.value;draw()};draw()}
