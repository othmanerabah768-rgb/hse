/* ===== v240 : Ossy remplit les permis ===== */
/* Othman : « قلت ليه يحل permis… عطيتو الناس لي خدامين، الشركة، وقت العمل، شكون فـ la nacelle… مازادهمش »
   et « ✨ صحح ماخداماش » sur « Tirage du câble ».
   1) creer_travaux remplit le permis : équipe (chaque nom), heures début/fin, exécutant, chargé d'opération,
      représentant, n° et date du permis, matériel (Nacelle, Échafaudage… cochés dans le permis) ; la description reste courte.
   2) nouvel outil modifier_travaux pour compléter / corriger des travaux déjà créés (carte + Confirmer).
   3) ✨ صحح dit toujours ce qu'il a fait (texte déjà correct → message), et rend les textes très courts plus pros. */
const IAG_TWD={heure_debut:S_('Heure de début HH:MM'),heure_fin:S_('Heure de fin HH:MM'),equipe:{type:'array',items:{type:'string'},description:'Noms de CHAQUE personne de l’équipe d’intervention (ex. ["Abdelhadi","Marwan","Ayoub"])'},
 execution:S_('Entreprise / service qui exécute (si différent du service)'),charge_operation:S_('Chargé d’opération'),representant:S_('Représentant du sous-traitant'),numero_permis:S_('N° du permis'),date_execution:S_('Date d’exécution AAAA-MM-JJ'),
 materiel:{type:'array',items:{type:'string'},description:'Matériel / type de travaux (ex. Nacelle, Échafaudage, Échelle double, Meulage, Chalumeau)'},details:S_('Précisions utiles (ex. « Abdelhadi dans la nacelle, Marwan et Ayoub au sol »)')};
const iagHM=s=>{const m=String(s||'').match(/(\d{1,2})\s*[:hH]\s*(\d{2})?/);return m?String(Math.min(23,+m[1])).padStart(2,'0')+':'+(m[2]||'00'):''};
const iagArr=v=>(Array.isArray(v)?v:String(v||'').split(/[,،;\/]|\s+et\s+|\s+و\s*/)).map(s=>String(s).trim()).filter(Boolean);
function iagPmFill(p,a){const T=TWT[p.k]||TWT.aut;if(iagHM(a.heure_debut))p.h1=iagHM(a.heure_debut);if(iagHM(a.heure_fin))p.h2=iagHM(a.heure_fin);
 const eq=iagArr(a.equipe);if(eq.length)p.eq=[...new Set([...(p.eq||[]),...eq])].slice(0,6);if(a.execution)p.svc2=a.execution;if(a.charge_operation)p.chg=a.charge_operation;if(a.representant)p.rep=a.representant;
 if(a.numero_permis)p.num=String(a.numero_permis);if(iagD(a.date_execution))p.d=iagD(a.date_execution);
 const M=iagArr(a.materiel);if(M.length){p.g=p.g||{};p.go=p.go||{};const gm=(T.G||[]).find(g=>g.k==='mat'||g.k==='tx');if(gm){const rest=[];M.forEach(m=>{const o=(gm.o||[]).find(x=>nrm(x)===nrm(m)||nrm(x).includes(nrm(m))||nrm(m).includes(nrm(x)));if(o){p.g[gm.k]=p.g[gm.k]||[];if(!p.g[gm.k].includes(o))p.g[gm.k].push(o)}else rest.push(m)});
  if(rest.length&&gm.t)p.go[gm.k]=[p.go[gm.k],rest.join(', ')].filter(Boolean).join(', ')}}
 if(a.details){p.go=p.go||{};const gk=((T.G||[]).find(g=>g.k==='mp')||(T.G||[])[0]||{}).k;if(gk)p.go[gk]=[p.go[gk],a.details].filter(Boolean).join(' · ')}}
const iagTwShow=a=>[['Heures',[iagHM(a.heure_debut),iagHM(a.heure_fin)].filter(Boolean).join(' → ')],['Équipe',iagArr(a.equipe).join(', ')],['Exécution',a.execution],['Chargé d’opération',a.charge_operation],['Représentant',a.representant],['Matériel',iagArr(a.materiel).join(', ')],['Précisions',a.details],['N° permis',a.numero_permis]];
(function(){const t=IAG_TOOLS.find(x=>x[0]==='creer_travaux');if(!t)return;Object.assign(t[2],IAG_TWD);t[2].description=S_('Nature des travaux, COURTE (ex. « Tirage de câble », « Soudure de la charpente ») : les noms, heures et matériel vont dans leurs champs');
 t[1]+=' Remplis aussi le permis : equipe (chaque nom), heure_debut / heure_fin, materiel (Nacelle…), details (qui fait quoi). Zone parmi : '+ZONES.join(', ')+' — si elle n’est pas dite, ne l’invente pas.'})();
const IAG_TWA=IAG_ACT.creer_travaux;
IAG_ACT.creer_travaux=Object.assign({},IAG_TWA,{show:a=>[...IAG_TWA.show(Object.assign({},a,{zone:a.zone?iagZone(a.zone):''})),...iagTwShow(a)],
 run:a=>{const r=IAG_TWA.run(a),o=twAll()[0];if(o){(o.pm||[]).forEach(p=>iagPmFill(p,a));if(!o.heure&&iagHM(a.heure_debut))o.heure=iagHM(a.heure_debut)}return r}});
/* ---- modifier des travaux existants ---- */
function iagTw(id){const s=String(id||'').trim();if(!s)return null;const L=twAll();if(/^(dernier|last|آخر|اخر)/i.test(s))return L[0]||null;return L.find(x=>String(x.id)===s||String(x.bon||'')===s)||null}
IAG_TOOLS.push(['modifier_travaux','PROPOSE de compléter ou corriger des travaux déjà dans le registre et leurs permis (équipe, heures, matériel, zone, description, ajouter un permis). id = celui de chercher type travaux, ou « dernier ». L’utilisateur confirme.',
 Object.assign({id:S_('id des travaux ou « dernier »'),description:S_('Nouvelle nature des travaux (courte)'),zone:S_('Zone, parmi : '+ZONES.join(', ')),service:S_('Service / sous-traitant'),ajouter_permis:{type:'array',items:{type:'string',enum:IAG_PM},description:'Permis à ajouter'}},IAG_TWD),['id']]);
IAG_ACT.modifier_travaux={l:'Enregistrer',t:'Compléter les travaux',ic:'🛠',
 chk:a=>!iagTw(a.id)?'travaux '+a.id+' introuvables (cherche avec chercher type travaux)':'',
 show:a=>{const x=iagTw(a.id)||{};return [['Travaux',(x.svc||'')+' — '+String(x.desc||'').slice(0,60)],['Description',a.description&&(x.desc||'—')+' → '+a.description],['Zone',a.zone&&(x.z||'—')+' → '+iagZone(a.zone)],['Service',a.service&&(x.svc||'—')+' → '+a.service],
  ['Ajouter permis',(a.ajouter_permis||[]).filter(k=>TWT[k]).map(k=>TWT[k].i+' '+TWT[k].n).join(', ')],...iagTwShow(a)]},
 run:a=>{const x=iagTw(a.id);if(a.description)x.desc=a.description;if(a.zone)x.z=iagZone(a.zone);if(a.service)x.svc=a.service;
  (a.ajouter_permis||[]).filter(k=>TWT[k]&&!(x.pm||[]).some(p=>p.k===k)).forEach(k=>(x.pm=x.pm||[]).push(twNewPm(k,x)));(x.pm||[]).forEach(p=>iagPmFill(p,a));if(!x.heure&&iagHM(a.heure_debut))x.heure=iagHM(a.heure_debut);
  return 'Travaux '+(x.svc||'')+' mis à jour'}};
iagSys=(function(old){return function(){return old.apply(this,arguments)+' TRAVAUX / PERMIS : mets chaque information dans son champ (equipe = tous les noms, heure_debut/heure_fin, execution, materiel comme Nacelle, details = qui fait quoi) ; la description reste la nature des travaux en quelques mots. Si l’utilisateur complète ou corrige des travaux déjà créés (زيد ليه، كمل، نسيتي، صحح), utilise modifier_travaux (id « dernier » si on vient d’en parler).'}})(iagSys);
/* ---- ✨ صحح : toujours un retour ---- */
const OZ_FIX2=OZ_FIX+' Si le texte est déjà correct mais très court (quelques mots), garde le même sens et écris-le proprement (majuscule, accents, singulier/pluriel) — n’ajoute aucune information.';
function ozFix(ta){if(!ta||ta._oz)return;ta._oz=1;const w=el('div','ozfx'),b=el('button','ozbt','✨ صحح');b.type='button';b.title='Corriger / traduire en français';w.appendChild(b);
let un=null;b.onclick=()=>{const v=ta.value.trim();if(!v){info(bdx('كتب شي حاجة عاد Ossy يصححها.'));return}
 ozOk(async()=>{ozBusy(b,1);try{const r=String(await ozAI(OZ_FIX2,v)||'').trim();const same=!r||nrm(r).replace(/[^a-z0-9\u0600-\u06ff]+/g,'')===nrm(v).replace(/[^a-z0-9\u0600-\u06ff]+/g,'');
  if(r&&r!==v){const old=ta.value;ta.value=r;ta.dispatchEvent(new Event('input'));if(un)un.remove();un=el('button','ozbt ozun','↩');un.type='button';un.title='Annuler';un.onclick=()=>{ta.value=old;ta.dispatchEvent(new Event('input'));un.remove();un=null};w.appendChild(un)}
  toast(same?'✔ النص صحيح، ما كاين ما يتصحح':'✨ تصحح — ↩ باش ترجع');}catch(e){info(iaErr(e))}finally{ozBusy(b,0)}})};
ta.insertAdjacentElement('afterend',w);return w}
/* ---- 4) Ossy demande ce qui manque au lieu de deviner ---- */
/* Othman : « عطيه القدرة باش يسول ايلا كان خاصو شي معلومة ». Avant d'afficher une carte, les infos essentielles
   sont vérifiées ; s'il en manque, l'outil répond « question_requise » et Ossy pose UNE question groupée.
   Si l'utilisateur ne sait pas / veut continuer, Ossy rappelle l'outil avec sans_infos:true. */
const IAG_NEED={
 creer_travaux:a=>[!a.zone&&'la zone',!a.description&&'la nature des travaux',(a.permis||[]).includes('hau')&&!iagArr(a.equipe).length&&'les noms de l’équipe',(a.permis||[]).includes('hau')&&!iagArr(a.materiel).length&&'le matériel (nacelle, échafaudage, échelle…)',(a.permis||[]).length&&!iagHM(a.heure_debut)&&'l’heure de début'],
 creer_ecart:a=>[!a.zone&&'la zone'],
 creer_amelioration:a=>[!a.zone&&'la zone'],
 creer_incident:a=>[!a.zone&&'la zone',!a.heure&&'l’heure'],
 creer_formation:a=>[!a.participants&&!a.nombre&&'les participants (noms ou nombre)'],
 creer_tache:a=>[!a.date&&'la date']};
Object.keys(IAG_NEED).forEach(n=>{const t=IAG_TOOLS.find(x=>x[0]===n);if(t)t[2].sans_infos={type:'boolean',description:'true seulement si l’utilisateur a dit qu’il ne sait pas / de continuer sans les infos demandées'}});
function iagDeep(v,c){return Array.isArray(v)?v.map(x=>iagDeep(x,c)):typeof v==='string'?iagDeanon(v,c):v}
iagExec=(function(old){return async function(name,args,c,ctx,step){const a=args||{};
 if(IAG_NEED[name]&&!a.sans_infos){let d={};try{d=iagDeanonObj(a,c)}catch(_){d=a}const miss=IAG_NEED[name](d).filter(Boolean);
  if(miss.length)return {question_requise:'Il manque : '+miss.join(', ')+'. Pose UNE seule question courte à l’utilisateur, dans sa langue, qui demande tout cela ensemble (propose des choix si utile, ex. les zones). N’affiche pas de carte. Quand il répond, rappelle '+name+' avec TOUT (ce qu’il avait déjà dit + ses réponses). S’il ne sait pas ou dit de continuer, rappelle avec sans_infos:true.'}}
 const A=IAG_ACT[name];if(A){const o={};Object.keys(a).forEach(k=>{o[k]=Array.isArray(a[k])?iagDeep(a[k],c):a[k]});args=o}
 return old(name,args,c,ctx,step)}})(iagExec);
iagSys=(function(old){return function(){return old.apply(this,arguments)+' QUESTIONS : tu as le droit — et le devoir — de poser une question quand une information importante manque ou n’est pas claire (zone, noms, heure, quel élément). Ne devine jamais un nom, une zone, une heure ou une valeur. Une seule question à la fois, courte, qui regroupe tout ce qui manque. Si un outil répond « question_requise », pose cette question et attends la réponse.'}})(iagSys);
