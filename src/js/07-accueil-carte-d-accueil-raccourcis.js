/* ===== accueil : carte d'accueil + raccourcis + badges ===== */
function homeHero(m){
const h=new Date().getHours(),g=h<12?'Bonjour':h<18?'Bon après-midi':'Bonsoir',L=ossyMsgs(),t=today();
const hh=el('div','hh'),r1=el('div','r1'),bb=el('div','bb'),tx=el('div');
tx.append(el('h3',null,g+(UNM?' '+UNM:'')+' 👋'),el('div','dd',fr(t)[0].toUpperCase()+fr(t).slice(1)));
{const ch=el('button','chip',rjShort(t)+' ▾');ch.style.cssText='margin-top:6px;font-size:12px';ch.onclick=e=>{e.stopPropagation();rjModeDlg()};tx.appendChild(ch)}
const bu=el('div','bu'),sp=el('span');S.hhi=S.hhi||0;
const show=()=>{const i=S.hhi%L.length,[txt,act,lb,md]=L[i];bb.innerHTML=ossySvg(md||'happy','hb'+Date.now()%1e5,false);sp.textContent=txt;[...bu.querySelectorAll('button')].forEach(x=>x.remove());
if(act){const b=el('button',null,(lb||'Voir')+' ›');b.onclick=e=>{e.stopPropagation();typeof act==='function'?act():goto_(act)};bu.appendChild(b)}};
bu.appendChild(sp);bu.onclick=()=>{S.hhi++;show()};bb.onclick=()=>{S.hhi++;show()};
if(mcOn())r1.appendChild(bb);r1.appendChild(tx);if(PROF.photo){const pf=el('img','pfp');pf.src=PROF.photo;pf.alt='';pf.onclick=e=>{e.stopPropagation();backupDlg('prof')};r1.appendChild(pf)}hh.append(r1,bu);show();
const ope=db.ec.filter(x=>x.st!=='done'),all=[...ope,...db.am.filter(x=>x.st!=='done')],cm=t.slice(0,7),ckd=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length;
const st=el('div','hs');[[ope.filter(x=>gr(x)===1).length,'P1 ouverts','ec'],[all.filter(late).length,'en retard','pl'],[ckd+'/'+CKN.length,'checklists','ck']].forEach(([n,l,v])=>{const b=el('button');b.innerHTML='<b>'+n+'</b>'+l;b.onclick=()=>goto_(v);st.appendChild(b)});hh.appendChild(st);
m.appendChild(hh);
const qa=el('div','qa2');[['⚠️','Écart','#fde4e1',()=>trForm('ec')],['💧','Pression','#dff0fb',()=>goto_('pr')],['📝','Note','#fff3c4',()=>noteForm()],['📌','Tâche','#e5f3e1',()=>taskForm()],['🛠','Travaux','#ece4f7',()=>twForm()]].forEach(([e,l,c,f])=>{const b=el('button');const s=el('span',null,e);s.style.setProperty('--q',c);b.append(s,document.createTextNode(l));b.onclick=f;qa.appendChild(b)});m.appendChild(qa)}
function navBadges(){if(!db)return;const t=today(),O=db.ec.filter(x=>x.st!=='done'),late_=[...O,...db.am.filter(x=>x.st!=='done')].filter(late).length,p1=O.filter(x=>gr(x)===1).length;
const cv=db.mat.filter(x=>{const k=st(x).k;return k==='rempl'||k==='reep'}).length,pd_=REF.filter((_,i)=>nextPr(i).d<=t).length;
const V={mh:pd_,sst:p1+late_+twLateN()+incStats().op};document.querySelectorAll('nav button').forEach(b=>{const n=V[b.dataset.v]||0,i=b.querySelector('.nb');if(i){i.hidden=!n;i.textContent=n>99?'99+':n}b.setAttribute('aria-label',b.textContent)})}
