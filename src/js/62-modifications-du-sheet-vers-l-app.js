/* ===== v225 : Modifications du Sheet vers l'app ===== */
/* Avant : l'app envoyait ses données au Google Sheet (script Apps Script), et le Sheet était effacé à chaque envoi.
   Maintenant chaque ligne envoyée porte une référence cachée (colonne « _oss », masquée) et l'app garde une copie
   de ce que le Sheet contenait au dernier envoi (« base »). Chaque minute, l'app relit le Sheet : toute cellule
   différente de la base a été modifiée dans le Sheet → la valeur est reportée dans la donnée de l'app (le Sheet gagne).
   v258 : toutes les feuilles. Permis, Contrôles équip., Conformité DGPC (lignes calculées) : les colonnes saisies reviennent
   (GS_SH) ; les colonnes calculées (comptes, « Oui » photo, identifiants) restent celles de l'app. Lignes ajoutées → GS_NEW. */
const GS_RO=new Set();
let gsNewRef=0,gsBusy=0,gsLast=0;
const gsKey=it=>it&&(it._ref||it.id||it.u||it._r);
function gsRefs(s){if(GS_RO.has(s.name)||!s._it)return null;return s._it.map(it=>{if(!it||typeof it!=='object')return '';let k=gsKey(it);if(!k){it._r=uid();k=it._r;gsNewRef=1}return String(k)})}
const GSB_K='oss-gsb';
function gsBase(){try{return JSON.parse(localStorage.getItem(GSB_K)||'null')}catch(_){return null}}
function gsBaseSet(d){try{localStorage.setItem(GSB_K,JSON.stringify(d))}catch(_){}}
const gsN=v=>v==null?'':String(v).trim();
/* cellules différentes entre la base et le Sheet actuel, repérées par (feuille, référence, en-tête n° o) */
function gsDiff(base,cur){const E=[];Object.keys(cur||{}).forEach(n=>{const C=cur[n],B=(base||{})[n];if(!B||!C||!C.h||!B.h)return;const ci=C.h.indexOf('_oss'),bi=B.h.indexOf('_oss');if(ci<0||bi<0)return;
const bm={};B.rows.forEach(r=>{const k=gsN(r[bi]);if(k)bm[k]=r});
C.rows.forEach(r=>{const k=gsN(r[ci]);if(!k||!bm[k])return;const br=bm[k],seen={};C.h.forEach((h,j)=>{if(j===ci||!h)return;const o=seen[h]=(seen[h]||0)+1;let bj=-1,c2=0;for(let q=0;q<B.h.length;q++)if(B.h[q]===h&&++c2===o){bj=q;break}
if(bj>=0&&gsN(r[j])!==gsN(br[bj]))E.push({s:n,r:k,h,o,v:r[j]})})})});return E}
const gsYes=s=>/^(oui|o|x|1|vrai|true|yes|hs)$/i.test(s);
const gsDate=s=>{const m=/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(s);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):s};
const gsDoneRx=/cl[oô]tur|r[ée]alis|ferm|termin|done|fait/i,gsOpenRx=/ouvert|open|en cours|rouvr/i;
/* colonnes calculées qu'on sait remettre dans la donnée */
const GS_SET={
'Statut':(it,v,sh)=>{const s=gsN(v);if(sh==='Simulations'){if(/planifi/i.test(s))it.st='plan';else if(gsDoneRx.test(s))it.st='';else return 0;return 1}
 if(gsDoneRx.test(s)){if(it.st==='done')return 0;it.st='done';if(!it.dd)it.dd=today();return 1}
 if(gsOpenRx.test(s)){if(it.st!=='done')return 0;it.st='open';it.dd='';return 1}return 0},
'Hors service':(it,v)=>{it.hs=gsYes(gsN(v));return 1},
'Matériel / autre':(it,v)=>{const s=gsN(v);if(it.m)it.m=s;else it.mo=s;return 1}};
/* Colonnes propres à une feuille (only:1 = lignes calculées : seules ces colonnes reviennent dans l'app) */
const gsSplit=v=>gsN(v).split(/\s*·\s*/).filter(Boolean);
const gsPut=(o,k,v)=>{o[k]=Array.isArray(o[k])?gsSplit(v):gsN(v);return 1};
const gsSt=(o,v)=>{const s=gsN(v);if(gsDoneRx.test(s)){if(o.st==='done')return 0;o.st='done';return 1}if(gsOpenRx.test(s)){if(o.st!=='done')return 0;o.st='open';return 1}return 0};
const GS_SH={
'Contrôles équip.':{only:1,cols:{
 'Résultat':(it,v)=>{const s=gsN(v),r=it.r;if(/non/i.test(s)){if(r.s==='NC')return 0;r.s='NC';return 1}if(/conforme|^ok$|^c$/i.test(s)){if(r.s==='C'||r.s==='OK')return 0;const was=r.s==='NC';r.s='C';r.nc=[];if(was)try{ncFix(it._k,it._u)}catch(_){}return 1}return 0},
 'Date du contrôle':(it,v)=>{it.r.d=gsDate(gsN(v));return 1},
 'Poids relevé (kg)':(it,v)=>{it.r.w=gsN(v);return 1},
 'Pression (bar)':(it,v)=>{it.r.v=gsN(v);return 1},
 'Anomalies constatées':(it,v)=>{it.r.dd=gsN(v);return 1},
 'Remarque':(it,v)=>{it.r.o=gsN(v);return 1}}},
'Permis':{only:1,cols:{
 'N° permis':(o,v)=>gsPut(o.p,'num',v),'Date':(o,v)=>{o.p.d=gsDate(gsN(v));return 1},'Début':(o,v)=>gsPut(o.p,'h1',v),'Fin':(o,v)=>gsPut(o.p,'h2',v),
 'Service exécutant':(o,v)=>gsPut(o.p,'svc2',v),'Chargé d’opération':(o,v)=>gsPut(o.p,'chg',v),'Représentant':(o,v)=>gsPut(o.p,'rep',v),
 'Équipe':(o,v)=>{o.p.eq=gsSplit(v);return 1},
 'Risques':(o,v)=>gsPut(o.p.g=o.p.g||{},'ri',v),'Moyens de prévention':(o,v)=>gsPut(o.p.g=o.p.g||{},'mp',v),'EPI':(o,v)=>gsPut(o.p.g=o.p.g||{},'ep',v),
 'Autres moyens':(o,v)=>gsPut(o.p.go=o.p.go||{},'mp',v),'Statut':(o,v)=>gsSt(o.p,v)}},
'Conformité DGPC':{only:1,cols:{
 'Date':(o,v)=>{o._o.date=gsDate(gsN(v));return 1},'Site / zone':(o,v)=>{o._o.site=gsN(v);return 1},'Remarque':(o,v)=>{o._o.n=gsN(v);return 1},
 'Résultat':(o,v)=>{const s=gsN(v),c=/non/i.test(s)?'NC':/sans|objet|^n\/?a$|^so$/i.test(s)?'NA':/conforme|^ok$|^c$/i.test(s)?'C':'';if(!c||o._o.res[o._k]===c)return 0;o._o.res[o._k]=c;return 1}}},
'Pression RIA':{cols:{'Pression (bar)':(it,v)=>{const n=parseFloat(gsN(v).replace(',','.'));it.v=isFinite(n)?n:gsN(v);return 1},'Zone':(it,v)=>{const i=REF.findIndex(r=>r.n===gsN(v));if(i<0)return 0;it.s=i;return 1}}},
'Détection équip.':{cols:{'Type':(it,v)=>{const t=DET_T.find(t=>t[1]===gsN(v));if(!t)return 0;it.k=t[0];return 1}}},
'Détection événements':{cols:{'Type':(it,v)=>{const t=DET_EV.find(t=>t[2]===gsN(v));if(!t)return 0;it.ty=t[0];return 1}}},
'Incidents':{cols:{'5 Pourquoi':(it,v)=>gsPut(it,'cs',v)}},
'Formations':{cols:{'Participants':(it,v)=>{if((it.part||[]).length)return 0;it.np=gsN(v);return 1},
 'Liste des participants':(it,v)=>{const old=it.part||[],lab=p=>[p.m,p.n].filter(Boolean).join(' ');it.part=gsSplit(v).map(t=>old.find(p=>lab(p)===t)||(()=>{try{return pParse(t)[0]}catch(_){}})()||{n:t});return 1}}}};
function gsSetK(it,k,v){if(k==='id'||k==='u'||k==='_r')return 0;const cur=it[k];let s=gsN(v);
if(typeof cur==='string'&&(cur.startsWith('data:')||cur.startsWith('sbimg:')))return 0;
if(Array.isArray(cur)){if(cur.some(x=>typeof x!=='string'))return 0;it[k]=s?s.split(/\s*·\s*/).filter(Boolean):[];return 1}
if(cur&&typeof cur==='object')return 0;
if(typeof cur==='boolean'){it[k]=gsYes(s);return 1}
if(typeof cur==='number'){if(s===''){it[k]='';return 1}const n=parseFloat(s.replace(',','.'));it[k]=isFinite(n)?n:s;return 1}
if(xlIsD(cur)||/^(date|d|ech|dd|lt|vp|ma|rev|li)$/.test(k))s=gsDate(s);
it[k]=s;return 1}
function gsSetCol(sh,it,h,o,v){const X=GS_SH[sh.name];if(X&&X.cols[h])return X.cols[h](it,v);if(X&&X.only)return 0;
let c2=0,spec=null;for(const c of sh._cs){if(c[1]===h&&++c2===o){spec=c;break}}if(!spec)return 0;
if(GS_SET[h])return GS_SET[h](it,v,sh.name);if(typeof spec[0]==='string')return gsSetK(it,spec[0],v);return 0}
function gsApply(E,S){if(!E.length)return 0;S=S||xlSheets();let n=0;
E.forEach(e=>{if(GS_RO.has(e.s))return;const sh=S.find(x=>x.name===e.s);if(!sh||!sh._it)return;const it=sh._it.find(x=>x&&typeof x==='object'&&String(gsKey(x))===e.r);if(!it)return;
let ok=0;try{ok=gsSetCol(sh,it,e.h,e.o,e.v)}catch(_){}if(ok)n++});return n}
/* Lignes ajoutées dans le Sheet (sans référence) → nouvel élément dans l'app.
   Une ligne n'est créée que si elle n'a pas changé depuis la lecture précédente (≈ 1 min) : pas de ligne à moitié tapée. */
const gsSeq=(k,p)=>{db.s=db.s||{};db.s[k]=(db.s[k]||0)+1;return p+'-'+String(db.s[k]).padStart(3,'0')};
const GS_NEW={
'Écarts':{a:()=>db.ec,id:x=>{x.id=gsSeq('ec','ECA')},d:{st:'open',src:'Google Sheet'}},
'Améliorations':{a:()=>db.am,id:x=>{x.id=gsSeq('am','AME')},d:{st:'open',src:'Google Sheet'}},
'Incidents':{a:()=>incAll(),id:x=>{x.id=gsSeq('inc','INC')},d:{st:'open'}},
'Travaux':{a:()=>twAll(),id:x=>{x.id=uid()},d:{st:'open',pm:[],ph:[]}},
'Formations':{a:()=>fmAll(),id:x=>{x.id=gsSeq('fm','FOR')},d:{part:[]}},
'Simulations':{a:()=>simAll(),id:x=>{x.id=gsSeq('sim','SIM')},d:{}},
'Aspects env.':{a:()=>aspAll(),id:x=>{x.id=gsSeq('asp','ASP')},d:{}},
'Matériel':{a:()=>db.mat,id:x=>{x.u=uid()},d:{}},
'Inspections':{a:()=>insAll(),id:x=>{x.id=gsSeq('ins','INS')},d:{}},
'Pression RIA':{a:()=>(db.pr=db.pr||[]),id:x=>{x._r=uid()},d:{},end:1},
'Détection équip.':{a:()=>detDB().eq,id:x=>{x.u=uid()},d:{},end:1},
'Détection visites':{a:()=>detDB().vis,id:x=>{x.id=uid()},d:{}},
'Détection événements':{a:()=>detDB().ev,id:x=>{x.id=uid()},d:{}}};
const GSP_K='oss-gsp';
function gsNewRows(data,S){let seen={};try{seen=JSON.parse(localStorage.getItem(GSP_K)||'{}')}catch(_){}const now={};let n=0;
Object.keys(data||{}).forEach(name=>{const N=GS_NEW[name],C=data[name];if(!N||!C||!C.h)return;const ci=C.h.indexOf('_oss');const sh=S.find(x=>x.name===name);if(!sh)return;
C.rows.forEach(r=>{if(gsN(r[ci]))return;if(!r.some((v,j)=>j!==ci&&gsN(v)))return;const fp=name+'\u0001'+JSON.stringify(r);
 if(seen[fp]==='done'){now[fp]='done';return}if(!seen[fp]){now[fp]=1;return}
 const x=Object.assign(JSON.parse(JSON.stringify(N.d)),{});const cnt={};C.h.forEach((h,j)=>{if(j===ci||!h)return;const o=cnt[h]=(cnt[h]||0)+1;const v=r[j];if(!gsN(v))return;try{gsSetCol(sh,x,h,o,v)}catch(_){}});
 if((name==='Écarts'||name==='Améliorations'||name==='Incidents')&&!x.date)x.date=today();
 if(name==='Pression RIA'&&!x.d)x.d=today();
 N.id(x);const A=N.a();if(N.end)A.push(x);else A.unshift(x);now[fp]='done';n++})});
try{localStorage.setItem(GSP_K,JSON.stringify(now))}catch(_){}return n}
/* relit le Sheet et reporte ses modifications dans l'app */
async function gsPull(silent,inSync){const c=gsCfg();if(!c.url||!c.tok||gsBusy)return 0;if(c.ws&&c.ws!==WSID){if(!silent)info('Le Sheet est lié à un autre espace de travail. Faites d’abord « Enregistrer et synchroniser » ici.');return 0}
gsBusy=1;gsLast=Date.now();let n=0;
try{const r=await fetch(c.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:c.tok,action:'read'}),redirect:'follow'});const j=await r.json(),c2=gsCfg();
if(j.err==='token'){if(!silent)info('Code incorrect : vérifiez le code secret.');return 0}
if(!j.ok||!j.data){c2.v2=false;gsSave(c2);if(!silent)info('Votre script Google est l’ancienne version : il ne sait pas renvoyer les modifications.\n\nCollez le nouveau script (📋 Copier le script), puis Déployer → Gérer les déploiements → ✏️ → Nouvelle version.');return 0}
c2.v2=true;c2.pull=new Date().toISOString();gsSave(c2);
const base=gsBase();if(!base){gsBaseSet(j.data);if(!silent)info('Lien OK ✅ Les prochaines modifications faites dans le Sheet apparaîtront ici.');return 0}
{const S=xlSheets();n=gsApply(gsDiff(base,j.data),S);n+=gsNewRows(j.data,S)}gsBaseSet(j.data);
if(n){await save();try{render()}catch(_){}toast('📊 '+n+' modification'+(n>1?'s':'')+' du Google Sheet reportée'+(n>1?'s':'')+' ✔')}else if(!silent)info('Aucune nouvelle modification dans le Sheet.')}
catch(e){if(!silent)info('Lecture du Sheet impossible (connexion ?).');return 0}finally{gsBusy=0}
if(n&&!inSync)gsSync(true,1);/* renvoie les colonnes recalculées (statut, date de clôture…) */
return n}
const gsLive=()=>{const c=gsCfg();return !!(c.url&&c.tok&&c.v2===true)};
setInterval(()=>{if(document.visibilityState==='visible'&&gsLive()&&Date.now()-gsLast>55000)gsPull(true)},60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&gsLive()&&Date.now()-gsLast>20000)gsPull(true)});
setTimeout(()=>{try{if(gsLive())gsPull(true);gsAuto()}catch(_){}},5000);
