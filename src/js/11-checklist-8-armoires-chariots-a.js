/* ===== checklist 8 : armoires, chariots à mousse, haute pression, chariots élévateurs (ABC 2 kg) ===== */
const A2=x=>/^ABC\s*2\s*kg/i.test(x.t||'');
const ARI=[['t45','Tuyau souple Ø45 mm (20 m)'],['t70','Tuyau souple Ø70 mm (40 m)'],['r45','Robinet diffuseur Ø45 mm'],['cle','Clé tricoise'],['div','Division Ø70 / 2×45 mm'],['mas','Masque panoramique'],['r70','Robinet diffuseur Ø70 mm'],['cpo','Clé pour poteau d’incendie']];
const ARD=[['Poste gardiens (porte principale)',[4,2,4,2,1,3,0,1]],['Zone cafetière usine',[4,0,2,2,0,3,0,0]],['Atelier traitement des déchets',[4,2,2,2,1,3,2,1]],['Poste gardiens ADV',[3,2,2,2,1,3,1,0]],['Poste gardiens CENTRAL PVC',[4,0,2,2,0,2,0,0]],['Poste gardiens magasin C',[5,0,2,2,0,4,0,0]],['Zone quai (magasin C)',[4,2,2,2,1,4,0,1]],['Dérouleur GAINEUSE 3',[2,0,2,2,0,2,0,0]]];
const MOU1=['Présence des déformations sur le chariot','Présence des fuites de l’émulseur','Réservoir d’émulseur est plein','Le réservoir d’émulseur est bien fermé','Présence de la clé tricoise sur le chariot','La lance est en bon état','Les flexibles sont à leurs place','Les flexibles sont en bon état','Le tube d’émulseur est en bon état','Le détendeur de réglage est en bon état','Les roues sont en bon état','Les freins des roues sont en bon état'];
const MOU2=['La pression d’eau du RIA est supérieure à 2,5 bar','Le tuyau d’aspiration de la mousse est en bon état','Absence de fuites au niveau des connexions','La lance fonctionne normalement','Le mélange eau/émulseur est mousseux'];
const HP1=['Présence des déformations sur le réservoir d’eau','Présence des fuites d’eau sur le réservoir','Le réservoir d’eau est plein','Le niveau d’huile du moteur est correct','Le niveau d’huile de la pompe est correct','Présence des fuites d’huile','La batterie est en bon état','La connexion des câbles est en bon état','Le réservoir d’essence en bon état, branché et bien fermé','Les clés de contact sont en place','La barre de traction de démarreur est en bon état','La poignée du démarreur d’inversion est en bon état','Le tambour de flexible en bon état','La manivelle fixée et en bon état','Manœuvre facile du tuyau d’extinction','Le bidon de mousse en bon état','Le manomètre en bon état','Le levier d’adjonction de mousse est en bon état','Le réservoir de mousse plein','Le pistolet d’extinction en bon état','La poignée d’appui est en bon état','Le tube de mousse est en bon état','Le tube pulvérisateur est en bon état','Le crochet de fixation est en bon état','Les roues sont en bon état','Les freins des roues sont en bon état'];
const HP2=['Bruit anormal','Odeur anormale','Pression en fonctionnement 250 bar','Tuyau d’aspiration de mousse en bon état','Pulvérisation fine','Le levier d’accélération est en bon état','Flexible d’extinction en bon état'];
const HP3=['Présence des fuites d’eau sur le réservoir','Niveau d’huile du moteur','Niveau d’huile de la pompe correct','Présence des fuites d’huile'];
const C8L={};
const seqK=(p,a,o)=>a.map((l,j)=>{const k=p+(o+j+1);C8L[k]=l;return [k,l]});
const MS1=seqK('m',MOU1,0),MS2=seqK('m',MOU2,12),HS1=seqK('h',HP1,0),HS2=seqK('h',HP2,26),HS3=seqK('h',HP3,33);
ARI.forEach(([k,l])=>{C8L['a_'+k]='Manque : '+l;C8L['e_'+k]=l+' en mauvais état'});
const C8NAMES=['Chariot n°1 · Usine','Chariot n°2 · ADV','Chariot n°3 · Central PVC','Chariot n°4 · Magasin C'];
const C8Z={c8a4:'ADV',c8a6:'Magasin C',c8a7:'Magasin C',c8m2:'ADV',c8m4:'Magasin C',c8h1:'Magasin C'};
const c8Id=(k,a)=>({arm:'ARM',mou:'CHM',hp:'HP'}[k])+'-'+String(a.n).padStart(2,'0');
function mkC8(){return{arm:ARD.map((a,j)=>({u:'c8a'+(j+1),n:String(j+1).padStart(2,'0'),e:a[0],imp:a[1]})),mou:C8NAMES.map((n,j)=>({u:'c8m'+(j+1),n:String(j+1),e:n})),hp:[{u:'c8h1',n:'1',e:'Appareil haute pression · Magasin C'}]}}
const c8Prev=key=>{let[y,m]=key.slice(0,7).split('-').map(Number);m--;if(!m){m=12;y--}return y+'-'+String(m).padStart(2,'0')+'|7'};
const c8Sum=mo=>{const k=mo+'|7',c=db.c8||mkC8(),cd=db.cd[k]||{};const hp=cd[(c.hp[0]||{}).u];
return{arm:c.arm.filter(a=>cd[a.u]&&cd[a.u].s==='NC').length,mou:c.mou.filter(a=>cd[a.u]&&cd[a.u].s==='NC').length,hp:hp?scTxt(hp.tot-hp.nc.length,hp.tot):'—'}};
const c8Left=(mo)=>{const k=mo+'|7',cd=db.cd[k]||{};return c8Req(k).filter(u=>!cd[u]).length};
const c8Due=mo=>[3,6,9,12].includes(+mo.slice(5,7));
const c8Req=key=>{const c=db.c8||mkC8();return[...eqOf(7).map(x=>x.u),...c.arm.map(x=>x.u),...c.hp.map(x=>x.u),...(c8Due(key.slice(0,7))?c.mou.map(x=>x.u):[])]};
const reqOf=(i,key)=>i===7?c8Req(key):eqOf(i).map(x=>x.u);
const rec8=(key,u)=>(db.cd[key]||{})[u];
function c8Write(key,u,label,zone,rec,ph){
const m=db.cd[key]=db.cd[key]||{};if(rec){rec.d=today();m[u]=rec}else delete m[u];
const k=key+'|'+u;let e=db.ec.find(a=>a.ckk===k);
if(rec&&rec.s==='NC'){const ds=label+' — NC : '+(rec.dd||rec.nc.map(q=>clbl('abc',q)).join(', '))+(hasRem(rec.o)?' ('+rec.o+')':'');
if(!e)e=ncOpenEc(key,u)[0];
if(e)e.desc=ds;else{db.s.ec++;e={id:'ECA-'+String(db.s.ec).padStart(3,'0'),date:today(),z:zone||'',m:label,desc:ds,act:'',src:CKN[7],st:'open',ckk:k,g:'2 · Importante'};db.ec.unshift(e)}
if(ph!=null)e.p1=ph}
else{if(e&&e.st!=='done')db.ec=db.ec.filter(a=>a!==e);if(rec)ncFix(key,u)}
autoDone(key,7);save()}
const scTxt=(n,t)=>t?(n+'/'+t+' · '+Math.round(100*n/t)+' %'):'';
function phField(d,h,lab){d.appendChild(el('label',null,lab||'📷 Photo du problème (facultatif)'));const box=el('div');d.appendChild(box);
const draw=()=>{box.innerHTML='';if(h.v){const w=el('div','phv'),i=el('img');i.src=h.v;const x=el('button',null,'✕ Retirer');x.type='button';x.onclick=()=>{h.v='';draw()};w.append(i,x);box.appendChild(w)}else{const w=el('div','pt2');[['📷','Prendre une photo',1],['🖼','Galerie',0]].forEach(([ic,lb,cap])=>{const fi=el('input');fi.type='file';fi.accept='image/*';if(cap)fi.setAttribute('capture','environment');fi.hidden=true;fi.onchange=async()=>{if(fi.files[0]){try{h.v=await shrink(fi.files[0]);draw()}catch(e){info('Image illisible.')}}};const b=el('button');b.type='button';b.innerHTML='<b>'+ic+'</b>'+lb;b.onclick=()=>fi.click();w.append(b,fi)});box.appendChild(w)}};draw()}
const ecPh=ck=>{const e=db.ec.find(z=>z.ckk===ck);return e&&e.p1||''};
function c8WriteArm(key,a,ttl,rec,ph){
const m=db.cd[key]=db.cd[key]||{};if(rec){rec.d=today();m[a.u]=rec}else delete m[a.u];
const pre=key+'|'+a.u+'|',nc=rec?rec.nc:[],suf=k=>'|7|'+a.u+'|'+k;
nc.forEach(k=>{const kk=k.slice(2),j=ARI.findIndex(r=>r[0]===kk),l=ARI[j][1],imp=a.imp[j],ex=rec.q&&rec.q[kk]!=null?rec.q[kk]:imp;
const tx=k[0]==='a'?'manque '+(imp-ex)+' '+l+' ('+ex+'/'+imp+')':l+' en mauvais état',ds=ttl+' — NC : '+tx+(hasRem(rec.o)?' ('+rec.o+')':''),ck=pre+k;
let e=db.ec.find(z=>z.ckk===ck)||db.ec.find(z=>z.st!=='done'&&z.ckk&&z.ckk.endsWith(suf(k)));
if(e){e.desc=ds;if(e.st==='done'&&e.ckk===ck){e.st='open';delete e.dd}}
else{db.s.ec++;e={id:'ECA-'+String(db.s.ec).padStart(3,'0'),date:today(),z:a.e,m:ttl,desc:ds,act:'',src:CKN[7],st:'open',ckk:ck,g:'2 · Importante'};db.ec.unshift(e)}
if(ph!=null)e.p1=ph});
db.ec.filter(z=>z.st!=='done'&&z.ckk&&z.ckk.indexOf('|7|'+a.u+'|')>0&&!nc.includes(z.ckk.split('|').pop())).forEach(e=>{
if(e.ckk.startsWith(pre)&&(e.date===today()||!rec))db.ec=db.ec.filter(q=>q!==e);else if(rec){e.st='done';e.dd=today()}});
autoDone(key,7);save()}
function armReconcile(key){let ch=0;(db.c8.arm||[]).forEach(a=>{const r=rec8(key,a.u);if(!r||r.s!=='NC'||!r.q)return;const q=Object.assign({},r.q),ns=new Set(r.ns||[]);let mod=0;
r.nc.forEach(k=>{const e=db.ec.find(z=>z.ckk===key+'|'+a.u+'|'+k);if(e&&e.st==='done'){const kk=k.slice(2),j=ARI.findIndex(x=>x[0]===kk);q[kk]=a.imp[j];ns.delete(kk);mod=1}});
if(mod){const n=c8ArmRec(a,q,ns,r.o);n.d=r.d;db.cd[key][a.u]=n;ch=1}});if(ch)save()}
function c8Bilan(){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'Bilan des armoires'));const miss={},bad={};
db.ec.filter(e=>e.st!=='done'&&e.ckk&&e.ckk.split('|').length===4&&e.ckk.split('|')[1]==='7').forEach(e=>{const[mo,,u,k]=e.ckk.split('|'),a=db.c8.arm.find(z=>z.u===u),r=(db.cd[mo+'|7']||{})[u];if(!a||!r)return;
const kk=k.slice(2),j=ARI.findIndex(x=>x[0]===kk),imp=a.imp[j],ex=r.q&&r.q[kk]!=null?r.q[kk]:imp,mi=k[0]==='a',B=mi?miss:bad,n=mi?imp-ex:1;
(B[kk]=B[kk]||{n:0,w:[]}).n+=n;B[kk].w.push('n° '+a.n+(mi?' ('+n+')':''))});
const T=['📋 *Bilan armoires · '+fr(today())+'*'],lines=(B,pre)=>Object.keys(B).map(kk=>ARI.find(x=>x[0]===kk)[1]+(pre?' ×'+B[kk].n:'')+' — '+B[kk].w.join(', '));
const sec=(ti,arr,empty)=>{d.appendChild(el('label',null,ti));if(!arr.length)d.appendChild(el('div','meta',empty));arr.forEach(s=>d.appendChild(el('div','note',s)));T.push('','*'+ti+'*');arr.length?arr.forEach(s=>T.push('- '+s)):T.push(empty)};
sec('À racheter / à remettre',lines(miss,1),'Rien ne manque');sec('En mauvais état (à remplacer)',lines(bad,0),'Rien à signaler');
const ms=[],dt=PD(today().slice(0,7)+'-01');for(let i=0;i<6;i++){ms.push(iso(dt).slice(0,7));dt.setMonth(dt.getMonth()-1)}
const rk=db.c8.arm.map(a=>[a,ms.reduce((s,mo)=>{const r=(db.cd[mo+'|7']||{})[a.u];return s+(r&&r.nc?r.nc.length:0)},0)]).sort((p,q)=>q[1]-p[1]),mx=Math.max(1,...rk.map(r=>r[1]));
d.appendChild(el('label',null,'Problèmes sur 6 mois (par armoire)'));T.push('','*Problèmes sur 6 mois*');
rk.forEach(([a,n])=>{const r=el('div','sub'),b=el('div','prog'),i=el('i');i.style.width=Math.round(100*n/mx)+'%';b.appendChild(i);r.append(el('div',null,'n° '+a.n+' · '+a.e+' : '+(n||'aucun')),b);d.appendChild(r);T.push('- n° '+a.n+' '+a.e+' : '+n)});
const row=el('div','row'),sh=el('button','btn pri','📤 Partager'),cl=el('button','btn','Fermer');sh.onclick=()=>{d.close();shareIt(T.join('\n'))};cl.onclick=()=>d.close();row.append(sh,cl);d.appendChild(row);if(!d.open)d.showModal()}
const c8Draw=kind=>{
const W='<svg class="dw" viewBox="0 0 240 200" role="img" aria-label="Schéma indicatif"><rect width="240" height="200" fill="#e6ebed"/>';
if(kind==='mou')return W+
'<path d="M150 60V34q0-9-9-9h-34" fill="none" stroke="#b71c1c" stroke-width="5"/><rect x="150" y="150" width="2" height="2" fill="none"/><path d="M58 164l92-12" stroke="#b71c1c" stroke-width="5" fill="none"/><rect x="154" y="58" width="22" height="64" rx="3" fill="#b71c1c" stroke="#6d0f0f"/>'+
P('m1 m2 m3','<path d="M36 74h114v66l-22 22H58l-22-22z" fill="#f2c200" stroke="#8a6d00" stroke-width="2"/><path d="M58 140h70" stroke="#c9a000" stroke-width="2"/>')+
P('m4','<rect x="44" y="66" width="18" height="8" rx="3" fill="#222" stroke="#000"/>')+
P('m10 m17','<path d="M44 52h30v16H44z" fill="#f2c200" stroke="#8a6d00" stroke-width="2"/><circle cx="59" cy="52" r="5" fill="#d9a900" stroke="#8a6d00"/>')+
P('m13','<circle cx="68" cy="45" r="6" fill="#fff" stroke="#333" stroke-width="2"/><path d="M68 45l3-3" stroke="#c62828" stroke-width="2"/>')+
P('m15','<circle cx="36" cy="58" r="8" fill="#b9bec2" stroke="#444" stroke-width="2"/><circle cx="36" cy="58" r="4" fill="#666"/><circle cx="92" cy="72" r="7" fill="#b9bec2" stroke="#444" stroke-width="2"/><circle cx="106" cy="74" r="7" fill="#b9bec2" stroke="#444" stroke-width="2"/>')+
P('m9','<rect x="66" y="62" width="6" height="14" rx="2" fill="#e0b400" stroke="#8a6d00"/>')+
P('m14','<path d="M72 46C74 28 84 18 92 8" fill="none" stroke="#7fc4e8" stroke-width="3.5"/><rect x="88" y="10" width="7" height="8" fill="#b9bec2" stroke="#444"/>')+
P('m7 m8','<ellipse cx="122" cy="62" rx="26" ry="20" fill="none" stroke="#c62828" stroke-width="9"/><ellipse cx="122" cy="62" rx="14" ry="10" fill="none" stroke="#c62828" stroke-width="7"/><path d="M96 66l-6 8M104 70l0 6" stroke="#8e1b1b" stroke-width="7"/>')+
P('m6 m16','<rect x="162" y="30" width="5" height="30" fill="#aaa" stroke="#555"/><path d="M158 26h14l6-8" fill="none" stroke="#777" stroke-width="5"/><rect x="156" y="24" width="14" height="8" rx="2" fill="#9aa0a4" stroke="#444"/>')+
P('m5','<path d="M186 66v28q0 8-8 8h-4" fill="none" stroke="#666" stroke-width="4"/><circle cx="173" cy="102" r="3" fill="#666"/>')+
P('m11','<circle cx="168" cy="150" r="27" fill="#222" stroke="#000" stroke-width="2"/><circle cx="168" cy="150" r="13" fill="#c62828" stroke="#6d0f0f"/><circle cx="168" cy="150" r="4" fill="#ddd"/><circle cx="56" cy="178" r="10" fill="#222"/><circle cx="108" cy="182" r="10" fill="#222"/>')+
P('m12','<rect x="60" y="164" width="16" height="5" rx="2" fill="#e53935" stroke="#7f1717"/><rect x="112" y="168" width="16" height="5" rx="2" fill="#e53935" stroke="#7f1717"/>')+'</svg>';
return W+
'<rect x="8" y="148" width="168" height="7" rx="2" fill="#b71c1c" stroke="#6d0f0f"/><path d="M180 70v78" stroke="#777" stroke-width="4"/>'+
P('h1 h2 h3 h34','<rect x="12" y="98" width="76" height="50" rx="8" fill="#4f8fc0" stroke="#27597f" stroke-width="2"/><rect x="40" y="93" width="20" height="7" rx="2" fill="#333"/><path d="M20 112h60" stroke="#8fc0e3" stroke-width="2"/>')+
P('h13','<circle cx="50" cy="60" r="30" fill="#9aa0a4" stroke="#444" stroke-width="3"/><circle cx="50" cy="60" r="9" fill="#666" stroke="#222"/>')+
P('h15 h33','<circle cx="50" cy="60" r="22" fill="none" stroke="#e08a1e" stroke-width="7"/><circle cx="50" cy="60" r="15" fill="none" stroke="#e08a1e" stroke-width="5"/><path d="M72 62q16 6 20 24" fill="none" stroke="#e08a1e" stroke-width="5"/>')+
P('h14','<path d="M50 60h22" stroke="#222" stroke-width="3"/><circle cx="74" cy="60" r="4" fill="#333"/>')+
P('h16 h19','<rect x="94" y="60" width="16" height="30" rx="4" fill="#f2c200" stroke="#8a6d00" stroke-width="2"/><rect x="98" y="55" width="8" height="6" fill="#333"/>')+
P('h30','<path d="M102 90v10q0 8 -10 8h-2" fill="none" stroke="#7fc4e8" stroke-width="3.5"/>')+
P('h18','<path d="M112 84l12-8" stroke="#222" stroke-width="3.5"/><circle cx="125" cy="75" r="3" fill="#c62828"/>')+
P('h5 h36 h6 h37','<rect x="90" y="106" width="20" height="40" rx="4" fill="#8a8f93" stroke="#444" stroke-width="2"/><circle cx="100" cy="114" r="4" fill="#f2c200" stroke="#333"/>')+
P('h17 h29','<circle cx="100" cy="100" r="6" fill="#fff" stroke="#333" stroke-width="2"/><path d="M100 100l3-3" stroke="#c62828" stroke-width="2"/>')+
P('h9','<rect x="116" y="88" width="40" height="16" rx="5" fill="#c62828" stroke="#6d0f0f" stroke-width="2"/><rect x="132" y="84" width="8" height="5" fill="#222"/>')+
P('h6 h27 h28 h37','<rect x="112" y="106" width="52" height="42" rx="5" fill="#555a5e" stroke="#222" stroke-width="2"/><path d="M118 116h40M118 124h40M118 132h40" stroke="#777" stroke-width="2"/>')+
P('h4 h35','<circle cx="124" cy="140" r="4" fill="#f2c200" stroke="#333"/>')+
P('h12','<path d="M116 106v-12" stroke="#222" stroke-width="4"/><rect x="112" y="90" width="9" height="5" rx="2" fill="#222"/>')+
P('h11','<path d="M164 128h10" stroke="#222" stroke-width="3"/><rect x="174" y="124" width="7" height="9" rx="2" fill="#222"/>')+
P('h32','<path d="M152 106l8-14" stroke="#c62828" stroke-width="4"/><circle cx="160" cy="92" r="3" fill="#c62828"/>')+
P('h10','<circle cx="150" cy="118" r="5" fill="#d9a900" stroke="#6b4a10"/><path d="M150 118v6" stroke="#6b4a10" stroke-width="2"/>')+
P('h7','<rect x="150" y="136" width="22" height="12" rx="2" fill="#111" stroke="#000"/><rect x="154" y="133" width="4" height="3" fill="#c62828"/><rect x="164" y="133" width="4" height="3" fill="#888"/>')+
P('h8','<path d="M156 133q-4-12 4-14M166 133q6-6-2-14" fill="none" stroke="#c62828" stroke-width="2.5"/>')+
P('h20','<rect x="192" y="58" width="26" height="12" rx="3" fill="#8a8f93" stroke="#333" stroke-width="2"/>')+
P('h21','<rect x="198" y="70" width="7" height="18" rx="2" fill="#222"/>')+
P('h22','<rect x="216" y="60" width="20" height="5" rx="2" fill="#f2c200" stroke="#8a6d00"/>')+
P('h23','<rect x="216" y="66" width="20" height="3" rx="1" fill="#555"/>')+
P('h31','<path d="M236 56l4-4M237 64h3M236 70l4 4" stroke="#4f8fc0" stroke-width="2"/>')+
P('h24','<path d="M186 50v22q0 4 4 4h2" fill="none" stroke="#555" stroke-width="4"/>')+
P('h25','<circle cx="46" cy="170" r="24" fill="#222" stroke="#000" stroke-width="2"/><circle cx="46" cy="170" r="10" fill="#9aa0a4" stroke="#333"/><circle cx="150" cy="180" r="11" fill="#222"/>')+
P('h26','<rect x="64" y="166" width="14" height="5" rx="2" fill="#e53935" stroke="#7f1717"/><rect x="146" y="170" width="14" height="4" rx="2" fill="#e53935" stroke="#7f1717"/>')+'</svg>'};
function c8Pts(key,u,title,meta,secs,pv){
const old=rec8(key,u)||{},nc=new Set(old.nc||[]),d=$('#dlg');d.innerHTML='';d.className='';
d.appendChild(el('h2',null,title));d.appendChild(el('div','meta',meta));
const dw=el('div','dsk'),cp=el('div','cap','Touchez un point pour l’allumer · glissez le schéma pour le tourner (indicatif).'),kd=u.slice(0,3)==='c8m'?'mou':'hp',v3=d3view(c8Draw(kd),kd==='mou'?{m11:26,m12:30,m6:18,m5:20}:{h25:26,h26:30,h20:18,h24:10});dw.append(v3.el,cp);d.appendChild(dw);
let vi=null,n=0;const sc=el('div','note');const upd=()=>{sc.textContent='Score : '+scTxt(n-nc.size,n)+' (objectif 100 %)'};
secs.forEach(s=>{d.appendChild(el('label',null,s[0]));s[1].forEach(([k,l])=>{n++;
const r=el('div','cr'),tx=el('div','crt'),bc=el('button','tg ok','C'),bn=el('button','tg no','NC'),tb=el('div');
tx.appendChild(el('i',null,String(n)));tb.appendChild(el('b',null,l));tx.appendChild(tb);
const paint=()=>{bc.classList.toggle('on',!nc.has(k));bn.classList.toggle('on',nc.has(k));upd()};
if(pv&&pv.k===k){vi=el('input');vi.inputMode='decimal';vi.placeholder=pv.l;vi.value=old.v||'';tb.appendChild(vi);
vi.oninput=()=>{if(pv.min!=null){const v=parseFloat(vi.value.replace(',','.'));if(!isNaN(v)){v<pv.min?nc.add(k):nc.delete(k)}paint()}}}
const sh=()=>{v3.hl(k);cp.textContent=l};tx.onclick=sh;bc.onclick=()=>{nc.delete(k);paint();sh()};bn.onclick=()=>{nc.add(k);paint();sh()};
r.append(tx,bc,bn);d.appendChild(r);paint()})});
d.appendChild(sc);upd();const phh={v:ecPh(key+'|'+u)};phField(d,phh);
const oi=remField(d,old);
const row=el('div','row'),ok=el('button','btn pri','Enregistrer');
ok.onclick=()=>{const v=vi?vi.value.trim():'';if(pv&&pv.min!=null&&v!==''&&parseFloat(v.replace(',','.'))<pv.min)nc.add(pv.k);
const rc={s:nc.size?'NC':'C',nc:[...nc],v,tot:n,o:remVal(oi)};
c8Write(key,u,title,'',rc,phh.v);d.close();render()};
const no=el('button','btn','Annuler');no.onclick=()=>d.close();row.append(ok,no);
if(old.s){const rm=el('button','btn del','Retirer');rm.onclick=()=>{c8Write(key,u,title,'',null);d.close();render()};row.appendChild(rm)}
d.appendChild(row);if(!d.open)d.showModal()}
const c8ArmDraw=(a,q)=>{
const bd=(k,x,y)=>{const j=ARI.findIndex(r=>r[0]===k),imp=a.imp[j],ex=q[k]==null?imp:q[k],lo=ex<imp;return '<g><circle cx="'+x+'" cy="'+y+'" r="8" fill="'+(lo?'#c62828':'#17715a')+'" stroke="#fff" stroke-width="1.5"/><text x="'+x+'" y="'+(y+3)+'" font-size="7.5" font-weight="700" text-anchor="middle" fill="#fff">'+ex+'/'+imp+'</text></g>'};
const has=k=>a.imp[ARI.findIndex(r=>r[0]===k)]>0;
let s='<svg class="dw" viewBox="0 0 240 200" role="img" aria-label="Schéma indicatif de l’armoire"><rect width="240" height="200" fill="#e6ebed"/><rect x="6" y="6" width="228" height="188" rx="6" fill="#c62828" stroke="#7f1717" stroke-width="2"/><rect x="14" y="22" width="212" height="164" rx="3" fill="#d9dee1" stroke="#7f1717"/><text x="120" y="17" font-size="10" font-weight="700" text-anchor="middle" fill="#fff" letter-spacing="2">ARMOIRE INCENDIE</text><rect x="14" y="94" width="212" height="5" fill="#9aa0a4"/><rect x="14" y="184" width="212" height="2" fill="#9aa0a4"/>';
if(has('t45'))s+=P('t45','<circle cx="46" cy="58" r="26" fill="#cfc29a" stroke="#8a7d52" stroke-width="2"/><circle cx="46" cy="58" r="18" fill="none" stroke="#a89a6b" stroke-width="3"/><circle cx="46" cy="58" r="10" fill="#e6ebed" stroke="#8a7d52"/><rect x="66" y="62" width="10" height="8" rx="2" fill="#c9a227" stroke="#6b4a10"/>')+bd('t45',22,34);
if(has('t70'))s+=P('t70','<circle cx="108" cy="56" r="30" fill="#b9ad86" stroke="#7a6e46" stroke-width="2"/><circle cx="108" cy="56" r="21" fill="none" stroke="#968a5f" stroke-width="3.5"/><circle cx="108" cy="56" r="11" fill="#e6ebed" stroke="#7a6e46"/><rect x="130" y="62" width="12" height="10" rx="2" fill="#c9a227" stroke="#6b4a10"/>')+bd('t70',84,30);
if(has('div'))s+=P('div','<path d="M152 60h14M159 60v22M159 60l-8-14M159 60l8-14" stroke="#b8860b" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="159" cy="74" r="7" fill="none" stroke="#c62828" stroke-width="3"/><circle cx="151" cy="46" r="5" fill="#c9a227" stroke="#6b4a10"/><circle cx="167" cy="46" r="5" fill="#c9a227" stroke="#6b4a10"/>')+bd('div',150,30);
if(has('mas'))s+=P('mas','<path d="M180 40q22-8 42 0v22q0 22-21 28q-21-6-21-28z" fill="#3b4a55" stroke="#1d262c" stroke-width="2"/><path d="M186 50q15-5 30 0v14q-15 8-30 0z" fill="#9fd1e6" stroke="#1d262c"/><circle cx="201" cy="82" r="8" fill="#6b7780" stroke="#1d262c" stroke-width="2"/>')+bd('mas',182,34);
if(has('r45'))s+=P('r45','<rect x="22" y="130" width="52" height="9" rx="3" fill="#8a8f93" stroke="#444"/><rect x="14" y="128" width="12" height="13" rx="2" fill="#c9a227" stroke="#6b4a10"/><path d="M44 130l6-12h8l-4 12" fill="#444" stroke="#222"/><rect x="72" y="128" width="8" height="13" rx="2" fill="#555"/>')+bd('r45',26,116);
if(has('r70'))s+=P('r70','<rect x="96" y="154" width="50" height="12" rx="4" fill="#8a8f93" stroke="#444"/><rect x="88" y="151" width="14" height="18" rx="2" fill="#c9a227" stroke="#6b4a10"/><path d="M122 154l7-14h9l-4 14" fill="#444" stroke="#222"/><rect x="144" y="151" width="9" height="18" rx="2" fill="#555"/>')+bd('r70',100,142);
if(has('cle'))s+=P('cle','<path d="M184 150q-18 0-18 18q0 10 12 10" fill="none" stroke="#555" stroke-width="5" stroke-linecap="round"/><rect x="182" y="146" width="22" height="6" rx="2" fill="#555"/>')+bd('cle',176,120);
if(has('cpo'))s+=P('cpo','<rect x="198" y="112" width="26" height="7" rx="2" fill="#6d6d6d" stroke="#333"/><rect x="208" y="118" width="7" height="36" rx="2" fill="#6d6d6d" stroke="#333"/>')+bd('cpo',212,106);
return s+'</svg>'};
function c8Arm(key,a){
const old=rec8(key,a.u)||{},q=Object.assign({},old.q),ns=new Set(old.ns||[]),d=$('#dlg');d.innerHTML='';d.className='';
const ttl='Armoire n° '+a.n+' · '+a.e;d.appendChild(el('h2',null,ttl));d.appendChild(el('div','meta','Existant = ce que vous trouvez dans l’armoire (par défaut = implanté). Touchez − si quelque chose manque.'));
const v3a=d3view(c8ArmDraw(a,q)),dwa=el('div','dsk'),cpa=el('div','cap','Touchez un équipement pour l’allumer · glissez pour tourner (rouge = il en manque).');dwa.append(v3a.el,cpa);d.appendChild(dwa);let hk='';
const redraw=()=>{v3a.set(c8ArmDraw(a,q));v3a.hl(hk)};
{const pr=rec8(c8Prev(key),a.u);if(pr)d.appendChild(el('div','note'+(pr.s==='NC'?' warn':''),'Mois précédent : '+(pr.s==='NC'?pr.dd||'non conforme':'tout conforme')))}
ARI.forEach(([k,l],j)=>{const imp=a.imp[j];if(!imp)return;if(q[k]==null)q[k]=imp;
const r=el('div','cr'),tx=el('div','crt'),tb=el('div');tb.appendChild(el('b',null,l));tb.appendChild(el('span','meta','Implanté : '+imp));tx.appendChild(tb);
const mi=el('button','tg','−'),pl=el('button','tg','+'),vl=el('b',null,String(q[k])),bc=el('button','tg ok','C'),bn=el('button','tg no','NC');vl.style.cssText='min-width:22px;text-align:center;align-self:center';
const paint=()=>{vl.textContent=q[k];vl.style.color=q[k]<imp?'#c62828':'';redraw();bc.classList.toggle('on',!ns.has(k));bn.classList.toggle('on',ns.has(k))};
tx.onclick=()=>{hk=k;cpa.textContent=l+' · implanté '+imp;redraw()};
mi.onclick=()=>{if(q[k]>0)q[k]--;paint()};pl.onclick=()=>{q[k]++;paint()};bc.onclick=()=>{ns.delete(k);paint()};bn.onclick=()=>{ns.add(k);paint()};
r.append(tx,mi,vl,pl,bc,bn);d.appendChild(r);paint()});
const phh={v:(db.ec.find(z=>z.ckk&&z.ckk.startsWith(key+'|'+a.u+'|'))||{}).p1||''};phField(d,phh);
const oi=remField(d,old);
const row=el('div','row'),ok=el('button','btn pri','Enregistrer');
ok.onclick=()=>{c8WriteArm(key,a,ttl,c8ArmRec(a,q,ns,remVal(oi)),phh.v);d.close();render()};
const no=el('button','btn','Annuler');no.onclick=()=>d.close();row.append(ok,no);
if(old.s){const rm=el('button','btn del','Retirer');rm.onclick=()=>{c8WriteArm(key,a,ttl,null);d.close();render()};row.appendChild(rm)}
d.appendChild(row);if(!d.open)d.showModal()}
function c8ArmRec(a,q,ns,o){
const nc=[],tx=[];ARI.forEach(([k,l],j)=>{const imp=a.imp[j];if(!imp)return;const ex=q[k]==null?imp:q[k];
if(ex<imp){nc.push('a_'+k);tx.push('manque '+(imp-ex)+' '+l+' ('+ex+'/'+imp+')')}
if(ns.has(k)){nc.push('e_'+k);tx.push(l+' en mauvais état')}});
return{s:nc.length?'NC':'C',nc,q,ns:[...ns],dd:tx.join(' ; '),o}}
function c8Edit(kind,a){
const arm=kind==='arm',v={n:a?a.n:'',e:a?a.e:'',z:a?a.z||'':'',ph:a?a.ph||'':''};if(arm)ARI.forEach((_,j)=>{v['i'+j]=a?String(a.imp[j]):''});
const f=[{k:'n',l:'Numéro'},{k:'e',l:arm?'Emplacement précis':'Nom / emplacement'},{k:'z',l:'Zone',t:'zone'},{k:'ph',l:'Photo (facultatif)',t:'photo'}];
if(arm)ARI.forEach(([,l],j)=>f.push({k:'i'+j,l:'Implanté · '+l+' (0 ou vide = non prévu)',t:'num'}));
openForm({title:(a?'Modifier ':'Nouvelle ')+(arm?'armoire':kind==='hp'?'fiche haute pression':'chariot à mousse'),req:'e',v,fields:f,
save:x=>{const o=a||{u:'c8'+(arm?'a':'m')+uid(),n:'',e:''};o.n=(x.n||'').trim();o.e=(x.e||'').trim();o.z=x.z||'';o.ph=x.ph||'';if(arm)o.imp=ARI.map((_,j)=>Math.max(0,parseInt(x['i'+j])||0));if(!a)db.c8[kind].push(o)},
del:a&&kind!=='hp'&&db.c8[kind].length>1?()=>{db.c8[kind]=db.c8[kind].filter(q=>q!==a)}:null})}
function c8Fiche(kind,a){
const d=$('#dlg');d.innerHTML='';d.className='';const cm=today().slice(0,7)+'|7',r=rec8(cm,a.u),id=c8Id(kind,a);
const nm={arm:'Armoire d’incendie n° '+a.n,mou:'Chariot à mousse · '+a.e,hp:'Appareil haute pression · Magasin C'}[kind],T=['*'+id+' — '+nm+'*'];
d.appendChild(el('h2',null,nm));d.appendChild(cps(['🆔 '+id,a.z&&'🏭 '+a.z,kind!=='mou'&&a.e&&'📍 '+a.e]));
if(a.z)T.push('Zone : '+a.z);if(a.e)T.push('Emplacement : '+a.e);
if(a.ph){const im=el('img');im.src=a.ph;im.style.cssText='width:100%;max-height:220px;object-fit:cover;border-radius:14px;margin:8px 0';im.onclick=()=>zoom(a.ph);d.appendChild(im)}
else{const fi=el('input');fi.type='file';fi.accept='image/*';fi.setAttribute('capture','environment');fi.hidden=true;fi.onchange=async()=>{if(fi.files[0]){try{a.ph=await shrink(fi.files[0]);save();c8Fiche(kind,a)}catch(e){info('Image illisible.')}}};
const pb=el('button','btn sm','📷 Ajouter une photo de l’emplacement');pb.style.margin='8px 0';pb.onclick=()=>fi.click();d.append(pb,fi)}
if(kind==='arm'){d.appendChild(el('label',null,'Contenu'));T.push('Contenu :');ARI.forEach(([k,l],j)=>{const imp=a.imp[j];if(!imp)return;const ex=r&&r.q&&r.q[k]!=null?r.q[k]:null;
const s=l+' : '+imp+' prévu(s)'+(ex!=null?' · '+ex+' trouvé(s)':'');d.appendChild(el('div','note'+(ex!=null&&ex<imp?' warn':''),s));T.push('- '+s)})}
if(kind==='mou'){d.appendChild(el('div','meta','Contrôle trimestriel · 12 points à l’arrêt + 5 en marche · pression ≥ 2,5 bar'))}
if(kind==='hp'){d.appendChild(el('div','meta','Contrôle mensuel · 37 points · objectif 100 %'))}
d.appendChild(el('label',null,'État'));
const sx=r?(r.s==='NC'?'NC ce mois : '+(r.dd||r.nc.length+' point(s)'):'✔ Conforme ce mois'):'À contrôler ce mois';d.appendChild(el('div','note'+(r&&r.s==='NC'?' warn':''),sx));T.push('État : '+sx);
const E=db.ec.filter(e=>e.st!=='done'&&e.ckk&&e.ckk.split('|')[1]==='7'&&e.ckk.split('|')[2]===a.u);
if(E.length){d.appendChild(el('label',null,'Écarts ouverts ('+E.length+')'));E.forEach(e=>{const n=el('div','note warn',e.id+' · '+(e.desc||'')+'  ›');n.style.cursor='pointer';n.onclick=()=>{d.close();view='ec';S.ec=S.ec||{tab:'open',q:'',f:''};render();trForm('ec',e)};d.appendChild(n)});T.push('Écarts ouverts : '+E.length)}
const H=Object.keys(db.cd).filter(k=>/\|7$/.test(k)&&db.cd[k][a.u]).sort().reverse().slice(0,6);
d.appendChild(el('label',null,'Historique des contrôles'));
if(!H.length)d.appendChild(el('div','meta','Aucun contrôle enregistré.'));
H.forEach(k=>{const q=db.cd[k][a.u];d.appendChild(el('div','note'+(q.s==='NC'?' warn':''),mlab(k.slice(0,7))+' · '+(q.s==='NC'?'NC : '+(q.dd||q.nc.length+' point(s)'):'conforme')+(q.d?' · '+frs(q.d):'')))});
if(H.length)T.push('Dernier contrôle : '+mlab(H[0].slice(0,7)));
const row=el('div','row'),go=el('button','btn pri','Contrôler maintenant'),ed=el('button','btn','✎ Modifier'),sh=el('button','btn','📤'),cl=el('button','btn','Fermer');
go.onclick=()=>{d.close();S.cz={i:7,key:cm};view='cz';render();scrollTo(0,0)};ed.onclick=()=>{d.close();c8Edit(kind,a)};sh.onclick=()=>{d.close();shareIt(T.join('\n'))};cl.onclick=()=>d.close();
row.append(go,ed,sh,cl);d.appendChild(row);if(!d.open)d.showModal()}
function viewC8(m,key){
armReconcile(key);const z=S.cz,c=db.c8,mo=key.slice(0,7),due=c8Due(mo),A=eqOf(7),R=c8Req(key),V=R.filter(u=>rec8(key,u)).length;
const top=el('div','tabs'),bk=el('button','chip','← Checklists');bk.onclick=()=>{view='ck';render();scrollTo(0,0)};
const hh=el('button','chip','Historique');hh.onclick=()=>{S.hz={i:7};view='hz';render();scrollTo(0,0)};
const shc=el('button','chip','📤');shc.onclick=()=>shareIt(txtCk(7,key));const bl=el('button','chip','📋 Bilan armoires');bl.onclick=c8Bilan;top.append(bk,bl,hh,shc);
const h=el('div','sub');h.append(el('b',null,CKN[7]+' · '+mo),el('div',null,'Vérifiés : '+V+' / '+R.length+(due?'':' · chariots à mousse : pas ce mois (trimestriel)')));
const pg=el('div','prog'),pi=el('i');pi.style.width=pct(V,R.length)+'%';pg.appendChild(pi);const pw=el('div','sub');pw.appendChild(pg);
const by=el('div','sub'),bi=el('input');bi.placeholder='Contrôle fait par (nom)';bi.value=db.who[key]||'';bi.onchange=()=>{db.who[key]=bi.value.trim();save()};by.appendChild(bi);
m.append(top,h,pw,by);z.op=z.op||{};
const sec=(id,ttl,sub,fill)=>{const open=z.op[id]!==false,hd=el('div','sub'),b=el('b',null,(open?'▾ ':'▸ ')+ttl);hd.style.cursor='pointer';hd.append(b,el('div','meta',sub));hd.onclick=()=>{z.op[id]=!open;render()};m.appendChild(hd);if(open){const bx=el('div','list');fill(bx);m.appendChild(bx)}};
const row=(u,t1,t2,r,go,quick,scr)=>{const it=el('div','item eqr'),tx=el('div','tx');tx.appendChild(el('b',null,t1));if(t2)tx.appendChild(el('div','meta',t2));
if(r&&r.s==='NC')tx.appendChild(el('div','note warn',r.dd||r.nc.map(q=>clbl('abc',q)).join(', ')));
if(r&&r.cr)tx.appendChild(el('div','meta ncr','⟳ Non corrigée depuis '+mlab(r.cr)));
if(!r){const pr=rec8(c8Prev(key),u);if(pr&&pr.s==='NC')tx.appendChild(el('div','meta','⚠ Mois précédent : '+(pr.dd||pr.nc.map(q=>clbl('abc',q)).join(', '))))}
if(r&&scr)tx.appendChild(el('div','meta','Score : '+scTxt(r.tot-r.nc.length,r.tot)));
if(r&&r.v)tx.appendChild(el('div','meta','Valeur relevée : '+r.v));
const b=el('span','st'+(r?(r.s==='NC'?' n':' c'):''),r?(r.s==='NC'?'NC':'✔ C'):'À vérifier');it.append(tx,b);
if(!r&&quick){const q=el('button','btn sm pri','✔');q.title='Tout conforme';q.onclick=e=>{e.stopPropagation();quick();render()};it.appendChild(q)}
if(r&&r.ca&&quick){const q=el('button','btn sm pri','✔ Corrigée');q.title='La NC est corrigée : conforme ce mois';q.onclick=e=>{e.stopPropagation();quick();render()};it.appendChild(q)}
it.onclick=go;return it};
const ptsQ=(u,t,n)=>()=>c8Write(key,u,t,'',{s:'C',nc:[],v:'',tot:n,o:''});
sec('arm','🗄️ Armoires d’incendie (FC-83)',c.arm.filter(a=>rec8(key,a.u)).length+' / '+c.arm.length+' · mensuel',bx=>{
const rest=c.arm.filter(a=>!rec8(key,a.u)),bar=el('div','mini');
if(rest.length>1){const ba=el('button','btn sm pri','✔ Les '+rest.length+' restantes : tout conforme');ba.onclick=()=>ask('Marquer '+rest.length+' armoire(s) comme conformes (tout est présent et en bon état) ?',()=>{rest.forEach(a=>c8WriteArm(key,a,'Armoire n° '+a.n+' · '+a.e,c8ArmRec(a,{},new Set(),'')));render()},'Oui, tout conforme');bar.appendChild(ba)}
const ad=el('button','btn sm','+ Armoire');ad.onclick=()=>c8Edit('arm',null);bar.appendChild(ad);bx.appendChild(bar);
c.arm.forEach(a=>{const t='Armoire n° '+a.n+' · '+a.e;
const it=row(a.u,'Armoire n° '+a.n,a.e,rec8(key,a.u),()=>c8Arm(key,a),()=>c8WriteArm(key,a,t,c8ArmRec(a,{},new Set(),'')));
const ed=el('button','btn sm','✎');ed.title='Modifier';ed.onclick=e=>{e.stopPropagation();c8Edit('arm',a)};it.appendChild(ed);bx.appendChild(it)})});
sec('mou','🧯 Chariots à mousse (FC-84)',(due?c.mou.filter(a=>rec8(key,a.u)).length+' / '+c.mou.length+' · trimestriel : à faire ce mois':'Trimestriel (mars, juin, sept., déc.) · pas obligatoire ce mois'),bx=>{c.mou.forEach(a=>{const t='Chariot à mousse '+a.e;
const it=row(a.u,a.e,due?'':'Facultatif ce mois',rec8(key,a.u),()=>c8Pts(key,a.u,t,'12 points à l’arrêt + 5 en marche',[['En arrêt (avant le démarrage)',MS1],['En marche (pendant le démarrage)',MS2]],{k:'m13',l:'Pression relevée (bar)',min:2.5}),ptsQ(a.u,t,17),1);
const ed=el('button','btn sm','✎');ed.onclick=e=>{e.stopPropagation();c8Edit('mou',a)};it.appendChild(ed);bx.appendChild(it)});
const ad=el('button','btn sm','+ Chariot à mousse');ad.onclick=()=>c8Edit('mou',null);const bw=el('div','mini');bw.appendChild(ad);bx.appendChild(bw)});
sec('hp','💦 Appareil haute pression · Magasin C (FC-85)',c.hp.filter(a=>rec8(key,a.u)).length+' / 1 · mensuel · 37 points',bx=>c.hp.forEach(a=>{const t='Appareil haute pression Magasin C';
bx.appendChild(row(a.u,t,'37 points · objectif 100 %',rec8(key,a.u),()=>c8Pts(key,a.u,t,'37 points · touchez NC seulement pour ce qui ne va pas',[['En arrêt (avant le démarrage)',HS1],['En marche (pendant le démarrage)',HS2],['En arrêt (après le démarrage)',HS3]],{k:'h29',l:'Pression relevée (bar)'}),ptsQ(a.u,t,37),1))}));
sec('a2','🚜 Chariots élévateurs et nacelles · ABC 2 kg (FC-38)',A.filter(x=>rec8(key,x.u)).length+' / '+A.length+' · mensuel',bx=>{
const qi=el('input');qi.type='search';qi.placeholder='🔎 Numéro ou chariot (ex. 6 ou chariot 49)';qi.value=z.q||'';const qb=el('div','sub');const tc=el('button','chip'+(z.td8?' on':''),'À vérifier seulement');tc.onclick=()=>{z.td8=!z.td8;render()};qb.append(qi,tc);bx.appendChild(qb);const w=el('div');bx.appendChild(w);
const dr=()=>{w.innerHTML='';const q=nrm((z.q||'').trim());let L=A.slice().sort((p,r)=>String(p.n).localeCompare(String(r.n),'fr',{numeric:true}));
if(z.td8)L=L.filter(x=>!rec8(key,x.u));
if(q)L=L.filter(x=>nrm(x.t+' '+x.n+' '+(x.e||'')+' '+(x.z||'')).includes(q));
if(!L.length){w.appendChild(emptyBox(A.length?(z.td8&&!q?'Tout est vérifié ✔':'Aucun résultat.'):'Aucun extincteur ABC 2 kg dans le matériel.'));return}
L.forEach(x=>{const r=rec8(key,x.u),it=row(x.u,x.t+' · n° '+x.n,[/nacelle/i.test(x.e||'')||/chariot\s*n°?\s*(36|40)\b/i.test(x.e||'')?'🏗️ Nacelle':'',x.e,x.z].filter(Boolean).join(' · '),r,()=>eqSheet(key,7,x),()=>ckWrite(key,7,x,{s:'C',nc:[],w:'',o:''}));
if(r&&r.s==='NC'){const t=it.querySelector('.note.warn');if(t)t.textContent=r.nc.map(k=>clbl('abc2',k)).join(', ')}w.appendChild(it)})};
qi.oninput=()=>{z.q=qi.value;dr()};dr()})}
const CKZ=[['Métallurgie'],['Domestique'],['Énergie'],['Zone extérieure','Administration'],['Magasin B'],['ADV'],['Magasin C']];
const eqOf=i=>i===7?db.mat.filter(A2):db.mat.filter(x=>CKZ[i].includes(x.z)&&!A2(x));
const famOf=x=>x.c==='RIA'?'ria':x.c==='PIA'?'pia':/^CO2/i.test(x.t)?'co2':/^Type D/i.test(x.t)?'d':/^Eau/i.test(x.t)?'eau':'abc';
const FAMN={ria:'RIA',pia:'PIA',abc:'Extincteurs ABC (poudre)',co2:'Extincteurs CO2',eau:'Extincteurs à eau',d:'Extincteurs Type D'};
const FORD=['ria','pia','abc','co2','eau','d'];
const X0=[['sig','Accessibilité et signalisation','sig','Libre d’accès, panneau visible, pas d’objet devant.'],['supp','Support / fixation','supp','Fixé au mur ou sur support, ne bouge pas.'],['gou','Goupille et plomb','gou','Goupille en place, plomb de scellement intact.'],['man','Manomètre','man','Aiguille dans la zone verte.'],['cor','Corps de l’extincteur','cor','Pas de rouille, choc, fuite ; peinture correcte.'],['tuy','Tuyau et buse','tuy','Pas de fissure ni d’obstruction.'],['eti','Étiquette et plaque','eti','Lisibles, date de contrôle visible.']];
const mk=a=>a.map(([k,l,p,h])=>({k,l,p,h}));
const E3=[['n_etat','Etat apparent','cor'],['n_acc','Accessible','sig'],['n_vis','Visible','sig']],EE=[['n_ec','Etiquette constructeur','eti'],['n_ev','Etiquette vérification','eti']];
const CR={
ria:mk([...E3,['n_man','Manomètre de pression','man'],['n_van','Vanne','van'],['n_ris','Robinet d’isolement','van'],['n_rdi','Robinet diffuseur','lan'],['n_vol','Volant de manœuvre','dev'],['n_piv','Pivotement','dev'],['n_tuy','Tuyau','tuy'],['n_fui','Fuite','tuy'],...EE]),
pia:mk([...E3,['n_man','Manomètre de pression','man'],['n_van','Vanne','van'],['n_ris','Robinet d’isolement','van'],['n_rdo','Robinet doseur','van'],['n_lan','Lance','lan'],['n_can','Canne d’aspiration','tuy'],['n_vol','Volant de manœuvre','dev'],['n_pre','Pré-mélangeur','van'],['n_piv','Pivotement','dev'],['n_bid','Bidon d’émulseur','cor'],['n_tuy','Tuyau','tuy'],['n_fui','Fuite','tuy'],...EE]),
abc9:mk([...E3,['n_sup','Support de fixation','supp'],['n_poi','Poignée de percussion','gou'],['n_gou','Goupille de sécurité','gou'],['n_fle','Flexible','tuy'],['n_sou','Soufflette','tuy'],['n_bus','Buse','tuy'],...EE]),
abc50:mk([...E3,['n_bou','Bouteille de chasse','cor'],['n_poi','Poignée de percussion','gou'],['n_gou','Goupille de sécurité','gou'],['n_fle','Flexible','tuy'],['n_lan','Lance','tuy'],['n_rou','Roues','supp'],['n_cha','Chariot','supp'],...EE]),
co2:mk([...E3,['n_sup','Support de fixation','supp'],['n_cro','Corps de robinet','gou'],['n_gou','Goupille de sécurité','gou'],['n_fle','Flexible','tuy'],['n_tro','Tromblon','tuy'],['n_eti','Etiquette','eti'],['n_ev','Etiquette vérification','eti'],['poi','Poids','poi']]),
co2b:mk([...E3,['n_cro','Corps de robinet','gou'],['n_gou','Goupille de sécurité','gou'],['n_fle','Flexible','tuy'],['n_tro','Tromblon','tuy'],['n_rou','Roues','supp'],['n_cha','Chariot','supp'],...EE,['poi','Poids','poi']]),
abc2:mk([...E3,['n_sup','Support de fixation','supp'],['n_poi','Poignée de percussion','gou'],['n_gou','Goupille de sécurité','gou'],['n_tet','Tête','tuy'],...EE]),
eau:mk(X0),d:mk(X0)};
const CFN={ria:'RIA (FC-36)',pia:'PIA (FC-37)',abc9:'ABC 9 kg et moins (FC-40)',abc50:'ABC 50 kg (FC-41)',abc2:'ABC 2 kg chariots (FC-38)',co2:'CO2 5 kg (FC-34)',co2b:'CO2 10 kg',eau:'Extincteurs à eau (à confirmer)',d:'Type D (à confirmer)'};
const CFORD=['ria','pia','abc9','abc50','abc2','co2','co2b','eau','d'];
const cfam=x=>{const f=famOf(x),t=x.t||'';return f==='abc'?(/^ABC\s*2\s*kg/i.test(t)?'abc2':/50/.test(t)?'abc50':'abc9'):f==='co2'?(/10/.test(t)?'co2b':'co2'):f};
const LEG={sig:'Accessibilité et signalisation',supp:'Support / fixation',gou:'Goupille et plomb',man:'Manomètre',cor:'Corps de l’extincteur',tuy:'Tuyau et buse',eti:'Étiquette et plaque',van:'Vanne',dev:'Dévidoir',lan:'Lance',cof:'Coffret / porte',poi:'Poids'};
const critOf=f=>(db.crit&&db.crit[f])||CR[f]||CR.abc9;
const clbl=(f,k)=>{let c=critOf(f).find(c=>c.k===k);if(!c)for(const g in CR){c=CR[g].find(c=>c.k===k);if(c)break}if(!c&&db.crit)for(const g in db.crit){c=db.crit[g].find(c=>c.k===k);if(c)break}return c?c.l.replace(/\s*\(.*$/,''):(LEG[k]||C8L[k]||k)};
const P=(p,s)=>'<g class="pt" data-p="'+p+'">'+s+'</g>';
const SIG=P('sig','<rect x="12" y="10" width="46" height="46" rx="4" fill="#c62828" stroke="#7f1717"/><rect x="29" y="22" width="12" height="26" rx="3" fill="#fff"/><rect x="33" y="17" width="14" height="6" fill="#fff"/>');
function drawing(f){
const W='<svg class="dw" viewBox="0 0 240 200" role="img" aria-label="Schéma indicatif"><rect width="240" height="200" fill="#e6ebed"/>'+SIG;
if(f==='ria')return W+
P('dev','<circle cx="120" cy="104" r="62" fill="#b71c1c" stroke="#6d0f0f" stroke-width="2"/><circle cx="120" cy="104" r="20" fill="#eee" stroke="#555"/><path d="M120 84v40M100 104h40M106 90l28 28M134 90l-28 28" stroke="#888" stroke-width="3"/>')+
P('tuy','<circle cx="120" cy="104" r="50" fill="none" stroke="#222" stroke-width="9"/><circle cx="120" cy="104" r="38" fill="none" stroke="#333" stroke-width="7"/>')+
P('lan','<rect x="186" y="116" width="40" height="11" rx="4" fill="#444" stroke="#111"/><rect x="222" y="113" width="8" height="17" rx="2" fill="#999"/>')+
P('van','<rect x="14" y="170" width="92" height="10" rx="3" fill="#8a8f93" stroke="#444"/><circle cx="46" cy="158" r="13" fill="none" stroke="#1565c0" stroke-width="5"/><path d="M46 145v26M33 158h26" stroke="#1565c0" stroke-width="3"/>')+
P('man','<circle cx="178" cy="168" r="14" fill="#fff" stroke="#333" stroke-width="2"/><path d="M178 168l8-8" stroke="#c62828" stroke-width="3"/>')+'</svg>';
if(f==='pia')return W+
P('cof','<rect x="70" y="14" width="130" height="172" rx="6" fill="#c62828" stroke="#7f1717" stroke-width="2"/><rect x="82" y="26" width="106" height="110" rx="4" fill="#f4d9d9" stroke="#7f1717"/>')+
P('tuy','<rect x="92" y="38" width="66" height="14" rx="7" fill="#d9a441" stroke="#6b4a10"/><rect x="92" y="58" width="66" height="14" rx="7" fill="#d9a441" stroke="#6b4a10"/><rect x="92" y="78" width="66" height="14" rx="7" fill="#d9a441" stroke="#6b4a10"/><rect x="92" y="98" width="66" height="14" rx="7" fill="#d9a441" stroke="#6b4a10"/>')+
P('lan','<rect x="162" y="40" width="14" height="76" rx="5" fill="#444" stroke="#111"/>')+
P('van','<rect x="84" y="150" width="96" height="10" rx="3" fill="#8a8f93" stroke="#444"/><circle cx="110" cy="146" r="12" fill="none" stroke="#1565c0" stroke-width="5"/><path d="M110 134v24M98 146h24" stroke="#1565c0" stroke-width="3"/>')+'</svg>';
const co=f==='co2';
return W+
P('cor poi','<rect x="86" y="74" width="52" height="108" rx="15" fill="'+(co?'#b71c1c':'#c62828')+'" stroke="#6d0f0f" stroke-width="2"/>')+
P('eti','<rect x="94" y="122" width="36" height="30" rx="2" fill="#fff" stroke="#555"/><path d="M99 130h26M99 137h26M99 144h18" stroke="#999" stroke-width="2"/>')+
P('supp','<rect x="78" y="106" width="68" height="9" rx="2" fill="#555" stroke="#222"/><rect x="78" y="158" width="68" height="9" rx="2" fill="#555" stroke="#222"/><rect x="104" y="184" width="16" height="10" fill="#777"/>')+
P('gou','<rect x="98" y="50" width="28" height="26" rx="4" fill="#8a8f93" stroke="#333"/><path d="M98 54l-12-8h32" fill="none" stroke="#333" stroke-width="4"/><circle cx="140" cy="62" r="6" fill="none" stroke="#222" stroke-width="3"/><path d="M126 62h8" stroke="#222" stroke-width="3"/><circle cx="133" cy="70" r="3" fill="#e53935"/>')+
(co?'':P('man','<circle cx="112" cy="64" r="9" fill="#fff" stroke="#333" stroke-width="2"/><path d="M112 64l5-5" stroke="#c62828" stroke-width="2"/>'))+
(co?P('tuy','<path d="M126 58h10c22 0 40 22 50 46" fill="none" stroke="#222" stroke-width="6"/><polygon points="176,96 206,126 190,140 166,110" fill="#333" stroke="#000"/>')
:P('tuy','<path d="M126 62c46-6 60 36 44 84" fill="none" stroke="#222" stroke-width="6"/><rect x="162" y="144" width="16" height="12" rx="3" fill="#444"/>'))+
P('poi','<rect x="170" y="176" width="58" height="9" rx="2" fill="#555"/><rect x="186" y="164" width="26" height="12" rx="2" fill="#999"/><text x="199" y="173" font-size="9" text-anchor="middle" fill="#fff">kg</text>')+'</svg>'}
/* vue 3D légère (couches CSS, sans bibliothèque) */
let M3=true;try{M3=localStorage.getItem('oss-3d')!=='0'}catch(_){}
function d3view(str,zm){
zm=zm||{};const wrap=el('div','d3'),scene=el('div','d3s'),flat=el('div','d3f'),bt=el('button','d3b','⟲'),tg=el('button','d3b d3t',M3?'2D':'3D');
bt.type=tg.type='button';bt.title='Remettre de face';tg.title='Passer en 2D / 3D';
let ry=0,rx=-8,cur='',drag=null,anim=0;
const apply=()=>{scene.style.transform='rotateX('+rx+'deg) rotateY('+ry+'deg)'};
const hlAll=p=>{cur=p||'';wrap.querySelectorAll('svg').forEach(s=>hlPart(s,cur))};
const o={el:wrap,hl:hlAll,set(s){
const tmp=document.createElement('div');tmp.innerHTML=s;const src=tmp.firstChild;const kids=[...src.children];
const bg=kids[0]&&kids[0].tagName==='rect'&&kids[0].getAttribute('width')==='240'?kids.shift():null;
flat.innerHTML=s;scene.innerHTML='';const n=kids.length;
kids.forEach((ch,i)=>{const sv=document.createElementNS(NSV,'svg');sv.setAttribute('viewBox','0 0 240 200');sv.setAttribute('class','d3l');
let z=-30+60*i/Math.max(1,n-1);const dp=(ch.dataset&&ch.dataset.p||ch.getAttribute&&ch.getAttribute('data-p')||'').split(' ');for(const k of dp)if(zm[k]!=null)z=zm[k];
sv.appendChild(ch.cloneNode(true));sv.style.transform='translateZ('+z+'px)';scene.appendChild(sv)});
hlAll(cur)}};
const mode=()=>{wrap.classList.toggle('is3',M3);tg.textContent=M3?'2D':'3D';bt.hidden=!M3};
tg.onclick=e=>{e.stopPropagation();M3=!M3;try{localStorage.setItem('oss-3d',M3?'1':'0')}catch(_){}document.querySelectorAll('.d3').forEach(w=>w._m&&w._m());};
wrap._m=mode;bt.onclick=e=>{e.stopPropagation();ry=0;rx=-8;scene.style.transition='transform .35s';apply();setTimeout(()=>scene.style.transition='',380)};
wrap.addEventListener('pointerdown',e=>{if(!M3||e.target.closest('.d3b'))return;drag={x:e.clientX,y:e.clientY,ry,rx};cancelAnimationFrame(anim);try{wrap.setPointerCapture(e.pointerId)}catch(_){}});
wrap.addEventListener('pointermove',e=>{if(!drag)return;ry=Math.max(-60,Math.min(60,drag.ry+(e.clientX-drag.x)*.55));rx=Math.max(-35,Math.min(25,drag.rx-(e.clientY-drag.y)*.25));apply()});
const up=()=>{drag=null};wrap.addEventListener('pointerup',up);wrap.addEventListener('pointercancel',up);
wrap.append(flat,scene,bt,tg);o.set(str);mode();apply();
if(M3&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){const t0=performance.now();const step=t=>{if(drag||!wrap.isConnected&&t-t0>200)return;const k=(t-t0)/1500;if(k>=1){ry=0;apply();return}ry=34*Math.sin(k*Math.PI*2)*(1-k);apply();anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
return o}
const hlPart=(svg,p)=>{svg.classList.toggle('hasHl',!!p);svg.querySelectorAll('.pt').forEach(g=>g.classList.toggle('hl',!!p&&g.dataset.p.split(' ').includes(p)))};
const recOf=(key,x)=>(db.cd[key]||{})[x.u];
function syncEc(key,i,x,rec,ph){
const k=key+'|'+x.u,f=famOf(x);let e=db.ec.find(a=>a.ckk===k);
if(rec&&rec.s==='NC'){const ds=x.t+' n° '+x.n+' — NC : '+rec.nc.map(q=>clbl(f,q)).join(', ')+(hasRem(rec.o)?' ('+rec.o+')':'');
if(!e){e=ncOpenEc(key,x.u)[0];if(e&&ph!=null)e.p1=ph}
if(e)e.desc=ds;else{db.s.ec++;db.ec.unshift({id:'ECA-'+String(db.s.ec).padStart(3,'0'),date:today(),z:x.z,m:x.t+' n° '+x.n,desc:ds,act:'',src:CKN[i],st:'open',ckk:k,mu:x.u,g:'2 · Importante'});setTimeout(()=>ossyPop('worried','تسجل écart جديد: '+x.t+' n° '+x.n,'ec','Écarts'),300)}
if(ph!=null){const e2=db.ec.find(a=>a.ckk===k);if(e2)e2.p1=ph}}
else{if(e&&e.st!=='done')db.ec=db.ec.filter(a=>a!==e);if(rec)ncFix(key,x.u)}}
/* NC reportées : une NC non corrigée reste NC dans la checklist des mois suivants, jusqu’à ce qu’elle soit corrigée
   (contrôle conforme, ou écart d’origine clôturé dans le plan d’action). Enregistrement reporté = {…, cr:'AAAA-MM' (mois d’origine), ca:1} */
const ncOpenEc=(key,u)=>{const[mo,i]=key.split('|');return db.ec.filter(e=>{if(e.st==='done'||!e.ckk)return false;const p=e.ckk.split('|');return p[1]===i&&p[2]===u&&p[0]<mo})};
function ncFix(key,u){ncOpenEc(key,u).forEach(e=>{e.st='done';e.dd=today();if(!e.act)e.act='Corrigé (constaté conforme au contrôle de '+mlab(key.slice(0,7))+')'})}
function ncCarryRec(i,u,r,E,key){
let c=JSON.parse(JSON.stringify(r));
if(i===7&&u.startsWith('c8a')&&r.q){const a=((db.c8||{}).arm||[]).find(z=>z.u===u);if(!a)return null;
const op=new Set(E.map(e=>e.ckk.split('|')[3]).filter(Boolean)),q=Object.assign({},r.q),ns=new Set(r.ns||[]);
(r.nc||[]).forEach(k=>{if(op.has(k))return;const kk=k.slice(2),j=ARI.findIndex(x=>x[0]===kk);if(k[0]==='a')q[kk]=a.imp[j];else ns.delete(kk)});
c=c8ArmRec(a,q,ns,r.o);if(c.s!=='NC')return null}
c.d=r.d;c.cr=r.cr||key.slice(0,7);c.ca=1;return c}
function ncCarry(mo){
mo=mo||today().slice(0,7);if(!db||!db.cd||!db.ec)return 0;let ch=0;const last={};
Object.keys(db.cd).filter(k=>k.slice(0,7)<mo).sort().forEach(k=>{const i=k.split('|')[1],m=db.cd[k]||{};Object.keys(m).forEach(u=>{if(m[u])last[i+'|'+u]=[k,m[u]]})});
for(let i=0;i<CKN.length;i++){const key=mo+'|'+i,cur=db.cd[key]||{};let T;try{T=new Set(reqOf(i,key))}catch(_){continue}
Object.keys(cur).forEach(u=>{const r=cur[u];if(!r||!r.ca)return;const E=ncOpenEc(key,u),L=last[i+'|'+u];const n=E.length&&L?ncCarryRec(i,u,L[1],E,L[0]):null;
if(!n){delete cur[u];ch=1}else if(JSON.stringify(n.nc)!==JSON.stringify(r.nc)){cur[u]=n;ch=1}});
T.forEach(u=>{if(cur[u])return;const L=last[i+'|'+u];if(!L||L[1].s!=='NC')return;const E=ncOpenEc(key,u);if(!E.length)return;
const n=ncCarryRec(i,u,L[1],E,L[0]);if(n){cur[u]=n;db.cd[key]=cur;ch=1}})}
if(ch)save();return ch}
const ncCount=key=>Object.values(db.cd[key]||{}).filter(r=>r&&r.ca).length;
{const _r=render;render=function(){try{ncCarry()}catch(e){console.warn('ncCarry',e)}return _r.apply(this,arguments)}}
function autoDone(key,i){
const T=reqOf(i,key),V=T.filter(u=>(db.cd[key]||{})[u]).length,ck=db.ck=db.ck||{};
if(T.length&&V===T.length&&!ck[key]){ck[key]={d:today(),o:'Complétée dans l’application',a:1};setTimeout(()=>ossyDone(i),500)}
else if(V<T.length&&ck[key]&&ck[key].a)delete ck[key]}
function ckWrite(key,i,x,rec,ph){
const m=db.cd[key]=db.cd[key]||{};
if(rec){rec.d=today();m[x.u]=rec}else delete m[x.u];
syncEc(key,i,x,rec,ph);autoDone(key,i);save()}
function eqSheet(key,i,x){
const f=famOf(x),cr=critOf(cfam(x)),old=recOf(key,x)||{},nc=new Set(old.nc||[]),d=$('#dlg');d.innerHTML='';d.className='';
d.appendChild(el('h2',null,x.t+' · n° '+x.n));
d.appendChild(el('div','meta',[x.z,x.e].filter(Boolean).join(' · ')));
if(old.cr)d.appendChild(el('div','note warn','⟳ NC non corrigée depuis '+mlab(old.cr)+'. Elle reste NC chaque mois jusqu’à sa correction : mettez C quand c’est réparé.'));
const ph=(db.ph||{})[x.t],w=el('div','dsk');let vv=null,mk=null;
if(ph&&ph.img){const b=el('div','pho'),im=el('img');im.src=ph.img;mk=el('div','mk');mk.hidden=true;b.append(im,mk);w.appendChild(b)}else{vv=d3view(drawing(f));w.appendChild(vv.el)}
const hlk=(k,p)=>{if(vv)vv.hl(p);else if(mk){const q=ph.pts&&ph.pts[k];mk.hidden=!q;if(q){mk.style.left=q.x+'%';mk.style.top=q.y+'%'}}};
const cap=el('div','cap','Touchez un critère : la partie à contrôler s’allume sur le dessin.');w.appendChild(cap);d.appendChild(w);
const pb=el('button','btn sm',ph&&ph.img?'📷 Modifier la photo / les repères':'📷 Ajouter une vraie photo de ce type');pb.onclick=()=>refPhoto(x,()=>eqSheet(key,i,x));const hbt=el('button','btn sm','🕘 Historique');hbt.style.marginLeft='8px';hbt.onclick=()=>eqHist(x);d.append(pb,hbt);
const box=el('div');
const show=c=>{hlk(c.k,c.p);cap.textContent=(mk&&!(ph.pts&&ph.pts[c.k])?'(repère non placé sur la photo) ':'')+(c.h||c.l)};
cr.forEach(c=>{
const r=el('div','cr'),tx=el('div','crt'),bc=el('button','tg ok','C'),bn=el('button','tg no','NC');
tx.appendChild(el('i',null,String(cr.indexOf(c)+1)));{const tb=el('div');tb.appendChild(el('b',null,c.l));if(c.h)tb.appendChild(el('span','meta',c.h));tx.appendChild(tb)}
const paint=()=>{bc.classList.toggle('on',!nc.has(c.k));bn.classList.toggle('on',nc.has(c.k))};paint();
tx.onclick=()=>show(c);bc.onclick=()=>{nc.delete(c.k);paint();show(c)};bn.onclick=()=>{nc.add(c.k);paint();show(c)};
r.append(tx,bc,bn);box.appendChild(r)});
d.appendChild(box);
let wi=null;
if(cr.some(c=>c.k==='poi')){d.appendChild(el('label',null,'Poids relevé (kg)'));wi=el('input');wi.inputMode='decimal';wi.value=old.w||'';wi.onfocus=()=>hlk('poi','poi');wi.onblur=()=>hlk('','');d.appendChild(wi)}
const phh={v:ecPh(key+'|'+x.u)};phField(d,phh);
const oi=remField(d,old);
const row=el('div','row'),ok=el('button','btn pri','Enregistrer');
ok.onclick=()=>{ckWrite(key,i,x,{s:nc.size?'NC':'C',nc:[...nc],w:wi?wi.value.trim():'',o:remVal(oi)},phh.v);d.close();render()};
const no=el('button','btn','Annuler');no.onclick=()=>d.close();row.append(ok,no);
if(old.s){const rm=el('button','btn del','Retirer');rm.onclick=()=>{ckWrite(key,i,x,null);d.close();render()};row.appendChild(rm)}
d.appendChild(row);if(!d.open)d.showModal()}
function refPhoto(x,back){
const f=famOf(x),keys=critOf(cfam(x)).map(c=>[c.k,c.l]);
db.ph=db.ph||{};const cur=db.ph[x.t],ph={img:cur?cur.img:'',pts:Object.assign({},cur&&cur.pts)};
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'Photo de référence · '+x.t));
d.appendChild(el('p','meta','1) Prenez ou choisissez une photo claire de ce type. 2) Choisissez un critère, puis touchez la photo à l’endroit à contrôler.'));
const fi=el('input');fi.type='file';fi.accept='image/*';
const wrap=el('div','pw'),sl=el('select');keys.forEach(([k,l])=>{const o=el('option',null,l);o.value=k;sl.appendChild(o)});
const draw=()=>{wrap.innerHTML='';if(!ph.img){wrap.appendChild(emptyBox('Aucune photo.'));return}
const b=el('div','pho big'),im=el('img');im.src=ph.img;b.appendChild(im);
keys.forEach(([k])=>{const q=ph.pts[k];if(!q)return;const m=el('div','mk'+(k===sl.value?'':' sm'));m.style.left=q.x+'%';m.style.top=q.y+'%';b.appendChild(m)});
b.onclick=e=>{const r=b.getBoundingClientRect();ph.pts[sl.value]={x:Math.round(1000*(e.clientX-r.left)/r.width)/10,y:Math.round(1000*(e.clientY-r.top)/r.height)/10};draw()};
wrap.appendChild(b)};
sl.onchange=draw;fi.onchange=async()=>{if(fi.files[0]){try{ph.img=await shrink(fi.files[0]);ph.pts={};draw()}catch(e){}}};
d.append(fi,el('label',null,'Critère à placer sur la photo'),sl,wrap);
const row=el('div','row'),ok=el('button','btn pri','Enregistrer');
ok.onclick=()=>{if(ph.img)db.ph[x.t]=ph;else delete db.ph[x.t];save();d.close();back&&back()};
const no=el('button','btn','Annuler');no.onclick=()=>{d.close();back&&back()};row.append(ok,no);
if(cur){const rm=el('button','btn del','Supprimer la photo');rm.onclick=()=>{delete db.ph[x.t];save();d.close();back&&back()};row.appendChild(rm)}
d.append(row);draw();if(!d.open)d.showModal()}
function critEdit(){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'Critères de contrôle'));
d.appendChild(el('p','meta','Un critère par ligne. Pour un critère nouveau, aucune partie n’est allumée sur le dessin.'));
let f='ria';const s=sel('',CFORD.map(k=>CFN[k]),CFN[f],v=>{f=CFORD.find(k=>CFN[k]===v);ta.value=critOf(f).map(c=>c.l).join('\n')});s.firstChild.remove();
const ta=el('textarea');ta.rows=9;ta.value=critOf(f).map(c=>c.l).join('\n');d.append(s,ta);
const row=el('div','row'),ok=el('button','btn pri','Enregistrer');
ok.onclick=()=>{const L=ta.value.split('\n').map(x=>x.trim()).filter(Boolean);if(!L.length)return;db.crit=db.crit||{};db.crit[f]=L.map(l=>critOf(f).find(c=>c.l===l)||{k:'x'+uid(),l,p:'',h:''});save();d.close();render()};
const rs=el('button','btn','Remettre par défaut');rs.onclick=()=>{if(db.crit)delete db.crit[f];save();d.close();render()};
const no=el('button','btn','Annuler');no.onclick=()=>d.close();row.append(ok,rs,no);d.appendChild(row);d.showModal()}
function viewCz(m){
const z=S.cz||{};if(z.i==null){view='ck';return viewCk(m)}
const i=z.i,key=z.key;if(i===7)return viewC8(m,key);const T=eqOf(i),V=T.filter(x=>recOf(key,x)),NC=V.filter(x=>recOf(key,x).s==='NC').length;
const top=el('div','tabs'),bk=el('button','chip','← Checklists');bk.onclick=()=>{view='ck';render();scrollTo(0,0)};
const ed=el('button','chip','Critères');ed.onclick=critEdit;const td=el('button','chip'+(z.todo?' on':''),'À vérifier');td.onclick=()=>{z.todo=!z.todo;render()};const hh=el('button','chip','Historique');hh.onclick=()=>{S.hz={i};view='hz';render();scrollTo(0,0)};const shc=el('button','chip','📤');shc.onclick=()=>shareIt(txtCk(i,key));top.append(bk,td,ed,hh,shc);
const h=el('div','sub');h.append(el('b',null,CKN[i]+' · '+key.slice(0,7)),el('div',null,'Vérifiés : '+V.length+' / '+T.length+' · Non conformes : '+NC+(ncCount(key)?' (dont '+ncCount(key)+' reportée(s), pas encore corrigée(s))':'')));
const pg=el('div','prog'),pi=el('i');pi.style.width=pct(V.length,T.length)+'%';pg.appendChild(pi);
const by=el('div','sub');const bi=el('input');bi.placeholder='Contrôle fait par (nom)';bi.value=db.who[key]||'';bi.onchange=()=>{db.who[key]=bi.value.trim();save()};by.appendChild(bi);
const pw=el('div','sub');pw.appendChild(pg);m.append(top,h,pw,by);
z.col=z.col||{};
const qb=el('div','sub'),qi=el('input');qi.type='search';qi.placeholder='🔎 Numéro ou lieu (ex. 23 ou chariot 49)';qi.value=z.q||'';qb.appendChild(qi);m.appendChild(qb);
const wrap=el('div');m.appendChild(wrap);
const byN=(p,q)=>p.t.localeCompare(q.t,'fr',{numeric:true})||String(p.n).localeCompare(String(q.n),'fr',{numeric:true});
const rowOf=(x,showFam)=>{const f=famOf(x),r=recOf(key,x),c=el('div','item eqr'),tx=el('div','tx');
tx.appendChild(el('b',null,x.t+' · n° '+x.n));tx.appendChild(el('div','meta',(showFam?'🧯 '+FAMN[f]+(x.e?' · ':''):'')+(x.e||'')));
if(r&&r.s==='NC')tx.appendChild(el('div','note warn',r.nc.map(q=>clbl(f,q)).join(', ')));
if(r&&r.cr)tx.appendChild(el('div','meta ncr','⟳ Non corrigée depuis '+mlab(r.cr)));
if(r&&r.w)tx.appendChild(el('div','meta','Poids : '+r.w+' kg'));
const b=el('span','st'+(r?(r.s==='NC'?' n':' c'):''),r?(r.s==='NC'?'NC':'✔ C'):'À vérifier');
c.append(tx,b);
if(!r){const q=el('button','btn sm pri','✔');q.title='Tout conforme';q.onclick=e=>{e.stopPropagation();ckWrite(key,i,x,{s:'C',nc:[],w:'',o:''});render()};c.appendChild(q)}
if(r&&r.ca){const q=el('button','btn sm pri','✔ Corrigée');q.title='La NC est corrigée : conforme ce mois';q.onclick=e=>{e.stopPropagation();ckWrite(key,i,x,{s:'C',nc:[],w:r.w||'',o:'NC corrigée'});render()};c.appendChild(q)}
c.onclick=()=>eqSheet(key,i,x);return c};
const draw=()=>{wrap.innerHTML='';const q=nrm((z.q||'').trim());
if(q){const dig=/^\d+$/.test(q),qn=dig?String(+q):q;
const rk=x=>{const n=nrm(x.n),e=nrm(x.e||''),tt=nrm(x.t);
if(dig){if(String(+x.n)===qn&&/^\d+$/.test(String(x.n)))return 0;if(new RegExp('(^|[^0-9])0*'+qn+'([^0-9]|$)').test(e))return 1;if(n.startsWith(q))return 2;return 9}
return (tt+' '+n+' '+e).includes(q)?1:9};
const R=T.filter(x=>!z.todo||!recOf(key,x)).map(x=>[rk(x),x]).filter(p=>p[0]<9).sort((p,q2)=>p[0]-q2[0]||FORD.indexOf(famOf(p[1]))-FORD.indexOf(famOf(q2[1]))||byN(p[1],q2[1]));
if(!R.length){wrap.appendChild(emptyBox('Aucun équipement ne correspond à « '+z.q+' ».'));return}
wrap.appendChild(el('div','fh','Résultats ('+R.length+')'));const box=el('div','list');R.forEach(([,x])=>box.appendChild(rowOf(x,true)));wrap.appendChild(box);return}
FORD.forEach(f=>{const FL=T.filter(x=>famOf(x)===f&&(!z.todo||!recOf(key,x)));if(!FL.length)return;
wrap.appendChild(el('div','fh',FAMN[f]+' ('+FL.length+')'));
[...new Set(FL.map(x=>x.t))].sort((a2,b2)=>a2.localeCompare(b2,'fr',{numeric:true})).forEach(tp=>{
const L=FL.filter(x=>x.t===tp).sort(byN),all=T.filter(x=>x.t===tp&&famOf(x)===f),dn=all.filter(x=>recOf(key,x)).length,k=f+'|'+tp,col=z.col[k]!==undefined?z.col[k]:dn===all.length;
const hd=el('div','sg'+(dn===all.length?' dn':''));hd.append(el('span',null,(col?'▸ ':'▾ ')+tp),el('small',null,(dn===all.length?'✔ ':'')+dn+' / '+all.length));hd.onclick=()=>{z.col[k]=!col;draw()};wrap.appendChild(hd);
if(!col){const box=el('div','list');L.forEach(x=>box.appendChild(rowOf(x,false)));wrap.appendChild(box)}})});
if(!wrap.children.length)wrap.appendChild(emptyBox(T.length?'Tout est vérifié.':'Aucun équipement dans cette zone.'))};
qi.oninput=()=>{z.q=qi.value;draw()};draw()}
/* historiques */
const ecSt=e=>e.st==='done'?'✔ Réalisé'+(e.dd?' le '+frs(e.dd):''):'En cours'+(e.ech?' · échéance '+frs(e.ech):'');
const mlab=k=>PD(k+'-01').toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
function eqEcs(x){const m=x.t+' n° '+x.n;return db.ec.filter(e=>e.mu===x.u||(e.ckk||'').endsWith('|'+x.u)||(e.m===m&&(!e.z||e.z===x.z)))}
function eqHist(x){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,x.t+' · n° '+x.n));
d.appendChild(el('div','meta',[x.z,x.e].filter(Boolean).join(' · ')));
const f=famOf(x);d.appendChild(el('div','fh','Contrôles mensuels'));
const R=[];Object.keys(db.cd||{}).forEach(k=>{const r=db.cd[k][x.u];if(r)R.push([k,r])});R.sort((a,b)=>b[0].localeCompare(a[0]));
if(!R.length)d.appendChild(el('div','meta','Aucun contrôle enregistré dans l’application.'));
R.forEach(([k,r])=>{const c=el('div','item');c.appendChild(el('b',null,mlab(k.slice(0,7))+' · '+(r.s==='NC'?'NC':'✔ Conforme')));
c.appendChild(el('div','meta',CKN[+k.split('|')[1]]+' · '+frs(r.d)+(r.w?' · poids '+r.w+' kg':'')));
if(r.s==='NC')c.appendChild(el('div','note warn',r.nc.map(q=>clbl(f,q)).join(', ')+(hasRem(r.o)?' — '+r.o:'')));d.appendChild(c)});
d.appendChild(el('div','fh','Écarts de cet équipement'));
const E=eqEcs(x).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
if(!E.length)d.appendChild(el('div','meta','Aucun écart.'));
E.forEach(e=>{const c=el('div','item');c.appendChild(el('b',null,e.id+' · '+frs(e.date)));c.appendChild(el('div','note',e.desc||''));
if(e.act)c.appendChild(el('div','meta','Action : '+e.act));
c.appendChild(el('div','note'+(e.st==='done'?'':' warn'),ecSt(e)+(e.resp?' · '+e.resp:'')));
c.onclick=()=>{d.close();trForm('ec',e)};d.appendChild(c)});
const row=el('div','row'),no=el('button','btn pri','Fermer');no.onclick=()=>d.close();row.appendChild(no);d.appendChild(row);if(!d.open)d.showModal()}
function viewHz(m){
const i=(S.hz||{}).i;if(i==null){view='ck';return viewCk(m)}
const top=el('div','tabs'),bk=el('button','chip','← Checklists');bk.onclick=()=>{view='ck';render();scrollTo(0,0)};top.appendChild(bk);
const ms=new Set();
Object.keys(db.cd||{}).forEach(k=>{if(+k.split('|')[1]===i&&Object.keys(db.cd[k]).length)ms.add(k.slice(0,7))});
Object.keys(db.ck||{}).forEach(k=>{if(+k.split('|')[1]===i)ms.add(k.slice(0,7))});
db.ec.forEach(e=>{if(e.src===CKN[i]&&e.date)ms.add(e.date.slice(0,7))});
const L=[...ms].sort().reverse(),box=el('div','list');
m.append(top,el('div','sub',CKN[i]+' · '+L.length+' mois'),box);
if(!L.length)box.appendChild(emptyBox('Aucun historique pour cette checklist.'));
L.forEach(mo=>{const key=mo+'|'+i,ck=(db.ck||{})[key],cd=db.cd[key]||{},V=Object.keys(cd).length,nc=Object.values(cd).filter(r=>r.s==='NC').length;
const E=db.ec.filter(e=>e.src===CKN[i]&&(e.date||'').slice(0,7)===mo),c=el('div','item');
c.appendChild(el('b',null,mlab(mo)));
c.appendChild(el('div','note'+(ck?'':' warn'),ck?'✔ Faite le '+frs(ck.d)+(db.who[key]?' · par '+db.who[key]:''):'Non terminée'));
if(i<8)c.appendChild(el('div','meta','Équipements vérifiés : '+V+' / '+reqOf(i,key).length+' · non conformes : '+nc));
c.appendChild(el('div','meta','Écarts : '+E.length+' (réalisés : '+E.filter(e=>e.st==='done').length+')'));
E.forEach(e=>{const l=el('div','note'+(e.st==='done'?'':' warn'),e.id+' · '+(e.desc||'')+' — '+ecSt(e));l.onclick=ev=>{ev.stopPropagation();trForm('ec',e)};c.appendChild(l)});
{const rw=el('div','mini');rw.style.marginTop='6px';rw.appendChild(shBtn(()=>shareIt(txtCk(i,key))));c.appendChild(rw)}
if(i<8){c.onclick=()=>{S.cz={i,key};view='cz';render();scrollTo(0,0)}}box.appendChild(c)})}
let LOGO='data:image/png;base64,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';
