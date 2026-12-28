/* ===== v123 : espaces de travail (une base par entreprise) ===== */
const WSR=(()=>{let r={cur:'main',list:[]};try{const j=JSON.parse(localStorage.getItem('oss-ws')||'null');if(j&&Array.isArray(j.list))r=j}catch(_){}
if(!r.list.find(w=>w.id==='main'))r.list.unshift({id:'main',name:'Imacab',main:1,col:'#17715A'});if(!r.list.find(w=>w.id===r.cur))r.cur='main';return r})();
const WSID=WSR.cur,WSC=WSR.list.find(w=>w.id===WSID),COMP=WSC.name||'Imacab';
const PROFK='oss-prof'+(WSC.main?'':'@'+WSID);
const PROF=Object.assign(WSC.main?{name:'Othmane Rabah',title:'Animateur HSE',org:'Imacab',loc:'Casablanca-Settat, Maroc',type:'Contrat',site:'Sur site',since:'2025-08',photo:''}:{name:(WSC.anim&&WSC.anim[0])||'',title:(WSC.anim&&WSC.anim[1])||'Animateur SST',org:WSC.name,loc:'',type:'',site:'',since:'',photo:''},(()=>{try{return JSON.parse(localStorage.getItem(PROFK)||'{}')}catch(_){return {}}})());
let UNM=(PROF.name||'').trim().split(' ')[0];
function profSave(){try{localStorage.setItem(PROFK,JSON.stringify(PROF));return true}catch(e){return false}}
function wsSave(){try{localStorage.setItem('oss-ws',JSON.stringify(WSR));return true}catch(e){return false}}
const SEED=[];
const $=s=>document.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ZONES=['Métallurgie','Domestique','Énergie','Administration','Zone extérieure','Magasin B','Magasin C','ADV','Non classé'];
const NAMES={scn:'Documents',us:'Mon usage',pdp:'Plans de prévention',ins:'Inspections',sim:'Simulations',fm:'Formations',ob:'Mes objectifs',asp:'Aspects environnementaux',mch:'Machines',inc:'Incidents',dsh:'Dashboard',tw:'Registre de travaux',twd:'Travaux',rq:'Remarques',dh:'Accueil',mh:'MLCI',sst:'QHSE',rp:'Rapport mensuel',ph:'Historique pression',nt:'Notes',fl:'Fiches d’enquête',td:'Accueil',mo:'MLCI',pr:'Pression RIA',ck:'Checklists',mat:'Liste du matériel',det:'Détection incendie',cv:'Cycle de vie',ec:'Écarts',am:'Améliorations',pl:'Plan d’action',cz:'Checklist',hz:'Historique',fi:'Fiche SST',ia:'Assistant IA'};
const ICON={scn:'📷',ia:'🤖',us:'📊',pdp:'📑',ins:'🔎',sim:'🔁',fm:'🎓',ob:'🎯',asp:'🌿',mch:'⚙️',inc:'🚨',dsh:'📊',tw:'🛠',twd:'🛠',rq:'📝',dh:'🏠',mh:'🧯',sst:'🦺',rp:'📑',ph:'💧',nt:'📝',fl:'📄',td:'🏠',mo:'🧯',pr:'💧',ck:'✅',mat:'📦',det:'🔔',cv:'⏳',ec:'⚠️',am:'💡',pl:'🗂️',cz:'📋',hz:'🕘',fi:'📄'};
let db=null,view='dh',warned=false;
const S={ph:null,sst:{},nt:{},fl:{},dh:{n:6},td:{},mo:{},pr:{},ck:{m:''},mat:{q:'',z:'',t:''},ec:{tab:'open',q:''},am:{tab:'open',q:''},cv:{tab:'rempl'},pl:{f:'open',r:'',t:''},cz:{},hz:{},fi:{}};
/* stockage (IndexedDB) */
const to=(p,ms)=>Promise.race([p,new Promise((_,ko)=>setTimeout(()=>ko(new Error('timeout')),ms))]);
let mem=false;
/* une seule connexion gardée ouverte (refermée si une autre page veut modifier ou effacer la base) */
let _idb=null;
const idb=(ms)=>_idb||(_idb=to(new Promise((ok,ko)=>{const r=indexedDB.open(WSID==='main'?'hse-v1':'hse-ws-'+WSID,1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();_idb=null};d.onclose=()=>{_idb=null};ok(d)};r.onerror=()=>ko(r.error);r.onblocked=()=>ko(new Error('blocked'))}),ms||3000).catch(e=>{_idb=null;throw e}));
/* au démarrage, un téléphone lent peut mettre plusieurs secondes : on réessaie avant de conclure que le stockage est indisponible (sinon l'app s'ouvrirait vide) */
async function load(){for(const ms of [4000,8000,15000]){try{const d=await idb(ms);return await to(new Promise((ok,ko)=>{const q=d.transaction('k').objectStore('k').get('state');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)}),ms*2)}catch(e){_idb=null}}mem=true;return null}
/* un échec d'enregistrement n'est plus définitif : on réessaie tout seul et on prévient tant que ce n'est pas enregistré */
const SV={n:0,t:0,run:null,again:false};
function memMsg(t){const m=$('#mem');if(!m)return;if(!m._t)m._t=m.textContent;m.textContent=t||m._t;m.hidden=false}
async function idbPut(){
if(SV.run){SV.again=true;return SV.run}
SV.run=(async()=>{do{SV.again=false;clearTimeout(SV.t);
try{const d=await idb();await to(new Promise((ok,ko)=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(db,'state');t.oncomplete=ok;t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error||new Error('abort'))}),15000);
if(SV.n){SV.n=0;const m=$('#mem');if(m){m.hidden=true;if(m._t)m.textContent=m._t}toast('✅ Données enregistrées sur le téléphone')}}
catch(e){_idb=null;SV.n++;memMsg('⚠️ Enregistrement sur le téléphone en échec ('+(e&&(e.name||e.message)||'erreur')+'). Nouvel essai automatique… Gardez l’application ouverte.');SV.t=setTimeout(()=>idbPut(),Math.min(30000,2000*SV.n))}
}while(SV.again)})().finally(()=>{SV.run=null});return SV.run}
async function save(){if(typeof markDirty==='function')markDirty();if(mem){memMsg();return}return idbPut()}
/* photos */
const shrink=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.65))};i.onerror=ko;i.src=r.result};r.onerror=ko;r.readAsDataURL(f)});
function zoom(src){const v=$('#vw');v.innerHTML='';const i=el('img');i.src=src;v.appendChild(i);v.onclick=()=>v.close();v.showModal()}
/* boîtes de dialogue internes (les alert/confirm/prompt du navigateur peuvent être bloqués) */
function cfDlg(msg,btns,ph){
const d=$('#cf');d.innerHTML='';d.appendChild(el('p','cfm',msg));let i=null;
if(ph!=null){i=el('input');i.placeholder=ph;d.appendChild(i)}
const row=el('div','row');btns.forEach(([l,c,f])=>{const b=el('button','btn '+c,l);b.onclick=()=>{d.close();if(f)f(i?i.value.trim():'')};row.appendChild(b)});
d.appendChild(row);d.showModal();if(i)i.focus()}
const info=m=>cfDlg(m,[['OK','pri']]);
const ask=(m,ok,lab)=>cfDlg(m,[[lab||'Oui','pri bad2',ok],['Annuler','']]);
const askText=(m,ph,cb,no)=>cfDlg(m,[['OK','pri',cb],['Annuler','',no]],ph);
/* formulaire générique */
function openForm(o){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';if(!d._sh){d._sh=1;d.addEventListener('close',()=>{d.className=''})}
const v=Object.assign({},o.v),inp={};
d.appendChild(el('h2',null,o.title));const bd=el('div','fb');d.appendChild(bd);
o.fields.forEach(f=>{
if(f.h)bd.appendChild(el('div','fs',f.h));
if(f.t!=='photo')bd.appendChild(el('label',null,f.l));
if(f.tip&&f.t!=='photo'&&mcOn())bd.appendChild(otipEl('think',f.tip));
if(f.t==='photo'){
bd.appendChild(el('label',null,f.l));const box=el('div'),xk=f.k+'x',exs=()=>f.x?(Array.isArray(v[xk])?v[xk]:(v[xk]=[])):[],MAXX=6;
const addF=async fl=>{for(const q of fl){try{const s=await shrink(q);if(!v[f.k])v[f.k]=s;else if(f.x&&exs().length<MAXX)exs().push(s);else{info('Maximum atteint : '+(MAXX+1)+' photos.');break}}catch(e){info('Image illisible.')}}draw()};
const pick=(w,more)=>[['📷',more?'Ajouter (photo)':'Prendre une photo',1],['🖼',more?'Ajouter (galerie)':'Galerie',0]].forEach(([ic,lb,cap])=>{const fi=el('input');fi.type='file';fi.accept='image/*';if(cap)fi.setAttribute('capture','environment');else if(f.x)fi.multiple=true;fi.hidden=true;fi.onchange=()=>{if(fi.files&&fi.files.length)addF(Array.from(fi.files))};const b=el('button');b.type='button';b.innerHTML='<b>'+ic+'</b>'+lb;b.onclick=()=>fi.click();w.append(b,fi)});
const draw=()=>{box.innerHTML='';if(v[f.k]){const w=el('div','phv'),i=el('img');i.src=v[f.k];i.onclick=()=>zoom(v[f.k]);const x=el('button',null,'✕ Retirer');x.type='button';x.onclick=()=>{v[f.k]=f.x?(exs().shift()||''):'';draw()};w.append(i,x);box.appendChild(w);
if(f.x){const ex=exs();if(ex.length){const g=el('div');g.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:8px 0';ex.forEach((s,n)=>{const c=el('div');c.style.cssText='position:relative;width:92px;height:92px';const im=el('img');im.src=s;im.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:10px';im.onclick=()=>zoom(s);const xb=el('button',null,'✕');xb.type='button';xb.style.cssText='position:absolute;top:3px;right:3px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;font-size:14px;padding:0;cursor:pointer';xb.onclick=()=>{ex.splice(n,1);draw()};c.append(im,xb);g.appendChild(c)});box.appendChild(g)}
if(ex.length<MAXX){const w2=el('div','pt2');pick(w2,1);box.appendChild(w2);const cn=el('div','fs','📷 '+(1+ex.length)+' / '+(MAXX+1)+' photos');box.appendChild(cn)}}}
else{const w=el('div','pt2');pick(w,0);box.appendChild(w)}};
draw();bd.appendChild(box);return}
let i,rs=null;
if(f.t==='eq'){i=el('input');i.placeholder='Tapez le numéro ou le type…';i.autocomplete='off';rs=el('div','pick');
let lim=30,lq='';const showL=()=>{rs.innerHTML='';if(i.value!==lq){lq=i.value;lim=30}const q0=i.value.trim(),q=nrm?nrm(q0):q0.toLowerCase();if(!q0||db.mat.some(a=>eqLbl(a)===i.value))return;
const ws=q.split(/\s+/).filter(w=>w&&w!=='n°'&&w!=='n'),zsel=inp.z&&inp.z.value,nm=q0.match(/n\s*°\s*(\d+)/i),nn=nm?nm[1]:null;
const sc=a=>{if(nn&&!String(a.n).startsWith(nn))return -1;const s=(nrm?nrm(eqLbl(a)):eqLbl(a).toLowerCase());if(!ws.every(w=>s.includes(w)))return -1;let p=0;ws.forEach(w=>{if(/^\d+$/.test(w)){if(String(a.n)===w)p+=100;else if(String(a.n).startsWith(w))p+=20}else if(String(a.t||'').toLowerCase().replace(/\s/g,'').includes(w.replace(/\s/g,'')))p+=10});if(zsel&&a.z===zsel)p+=30;return p};
const L=db.mat.map(a=>[sc(a),a]).filter(p=>p[0]>=0).sort((x,y)=>y[0]-x[0]||(parseInt(x[1].n)||0)-(parseInt(y[1].n)||0)||String(x[1].t).localeCompare(String(y[1].t),'fr',{numeric:true}));
if(!L.length){rs.appendChild(el('div','pk','Aucun résultat — essayez un numéro ou un type (ex. « abc 9 » ou « ria 12 »).'));return}
rs.appendChild(el('div','pkh',L.length+' résultat'+(L.length>1?'s':'')+(L.length>lim?' (affichés : '+lim+')':'')));
L.slice(0,lim).forEach(([,a])=>{const r=el('div','pk'),tp=el('div','pkt'),b=el('b',null,a.t||a.c),nb=el('span','pkn','n° '+a.n);tp.append(b,nb);r.appendChild(tp);const sub=[a.z,a.e].filter(Boolean).join(' · ');if(sub)r.appendChild(el('div','meta',sub));
r.onclick=()=>{i.value=eqLbl(a);rs.innerHTML='';if(f.pick)f.pick(a,inp);i.dispatchEvent(new Event('sync'))};rs.appendChild(r)});if(L.length>lim){const mb=el('button','btn sm','＋ Afficher '+Math.min(40,L.length-lim)+' de plus ('+(L.length-lim)+' restants)');mb.type='button';mb.onclick=()=>{lim+=40;showL()};rs.appendChild(mb)}
rs.scrollTop=0;try{rs.scrollIntoView({block:'nearest'})}catch(_){}};
i.oninput=showL;i.onfocus=()=>{if(i.value.trim())showL()}}
else if(f.t==='mch'){i=el('input');rs=mchField(i,()=>inp.z?inp.z.value:'',m=>mchSetZone(inp.z,m))}
else if(f.t==='area'){i=el('textarea');i.rows=3;if(f.mic){const mb=micBox(i);if(mb)rs=mb}}
else if(f.t==='prio'){i=el('input');i.type='hidden';rs=el('div','pb');[['1 · Urgente','P1 Urgente'],['2 · Importante','P2 Importante'],['3 · Faible','P3 Faible']].forEach(([val,lab])=>{const b=el('button',null,lab);b.type='button';b.dataset.v=val;b.onclick=()=>{i.value=i.value===val?'':val;paint()};rs.appendChild(b)});const paint=()=>[...rs.children].forEach(b=>b.classList.toggle('on',b.dataset.v===i.value));i.addEventListener('sync',paint);queueMicrotask(paint)}
else if(f.t==='select'){i=el('select');if(f.p){const q0=el('option',null,f.p);q0.value='';i.appendChild(q0)}(v[f.k]&&!f.o.includes(v[f.k])?f.o.concat([v[f.k]]):f.o).forEach(x=>{const p=el('option',null,x);p.value=x;i.appendChild(p)})}
else if(f.t==='resp'){i=el('input');i.placeholder='Écrire ou choisir un nom…';i.autocomplete='off';rs=el('div','pick');
const names=()=>[...new Set([...(db.resp||[]),...db.ec.map(a=>a.resp),...db.am.map(a=>a.resp)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
const upd=()=>{rs.innerHTML='';const q=i.value.toLowerCase().trim(),L=names().filter(n=>n.toLowerCase().includes(q)&&n!==i.value).slice(0,6);L.forEach(n=>{const r=el('div','pk',n);r.onclick=()=>{i.value=n;rs.innerHTML=''};rs.appendChild(r)})};
i.oninput=upd;i.onfocus=upd}
else if(f.t==='zone'){const z=f.t==='zone',L=z?zl():[...(db.resp||[])];if(v[f.k]&&!L.includes(v[f.k]))L.push(v[f.k]);i=el('select');const o0=el('option',null,z?'— Choisir une zone —':'— Choisir un responsable —');o0.value='';i.appendChild(o0);L.forEach(x=>{const p=el('option',null,x);p.value=x;i.appendChild(p)});const nw=el('option',null,z?'+ Autre zone…':'+ Nouveau responsable…');nw.value='__new';i.appendChild(nw);i.onchange=()=>{if(i.value==='__new'){askText(z?'Nom de la nouvelle zone':'Nom du responsable','',n=>{if(n){const K=z?'zx':'resp';(db[K]=db[K]||[]).push(n);const p=el('option',null,n);p.value=n;i.insertBefore(p,nw);i.value=n;i.dispatchEvent(new Event('sync'))}else i.value=v[f.k]||''},()=>{i.value=v[f.k]||''})}}}
else{i=el('input');i.type=f.t==='num'?'text':(f.t||'text');if(f.t==='num')i.inputMode='decimal';if(f.list&&!f.pick)i.setAttribute('list',f.list);if(f.pick)i.placeholder='Ou écrire un autre type…'}
i.value=v[f.k]||'';inp[f.k]=i;
if(f.pick&&f.t!=='eq'){const w=el('div','chips');const build=()=>{w.innerHTML='';const L=f.pick(inp);L.forEach(o=>{const c=el('button',null,o);c.type='button';c.classList.toggle('on',o===i.value);c.onclick=()=>{i.value=i.value===o?'':o;if(inp.n)inp.n.dispatchEvent(new Event('sync'));build()};w.appendChild(c)});const ot=el('button',null,'✏️ Autre');ot.type='button';ot.onclick=()=>{i.value='';build();i.focus()};w.appendChild(ot);if(!L.length)w.insertBefore(el('span','meta','Aucun type enregistré pour cette catégorie : écrivez-le ci-dessous.'),w.firstChild)};build();i.addEventListener('input',build);if(inp.c){const cc=()=>{if(i.value&&!f.pick(inp).includes(i.value))i.value='';build()};inp.c.addEventListener('sync',cc);inp.c.addEventListener('change',cc)}bd.appendChild(w)}
bd.appendChild(i);
if(f.tpl){const w=el('div','chips tpl');f.tpl.forEach(o=>{const c=el('button',null,o);c.type='button';c.onclick=()=>{const s=i.value.trim();i.value=s?s.replace(/[.!?]$/,'')+'. '+o:o;i.dispatchEvent(new Event('input'));i.focus()};w.appendChild(c)});bd.appendChild(w)}
if(f.fmt)i.addEventListener('blur',()=>{const r=f.fmt(i.value);if(r&&r!==i.value){i.value=r;i.dispatchEvent(new Event('input'))}});
if(f.hint){const hb=el('div','hint');const run=()=>{hb.innerHTML='';const n=f.hint(i.value,inp,v);if(n)hb.appendChild(n)};i.addEventListener('input',run);i.addEventListener('sync',run);if(inp.z){inp.z.addEventListener('change',run);inp.z.addEventListener('sync',run)}rs=rs?(()=>{const w=el('div');w.append(rs,hb);return w})():hb}
if(i.tagName==='SELECT'&&i.options.length<=16&&f.t!=='resp'){const w=el('div','chips');const build=()=>{w.innerHTML='';[...i.options].filter(o=>o.value!=='').forEach(o=>{const c=el('button',null,o.value==='__new'?'＋ Autre':o.textContent);c.type='button';c.classList.toggle('on',o.value===i.value);c.onclick=()=>{i.value=(i.value===o.value&&o.value!=='__new')?'':o.value;i.dispatchEvent(new Event('change'));build()};w.appendChild(c)})};i.addEventListener('sync',build);build();i.style.display='none';bd.appendChild(w)}
if(f.k==='ech'&&i.type==='date'){const q=el('div','chips q');[['Demain',1],['3 jours',3],['1 semaine',7],['2 semaines',14],['1 mois',30]].forEach(([l,n])=>{const c=el('button',null,l);c.type='button';c.onclick=()=>{i.value=addD(today(),n)};q.appendChild(c)});bd.appendChild(q)}
if(rs)bd.appendChild(rs)});
const get=()=>{o.fields.forEach(f=>{if(inp[f.k]){v[f.k]=inp[f.k].value.trim();if(f.fmt)v[f.k]=f.fmt(v[f.k])||v[f.k]}if(f.t==='resp'&&v[f.k]){db.resp=db.resp||[];if(!db.resp.includes(v[f.k]))db.resp.push(v[f.k])}});return v};
const row=el('div','row');
const ok=el('button','btn pri','Enregistrer');
ok.onclick=()=>{const x=get();if(!x[o.req]){inp[o.req].focus();return}if(o.check){const e=o.check(x);if(e){info(e);return}}const ed=/^Modifier/.test(o.title);o.save(x);logAdd((ed?'Modifié':'Créé')+' · '+o.title.replace(/^(Modifier|Nouvel|Nouvelle|Nouveau)\s+/,'')+(x.desc?' — '+x.desc.slice(0,40):''));d.close();save();render();cheer()};
row.appendChild(ok);
if(o.extra){const b=el('button','btn',o.extra.l);b.onclick=()=>{const x=get();if(!x[o.req]){inp[o.req].focus();return}if(o.check){const e=o.check(x);if(e){info(e);return}}o.extra.f(x);o.save(x);d.close();save();render()};row.appendChild(b)}
const no=el('button','btn','Annuler');no.onclick=()=>d.close();row.appendChild(no);
if(o.del){const b=el('button','btn del','Supprimer');b.onclick=()=>ask('Supprimer ? L’élément ira dans la corbeille (30 jours).',()=>{const sn=trashSnap();o.del();const rem=[];TRK.forEach(k=>(sn[k]||[]).forEach(z=>{if(!(db[k]||[]).includes(z))rem.push([k,z])}));trashDiff(sn);if(rem.length)setTimeout(()=>undoBar('Élément supprimé',()=>{rem.forEach(([k,z])=>{(db[k]=db[k]||[]).unshift(z);db.trash=(db.trash||[]).filter(r=>r.x!==z)})}),150);logAdd('Supprimé · '+o.title.replace(/^(Modifier|Nouvel|Nouvelle|Nouveau)\s+/,''));d.close();save();render()},'Supprimer');row.appendChild(b)}
d.appendChild(row);if(!d.open)d.showModal();bd.scrollTop=0}
const zl=()=>[...new Set([...ZONES,...(db.zx||[]),...uniq('z')])];
const uniq=k=>[...new Set(db.mat.map(x=>x[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}));
const sel=(ph,opts,val,fn)=>{const s=el('select');const o0=el('option',null,ph);o0.value='';s.appendChild(o0);opts.forEach(x=>{const o=el('option',null,x);o.value=x;s.appendChild(o)});s.value=val;s.onchange=()=>fn(s.value);return s};
function lists(){const z=zl();$('#zl').innerHTML=z.map(x=>'<option value="'+x.replace(/"/g,'&quot;')+'">').join('');$('#tl').innerHTML=uniq('t').map(x=>'<option value="'+x.replace(/"/g,'&quot;')+'">').join('')}
/* Matériel */
function matForm(x){
openForm({title:x?'Modifier le matériel':'Nouveau matériel',req:'n',v:x||{c:'Extincteur'},
fields:[{k:'c',l:'Catégorie',t:'select',o:['Extincteur','RIA','PIA']},{k:'t',l:'Type (touchez pour choisir)',list:'tl',pick:inp=>{const c=inp.c.value||'Extincteur';return [...new Set(db.mat.filter(x=>(x.c||'Extincteur')===c&&x.t).map(x=>x.t))].sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}))}},{k:'n',l:'Numéro',hint:(val,inp)=>{if(val.trim()||!inp.t||!inp.t.value)return null;const tp=inp.t.value,N=db.mat.filter(x=>x.t===tp).map(x=>parseInt(x.n)).filter(n=>!isNaN(n));if(!N.length)return null;const mx=Math.max(...N),b=el('div'),d=el('div');d.appendChild(el('span',null,'📌 Dernier numéro pour '+tp+' : '+mx+'. Suivant : '+(mx+1)));const bt=el('button',null,'Utiliser '+(mx+1));bt.type='button';bt.onclick=()=>{inp.n.value=String(mx+1);inp.n.dispatchEvent(new Event('input'))};d.appendChild(bt);b.appendChild(d);return b}},{k:'d',l:'Date de fabrication (ex. 08/2016 → août-2016)',fmt:fabTxt},{k:'z',l:'Zone',t:'zone'},{k:'e',l:'Emplacement'},{k:'hs',l:'État de l’appareil',t:'select',p:'En service',o:['Inutilisable en l’état'],h:'🛠 Suivi (APSAD R4)'},{k:'li',l:'Dernière inspection',t:'date'},{k:'vp',l:'Dernière vérification annuelle',t:'date'},{k:'ma',l:'Dernière maintenance approfondie (5 ans)',t:'date'},{k:'rev',l:'Dernière révision en atelier (10 ans)',t:'date'},{k:'o',l:'Notes',t:'area'}],
save:v=>{if(x)Object.assign(x,v);else{v.u=uid();db.mat.unshift(v)}},del:x?()=>{db.mat=db.mat.filter(i=>i!==x)}:null})}
const c8n=()=>{const c=db.c8||{};return(c.arm||[]).length+(c.mou||[]).length+(c.hp||[]).length};
const MCAT=[['','Tout'],['ext','🧯 Extincteurs'],['ria','RIA'],['pia','PIA'],['arm','🗄️ Armoires'],['mou','Chariots à mousse'],['hp','Haute pression']];
function matEntries(){
const c=db.c8||{arm:[],mou:[],hp:[]},cd=db.cd[today().slice(0,7)+'|7']||{},nm={arm:'Armoire d’incendie',mou:'Chariot à mousse',hp:'Haute pression'};
const A=db.mat.map(x=>({k:'mat',x,cat:x.c==='RIA'?'ria':x.c==='PIA'?'pia':'ext',t:x.t||'—',n:x.n,z:x.z||'',e:x.e||'',o:x.o||'',d:x.d||''}));
['arm','mou','hp'].forEach(kd=>(c[kd]||[]).forEach(a=>A.push({k:kd,x:a,cat:kd,t:nm[kd],n:a.n,z:a.z||'',e:a.e||'',o:'',d:'',id:c8Id(kd,a),rec:cd[a.u]})));return A}
function viewMat(m){
const f=S.mat;f.cat=f.cat||'';f.op=f.op||{};const E=matEntries();
const bw=el('div','sub mbar'),q=el('input');q.type='search';q.placeholder='🔎 Numéro, type ou lieu (ex. 23 · co2 5 · chariot 49)';q.value=f.q;const cl=el('button','mx','✕');cl.type='button';cl.hidden=!f.q;bw.append(q,cl);
const cats=el('div','mchips'),types=el('div','mchips'),row=el('div','sub'),cnt=el('div','sub'),box=el('div','list');
const zs=sel('Toutes les zones',uniq('z'),f.z,v=>{f.z=v;f.n=0;draw()}),td=el('button','chip','⚠ À traiter');
td.onclick=()=>{f.td=!f.td;f.n=0;draw()};row.style.cssText='display:flex;gap:8px;align-items:center';const mp=el('button','chip','🗺 Carte');mp.onclick=mapDlg;row.append(zs,td,mp);zs.style.flex='1';
m.append(bw,cats,types,row,cnt,box);
const bad=en=>en.k==='mat'&&['rempl','reep'].includes(st(en.x).k);
const wr=n=>new RegExp('(^|[^0-9])0*'+(+n)+'([^0-9]|$)');
const toks=()=>nrm(f.q.trim()).split(/\s+/).filter(x=>x&&x!=='n°'&&x!=='n'&&x!=='no');
const rank=(en,T)=>{if(!T.length)return 1;let r=1;
for(const t of T){const hay=nrm([en.t,en.n,en.z,en.e,en.o,en.d,en.id].join(' '));
if(/^\d+$/.test(t)){const ns=String(en.n),isn=/^\d+$/.test(ns)&&+ns===+t;if(isn){r=Math.min(r,0);continue}if(nrm(ns).startsWith(t)){r=Math.max(r,2);continue}if(wr(t).test(nrm(en.e))||wr(t).test(nrm(en.t))||wr(t).test(nrm(en.d)))continue;return 9}
else if(!hay.includes(t))return 9}
return r};
const byN=(p,r)=>p.t.localeCompare(r.t,'fr',{numeric:true})||String(p.n).localeCompare(String(r.n),'fr',{numeric:true});
const card=en=>{const x=en.x;let c;
if(en.k==='mat'){const k0=st(x).k;c=el('div','item s-'+(k0==='rempl'||k0==='reep'?'bad':k0==='soon'||k0==='unk'?'warn':'ok'));c.appendChild(el('b',null,x.t+' · n° '+x.n));
c.appendChild(cps([x.z&&'🏭 '+x.z,x.e&&'📍 '+x.e,x.d&&'📅 '+x.d,x.li&&'🔎 '+frs(x.li)]));if(obs(x))c.appendChild(el('div','note warn',obs(x)));const sx=st(x);if(sx.t)c.appendChild(el('div','note warn',sx.t));
const ne=eqEcs(x).length,hq=el('button','btn sm','Historique'+(ne?' ('+ne+' écart'+(ne>1?'s':'')+')':''));hq.onclick=e=>{e.stopPropagation();eqHist(x)};const rw=el('div','mini');rw.style.marginTop='6px';rw.append(hq,shBtn(()=>shareIt(txtMat(x))));c.appendChild(rw);c.onclick=()=>matForm(x)}
else{const r=en.rec;c=el('div','item s-'+(r?(r.s==='NC'?'bad':'ok'):'warn'));
c.appendChild(el('b',null,en.k==='arm'?'Armoire d’incendie · n° '+x.n:en.k==='mou'?'Chariot à mousse · '+x.e:'Appareil haute pression'));
c.appendChild(cps(['🆔 '+en.id,x.z&&'🏭 '+x.z,en.k!=='mou'&&x.e&&'📍 '+x.e,en.k==='mou'&&'🔁 Trimestriel',en.k==='hp'&&'37 points']));
if(en.k==='arm')c.appendChild(el('div','meta',ARI.map(([,l],j)=>x.imp[j]?l.replace(/ \(.*$/,'')+' ×'+x.imp[j]:'').filter(Boolean).join(' · ')));
c.appendChild(el('div','note'+(r&&r.s==='NC'?' warn':''),r?(r.s==='NC'?'NC ce mois : '+(r.dd||r.nc.length+' point(s)'):'✔ Contrôlé ce mois'):'À contrôler ce mois'));
c.appendChild(el('div','meta','Touchez pour ouvrir la fiche ›'));c.onclick=()=>c8Fiche(en.k,x)}
return c};
const draw=()=>{
cl.hidden=!f.q;const T=toks();
const pool=E.filter(en=>(!f.cat||en.cat===f.cat)&&(!f.z||en.z===f.z)&&(!f.td||bad(en)));
cats.innerHTML='';MCAT.forEach(([id,l])=>{const n=E.filter(en=>(!id||en.cat===id)&&(!f.z||en.z===f.z)&&(!f.td||bad(en))).length;if(id&&!E.some(en=>en.cat===id))return;const b=el('button','chip'+(f.cat===id?' on':''),l+' · '+n);b.onclick=()=>{f.cat=id;f.t='';f.n=0;draw()};cats.appendChild(b)});
types.innerHTML='';const tc={};pool.forEach(en=>{tc[en.t]=(tc[en.t]||0)+1});const tk=Object.keys(tc).sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}));
types.hidden=!(f.cat&&tk.length>1);if(f.t&&!tc[f.t])f.t='';
if(!types.hidden){const a0=el('button','chip'+(f.t?'':' on'),'Tous · '+pool.length);a0.onclick=()=>{f.t='';f.n=0;draw()};types.appendChild(a0);tk.forEach(k=>{const b=el('button','chip'+(f.t===k?' on':''),k+' · '+tc[k]);b.onclick=()=>{f.t=k;f.n=0;draw()};types.appendChild(b)})}
td.classList.toggle('on',!!f.td);
let R=pool.filter(en=>!f.t||en.t===f.t).map(en=>[rank(en,T),en]).filter(p=>p[0]<9);
box.innerHTML='';
const flat=T.length||f.cat||f.t;
cnt.textContent=R.length+' résultat'+(R.length>1?'s':'')+(R.length!==E.length?' sur '+E.length:'');
if(!R.length){box.appendChild(f.q||f.td||f.z||f.t?emptyBox('Aucun résultat'+(f.q?' pour « '+f.q+' »':'')+'.','Effacer les filtres',()=>{f.q='';q.value='';f.td=false;f.z='';zs.value='';f.t='';f.n=0;draw()}):emptyBox('Aucun équipement.'));return}
if(flat){R.sort((p,r)=>p[0]-r[0]||byN(p[1],r[1]));const lim=f.n||60;R.slice(0,lim).forEach(p=>box.appendChild(card(p[1])));
if(R.length>lim){const mb=el('button','btn','Afficher plus ('+(R.length-lim)+' restants)');mb.style.margin='10px 0';mb.onclick=()=>{f.n=lim+60;draw()};box.appendChild(mb)}return}
const G={};R.forEach(p=>(G[p[1].t]=G[p[1].t]||[]).push(p[1]));
Object.keys(G).sort((a,b)=>a.localeCompare(b,'fr',{numeric:true})).forEach(k=>{const L=G[k].sort(byN),nb=L.filter(bad).length,open=!!f.op[k];
const h=el('div','sub');h.style.cursor='pointer';h.appendChild(el('b',null,(open?'▾ ':'▸ ')+k));h.appendChild(el('div','meta',L.length+' équipement'+(L.length>1?'s':'')+(nb?' · '+nb+' à traiter':'')));h.onclick=()=>{f.op[k]=!open;draw()};box.appendChild(h);
if(open)L.forEach(en=>box.appendChild(card(en)))})};
q.oninput=()=>{f.q=q.value;f.n=0;draw()};cl.onclick=()=>{f.q='';q.value='';f.n=0;draw();q.focus()};
if(E.length>150&&!f._seen){f._seen=1;for(let i=0;i<5;i++)box.appendChild(el('div','sk'));setTimeout(()=>{if(box.isConnected)draw()},90)}else draw()}
/* Écarts et Améliorations */
const eqLbl=x=>x.t+' n° '+x.n+(x.z?' — '+x.z:'')+(x.e?' — '+x.e:'');
const gr=x=>parseInt(x.g)||0;
function trForm(k,x,pre){
const af=pre&&pre._after;if(pre){pre=Object.assign({},pre);delete pre._after}
const ec=k==='ec',base=x||Object.assign({date:today(),st:'open'},pre||{});
const mt=base.mu&&db.mat.find(a=>a.u===base.mu),old=base.m||'';
const find=q=>q?db.mat.find(a=>eqLbl(a)===q):null;
openForm({title:(x?'Modifier ':'Nouvel ')+(ec?'écart':'amélioration')+(x?' '+x.id:''),req:'desc',v:Object.assign({},base,{mq:mt?eqLbl(mt):old}),
fields:[{k:'date',l:'Date',t:'date',h:'📍 Où et quand ?'},{k:'z',l:'Zone',t:'zone'},{k:'dm',l:'Domaine',t:'select',o:['SST','Environnement'],tip:'SST = سلامة العمال. Environnement = تلوث، نفايات، ماء، طاقة.'},
{k:'mq',l:'Matériel concerné : tapez le numéro ou le type, puis touchez le résultat',t:'eq',pick:(a,n)=>{const lc=n.loc;if(lc&&a.e&&(!lc.value||lc.value===lc._auto)){lc.value=a.e;lc._auto=a.e}const s=n.z;if(s&&a.z){if(![...s.options].some(o=>o.value===a.z)){const o=el('option',null,a.z);o.value=a.z;s.appendChild(o)}s.value=a.z;s.dispatchEvent(new Event('sync'))}}},
{k:'mo',l:'Autre : si ça ne concerne pas du matériel (ex. stockage, sol glissant…)'},{k:'loc',l:'Emplacement précis (ex. à côté de la porte 3) — facultatif'},
{k:'desc',l:ec?'Description de l’écart':'Amélioration proposée',t:'area',mic:1,h:ec?'⚠️ Quoi ?':'💡 Quoi ?',hint:ec?(val,inp)=>sugg(val,inp,x):null,tpl:ec?['Extincteur manquant','Extincteur à remplacer','Sortie de secours obstruée','Câble électrique dénudé','Sol glissant','Éclairage de secours défaillant','Tuyau RIA détérioré','Armoire incendie ouverte','Panneau manquant','Stockage instable']:['Formation du personnel','Ajout d’un panneau','Meilleur rangement','Éclairage supplémentaire','Marquage au sol'],tip:ec?'وصف قصير وواضح: شنو، فين، وشنو الخطر. تقدر تضغط على اقتراح تحت.':'فكرة تحسين: شنو بغيتي تبدل وعلاش؟'},
{k:'g',l:'Priorité',t:'prio',tip:'P1 = خطر فوري (نفس اليوم) · P2 = مهم (هاد السيمانة) · P3 = تحسين ممكن يتأجل.'},
...(ec?[{k:'tn',l:'Typologie de la NC (pour le rapport journalier)',t:'select',p:'— Choisir —',o:RJ_TN}]:[]),
...(ec?[{k:'cause',l:'Cause principale (5M)',t:'select',p:'— Choisir —',o:CAUSES,h:'🔎 Pourquoi ?',tip:'Homme = تصرف/تكوين · Machine = معدة · Méthode = طريقة/إجراء · Milieu = بيئة العمل · Matière = مادة.'},{k:'why',l:'Cause racine : 5 Pourquoi (pourquoi c’est arrivé ?)',t:'area',mic:1}]:[]),
{k:'act',l:'Action',t:'area',mic:1,h:'🛠 Que faire ?'},{k:'resp',l:'Responsable de l’action',t:'resp'},{k:'typ',l:'Type d’action',t:'select',p:'— Choisir —',o:['Corrective','Préventive']},{k:'hc',l:'Hiérarchie de la mesure (ISO 45001)',t:'select',p:'— Choisir —',o:HC,tip:'الأفضل: 1 حيد الخطر نهائيا، 2 بدلو، 3 حماية جماعية. EPI هو آخر حل.'},{k:'ech',l:'Échéance',t:'date'},...(ec?[{k:'evt',l:'Type d’événement',t:'select',p:'NC SST (par défaut)',o:['NC SST','Incident','Presque accident','Réclamation'],h:'🗂 Classement'},{k:'src',l:'Source de l’écart',t:'select',p:'— Choisir —',o:['Tournée SST',...CKN,'Pression RIA','Inspection / audit','Autre']}]:[]),{k:'p1',l:'Avant',t:'photo',x:1,h:'📷 Photos'},{k:'p2',l:'Après (une fois corrigé)',t:'photo',x:1}],
check:v=>ec&&!v.z?'Choisissez la zone de l’écart.':ec&&!v.g?'Choisissez la priorité (P1, P2 ou P3).':v.mq&&!find(v.mq)&&v.mq!==old?'Choisissez le matériel dans la liste proposée (tapez le numéro). Si ce n’est pas du matériel, videz cette case et utilisez « Autre ».':'',
save:v=>{const f=find(v.mq);
if(f){v.mu=f.u;v.m=f.t+' n° '+f.n;if(!v.z)v.z=f.z}else if(!(v.mq&&v.mq===old&&!base.mu)){v.mu='';v.m=''}
delete v.mq;
if(x)Object.assign(x,v);else{db.s[k]++;v.id=(ec?'ECA-':'AME-')+String(db.s[k]).padStart(3,'0');v.st=v.st||'open';db[k].unshift(v);if(af)af(v)}
if(ec&&v.mu){const n=db.ec.filter(a=>a.mu===v.mu&&a!==v&&a!==x).length;if(n>=2)setTimeout(()=>info('Attention : cet équipement a déjà '+n+' autres écarts. Pensez à vérifier s’il doit être remplacé ou réparé.'),400)}},
extra:base.st==='done'?{l:'Rouvrir',f:v=>{v.st='open';v.dd=''}}:{l:'✔ Marquer réalisé',f:v=>{v.st='done';v.dd=today();setTimeout(ossyWin,400)}},
del:x?()=>{db[k]=db[k].filter(i=>i!==x)}:null})}
function viewTr(m){
const k=view,s=S[k],all=db[k],op=all.filter(x=>x.st!=='done'),dn=all.filter(x=>x.st==='done');
const tabs=el('div','tabs');
[['open','En cours ('+op.length+')'],['done','Réalisés ('+dn.length+')']].forEach(([v,t])=>{const b=el('button','chip'+(s.tab===v?' on':''),t);b.onclick=()=>{s.tab=v;render()};tabs.appendChild(b)});
const bar=el('div','bar'),q=el('input');q.type='search';q.placeholder='Rechercher…';q.value=s.q;bar.appendChild(q);
const fc=el('div','chips q qf');[['','Tous'],...(k==='ec'?[['p1','🔴 P1'],['rec','🔁 Récurrents'],['ef','🔍 À vérifier']]:[]),['late','⏰ En retard'],['nr','👤 Sans responsable'],['env','🌿 Environnement']].forEach(([v,l])=>{const b=el('button',(s.f||'')===v?'on':'',l);b.type='button';b.onclick=()=>{s.f=v;render()};fc.appendChild(b)});
const box=el('div','list');m.append(tabs,bar,fc,box);
const draw=()=>{
const w=s.q.toLowerCase(),fl_=s.f||'',rows=(s.tab==='open'?op:dn).filter(x=>(!w||[x.id,x.z,mchOf(x),x.m,x.mo,x.desc,x.act].join(' ').toLowerCase().includes(w))&&(!fl_||(fl_==='p1'?gr(x)===1:fl_==='rec'?recN(x)>0:fl_==='ef'?efDue(x):fl_==='late'?late(x):fl_==='env'?x.dm==='Environnement':!x.resp)));
rows.sort((a,b)=>s.tab==='done'?String(b.dd||'').localeCompare(String(a.dd||''))||String(b.date||'').localeCompare(String(a.date||'')):(gr(a)||4)-(gr(b)||4)||String(b.date||'').localeCompare(String(a.date||'')));box.innerHTML='';
if(!rows.length){box.appendChild(s.tab==='open'?emptyBox('Rien en cours pour le moment.','＋ Ajouter',()=>trForm(k)):emptyBox('Aucun élément réalisé pour le moment.'));return}
rows.forEach(x=>{const c=el('div','item'+(x.st==='done'?' done':'')+(gr(x)?' p'+gr(x):''));
if(x.p1||x.p2){const th=el('img','ct');thumbOf(x.p1||x.p2,th,160);th.alt='';c.appendChild(th);{const nx=(x.p1x||[]).length+(x.p2x||[]).length;if(nx)c.appendChild(el('div','meta','📷 +'+nx))}}
const h=el('div');h.append(el('b',null,x.id+' '),el('span','badge '+(x.st==='done'?'sok':late(x)?'slate':'sopen'),x.st==='done'?'Réalisé le '+(x.dd||''):late(x)?'En retard':'En cours'));if(gr(x)){const gb=el('span','badge g'+gr(x),'P'+gr(x));gb.style.marginLeft='6px';h.appendChild(gb)}if(x.dm==='Environnement'){const eb=el('span','badge sok','🌿 Env');eb.style.marginLeft='6px';h.appendChild(eb)}c.appendChild(h);
c.appendChild(cps([x.date&&'📅 '+frs(x.date),x.z&&'🏭 '+x.z,x.mch&&'⚙️ '+x.mch,x.m&&'🧯 '+x.m,x.mo&&'Autre : '+x.mo,x.loc&&'📍 '+x.loc,x.src&&'🔎 '+x.src]));
if(x.st!=='done'&&x.date){const ad=dAgo(x.date);if(ad>=1)c.appendChild(el('div','age a'+(ad>=14?3:ad>=7?2:1),'⏳ Ouvert depuis '+ad+' j'))}
c.appendChild(el('div','desc',x.desc));
if(k==='ec'){{const rn=recN(x);if(rn>0&&x.st!=='done'){const rb=el('div','age a2','🔁 Récurrent : '+rn+' écart(s) similaire(s) (même zone/matériel)');c.appendChild(rb)}}if(x.cause||x.why)c.appendChild(el('div','note','🔎 '+(x.cause||'')+(x.cause&&x.why?' · ':'')+(x.why||'')));if(x.ef==='ok')c.appendChild(el('div','note','✅ Efficacité vérifiée le '+frs(x.efd)));else if(x.ef==='ko')c.appendChild(el('div','note','❌ Récurrence constatée'+(x.efn?' → '+x.efn:'')));else if(x.st==='done'&&x.dd&&!efDue(x))c.appendChild(el('div','meta','🔍 Contrôle d’efficacité à partir du '+frs(addD(x.dd,30))))}
if(k==='ec'){const pb=ptsBox(x);if(pb)c.appendChild(pb)}
if(x.act)c.appendChild(el('div','note','Action : '+x.act));
const mt=[x.resp&&'👤 '+x.resp,x.typ&&'🛠 '+x.typ,x.hc&&'🛡 '+x.hc.slice(4),x.ech&&[(late(x)?'⏰ En retard · ':'⏰ ')+frs(x.ech),late(x)]];if(mt.filter(Boolean).length)c.appendChild(cps(mt));
if(x.p1||x.p2){const t=el('div','th');[['Avant',x.p1],['Après',x.p2],...(x.p1x||[]).map((s,q)=>['Avant '+(q+2),s]),...(x.p2x||[]).map((s,q)=>['Après '+(q+2),s])].forEach(([n,p])=>{if(!p)return;const fg=el('figure'),i=el('img');thumbOf(p,i,420);i.alt=n;i.onclick=e=>{e.stopPropagation();zoom(p)};fg.append(i,el('div',null,n));t.appendChild(fg)});c.appendChild(t)}
{const rw=el('div','mini');rw.style.marginTop='8px';if(k==='ec'&&efDue(x)){const eb=el('button','btn sm pri','🔍 Vérifier l’efficacité');eb.onclick=ev=>{ev.stopPropagation();efDlg(x)};rw.appendChild(eb)}if(k==='ec'){const fb=el('button','btn sm',x.fi?'📄 Fiche SST ✔':'📄 Fiche SST');fb.onclick=ev=>{ev.stopPropagation();S.fi={id:x.id};view='fi';render();scrollTo(0,0)};rw.appendChild(fb)}if(x.p1&&x.p2){const cb=el('button','btn sm','↔ Comparer');cb.onclick=ev=>{ev.stopPropagation();cmpDlg(x)};rw.appendChild(cb)}{const db2=el('button','btn sm','⧉ Dupliquer');db2.onclick=ev=>{ev.stopPropagation();dupEc(k,x)};rw.appendChild(db2)}rw.appendChild(shBtn(()=>shareEc(k,x)));c.appendChild(rw)}
c.onclick=()=>{if(c._sw)return;trForm(k,x)};
box.appendChild(swipeItem(c,{ra:x.st==='done'?'↺ Rouvrir':'✔ Réalisé',la:'🗑 Supprimer',
right:()=>{const was=x.st,wd=x.dd;if(was==='done'){x.st='open';x.dd=''}else{x.st='done';x.dd=today();setTimeout(ossyWin,300)}save();render();undoBar(was==='done'?'Rouvert':'Marqué réalisé',()=>{x.st=was;x.dd=wd||''})},
left:()=>{const b=trashSnap(),i=db[k].indexOf(x);db[k]=db[k].filter(q=>q!==x);trashDiff(b);save();render();undoBar('Supprimé',()=>{db[k].splice(Math.min(i,db[k].length),0,x);db.trash=(db.trash||[]).filter(q=>q.x!==x)})}}))})};
q.oninput=()=>{s.q=q.value;draw()};draw()}
/* dates, cycle de vie, plan d’action */
const LEAD=6;
const MO={janv:1,janvier:1,'févr':2,'fév':2,'février':2,fevr:2,fevrier:2,mars:3,avr:4,avril:4,mai:5,juin:6,juil:7,juillet:7,'août':8,aout:8,sept:9,septembre:9,oct:10,octobre:10,nov:11,novembre:11,'déc':12,dec:12,'décembre':12,decembre:12};
function pd(s){s=String(s||'').toLowerCase().trim();let m=s.match(/^([a-zéèûô]+)\.?[\s\-\/]+(\d{2,4})$/);if(m&&MO[m[1]]){let y=+m[2];if(y<100)y+=y>50?1900:2000;return y*12+MO[m[1]]}
m=s.match(/^(\d{1,2})[\/\-](\d{4})$/);if(m)return +m[2]*12+ +m[1];
m=s.match(/^(\d{4})[\/\-](\d{1,2})/);if(m)return +m[1]*12+ +m[2];
m=s.match(/^(\d{4})$/);if(m)return +m[1]*12+1;return null}
const MOW=['janv','févr','mars','avr','mai','juin','juil','août','sept','oct','nov','déc'];
function fabTxt(s){s=String(s||'').trim();let m=s.match(/^(\d{1,2})\s*[\/\-.\s]\s*(\d{2}|\d{4})$/),mo,y;if(m){mo=+m[1];y=m[2]}else{m=s.match(/^(\d{4})\s*[\/\-.]\s*(\d{1,2})$/);if(!m)return s;y=m[1];mo=+m[2]}
if(mo<1||mo>12)return s;y=+y;if(y<100)y+=y>50?1900:2000;return MOW[mo-1]+'-'+y}
const nowM=()=>{const d=new Date();return d.getFullYear()*12+d.getMonth()+1};
const late=x=>{if(x.st==='done'||!x.ech)return false;const t=today();if(x.ech>=t)return false;try{for(let i=1;i<=60;i++){const d=addD(x.ech,i);if(d>t)return false;if(rjWork(d)&&!(db.hol||[]).includes(d))return true}}catch(_){}return true};
function obs(x){const o=x.o||'';if(/r[ée]forme/i.test(o)&&/20 ?ans/i.test(o)&&x.c==='Extincteur'){const f=pd(x.d);if(f!=null&&nowM()-f<240)return ''}return o}
function st(x){
if(x.c!=='Extincteur')return {k:'ok'};
if(x.hs)return {k:'rempl',a:0,t:'Appareil inutilisable en l’état'};
const f=pd(x.d);if(f==null)return {k:'unk',t:'Date de fabrication à corriger'};
const a=nowM()-f,co=/^co2/i.test(x.t||'');
if(x.ro==='nok')return {k:'rempl',a,t:'Réépreuve échouée : à remplacer'};
if(a>=240)return {k:'rempl',a,t:'20 ans atteints : à remplacer'};
if(co&&a>=120&&x.ro!=='ok')return {k:'reep',a,t:'10 ans atteints : réépreuve à faire'};
if(a>=240-LEAD)return {k:'soon',a,t:'20 ans dans '+(240-a)+' mois'};
if(co&&x.ro!=='ok'&&a>=120-LEAD)return {k:'soon',a,t:'Réépreuve dans '+(120-a)+' mois'};
return {k:'ok',a}}
