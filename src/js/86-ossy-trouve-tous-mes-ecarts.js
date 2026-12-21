/* ===== v243 : Ossy trouve tous mes écarts ===== */
/* « جبد غي 3 وهوما كاين اكتر » : le filtre responsable comparait les noms au caractère près
   (« Othman » ≠ « Othmane », « O. Rabah », « Rabah »…), et les écarts sans responsable étaient ignorés sans le dire.
   - comparaison tolérante (Othman/Othmane, majuscules, accents, initiale, nom seul, ordre inversé) ;
   - le résultat dit combien d'éléments n'ont PAS de responsable, pour qu'Ossy propose de les ajouter. */
function iagLev(a,b){if(Math.abs(a.length-b.length)>1)return 9;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
const iagTokEq=(a,b)=>a===b||Math.min(a.length,b.length)>=4&&(a.startsWith(b)||b.startsWith(a))||Math.min(a.length,b.length)>=5&&iagLev(a,b)<=1;
const iagToks=s=>nrm(s).replace(/[().:\-]/g,' ').split(/[^a-z0-9\u0600-\u06ff]+/).filter(w=>w&&!/^(mr|m|mme|mlle|sr|si|hse|animateur|animatrice|sst)$/.test(w));
iagRespMatch=function(resp,who){const r=String(resp||'');if(!nrm(r).trim())return false;const T=iagToks(who).filter(w=>w.length>=3);if(!T.length)return false;
 return r.split(/\s*[·,;/&+|]\s*|\s+et\s+|\s+و\s+|\n/).some(p=>{const W=iagToks(p);if(!W.length)return false;
  const hit=t=>W.some(w=>iagTokEq(w,t)||(w.length===1&&t[0]===w));const full=T.filter(t=>t.length>=3).every(hit);if(full)return true;
  if(W.length<=2){const strong=W.filter(w=>w.length>=3);return strong.length>=1&&strong.every(w=>T.some(t=>iagTokEq(w,t)))}return false})};
iagFind=(function(old){return function(a){const r=old(a);try{if(a&&a.responsable&&!a._all&&r&&!r.erreur&&!Array.isArray(r)){
 const b=Object.assign({},a,{_all:true});delete b.responsable;delete b.grouper;delete b.echeance_avant;const all=old(b);
 if(Array.isArray(all)){const n=all.filter(x=>!String(x.resp||x.responsable||'').trim()).length;if(n){r.sans_responsable=n;r.note_sans_responsable=n+' élément(s) de ce filtre n’ont aucun responsable : dis-le et propose de les afficher (ils sont peut-être à l’utilisateur).'}}}}catch(_){}return r}})(iagFind);
iagSys=(function(old){return function(){return old.apply(this,arguments)+' RESPONSABLE : pour « mes … », mets toujours responsable:"moi" (jamais un prénom recopié du message) et une limite assez grande pour tout afficher (ex. 40) ; donne le total exact renvoyé par l’outil ; si sans_responsable > 0, signale-le.'}})(iagSys);
