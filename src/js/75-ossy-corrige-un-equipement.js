/* ===== v238 : Ossy corrige un équipement ===== */
/* « عطيني آخر extincteur دخلت … بغيت نبدلو » : Ossy prenait la date de FABRICATION pour la date d'ajout
   et n'avait aucun outil pour modifier un équipement.
   - chaque équipement a une référence EQ-xxxx, un rang d'ajout (1 = le dernier ajouté) et sa date d'ajout ;
   - nouvel outil modifier_equipement (carte + Confirmer), « 👁 Voir » ouvre la fiche (modifier / supprimer). */
function iagEqRef(x){if(!x.u)x.u=uid();return 'EQ-'+x.u.toUpperCase()}
function iagEq(r){r=String(r||'').trim();if(!r)return null;if(/^(dernier|last|akhir|آخر|اخر)/i.test(r))return db.mat[0]||null;
 const k=r.toUpperCase().replace(/^EQ-/,'');return db.mat.find(x=>x.u&&x.u.toUpperCase()===k)||null}
IAG_SRC.equipements=()=>db.mat.map((x,i)=>{const o={ref:iagEqRef(x),rang_ajout:i+1,categorie:x.c||'Extincteur',type:x.t,numero:x.n,fabrication:x.d,z:x.z,e:x.e,etat:x.hs,
 derniere_inspection:x.li,verif_annuelle:x.vp,maintenance_5ans:x.ma,revision_10ans:x.rev,notes:x.o};if(x.ad)o.ajoute_le=x.ad;return o});
(function(){const t=IAG_TOOLS.find(x=>x[0]==='chercher');if(t)t[1]+=' Équipements : triés du DERNIER AJOUTÉ (rang_ajout 1) au plus ancien ; « fabrication » = date de l’appareil, pas la date d’ajout.'})();
const IAG_EQF={categorie:'c',type:'t',numero:'n',fabrication:'d',zone:'z',emplacement:'e',etat:'hs',derniere_inspection:'li',verif_annuelle:'vp',maintenance_5ans:'ma',revision_10ans:'rev',notes:'o'};
const IAG_EQL={categorie:'Catégorie',type:'Type',numero:'Numéro',fabrication:'Fabrication',zone:'Zone',emplacement:'Emplacement',etat:'État',derniere_inspection:'Dernière inspection',verif_annuelle:'Vérif. annuelle',maintenance_5ans:'Maintenance 5 ans',revision_10ans:'Révision 10 ans',notes:'Notes'};
IAG_TOOLS.push(['modifier_equipement','PROPOSE de corriger un équipement (extincteur, RIA, PIA) déjà dans la liste (بدل، صحح، غلطت، modifier). Trouve-le d’abord avec chercher type equipements (ref EQ-…), ou ref:"dernier" pour le dernier ajouté. Ne mets que les champs à changer. L’utilisateur confirme.',
 Object.assign({ref:S_('Référence EQ-… ou « dernier »')},...Object.keys(IAG_EQF).map(k=>({[k]:S_(IAG_EQL[k]+(k==='categorie'?'':' (nouvelle valeur)'),k==='categorie'?['Extincteur','RIA','PIA']:null)}))),['ref']]);
function iagEqCh(a){const x=iagEq(a.ref);if(!x)return [];return Object.keys(IAG_EQF).filter(k=>a[k]!=null&&String(a[k]).trim()!==''&&String(a[k]).trim()!==String(x[IAG_EQF[k]]||'')).map(k=>[k,String(x[IAG_EQF[k]]||'—'),String(a[k]).trim()])}
IAG_ACT.modifier_equipement={l:'Enregistrer',t:'Corriger l’équipement',ic:'🧯',
 chk:a=>!iagEq(a.ref)?'équipement '+a.ref+' introuvable (cherche d’abord avec chercher type equipements)':!iagEqCh(a).length?'aucun changement indiqué':'',
 show:a=>{const x=iagEq(a.ref)||{};return [['Équipement',[x.c||'Extincteur',x.t,x.n&&'n° '+x.n].filter(Boolean).join(' · ')],['Où',[x.z,x.e].filter(Boolean).join(' — ')],...iagEqCh(a).map(([k,o,n])=>[IAG_EQL[k],o+' → '+n])]},
 run:a=>{const x=iagEq(a.ref),ch=iagEqCh(a);ch.forEach(([k,,n])=>{x[IAG_EQF[k]]=n});return iagEqRef(x)+' modifié ('+ch.map(c=>IAG_EQL[c[0]]).join(', ')+')'}};
/* « 👁 Voir » sur la carte : ouvre la fiche de l'équipement */
iagOpen=(function(old){return function(id){const s=String(id||'');if(/^EQ-/i.test(s)){const x=iagEq(s);if(!x)return info(s+' introuvable.');iaFrom='ia';goto_('mat');setTimeout(()=>matForm(x),150);return}return old(id)}})(iagOpen);
/* date d'ajout des nouveaux équipements */
matForm=(function(old){return function(x){old(x);try{if(x)return;const d=$('#dlg'),ok=d&&d.querySelector('.row .btn.pri');if(!ok)return;const f=ok.onclick;
 ok.onclick=function(){const m0=db.mat[0];f.apply(this,arguments);if(db.mat[0]&&db.mat[0]!==m0&&!db.mat[0].ad)db.mat[0].ad=today()}}catch(_){}}})(matForm);
iagSys=(function(old){return function(){return old.apply(this,arguments)+' Équipements : « آخر واحد دخلت / le dernier ajouté » = rang_ajout 1 (jamais la date de fabrication). Pour corriger un équipement (بدل، صحح، درت غلط) : chercher type equipements puis modifier_equipement avec sa ref EQ-…'}})(iagSys);
