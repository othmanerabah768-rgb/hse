/* ===== v237 : listes déroulantes Sheet et Excel ===== */
/* « بحال هاد الخانات لي فيهم خيارات… يطلعو ليا حتا ف شيت و لإكسل » : dans l'app, Priorité, Statut, Zone, Cause…
   se choisissent dans une liste ; dans le Google Sheet et l'Excel c'étaient des cases de texte libre.
   Chaque feuille reçoit maintenant sh.dv = [{c:en-tête, o:[choix], s:1 si strict}] :
   - Excel : validation « liste » qui pointe vers une feuille masquée « Listes » (pas de limite de 255 caractères) ;
   - Google Sheet : le script Apps Script pose requireValueInList sur la colonne (menu déroulant).
   Listes fixes (Priorité, Statut, Cause 5M, Hiérarchie…) : strictes. Zone et Responsable : on peut aussi taper
   un nouveau nom. Les valeurs déjà présentes dans la colonne sont toujours ajoutées à la liste (rien n'est refusé).
   v258 : Permis, Contrôles équip., Conformité DGPC, Pression RIA et Détection ont aussi leurs listes. */
const XL_DV_ROWS=300;
function xlDvLists(name){const T=(f,d)=>{try{return f()||d||[]}catch(_){return d||[]}};
 const ea=name==='Écarts'||name==='Améliorations',inc=name==='Incidents';
 const L={};
 if(ea){L['Priorité']=[['1 · Urgente','2 · Importante','3 · Faible'],1];
  L['Typologie NC']=[T(()=>RJ_TN),1];L['Cause (5M)']=[T(()=>CAUSES),1];L['Type d’action']=[['Corrective','Préventive'],1];
  L['Source']=[T(()=>['Tournée SST',...CKN,'Pression RIA','Inspection / audit','Autre']),1]}
 if(ea||inc){L['Hiérarchie']=[T(()=>HC),1];L['Domaine']=[['SST','Environnement'],1]}
 if(ea||inc||name==='Travaux'||name==='Permis')L['Statut']=[['Ouvert','Clôturé'],1];
 if((ea||inc||name==='Travaux')&&mchAll().length)L['Machine']=[mchAll().map(mchLbl),0];
 if(name==='Contrôles équip.')L['Résultat']=[['Conforme','Non conforme'],1];
 if(name==='Conformité DGPC')L['Résultat']=[['Conforme','Non conforme','Sans objet'],1];
 if(name==='Pression RIA'){L['Zone']=[T(()=>REF.map(r=>r.n)),1];L['Moment']=[['matin','après-midi'],0]}
 if(name==='Détection équip.')L['Type']=[T(()=>DET_T.map(t=>t[1])),1];
 if(name==='Détection événements')L['Type']=[T(()=>DET_EV.map(t=>t[2])),1];
 if(inc)L['Type']=[T(()=>INCT.map(t=>t[0])),1];
 if(name==='Simulations'){L['Statut']=[['Réalisée','Planifiée'],1];L['Type']=[T(()=>simTypes()),0]}
 if(name==='Formations')L['Type']=[T(()=>fmTypes()),0];
 if(name==='Aspects env.'){L['Situation']=[T(()=>ASPC),1];L['Gravité']=[T(()=>ASPL),1];L['Fréquence']=[T(()=>ASPL),1]}
 if(name==='Matériel'||name==='Détection équip.')L['Hors service']=[['Oui','Non'],1];
 return L}
function xlDvOf(sh){if((typeof GS_RO!=='undefined'&&GS_RO.has(sh.name))||!sh.cols)return [];
 const L=xlDvLists(sh.name),R=[],T=(f,d)=>{try{return f()||d||[]}catch(_){return d||[]}};
 sh.cols.forEach((c,i)=>{let o=null,s=1;
  if(L[c.h]){o=L[c.h][0];s=L[c.h][1]}
  else if(c.k==='z'&&/^Zone/.test(c.h)){o=T(()=>zl());s=0}
  else if(c.k==='resp'){o=[...(T(()=>db.resp))];s=0}
  if(!o)return;
  /* valeurs déjà dans la colonne : jamais marquées comme invalides */
  const seen=new Set(o.map(String)),all=o.map(String);
  sh.rows.forEach(r=>{const v=r[i];if(typeof v==='string'&&v.trim()&&!seen.has(v)){seen.add(v);all.push(v)}});
  if(all.length)R.push({c:c.h,o:all.slice(0,500),s})});
 return R}
xlSheets=(function(old){return function(){const S=old();S.forEach(s=>{try{s.dv=xlDvOf(s)}catch(_){s.dv=[]}});return S}})(xlSheets);
/* Excel : feuille masquée « Listes » (une colonne par liste) + <dataValidations> dans chaque feuille */
function xlDvBook(S){const cols=[],key={};
 S.forEach(s=>(s.dv||[]).forEach(d=>{const k=JSON.stringify(d.o);if(!(k in key)){key[k]=cols.length;cols.push({h:d.c,o:d.o})}d.lc=key[k]}));
 if(!cols.length)return null;
 const n=Math.max(...cols.map(c=>c.o.length));let x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet '+XL_NS+'><sheetData>';
 x+='<row r="1">'+cols.map((c,j)=>xlCellXml(xlCol(j)+'1',c.h,1)).join('')+'</row>';
 for(let r=0;r<n;r++)x+='<row r="'+(r+2)+'">'+cols.map((c,j)=>r<c.o.length?xlCellXml(xlCol(j)+(r+2),c.o[r],2):'').join('')+'</row>';
 return {name:'Listes',xml:x+'</sheetData></worksheet>',cols}}
function xlDvXml(sh,lists){const D=(sh.dv||[]).filter(d=>d.lc!=null);if(!D.length||!lists)return '';
 const end=Math.max(sh.rows.length+1,XL_DV_ROWS);
 return '<dataValidations count="'+D.length+'">'+D.map(d=>{const i=sh.cols.findIndex(c=>c.h===d.c);if(i<0)return '';const L=xlCol(i),C=xlCol(d.lc);
  return '<dataValidation type="list" allowBlank="1" showDropDown="0" showInputMessage="0" showErrorMessage="'+(d.s?1:0)+'" errorStyle="stop" errorTitle="'+xlEsc(d.c)+'" error="Choisissez une valeur de la liste." sqref="'+L+'2:'+L+end+'"><formula1>Listes!$'+C+'$2:$'+C+'$'+(d.o.length+1)+'</formula1></dataValidation>'}).join('')+'</dataValidations>'}
