/* ===== interactivité v68 ===== */
function confetti(){
if(typeof animOn==='function'&&!animOn())return;const w=el('div','cfw'),C=['#ffd23f','#ff7a30','#2383e2','#17c37b','#ff4d8d','#8a5cf6'];
for(let i=0;i<46;i++){const p=el('i');p.style.left=Math.random()*100+'%';p.style.background=C[i%C.length];p.style.animationDelay=Math.random()*.5+'s';p.style.animationDuration=1.6+Math.random()*1.2+'s';p.style.setProperty('--dx',(Math.random()*160-80)+'px');w.appendChild(p)}
document.body.appendChild(w);setTimeout(()=>w.remove(),3200)}
function dupEc(k,x){
const o=Object.assign({},x);['id','dd','p2','fi','ckk','mu_','evt'].forEach(q=>delete o[q]);o.date=today();o.st='open';o.ech='';if(!o.p1)delete o.p1;
db.s[k]++;o.id=(k==='ec'?'ECA-':'AME-')+String(db.s[k]).padStart(3,'0');db[k].unshift(o);save();render();toast('تنسخ ✔ '+o.id);trForm(k,o)}
function cmpDlg(x){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='';d.appendChild(el('h2',null,'Avant / Après · '+x.id));
const w=el('div','cmpw'),a=el('img'),b=el('img'),bw=el('div','cmpa'),hd=el('span','cmph');a.src=x.p2;b.src=x.p1;a.alt='Après';b.alt='Avant';bw.appendChild(b);w.append(a,bw,hd);
const r=el('input');r.type='range';r.min=0;r.max=100;r.value=50;const set=v=>{bw.style.width=v+'%';hd.style.left=v+'%'};r.oninput=()=>set(r.value);set(50);
d.append(w,r,el('div','meta','◀ Avant · Après ▶ : glissez la barre'));const rw=el('div','row'),c=el('button','btn pri','Fermer');c.onclick=()=>d.close();rw.appendChild(c);d.appendChild(rw);if(!d.open)d.showModal()}
function plKanban(box,all,s){
box.innerHTML='';box.className='kan';
const rows=all.filter(([k,x])=>(!s.r||x.resp===s.r)&&(!s.t||x.typ===s.t)&&(!s.g||'P'+gr(x)===s.g)),col=x=>x.st==='done'?2:x.pg?1:0;
const mv=(x,to)=>{const f=col(x);if(to===0){x.st='open';x.dd='';x.pg=0}else if(to===1){x.st='open';x.dd='';x.pg=1}else{x.st='done';x.dd=today();x.pg=0;setTimeout(ossyWin,300)}save();render()};
[['À faire','#d9480f'],['En cours','#2383e2'],['Réalisé','#17715a']].forEach(([nm,cl],ci)=>{
const L=rows.filter(([k,x])=>col(x)===ci).sort((a,b)=>((gr(a[1])||4)-(gr(b[1])||4))||(a[1].ech||'9999').localeCompare(b[1].ech||'9999'));
const c=el('div','kc'),h=el('div','kh');h.style.borderColor=cl;h.append(el('b',null,nm),el('span','badge',String(L.length)));c.appendChild(h);
if(!L.length)c.appendChild(el('div','meta','—'));
L.slice(0,ci===2?15:99).forEach(([k,x])=>{const it=el('div','kcd'+(gr(x)?' p'+gr(x):'')),tp=el('div','kt');tp.append(el('b',null,x.id));if(gr(x))tp.appendChild(el('span','badge g'+gr(x),'P'+gr(x)));it.appendChild(tp);
it.appendChild(el('div',null,(x.act||x.desc||'').slice(0,90)));it.appendChild(el('div','meta'+(late(x)?' warn':''),[x.resp,x.ech&&'⏰ '+frs(x.ech)].filter(Boolean).join(' · ')||'—'));
const bt=el('div','kb');if(ci>0){const b=el('button','btn sm','◀');b.onclick=e=>{e.stopPropagation();mv(x,ci-1)};bt.appendChild(b)}if(ci<2){const b=el('button','btn sm pri','▶');b.onclick=e=>{e.stopPropagation();mv(x,ci+1)};bt.appendChild(b)}it.appendChild(bt);it.onclick=()=>trForm(k,x);c.appendChild(it)});
box.appendChild(c)})}
function prSpark(ms){
const L=ms.slice().sort((a,b)=>(a.d+a.p).localeCompare(b.d+b.p)).slice(-14);if(L.length<2)return null;
const W=300,H=74,mn=Math.min(1.5,...L.map(x=>x.v))-.1,mx=Math.max(3.5,...L.map(x=>x.v))+.1,X=i=>10+i*(W-20)/(L.length-1),Y=v=>H-8-(v-mn)/(mx-mn)*(H-16);
const pts=L.map((x,i)=>X(i)+','+Y(x.v)).join(' ');
const w=el('div','spk');w.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Courbe de pression"><line x1="0" x2="'+W+'" y1="'+Y(2.5)+'" y2="'+Y(2.5)+'" stroke="#d9480f" stroke-dasharray="4 4" stroke-width="1.2"/><text x="'+(W-4)+'" y="'+(Y(2.5)-3)+'" text-anchor="end" font-size="9" fill="#d9480f">2,5 bar</text><polyline points="'+pts+'" fill="none" stroke="var(--acc)" stroke-width="2.2" stroke-linejoin="round"/>'+L.map((x,i)=>'<circle cx="'+X(i)+'" cy="'+Y(x.v)+'" r="3.4" fill="'+(x.v<2.5?'#d9480f':'var(--acc)')+'"/>').join('')+'<text x="'+X(L.length-1)+'" y="'+(Y(L[L.length-1].v)-7)+'" text-anchor="end" font-size="10" font-weight="700" fill="currentColor">'+L[L.length-1].v+'</text></svg>';return w}
function mapDlg(){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='';d.appendChild(el('h2',null,'🗺 Carte par zones'));d.appendChild(el('div','meta','Schéma des zones (pas un plan à l’échelle). Rouge = à traiter · orange = à vérifier · vert = OK. Touchez une zone pour voir son matériel.'));
const E=matEntries(),Z={};E.forEach(en=>{const z=en.z||'Non classé',o=Z[z]=Z[z]||{n:0,bad:0,warn:0};o.n++;
if(en.k==='mat'){const k=st(en.x).k;if(k==='rempl'||k==='reep')o.bad++;else if(k==='soon'||k==='unk')o.warn++}else if(en.rec){if(en.rec.s==='NC')o.bad++}else o.warn++});
const oe={};db.ec.filter(x=>x.st!=='done').forEach(x=>{const z=x.z||'Non classé';oe[z]=(oe[z]||0)+1});
const g=el('div','zmap');Object.keys(Z).sort((a,b)=>Z[b].n-Z[a].n).forEach(z=>{const o=Z[z],c=el('button','zt '+(o.bad?'zb':o.warn?'zw':'zo'));c.type='button';c.style.flexGrow=Math.max(1,Math.min(4,Math.round(o.n/6)));
c.append(el('b',null,z),el('span',null,o.n+' équip.'+(o.bad?' · '+o.bad+' ⚠':o.warn?' · '+o.warn+' ?':' · ✔')));if(oe[z])c.appendChild(el('small',null,oe[z]+' écart(s) ouvert(s)'));
c.onclick=()=>{S.mat.z=z==='Non classé'?'':z;S.mat.n=0;S.mat.td=false;d.close();goto_('mat')};g.appendChild(c)});d.appendChild(g);
const rw=el('div','row'),c=el('button','btn pri','Fermer');c.onclick=()=>d.close();rw.appendChild(c);d.appendChild(rw);if(!d.open)d.showModal()}
