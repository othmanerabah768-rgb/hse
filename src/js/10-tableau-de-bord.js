/* ===== tableau de bord ===== */
const MS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const NSV='http://www.w3.org/2000/svg';
const sv=(g,a,x)=>{const e=document.createElementNS(NSV,g);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e};
const pct=(a,b)=>b?Math.round(100*a/b):0;
const mths=n=>{const d=new Date(),r=[];for(let i=n-1;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,1);r.push(x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0'))}return r};
function chartMonths(n,all){
const M=mths(n),W=340,H=160,L=26,B=22,T=14,pw=(W-L)/n;
const A=M.map(k=>all.filter(x=>(x.date||'').slice(0,7)===k).length),C=M.map(k=>all.filter(x=>x.st==='done'&&(x.dd||'').slice(0,7)===k).length);
const mx=Math.max(1,...A,...C),s=sv('svg',{viewBox:'0 0 '+W+' '+H,width:'100%',role:'img','aria-label':'Éléments créés et réalisés par mois'});
const y=v=>T+(H-T-B)*(1-v/mx);
[0,mx].forEach(v=>{s.appendChild(sv('line',{x1:L,x2:W,y1:y(v),y2:y(v),stroke:'var(--line)'}));s.appendChild(sv('text',{x:L-5,y:y(v)+4,'text-anchor':'end',fill:'var(--mute)','font-size':10},v))});
const bw=Math.min(14,pw/2-2);
M.forEach((k,i)=>{const cx=L+pw*i+pw/2;
[[A[i],cx-bw-1,'var(--c2)'],[C[i],cx+1,'var(--acc)']].forEach(([v,x,c])=>{s.appendChild(sv('rect',{x,y:y(v),width:bw,height:(H-T-B)*v/mx,rx:2,fill:c}));if(v)s.appendChild(sv('text',{x:x+bw/2,y:y(v)-3,'text-anchor':'middle',fill:'var(--ink)','font-size':10},v))});
s.appendChild(sv('text',{x:cx,y:H-6,'text-anchor':'middle',fill:'var(--mute)','font-size':n>8?9:10},MS[+k.slice(5)-1]))});
return s}
function chartH(rows,label){
const W=340,rh=26,H=Math.max(rh,rows.length*rh),LW=134,mx=Math.max(1,...rows.map(r=>r.v)),s=sv('svg',{viewBox:'0 0 '+W+' '+H,width:'100%',role:'img','aria-label':label});
rows.forEach((r,i)=>{const y=i*rh,w=r.v?Math.max(3,(W-LW-34)*r.v/mx):0;
s.appendChild(sv('text',{x:0,y:y+17,fill:'var(--ink)','font-size':12},r.l.length>21?r.l.slice(0,20)+'…':r.l));
s.appendChild(sv('rect',{x:LW,y:y+5,width:w,height:14,rx:3,fill:r.c||'var(--acc)'}));
s.appendChild(sv('text',{x:LW+w+6,y:y+17,fill:'var(--ink)','font-size':12,'font-weight':600},r.v))});
return s}
function spark(vals){
const W=84,H=34,s=sv('svg',{viewBox:'0 0 '+W+' '+H,width:W,height:H,role:'img','aria-label':'Évolution de la pression'});
if(vals.length<2)return s;
const mn=Math.min(2.5,...vals)-.3,mx=Math.max(2.5,...vals)+.3,y=v=>H-3-(H-6)*(v-mn)/(mx-mn),x=i=>3+(W-6)*i/(vals.length-1);
s.appendChild(sv('line',{x1:0,x2:W,y1:y(2.5),y2:y(2.5),stroke:'var(--warn)','stroke-dasharray':'3 3'}));
s.appendChild(sv('polyline',{points:vals.map((v,i)=>x(i)+','+y(v)).join(' '),fill:'none',stroke:'var(--acc)','stroke-width':2,'stroke-linejoin':'round'}));
const lv=vals[vals.length-1];s.appendChild(sv('circle',{cx:x(vals.length-1),cy:y(lv),r:3.2,fill:lv<2.5?'var(--warn)':'var(--acc)'}));return s}
function stack(parts){const T=parts.reduce((a,p)=>a+p.v,0)||1,b=el('div','stk');parts.forEach(p=>{if(!p.v)return;const d=el('div',null,p.v);d.style.cssText='width:'+(100*p.v/T)+'%;background:'+p.c+';color:'+(p.t||'#fff');b.appendChild(d)});return b}
const legend=a=>{const d=el('div','lg');a.forEach(([c,t])=>{const s=el('span');const i=el('i');i.style.background=c;s.append(i,t);d.appendChild(s)});return d};
const card=(title,right)=>{const c=el('div','card'),h=el('div','hd');h.appendChild(el('h3',null,title));if(right)h.appendChild(right);c.appendChild(h);return c};
const goto_=v=>{if(v==='iso')return acAlf();view=v;render();scrollTo(0,0)};
function viewDh(m){
const s=S.dh,t=today(),cm=t.slice(0,7),day=+t.slice(8);
const all=[...db.ec,...db.am],ope=db.ec.filter(x=>x.st!=='done');
const nOpen=all.filter(x=>x.st!=='done').length,nDone=all.length-nOpen,nLate=all.filter(late).length;
const ckd=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length,ckLate=rjDX()>=25&&ckd<CKN.length;
const dl=all.filter(x=>x.st==='done'&&x.date&&x.dd).map(x=>(PD(x.dd)-PD(x.date))/864e5).filter(n=>n>=0);
const avg=dl.length?Math.round(dl.reduce((a,b)=>a+b,0)/dl.length):null;
const K=(n,l,sb,bad,v)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',n),el('div','l',l),el('div','ks',sb));c.onclick=()=>goto_(v);return c};
const kp=el('div','kpis');
kp.append(K(ope.length,'Écarts ouverts',(ope.filter(x=>gr(x)===1).length?ope.filter(x=>gr(x)===1).length+' en priorité 1 · ':'')+db.ec.length+' au total',ope.some(x=>gr(x)===1),'ec'),
K(nLate,'Actions en retard',nLate?'à traiter en priorité':'aucune',nLate>0,'pl'),
K(all.length?pct(nDone,all.length)+' %':'—','Taux de réalisation',nDone+' / '+all.length+(avg!=null?' · '+avg+' j en moyenne':''),false,'pl'),
K(ckd+' / '+CKN.length,'Checklists du mois',ckLate?'à terminer avant la fin du mois':'faites ce mois-ci',ckLate,'ck'));
m.appendChild(kp);
m.appendChild(el('div','dgh','🔔 À faire'));
/* à traiter */
const A=[],add=(n,tx,v,u,ic)=>{if(n>0)A.push({n,tx,v,u,ic})};
const cyc=k=>db.mat.filter(x=>st(x).k===k).length;
add(ope.filter(x=>gr(x)===1).length,'écart(s) P1 urgent(s) ouvert(s)','ec',1,'🚨');
add(nLate,'action(s) en retard','pl',1,'⏰');
add(REF.map((_,i)=>nextPr(i).L).filter(L=>L&&L.v<2.5).length,'RIA sous 2,5 bar à la dernière mesure','pr',1,'💧');
add(REF.filter((_,i)=>nextPr(i).d<=t).length,'mesure(s) de pression à faire','pr',0,'💧');
add(cyc('rempl'),'extincteur(s) à remplacer','cv',1,'🧯');
add(cyc('reep'),'réépreuve(s) CO2 à faire','cv',1,'🧪');
add(cyc('soon'),'échéance(s) dans moins de 6 mois','cv',0,'📅');
add(ope.filter(x=>!x.resp).length,'écart(s) ouvert(s) sans responsable','ec',0,'👤');
add(ckLate?CKN.length-ckd:0,'checklist(s) à finir ce mois','ck',1,'✅');
A.sort((a,b)=>b.u-a.u);
const ca=el('div','card dtodo'),th=el('div','dth');th.append(el('b',null,'À faire maintenant'),el('span','dtc'+(A.some(a=>a.u)?' u':''),A.length?A.length+(A.length>1?' points':' point'):'0'));ca.appendChild(th);
if(!A.length)ca.appendChild(el('div','allok','✔ Rien d’urgent pour le moment. Bravo !'));
(s.allTodo?A:A.slice(0,3)).forEach(a=>{const r=el('div','dtr'+(a.u?' u':'')),ic=el('span','dti',a.ic),tx=el('span','dtx',a.tx),n=el('b','dtn',String(a.n)),ch=el('span','dch','›');r.append(ic,tx,n,ch);r.onclick=()=>goto_(a.v);ca.appendChild(r)});
if(A.length>3){const mb=el('button','btn sm',s.allTodo?'Réduire ▴':'Voir tout ('+A.length+') ▾');mb.style.cssText='margin:8px auto 2px;display:block';mb.onclick=()=>{s.allTodo=!s.allTodo;render()};ca.appendChild(mb)}
m.appendChild(ca);
m.appendChild(el('div','dgh','📈 Suivi du mois'));
/* checklists : anneau + barres par zone */
{const rc=card('Checklists du mois'),pc=pct(ckd,CKN.length),R=40,C=2*Math.PI*R,sv0=sv('svg',{viewBox:'0 0 100 100',width:96,height:96,role:'img','aria-label':pc+' % des checklists faites'});
sv0.appendChild(sv('circle',{cx:50,cy:50,r:R,fill:'none',stroke:'var(--soft)','stroke-width':10}));
sv0.appendChild(sv('circle',{cx:50,cy:50,r:R,fill:'none',stroke:'var(--acc)','stroke-width':10,'stroke-linecap':'round','stroke-dasharray':(C*pc/100)+' '+C,transform:'rotate(-90 50 50)'}));
sv0.appendChild(sv('text',{x:50,y:56,'text-anchor':'middle','font-size':20,'font-weight':700,fill:'var(--ink)'},pc+'%'));
const rg=el('div','ring'),zs=el('div','zs');rg.append(sv0,zs);
for(let i=0;i<CKN.length;i++){const key=cm+'|'+i,cd=(db.cd||{})[key]||{},Q=reqOf(i,key),V=Q.filter(u=>cd[u]).length,T=Q.length,p=(db.ck||{})[key]?100:pct(V,T),r=el('div','zbar'),tr=el('span','tr'),bar=el('i');bar.style.width=p+'%';bar.style.background=p>=100?'var(--ok)':p>=50?'var(--acc)':p>0?'var(--p2)':'transparent';r.style.cursor='pointer';r.onclick=()=>{S.cz={i,key};view='cz';render();scrollTo(0,0)};tr.appendChild(bar);r.append(el('span',null,CKN[i]),tr,el('span',null,p+'%'));zs.appendChild(r)}
rc.appendChild(rg);m.appendChild(rc)}
/* analyse des écarts : un seul bloc à onglets */
{const cz0={},sc={},tc={};ope.forEach(x=>{const z=x.z||'Sans zone';cz0[z]=(cz0[z]||0)+1});
db.ec.forEach(x=>{const z=(x.src||'Non précisée').replace(/^Checklist /,'Check. ');sc[z]=(sc[z]||0)+1;const q=x.mu?db.mat.find(a=>a.u===x.mu):null;const l=q?q.t:(x.m?x.m.replace(/\s*n°.*$/,''):'Hors matériel');tc[l]=(tc[l]||0)+1});
const top=(o,c)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([l,v])=>({l,v,c}));
const TABS=[['zone','📍 Zones'],['prio','🚦 Priorité'],['src','🔎 Source'],['mat','🧯 Matériel']];
const sg=el('div','seg');const body=el('div','anb');const ca2=card('Analyse des écarts',null);
const draw=()=>{body.innerHTML='';[...sg.children].forEach((b,i)=>b.classList.toggle('on',TABS[i][0]===s.an));
if(s.an==='zone'){const zs=[...new Set([...ZONES.filter(z=>z!=='Non classé'),...ope.map(x=>x.z).filter(Boolean)])],cn=z=>ope.filter(x=>x.z===z).length,mx=Math.max(1,...zs.map(cn)),g=el('div','heat');
body.appendChild(el('div','meta','Écarts ouverts par zone — plus la case est rouge, plus il y en a.'));
zs.forEach(z=>{const n=cn(z),c=el('div');c.style.background=n?'color-mix(in srgb,var(--p1) '+Math.round(15+60*n/mx)+'%,var(--card))':'var(--card)';c.append(el('b',null,String(n)),document.createTextNode(z));c.style.cursor='pointer';c.onclick=()=>goto_('ec');g.appendChild(c)});body.appendChild(g)}
else if(s.an==='prio'){if(!ope.length){body.appendChild(el('div','allok','✔ Aucun écart ouvert.'));return}body.appendChild(el('div','meta','Écarts ouverts par priorité'));body.appendChild(chartH([['P1 · Urgente',1,'var(--p1)'],['P2 · Importante',2,'var(--p2)'],['P3 · Faible',3,'var(--p3)'],['Non définie',0,'var(--mute)']].map(([l,g,c])=>({l,v:ope.filter(x=>gr(x)===g).length,c})),'Écarts ouverts par priorité'))}
else{const r=s.an==='src'?top(sc,'var(--c2)'):top(tc,'var(--c2)');body.appendChild(el('div','meta',s.an==='src'?'D’où viennent les écarts (tous)':'Types de matériel les plus concernés (tous)'));if(r.length)body.appendChild(chartH(r,s.an==='src'?'Écarts par source':'Écarts par type de matériel'));else body.appendChild(el('div','meta','Aucun écart enregistré.'))}};
s.an=s.an||'zone';TABS.forEach(([k,l])=>{const b=el('button',null,l);b.onclick=()=>{s.an=k;draw()};sg.appendChild(b)});
ca2.querySelector('.hd').after(sg);ca2.appendChild(body);m.appendChild(ca2);draw()}
/* évolution mensuelle */
const seg=el('div','seg');[3,6,12].forEach(n=>{const b=el('button',s.n===n?'on':'',n+' mois');b.onclick=()=>{s.n=n;render()};seg.appendChild(b)});
const cm2=card('Évolution mensuelle',seg);
cm2.append(legend([['var(--c2)','Créés'],['var(--acc)','Réalisés']]),chartMonths(s.n,all));
m.appendChild(cm2);
/* plan d'action */
const cp=card('Plan d’action'),op=all.filter(x=>x.st!=='done');
const nc=op.filter(x=>x.typ==='Corrective').length,np=op.filter(x=>x.typ==='Préventive').length,nu=op.length-nc-np;
if(op.length){cp.append(legend([['var(--warn)','Corrective'],['var(--acc)','Préventive'],['var(--mute)','Non définie']]),stack([{v:nc,c:'var(--warn)',t:'#fff'},{v:np,c:'var(--acc)',t:'var(--accink)'},{v:nu,c:'var(--mute)',t:'var(--card)'}]));
cp.appendChild(el('div','meta',op.length+' en cours · '+nLate+' en retard · '+op.filter(x=>!x.ech).length+' sans échéance'))}
else cp.appendChild(el('div','meta','Aucune action en cours.'));
cp.onclick=()=>goto_('pl');cp.style.cursor='pointer';m.appendChild(cp);
/* comparaison avec le mois précédent */
{const pv=(()=>{const d=new Date(+cm.slice(0,4),+cm.slice(5)-1-1,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')})(),inM=(s,k)=>(s||'').slice(0,7)===k;
const rows=[['Écarts créés',db.ec.filter(x=>inM(x.date,cm)).length,db.ec.filter(x=>inM(x.date,pv)).length,1],['Écarts clôturés',db.ec.filter(x=>x.st==='done'&&inM(x.dd,cm)).length,db.ec.filter(x=>x.st==='done'&&inM(x.dd,pv)).length,0],['Améliorations créées',db.am.filter(x=>inM(x.date,cm)).length,db.am.filter(x=>inM(x.date,pv)).length,0],['Mesures de pression',(db.pr||[]).filter(x=>inM(x.d,cm)).length,(db.pr||[]).filter(x=>inM(x.d,pv)).length,0]];
const cc=card('Ce mois vs mois dernier'),g=el('div','cmp');
g.append(el('b',null,''),el('b',null,mlab(cm).split(' ')[0]),el('b',null,mlab(pv).split(' ')[0]));
rows.forEach(([l,a,b,badUp])=>{g.append(el('span',null,l),el('span','d'+(a>b?(badUp?' up':' dn'):a<b?(badUp?' dn':' up'):''),String(a)+(a>b?' ↑':a<b?' ↓':'')),el('span',null,String(b)))});
cc.appendChild(g);m.appendChild(cc)}
m.appendChild(el('div','dgh','🧯 Pression et parc'));
/* pression RIA */
const cr=card('Pression RIA (seuil 2,5 bar)');cr.appendChild(legend([['var(--acc)','Mesures'],['var(--warn)','Seuil 2,5 bar']]));
REF.forEach((r,i)=>{const ms=(db.pr||[]).filter(x=>x.s===i).sort((a,b)=>prK(a).localeCompare(prK(b))),L=ms[ms.length-1];
const row=el('div','prow'),lf=el('div');lf.appendChild(el('b',null,r.n));
lf.appendChild(el('div','meta',L?frs(L.d)+' · '+(L.p===MA?'matin':'après-midi'):'Aucune mesure'));
const rt=el('div');rt.style.cssText='display:flex;align-items:center;gap:10px';
if(L)rt.appendChild(el('span','pv'+(L.v<2.5?' low':''),String(L.v).replace('.',',')+' bar'));
rt.appendChild(spark(ms.slice(-10).map(x=>x.v)));row.append(lf,rt);cr.appendChild(row)});
cr.onclick=()=>goto_('pr');cr.style.cursor='pointer';m.appendChild(cr);
/* parc matériel */
const cmat=card('Parc de matériel'),ext=db.mat.filter(x=>x.c==='Extincteur'),conf=ext.filter(x=>{const k=st(x).k;return k==='ok'||k==='soon'}).length,soon=ext.filter(x=>st(x).k==='soon').length;
const cn=el('div','cnt');[['Extincteurs',ext.length],['RIA',db.mat.filter(x=>x.c==='RIA').length],['PIA',db.mat.filter(x=>x.c==='PIA').length]].forEach(([l,n])=>{const d=el('div');d.append(el('b',null,n),el('span',null,l));cn.appendChild(d)});
const pg=el('div','prog'),pi=el('i');pi.style.width=pct(conf,ext.length)+'%';pg.appendChild(pi);
cmat.append(cn,el('div','meta','Extincteurs en règle : '+conf+' / '+ext.length+' ('+pct(conf,ext.length)+' %)'+(soon?' · dont '+soon+' à échéance dans moins de 6 mois':'')),pg);
[['Extincteurs par type','Extincteur'],['RIA par type','RIA'],['PIA par type','PIA']].forEach(([h,c])=>{
const cc={};db.mat.filter(x=>x.c===c).forEach(x=>{const k=x.t||'Type non précisé';cc[k]=(cc[k]||0)+1});
const es=Object.entries(cc).sort((a,b)=>a[0].localeCompare(b[0],'fr',{numeric:true}));if(!es.length)return;
cmat.appendChild(el('div','th2',h));const g=el('div','tl');es.forEach(([k,n])=>{g.append(el('span',null,k),el('b',null,n))});cmat.appendChild(g)});
cmat.onclick=()=>goto_('cv');cmat.style.cursor='pointer';m.appendChild(cmat)}
/* checklists détaillées + schémas */
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-3);
function ensureIds(){db.cd=db.cd||{};{const d0=mkC8();db.c8=db.c8||{};['arm','mou','hp'].forEach(k=>{if(!Array.isArray(db.c8[k])||!db.c8[k].length)db.c8[k]=d0[k]});['arm','mou','hp'].forEach(k=>db.c8[k].forEach(a=>{if(a.z==null)a.z=C8Z[a.u]||''}))}db.who=db.who||{};db.mat.forEach(x=>{if(!x.u)x.u=uid();if(x.c==='RIA'&&/^RIA\s*33\/(29|31|32)$/.test(x.t||''))x.t='RIA 33/30'})}
