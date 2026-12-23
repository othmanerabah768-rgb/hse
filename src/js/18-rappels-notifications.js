/* ===== rappels (notifications) ===== */
const RMD={on:false,time:'08:00',tour:true,pr:true,ck:true,ret:true,tk:true};
const rmGet=()=>{try{return Object.assign({},RMD,JSON.parse(LS.g('oss-rm')||'{}'))}catch(e){return Object.assign({},RMD)}};
const rmSet=o=>LS.s('oss-rm',JSON.stringify(o));
function remList(all){
const c=all?{...RMD,tour:1,pr:1,ck:1,ret:1,tk:1}:rmGet(),t=today(),now=new Date(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),L=[];
if(!db)return L;
if(all||hm>=c.time){
if(c.tour&&okDay(t,MA)&&!(db.tr||{})[t])L.push(['tour','Tournée SST','La tournée SST d’aujourd’hui n’est pas encore faite.']);
if(c.pr){const z=REF.filter((_,i)=>nextPr(i).d<=t).map(r=>r.n);if(z.length)L.push(['pr','Pression RIA','À mesurer : '+z.join(', ')])}
if(c.ck&&rjDX()>=25){const n=CKN.filter((_,i)=>!(db.ck||{})[t.slice(0,7)+'|'+i]).length;if(n)L.push(['ck','Checklists du mois',n+' checklist(s) à terminer avant la fin du mois.'])}
if(c.ret){const n=[...db.ec,...db.am].filter(late).length;if(n)L.push(['ret','Actions en retard',n+' action(s) en retard dans le plan d’action.']);const n2=[...db.ec,...db.am].filter(x=>x.st!=='done'&&x.ech&&x.ech>=t&&x.ech<=addD(t,2)).length;if(n2)L.push(['soon','Échéance proche',n2+' action(s) à échéance dans 2 jours.'])}
}
if(c.tk)(db.tk||[]).filter(x=>!x.f&&x.d<=t&&(all||!x.h||x.h<=hm)).forEach(x=>L.push(['tk'+(x.id||x.t)+x.d,'Tâche',x.t+(x.h?' · '+x.h:'')]));
return L}
async function notify(title,body,tag){
try{const r=await navigator.serviceWorker.ready;await r.showNotification(title,{body,tag,icon:'eagle-192.png',badge:'eagle-192.png',lang:'fr'});return true}catch(e){}
try{new Notification(title,{body,tag,icon:'eagle-192.png'});return true}catch(e){return false}}
function remCheck(){
const c=rmGet();if(!c.on||!window.Notification||Notification.permission!=='granted'||!db)return;try{if(!rjWork(today()))return}catch(_){}
let fired={};try{fired=JSON.parse(LS.g('oss-rf')||'{}')}catch(e){}const t=today();Object.keys(fired).forEach(k=>{if(fired[k]!==t)delete fired[k]});
remList().forEach(([k,ti,bo])=>{if(fired[k]!==t){fired[k]=t;notify(ti,bo,k)}});LS.s('oss-rf',JSON.stringify(fired))}
setInterval(remCheck,60000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')remCheck()});
