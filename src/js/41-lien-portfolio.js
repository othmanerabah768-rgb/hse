/* ===== v147 : lien Portfolio ===== */
const PFU='https://othmanerabah768-rgb.github.io/Portfolio-/';
function pfLink(){
const c=db.pfc=db.pfc||{},d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';
d.appendChild(el('h2',null,'🌐 Mon portfolio'));d.appendChild(el('div','meta',bdx('هاد الرابط كتشاركو مع أي واحد (توظيف، LinkedIn...). إلا بدلتي الموقع فـ GitHub، الرابط كيبقى هو هو.')));
const i=el('input');i.type='text';i.value=c.url||PFU;i.style.cssText='width:100%;padding:12px;margin:12px 0;border-radius:10px;border:1px solid var(--line,#ccc);font:inherit';i.onchange=()=>{c.url=i.value.trim();save()};d.appendChild(i);
const U=()=>{const u=i.value.trim();c.url=u;save();return u};
const r=el('div','row');r.style.flexWrap='wrap';
const o=el('button','btn','🔗 Ouvrir');o.onclick=()=>{const u=U();if(u)window.open(u,'_blank','noopener')};
const cp=el('button','btn','📋 Copier');cp.onclick=async()=>{const u=U();try{await navigator.clipboard.writeText(u);toast('Lien copié ✔')}catch(e){info(u)}};
const sh=el('button','btn pri','📤 Partager');sh.onclick=async()=>{const u=U();try{if(navigator.share)await navigator.share({title:'Portfolio — Othmane Rabah',text:'Mon portfolio',url:u});else{await navigator.clipboard.writeText(u);toast('Lien copié ✔')}}catch(e){}};
r.append(sh,o,cp);d.appendChild(r);
d.appendChild(el('div','meta',bdx('لتحديث الموقع: فـ GitHub ← repo Portfolio- ← Add file ← Upload files ← بدل index.html. بعد دقيقة كيتحدث الرابط.')));
const r2=el('div','row'),no=el('button','btn','Fermer');no.onclick=()=>d.close();r2.appendChild(no);d.appendChild(r2);d.showModal()}
function viewOb(m){
const L=obData(),ok=L.filter(o=>o.s==='ok').length;
m.appendChild(el('div','sub','Mes objectifs : أهداف على خدمتك أنت، بعضها كتتحسب تلقائيا من التطبيق، وبعضها تزيدو نتا بزر «＋ Ajouter un objectif» (بحال الأهداف اللي كيعطيك المسؤول) وكتحدد فيها التقدم ➕/➖.'));
{const k=el('div','kpis'),K=(n,l,sb,bad)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));return c};
k.append(K(ok+' / '+L.length,'Objectifs atteints','aujourd’hui',false),K(L.filter(o=>o.s==='bad').length,'À corriger','en rouge',L.some(o=>o.s==='bad')));m.appendChild(k)}
const box=el('div','list');m.appendChild(box);{const ab=el('button','btn pri','＋ Ajouter un objectif');ab.style.marginBottom='10px';ab.onclick=()=>objForm();box.appendChild(ab)}
L.forEach(o=>{const c=el('div','item');c.style.borderLeft='5px solid '+OBC[o.s];const h=el('div');h.append(el('b',null,o.ic+' '+o.l+' '),el('span','badge',OBL[o.s]));c.appendChild(h);
c.appendChild(el('div','desc',(o.m==='low'?o.v+' (maximum '+o.t+')':o.v+' / '+o.t)+(o.cu&&o.cu.u?' '+o.cu.u:'')));
{const pr=el('div'),bar=el('div');pr.style.cssText='height:8px;border-radius:6px;background:var(--line);margin:6px 0;overflow:hidden';const pc=o.m==='low'?(o.v<=o.t?100:Math.max(8,100-Math.min(100,(o.v-o.t)*25))):(o.t<=0?100:Math.min(100,Math.round(o.v/o.t*100)));bar.style.cssText='height:100%;width:'+pc+'%;background:'+OBC[o.s];pr.appendChild(bar);c.appendChild(pr)}
if(o.h)c.appendChild(el('div','meta',o.h));
const rw=el('div','mini');rw.style.marginTop='8px';if(o.cu){const x=o.cu,st=n=>{x.v=Math.max(0,(+x.v||0)+n);save();render()},mi=el('button','btn sm','➖'),pl=el('button','btn sm pri','➕ +1'),ed=el('button','btn sm','✏️ Modifier');mi.onclick=()=>st(-1);pl.onclick=()=>st(1);ed.onclick=()=>objForm(x);rw.append(mi,pl,ed)}else{const go=el('button','btn sm','↗ Ouvrir');go.onclick=()=>goto_(o.go);rw.appendChild(go)}if(o.ed){const e=el('button','btn sm','✏️ Cible');e.onclick=()=>obEdit(o);rw.appendChild(e)}c.appendChild(rw);box.appendChild(c)});
{const P=objcAll().filter(x=>!objcVis(x));if(P.length){const hb=el('button','btn sm','📁 Objectifs passés ('+P.length+')'),lst=el('div','list');lst.style.display='none';hb.onclick=()=>{lst.style.display=lst.style.display==='none'?'':'none'};
P.forEach(x=>{const c=el('div','item'),h=el('div');h.append(el('b',null,'🎯 '+x.l+' '),el('span','badge',(x.per==='m'?x.pk:x.pk)||''));c.appendChild(h);c.appendChild(el('div','desc',(+x.v||0)+' / '+(+x.t||0)+(x.u?' '+x.u:'')));
const rw=el('div','mini');rw.style.marginTop='8px';const dp=el('button','btn sm','⧉ Refaire pour la période actuelle'),dl=el('button','btn sm','🗑');dp.onclick=()=>{const d=today();objcAll().unshift(Object.assign({},x,{id:Date.now().toString(36),v:0,pk:x.per==='m'?d.slice(0,7):x.per==='y'?d.slice(0,4):''}));save();render()};dl.onclick=()=>{db.objc=objcAll().filter(i=>i!==x);save();render()};rw.append(dp,dl);c.appendChild(rw);lst.appendChild(c)});
m.append(hb,lst)}}
m.appendChild(el('div','meta','ℹ️ الأرقام كتتحسب من اللي مسجل فالتطبيق. ما كتعوض لا تقييم رسمي ولا مراجعة الإدارة.'))}
function sfDash(m){const a=simStats(),f=fmStats();m.appendChild(el('div','dgh','🎓 Simulations et formations'));
const k=el('div','kpis'),K=(n,l,sb,bad,v)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));c.onclick=()=>goto_(v);return c};
k.append(K(a.cm?'✅':'⏳','Simulation ce mois',a.cm?a.cm+' faite(s)':(a.pm?'prévue : '+a.pm:'pas encore'),!a.cm&&rjDX()>=20,'sim'),K(a.yr,'Simulations','cette année',false,'sim'),K(f.n,'Formations','cette année',false,'fm'),K(f.pp,'Personnes formées','cette année',false,'fm'));m.appendChild(k)}
function obDash(m){const L=obData(),ok=L.filter(o=>o.s==='ok').length,c=card('🎯 Mes objectifs',null);c.appendChild(el('div','meta',ok+' / '+L.length+' atteints'));
L.filter(o=>o.s!=='ok').slice(0,3).forEach(o=>{const r=el('div','meta',OBL[o.s].slice(0,2)+' '+o.l+' : '+o.v+(o.m==='low'?' (max '+o.t+')':' / '+o.t));r.style.margin='4px 0';c.appendChild(r)});
if(ok===L.length)c.appendChild(el('div','meta','Tous les objectifs sont atteints 👏'));c.onclick=()=>goto_('ob');c.style.cursor='pointer';m.appendChild(c)}
