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
 const t=today(),upd=t.slice(8,10)+'/'+t.slice(5,7)+'/'+t.slice(0,4),cm=t.slice(0,7);
 const since=ym=>{const m=PF_MOIS[+ym.slice(5,7)-1],y=ym.slice(0,4);return {fr:'Depuis '+m[0]+' '+y,ar:'منذ '+m[1]+' '+y,en:'Since '+m[2]+' '+y}};
 const N=[
  {v:String(dn),fr:'Écarts SST traités et clôturés',ar:'ملاحظات SST تمت معالجتها وإغلاقها',en:'Safety findings handled and closed'},
  {v:tx+' %',fr:'Taux de clôture des écarts',ar:'نسبة إغلاق الملاحظات',en:'Findings closure rate'},
  {v:String(eq),fr:'Équipements de lutte incendie suivis',ar:'معدات مكافحة الحريق تحت التتبع',en:'Firefighting items tracked'}];
 /* checklists : 8 par mois. Avant le 1er mois enregistré dans l'app (poste occupé depuis le 08/08/2025, mois complets à partir de septembre 2025)
    on compte 8 par mois ; ensuite seulement celles réellement terminées dans l'app (jamais les deux pour un même mois). */
 try{const K=new Set([...Object.keys(db.cd||{}),...Object.keys(db.ck||{})].filter(k=>/^\d{4}-\d{2}\|\d+$/.test(k)));
  const ok=k=>{const i=+k.split('|')[1];if((db.ck||{})[k])return true;try{const Q=reqOf(i,k),cd=(db.cd||{})[k]||{};return Q.length>0&&Q.every(u=>cd[u])}catch(_){return false}};
  const ms=[...K].map(k=>k.slice(0,7)).sort(),m0=ms[0]||cm;let est=0;
  for(let y=2025,m=9;(y+'-'+String(m).padStart(2,'0'))<m0&&(y+'-'+String(m).padStart(2,'0'))<cm;m===12?(m=1,y++):m++)est+=CKN.length;
  const real=[...K].filter(ok).length,tot=est+real;
  if(tot>0)N.push({v:String(tot),fr:'Checklists incendie mensuelles réalisées',ar:'checklists شهرية ديال الحريق تدارت',en:'Monthly fire safety checklists completed',per:since('2025-09')})}catch(_){}
 /* personnes formées / sensibilisées : uniquement ce qui est enregistré dans l'app, avec sa date de début */
 try{const F=(db.fm||[]).filter(x=>x&&x.date);if(F.length){const u=new Set();let an=0;F.forEach(x=>{const P=(x.part||[]).filter(q=>q&&(q.m||q.n));if(P.length)P.forEach(q=>u.add(q.m||q.n));else an+=+x.np||0});
  const pp=u.size+an,f0=F.map(x=>x.date.slice(0,7)).sort()[0];if(pp>0)N.push({v:String(pp),fr:'Personnes formées ou sensibilisées',ar:'أشخاص تكونو ولا تحسسو',en:'People trained or briefed',per:since(f0)})}}catch(_){}
 /* délai moyen de clôture : seulement si au moins 5 écarts ont une date de création et de clôture fiables */
 try{const D=E.filter(e=>e.st==='done'&&/^\d{4}-\d{2}-\d{2}/.test(e.date||'')&&/^\d{4}-\d{2}-\d{2}/.test(e.dd||'')).map(e=>(PD(e.dd.slice(0,10))-PD(e.date.slice(0,10)))/864e5).filter(d=>d>=0&&d<730);
  if(D.length>=5)N.push({v:String(Math.round(D.reduce((a,b)=>a+b,0)/D.length)),fr:'Jours en moyenne pour clôturer un écart',ar:'يوم فالمعدل باش تتسد ملاحظة',en:'Average days to close a finding'})}catch(_){}
 return {upd,per,auto:1,nums:N}}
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
