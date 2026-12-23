/* ===== v114 : rapports PDF jour / semaine / mois / année ===== */
const RP_K=[['J','Jour'],['S','Semaine'],['M','Mois'],['A','Année']];
const rpMon=d=>{const w=(PD(d).getDay()+6)%7;return addD(d,-w)};
const rpEnd=m=>{const [y,mm]=m.split('-').map(Number);return m+'-'+String(new Date(y,mm,0).getDate()).padStart(2,'0')};
function rpShift(k,r,n){return k==='J'?addD(r,n):k==='S'?addD(r,7*n):k==='M'?addM(r+'-01',n).slice(0,7):String(+r+n)}
function rpRange(k,r){
const cap=s=>s[0].toUpperCase()+s.slice(1);let a,b,lab,pa,pb,plab,title;
if(k==='J'){a=b=r;lab=cap(fr(r))+' '+r.slice(0,4);pa=pb=addD(r,-1);plab=MD(pa);title='Rapport journalier SST'}
else if(k==='S'){a=rpMon(r);b=addD(a,6);lab='Semaine du '+MD(a)+' au '+MD(b)+' '+b.slice(0,4);pa=addD(a,-7);pb=addD(a,-1);plab='Sem. '+MD(pa);title='Rapport hebdomadaire SST'}
else if(k==='M'){a=r+'-01';b=rpEnd(r);lab=mlab(r);const p=rpShift('M',r,-1);pa=p+'-01';pb=rpEnd(p);plab=mlab(p);title='Rapport mensuel SST'}
else{a=r+'-01-01';b=r+'-12-31';lab='Année '+r;pa=(+r-1)+'-01-01';pb=(+r-1)+'-12-31';plab=String(+r-1);title='Rapport annuel SST'}
return {a,b,pa,pb,lab,plab,title,file:({J:'Jour-',S:'Semaine-',M:'Mois-',A:'Annee-'})[k]+(k==='S'?a:r)}}
function rpData(a,b){const inR=s=>!!s&&String(s).slice(0,10)>=a&&String(s).slice(0,10)<=b;
const ecC=db.ec.filter(e=>inR(e.date)),ecD=db.ec.filter(e=>e.st==='done'&&inR(e.dd)),amC=db.am.filter(e=>inR(e.date)),amD=db.am.filter(e=>e.st==='done'&&inR(e.dd));
const I=incAll().filter(x=>inR(x.date)),pm=[];twAll().forEach(x=>(x.pm||[]).forEach(p=>{if(inR(p.d||x.date))pm.push([x,p])}));
const D=detDB(),pr=(db.pr||[]).filter(r=>inR(r.d));
return {inR,ecC,ecD,amC,amD,I,at:I.filter(incAcc),qa:I.filter(x=>x.typ==='Quasi-accident'),pm,tw:twAll().filter(x=>inR(x.date)),fm:fmAll().filter(x=>inR(x.date)),sm:simAll().filter(x=>inR(x.date)&&x.st!=='plan'),dv:D.vis.filter(v=>inR(v.date)),de:D.ev.filter(e=>inR(e.d)),cf:(db.cf||[]).filter(r=>inR(r.date)),pr,lo:pr.filter(r=>r.v<2.5)}}
/* en retard à la date « at » : même règle que late() (au moins un jour ouvré, hors jours fériés, passé après l’échéance) */
function lateAt(e,at){const ec=String(e.ech||'').slice(0,10);if(!ec||ec>=at)return false;try{for(let i=1;i<=60;i++){const d=addD(ec,i);if(d>at)return false;if(rjWork(d)&&!(db.hol||[]).includes(d))return true}}catch(_){}return true}
function rpOpen(b){const t=today(),at=b<t?b:t,cur=at===t,d10=v=>String(v||'').slice(0,10);
const op=e=>d10(e.date)<=at&&!(e.st==='done'&&(!e.dd||d10(e.dd)<=at)),lt=e=>cur?late(e):lateAt(e,at);
const ecO=db.ec.filter(op),amO=db.am.filter(op);return {ecO,amO,lt:[...ecO,...amO].filter(lt),cur,lab:cur?'à ce jour':'au '+MD(at)}}
function rpCk(k,r){const cur=today().slice(0,7),ms=k==='A'?[...Array(12)].map((_,i)=>r+'-'+String(i+1).padStart(2,'0')).filter(m=>m<=cur):[k==='M'?r:(k==='S'?rpMon(r).slice(0,7):r.slice(0,7))];
let d=0;ms.forEach(m=>{d+=CKN.filter((_,i)=>(db.ck||{})[m+'|'+i]).length});return [d,CKN.length*ms.length]}
async function drawRapportP(k,ref){
const R=rpRange(k,ref),a=R.a,b=R.b,W=1240,H=1754,M=70,CW=W-2*M,logo=await imgOf(LOGO),pages=[];let c,x,y;
const np=()=>{c=document.createElement('canvas');c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#111';x.strokeStyle='#111';pages.push(c);y=M};
const F=(sz,st)=>{x.font=(st?st+' ':'')+sz+'px Arial, Helvetica, sans-serif'};
const wrap=(tx,w)=>{const out=[];String(tx||'').split('\n').forEach(p=>{let l='';p.split(/\s+/).filter(Boolean).forEach(wd=>{const t=l?l+' '+wd:wd;if(x.measureText(t).width>w&&l){out.push(l);l=wd}else l=t});out.push(l)});return out};
const need=h=>{if(y+h>H-100)np()};
const rr=(a,b,w,h,q)=>{x.beginPath();x.moveTo(a+q,b);x.arcTo(a+w,b,a+w,b+h,q);x.arcTo(a+w,b+h,a,b+h,q);x.arcTo(a,b+h,a,b,q);x.arcTo(a,b,a+w,b,q);x.closePath();x.fill()};
const sec=(tx,ex)=>{need(110+(ex||0));y+=26;x.fillStyle='#17715a';x.fillRect(M,y+2,10,40);F(32,'bold');x.fillText(tx,M+26,y+34);x.fillStyle='#d3dcd9';x.fillRect(M,y+52,CW,2);x.fillStyle='#111';y+=72};
const kpis=L=>{const n=4,g=16,w=(CW-g*(n-1))/n,rows=Math.ceil(L.length/n);need(rows*128);L.forEach(([v,l,bad],i)=>{const bx=M+(i%n)*(w+g),by=y+Math.floor(i/n)*128;x.fillStyle=bad?'#fdebe3':'#eef4f2';rr(bx,by,w,112,14);x.fillStyle=bad?'#d6322b':'#17715a';x.fillRect(bx,by+16,6,80);x.fillStyle=bad?'#b84a12':'#111';F(46,'bold');x.fillText(String(v),bx+16,by+55);x.fillStyle='#444';F(20);wrap(l,w-28).slice(0,2).forEach((s,kk)=>x.fillText(s,bx+16,by+82+kk*22))});x.fillStyle='#111';y+=rows*128+8};
const txt=(s,sz,col)=>{F(sz||22);x.fillStyle=col||'#111';wrap(s,CW).forEach(l=>{need(34);x.fillText(l,M,y+26);y+=32});x.fillStyle='#111'};
const table=(cols,rows,empty)=>{
const tw=cols.reduce((s,q)=>s+q.w,0),cw=cols.map(q=>q.w/tw*CW);
const head=()=>{need(60);x.fillStyle='#17715a';x.fillRect(M,y,CW,44);x.fillStyle='#fff';F(20,'bold');let px=M;cols.forEach((q,i)=>{x.fillText(q.h,px+8,y+29);px+=cw[i]});x.fillStyle='#111';y+=44};
if(!rows.length){F(22);x.fillStyle='#666';x.fillText(empty||'Aucun élément.',M+8,y+30);x.fillStyle='#111';y+=50;return}
const NL=8,cut=q=>{if(q.length<=NL)return q;const o=q.slice(0,NL);let l=o[NL-1]+'…';while(l.length>2&&x.measureText(l).width>q.w0)l=l.slice(0,-2)+'…';o[NL-1]=l;return o};
F(20);{const r0=rows[0].map((v,i)=>Math.min(NL,wrap(v,cw[i]-14).length));need(60+Math.max(...r0)*26+16)}
head();rows.forEach((r,ri)=>{F(20);const ls=r.map((v,i)=>{const q=wrap(v,cw[i]-14);q.w0=cw[i]-14;return cut(q)}),n=Math.max(1,...ls.map(q=>q.length)),h=n*26+16;
if(y+h>H-100){np();head()}
if(ri%2){x.fillStyle='#f6f8f7';x.fillRect(M,y,CW,h);x.fillStyle='#111'}
F(20);let px=M;ls.forEach((q,i)=>{q.forEach((s,kk)=>x.fillText(s,px+8,y+30+kk*26));px+=cw[i]});
x.fillStyle='#ccc';x.fillRect(M,y+h-1,CW,1);x.fillStyle='#111';y+=h});y+=10};
const gp=g=>g?'P'+g:'—',stx=e=>e.st==='done'?'Réalisé'+(e.dd?' le '+MD(e.dd):''):'En cours'+(e.ech?' (éch. '+MD(e.ech)+')':'');
const srt=q=>q.slice().sort((p,r)=>(gr(p)||4)-(gr(r)||4)),mt=e=>[e.z,e.m||e.mo].filter(Boolean).join(' · ');
const P=k==='J'?'ce jour':k==='S'?'cette semaine':k==='M'?'ce mois':'cette année';
const T=rpData(a,b),{ecC,ecD,amC,amD,I,at,qa,pm,fm,sm,dv,de,cf,pr,lo}=T;
const OP=rpOpen(b),{ecO,amO,lt}=OP,ck=rpCk(k,ref);
const RJd=(rjDB().d[ref]||{});
np();
{const cv=k==='M'||k==='A',g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#0f5a47');g.addColorStop(.6,'#17715a');g.addColorStop(1,'#0e7490');x.fillStyle=g;x.fillRect(0,0,W,cv?100:300);
if(cv){x.fillStyle='#fff';F(34,'bold');x.fillText(R.title+' · '+R.lab,M,64)}else{x.fillStyle='#fff';rr(M,56,250,150,18);
if(logo){const q=Math.min(210/logo.width,110/logo.height);x.drawImage(logo,M+(250-logo.width*q)/2,56+(150-logo.height*q)/2,logo.width*q,logo.height*q)}
x.fillStyle='rgba(255,255,255,.72)';F(22,'bold');x.fillText('RAPPORT QHSE',M+290,90);x.fillStyle='#fff';F(50,'bold');x.fillText(R.title,M+290,150);F(30);x.fillText(COMP+' · '+R.lab,M+290,196);x.fillStyle='rgba(255,255,255,.86)';F(22)}
if(cv)x.fillStyle='rgba(0,0,0,0)'}
x.fillText(k==='J'?'Animateur SST : '+(rjDB().cfg.nm||FIC.emit)+' · '+rjLbl(ref,rjEqOf(ref)).replace(/^\S+\s/,''):'Établi par '+FIC.emit+' · le '+PD(today()).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}),M+290,242);x.fillStyle='#111';y=(k==='M'||k==='A')?140:332;
sec('Indicateurs · '+R.lab);
kpis([[ecC.length,'Écarts créés '+P],[ecD.length,'Écarts clôturés '+P],[ecO.length,'Écarts ouverts '+OP.lab,ecO.length>0],[lt.length,'Actions en retard '+OP.lab,lt.length>0],
[amC.length,'Améliorations créées'],[amD.length,'Améliorations réalisées'],[I.length,'Incidents / quasi-accidents',at.length>0],[at.length,'Accidents (AT)',at.length>0],
[pm.length,'Permis de travail'],[fm.length,'Formations'],[sm.length,'Simulations'],[pr.length,'Mesures de pression RIA'],
[lo.length,'Mesures sous 2,5 bar',lo.length>0],[ck[0]+' / '+ck[1],'Checklists mensuelles',ck[0]<ck[1]],[cf.length,'Rondes conformité incendie'],[de.length,'Événements détection']]);
{const B=[['Écarts créés',ecC.length,'#17715a'],['Écarts clôturés',ecD.length,'#2d7a31'],['Ouverts '+OP.lab,ecO.length,'#e0a81e'],['Actions en retard',lt.length,'#d6322b']],mxv=Math.max(1,...B.map(q=>q[1])),bw=CW-340;need(250);F(26,'bold');x.fillStyle='#111';x.fillText('Écarts · vue d’ensemble',M,y+28);y+=48;
B.forEach(q=>{F(22);x.fillStyle='#444';x.fillText(q[0],M,y+25);x.fillStyle='#e9eeec';rr(M+290,y+4,bw,28,8);if(q[1]){x.fillStyle=q[2];rr(M+290,y+4,Math.max(16,bw*q[1]/mxv),28,8)}x.fillStyle='#111';F(22,'bold');x.fillText(String(q[1]),M+CW-40,y+26);y+=44});y+=10}
/* événements indésirables */
sec('Événements indésirables ('+I.length+')');
table([{h:'N°',w:9},{h:'Date',w:10},{h:'Type',w:18},{h:'Zone',w:16},{h:'Description',w:34},{h:'Statut',w:13}],I.map(e=>[e.id||'',MD(e.date),e.typ||'',e.z||'',e.desc||'',e.st==='done'?'Clos':'Ouvert']),'Aucun incident '+P+'.');
/* NC / écarts */
sec('NC SST · écarts créés '+P+' ('+ecC.length+')');
table([{h:'N°',w:9},{h:'Date',w:10},{h:'Zone / matériel',w:20},{h:'Description',w:30},{h:'Prio',w:6},{h:'Typologie',w:15},{h:'Statut',w:16}],srt(ecC).map(e=>[e.id,MD(e.date),mt(e),e.desc||'',gp(gr(e)),e.tn?RJ_TNS[RJ_TN.indexOf(e.tn)]||e.tn:'—',stx(e)]),'Aucun écart créé '+P+'.');
if(ecC.length){const tl=RJ_TN.map((t,i)=>[RJ_TNS[i],String(ecC.filter(e=>e.tn===t).length)]).filter(r=>r[1]!=='0'),nc=ecC.filter(e=>!e.tn).length;if(nc)tl.push(['Non classées',String(nc)]);
F(24,'bold');need(170);x.fillText('Typologie des NC · majeures (P1) : '+ecC.filter(e=>gr(e)===1).length+' · mineures (P2/P3) : '+ecC.filter(e=>gr(e)===2||gr(e)===3).length+(ecC.some(e=>!gr(e))?' · non définies : '+ecC.filter(e=>!gr(e)).length:''),M,y+24);y+=40;table([{h:'Typologie',w:70},{h:'Nombre',w:30}],tl)}
if(k!=='J'){const old=ecO.filter(e=>String(e.date||'').slice(0,10)<a);sec('Écarts encore ouverts, créés avant '+({S:'cette semaine',M:'ce mois',A:'cette année'})[k]+' ('+old.length+')');
table([{h:'N°',w:9},{h:'Date',w:10},{h:'Zone / matériel',w:22},{h:'Description',w:34},{h:'Prio',w:6},{h:'Échéance / resp.',w:19}],srt(old).slice(0,40).map(e=>[e.id,MD(e.date),mt(e),e.desc||'',gp(gr(e)),[e.ech&&MD(e.ech),e.resp].filter(Boolean).join(' · ')]),'Aucun.')}
sec('Actions · améliorations');
txt('Planifiées (créées '+P+') : '+(ecC.length+amC.length)+' · Réalisées : '+(ecD.length+amD.length)+' · En retard : '+lt.length);
table([{h:'N°',w:9},{h:'Date',w:10},{h:'Zone',w:16},{h:'Description / action',w:36},{h:'Responsable',w:14},{h:'Statut',w:15}],[...amC,...ecD.filter(e=>!ecC.includes(e)),...amD.filter(e=>!amC.includes(e))].slice(0,40).map(e=>[e.id,MD(e.date),e.z||'',(e.desc||'')+(e.act?' → '+e.act:''),e.resp||'',stx(e)]),'Aucune action '+P+'.');
/* permis & travaux */
sec('Permis de travail et travaux');
{const by={};pm.forEach(([x,p])=>{const n=(TWT[p.k]||TWT.aut).n;by[n]=(by[n]||0)+1});
txt('Travaux enregistrés : '+T.tw.length+' · Permis : '+pm.length+(Object.keys(by).length?' ('+Object.entries(by).map(([n,v])=>n+' '+v).join(' · ')+')':''));
if(k!=='J'&&pm.length)table([{h:'Bon / travail',w:24},{h:'Permis',w:24},{h:'N°',w:10},{h:'Date',w:12},{h:'Statut',w:14},{h:'Service',w:16}],pm.slice(0,40).map(([x,p])=>[twBn(x),(TWT[p.k]||TWT.aut).n,p.num||'—',MD(p.d||x.date),p.st==='done'?'Clôturé':'Ouvert',x.svc||'']))}
/* formations / simulations */
sec('Formations, sensibilisations et simulations');
table([{h:'Date',w:12},{h:'Type',w:36},{h:'Service',w:20},{h:'Participants',w:14},{h:'Durée',w:10}],[...fm.map(f=>[MD(f.date),f.typ||'Formation',f.svc||'',String((f.part||[]).length||f.np||''),f.dur?f.dur+' h':'']),...sm.map(f=>[MD(f.date),'Simulation · '+(f.typ||''),f.z||'','',''])],'Aucune formation ni simulation '+P+'.');
/* détection + conformité */
sec('Détection incendie et conformité DGPC');
txt('Visites détection : '+dv.length+' · Événements : '+de.length+(de.length?' ('+DET_EV.map(t=>[t[2],de.filter(e=>e.ty===t[0]).length]).filter(q=>q[1]).map(q=>q[0]+' '+q[1]).join(' · ')+')':''));
table([{h:'Date',w:14},{h:'Site / zone',w:30},{h:'Conformes',w:14},{h:'Non conformes',w:16},{h:'Remarque',w:26}],cf.map(r=>[MD(r.date),r.site||'',String(Object.values(r.res).filter(v=>v==='C').length),String(Object.values(r.res).filter(v=>v==='NC').length),r.n||'']),'Aucune ronde de conformité '+P+'.');
/* pression */
sec('Pression RIA');
table([{h:'Zone',w:26},{h:'Mesures',w:12},{h:'Moyenne',w:14},{h:'Min / max',w:16},{h:'Sous 2,5 bar',w:14}].concat(k==='M'?[{h:'Manquantes',w:18}]:[]),REF.map((r,i)=>{const ms=pr.filter(q=>q.s===i),v=ms.map(q=>q.v);return [r.n,String(ms.length),v.length?(v.reduce((s,t)=>s+t,0)/v.length).toFixed(2)+' bar':'—',v.length?Math.min(...v)+' / '+Math.max(...v):'—',String(ms.filter(q=>q.v<2.5).length)].concat(k==='M'?[String(prMissing(i,ref).length)]:[])}));
/* checklists */
if(k==='M'){sec('Checklists mensuelles');
table([{h:'Zone',w:34},{h:'Statut',w:24},{h:'Fait par',w:16},{h:'Vérifiés',w:13},{h:'Non conf.',w:13}],CKN.map((n,i)=>{const kk=ref+'|'+i,ckk=(db.ck||{})[kk],cd=db.cd[kk]||{};return [n,ckk?'Faite le '+MD(ckk.d):'Non faite',db.who[kk]||'',...(()=>{const Q=reqOf(i,kk),V=Q.filter(u=>cd[u]),nc=V.filter(u=>cd[u].s==='NC'),ca=nc.filter(u=>cd[u].ca).length;return [V.length+' / '+Q.length,nc.length+(ca?' (dont '+ca+' reportée'+(ca>1?'s':'')+')':'')]})()]}))}
/* extras jour */
if(k==='J'){sec('Suivi du jour');
const rec=fm.filter(f=>/recrue|nouveau|accueil/i.test((f.typ||'')+(f.typ2||''))).length,sens=fm.filter(f=>/sensib/i.test((f.typ||'')+(f.typ2||''))).length+(+RJd.sens||0);
txt('Formations : '+fm.length+(rec?' (nouveaux recrus : '+rec+')':'')+' · Sensibilisations : '+sens+' · Dérogations : '+(+RJd.der||0));
if(RJd.zs){F(24,'bold');need(50);x.fillText('Zones / machines · scores des check-lists',M,y+24);y+=40;txt(RJd.zs)}
if(RJd.rem){F(24,'bold');need(50);x.fillText('Remarque',M,y+24);y+=40;txt(RJd.rem)}
need(120);y+=30;F(22);x.fillStyle='#555';x.fillText('Visa Animateur SST : '+(rjDB().cfg.nm||FIC.emit),M,y+24);x.fillStyle='#111';y+=60}
/* comparaison */
{const pT=rpData(R.pa,R.pb),pck=k==='M'?rpCk('M',rpShift('M',ref,-1)):k==='A'?rpCk('A',String(+ref-1)):[0,0];
const CR=[['Écarts créés',ecC.length,pT.ecC.length],['Écarts clôturés',ecD.length,pT.ecD.length],['Améliorations créées',amC.length,pT.amC.length],['Améliorations réalisées',amD.length,pT.amD.length],['Incidents',I.length,pT.I.length],['Permis',pm.length,pT.pm.length],['Formations',fm.length,pT.fm.length],['Simulations',sm.length,pT.sm.length],['Mesures sous 2,5 bar',lo.length,pT.lo.length]];
if(k==='M'||k==='A')CR.splice(4,0,['Checklists faites',ck[0],pck[0]]);
sec('Comparaison avec '+(k==='J'?'la veille':k==='S'?'la semaine précédente':k==='M'?'le mois précédent':'l’année précédente'));
const ev=(p,q)=>p>q?'▲ +'+(p-q):p<q?'▼ −'+(q-p):'= 0';
table([{h:'Indicateur',w:38},{h:R.lab.length>22?'Période':R.lab,w:20},{h:R.plab,w:20},{h:'Évolution',w:22}],CR.map(([l,p,q])=>[l,String(p),String(q),ev(p,q)]));
if(k!=='J'){need(CR.length*50+50);F(22,'bold');x.fillStyle='#111';x.fillText('Période (vert) · précédente (gris)',M,y+22);y+=40;
CR.forEach(([l,p,q])=>{const mx=Math.max(1,p,q),bw=CW-380;F(19);x.fillStyle='#111';x.fillText(l,M,y+20);x.fillStyle='#bbb';x.fillRect(M+340,y+2,bw*q/mx,16);x.fillStyle='#17715a';x.fillRect(M+340,y+20,bw*p/mx,16);x.fillStyle='#111';F(16);x.fillText(String(q),M+346+bw*q/mx,y+15);x.fillText(String(p),M+346+bw*p/mx,y+33);y+=50});y+=10}}
/* année : évolution mensuelle */
if(k==='A'){sec('Évolution mensuelle',200);const rows=[];for(let i=1;i<=12;i++){const m=ref+'-'+String(i).padStart(2,'0'),d=rpData(m+'-01',rpEnd(m)),cc=rpCk('M',m);rows.push([mlab(m).split(' ')[0],String(d.ecC.length),String(d.ecD.length),String(d.amC.length),String(d.I.length),String(d.pm.length),cc[0]+' / '+cc[1],String(d.lo.length)])}
table([{h:'Mois',w:16},{h:'Écarts créés',w:13},{h:'Clôturés',w:12},{h:'Amélior.',w:12},{h:'Incidents',w:12},{h:'Permis',w:11},{h:'Checklists',w:14},{h:'< 2,5 bar',w:10}],rows);
need(300);F(24,'bold');x.fillText('Écarts créés (vert) et clôturés (gris) par mois',M,y+24);y+=44;const bw=(CW-20)/12,bh=200,mx=Math.max(1,...rows.map(r=>Math.max(+r[1],+r[2])));
rows.forEach((r,i)=>{const bx=M+10+i*bw;x.fillStyle='#17715a';x.fillRect(bx+4,y+bh-bh*r[1]/mx,bw/2-6,bh*r[1]/mx);x.fillStyle='#bbb';x.fillRect(bx+bw/2,y+bh-bh*r[2]/mx,bw/2-6,bh*r[2]/mx);x.fillStyle='#111';F(15);x.fillText(r[0].slice(0,3),bx+4,y+bh+20)});y+=bh+40}
/* graphique pression (mois) */
if(k==='M'&&pr.length){sec('Graphiques',320);F(24,'bold');x.fillText('Pression RIA par zone (bar)',M,y+24);y+=44;const cw2=(CW-30)/2,ch=230;
REF.forEach((r,i)=>{if(i%2===0)need(ch+60);const bx=M+(i%2)*(cw2+30),by=y;x.strokeStyle='#999';x.lineWidth=1;x.strokeRect(bx,by+28,cw2,ch-40);F(19,'bold');x.fillStyle='#111';x.fillText(r.n,bx,by+18);
const ms=prMonth(i,ref),mn=0,mx=Math.max(4,...ms.map(q=>q.v))+0.5,X=kk=>bx+20+(ms.length<2?cw2/2-20:kk*(cw2-40)/(ms.length-1)),Y=v=>by+28+(ch-40)*(1-(v-mn)/(mx-mn));
x.setLineDash([6,6]);x.strokeStyle='#c0392b';x.beginPath();x.moveTo(bx,Y(2.5));x.lineTo(bx+cw2,Y(2.5));x.stroke();x.setLineDash([]);F(15);x.fillStyle='#c0392b';x.fillText('2,5',bx+cw2-30,Y(2.5)-4);
if(!ms.length){x.fillStyle='#777';F(18);x.fillText('Aucune mesure',bx+20,by+70)}else{x.strokeStyle='#17715a';x.lineWidth=3;x.beginPath();ms.forEach((q,kk)=>kk?x.lineTo(X(kk),Y(q.v)):x.moveTo(X(kk),Y(q.v)));x.stroke();ms.forEach((q,kk)=>{x.fillStyle=q.v<2.5?'#c0392b':'#17715a';x.beginPath();x.arc(X(kk),Y(q.v),5,0,7);x.fill()})}
x.lineWidth=1;x.fillStyle='#111';if(i%2===1||i===REF.length-1)y+=ch+20})}
/* section ajoutée par un autre module (ex. conclusion IA, v231) */
if(typeof rpHook==='function'){try{await rpHook(k,ref,{sec,txt})}catch(_){}}
/* photos avant / après */
{const isI=v=>typeof v==='string'&&v.startsWith('data:image/'),L=[...ecC,...ecD,...amC,...amD].filter((e,i,q)=>q.indexOf(e)===i&&(isI(e.p1)||isI(e.p2))).slice(0,30);
if(L.length){sec('Photos · avant / après ('+L.length+')',420);const bw=(CW-30)/2,bh=330;
for(const e of L){const A=[[e.p1,'Avant'],[e.p2,'Après']].filter(q=>isI(q[0]));need(bh+110);
F(22,'bold');x.fillStyle='#111';let t=[e.id,e.z,e.desc].filter(Boolean).join(' · ');while(t.length>3&&x.measureText(t).width>CW)t=t.slice(0,-2);x.fillText(t===[e.id,e.z,e.desc].filter(Boolean).join(' · ')?t:t+'…',M,y+24);
F(19);x.fillStyle=e.st==='done'?'#2d7a31':'#b84a12';x.fillText(stx(e),M,y+52);y+=66;
for(let i=0;i<A.length;i++){const im=await imgOf(A[i][0]),bx=M+i*(bw+30);x.fillStyle='#f1f4f3';rr(bx,y,bw,bh,12);
if(im){const q=Math.min((bw-16)/im.width,(bh-50)/im.height),w=im.width*q,h=im.height*q;x.drawImage(im,bx+(bw-w)/2,y+8+(bh-50-h)/2,w,h)}
F(19,'bold');x.fillStyle=A[i][1]==='Avant'?'#b84a12':'#2d7a31';x.fillText(A[i][1],bx+12,y+bh-14)}
x.fillStyle='#111';y+=bh+30}}}
/* couverture (mois, année) */
if(k==='M'||k==='A'){const cc=document.createElement('canvas');cc.width=W;cc.height=H;const g=cc.getContext('2d');
const R2=(a,b,w,h,q)=>{g.beginPath();g.moveTo(a+q,b);g.arcTo(a+w,b,a+w,b+h,q);g.arcTo(a+w,b+h,a,b+h,q);g.arcTo(a,b+h,a,b,q);g.arcTo(a,b,a+w,b,q);g.closePath();g.fill()};
g.fillStyle='#fff';g.fillRect(0,0,W,H);const gg=g.createLinearGradient(0,0,W,1000);gg.addColorStop(0,'#0f5a47');gg.addColorStop(.55,'#17715a');gg.addColorStop(1,'#0e7490');g.fillStyle=gg;g.fillRect(0,0,W,1080);
g.fillStyle='rgba(255,255,255,.07)';[[1060,150,330],[1190,560,210],[110,1000,270],[600,820,150]].forEach(([a,b,c])=>{g.beginPath();g.arc(a,b,c,0,7);g.fill()});
g.fillStyle='#fff';g.beginPath();g.moveTo(0,1070);g.bezierCurveTo(320,1000,760,1140,W,1040);g.lineTo(W,1120);g.lineTo(0,1120);g.closePath();g.fill();
const lw=420,lh=220,lx=(W-lw)/2;g.save();g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=30;g.shadowOffsetY=12;g.fillStyle='#fff';R2(lx,150,lw,lh,30);g.restore();
if(logo){const q=Math.min(340/logo.width,150/logo.height);g.drawImage(logo,(W-logo.width*q)/2,150+(lh-logo.height*q)/2,logo.width*q,logo.height*q)}
g.textAlign='center';g.fillStyle='rgba(255,255,255,.78)';g.font='bold 28px Arial, Helvetica, sans-serif';g.fillText(k==='M'?'R A P P O R T   M E N S U E L':'R A P P O R T   A N N U E L',W/2,520);
g.fillStyle='#fff';g.font='bold 84px Arial, Helvetica, sans-serif';g.fillText('QHSE',W/2,625);g.font='52px Arial, Helvetica, sans-serif';g.fillText(R.lab,W/2,705);
g.fillStyle='rgba(255,255,255,.55)';g.fillRect(W/2-60,745,120,4);g.fillStyle='rgba(255,255,255,.85)';g.font='28px Arial, Helvetica, sans-serif';g.fillText(COMP+' · Réf. '+(k==='M'?'RM-':'RA-')+ref,W/2,805);
[[ecC.length,'Écarts créés',0],[ecO.length,'Écarts ouverts',ecO.length>0],[ck[0]+' / '+ck[1],'Checklists faites',ck[0]<ck[1]]].forEach(([v,l,bad],i)=>{const bw=330,bx=M+i*(bw+(CW-3*bw)/2),by=1180;g.save();g.shadowColor='rgba(0,0,0,.14)';g.shadowBlur=22;g.shadowOffsetY=8;g.fillStyle='#fff';R2(bx,by,bw,210,22);g.restore();g.fillStyle=bad?'#d6322b':'#17715a';R2(bx,by,bw,12,6);g.font='bold 74px Arial, Helvetica, sans-serif';g.fillText(String(v),bx+bw/2,by+120);g.fillStyle='#333';g.font='26px Arial, Helvetica, sans-serif';g.fillText(l,bx+bw/2,by+170)});
g.fillStyle='#667';g.font='24px Arial, Helvetica, sans-serif';g.fillText('Établi par '+FIC.emit+' · le '+new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}),W/2,H-130);pages.unshift(cc)}
pages.forEach((p,i)=>{const g=p.getContext('2d');g.textAlign='left';g.fillStyle='#777';g.font='20px Arial, Helvetica, sans-serif';g.fillText(R.title+' · '+R.lab+' · '+COMP,M,H-40);g.textAlign='right';g.fillText('Page '+(i+1)+' / '+pages.length,W-M,H-40)});
return pages}
function viewRp(m){
const s=S.rp||(S.rp={});s.k=s.k||'M';s.r=s.r||{};const t0=today();s.r.J=s.r.J||t0;s.r.S=s.r.S||rpMon(t0);s.r.M=s.r.M||t0.slice(0,7);s.r.A=s.r.A||t0.slice(0,4);
const k=s.k,ref=s.r[k],R=rpRange(k,ref);
const tb=el('div','tabs'),bk=el('button','chip','← QHSE');bk.onclick=()=>goto_('sst');tb.appendChild(bk);
const kt=el('div','tabs');RP_K.forEach(([q,l])=>{const b=el('button','chip'+(q===k?' on':''),l);b.onclick=()=>{s.k=q;render()};kt.appendChild(b)});
const nav=el('div','tabs'),pv=el('button','chip','◀'),nx=el('button','chip','▶'),lb=el('span',null,R.lab);lb.style.cssText='flex:1;text-align:center;align-self:center;font-weight:600';
pv.onclick=()=>{s.r[k]=rpShift(k,ref,-1);render()};nx.onclick=()=>{s.r[k]=rpShift(k,ref,1);render()};nav.append(pv,lb,nx);
m.append(tb,kt,nav,el('div','sub',R.title+' : indicateurs, événements, écarts, actions, permis, formations, détection, conformité, pression RIA, checklists et photos avant / après, prêt à envoyer en PDF.'));
const prev=el('div','fprev');let cur=null;const nm='Rapport-SST-'+R.file+'.pdf';
const mkb=async()=>{if(!cur)cur=await drawRapportP(k,ref);return mkPdf(cur)};
const mark=()=>{if(k==='J'){(rjDB().d[ref]=rjDB().d[ref]||{}).sent=1;save()}};
const row=el('div','row'),dl=el('button','btn pri','⬇ Télécharger PDF');dl.onclick=async()=>{const bl=await mkb(),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=nm;document.body.appendChild(a);a.click();a.remove();mark()};row.appendChild(dl);
if(navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'])],'a.pdf',{type:'application/pdf'})]})){const b=el('button','btn','📤 Partager le PDF');b.onclick=async()=>{try{await navigator.share({files:[new File([await mkb()],nm,{type:'application/pdf'})]});mark()}catch(_){}};row.appendChild(b)}
if(k==='J'){const e=el('button','btn','✏️ Compléter le jour');e.onclick=()=>rjDlg(ref);row.appendChild(e);const w=el('button','btn','💬 Texte WhatsApp');w.onclick=()=>{mark();shareIt(rjTxt(ref))};row.appendChild(w)}
m.append(row,el('div','sec','Aperçu'),prev);
drawRapportP(k,ref).then(p=>{cur=p;prev.innerHTML='';p.forEach(c=>{c.className='fpg';prev.appendChild(c)})})}
