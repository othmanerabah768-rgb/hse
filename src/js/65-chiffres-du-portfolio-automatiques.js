/* ===== chiffres du portfolio automatiques ===== */
/* Après chaque synchronisation réussie de l'espace principal, l'app publie 3 chiffres agrégés (aucun nom, aucune zone, aucune photo)
   dans la table Supabase pf_stats, lisible publiquement. Le portfolio les lit tout seul : plus besoin d'envoyer chiffres.json.
   Sans la section 4 de supabase-setup.sql, Supabase refuse simplement et l'app réessaie le lendemain. */
const PF_MOIS=[['janvier','يناير','January'],['février','فبراير','February'],['mars','مارس','March'],['avril','أبريل','April'],['mai','ماي','May'],['juin','يونيو','June'],['juillet','يوليوز','July'],['août','غشت','August'],['septembre','شتنبر','September'],['octobre','أكتوبر','October'],['novembre','نونبر','November'],['décembre','دجنبر','December']];
function pfStats(){
 const E=(db.ec||[]).filter(e=>e&&e.id),dn=E.filter(e=>e.st==='done').length,tx=E.length?Math.round(dn/E.length*100):0;
 const eq=(db.mat||[]).length+(typeof c8n==='function'?c8n():0);
 const ds=E.map(e=>String(e.date||'').slice(0,7)).filter(d=>/^\d{4}-\d{2}$/.test(d)).sort(),d0=ds[0];
 const per=d0?(()=>{const y=d0.slice(0,4),m=PF_MOIS[+d0.slice(5,7)-1];return {fr:'Depuis '+m[0]+' '+y,ar:'منذ '+m[1]+' '+y,en:'Since '+m[2]+' '+y}})():null;
 const t=today(),upd=t.slice(8,10)+'/'+t.slice(5,7)+'/'+t.slice(0,4);
 return {upd,per,auto:1,nums:[
  {v:String(dn),fr:'Écarts SST traités et clôturés',ar:'ملاحظات SST تمت معالجتها وإغلاقها',en:'Safety findings handled and closed'},
  {v:tx+' %',fr:'Taux de clôture des écarts',ar:'نسبة إغلاق الملاحظات',en:'Findings closure rate'},
  {v:String(eq),fr:'Équipements de lutte incendie suivis',ar:'معدات مكافحة الحريق تحت التتبع',en:'Firefighting items tracked'}]}}
let _pfBusy=false;
async function pfPub(force){
 if(_pfBusy||WSID!=='main'||!sess()||!navigator.onLine)return;
 const S=pfStats(),key=JSON.stringify(S.nums.map(n=>n.v))+(S.per?S.per.fr:''),last=+LS.g('oss-pft')||0,day=864e5;
 if(!force&&LS.g('oss-pfk')===key&&Date.now()-last<day)return;
 if(!force&&LS.g('oss-pfx')&&Date.now()-(+LS.g('oss-pfx'))<day)return;
 _pfBusy=true;
 try{const tk=await sbTok(),H={apikey:SB.key,Authorization:'Bearer '+tk,'Content-Type':'application/json',Prefer:'return=representation'},row={data:S,updated_at:new Date().toISOString()};
  /* d'abord mettre à jour la ligne existante, sinon la créer (le premier qui l'écrit en devient propriétaire) */
  let r=await fetch(SB.url+'/rest/v1/pf_stats?id=eq.main',{method:'PATCH',headers:H,body:JSON.stringify(row)});
  if(!r.ok)throw {code:r.status};
  const up=await r.json().catch(()=>[]);
  if(!up.length){r=await fetch(SB.url+'/rest/v1/pf_stats',{method:'POST',headers:H,body:JSON.stringify(Object.assign({id:'main'},row))});if(!r.ok)throw {code:r.status}}
  LS.s('oss-pfk',key);LS.s('oss-pft',String(Date.now()));LS.d('oss-pfx')}
 catch(e){/* table absente ou refus : on réessaie dans 24 h, sans gêner l'utilisateur */LS.s('oss-pfx',String(Date.now()))}
 finally{_pfBusy=false}}
{const _sn=syncNow;syncNow=async function(){const r=await _sn.apply(this,arguments);if(SY.st==='ok')setTimeout(()=>pfPub(),1500);return r}}
