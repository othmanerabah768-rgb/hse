/* ===== v227 : rangement paramètres et application ===== */
/* Paramètres : une page d'accueil courte, rangée en 4 groupes, avec une recherche de réglage.
   Les réglages cachés ailleurs (couleur et mascotte dans « À propos », IA seulement dans la discussion,
   PIN au milieu des exports) ont maintenant leur place. Accueil : moins de doublons.
   QHSE et MLCI : rubriques regroupées par thème, tuiles plus compactes. */
const iaSetOpen=()=>{const d=$('#dlg');if(d.open)d.close();(S.ia=S.ia||{msgs:[]}).cfg=1;goto_('ia')};
const updChk227=async o=>{o.textContent='Vérification…';try{if(!navigator.onLine)throw 0;const r=await fetch('sw.js',{cache:'no-store'}),s=await r.text(),m=s.match(/hse-cache-v(\d+)/);o.textContent=m&&+m[1]>BUILD?'Nouvelle version disponible. Fermez puis rouvrez l’application deux fois.':'✔ L’application est à jour (v'+BUILD+').'}catch(e){o.textContent='Impossible de vérifier (pas d’internet).'}};
STC.sec='#C92A2A';STC.ia='#6741D9';
/* Tous les réglages « feuilles », pour la recherche : [icône, titre, détail, mots-clés, action, page] */
function stIndex(){const g=(s)=>()=>backupDlg(s);return [
['👤','Mon profil','Nom, poste, photo','profil nom photo signature poste',g('prof'),'prof'],
['🏢','Espaces de travail','Une base par entreprise','entreprise espace logo societe',g('ws'),'ws'],
['📤','Envoyer ma sauvegarde','Drive, WhatsApp, Gmail…','sauvegarde backup fichier drive whatsapp envoyer',()=>shareBackup(()=>backupDlg()),'cloud'],
['⬆️','Restaurer une sauvegarde','Remplace les données actuelles','restaurer importer sauvegarde json',g('cloud'),'cloud'],
['☁️','Synchronisation cloud','Connexion, synchroniser','cloud supabase connexion synchro compte email',g('cloud'),'cloud'],
['🕓','Copies automatiques','7 derniers jours','copies snapshot automatique restaurer',g('cloud'),'cloud'],
['🔐','Verrouillage par PIN','Protéger l’accès à OSS','pin code verrou securite empreinte',lkMenu,'sec'],
['🔑','Clés sauvegardées','Groq, Gemini, Google','cles keys groq gemini code chiffrement',g('sec'),'sec'],
['🎨','Thème','Clair, sombre, plein soleil, usine','theme sombre clair dark nuit soleil usine',g('aff'),'aff'],
['🖌️','Couleur de l’application','Bleu, vert, orange, violet','couleur accent bleu vert orange violet',g('aff'),'aff'],
['✨','Animations','Mouvements, fond animé','animation fond transition batterie',g('aff'),'aff'],
['📳','Vibrations','Retour tactile','vibration tactile',g('aff'),'aff'],
['🧤','Mode chantier','Gros boutons, texte plus grand','chantier gants gros texte contraste',g('aff'),'aff'],
['🔔','Rappels','Notifications quotidiennes','rappel notification heure alarme',g('rem'),'rem'],
['🤖','Assistant IA','Clés, serveur, confidentialité','ia intelligence artificielle groq gemini cle assistant',iaSetOpen,'ia'],
['🦅','Ossy','Mascotte, réactions, résumé du matin','ossy mascotte reaction resume matin guide',g('ia'),'ia'],
['📊','Export Excel','Tableau de bord + rubriques','excel xlsx export tableau',xlDlg,'data'],
['🎤','Présentation','PowerPoint / PDF','presentation powerpoint pdf diaporama',psDlg,'data'],
['📄','Rapports','Journalier · mensuel · annuel','rapport pdf journalier mensuel',()=>{$('#dlg').close();repHub()},'data'],
['🌐','Portfolio','Mon lien','portfolio lien cv',pfLink,'data'],
['☁️','Google Drive & Sheets','Sauvegarde Drive, Sheet lié','google drive sheets feuille',gDlg,'data'],
['📥','Importer l’historique','Plan d’action + pression RIA','import excel historique',impDlg,'data'],
['☎️','Contacts SST','Responsable, numéros d’urgence','contacts responsable urgence telephone numero',()=>ctcDlg(),'data'],
['🗑️','Corbeille','Récupérer un élément supprimé','corbeille supprime recuperer',trashDlg,'data'],
['📜','Journal des modifications','Dernières actions','journal historique log modifications',logDlg,'data'],
['🩺','Diagnostic','Vérifier que tout fonctionne','diagnostic probleme bug stockage',diagDlg,'aide'],
['🆕','Nouveautés','Ce qui a changé','nouveautes version changements',chgDlg,'aide'],
['🔄','Mises à jour','Vérifier la version','mise a jour version update',g('aide'),'aide'],
['📖','Glossaire','Les mots HSE','glossaire mots definitions',glosDlg,'aide'],
['🏅','Badges','Mes récompenses','badges recompenses serie',badgeDlg,'aide']]}
const stNorm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const _bk227=backupDlg;
backupDlg=function(sub){
if(sub&&!['sec','ia','data','aide'].includes(sub))return _bk227(sub);
const d=$('#dlg');d.innerHTML='';d.className='sheet';
const P={sec:['🔒','Sécurité','Code PIN · clés'],ia:['🦅','Ossy et assistant IA','Mascotte · IA · conseils'],data:['🧰','Outils et exports','Excel · Rapports · Google · Corbeille'],aide:['🩺','Aide','Diagnostic · nouveautés · v'+BUILD]};
const hd=el('div','st-h');
if(sub){const b=el('button','st-back','‹');b.type='button';b.onclick=()=>backupDlg();hd.append(b,stIco(P[sub][0],STC[sub]));const h=el('h2',null,P[sub][1]);h.appendChild(el('small',null,P[sub][2]));hd.appendChild(h)}
else hd.appendChild(el('h2',null,'⚙️ Paramètres'));
d.appendChild(hd);const bd=el('div','fb st-b');d.appendChild(bd);
if(!sub)stMain(bd);
else if(sub==='sec'){
const g=stGrp('Accès à l’application',bd);g.appendChild(stAct('🔐','Verrouillage par PIN',lkCfg()?'Activé · après '+lkCfg().m+' min sans utilisation':'Désactivé · protéger l’accès à OSS',lkMenu,STC.sec));
const g2=stGrp('Clés (Groq, Gemini, Google)',bd);g2.appendChild(stAct('🔑','Sauvegarde chiffrée des clés',sess()?'Gérer dans Sauvegarde et cloud':'Connectez-vous d’abord au cloud',()=>backupDlg('cloud'),STC.sec));
bd.appendChild(stNote('Les clés restent sur ce téléphone et ne vont jamais dans les sauvegardes en fichier. Avec le cloud, une copie chiffrée avec votre code permet de les récupérer sur un nouveau téléphone.'))}
else if(sub==='ia'){
const c=iaCfg(),has=!!(iaKey(c,'groq')||iaKey(c,'gem'));
const g=stGrp('Assistant IA',bd);g.append(stAct('🤖','Réglages de l’assistant',(c.srv?'Clés sur le serveur':has?'Clé sur ce téléphone':'À configurer')+' · confidentialité',iaSetOpen,STC.ia),stAct('💬','Ouvrir la discussion','Poser une question à l’IA',()=>{d.close();goto_('ia')},STC.ia));
const g2=stGrp('Ossy, la mascotte',bd);
g2.appendChild(stRow('🦅','Ossy sur l’accueil','La mascotte qui vous parle',stSw(mcOn,v=>LS.s('oss-mc',v?'on':'off')),STC.ia));
[['💬','Réactions','Bulles de conseil en haut de l’écran','react'],['☀️','Résumé du matin','Ce qui vous attend aujourd’hui','brief'],['🧭','Explications à la 1re visite','Un petit guide dans chaque rubrique','intro']].forEach(([ic,l,s,k])=>g2.appendChild(stRow(ic,l,s,stSw(()=>onU(k),v=>UI.set(k,v?'1':'0')),STC.ia)));
g2.appendChild(stAct('☀️','Voir le résumé du jour','Maintenant',()=>{d.close();ossyBrief()},STC.ia))}
else if(sub==='data'){
const g=stGrp('Exporter et partager',bd);g.append(stAct('📄','Rapports PDF','Journalier · hebdomadaire · mensuel · annuel',()=>{d.close();repHub()},STC.data),stAct('📊','Export Excel','Tableau de bord + toutes les rubriques',xlDlg,STC.data),stAct('🎤','Présentation PowerPoint / PDF','Interne ou externe · français / arabe',psDlg,STC.data),stAct('🌐','Portfolio','Mon lien · partager ou mettre à jour',pfLink,STC.data));
const gg=stGrp('Google',bd);gg.append(stAct('☁️','Google Drive & Sheets',ggStatus(),gDlg,STC.data),stAct('📥','Importer l’historique','Plan d’action + pression RIA (Excel)',impDlg,STC.data));
const g2=stGrp('Historique',bd);g2.append(stAct('🗑️','Corbeille','Récupérer un élément supprimé',trashDlg,STC.data),stAct('📜','Journal des modifications','Dernières actions effectuées',logDlg,STC.data))}
else if(sub==='aide'){
const g=stGrp('Aide',bd);g.append(stAct('🩺','Diagnostic','Vérifier que tout fonctionne',diagDlg,STC.aide),stAct('🆕','Nouveautés','Ce qui a changé dans l’app',chgDlg,STC.aide),stAct('📖','Glossaire','Les mots HSE expliqués',glosDlg,STC.aide),stAct('🏅','Badges','Séries et récompenses',badgeDlg,STC.aide));
const g2=stGrp('Version',bd),o=el('div','st-note');o.style.padding='0 12px 12px';g2.append(stAct('🔄','Vérifier les mises à jour','OSS v'+BUILD+' · '+BUILD_DATE,()=>updChk227(o),STC.aide),o)}
const f=el('div','row st-f'),cb=el('button','btn','Fermer');cb.onclick=()=>d.close();f.appendChild(cb);d.appendChild(f);if(!d.open)d.showModal();
/* pas de clavier qui s'ouvre tout seul sur la recherche */const a=document.activeElement;if(a&&a.matches&&a.matches('.st-sr input'))a.blur()};
function stMain(bd){
const lb=+LS.g('oss-lb')||0,cl=!!sess(),days=lb?Math.floor((Date.now()-lb)/864e5):null,lbT=lb?'il y a '+(days===0?'moins d’1 jour':days+' j'):'jamais',warnC=!cl&&(!lb||days>3);
const THN={auto:'Automatique',light:'Clair',dark:'Sombre',sun:'Plein soleil',usine:'Usine'};
/* recherche */
const sw=el('div','st-sr'),si=el('input');si.type='search';si.placeholder='🔍 Chercher un réglage (thème, PIN, Excel…)';si.setAttribute('aria-label','Chercher un réglage');sw.appendChild(si);bd.appendChild(sw);
const res=el('div'),main=el('div');bd.append(res,main);
si.oninput=()=>{const q=stNorm(si.value.trim());res.innerHTML='';main.hidden=!!q;if(!q)return;
const W=q.split(/\s+/),L=stIndex().filter(x=>{const h=stNorm(x[1]+' '+x[2]+' '+x[3]);return W.every(w=>h.includes(w))});
if(!L.length){res.appendChild(stNote('Aucun réglage trouvé pour « '+si.value.trim()+' ».'));return}
const g=stGrp(L.length+' résultat(s)',res);L.forEach(([ic,t,s,,f,pg])=>g.appendChild(stAct(ic,t,s,f,STC[pg]||STC.prof)))};
/* carte profil */
const pc=el('button','st-pc');pc.type='button';const c=WSC.col||'#17715A';pc.style.setProperty('--c',c);
const av=el('div','st-av');const src=PROF.photo||(WSC.main?LOGO:WSC.logo);if(src){const i=el('img');i.src=src;av.appendChild(i);if(PROF.photo)av.style.borderRadius='50%'}else{av.textContent=(PROF.name||COMP||'?').charAt(0).toUpperCase();av.style.cssText='background:'+c+';color:#fff'}
const tx=stTx(PROF.name||'Ajouter vos informations',[PROF.title,COMP].filter(Boolean).join(' · '));pc.append(av,tx,el('span','st-ch','›'));pc.onclick=()=>backupDlg('prof');main.appendChild(pc);
/* état en un coup d'œil */
const ch=el('div','st-pills');[[cl?'☁ Cloud connecté':'☁ Hors cloud',cl?'ok':'',()=>backupDlg('cloud')],['💾 Fichier : '+lbT,warnC?'w':'',()=>backupDlg('cloud')],[rmGet().on?'🔔 Rappels ON':'🔕 Rappels OFF','',()=>backupDlg('rem')]].forEach(([t,k,f])=>{const b=el('button',k,t);b.type='button';b.onclick=f;ch.appendChild(b)});main.appendChild(ch);
if(warnC){const bk=el('div','st-bk warn'),bt=el('div','bt');bt.appendChild(stTx('⚠️ Pensez à sauvegarder',lb?'Dernier fichier : '+lbT:'Aucune sauvegarde pour l’instant'));const sb=el('button','btn pri','📤 Envoyer');sb.onclick=()=>shareBackup(()=>backupDlg());bt.appendChild(sb);bk.appendChild(bt);main.appendChild(bk)}
const G=[['Compte et données',[['ws','🏢','Espaces de travail',COMP+(WSR.list.length>1?' · '+WSR.list.length+' espaces':'')],['cloud','💾','Sauvegarde et cloud',(cl?'Connecté':'Non connecté')+' · fichier '+lbT,warnC],['sec','🔒','Sécurité',lkCfg()?'PIN activé · clés':'Code PIN · clés']]],
['Personnaliser',[['aff','🎨','Affichage','Thème '+(THN[thGet()]||'Automatique').toLowerCase()+' · couleur · confort'],['rem','🔔','Rappels',rmGet().on?'Activés · '+(rmGet().time||'08:00'):'Désactivés'],['ia','🦅','Ossy et assistant IA','Mascotte · IA · conseils']]],
['Outils',[['data','🧰','Outils et exports','Rapports · Excel · Google · Corbeille']]],
['Aide',[['aide','🩺','Aide et diagnostic','Diagnostic · nouveautés · v'+BUILD]]]];
G.forEach(([t,L])=>{const g=stGrp(t,main);L.forEach(([k,ic,n,s,w])=>g.appendChild(stAct(ic,n,s,()=>backupDlg(k),STC[k],w)))});
const fi=el('input');fi.type='file';fi.accept='.json';fi.hidden=true;main.appendChild(fi)}
/* Affichage : la couleur (cachée dans « À propos ») rejoint le thème ; les réglages d'Ossy partent dans leur page */
uiBox=function(){const w=el('div');
const gc=stGrp('Couleur de l’application',w),ab=el('div','acs st-acs');Object.keys(ACS).forEach(n=>{const b=el('button',(LS.g('oss-ac')||'Bleu')===n?'on':'');b.type='button';b.style.background=ACS[n][0];b.title=n;b.setAttribute('aria-label',n);b.onclick=()=>{acSet(n);[...ab.children].forEach(c=>c.classList.toggle('on',c===b))};ab.appendChild(b)});gc.appendChild(ab);
const G=[['Apparence',[['✨','Animations et transitions','Mouvements fluides dans toute l’app',animOn,v=>{UI.set('anim',v?'1':'0');applyAnim()}],['🌄','Fond animé par rubrique','Un décor vivant (consomme plus de batterie)',()=>UI.get('bg')!=='0',v=>UI.set('bg',v?'1':'0')]]],
['Confort',[['📳','Vibrations au toucher','Retour tactile discret',vibOn,v=>{UI.set('vib',v?'1':'0');if(v)vib(30)}],['🧤','Mode chantier','Gros boutons, texte plus grand, contraste fort (gants, soleil)',()=>UI.get('ch')==='1',v=>{UI.set('ch',v?'1':'0');applyCh()}],['🙈','Barre du haut qui se cache','Plus de place en faisant défiler',()=>UI.get('hdr')!=='0',v=>{UI.set('hdr',v?'1':'0');hdrApply()}]]]];
G.forEach(([t,L])=>{const g=stGrp(t,w);L.forEach(([ic,l,s,gt,st])=>g.appendChild(stRow(ic,l,s,stSw(gt,st),STC.aff)))});
w.appendChild(stNote('Les réglages d’Ossy (réactions, résumé du matin) sont dans Paramètres → Ossy et assistant IA.'));return w};

/* ---------- Accueil : moins de doublons ---------- */
viewHome=function(m){
warnBox(m);homeHero(m);try{favRow(m)}catch(_){}
m.appendChild(secH('☀️ Aujourd’hui'));viewTd(m);
/* mes tâches avant les rappels automatiques : on remonte le bloc « Mes tâches » */
try{const box=m.querySelector('.tkl'),gs=[...box.children].filter(x=>x.classList.contains('tkg')),ra=gs.find(x=>/Rappels automatiques/.test(x.textContent)),mt=gs.find(x=>/Mes tâches/.test(x.textContent));
if(ra&&mt){const blk=[];let n=ra;while(n&&n!==mt){blk.push(n);n=n.nextSibling}const nx=gs.find(x=>/À venir/.test(x.textContent));blk.forEach(x=>box.insertBefore(x,nx||null))}}catch(_){}
try{agenda(m,1)}catch(_){}
{const nt=db.nt||[],mb=el('button','btn sm','Tout voir ›');mb.onclick=()=>goto_('nt');m.appendChild(secH('📝 Mur d’idées'+(nt.length?' · '+nt.length:''),mb));quickNote(m);wallNotes(m,false)}
try{iaCard(m)}catch(_){}};

/* ---------- QHSE et MLCI : rubriques regroupées ---------- */
function hubGroup(m,G){const h=m.querySelector('.hub');if(!h)return;h.classList.add('hubg');
const T=[...h.querySelectorAll(':scope>.tile')],by=t=>T.find(x=>{const b=x.querySelector('.tx b');return b&&b.textContent.trim()===t}),used=new Set();
G.forEach(([title,names])=>{const L=names.map(by).filter(Boolean);if(!L.length)return;const s=el('div','hgt',title);h.appendChild(s);L.forEach(x=>{used.add(x);h.appendChild(x)})});
T.filter(x=>!used.has(x)).forEach(x=>h.appendChild(x))}
viewSst=(function(old){return function(m){old(m);hubGroup(m,[['Écarts et actions',['Écarts','Plan d’action','Améliorations','Fiches d’enquête']],['Travaux',['Registre de travaux','Plans de prévention','Documents']],['Prévention',['Incidents','Machines','Simulations','Formations']],['Pilotage',['Mes objectifs','Aspects environnementaux','Rapports et exports']]])}})(viewSst);
viewMh=(function(old){return function(m){old(m);hubGroup(m,[['Matériel',['Liste du matériel','Cycle de vie','Inspections']],['Contrôles',['Pression RIA','Checklists','Conformité incendie (DGPC)','Détection incendie']]])}})(viewMh);
