/* ===== v88 : qualité du traitement des écarts + recyclage ===== */
const CAUSES=['Homme','Machine','Méthode','Milieu','Matière'];
const addM=(s,n)=>{const d=PD(s);d.setMonth(d.getMonth()+n);return iso(d)};
const ecKw=x=>nrm(x.desc||'').split(/[^a-z0-9]+/).filter(w=>w.length>4);
function recSim(a,b){if(a===b)return false;if(a.mu&&a.mu===b.mu)return true;if(a.mo&&b.mo&&nrm(a.mo)===nrm(b.mo))return true;
if(a.z&&a.z===b.z){const k=ecKw(a),q=new Set(ecKw(b));return k.filter(w=>q.has(w)).length>=2}return false}
function recN(x){if(!x||!x.date)return 0;return db.ec.filter(y=>recSim(x,y)&&y.date&&Math.abs(dAgo(y.date)-dAgo(x.date))<=180).length}
function efDue(x){return x.st==='done'&&x.dd&&!x.ef&&dAgo(x.dd)>=30}
function efDlg(x){const d=$('#dlg');d.innerHTML='';d.className='';d.className='';d.appendChild(el('h2',null,'🔍 Efficacité · '+x.id));
d.appendChild(el('div','meta','تسد هاد écart نهار '+frs(x.dd)+'. دابا شوف بعينك: واش المشكل رجع ولا لا؟'));
d.appendChild(el('div','desc',x.desc));
const r=el('div','row'),a=el('button','btn pri','✅ Efficace (ما رجعش)'),b=el('button','btn','❌ رجع المشكل'),c=el('button','btn','Annuler');
a.onclick=()=>{x.ef='ok';x.efd=today();save();d.close();render()};
b.onclick=()=>{x.ef='ko';x.efd=today();save();d.close();trForm('ec',null,{desc:'Récurrence de '+x.id+' : '+(x.desc||'').slice(0,140),z:x.z||'',mu:x.mu||'',m:x.m||'',mo:x.mo||'',g:x.g,dm:x.dm,src:'Contrôle d’efficacité '+x.id,rel:x.id,_after:v=>{x.efn=v.id}})};
c.onclick=()=>d.close();r.append(a,b,c);d.appendChild(r);if(!d.open)d.showModal()}
function ecDash(m){
const A=db.ec,wc=A.filter(x=>x.cause),due=A.filter(efDue),rec=A.filter(x=>x.st!=='done'&&recN(x)>0),ok=A.filter(x=>x.ef==='ok').length,ko=A.filter(x=>x.ef==='ko').length;
if(!wc.length&&!due.length&&!rec.length&&!ok&&!ko)return;
m.appendChild(el('div','dgh','🔎 Qualité du traitement des écarts'));const c=card('Causes, récurrence, efficacité',null);
if(wc.length){const cnt={};wc.forEach(x=>cnt[x.cause]=(cnt[x.cause]||0)+1);const E=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);c.appendChild(el('div','meta','Causes (sur '+wc.length+' écarts analysés) :'));c.appendChild(chartH(E.map(([k,v])=>({l:k,v,c:'#2383e2'})),'Causes'))}
if(rec.length)c.appendChild(el('div','meta','🔁 '+rec.length+' écart(s) ouvert(s) récurrent(s) : même zone / même matériel.'));
if(ok+ko)c.appendChild(el('div','meta','Efficacité contrôlée : '+ok+' ✅ efficace · '+ko+' ❌ récurrence'));
if(due.length){const b=el('button','btn sm pri','🔍 '+due.length+' écart(s) à vérifier');b.style.marginTop='8px';b.onclick=()=>{S.ec=S.ec||{tab:'done',q:'',f:''};S.ec.tab='done';S.ec.f='ef';goto_('ec')};c.appendChild(b)}
m.appendChild(c)}
const rcMonths=ty=>+((db.rcm||{})[ty])||12;
function rcList(){const last={};fmAll().forEach(x=>(x.part||[]).forEach(p=>{const key=p.m||p.n;if(!key||!x.date)return;const k=key+'|'+x.typ,o=last[k]=last[k]||{p,typ:x.typ,d:''};if(x.date>o.d){o.d=x.date;o.p=p}}));
const t=today(),soon=addD(t,30);return Object.values(last).map(o=>Object.assign(o,{due:addM(o.d,rcMonths(o.typ))})).filter(o=>o.due<=soon).sort((a,b)=>a.due.localeCompare(b.due))}
function rcCard(m){const L=rcList(),t=today(),over=L.filter(o=>o.due<t).length;
const c=card('🔄 Recyclage à prévoir',null);c.appendChild(el('div','meta',L.length?(over?over+' en retard · ':'')+(L.length-over)+' bientôt (30 jours)':'Personne à recycler dans les 30 jours ✅'));
L.slice(0,8).forEach(o=>{const r=el('div','meta',(o.due<t?'🔴 ':'🟠 ')+(o.p.n||'—')+(o.p.m?' · '+o.p.m:'')+' · '+o.typ+' · échéance '+frs(o.due));r.style.margin='4px 0';c.appendChild(r)});
if(L.length>8)c.appendChild(el('div','meta','… et '+(L.length-8)+' autre(s)'));
const b=el('button','btn sm','✏️ Périodicité (mois)');b.style.marginTop='8px';b.onclick=()=>{const d=$('#dlg');d.innerHTML='';d.className='';d.className='';d.appendChild(el('h2',null,'Périodicité du recyclage'));d.appendChild(el('div','meta','عدد الأشهر بين تكوين وrecyclage (الافتراضي 12).'));
const ins=fmTypes().map(ty=>{const w=el('div','row'),l=el('span',null,ty),i=el('input');i.type='number';i.min='1';i.value=rcMonths(ty);i.style.width='70px';w.append(l,i);d.appendChild(w);return [ty,i]});
const r=el('div','row'),ok=el('button','btn pri','Enregistrer'),no=el('button','btn','Annuler');ok.onclick=()=>{db.rcm=db.rcm||{};ins.forEach(([ty,i])=>{const n=parseInt(i.value);if(n>0)db.rcm[ty]=n});save();d.close();render()};no.onclick=()=>d.close();r.append(ok,no);d.appendChild(r);d.showModal()};c.appendChild(b);m.appendChild(c)}
