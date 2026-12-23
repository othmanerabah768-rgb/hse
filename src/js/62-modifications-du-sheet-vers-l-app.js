/* ===== v225 : Modifications du Sheet vers l'app ===== */
/* Avant : l'app envoyait ses données au Google Sheet (script Apps Script), et le Sheet était effacé à chaque envoi.
   Maintenant chaque ligne envoyée porte une référence cachée (colonne « _oss », masquée) et l'app garde une copie
   de ce que le Sheet contenait au dernier envoi (« base »). Chaque minute, l'app relit le Sheet : toute cellule
   différente de la base a été modifiée dans le Sheet → la valeur est reportée dans la donnée de l'app (le Sheet gagne).
   Feuilles calculées (Permis, Contrôles équip., Conformité DGPC, Tableau de bord) : lecture seule. */
const GS_RO=new Set(['Permis','Contrôles équip.','Conformité DGPC']);
let gsNewRef=0,gsBusy=0,gsLast=0;
const gsKey=it=>it&&(it.id||it.u||it._r);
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
function gsSetK(it,k,v){if(k==='id'||k==='u'||k==='_r')return 0;const cur=it[k];let s=gsN(v);
if(typeof cur==='string'&&(cur.startsWith('data:')||cur.startsWith('sbimg:')))return 0;
if(Array.isArray(cur)){if(cur.some(x=>typeof x!=='string'))return 0;it[k]=s?s.split(/\s*·\s*/).filter(Boolean):[];return 1}
if(cur&&typeof cur==='object')return 0;
if(typeof cur==='boolean'){it[k]=gsYes(s);return 1}
if(typeof cur==='number'){if(s===''){it[k]='';return 1}const n=parseFloat(s.replace(',','.'));it[k]=isFinite(n)?n:s;return 1}
if(xlIsD(cur)||/^(date|d|ech|dd|lt|vp|ma|rev|li)$/.test(k))s=gsDate(s);
it[k]=s;return 1}
function gsApply(E){if(!E.length)return 0;const S=xlSheets();let n=0;
E.forEach(e=>{if(GS_RO.has(e.s))return;const sh=S.find(x=>x.name===e.s);if(!sh||!sh._it)return;const it=sh._it.find(x=>x&&typeof x==='object'&&String(gsKey(x))===e.r);if(!it)return;
let c2=0,spec=null;for(const c of sh._cs){if(c[1]===e.h&&++c2===e.o){spec=c;break}}if(!spec)return;
let ok=0;try{if(GS_SET[e.h])ok=GS_SET[e.h](it,e.v,sh.name);else if(typeof spec[0]==='string')ok=gsSetK(it,spec[0],e.v)}catch(_){}if(ok)n++});return n}
/* relit le Sheet et reporte ses modifications dans l'app */
async function gsPull(silent,inSync){const c=gsCfg();if(!c.url||!c.tok||gsBusy)return 0;if(c.ws&&c.ws!==WSID){if(!silent)info('Le Sheet est lié à un autre espace de travail. Faites d’abord « Enregistrer et synchroniser » ici.');return 0}
gsBusy=1;gsLast=Date.now();let n=0;
try{const r=await fetch(c.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:c.tok,action:'read'}),redirect:'follow'});const j=await r.json(),c2=gsCfg();
if(j.err==='token'){if(!silent)info('Code incorrect : vérifiez le code secret.');return 0}
if(!j.ok||!j.data){c2.v2=false;gsSave(c2);if(!silent)info('Votre script Google est l’ancienne version : il ne sait pas renvoyer les modifications.\n\nCollez le nouveau script (📋 Copier le script), puis Déployer → Gérer les déploiements → ✏️ → Nouvelle version.');return 0}
c2.v2=true;c2.pull=new Date().toISOString();gsSave(c2);
const base=gsBase();if(!base){gsBaseSet(j.data);if(!silent)info('Lien OK ✅ Les prochaines modifications faites dans le Sheet apparaîtront ici.');return 0}
n=gsApply(gsDiff(base,j.data));gsBaseSet(j.data);
if(n){await save();try{render()}catch(_){}toast('📊 '+n+' modification'+(n>1?'s':'')+' du Google Sheet reportée'+(n>1?'s':'')+' ✔')}else if(!silent)info('Aucune nouvelle modification dans le Sheet.')}
catch(e){if(!silent)info('Lecture du Sheet impossible (connexion ?).');return 0}finally{gsBusy=0}
if(n&&!inSync)gsSync(true,1);/* renvoie les colonnes recalculées (statut, date de clôture…) */
return n}
const gsLive=()=>{const c=gsCfg();return !!(c.url&&c.tok&&c.v2===true)};
setInterval(()=>{if(document.visibilityState==='visible'&&gsLive()&&Date.now()-gsLast>55000)gsPull(true)},60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&gsLive()&&Date.now()-gsLast>20000)gsPull(true)});
setTimeout(()=>{try{if(gsLive())gsPull(true);gsAuto()}catch(_){}},5000);
