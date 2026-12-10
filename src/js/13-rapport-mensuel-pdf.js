/* ===== rapport mensuel PDF ===== */
async function drawRapport(mo){
const W=1240,H=1754,M=70,CW=W-2*M,logo=await imgOf(LOGO),pages=[];let c,x,y;
const np=()=>{c=document.createElement('canvas');c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#111';x.strokeStyle='#111';pages.push(c);y=M};
const F=(sz,st)=>{x.font=(st?st+' ':'')+sz+'px Arial, Helvetica, sans-serif'};
const wrap=(tx,w)=>{const out=[];String(tx||'').split('\n').forEach(p=>{let l='';p.split(/\s+/).filter(Boolean).forEach(wd=>{const t=l?l+' '+wd:wd;if(x.measureText(t).width>w&&l){out.push(l);l=wd}else l=t});out.push(l)});return out};
const need=h=>{if(y+h>H-100)np()};
const sec=tx=>{need(110);y+=26;F(32,'bold');x.fillStyle='#17715a';x.fillText(tx,M,y+30);x.fillStyle='#111';x.fillRect(M,y+42,CW,3);y+=66};
const kpis=L=>{const n=4,g=16,w=(CW-g*(n-1))/n,rows=Math.ceil(L.length/n);need(rows*120);L.forEach(([v,l,bad],i)=>{const bx=M+(i%n)*(w+g),by=y+Math.floor(i/n)*128;x.fillStyle=bad?'#fdebe3':'#eef4f2';x.fillRect(bx,by,w,112);x.fillStyle=bad?'#b84a12':'#111';F(46,'bold');x.fillText(String(v),bx+16,by+55);x.fillStyle='#444';F(20);wrap(l,w-28).slice(0,2).forEach((s,k)=>x.fillText(s,bx+16,by+82+k*22))});x.fillStyle='#111';y+=rows*128+4};
const table=(cols,rows,empty)=>{
const tw=cols.reduce((s,k)=>s+k.w,0),cw=cols.map(k=>k.w/tw*CW);
const head=()=>{need(60);x.fillStyle='#e6ece9';x.fillRect(M,y,CW,44);x.fillStyle='#111';F(20,'bold');let px=M;cols.forEach((k,i)=>{x.fillText(k.h,px+8,y+29);px+=cw[i]});y+=44};
if(!rows.length){F(22);x.fillStyle='#666';x.fillText(empty||'Aucun élément.',M+8,y+30);x.fillStyle='#111';y+=50;return}
head();rows.forEach((r,ri)=>{F(20);const ls=r.map((v,i)=>wrap(v,cw[i]-14)),n=Math.min(6,Math.max(...ls.map(a=>a.length))),h=n*26+16;
if(y+h>H-100){np();head()}
if(ri%2){x.fillStyle='#f6f8f7';x.fillRect(M,y,CW,h);x.fillStyle='#111'}
F(20);let px=M;ls.forEach((a,i)=>{a.slice(0,6).forEach((s,k)=>x.fillText(s,px+8,y+30+k*26));px+=cw[i]});
x.fillStyle='#ccc';x.fillRect(M,y+h-1,CW,1);x.fillStyle='#111';y+=h});y+=10};
np();
if(logo){const k=Math.min(200/logo.width,110/logo.height);x.drawImage(logo,M,y,logo.width*k,logo.height*k)}
F(46,'bold');x.fillText('Rapport mensuel SST',M+240,y+48);F(28);x.fillText(COMP+' · '+mlab(mo),M+240,y+90);x.fillStyle='#555';F(22);x.fillText('Établi par '+FIC.emit+' · le '+PD(today()).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}),M+240,y+124);x.fillStyle='#111';y+=150;
const inM=s=>(s||'').slice(0,7)===mo,gp=g=>g?'P'+g:'—';
const ecC=db.ec.filter(e=>inM(e.date)),ecD=db.ec.filter(e=>e.st==='done'&&inM(e.dd)),ecO=db.ec.filter(e=>e.st!=='done'),amC=db.am.filter(e=>inM(e.date)),amD=db.am.filter(e=>e.st==='done'&&inM(e.dd)),amO=db.am.filter(e=>e.st!=='done');
const lt=[...ecO,...amO].filter(late),ckD=CKN.filter((_,i)=>(db.ck||{})[mo+'|'+i]).length,prm=(db.pr||[]).filter(r=>inM(r.d)),lo=prm.filter(r=>r.v<2.5);
const cv=db.mat.filter(q=>st(q).k==='rempl').length,rp=db.mat.filter(q=>st(q).k==='reep').length,fs=db.ec.filter(e=>e.fi&&inM(e.date)).length;
sec('Indicateurs du mois');
kpis([[ecC.length,'Écarts créés ce mois'],[ecD.length,'Écarts clôturés ce mois'],[ecO.length,'Écarts ouverts à ce jour',ecO.length>0],[lt.length,'Actions en retard',lt.length>0],
[amC.length,'Améliorations créées'],[amD.length,'Améliorations réalisées'],[amO.length,'Améliorations ouvertes'],[fs,'Fiches d’enquête SST'],
[ckD+' / '+CKN.length,'Checklists faites',ckD<CKN.length],[prm.length,'Mesures de pression RIA'],[c8Sum(mo).arm,'Armoires non conformes',c8Sum(mo).arm>0],[c8Sum(mo).mou,'Chariots à mousse NC',c8Sum(mo).mou>0],[c8Sum(mo).hp,'Score haute pression'],[lo.length,'Mesures sous 2,5 bar',lo.length>0],[cv+' / '+rp,'Extincteurs : à remplacer / réépreuve',cv>0]]);
const stx=e=>e.st==='done'?'Réalisé'+(e.dd?' le '+MD(e.dd):''):'En cours'+(e.ech?' (éch. '+MD(e.ech)+')':'');
const srt=a=>a.slice().sort((p,q)=>(gr(p)||4)-(gr(q)||4));
const mt=e=>[e.z,e.m||e.mo].filter(Boolean).join(' · ');
sec('Écarts créés ce mois ('+ecC.length+')');
table([{h:'N°',w:9},{h:'Date',w:10},{h:'Zone / matériel',w:22},{h:'Description',w:34},{h:'Prio',w:6},{h:'Statut',w:19}],srt(ecC).map(e=>[e.id,MD(e.date),mt(e),e.desc||'',gp(gr(e)),stx(e)]),'Aucun écart créé ce mois.');
const old=ecO.filter(e=>!inM(e.date));
sec('Écarts encore ouverts, créés avant ce mois ('+old.length+')');
table([{h:'N°',w:9},{h:'Date',w:10},{h:'Zone / matériel',w:22},{h:'Description',w:34},{h:'Prio',w:6},{h:'Échéance / resp.',w:19}],srt(old).map(e=>[e.id,MD(e.date),mt(e),e.desc||'',gp(gr(e)),[e.ech&&MD(e.ech),e.resp].filter(Boolean).join(' · ')]),'Aucun.');
sec('Améliorations créées ce mois ('+amC.length+')');
table([{h:'N°',w:9},{h:'Date',w:10},{h:'Zone',w:18},{h:'Description',w:38},{h:'Statut',w:25}],amC.map(e=>[e.id,MD(e.date),e.z||'',e.desc||'',stx(e)]),'Aucune amélioration créée ce mois.');
sec('Checklists mensuelles');
table([{h:'Zone',w:34},{h:'Statut',w:24},{h:'Fait par',w:16},{h:'Vérifiés',w:13},{h:'Non conf.',w:13}],CKN.map((n,i)=>{const k=mo+'|'+i,ck=(db.ck||{})[k],cd=db.cd[k]||{};return [n,ck?'Faite le '+MD(ck.d):'Non faite',db.who[k]||'',i<8?Object.keys(cd).length+' / '+reqOf(i,k).length:'—',i<8?String(Object.values(cd).filter(r=>r.s==='NC').length):'—']}));
sec('Pression RIA');
table([{h:'Zone',w:26},{h:'Mesures',w:12},{h:'Moyenne',w:14},{h:'Min / max',w:16},{h:'Sous 2,5 bar',w:14},{h:'Manquantes',w:18}],REF.map((r,i)=>{const ms=prMonth(i,mo),v=ms.map(q=>q.v);return [r.n,String(ms.length),v.length?(v.reduce((a,b)=>a+b,0)/v.length).toFixed(2)+' bar':'—',v.length?Math.min(...v)+' / '+Math.max(...v):'—',String(ms.filter(q=>q.v<2.5).length),String(prMissing(i,mo).length)]}));
/* comparaison */
sec('Comparaison avec le mois précédent');
{const [yy,m0]=mo.split('-').map(Number),d0=new Date(yy,m0-2,1),pm=d0.getFullYear()+'-'+String(d0.getMonth()+1).padStart(2,'0'),inP=s=>(s||'').slice(0,7)===pm,prP=(db.pr||[]).filter(r=>inP(r.d));
const CR=[['Écarts créés',ecC.length,db.ec.filter(e=>inP(e.date)).length],['Écarts clôturés',ecD.length,db.ec.filter(e=>e.st==='done'&&inP(e.dd)).length],['Améliorations créées',amC.length,db.am.filter(e=>inP(e.date)).length],['Améliorations réalisées',amD.length,db.am.filter(e=>e.st==='done'&&inP(e.dd)).length],['Checklists faites',ckD,CKN.filter((_,i)=>(db.ck||{})[pm+'|'+i]).length],['Mesures sous 2,5 bar',lo.length,prP.filter(r=>r.v<2.5).length]];
const ev=(a,b)=>a>b?'▲ +'+(a-b):a<b?'▼ −'+(b-a):'= 0';
table([{h:'Indicateur',w:38},{h:mlab(mo),w:20},{h:mlab(pm),w:20},{h:'Évolution',w:22}],CR.map(([l,a,b])=>[l,String(a),String(b),ev(a,b)]));
need(CR.length*50+50);F(22,'bold');x.fillStyle='#111';x.fillText('Ce mois (vert) · mois précédent (gris)',M,y+22);y+=40;
CR.forEach(([l,a,b])=>{const mx=Math.max(1,a,b),bw=CW-380;F(19);x.fillStyle='#111';x.fillText(l,M,y+20);x.fillStyle='#bbb';x.fillRect(M+340,y+2,bw*b/mx,16);x.fillStyle='#17715a';x.fillRect(M+340,y+20,bw*a/mx,16);x.fillStyle='#111';F(16);x.fillText(String(b),M+346+bw*b/mx,y+15);x.fillText(String(a),M+346+bw*a/mx,y+33);y+=50});y+=10}
/* graphiques */
sec('Graphiques');
{need(320);F(24,'bold');x.fillText('Pression RIA par zone (bar)',M,y+24);y+=44;const cw2=(CW-30)/2,ch=230;
REF.forEach((r,i)=>{if(i%2===0)need(ch+60);const bx=M+(i%2)*(cw2+30),by=y;x.strokeStyle='#999';x.lineWidth=1;x.strokeRect(bx,by+28,cw2,ch-40);F(19,'bold');x.fillStyle='#111';x.fillText(r.n,bx,by+18);
const ms=prMonth(i,mo),mn=0,mx=Math.max(4,...ms.map(q=>q.v)+0===0?[4]:ms.map(q=>q.v))+0.5,X=k=>bx+20+(ms.length<2?cw2/2-20:k*(cw2-40)/(ms.length-1)),Y=v=>by+28+(ch-40)*(1-(v-mn)/(mx-mn));
x.setLineDash([6,6]);x.strokeStyle='#c0392b';x.beginPath();x.moveTo(bx,Y(2.5));x.lineTo(bx+cw2,Y(2.5));x.stroke();x.setLineDash([]);F(15);x.fillStyle='#c0392b';x.fillText('2,5',bx+cw2-30,Y(2.5)-4);
if(!ms.length){x.fillStyle='#777';F(18);x.fillText('Aucune mesure',bx+20,by+70)}else{x.strokeStyle='#17715a';x.lineWidth=3;x.beginPath();ms.forEach((q,k)=>k?x.lineTo(X(k),Y(q.v)):x.moveTo(X(k),Y(q.v)));x.stroke();ms.forEach((q,k)=>{x.fillStyle=q.v<2.5?'#c0392b':'#17715a';x.beginPath();x.arc(X(k),Y(q.v),5,0,7);x.fill()})}
x.lineWidth=1;x.fillStyle='#111';if(i%2===1||i===REF.length-1)y+=ch+20});
y+=10;need(70);F(24,'bold');x.fillText('Checklists : équipements vérifiés (%)',M,y+24);y+=44;
CKN.forEach((n,i)=>{need(46);const k=mo+'|'+i,cd=db.cd[k]||{},tot=i<8?reqOf(i,k).length:0,p=i<8?(tot?Object.keys(cd).length/tot:0):((db.ck||{})[k]?1:0);F(19);x.fillStyle='#111';{let nn=n;while(x.measureText(nn).width>360&&nn.length>3)nn=nn.slice(0,-2);x.fillText(nn===n?n:nn+'…',M,y+24)}x.fillStyle='#e6ece9';x.fillRect(M+380,y+6,CW-480,24);x.fillStyle=p>=1?'#17715a':'#e08a1e';x.fillRect(M+380,y+6,(CW-480)*p,24);x.fillStyle='#111';x.fillText(Math.round(p*100)+' %',M+CW-90,y+25);y+=40});x.strokeStyle='#111'}
/* couverture */
{const cc=document.createElement('canvas');cc.width=W;cc.height=H;const g=cc.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#17715a';g.fillRect(0,0,W,24);
if(logo){const k=Math.min(420/logo.width,220/logo.height);g.drawImage(logo,(W-logo.width*k)/2,200,logo.width*k,logo.height*k)}
g.textAlign='center';g.fillStyle='#111';g.font='bold 76px Arial, Helvetica, sans-serif';g.fillText('Rapport mensuel SST',W/2,620);g.font='46px Arial, Helvetica, sans-serif';g.fillText(mlab(mo),W/2,700);g.fillStyle='#555';g.font='26px Arial, Helvetica, sans-serif';g.fillText('Imacab · Réf. RM-'+mo,W/2,760);
[[ecC.length,'Écarts créés'],[ecO.length,'Écarts ouverts'],[ckD+' / '+CKN.length,'Checklists faites']].forEach(([v,l],i)=>{const bw=330,bx=M+i*(bw+(CW-3*bw)/2),by=900;g.fillStyle='#eef4f2';g.fillRect(bx,by,bw,200);g.fillStyle='#17715a';g.font='bold 80px Arial, Helvetica, sans-serif';g.fillText(String(v),bx+bw/2,by+110);g.fillStyle='#111';g.font='26px Arial, Helvetica, sans-serif';g.fillText(l,bx+bw/2,by+160)});
g.fillStyle='#555';g.font='24px Arial, Helvetica, sans-serif';g.fillText('Établi par '+FIC.emit+' · le '+new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}),W/2,H-120);pages.unshift(cc)}
pages.forEach((p,i)=>{const g=p.getContext('2d');g.fillStyle='#777';g.font='20px Arial, Helvetica, sans-serif';g.fillText('Rapport mensuel SST · '+mlab(mo)+' · '+COMP,M,H-40);g.textAlign='right';g.fillText('Page '+(i+1)+' / '+pages.length,W-M,H-40)});
return pages}
