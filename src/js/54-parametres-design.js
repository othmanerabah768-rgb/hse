/* ===== v124 : Paramètres (design) ===== */
const STC={prof:'#17715A',ws:'#2383E3',cloud:'#0B7285',rem:'#E08A1E',aff:'#8E5BD6',data:'#17715A',aide:'#D9480F'};
const stIco=(ic,c)=>{const s=el('span','st-ic',ic);s.style.background='linear-gradient(135deg,'+c+','+c+'aa)';return s};
const stSw=(get,set)=>{const l=el('label','st-sw'),i=el('input');i.type='checkbox';i.checked=!!get();i.onchange=()=>set(i.checked);l.append(i,el('i'));return l};
const stTx=(t,s)=>{const tx=el('div','st-tx');tx.appendChild(el('b',null,t));if(s)tx.appendChild(el('small',null,s));return tx};
const stRow=(ic,t,s,right,c)=>{const r=el('div','st-row');if(ic)r.appendChild(stIco(ic,c||'#17715A'));r.appendChild(stTx(t,s));if(right)r.appendChild(right);return r};
const stAct=(ic,t,s,f,c,warn)=>{const b=el('button','st-act'+(warn?' warn':''));b.type='button';b.append(stIco(ic,c),stTx(t,s),el('span','st-ch','›'));b.onclick=f;return b};
const stGrp=(title,par)=>{if(title)par.appendChild(el('div','st-gt',title));const c=el('div','st-card');par.appendChild(c);return c};
const stNote=(t)=>el('div','st-note',t);
function remBox(){
const w=el('div'),c=rmGet(),sup=!!window.Notification;
if(!sup){w.appendChild(stNote('🔕 Les notifications ne sont pas disponibles ici.'));return w}
const p=Notification.permission,stt=!c.on?'Désactivés':p==='granted'?'Activés ✔':p==='denied'?'⚠️ Bloqués dans les réglages du téléphone (Chrome → Paramètres du site)':'Autorisation en attente';
const g=stGrp('',w);
g.appendChild(stRow('🔔','Rappels automatiques',stt,stSw(()=>c.on,async v=>{if(!v){c.on=false;rmSet(c);backupDlg('rem');return}
try{const r=await Notification.requestPermission();if(r!=='granted'){info('Autorisation refusée. Autorisez les notifications pour OSS dans les réglages du téléphone.');backupDlg('rem');return}}catch(e){}
c.on=true;rmSet(c);notify('OSS','Les rappels sont activés ✔','test');remCheck();backupDlg('rem')}),STC.rem));
w.appendChild(stNote('Une notification vous rappelle ce qui reste à faire. Elle s’affiche quand l’application est ouverte ou en arrière-plan ; si Android ferme l’application, le rappel arrive à la prochaine ouverture.'));
if(c.on){const ti=el('input','st-time');ti.type='time';ti.value=c.time;ti.onchange=()=>{c.time=ti.value||'08:00';rmSet(c)};
const g1=stGrp('Quand',w);g1.appendChild(stRow('⏰','Heure du rappel','Chaque jour',ti,STC.rem));
const g2=stGrp('Me rappeler de',w);
[['tour','🚶','Tournée SST non faite'],['pr','💧','Mesure de pression RIA à faire'],['ck','✅','Checklists à finir (fin de mois)'],['ret','⏳','Actions en retard'],['tk','📝','Mes tâches du jour']].forEach(([k,ic,l])=>g2.appendChild(stRow(ic,l,'',stSw(()=>c[k],v=>{c[k]=v;rmSet(c)}),STC.rem)));
const g3=stGrp('',w);g3.appendChild(stAct('🧪','Envoyer une notification test','Vérifier que ça marche',async()=>{const ok=await notify('OSS · test','Si vous voyez ceci, les rappels fonctionnent.','test');if(!ok)info('Notification impossible sur cet appareil.')},STC.rem))}
return w}
function cloudBox(){
const w=el('div');
const s=sess(),msg=el('div','st-note');msg.id='csm';msg.textContent=SY.msg;
const g=stGrp('Synchronisation cloud',w);
if(s){const st=el('div','st-stat');st.style.setProperty('--c','var(--ok)');st.append(el('span','st-dot'),stTx('Connecté',s.em));w.insertBefore(st,w.firstChild);g.appendChild(stNote('Vos données sont synchronisées entre vos appareils.'));g.firstChild.style.padding='12px';
const pad=el('div','st-pad');pad.appendChild(msg);
const r=el('div','st-btns'),sy=el('button','btn pri','🔄 Synchroniser'),lo=el('button','btn','Se déconnecter');sy.onclick=()=>syncNow();
lo.onclick=()=>ask('Se déconnecter du cloud ? Les données restent sur ce téléphone.',()=>{LS.d('oss-sess');setSt('off');backupDlg('cloud')},'Se déconnecter');r.append(sy,lo);pad.appendChild(r);
const vr=el('button','btn','🔍 Vérifier la sauvegarde cloud'),vo=el('div','st-note');vo.style.whiteSpace='pre-wrap';vr.style.cssText='width:100%;margin-top:8px;border-radius:12px;padding:12px';vr.onclick=()=>cloudCheck(vo);pad.append(vr,vo);g.appendChild(pad)}
else{const pad=el('div','st-pad');pad.appendChild(stNote('Gardez vos données en sécurité et utilisez OSS sur plusieurs appareils.'));
const em=el('input','st-in');em.type='email';em.placeholder='Email';em.autocomplete='username';const pw=el('input','st-in');pw.type='password';pw.placeholder='Mot de passe';pw.autocomplete='current-password';
pad.append(em,pw,msg);const r=el('div','st-btns'),go=el('button','btn pri','Se connecter');
go.onclick=async()=>{msg.textContent='Connexion…';try{await sbLogin(em.value.trim(),pw.value);LS.d('oss-ls');LS.s('oss-lm',String(Date.now()));await syncNow();backupDlg('cloud')}catch(e){msg.textContent=(e&&e.message)||'Connexion impossible.'}};
r.appendChild(go);pad.appendChild(r);g.appendChild(pad)}
return w}
function uiBox(){const w=el('div');
const G=[['Apparence',[['✨','Animations et transitions','Mouvements fluides dans toute l’app',animOn,v=>{UI.set('anim',v?'1':'0');applyAnim()}],['🌄','Fond animé par rubrique','Un décor vivant propre à chaque section',()=>UI.get('bg')!=='0',v=>UI.set('bg',v?'1':'0')]]],
['Confort',[['📳','Vibrations au toucher','Retour tactile discret',vibOn,v=>{UI.set('vib',v?'1':'0');if(v)vib(30)}],['🧤','Mode chantier','Gros boutons, texte plus grand, contraste fort (gants, soleil)',()=>UI.get('ch')==='1',v=>{UI.set('ch',v?'1':'0');applyCh()}],['🙈','Barre du haut qui se cache','Plus de place en faisant défiler',()=>UI.get('hdr')!=='0',v=>{UI.set('hdr',v?'1':'0');hdrApply()}]]],
['Assistant Ossy',[['💬','Réactions','Bulles de conseil en haut de l’écran',()=>onU('react'),v=>UI.set('react',v?'1':'0')],['☀️','Résumé du matin','Ce qui vous attend aujourd’hui',()=>onU('brief'),v=>UI.set('brief',v?'1':'0')],['🧭','Explications à la 1re visite','Un petit guide dans chaque rubrique',()=>onU('intro'),v=>UI.set('intro',v?'1':'0')]]]];
G.forEach(([t,L])=>{const g=stGrp(t,w);L.forEach(([ic,l,s,gt,st])=>g.appendChild(stRow(ic,l,s,stSw(gt,st),STC.aff)))});return w}
function wsPage(d){d.appendChild(stNote('Chaque entreprise a son propre espace : base de données, nom et logo séparés. Rien n’est partagé ni mélangé.'));
WSR.list.forEach(w=>{const cur=w.id===WSID,c=w.col||'#17715A',card=el('div','st-card st-ws');card.style.setProperty('--c',c);card.style.marginBottom='10px';
const av=el('div','st-av');av.style.cssText='background:'+c+';color:#fff';if(w.logo){const i=el('img');i.src=w.logo;av.style.background='#fff';av.appendChild(i)}else av.textContent=(w.name||'?').trim().charAt(0).toUpperCase();
const r=el('div','st-row'),tx=el('div','st-tx'),b=el('b',null,w.name);if(cur)b.appendChild(el('span','st-pill','Actif'));tx.append(b,el('small',null,w.main?'Espace principal':((w.zones||[]).length+' zone(s)'+((w.anim&&w.anim[0])?' · '+w.anim[0]:''))));r.append(av,tx);card.appendChild(r);
const bt=el('div','st-btns');if(!cur){const o=el('button','btn pri','Ouvrir');o.onclick=()=>wsSwitch(w.id);bt.appendChild(o)}
const e=el('button','btn','✏️ Modifier');e.onclick=()=>wsForm(w);bt.appendChild(e);
if(!w.main&&!cur){const x=el('button','btn','🗑');x.style.flex='none';x.style.width='48px';x.onclick=()=>ask('Supprimer définitivement l’espace « '+w.name+' » et toutes ses données ? Faites d’abord une sauvegarde en fichier si besoin.',()=>{try{indexedDB.deleteDatabase('hse-ws-'+w.id)}catch(_){}['oss-lm','oss-lb','oss-ls','oss-sess','oss-ctl','oss-snd'].forEach(k=>LS.d(k+'@'+w.id));try{indexedDB.deleteDatabase('hse-snap-'+w.id)}catch(_){};wsDelCloud(w.id);WSR.list=WSR.list.filter(z=>z!==w);wsSave();backupDlg('ws')},'Supprimer');bt.appendChild(x)}
card.appendChild(bt);d.appendChild(card)});
const add=el('button','st-add','➕ Nouvel espace (autre entreprise)');add.type='button';add.onclick=()=>wsForm(null);d.appendChild(add);
d.appendChild(stNote('☁ Avec le cloud connecté, chaque espace est synchronisé séparément sur le même compte, et les espaces créés sur un autre téléphone apparaissent ici.'))}
function backupDlg(sub){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';
const fi=el('input');fi.type='file';fi.accept='.json';fi.hidden=true;
fi.onchange=()=>{const f=fi.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const n=JSON.parse(r.result);if(!Array.isArray(n.mat)||!Array.isArray(n.ec)||!Array.isArray(n.am))throw 0;ask('Remplacer toutes les données actuelles par cette sauvegarde ?',()=>{db=n;ensureIds();db.s=db.s||{ec:db.ec.length,am:db.am.length};save();$('#dlg').close();render()},'Remplacer')}catch(e){info('Fichier invalide.')}};r.readAsText(f)};
const doSave=async()=>{const nm='hse-sauvegarde-'+(WSC.main?'':COMP.replace(/[^A-Za-z0-9]+/g,'-')+'-')+today()+'.json',js=JSON.stringify(db);LS.s('oss-lb',String(Date.now()));try{const c=window.claude&&await window.claude.use('downloads');if(c){await c.save({filename:nm,data:js})}else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([js],{type:'application/json'}));a.download=nm;document.body.appendChild(a);a.click();a.remove()}info('Sauvegarde enregistrée ✅');backupDlg(sub)}catch(e){if(!e||e.code!=='declined')info('Sauvegarde impossible : '+((e&&(e.message||e.code))||''))}};
const lb=+LS.g('oss-lb')||0,cl=!!sess(),days=lb?Math.floor((Date.now()-lb)/864e5):null;
const THN={auto:'Automatique',light:'Clair',dark:'Sombre',sun:'Plein soleil',usine:'Usine'};
const lbT=lb?'il y a '+(days===0?'moins d’1 jour':days+' j'):'jamais',warnC=!cl&&(!lb||days>3);
const SEC=[['prof','👤','Mon profil',(PROF.name||'Ajouter vos informations')+(PROF.title?' · '+PROF.title:''),0],['ws','🏢','Espaces de travail',COMP+(WSR.list.length>1?' · '+WSR.list.length+' espaces':' · ajouter une entreprise'),0],['cloud','💾','Sauvegarde et cloud',(cl?'☁ Connecté':'☁ Non connecté')+' · fichier : '+lbT,warnC],['rem','🔔','Rappels',rmGet().on?'Activés':'Désactivés',0],['aff','🎨','Affichage et confort','Thème : '+(THN[thGet()]||'Automatique')+' · animations, Ossy',0],['data','📤','Données et exports','Excel · Présentation · Corbeille · Journal',0],['aide','🩺','Aide et diagnostic','Diagnostic · Nouveautés · v'+BUILD,0]];
const SC=sub?SEC.find(s=>s[0]===sub):null,col=sub?STC[sub]:'#17715A';
const hd=el('div','st-h');if(sub){const b=el('button','st-back','‹');b.type='button';b.onclick=()=>backupDlg();hd.appendChild(b);hd.appendChild(stIco(SC[1],col))}
const h2=el('h2',null,sub?SC[2]:'⚙️ Paramètres');if(sub)h2.appendChild(el('small',null,SC[3]));hd.appendChild(h2);d.appendChild(hd);
const bd=el('div','fb st-b');d.appendChild(bd);
if(!sub){const c=WSC.col||'#17715A',hero=el('div','st-hero');hero.style.background='linear-gradient(135deg,'+c+',#0b2a3a)';
const t=el('div','t'),av=el('div','st-av');if(PROF.photo||WSC.logo||(WSC.main&&LOGO)){const i=el('img');i.src=PROF.photo||(WSC.main?LOGO:WSC.logo);av.appendChild(i);if(PROF.photo)av.style.borderRadius='50%'}else av.textContent=COMP.charAt(0).toUpperCase();
const tx=el('div');tx.append(el('b',null,COMP),pvTap(el('small',null,(PROF.name?PROF.name+' · ':'')+'OSS v'+BUILD)));t.append(av,tx);hero.appendChild(t);
const ch=el('div','st-chips');[cl?'☁ Cloud connecté':'☁ Hors cloud','💾 Fichier : '+lbT,rmGet().on?'🔔 Rappels ON':'🔕 Rappels OFF'].forEach(x=>ch.appendChild(el('span',null,x)));hero.appendChild(ch);bd.appendChild(hero);
const bk=el('div','st-bk'+(warnC?' warn':'')),bt=el('div','bt');bt.appendChild(stTx(warnC?'⚠️ Pensez à sauvegarder':'✅ Sauvegarde à jour',lb?'Dernier fichier : '+lbT:'Aucune sauvegarde fichier pour l’instant'));const sb=el('button','btn pri','📤 Envoyer');sb.onclick=()=>shareBackup(()=>backupDlg());bt.appendChild(sb);
const bar=el('div','bar'),bi=el('i');bi.style.width=(lb?Math.max(6,Math.round(100-Math.min(days,3)/3*94)):0)+'%';bar.appendChild(bi);bk.append(bt,bar,el('small',null,'Vos données vivent dans ce téléphone : envoyez une copie sur Drive ou WhatsApp.'));bk.lastChild.style.cssText='color:var(--mute);font-size:12.5px';bd.appendChild(bk);
SEC.forEach(([k,ic,t,s,w])=>bd.appendChild(stAct(ic,t,s,()=>backupDlg(k),STC[k],w)));bd.appendChild(fi)}
else if(sub==='prof')profPage(bd);
else if(sub==='ws')wsPage(bd);
else if(sub==='cloud'){const lbs=lb?'Dernier fichier '+lbT:'Aucun fichier enregistré';
const g=stGrp('Sauvegarde en fichier',bd);g.append(stAct('📤','Envoyer ma sauvegarde','Drive, WhatsApp, Telegram, Gmail… · '+lbs,()=>shareBackup(()=>backupDlg('cloud')),STC.cloud),stAct('⬇️','Enregistrer dans le téléphone','Fichier dans Téléchargements',doSave,STC.cloud),stAct('⬆️','Restaurer une sauvegarde','Remplace les données actuelles',()=>fi.click(),STC.cloud));bd.appendChild(stNote('Un fichier gardé seulement dans le téléphone est perdu avec lui : envoyez-le sur Drive ou WhatsApp.'));
const gp=stGrp('Protection automatique',bd),pr=stRow('🛡️','Stockage protégé','Vérification…',null,STC.cloud);gp.appendChild(pr);
try{navigator.storage.persisted().then(v=>{pr.querySelector('small').textContent=v?'✅ Android ne supprimera pas vos données automatiquement':'⚠️ Non garanti : installez l’app sur l’écran d’accueil'}).catch(()=>{pr.querySelector('small').textContent='Indisponible sur ce navigateur'})}catch(_){pr.querySelector('small').textContent='Indisponible sur ce navigateur'}
const gs=stGrp('Copies automatiques (7 derniers jours)',bd);snapList(gs);bd.appendChild(stNote('Une copie est faite chaque jour dans le téléphone : elle vous protège d’une erreur ou d’une suppression, mais pas de la perte du téléphone.'));
bd.appendChild(cloudBox());bd.appendChild(fi)}
else if(sub==='rem')bd.appendChild(remBox());
else if(sub==='aff'){const g=stGrp('Thème',bd),gr=el('div','st-ths');
const PV={auto:['linear-gradient(90deg,#f2f5f4 50%,#101a1e 50%)','#4cc2a0'],light:['#f2f5f4','#17715a'],dark:['#101a1e','#4cc2a0'],sun:['#ffffff','#0050b3'],usine:['#fffbea','#d84a00']};
Object.entries(THN).forEach(([k,l])=>{const b=el('button','st-th'+(thGet()===k?' on':''));b.type='button';const pv=el('div','pv');pv.style.background=PV[k][0];pv.append(el('u'),el('i'));pv.lastChild.style.background=PV[k][1];b.append(pv,document.createTextNode(l));b.onclick=()=>{thSet(k);backupDlg('aff')};gr.appendChild(b)});g.appendChild(gr);bd.appendChild(uiBox())}
else if(sub==='data'){const gs=stGrp('Sécurité',bd);gs.append(stAct('🔐','Verrouillage par PIN',lkCfg()?'Activé · après '+lkCfg().m+' min sans utilisation':'Désactivé · protéger l’accès à OSS',lkMenu,STC.data));const g=stGrp('Exporter',bd);g.append(stAct('📊','Export Excel','Tableau de bord + toutes les rubriques, graphiques',xlDlg,STC.data),stAct('🎤','Présentation PowerPoint / PDF','Interne ou externe · français / arabe',psDlg,STC.data),stAct('🌐','Portfolio','Mon lien · partager ou mettre à jour',pfLink,STC.data));
const gg=stGrp('Google',bd);gg.append(stAct('☁️','Google Drive & Sheets',ggStatus(),gDlg,STC.data));const gi=stGrp('Import',bd);gi.append(stAct('📥','Importer l’historique','Plan d’action + pression RIA (Excel)',impDlg,STC.data));const g2=stGrp('Historique',bd);g2.append(stAct('🗑️','Corbeille','Récupérer un élément supprimé',trashDlg,STC.data),stAct('📜','Journal des modifications','Dernières actions effectuées',logDlg,STC.data))}
else if(sub==='aide'){const g=stGrp('Aide',bd);g.append(stAct('🩺','Diagnostic','Vérifier que tout fonctionne',diagDlg,STC.aide),stAct('🆕','Nouveautés','Ce qui a changé dans l’app',chgDlg,STC.aide),stAct('ℹ️','À propos','Version, informations',aboutDlg,STC.aide))}
const f=el('div','row st-f'),cb=el('button','btn','Fermer');cb.onclick=()=>d.close();f.appendChild(cb);d.appendChild(f);if(!d.open)d.showModal()}
