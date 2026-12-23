/* ===== v239 : Ossy plus intelligent ===== */
/* Othman : « زيد طورو و دربو باش يكون اذكى ». Ossy se trompait surtout parce qu'il lisait des champs codés
   (z, g, st, ech, d…) et ne pouvait ni trier ni compter. Ici :
   1) résultats de « chercher » en clair (zone, priorité, statut ouvert/réalisé, échéance, en_retard + jours…) ;
   2) chercher sait trier (récent, ancien, échéance, priorité, retard), filtrer par échéance et COMPTER par
      zone / responsable / priorité / statut / type / mois ;
   3) nouvel outil modifier_pression (corriger ou supprimer une mesure RIA, avec carte + Confirmer) ;
   4) prompt : méthode (outil d'abord, vérifier chaque élément, suite de la conversation), exemples en darija. */
const IAG_K={z:'zone',e:'emplacement',loc:'emplacement',st:'statut',g:'priorite',resp:'responsable',ech:'echeance',dd:'realise_le',desc:'description',act:'action',
 d:'date',typ:'type',typ2:'type_autre',src:'source',dm:'domaine',vic:'victime',fn:'fonction',jr:'jours_arret',rc:'cause_racine',svc:'service',dur:'duree',np:'nb_participants',
 org:'realise_par',obs:'observations',sc:'scenario',tev:'temps_evacuation',pt:'point_rassemblement',h:'heure',f:'fait',pri:'prioritaire',v:'pression_bar',evt:'evenement',
 why:'cinq_pourquoi',mq:'materiel',hc:'hierarchie_mesure',tn:'typologie_nc',cause:'cause_5M',mil:'milieu',prod:'produit',qte:'quantite',l:'objectif',rep:'repetition',p:'moment',o:'remarque',dem:'demandeur',ko:'points_faibles',ok:'points_forts',nbe:'evacues'};
const IAG_ST={open:'ouvert',done:'réalisé'};
function iagLateDays(x){try{if(!x.ech||x.st==='done'||x.f||!late(x))return 0;return Math.max(1,Math.round((PD(today())-PD(x.ech))/864e5))}catch(_){return 0}}
function iagClear(o,type,raw){const r={};Object.keys(o).forEach(k=>{let nk=IAG_K[k]||k;if(k==='t')nk=type==='taches'?'texte':type==='formations'?'valeur_cible':'t';
 if(k==='date'&&type==='ecarts')nk='date_constat';let v=o[k];if(k==='st'&&IAG_ST[v])v=IAG_ST[v];if(r[nk]==null)r[nk]=v});
 if(raw){const j=iagLateDays(raw);if(raw.ech&&raw.st!=='done'&&!raw.f){r.en_retard=j>0;if(j)r.jours_retard=j}}return r}
const IAG_PRI=g=>{const m=String(g||'').match(/^(\d)/);return m?+m[1]:9};
function iagSort(R,a){const t=a.tri||'recent',dt=x=>String(x.date||x.d||'');R=R.slice();
 if(a.type==='equipements'&&t==='recent')return R;
 if(t==='ancien')return R.sort((p,q)=>dt(p).localeCompare(dt(q)));
 if(t==='echeance')return R.sort((p,q)=>(p.ech||'9999').localeCompare(q.ech||'9999'));
 if(t==='priorite')return R.sort((p,q)=>IAG_PRI(p.g)-IAG_PRI(q.g)||dt(q).localeCompare(dt(p)));
 if(t==='retard')return R.sort((p,q)=>iagLateDays(q)-iagLateDays(p));
 return R.sort((p,q)=>dt(q).localeCompare(dt(p)))}
const IAG_GRP={zone:x=>x.z||x.zone,responsable:x=>x.resp||x.responsable,priorite:x=>x.g,statut:x=>iagLateDays(x)?'en retard':IAG_ST[x.st]||(x.f?'réalisé':x.st),type:x=>x.typ||x.categorie||x.c,mois:x=>String(x.date||x.d||'').slice(0,7)};
(function(){const t=IAG_TOOLS.find(x=>x[0]==='chercher');if(!t)return;
 Object.assign(t[2],{tri:S_('Ordre : recent (défaut), ancien, echeance (la plus proche d’abord), priorite (P1 d’abord), retard (le plus en retard d’abord)',['recent','ancien','echeance','priorite','retard']),
  echeance_avant:S_('Seulement les éléments dont l’échéance est au plus tard ce jour AAAA-MM-JJ (ex. « cette semaine »)'),
  grouper:S_('Pour compter (شحال، combien par…) : renvoie le nombre par zone, responsable, priorité, statut, type ou mois au lieu de la liste',Object.keys(IAG_GRP))});
 t[1]+=' Les résultats sont en clair (zone, priorite, statut, echeance, en_retard, jours_retard…). Pour « combien par … » utilise grouper.'})();
iagFind=(function(old){return function(a){a=Object.assign({},a||{});const type=a.type;
 if(a.grouper||a.echeance_avant){const g=a.grouper,ea=String(a.echeance_avant||'').slice(0,10),lim=Math.max(1,Math.min(40,+a.limite||15));delete a.grouper;delete a.echeance_avant;
  let R=old(Object.assign({},a,{_all:true}));if(!Array.isArray(R))return R;const fr=R.filtre_responsable;
  if(ea)R=R.filter(x=>x.ech&&x.ech<=ea);
  if(g&&IAG_GRP[g]){const c={};R.forEach(x=>{const k=String(IAG_GRP[g](x)||'(non renseigné)');c[k]=(c[k]||0)+1});
   const o={total:R.length,['par_'+g]:Object.fromEntries(Object.entries(c).sort((p,q)=>q[1]-p[1]))};if(fr)o.filtre_responsable=fr;return o}
  const n=R.length;R=iagSort(R,a).slice(0,lim);return {total:n,affiches:R.length,resultats:R.map(x=>iagClear(iagRow(x),type,x))}}
 const raw=old(Object.assign({},a,{_all:true}));const r=old(a);
 if(r&&Array.isArray(r.resultats)){const L=Array.isArray(raw)?iagSort(raw,a).slice(0,r.resultats.length):[];r.resultats=r.resultats.map((x,i)=>iagClear(x,type,L[i]&&(L[i].id==null||L[i].id===x.id)?L[i]:null))}
 return r}})(iagFind);
iagGet=(function(old){return function(id){const o=old(id);if(!o||o.erreur)return o;let raw=null;try{raw=[...db.ec,...db.am].find(e=>String(e.id).toUpperCase()===String(id).trim().toUpperCase())}catch(_){}
 const r=iagClear(o,String(id).toUpperCase().startsWith('AME')?'ameliorations':'ecarts',raw);return r}})(iagGet);
/* ---- corriger / supprimer une mesure de pression ---- */
function iagPrFind(a){const i=iagRef(a.zone);if(i<0)return null;let L=(db.pr||[]).filter(x=>x.s===i);const d=iagD(a.date);if(d)L=L.filter(x=>x.d===d);
 if(a.moment)L=L.filter(x=>x.p===(a.moment==='après-midi'?AP:MA));return L.sort((p,q)=>prK(q).localeCompare(prK(p)))[0]||null}
IAG_TOOLS.push(['modifier_pression','PROPOSE de corriger (nouvelle valeur, date ou moment) ou de supprimer une mesure de pression RIA déjà saisie (غلطت فالضغط، صحح، بدل، مسح). Sans date : la dernière mesure de la zone. L’utilisateur confirme.',
 {zone:S_('Zone de mesure',REF.map(r=>r.n)),date:S_('Date de la mesure à corriger AAAA-MM-JJ (facultatif)'),moment:S_('Moment de la mesure à corriger',[MA,AP]),valeur:{type:'number',description:'Nouvelle valeur en bar'},nouvelle_date:S_('Nouvelle date AAAA-MM-JJ'),nouveau_moment:S_('Nouveau moment',[MA,AP]),supprimer:{type:'boolean',description:'true pour supprimer la mesure'}},['zone']]);
IAG_ACT.modifier_pression={l:'Enregistrer',t:'Corriger la pression',ic:'💧',
 chk:a=>iagRef(a.zone)<0?'zone inconnue (zones : '+REF.map(r=>r.n).join(', ')+')':!iagPrFind(a)?'aucune mesure trouvée pour cette zone / date':(!a.supprimer&&a.valeur==null&&!iagD(a.nouvelle_date)&&!a.nouveau_moment)?'rien à changer':'',
 show:a=>{const x=iagPrFind(a)||{},i=iagRef(a.zone),R=[['Zone',i>=0?REF[i].n:a.zone],['Mesure',(x.d?frs(x.d):'')+' · '+(x.p||'')+' · '+String(x.v).replace('.',',')+' bar']];
  if(a.supprimer)R.push(['Action','🗑 Supprimer cette mesure']);else{const v=parseFloat(String(a.valeur).replace(',','.'));if(!isNaN(v))R.push(['Pression',String(x.v).replace('.',',')+' → '+String(v).replace('.',',')+' bar'+(v<2.5?' ⚠ sous 2,5':'')]);
   if(iagD(a.nouvelle_date))R.push(['Date',frs(x.d)+' → '+frs(iagD(a.nouvelle_date))]);if(a.nouveau_moment)R.push(['Moment',x.p+' → '+a.nouveau_moment])}return R},
 run:a=>{const x=iagPrFind(a),i=iagRef(a.zone);if(a.supprimer){let sn=null;try{sn=trashSnap()}catch(_){}db.pr=db.pr.filter(z=>z!==x);try{if(sn)trashDiff(sn)}catch(_){}return 'Mesure '+REF[i].n+' du '+frs(x.d)+' supprimée'}
  const v=parseFloat(String(a.valeur).replace(',','.'));if(!isNaN(v))x.v=v;if(iagD(a.nouvelle_date))x.d=iagD(a.nouvelle_date);if(a.nouveau_moment)x.p=a.nouveau_moment==='après-midi'?AP:MA;return 'Mesure '+REF[i].n+' corrigée : '+x.v+' bar'}};
/* ---- méthode + exemples ---- */
iagSys=(function(old){return function(){return old.apply(this,arguments)+`
MÉTHODE (toujours) : 1) comprends ce qui est demandé exactement (type, filtre, personne, période, tri, nombre) ; 2) appelle l’outil avec ces filtres — jamais de mémoire ; 3) relis chaque élément trouvé et retire ceux qui ne correspondent pas ; 4) réponds court, dans la langue de l’utilisateur (darija s’il écrit en darija), liste avec « • », dates au format jj/mm, total d’abord. Si total = 0, dis-le clairement. Si la demande est ambiguë (deux zones possibles, plusieurs équipements), pose UNE question courte.
SUITE DE CONVERSATION : « هادي / هاداك / بدلو / صححو / سدو » = le dernier élément dont on vient de parler : reprends son id / ref.
EXEMPLES :
• « شحال من écart مفتوح فكل zone ؟ » → chercher {type:"ecarts", statut:"ouvert", grouper:"zone"}
• « شنو لي فات الأجل ديالو ؟ » → chercher {type:"ecarts", statut:"en_retard", tri:"retard"} puis {type:"ameliorations", statut:"en_retard"}
• « شنو خاصني نسالي هاد السيمانة ؟ » → chercher {type:"ecarts", statut:"ouvert", echeance_avant:<dimanche>, tri:"echeance"}
• « آخر 3 incidents » → chercher {type:"incidents", tri:"recent", limite:3}
• « الـ P1 لي باقين » → chercher {type:"ecarts", statut:"ouvert", tri:"priorite"} et ne garde que priorite 1
• « غلطت فالضغط ديال Magasin B، راه 3,1 ماشي 1,3 » → modifier_pression {zone:"Magasin B", valeur:3.1}
• « مسح آخر قياس ديال Zone extérieure » → modifier_pression {zone:"Zone extérieure", supprimer:true}
• « آخر extincteur زدت، بدل الرقم ل 58 » → chercher {type:"equipements", limite:1} puis modifier_equipement {ref:<EQ-…>, numero:"58"}`}})(iagSys);
