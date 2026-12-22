/* ===== v233 : Ossy comprend les ordres en darija et agit partout ===== */
/* L'agent comprend mieux les ordres (darija / français / mélange) et sait faire plus de choses :
   - écart / amélioration : date (« نهار الخميس لي فات »), emplacement, domaine, « déjà fait » (درنا / صلحنا → réalisé),
     photo jointe aussi à l'amélioration (photo « après » quand c'est déjà fait) ;
   - nouveaux : incident, formation, mesure de pression RIA, travaux + permis, ouvrir un écran ;
   - modifier / clôturer marchent aussi pour les incidents (INC-…), et modifier peut changer zone, description, date ;
   - prompt : lexique darija → action, calendrier des 7 jours passés / à venir, personnes connues, exemples.
   Tout reste en carte « Confirmer » : rien n'est fait sans le bouton. */
const iagD=s=>{s=String(s||'').slice(0,10);return /^\d{4}-\d\d-\d\d$/.test(s)?s:''};
const iagT=n=>IAG_TOOLS.find(t=>t[0]===n);
const iagAny=id=>{id=String(id||'').trim().toUpperCase();return [...db.ec,...db.am,...incAll()].find(e=>String(e.id).toUpperCase()===id)};
const IAG_INCT=INCT.map(t=>t[0]),IAG_PM=Object.keys(TWT),IAG_VIEWS={ec:'Écarts',am:'Améliorations',pl:'Plan d’action',inc:'Incidents',tw:'Travaux et permis',fm:'Formations',sim:'Simulations',pr:'Pression RIA',ck:'Checklists',mat:'Matériel',dsh:'Dashboard',rp:'Rapports',dh:'Accueil',iso:'Académie',rq:'Remarques'};
/* ---- écart / amélioration enrichis ---- */
const IAG_XTRA={date:S_('Date du constat ou de la réalisation, AAAA-MM-JJ (convertis « hier », « jeudi dernier » avec le calendrier). Défaut : aujourd’hui'),emplacement:S_('Emplacement précis (machine, poste, porte…)'),domaine:S_('Domaine',['SST','Environnement']),deja_fait:{type:'boolean',description:'true si l’utilisateur dit que c’est déjà fait / corrigé (درنا، صلحنا، تدار، ركبنا, c’est fait)'}};
['creer_ecart','creer_amelioration'].forEach(n=>Object.assign(iagT(n)[2],IAG_XTRA));
function iagTrRun(k,a,ctx){const ec=k==='ec';db.s[k]++;const done=!!a.deja_fait,d=iagD(a.date)||today();
const v={id:(ec?'ECA-':'AME-')+String(db.s[k]).padStart(3,'0'),date:d,z:iagZone(a.zone),loc:a.emplacement||'',desc:a.description,act:a.action||'',resp:a.responsable||'',ech:iagD(a.echeance),st:done?'done':'open',src:'Assistant IA'};
if(done)v.dd=d;if(a.domaine==='Environnement')v.dm='Environnement';
if(ec){v.g=IAG_G[String(a.priorite)]||'2 · Importante';v.cause=CAUSES.includes(a.cause)?a.cause:''}
if(ctx&&ctx.img)v[done?'p2':'p1']=ctx.img;db[k].unshift(v);if(done)setTimeout(()=>{try{ossyWin()}catch(_){}},300);
return v.id+(done?' enregistré comme réalisé':' créé')}
const iagTrShow=(a,ec)=>[['Quoi',a.description],['Date',frs(iagD(a.date)||today())],['Zone',iagZone(a.zone)],['Emplacement',a.emplacement],...(ec?[['Priorité',IAG_G[String(a.priorite)]],['Cause (5M)',a.cause]]:[]),['Action',a.action],['Responsable',a.responsable],['Échéance',a.echeance&&frs(a.echeance)],['Domaine',a.domaine==='Environnement'?'🌿 Environnement':''],['Statut',a.deja_fait?'✔ Déjà réalisé':'']];
Object.assign(IAG_ACT.creer_ecart,{photo:1,show:a=>iagTrShow(a,1),run:(a,ctx)=>iagTrRun('ec',a,ctx)});
Object.assign(IAG_ACT.creer_amelioration,{photo:1,l:'Enregistrer l’amélioration',show:a=>iagTrShow(a,0),run:(a,ctx)=>iagTrRun('am',a,ctx)});
/* ---- modifier / clôturer : aussi les incidents, plus de champs ---- */
Object.assign(iagT('modifier')[2],{zone:S_('Nouvelle zone'),description:S_('Nouvelle description'),date:S_('Nouvelle date AAAA-MM-JJ'),emplacement:S_('Nouvel emplacement')});
iagT('modifier')[1]='PROPOSE de modifier un écart (ECA-…), une amélioration (AME-…) ou un incident (INC-…) existant. L’utilisateur confirme.';
iagT('modifier')[2].id=S_('ECA-…, AME-… ou INC-…');iagT('cloturer')[2].id=S_('ECA-…, AME-… ou INC-…');
iagT('cloturer')[1]='PROPOSE de marquer un écart, une amélioration ou un incident comme réalisé / clos (سد، كمل، تسالا، تصلح). L’utilisateur confirme.';
Object.assign(IAG_ACT.modifier,{chk:a=>!iagAny(a.id)?'élément '+a.id+' introuvable':'',
 show:a=>{const x=iagAny(a.id)||{};return [['Élément',a.id+' — '+String(x.desc||'').slice(0,80)],['Description',a.description],['Zone',a.zone&&iagZone(a.zone)],['Emplacement',a.emplacement],['Date',a.date&&frs(a.date)],['Action',a.action],['Responsable',a.responsable],['Échéance',a.echeance&&frs(a.echeance)],['Priorité',IAG_G[String(a.priorite)]],['Cause (5M)',a.cause]]},
 run:a=>{const x=iagAny(a.id);if(a.description)x.desc=a.description;if(a.zone)x.z=iagZone(a.zone);if(a.emplacement)x.loc=a.emplacement;if(iagD(a.date))x.date=iagD(a.date);if(a.action)x.act=a.action;if(a.responsable)x.resp=a.responsable;if(iagD(a.echeance))x.ech=iagD(a.echeance);if(IAG_G[String(a.priorite)]&&!/^INC/.test(x.id))x.g=IAG_G[String(a.priorite)];if(CAUSES.includes(a.cause))x.cause=a.cause;return x.id+' modifié'}});
Object.assign(IAG_ACT.cloturer,{chk:a=>{const x=iagAny(a.id);return !x?'élément '+a.id+' introuvable':x.st==='done'?a.id+' est déjà réalisé':''},
 show:a=>{const x=iagAny(a.id)||{};return [['Élément',a.id],['Quoi',String(x.desc||'').slice(0,120)],['Zone',x.z]]},
 run:a=>{const x=iagAny(a.id);x.st='done';x.dd=today();setTimeout(()=>{try{ossyWin()}catch(_){}},300);return x.id+' réalisé'}});
/* ---- nouvelles actions ---- */
IAG_ACT.creer_incident={l:'Déclarer l’incident',t:'Nouvel incident',ic:'🚨',chk:a=>!a.description?'description manquante':!IAG_INCT.includes(a.type)?'type invalide':'',
 show:a=>[['Type',a.type],['Quoi',a.description],['Date',frs(iagD(a.date)||today())+(a.heure?' à '+a.heure:'')],['Zone',iagZone(a.zone)],['Emplacement',a.emplacement],['Personne',a.victime],['Fonction',a.fonction],['Jours d’arrêt',a.jours_arret],['Action',a.action],['Responsable',a.responsable],['Échéance',a.echeance&&frs(a.echeance)]],
 run:a=>{db.s.inc=(db.s.inc||0)+1;const v={id:'INC-'+String(db.s.inc).padStart(3,'0'),date:iagD(a.date)||today(),heure:a.heure||'',z:iagZone(a.zone),loc:a.emplacement||'',typ:a.type,desc:a.description,vic:a.victime||'',fn:a.fonction||'',jr:a.jours_arret?String(a.jours_arret):'',act:a.action||'',resp:a.responsable||'',ech:iagD(a.echeance),st:'open',cs:[],src:'Assistant IA'};
  if(a.type==='Déversement / pollution')v.dm='Environnement';incAll().unshift(v);logAdd('Incident · '+v.typ);return v.id+' déclaré'}};
IAG_ACT.creer_formation={l:'Enregistrer la formation',t:'Nouvelle formation',ic:'🎓',photo:1,chk:a=>!a.type?'type manquant':'',
 show:a=>[['Type',a.type],['Date',frs(iagD(a.date)||today())],['Durée',a.duree?a.duree+' h':''],['Service',a.service],['Participants',a.participants],['Nombre',a.nombre],['Observations',a.observations]],
 run:(a,ctx)=>{db.s.fm=(db.s.fm||0)+1;const v={id:'FOR-'+String(db.s.fm).padStart(3,'0'),date:iagD(a.date)||today(),typ:a.type,org:ORG[0],role:'Animateur',mode:'Théorie + pratique',dur:a.duree?String(a.duree):'',svc:a.service||'',part:a.participants?pParse(String(a.participants).split(/[,;،\n]+/).join('\n')):[],np:a.nombre?String(a.nombre):'',obs:a.observations||'',src:'Assistant IA'};
  if(ctx&&ctx.img)v.ph=ctx.img;fmAll().unshift(v);logAdd('Formation · '+v.typ);return v.id+' enregistrée'}};
const iagRef=z=>{const n=nrm(z||'');return REF.findIndex(r=>nrm(r.n)===n||nrm(r.n).includes(n)&&n.length>2||n.includes(nrm(r.n)))};
IAG_ACT.ajouter_pression={l:'Enregistrer la mesure',t:'Pression RIA',ic:'💧',chk:a=>iagRef(a.zone)<0?'zone inconnue (zones : '+REF.map(r=>r.n).join(', ')+')':isNaN(parseFloat(String(a.valeur).replace(',','.')))?'valeur manquante':'',
 show:a=>{const i=iagRef(a.zone),v=parseFloat(String(a.valeur).replace(',','.'));return [['Zone',i>=0?REF[i].n:a.zone],['Pression',v+' bar'+(v<2.5?' ⚠ sous 2,5':'')],['Moment',a.moment==='après-midi'?AP:MA],['Date',frs(iagD(a.date)||today())]]},
 run:a=>{const i=iagRef(a.zone),v={d:iagD(a.date)||today(),p:a.moment==='après-midi'?AP:MA,v:parseFloat(String(a.valeur).replace(',','.')),s:i,t0:new Date().toTimeString().slice(0,5),o:''};(db.pr=db.pr||[]).push(v);return 'Mesure '+REF[i].n+' : '+v.v+' bar'}};
IAG_ACT.creer_travaux={l:'Créer les travaux',t:'Travaux et permis',ic:'🛠',chk:a=>!a.service?'service / sous-traitant manquant':'',
 show:a=>[['Service',a.service],['Travaux',a.description],['Zone',a.zone],['Permis',(a.permis||[]).filter(k=>TWT[k]).map(k=>TWT[k].i+' '+TWT[k].n).join(', ')],['Demandeur',a.demandeur],['Date',frs(iagD(a.date)||today())]],
 run:a=>{const o={id:uid(),st:'open',pm:[],ph:[],bon:'',date:iagD(a.date)||today(),heure:'',svc:a.service,dem:a.demandeur||'',fn:'',z:a.zone?iagZone(a.zone):'',desc:a.description||''};(a.permis||[]).filter(k=>TWT[k]).forEach(k=>o.pm.push(twNewPm(k,o)));twAll().unshift(o);logAdd('Travaux · '+twBn(o));return 'Travaux créés'+(o.pm.length?' avec '+o.pm.length+' permis':'')}};
IAG_ACT.ouvrir={l:'Ouvrir',t:'Ouvrir un écran',ic:'📂',chk:a=>!IAG_VIEWS[a.ecran]?'écran inconnu':'',show:a=>[['Écran',IAG_VIEWS[a.ecran]]],run:a=>{setTimeout(()=>{try{iaFrom='ia';goto_(a.ecran)}catch(_){}},400);return IAG_VIEWS[a.ecran]+' ouvert'}};
IAG_TOOLS.push(
 ['creer_incident','PROPOSE de déclarer un incident, accident, presque accident, soin, dégât matériel ou pollution (طاح، تجرح، تحرق، تسرب، كادت توقع). L’utilisateur confirme.',{type:S_('Type exact',IAG_INCT),description:S_('Ce qui s’est passé, en français'),date:S_('AAAA-MM-JJ'),heure:S_('HH:MM'),zone:S_('Zone, parmi : '+ZONES.join(', ')),emplacement:S_('Emplacement'),victime:S_('Personne concernée'),fonction:S_('Fonction / service'),jours_arret:{type:'integer'},action:S_('Action corrective'),responsable:S_('Responsable'),echeance:S_('AAAA-MM-JJ')},['type','description']],
 ['creer_formation','PROPOSE d’enregistrer une formation ou sensibilisation faite (درنا تكوين، formation، sensibilisation، accueil sécurité). La photo éventuelle est la fiche de présence. L’utilisateur confirme.',{type:S_('Type de formation (ex. '+FMT.join(', ')+')'),date:S_('AAAA-MM-JJ'),duree:{type:'number',description:'Durée en heures'},service:S_('Service / groupe'),participants:S_('Noms séparés par des virgules'),nombre:{type:'integer',description:'Nombre de participants si pas de noms'},observations:S_('Observations')},['type']],
 ['ajouter_pression','PROPOSE d’enregistrer une mesure de pression RIA (الضغط، pression، bar). L’utilisateur confirme.',{zone:S_('Zone de mesure',REF.map(r=>r.n)),valeur:{type:'number',description:'Pression en bar'},moment:S_('Moment',[MA,AP]),date:S_('AAAA-MM-JJ')},['zone','valeur']],
 ['creer_travaux','PROPOSE d’ajouter des travaux au registre, avec les permis nécessaires (hau = hauteur, feu = permis de feu/soudure/meulage, chi = produits chimiques, net = nettoyage, con = consignation électrique, aut = autre). L’utilisateur confirme.',{service:S_('Service ou sous-traitant qui fait les travaux'),description:S_('Nature des travaux'),zone:S_('Zone'),permis:{type:'array',items:{type:'string',enum:IAG_PM},description:'Permis nécessaires'},demandeur:S_('Demandeur'),date:S_('AAAA-MM-JJ')},['service']],
 ['ouvrir','PROPOSE d’ouvrir un écran de l’application (حل ليا، فتح، وريني la page…).',{ecran:S_('Écran',Object.keys(IAG_VIEWS))},['ecran']]);
/* ---- prompt : lexique darija, calendrier, personnes ---- */
function iagCal(){const t=today(),J=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],L=[];
for(let i=-7;i<=7;i++){if(!i)continue;const d=addD(t,i),w=J[new Date(d+'T12:00:00').getDay()];L.push((i===-1?'hier ':i===-2?'avant-hier ':i===1?'demain ':i===2?'après-demain ':'')+(i<0?w+' dernier':w+' prochain')+' = '+d)}return L.join(' ; ')}
iagSys=(function(old){return function(){let ppl='';try{ppl=[...new Set([...(db.resp||[]),...db.ec.map(a=>a.resp),...db.am.map(a=>a.resp)].filter(Boolean))].slice(0,30).join(', ')}catch(_){}
return old.apply(this,arguments)
+' CALENDRIER (utilise-le pour toutes les dates) : '+iagCal()+'.'
+' LEXIQUE DARIJA → ACTION : زيد / دير / سجل / حط / عمر = créer ; درنا / صلحنا / ركبنا / بدلنا / تدار = déjà fait → deja_fait=true avec la date dite ; سد / كمل / تسالا / تصلح = clôturer ; بدل / صحح / غير = modifier ; ذكرني / عيط ليا / متنساش = creer_tache ; عقل / تفكر = retenir ; حل / فتح / وريني = ouvrir ; طاح / تجرح / تحرق / تسرب / كادت = incident ; تكوين / formation / sensibilisation = creer_formation ; الضغط / bar = ajouter_pression ; خدمة / شانطي / sous-traitant / permis = creer_travaux.'
+' « amélioration » = action positive pour progresser (ex. on a installé un système, ajouté une protection) → creer_amelioration ; « écart » = problème / non-conformité constatée → creer_ecart. Si l’utilisateur dit qu’il l’a déjà fait, c’est une amélioration réalisée (deja_fait=true), pas un écart.'
+' Quand l’utilisateur demande une action, appelle l’outil tout de suite, même si des détails manquent (laisse-les vides, il pourra compléter) ; ne demande une précision que si l’essentiel manque (quoi). Remplis le maximum de champs à partir du message et de la photo : zone (une zone de la liste si elle est citée, même approximativement : « métallurgie » → la zone correspondante), emplacement / machine, responsable (une entreprise ou une personne citée « اللي كان مسؤول عليها »), date. Descriptions et actions en français clair et complet.'
+(ppl?' Personnes connues : '+ppl+'.':'')
+' Exemple : « درنا واحد amélioration فـ les armoires électriques ديال machine CU3 فـ métallurgie، ركبنا système d’extinction automatique بـ CO2، درناها نهار الخميس لي فات، والمسؤول clean fire » + photo → creer_amelioration {description:"Installation d’un système d’extinction automatique au CO2 dans les armoires électriques de la machine CU3", zone:"Métallurgie", emplacement:"Armoires électriques machine CU3", action:"Système d’extinction automatique CO2 installé", responsable:"Clean Fire", date:<jeudi dernier>, deja_fait:true}.'}})(iagSys);
