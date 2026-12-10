/* ===== remarques v69 ===== */
const hasRem=o=>!!o&&String(o).trim().toUpperCase()!=='RAS';
const remVal=ta=>ta.value.trim()||'RAS';
function remField(d,old){
d.appendChild(el('label',null,'Remarque (vide = RAS · Rien à signaler)'));const oi=el('textarea');oi.rows=2;oi.value=hasRem(old.o)?old.o:'';oi.placeholder='RAS';d.appendChild(oi);
const b=el('button','btn sm','RAS : Rien à signaler');b.type='button';b.style.marginTop='4px';b.onclick=()=>{oi.value=''};d.appendChild(b);return oi}
function rqItems(){
const L=[],rs=db.rs||{};
Object.keys(db.cd||{}).forEach(key=>{const i=key.split('|')[1];Object.entries(db.cd[key]||{}).forEach(([u,r])=>{if(!r||!hasRem(r.o))return;
let lb='',z='',mu='';const x=db.mat.find(a=>a.u===u);
if(x){lb=x.t+' n° '+x.n;z=x.z||'';mu=x.u}else{['arm','mou','hp'].forEach(kd=>{const a=((db.c8||{})[kd]||[]).find(q=>q.u===u);if(a){lb=kd==='arm'?'Armoire n° '+a.n:kd==='mou'?'Chariot à mousse '+a.e:'Haute pression';z=a.z||''}})}
L.push({id:'cd|'+key+'|'+u,t:r.o,src:(CKN[+i]||'Checklist')+' · '+lb,z,mu,m:lb,d:r.d||key.slice(0,7)+'-01'})})});
Object.keys(db.ck||{}).forEach(key=>{const r=db.ck[key];if(r&&!r.a&&hasRem(r.o)){const i=+key.split('|')[1];L.push({id:'ck|'+key,t:r.o,src:'Checklist · '+(CKN[i]||''),z:'',d:r.d||''})}});
(db.rq||[]).forEach(r=>L.push({id:'rq|'+r.id,t:r.t,src:'Remarque libre',z:'',d:r.d}));
return L.map(x=>Object.assign(x,{s:rs[x.id]||''})).sort((a,b)=>(b.d||'').localeCompare(a.d||''))}
function viewRq(m){
const f=S.rq=S.rq||{tab:'new'},tb=el('div','tabs'),bb=el('button','chip','← Checklists');bb.onclick=()=>goto_('ck');tb.appendChild(bb);m.appendChild(tb);
const A=rqItems(),nw=A.filter(x=>!x.s),dn=A.filter(x=>x.s);
m.appendChild(el('div','sub','Les remarques écrites dans les checklists arrivent ici. Classez chacune : écart, amélioration, tâche, ou sans suite. (Remarque vide = RAS, elle n’apparaît pas ici.)'));
const q=el('div','nq'),i=el('input'),ab=el('button','btn sm pri','Ajouter');i.placeholder='📝 Nouvelle remarque libre…';
const go=()=>{const v=i.value.trim();if(!v)return;(db.rq=db.rq||[]).unshift({id:uid(),t:v,d:today()});save();render()};ab.onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()};q.append(i,ab);m.appendChild(q);
const tabs=el('div','tabs');[['new','À trier ('+nw.length+')'],['done','Triées ('+dn.length+')']].forEach(([k,l])=>{const b=el('button','chip'+(f.tab===k?' on':''),l);b.onclick=()=>{f.tab=k;render()};tabs.appendChild(b)});m.appendChild(tabs);
const box=el('div','list');m.appendChild(box);const L=f.tab==='new'?nw:dn,mk=(x,s)=>{(db.rs=db.rs||{})[x.id]=s;save();render();ossyPop('happy','✔ تفرزات الـ remarque.')};
if(!L.length){box.appendChild(emptyBox(f.tab==='new'?'Aucune remarque à trier 👏 (RAS)':'Rien de trié pour le moment.'));return}
const LB={ec:'⚠️ Écart',am:'💡 Amélioration',tk:'✅ Tâche',ok:'Sans suite'};
L.forEach(x=>{const c=el('div','item'),h=el('div');h.appendChild(el('b',null,x.src));if(x.s)h.appendChild(el('span','badge sok',LB[x.s]||x.s));c.appendChild(h);
c.appendChild(el('div','desc',x.t));c.appendChild(el('div','meta',[x.d&&frs(x.d),x.z].filter(Boolean).join(' · ')));
const r=el('div','mini');r.style.marginTop='6px';
if(!x.s){
const b1=el('button','btn sm','⚠️ Écart'),b2=el('button','btn sm','💡 Amélioration'),b3=el('button','btn sm','✅ Tâche'),b4=el('button','btn sm','Sans suite');
b1.onclick=()=>trForm('ec',null,{desc:x.t,z:x.z,mu:x.mu||'',m:x.m||'',src:x.src,_after:()=>{(db.rs=db.rs||{})[x.id]='ec'}});
b2.onclick=()=>trForm('am',null,{desc:x.t,z:x.z,_after:()=>{(db.rs=db.rs||{})[x.id]='am'}});
b3.onclick=()=>{(db.tk=db.tk||[]).unshift({t:x.t+' ('+x.src+')',d:today(),h:'',f:'',pri:false,rep:''});mk(x,'tk');cheer('تحولات لـ tâche ✔')};
b4.onclick=()=>mk(x,'ok');r.append(b1,b2,b3,b4)}
else{const b=el('button','btn sm','↺ Remettre à trier');b.onclick=()=>{delete db.rs[x.id];save();render()};r.appendChild(b)}
c.appendChild(r);box.appendChild(c)})}
