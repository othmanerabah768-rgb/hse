/* ===== dashboard v72 : score, Ossy, défis, tendances, réunion ===== */
const mAdd=(m,k)=>{const d=new Date(+m.slice(0,4),+m.slice(5)-1+k,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const MFR=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
function dshScore(){
const t=today(),cm=t.slice(0,7),day=+t.slice(8),ope=db.ec.filter(x=>x.st!=='done'),p1=ope.filter(x=>gr(x)===1).length,acts=[...ope,...db.am.filter(x=>x.st!=='done')],lt=acts.filter(late).length,
ckd=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length,e=Math.min(1,day/25),cvn=db.mat.filter(x=>{const k=st(x).k;return k==='rempl'||k==='reep'}).length,tl=twLateN(),nc=twNoCopy(),
prs=REF.map((_,i)=>{const n=nextPr(i);return !n.L?50:(n.L.v>=2.5&&n.d>t)?100:n.L.v<2.5?0:60});
const C=[
['Écarts',25,Math.max(0,100-p1*30-(ope.length-p1)*5),'ec'],
['Plan d’action',20,Math.max(0,100-lt*20),'pl'],
['Checklists',20,day<3?100:Math.min(100,Math.round(100*(ckd/CKN.length)/e)),'ck'],
['Matériel',15,Math.max(0,100-Math.round(300*cvn/Math.max(1,db.mat.length))),'cv'],
['Pression',10,Math.round(prs.reduce((a,b)=>a+b,0)/Math.max(1,prs.length)),'pr'],
['Travaux',10,Math.max(0,100-tl*35-nc*15),'tw']];
const sc=Math.round(C.reduce((a,c)=>a+c[1]*c[2]/100,0));return {sc,C,p1,lt,ckd,cvn,tl,nc,ope:ope.length}}
function dshHist(sc){const t=today(),h=db.sc=db.sc||{};if(h[t]!==sc){h[t]=sc;const ks=Object.keys(h).sort();while(ks.length>90)delete h[ks.shift()];save()}
const ks=Object.keys(h).sort().filter(k=>k<=addD(t,-6));return ks.length?h[ks[ks.length-1]]:null}
const spk=(v,c)=>{if(v.length<2)return '';const W=64,H=22,mx=Math.max(1,...v),mn=Math.min(0,...v),X=i=>2+i*(W-4)/(v.length-1),Y=x=>H-3-(x-mn)/((mx-mn)||1)*(H-6);
return '<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'"><polyline fill="none" stroke="'+c+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="'+v.map((x,i)=>X(i).toFixed(1)+','+Y(x).toFixed(1)).join(' ')+'"/><circle cx="'+X(v.length-1).toFixed(1)+'" cy="'+Y(v[v.length-1]).toFixed(1)+'" r="2.6" fill="'+c+'"/></svg>'};
const chip=(d,low,unit)=>{const g=d===0?'neu':((d<0)===!!low)?'ok':'bad';return el('span','tch '+g,(d>0?'▲ +':d<0?'▼ −':'＝ ')+(d?Math.abs(d):'')+(unit||''))};
function dshVerdict(sc){return sc>=80?['#17a673','cheer','Excellent']:sc>=60?['#2383e2','happy','Correct']:sc>=40?['#e08a1e','think','À améliorer']:['#e03b3b','worried','Critique']}
function dshHero(m){
const R=dshScore(),sc=R.sc,[vc,md,vl]=dshVerdict(sc),prev=dshHist(sc),P=ossyPrio();
const h=el('div','dhero');h.style.setProperty('--vc',vc);
const r1=el('div','r1'),w=el('div','scw'),Rr=44,C=2*Math.PI*Rr;
w.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="'+Rr+'" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="9"/><circle cx="50" cy="50" r="'+Rr+'" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(C*sc/100).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 50 50)"/></svg>';
const nb=el('b',null,String(sc));w.appendChild(nb);
if(animOn()){const t0=performance.now();const f=now=>{const k=Math.min(1,(now-t0)/900);nb.textContent=Math.round(sc*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};nb.textContent='0';requestAnimationFrame(f)}
const tx=el('div','tx');tx.append(el('small',null,'Score SST du jour'),el('h3',null,vl));
const tr=el('div','trd');if(prev!=null){const d=sc-prev;tr.textContent=(d>0?'▲ +':d<0?'▼ −':'＝ ')+(d?Math.abs(d):'')+' vs il y a 7 j'}else tr.textContent='Tendance dès la semaine prochaine';tx.appendChild(tr);
r1.append(w,tx);h.appendChild(r1);
const ch=el('div','scc');R.C.forEach(([n,wt,v,go])=>{const b=el('button',v>=80?'g':v>=50?'o':'r');b.innerHTML='<i>'+v+'</i>'+n;b.onclick=()=>goto_(go);ch.appendChild(b)});h.appendChild(ch);
const bub=el('div','bub'),ob=el('span','ob'),bt=el('span','bt'),btn=el('button',null);
let i=0;const L=P.length?P:[{tx:'كلشي مزيان، ما كاين حتى حاجة مستعجلة 👏',md:'cheer'}];
const show=()=>{const p=L[i%L.length];ob.innerHTML=ossySvg(P.length?(p.md||md):'cheer','dh'+Date.now()%1e5,false);bt.textContent=p.tx+(L.length>1?'  ›':'');btn.hidden=!p.act;if(p.act){btn.textContent=p.lb+' ›';btn.onclick=e=>{e.stopPropagation();goto_(p.act)}}};
bub.append(ob,bt,btn);bub.onclick=()=>{i++;show();typeof vib==='function'&&vib(8)};show();h.appendChild(bub);m.appendChild(h);return R}
function dshChallenges(m,R){
const t=today(),cm=t.slice(0,7),day=+t.slice(8),dim=new Date(+cm.slice(0,4),+cm.slice(5),0).getDate(),
dn=db.ec.filter(x=>x.st==='done'&&(x.dd||'').slice(0,7)===cm).length,tg=Math.max(1,Math.min(5,dn+R.ope)),
acts=[...db.ec,...db.am].filter(x=>x.st!=='done'),ok=acts.length-acts.filter(late).length;
const rows=[['🧯','Clôturer '+tg+' écart(s)',dn,tg,'ec'],['📋','Finir les '+CKN.length+' checklists',R.ckd,CKN.length,'ck'],['⏱️','Aucune action en retard',acts.length?ok:1,acts.length||1,'pl']];
const c=card('🎯 Défis du mois',null);const sk=tourStreak();c.querySelector('.hd').appendChild(el('span','tch ok','🔥 '+sk+' j'));
let all=true;rows.forEach(([e,l,a,b,go])=>{const done=a>=b;if(!done)all=false;const r=el('div','dfr'+(done?' ok':'')),bar=el('span','dfb'),f=el('i');f.style.width=Math.min(100,pct(a,b))+'%';bar.appendChild(f);r.append(el('span','dfe',done?'✔':e),el('span','dfl',l),el('b',null,a>b?a+' (objectif '+b+')':a+'/'+b),bar);r.onclick=()=>goto_(go);c.appendChild(r)});
c.appendChild(el('div','meta',all?'🏆 Défi du mois réussi, bravo !':'Il reste '+(dim-day)+' jour(s) ce mois-ci.'));m.appendChild(c);
if(all&&UI.get('dfc-'+cm)!=='1'){UI.set('dfc-'+cm,'1');setTimeout(()=>{confetti();cheer('🏆 Défi du mois réussi !')},900)}return all}
function dshTrends(m){
const t=today(),cm=t.slice(0,7),ms=[5,4,3,2,1,0].map(k=>mAdd(cm,-k)),inM=(s,k)=>(s||'').slice(0,7)===k;
const F=[['Écarts créés',k=>db.ec.filter(x=>inM(x.date,k)).length,1,'var(--c2)'],['Écarts clôturés',k=>db.ec.filter(x=>x.st==='done'&&inM(x.dd,k)).length,0,'var(--ok)'],['Checklists faites',k=>CKN.filter((_,i)=>(db.ck||{})[k+'|'+i]).length,0,'var(--acc)'],['Travaux terminés',k=>twAll().filter(x=>x.st==='done'&&inM(x.dd,k)).length,0,'var(--acc)']];
m.appendChild(el('div','dgh','📈 Tendances · 6 mois'));const g=el('div','tnd');
F.forEach(([l,f,low,c])=>{const v=ms.map(f),cur=v[5],pv=v[4],b=el('div','tn');b.append(el('div','n',String(cur)),el('div','l',l));const r=el('div','tr2');r.appendChild(chip(cur-pv,low,' vs '+MFR[+mAdd(cm,-1).slice(5)-1]));b.appendChild(r);const s=el('div','sp');s.innerHTML=spk(v,c);b.appendChild(s);g.appendChild(b)});m.appendChild(g)}
function dshTip(title){
const t=today(),cm=t.slice(0,7),day=+t.slice(8),ope=db.ec.filter(x=>x.st!=='done');
if(title==='Checklists du mois'){const r=CKN.length-CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length;return r?['think','باقي '+r+' checklist(s). '+(rjDX()>=20?'الشهر قارب يسالي، يالله!':'عندك الوقت، ولكن ما تنساهاش.')]:['cheer','برافو، كملتي كل الـ checklists هاد الشهر 👏']}
if(title==='Analyse des écarts'){const o={};ope.forEach(x=>{const z=x.z||'Sans zone';o[z]=(o[z]||0)+1});const e=Object.entries(o).sort((a,b)=>b[1]-a[1])[0];return e?['worried','أكثر écarts مفتوحة فـ '+e[0]+' ('+e[1]+'). بدا من تما.']:['cheer','ما كاين حتى écart مفتوح، خدمة مزيانة!']}
if(title==='Évolution mensuelle'){const c=db.ec.filter(x=>(x.date||'').slice(0,7)===cm).length,d=db.ec.filter(x=>x.st==='done'&&(x.dd||'').slice(0,7)===cm).length;return d>=c?['happy','هاد الشهر سديتي '+d+' écart وتفتحو '+c+'. كتسبق المشاكل 👍']:['think','تفتحو '+c+' écart وسديتي غير '+d+'. خاص شوية تسريع.']}
if(title==='Plan d’action'){const a=[...ope,...db.am.filter(x=>x.st!=='done')],lt=a.filter(late).length,se=a.filter(x=>!x.ech).length;return lt?['worried',lt+' action فات أجلها. عاود دير ليها échéance جديدة ولا سدها.']:se?['think',se+' action بلا échéance. حط ليها تاريخ باش ما تتنساش.']:['cheer','Plan d’action نقي، ما كاين حتى تأخير 👏']}
if(title.startsWith('Pression')){const L=REF.map((r,i)=>[r.n,nextPr(i).L]).filter(x=>x[1]).sort((a,b)=>a[1].v-b[1].v)[0];return L?(L[1].v<2.5?['worried','الضغط فـ '+L[0]+' هو '+String(L[1].v).replace('.',',')+' bar، أقل من 2,5. خاص تدخل.']:['happy','أضعف ضغط هو '+String(L[1].v).replace('.',',')+' bar فـ '+L[0]+'. مزيان.']):['think','ما كاين حتى قياس مسجل. بدا بقياس واحد.']}
if(title==='Parc de matériel'){const n=db.mat.filter(x=>{const k=st(x).k;return k==='rempl'||k==='reep'}).length;return n?['worried',n+' معدة خاصها remplacement ولا réépreuve.']:['cheer','كل المعدات فالقاعدة 👏']}
if(title==='Hiérarchie des mesures'){const h=hcStats();if(!h.n)return ['think','ما عندك حتى إجراء مصنف. فـ écart وincident، اختار الهرمية.'];return h.c[4]/h.n>=0.5?['worried','أكتر من النصف ديال الإجراءات غير EPI (الحل الأضعف). جرب Élimination ولا Protection collective.']:['happy','التوزيع مزيان: ما كتعتمدش غير على EPI.']}
if(title==='Incidents : analyse'){const s=incStats();return s.acc?['think',s.sans+' نهار من آخر accident. حلل السبب وسد الـ action.']:s.qam?['happy','صرحتي بـ '+s.qam+' quasi-accident هاد الشهر. هادشي مزيان للوقاية.']:['cheer','ما كاين حتى accident مسجل 👏 ولا تنساش تصرح بالـ quasi-accidents.']}
if(title==='Travaux : analyse'){const tl=twLateN(),nc=twNoCopy();return tl||nc?['worried',(tl?tl+' permis متأخر. ':'')+(nc?nc+' بلا نسخة موقعة.':'')]:['happy','الـ permis كلشي مضبوط.']}
return null}
function dshCollapse(m,from){
const OPEN=['Checklists du mois','Analyse des écarts'];
[...m.children].slice(from).forEach(c=>{if(!c.classList||!c.classList.contains('card'))return;const hd=c.querySelector('.hd'),h3=hd&&hd.querySelector('h3');if(!h3)return;const ti=h3.textContent,key='dc-'+ti.slice(0,14),sv_=UI.get(key),open=sv_==null?OPEN.includes(ti):sv_==='1';
const cx=el('button','cx',open?'▾':'▸');cx.setAttribute('aria-label','Plier / déplier');if(!open)c.classList.add('fold');
cx.onclick=e=>{e.stopPropagation();const cl=c.classList.toggle('fold');cx.textContent=cl?'▸':'▾';UI.set(key,cl?'0':'1')};hd.appendChild(cx);
const tp=dshTip(ti);if(tp){const o=el('div','otip'),i=el('span');i.innerHTML=ossySvg(tp[0],'ot'+Math.floor(Math.random()*1e6),false);o.append(i,el('span',null,tp[1]));o.onclick=e=>{e.stopPropagation();ossyChat()};hd.after(o)}})}
function dshReunion(){
const R=dshScore(),[vc,,vl]=dshVerdict(R.sc),s=twStats(),t=today(),cm=t.slice(0,7);let d=$('#rn');if(!d){d=document.createElement('dialog');d.id='rn';document.body.appendChild(d)}d.innerHTML='';d.style.setProperty('--vc',vc);
const hd=el('div','rh');hd.append(el('b',null,'Réunion SST · '+fr(t)),(()=>{const x=el('button','btn sm','✕ Fermer');x.onclick=()=>d.close();return x})());d.appendChild(hd);
const sc=el('div','rsc');sc.append(el('div','rn1',String(R.sc)),el('div','rn2','Score SST · '+vl));d.appendChild(sc);
const g=el('div','rg2');[[R.ope,'Écarts ouverts',R.p1+' en P1',R.p1>0],[R.lt,'Actions en retard','',R.lt>0],[R.ckd+'/'+CKN.length,'Checklists du mois','',false],[s.op,'Travaux en cours',s.late?s.late+' permis en retard':'',s.late>0],[R.cvn,'Équipements à traiter','remplacement / réépreuve',R.cvn>0],[s.dm,'Travaux terminés','ce mois',false]].forEach(([n,l,sb,bad])=>{const c=el('div','rk'+(bad?' bad':''));c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));g.appendChild(c)});d.appendChild(g);
const r=el('div','row'),b=el('button','btn pri','📤 Partager le bilan');b.onclick=()=>shareIt(txtBilan());r.appendChild(b);d.appendChild(r);d.onclick=e=>{if(e.target===d)d.close()};if(!d.open)d.showModal()}
function viewDsh(m){
{const r=el('div','dtb'),bb=el('button','btn sm','📤 Bilan'),rn=el('button','btn sm pri','📺 Réunion');bb.onclick=()=>shareIt(txtBilan());rn.onclick=dshReunion;r.append(rn,bb);m.appendChild(r)}
const R=dshHero(m);dshChallenges(m,R);dshTrends(m);
const from=m.children.length;viewDh(m);hcDash(m);incDash(m);aspDash(m);sfDash(m);obDash(m);ecDash(m);twDash(m);dshCollapse(m,from);
{const b=el('button','btn','💬 Demander à Ossy');b.style.cssText='margin:14px 16px 0';b.onclick=()=>ossyChat();m.appendChild(b)}}
