/* ===== v131 : salle privée (verrouillée, chiffrée) ===== */
const PV={key:null,d:null,enc:1,salt:null,hash:null,t:0,fail:0,lock:0,mo:null,tab:'g'};
const pvIdb=()=>PV.dbp||(PV.dbp=new Promise((ok,ko)=>{const q=indexedDB.open('hse-priv',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();PV.dbp=null};ok(d)};q.onerror=()=>{PV.dbp=null;ko(q.error)}}));
const pvGet=async(k)=>{try{const d=await pvIdb();return await new Promise(ok=>{const q=d.transaction('k').objectStore('k').get(k||'r');q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)})}catch(_){return null}};
const pvPut=async(r,k)=>{const d=await pvIdb();return new Promise((ok,ko)=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(r,k||'r');t.oncomplete=ok;t.onerror=()=>ko(t.error)})};
const pvKeyOf=async(code,salt)=>{const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
const pvHashOf=async(code,salt)=>{const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},km,256))};
const pvEmpty=()=>({v:1});
async function pvSave(){if(!PV.d)return;const js=JSON.stringify(PV.d);
if(PV.enc){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},PV.key,new TextEncoder().encode(js));await pvPut({enc:1,salt:PV.salt,iv,ct})}
else await pvPut({enc:0,salt:PV.salt,hash:PV.hash,js});try{pvDirty()}catch(_){}}
const pvSv=()=>{clearTimeout(PV.t);PV.t=setTimeout(()=>pvSave().catch(()=>{}),250)};
async function pvCreate(code,enc){const salt=crypto.getRandomValues(new Uint8Array(16));PV.d=pvEmpty();PV.enc=enc?1:0;PV.salt=salt;if(enc)PV.key=await pvKeyOf(code,salt);else PV.hash=await pvHashOf(code,salt);await pvSave()}
async function pvUnlock(code){if(await pvUnlock0(code)){pvPull(code).catch(()=>{});return true}return pvFromCloud(code)}
async function pvUnlock0(code){const r=await pvGet();if(!r)return false;
if(r.enc){try{const k=await pvKeyOf(code,r.salt),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv},k,r.ct);PV.d=Object.assign(pvEmpty(),JSON.parse(new TextDecoder().decode(pt)));PV.key=k;PV.salt=r.salt;PV.enc=1;return true}catch(e){return false}}
const h=await pvHashOf(code,r.salt);if(h.length!==r.hash.length||h.some((v,i)=>v!==r.hash[i]))return false;PV.d=Object.assign(pvEmpty(),JSON.parse(r.js));PV.salt=crypto.getRandomValues(new Uint8Array(16));PV.key=await pvKeyOf(code,PV.salt);PV.hash=null;PV.enc=1;await pvSave();return true}
function pvLockNow(){clearTimeout(PV.t);if(PV.url){URL.revokeObjectURL(PV.url);PV.url=null}PV.place=null;PV.focus=null;const f=PV.d?pvSave().catch(()=>{}):Promise.resolve();f.then(()=>{PV.key=null;PV.d=null;PV.hash=null});const o=document.getElementById('pv');if(o)o.remove();document.documentElement.style.overflow='';clearTimeout(PV.idle);const q=PV.dq||[];PV.dq=[];if(q.length)setTimeout(()=>{if(document.getElementById('pv'))return;q.forEach(d=>{try{if(d.isConnected&&!d.open)PV_SM.call(d)}catch(_){}})},700)}
/* v218 : aucune fenêtre de l'application ne s'ouvre par-dessus la salle (elle attend la fermeture) ; le verrou de l'application passe toujours */
const PV_SM=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(document.getElementById('pv')&&!this.closest('#pv')&&!this.classList.contains('lkov')){PV.dq=(PV.dq||[]).filter(x=>x!==this).concat(this);return}return PV_SM.apply(this,arguments)};
const pvIdleReset=()=>{clearTimeout(PV.idle);PV.idle=setTimeout(()=>{if(document.getElementById('pv'))pvLockNow()},180000)};
document.addEventListener('visibilitychange',()=>{if(!document.getElementById('pv')){PV.hidAt=0;return}if(document.hidden){if(Date.now()<(PV.grace||0))PV.hidAt=Date.now();else pvLockNow()}else{const h=PV.hidAt;PV.hidAt=0;PV.grace=0;if(h&&Date.now()-h>180000)pvLockNow();else pvIdleReset()}});
function pvAway(){PV.grace=Date.now()+180000;pvIdleReset()}
const pvB64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};
const pvUnB=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const pvEsc=s=>String(s==null?'':s);
const pvCats=['🛒 Alimentation','🚌 Transport','🏠 Logement','🧾 Factures','💊 Santé','👕 Vêtements','📚 Études','🎉 Loisirs','💼 Autre'];
const pvGc=['🌱 Perso','💪 Santé','💰 Finances','📚 Études','💼 Carrière'];
const pvMoney=n=>(Math.round(n*100)/100).toLocaleString('fr-FR')+' DH';
const pvLogo=(sm)=>{const d=document.createElement('span');d.innerHTML='<svg class="pvlg'+(sm?' s':'')+'" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="pvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0cf85"/><stop offset="1" stop-color="#b8892f"/></linearGradient></defs><circle cx="50" cy="50" r="47" fill="#0f1b28" stroke="url(#pvg)" stroke-width="3"/><path d="M30 80V44a20 20 0 0 1 40 0v36z" fill="#16273a" stroke="url(#pvg)" stroke-width="3"/><path d="M50 24v56" stroke="#c9a24d" stroke-width="1.5" opacity=".55"/><circle cx="50" cy="52" r="6.5" fill="url(#pvg)"/><path d="M47 55h6l2.5 13h-11z" fill="url(#pvg)"/><circle cx="50" cy="14" r="2" fill="#f0cf85"/></svg>';return d.firstChild};
function pvDoor(o,mode,cb){const d=el('div','pvdr '+mode);d.append(el('i'),el('i'));o.appendChild(d);try{navigator.vibrate&&navigator.vibrate(mode==='op'?[18,40,30]:[25])}catch(_){}setTimeout(()=>{if(mode==='op')d.remove();if(cb)cb()},mode==='op'?950:600)}
function pvExit(){const o=document.getElementById('pv');if(!o||o.querySelector('.pvdr')){pvLockNow();return}pvDoor(o,'cl',pvLockNow)}
function pvOpen(){
if(!(window.crypto&&crypto.subtle)||document.getElementById('pv')||PV.op)return;PV.op=1;
/* v218 : une salle existe déjà (ici ou dans le cloud) -> rien ne se passe ; seule la recherche l'ouvre */
pvGet().then(async r=>{if(r||await pvCloudHas()||document.getElementById('pv'))return;
const o=el('div');o.id='pv';document.body.appendChild(o);document.documentElement.style.overflow='hidden';
['pointerdown','keydown','input'].forEach(e=>o.addEventListener(e,pvIdleReset,{passive:true}));pvIdleReset();pvSetup(o)}).catch(()=>{}).finally(()=>{PV.op=0})}
/* v218 : entrée discrète — le code tapé dans la recherche (Entrée) ouvre directement la salle */
function pvOpenWith(){if(document.getElementById('pv'))return;const o=el('div');o.id='pv';document.body.appendChild(o);document.documentElement.style.overflow='hidden';['pointerdown','keydown','input'].forEach(e=>o.addEventListener(e,pvIdleReset,{passive:true}));pvIdleReset();pvMain(o);pvDoor(o,'op')}
async function pvSearchKey(i,d){const v=i.value;if(v.length<6||!(window.crypto&&crypto.subtle))return;try{const r=await pvGet();let ok=false,loc=false;if(r)ok=loc=await pvUnlock0(v);if(!ok&&pvCanCloud())ok=await pvFromCloud(v);if(!ok||i.value!==v||document.getElementById('pv'))return;i.value='';i.dispatchEvent(new Event('input'));if(d&&d.open)d.close();pvOpenWith();if(loc)pvPull(v).catch(()=>{})}catch(_){}}
function pvShell(o,title,body,foot){o.innerHTML='';const w=el('div','pvw');w.appendChild(pvLogo());w.appendChild(el('h1',null,title));w.appendChild(body);if(foot)w.appendChild(foot);o.appendChild(w)}
function pvSetup(o){
const b=el('div'),c1=el('input'),c2=el('input'),msg=el('div','pvm2');c1.type=c2.type='password';c1.placeholder='Code secret (6 caractères ou plus)';c2.placeholder='Confirmer le code';c1.autocomplete=c2.autocomplete='new-password';
b.appendChild(el('p','pvp','Votre salle privée : objectifs, dépenses, notes et jeux. Elle est invisible dans le reste de l’application, absente des exports et des sauvegardes de travail. Pour l’ouvrir ensuite : tapez votre code dans la recherche puis Entrée.'));
b.append(c1,c2);
b.appendChild(el('p','pvp w','⚠️ Si vous oubliez le code, les données sont perdues : personne, moi non plus, ne peut les récupérer. Écrivez-le dans un endroit sûr. Je ne vois jamais ce code.'));b.appendChild(msg);
const go=el('button','pvb','Créer ma salle'),cl=el('button','pvb g','Annuler');cl.onclick=pvLockNow;
go.onclick=async()=>{const a=c1.value,k=c2.value;if(a.length<6){msg.textContent='Le code doit avoir au moins 6 caractères.';return}if(a!==k){msg.textContent='Les deux codes ne sont pas identiques.';return}go.disabled=true;msg.textContent='Création…';try{await pvCreate(a,true);pvMain(o)}catch(e){msg.textContent='Erreur : '+(e&&e.message||e);go.disabled=false}};
const f=el('div','pvf');f.append(go,cl);pvShell(o,'Créer un espace personnel',b,f);o.classList.add('pvplain');const lg=o.querySelector('.pvlg');if(lg){const im=el('img','pvlg');im.src='eagle-192.png';im.alt='';lg.replaceWith(im)}}
function pvLogin(o){
const b=el('div'),c=el('input'),msg=el('div','pvm2');c.type='password';c.placeholder='Code de vérification';c.autocomplete='current-password';b.append(el('p','pvp','Version installée : '+BUILD+'. Saisissez un code pour rechercher une mise à jour.'),c,msg);
const go=el('button','pvb','Vérifier'),cl=el('button','pvb g','Fermer');cl.onclick=pvLockNow;
const run=async()=>{if(Date.now()<(pvFl().u||0)){msg.textContent='Réessayez plus tard.';return}go.disabled=true;msg.textContent='Recherche…';let ok=false;try{ok=await pvUnlock(c.value)}catch(_){}go.disabled=false;
if(ok){pvFlSet({});msg.textContent='';pvMain(o);pvDoor(o,'op')}else{const F=pvFl();F.n=(F.n||0)+1;if(F.n>=5)F.u=Date.now()+30000*Math.pow(2,Math.min(F.n-5,8));pvFlSet(F);msg.textContent='Aucune mise à jour disponible.';c.value='';c.focus()}};
go.onclick=run;c.onkeydown=e=>{if(e.key==='Enter')run()};const f=el('div','pvf');f.append(go,cl);pvShell(o,'Vérification de la version',b,f);setTimeout(()=>c.focus(),100)}
function pvMain(o){
o.innerHTML='';const top=el('div','pvt'),tt=el('b',null,'Salle privée'),lk=el('button','pvi','🔒 Verrouiller');lk.onclick=pvExit;const hd=el('div');hd.style.cssText='display:flex;align-items:center';hd.append(pvLogo(true),tt);top.append(hd,lk);
const bd=el('div','pvc'),nav=el('div','pvn');o.append(top,bd,nav);
const IC={d:'<svg viewBox="0 0 24 24"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',e:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.8"/></svg>',j:'<svg viewBox="0 0 24 24"><path d="M6 4h12v16H6z"/><path d="M9 9h6M9 13h6"/></svg>',c:'<svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.5"/><path d="M8 6V4h8v2"/></svg>',b:'<svg viewBox="0 0 24 24"><path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1z"/><path d="M4 7l11-3v3"/><circle cx="16" cy="13.5" r="1.2"/></svg>',h:'<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/></svg>',s:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>'};
const T=[['m','💰','Argent',pvMon],['j','📓','Journal',pvJr],['c','🗄','Coffre',pvCof],['r','🔔','Rappels',pvRem],['x','♟','Échecs',pvChess],['g','🎮','Jeux',(b,r)=>pvGames(b,r)],['s','⚙️','Réglages',pvSet]];IC.g='<svg viewBox="0 0 24 24"><path d="M7 8h10a4 4 0 0 1 4 4v2a3 3 0 0 1-5.4 1.8L14.5 14h-5l-1.1 1.8A3 3 0 0 1 3 14v-2a4 4 0 0 1 4-4z"/><path d="M7.5 10.5v3M6 12h3"/><circle cx="15.5" cy="11.2" r=".6"/><circle cx="17" cy="12.8" r=".6"/></svg>';IC.x='<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="3"/><path d="M9 20h6M10 20c0-4 1-6 2-8-1 0-2-1-2-2h4c0 1-1 2-2 2 1 2 2 4 2 8"/></svg>';IC.m=IC.b;IC.r='<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/></svg>';
const fab=el('button','pvfab','−');fab.setAttribute('aria-label','Dépense rapide');o.appendChild(fab);fab.onclick=()=>pvTxForm('out',null,()=>show(PV.tab));
const show=k=>{PV.tab=k;bd.innerHTML='';bd.scrollTop=0;fab.style.display=(k==='m'?'':'none');[...nav.children].forEach((x,i)=>x.classList.toggle('on',T[i][0]===k));T.find(t=>t[0]===k)[3](bd,()=>show(k));const rb=nav.children[3];if(rb){const n=PV.d?pvRemCount(PV.d):0;rb.classList.toggle('dot',n>0)}};
PV.rr=()=>{if(document.getElementById('pv')===o&&!o.querySelector('.pvs'))show(PV.tab)};T.forEach(([k,ic,l])=>{const b=el('button',null);const ii=el('i');ii.innerHTML=IC[k]||ic;b.append(ii,el('span',null,l));b.onclick=()=>show(k);nav.appendChild(b)});show(T.some(t=>t[0]===PV.tab)?PV.tab:'m')}
function pvSheet(title,build,onSave,onDel){
const o=document.getElementById('pv');const w=el('div','pvs'),p=el('div','pvsp');w.appendChild(p);p.appendChild(el('h2',null,title));const get=build(p);
const f=el('div','pvf'),ok=el('button','pvb','Enregistrer'),no=el('button','pvb g','Annuler');no.onclick=()=>w.remove();ok.onclick=()=>{if(onSave(get())!==false)w.remove()};f.append(ok,no);
if(onDel){const d=el('button','pvb r','🗑 Supprimer');d.onclick=()=>pvAsk('Supprimer définitivement ?',()=>{onDel();w.remove()});f.appendChild(d)}
p.appendChild(f);o.appendChild(w)}
function pvAsk(m,fn){const o=document.getElementById('pv'),w=el('div','pvs'),p=el('div','pvsp');p.appendChild(el('p','pvp',m));const f=el('div','pvf'),y=el('button','pvb r','Oui'),n=el('button','pvb g','Non');y.onclick=()=>{w.remove();fn()};n.onclick=()=>w.remove();f.append(y,n);p.appendChild(f);w.appendChild(p);o.appendChild(w)}
const pvIn=(p,l,v,ph,ty)=>{p.appendChild(el('label','pvl',l));const i=el(ty==='area'?'textarea':'input');if(ty==='area')i.rows=4;else i.type=ty||'text';if(ty==='num'){i.type='text';i.inputMode='decimal'}i.value=v==null?'':v;i.placeholder=ph||'';p.appendChild(i);return i};
const pvChips=(p,list,cur,cb)=>{const w=el('div','pvch');const dr=()=>{w.innerHTML='';list.forEach(x=>{const b=el('button',x===cur?'on':'',x);b.type='button';b.onclick=()=>{cur=x;cb&&cb(x);dr()};w.appendChild(b)})};dr();p.appendChild(w);return ()=>cur};
const pvCatsIn=['💼 Salaire','🎁 Prime','💸 Autre entrée'];
const pvMn=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const pvNum=v=>parseFloat(String(v).replace(/\s/g,'').replace(',','.'));
function pvTxForm(type,tx,re){
const D=PV.d,list=type==='in'?pvCatsIn:pvCats;
pvSheet(tx?'Modifier':(type==='in'?'➕ Nouvelle entrée':'➖ Nouvelle dépense'),p=>{const a=pvIn(p,'Montant (DH)',tx&&tx.a,'0','num');p.appendChild(el('label','pvl',type==='in'?'Source':'Catégorie'));const cg=pvChips(p,list,tx&&list.includes(tx.c)?tx.c:list[0]);const n=pvIn(p,'Note (facultatif)',tx&&tx.n,'ex. courses, loyer…');const d=pvIn(p,'Date',tx?tx.d:today(),'','date');return ()=>({a:pvNum(a.value),c:cg(),n:n.value.trim(),d:d.value||today()})},
v=>{if(!(v.a>0)){info('Montant invalide.');return false}if(tx)Object.assign(tx,v);else D.tx.push(Object.assign({id:Date.now()+Math.random(),t:type},v));pvSv();re()},
tx?()=>{D.tx=D.tx.filter(x=>x!==tx);pvSv();re()}:null)}
function pvBud(bd,re){
const D=PV.d;D.tx=D.tx||[];D.lim=D.lim||{};if(D.start==null)D.start=0;pvFxApply();
const mo=PV.bm||(PV.bm=today().slice(0,7)),S=(a,t)=>a.filter(x=>x.t===t).reduce((s,x)=>s+x.a,0);
const cur=D.tx.filter(x=>x.d.slice(0,7)===mo),mi=S(cur,'in'),mout=S(cur,'out'),bal=D.start+S(D.tx,'in')-S(D.tx,'out');
const hero=el('div','pvcard pvhero');hero.append(el('div','pvl','SOLDE ACTUEL'),el('div','pvbig'+(bal<0?' neg':''),pvMoney(bal)));
const st=el('div','pvmeta','Solde de départ : '+pvMoney(D.start)+' · modifier');st.style.cursor='pointer';
st.onclick=()=>pvSheet('Solde de départ',p=>{p.appendChild(el('p','pvp','Combien d’argent avez-vous déjà aujourd’hui ? Le solde actuel part de ce montant.'));const a=pvIn(p,'Montant (DH)',D.start,'0','num');return ()=>pvNum(a.value)},v=>{if(isNaN(v)){info('Montant invalide.');return false}D.start=v;pvSv();re()});
hero.appendChild(st);bd.appendChild(hero);
const f=el('div','pvf'),bi=el('button','pvb','➕ Entrée'),bo=el('button','pvb g','➖ Dépense');bi.onclick=()=>pvTxForm('in',null,re);bo.onclick=()=>pvTxForm('out',null,re);f.append(bi,bo);bd.appendChild(f);const fxb=el('button','pvb g','🔁 Charges fixes ('+((D.fx||[]).length)+')');fxb.onclick=()=>pvFxPanel(re);bd.appendChild(fxb);pvBuyCard(bd,re,D);
const [y,m]=mo.split('-').map(Number),nav=el('div','pvmn'),pv_=el('button','pvi','‹'),nx=el('button','pvi','›'),lb=el('b',null,pvMn[m-1]+' '+y);
const shift=k=>{const d=new Date(y,m-1+k,1);PV.bm=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');re()};pv_.onclick=()=>shift(-1);nx.onclick=()=>shift(1);nav.append(pv_,lb,nx);bd.appendChild(nav);
const tl=el('div','pvtl');[['Entrées',mi,'in'],['Dépenses',mout,'out'],['Net',mi-mout,mi-mout<0?'out':'in']].forEach(([l,v,c])=>{const t=el('div','pvtile');t.append(el('span',null,l),el('b','pvc_'+c,pvMoney(v)));tl.appendChild(t)});bd.appendChild(tl);
const card=el('div','pvcard');
if(mi>0||mout>0){const pc=mi>0?Math.min(100,mout/mi*100):100;const bar=el('div','pvbar'),i=el('i');i.style.width=pc+'%';if(mout>mi)i.style.background='#d6453a';bar.appendChild(i);card.appendChild(bar);card.appendChild(el('div','pvmeta',mi>0?(mout<=mi?'Il vous reste '+pvMoney(mi-mout)+' sur les entrées du mois ('+Math.round(100-pc)+' %).':'Dépenses supérieures aux entrées de '+pvMoney(mout-mi)+'.'):'Aucune entrée ce mois-ci.'))}
else card.appendChild(el('div','pvmeta','Rien ce mois-ci. Ajoutez une entrée ou une dépense.'));bd.appendChild(card);
const by={};cur.filter(x=>x.t==='out').forEach(x=>by[x.c]=(by[x.c]||0)+x.a);const cats=Object.entries(by).sort((a,b)=>b[1]-a[1]);
if(cats.length){bd.appendChild(el('label','pvl','DÉPENSES PAR CATÉGORIE · touchez pour fixer un plafond'));const cc=el('div','pvcard');cats.forEach(([c,v])=>{const r=el('div','pvcr'),lim=D.lim[c]||0,over=lim&&v>lim;const h=el('div','pvcrh');h.append(el('span',null,c),el('b',over?'pvc_out':null,pvMoney(v)+(lim?' / '+pvMoney(lim):'')));const bar=el('div','pvbar'),i=el('i');i.style.width=(lim?Math.min(100,v/lim*100):mout?v/mout*100:0)+'%';if(over)i.style.background='#d6453a';bar.appendChild(i);r.append(h,bar);r.onclick=()=>pvSheet('Plafond : '+c,p=>{const a=pvIn(p,'Plafond mensuel (DH) – 0 pour aucun',lim||'','0','num');return ()=>pvNum(a.value)},x=>{if(isNaN(x)||x<0){info('Montant invalide.');return false}if(x>0)D.lim[c]=x;else delete D.lim[c];pvSv();re()});cc.appendChild(r)});bd.appendChild(cc)}
bd.appendChild(el('label','pvl','6 DERNIERS MOIS'));const ch=el('div','pvcard pvchart'),ms=[];for(let k=5;k>=0;k--){const d=new Date(y,m-1-k,1);ms.push([d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),pvMn[d.getMonth()].slice(0,3)])}
const vals=ms.map(([k])=>{const a=D.tx.filter(x=>x.d.slice(0,7)===k);return [S(a,'in'),S(a,'out')]}),mx=Math.max(1,...vals.flat());
ms.forEach(([k,l],i)=>{const col=el('div','pvcol'),bs=el('div','pvbs');const b1=el('i','bi'),b2=el('i','bo');b1.style.height=vals[i][0]/mx*100+'%';b2.style.height=vals[i][1]/mx*100+'%';bs.append(b1,b2);col.append(bs,el('span',k===mo?'on':'',l));ch.appendChild(col)});bd.appendChild(ch);
bd.appendChild(el('div','pvmeta','🟢 entrées   🔴 dépenses'));
bd.appendChild(el('label','pvl','OPÉRATIONS DU MOIS'));
const days={};cur.forEach(x=>(days[x.d]=days[x.d]||[]).push(x));const ds=Object.keys(days).sort().reverse();
if(!ds.length)bd.appendChild(el('div','pvmeta','Aucune opération.'));
ds.forEach(d=>{const [yy,mm,dd]=d.split('-');bd.appendChild(el('div','pvdy',dd+'/'+mm+'/'+yy));days[d].slice().reverse().forEach(x=>{const r=el('div','pvcard pvtx');const l=el('div');l.append(el('div',null,x.c),el('div','pvmeta',x.n||' '));r.append(l,el('b','pvc_'+x.t,(x.t==='in'?'+ ':'− ')+pvMoney(x.a)));r.onclick=()=>pvTxForm(x.t,x,re);bd.appendChild(r)})})}
const pvId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pvPad=n=>String(n).padStart(2,'0');
function pvPanel(title,build){const o=document.getElementById('pv'),w=el('div','pvs'),p=el('div','pvsp');w.appendChild(p);p.appendChild(el('h2',null,title));const close=()=>w.remove();build(p,close);const b=el('button','pvb g','Fermer');b.onclick=close;p.appendChild(b);o.appendChild(w);return close}
/* ---- charges fixes ---- */
function pvFxApply(){const D=PV.d;if(!D.fx||!D.fx.length)return;D.tx=D.tx||[];const t=today(),cm=t.slice(0,7);let ch=0;D.fx.forEach(f=>{let [y,m]=(f.last?f.last:f.from).split('-').map(Number);if(f.last){m++;if(m>12){m=1;y++}}
for(let g=0;g<600;g++){const ym=y+'-'+pvPad(m);if(ym>cm)break;const d=ym+'-'+pvPad(Math.min(f.day,28));if(d>t)break;D.tx.push({id:pvId(),t:f.t,a:f.a,c:f.c,n:f.n,d,fx:f.id});f.last=ym;ch=1;m++;if(m>12){m=1;y++}}});if(ch)pvSv()}
function pvFxForm(f,re){const D=PV.d;D.fx=D.fx||[];let ty=f?f.t:'out',cg;
pvSheet(f?'Modifier la charge fixe':'🔁 Nouvelle charge fixe',p=>{p.appendChild(el('label','pvl','Type'));pvChips(p,['➖ Dépense','➕ Entrée'],ty==='in'?'➕ Entrée':'➖ Dépense',x=>{ty=x[0]==='➕'?'in':'out';draw()});const a=pvIn(p,'Montant (DH)',f&&f.a,'0','num');p.appendChild(el('label','pvl','Catégorie'));const box=el('div');p.appendChild(box);const draw=()=>{box.innerHTML='';const l=ty==='in'?pvCatsIn:pvCats;cg=pvChips(box,l,f&&f.t===ty&&l.includes(f.c)?f.c:l[0])};draw();const n=pvIn(p,'Note',f&&f.n,'ex. loyer, abonnement…');const dy=pvIn(p,'Jour du mois (1 à 28)',f?f.day:1,'1','num');p.appendChild(el('p','pvp','Elle s’ajoutera toute seule chaque mois, à partir de ce mois-ci.'));return ()=>({t:ty,a:pvNum(a.value),c:cg(),n:n.value.trim(),day:Math.round(pvNum(dy.value))})},
v=>{if(!(v.a>0)||!(v.day>=1&&v.day<=28)){info('Montant ou jour invalide (jour de 1 à 28).');return false}if(f)Object.assign(f,v);else D.fx.push(Object.assign({id:pvId(),from:today().slice(0,7)},v));pvSv();pvFxApply();re()},
f?()=>{D.fx=D.fx.filter(x=>x!==f);pvSv();re()}:null)}
function pvFxPanel(re){const D=PV.d;D.fx=D.fx||[];pvPanel('🔁 Charges fixes',(p,close)=>{const draw=()=>{[...p.querySelectorAll('.pvfx')].forEach(x=>x.remove());const anchor=p.querySelector('.pvb.g');D.fx.forEach(f=>{const r=el('div','pvcard pvtx pvfx');const l=el('div');l.append(el('div',null,f.c+(f.n?' · '+f.n:'')),el('div','pvmeta','Le '+f.day+' de chaque mois'));r.append(l,el('b','pvc_'+f.t,(f.t==='in'?'+ ':'− ')+pvMoney(f.a)));r.onclick=()=>pvFxForm(f,()=>{re();close();pvFxPanel(re)});p.insertBefore(r,anchor)});if(!D.fx.length){const e=el('div','pvmeta pvfx','Aucune charge fixe.');p.insertBefore(e,anchor)}};
const add=el('button','pvb','➕ Ajouter une charge fixe');add.onclick=()=>pvFxForm(null,()=>{re();close();pvFxPanel(re)});p.appendChild(add);const ph=el('button','pvb g','x');ph.style.display='none';p.appendChild(ph);draw();ph.remove()})}
/* ---- dettes ---- */
const pvPaid=d=>(d.paid||[]).reduce((s,x)=>s+x.a,0);
function pvDebForm(db,re){const D=PV.d;
pvSheet(db?'Modifier':'🤝 Nouvelle dette',p=>{p.appendChild(el('label','pvl','Type'));const dg=pvChips(p,['On me doit','Je dois'],db&&db.dir==='io'?'Je dois':'On me doit');const w=pvIn(p,'Personne',db&&db.who,'ex. Ahmed');const a=pvIn(p,'Montant total (DH)',db&&db.a,'0','num');const du=pvIn(p,'Date de retour prévue (facultatif)',db&&db.due,'','date');const n=pvIn(p,'Note',db&&db.n);let rp=null;
if(db){p.appendChild(el('p','pvp','Déjà remboursé : '+pvMoney(pvPaid(db))+' · reste '+pvMoney(Math.max(0,db.a-pvPaid(db)))));rp=pvIn(p,'Remboursement enregistré maintenant (DH)','','0','num')}
return ()=>({dir:dg()==='Je dois'?'io':'om',who:w.value.trim(),a:pvNum(a.value),due:du.value,n:n.value.trim(),rp:rp?pvNum(rp.value):NaN})},
v=>{if(!v.who||!(v.a>0)){info('Nom et montant requis.');return false}const rp=v.rp;delete v.rp;if(db){Object.assign(db,v);if(rp>0)(db.paid=db.paid||[]).push({d:today(),a:rp})}else D.debts.push(Object.assign({id:pvId(),paid:[],d:today()},v));pvSv();re()},
db?()=>{D.debts=D.debts.filter(x=>x!==db);pvSv();re()}:null)}
function pvDet(bd,re){const D=PV.d;D.debts=D.debts||[];const t=today();
const rem=d=>Math.max(0,d.a-pvPaid(d)),act=D.debts.filter(d=>rem(d)>0),don=D.debts.filter(d=>rem(d)<=0);
const so=act.filter(d=>d.dir==='om').reduce((s,d)=>s+rem(d),0),si=act.filter(d=>d.dir==='io').reduce((s,d)=>s+rem(d),0);
const tl=el('div','pvtl');tl.style.gridTemplateColumns='1fr 1fr';[['On me doit',so,'in'],['Je dois',si,'out']].forEach(([l,v,c])=>{const x=el('div','pvtile');x.append(el('span',null,l),el('b','pvc_'+c,pvMoney(v)));tl.appendChild(x)});bd.appendChild(tl);
const ad=el('button','pvb','➕ Nouvelle dette');ad.onclick=()=>pvDebForm(null,re);bd.appendChild(ad);
const row=d=>{const r=el('div','pvcard pvtx');const l=el('div');const over=d.due&&d.due<t&&rem(d)>0;l.append(el('div',null,(d.dir==='om'?'⬅️ ':'➡️ ')+d.who),el('div','pvmeta'+(over?' pvc_out':''),(d.due?'Retour : '+d.due.split('-').reverse().join('/')+(over?' · en retard':''):'Sans date')+(d.n?' · '+d.n:'')));const rr=el('div');rr.style.textAlign='right';rr.append(el('b','pvc_'+(d.dir==='om'?'in':'out'),pvMoney(rem(d))),el('div','pvmeta','sur '+pvMoney(d.a)));r.append(l,rr);r.onclick=()=>pvDebForm(d,re);bd.appendChild(r)};
if(!act.length)bd.appendChild(el('div','pvmeta','Aucune dette en cours.'));act.sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1).forEach(row);
if(don.length){bd.appendChild(el('label','pvl','SOLDÉES'));don.forEach(d=>{row(d);bd.lastChild.style.opacity='.5'})}}
/* ---- épargne ---- */
function pvGoalForm(g,re){const D=PV.d;
pvSheet(g?'Modifier l’objectif':'🎯 Nouvel objectif',p=>{const n=pvIn(p,'Objectif',g&&g.n,'ex. Nouveau téléphone');const a=pvIn(p,'Montant à atteindre (DH)',g&&g.target,'0','num');const by=pvIn(p,'Date limite (facultatif)',g&&g.by,'','date');const dp=pvIn(p,g?'Ajouter maintenant (négatif pour retirer)':'Déjà mis de côté (DH)','','0','num');return ()=>({n:n.value.trim(),target:pvNum(a.value),by:by.value,dp:pvNum(dp.value)})},
v=>{if(!v.n||!(v.target>0)){info('Nom et montant requis.');return false}const dp=v.dp;delete v.dp;let o=g;if(g)Object.assign(g,v);else{o=Object.assign({id:pvId(),dep:[]},v);D.goals.push(o)}if(dp&&!isNaN(dp))o.dep.push({d:today(),a:dp});pvSv();const sv=o.dep.reduce((s,x)=>s+x.a,0);if(sv>=o.target){try{confetti()}catch(_){}toast('Objectif atteint 🎉')}re()},
g?()=>{D.goals=D.goals.filter(x=>x!==g);pvSv();re()}:null)}
function pvEpa(bd,re){const D=PV.d;D.goals=D.goals||[];
const ad=el('button','pvb','➕ Nouvel objectif');ad.onclick=()=>pvGoalForm(null,re);bd.appendChild(ad);
if(!D.goals.length)bd.appendChild(el('div','pvmeta','Ajoutez un objectif : téléphone, voyage, urgence…'));
D.goals.forEach(g=>{const sv=g.dep.reduce((s,x)=>s+x.a,0),pc=Math.max(0,Math.min(100,sv/g.target*100)),left=Math.max(0,g.target-sv);const c=el('div','pvcard');c.style.cursor='pointer';const h=el('div','pvcrh');h.append(el('b',null,'🎯 '+g.n),el('b',pc>=100?'pvc_in':null,Math.round(pc)+' %'));const bar=el('div','pvbar'),i=el('i');i.style.width=pc+'%';bar.appendChild(i);
let tx=pvMoney(sv)+' / '+pvMoney(g.target);if(left>0&&g.by){const days=Math.round((new Date(g.by)-new Date(today()))/864e5);if(days<=0)tx+=' · date dépassée, reste '+pvMoney(left);else{const mo=Math.max(1,Math.ceil(days/30.4));tx+=' · '+pvMoney(left/mo)+' par mois pendant '+mo+' mois'}}else if(left<=0)tx+=' · atteint ✅';
c.append(h,bar,el('div','pvmeta',tx));c.onclick=()=>pvGoalForm(g,re);bd.appendChild(c)})}
/* ---- journal ---- */
const pvMoods=['😄','🙂','😐','😞','😡'];
function pvJr(bd,re){const D=PV.d;D.jr=D.jr||[];const t=today();let cur=D.jr.find(x=>x.d===t);
const c=el('div','pvcard');c.appendChild(el('div','pvl','AUJOURD’HUI · '+t.split('-').reverse().join('/')));const mg=pvChips(c,pvMoods,cur?cur.m:'🙂');const ta=pvIn(c,'','','Écrivez ce que vous voulez…','area');ta.value=cur?cur.t:'';ta.parentNode.querySelector('label').remove();ta.rows=5;
const dr=el('div','pvmeta');c.appendChild(dr);ta.oninput=()=>{const tx=ta.value.trim();if(!PV.d)return;if(!tx){if(cur){D.jr=D.jr.filter(x=>x!==cur);cur=null;pvSv()}return}if(!cur){if(!tx)return;cur={d:t,m:mg(),t:''};D.jr.push(cur)}cur.t=tx;cur.m=mg();pvSv();dr.textContent='✔ Brouillon enregistré automatiquement'};
const sv=el('button','pvb','Enregistrer');sv.onclick=()=>{const tx=ta.value.trim();if(!tx){info('Écrivez quelque chose.');return}if(cur){cur.t=tx;cur.m=mg()}else{cur={d:t,m:mg(),t:tx};D.jr.push(cur)}pvSv();toast('Enregistré ✅');re()};c.appendChild(sv);bd.appendChild(c);
bd.appendChild(el('label','pvl','14 DERNIERS JOURS'));const st=el('div','pvcard');st.style.cssText='display:flex;justify-content:space-between;font-size:20px';for(let k=13;k>=0;k--){const d=new Date();d.setDate(d.getDate()-k);const key=d.getFullYear()+'-'+pvPad(d.getMonth()+1)+'-'+pvPad(d.getDate());const e=D.jr.find(x=>x.d===key);const s=el('span',null,e?e.m:'·');if(!e)s.style.opacity='.3';st.appendChild(s)}bd.appendChild(st);
bd.appendChild(el('label','pvl','ANCIENNES PAGES'));const old=D.jr.filter(x=>x.d!==t).sort((a,b)=>a.d<b.d?1:-1);if(!old.length)bd.appendChild(el('div','pvmeta','Rien pour l’instant.'));
old.forEach(e=>{const r=el('div','pvcard');r.style.cursor='pointer';r.append(el('div','pvmeta',e.d.split('-').reverse().join('/')+' '+e.m),el('div',null,e.t.length>140?e.t.slice(0,140)+'…':e.t));r.onclick=()=>pvSheet('Page du '+e.d.split('-').reverse().join('/'),p=>{const mg2=pvChips(p,pvMoods,e.m);const a=pvIn(p,'Texte',e.t,'','area');return ()=>({m:mg2(),t:a.value.trim()})},v=>{if(!v.t){info('Texte vide.');return false}Object.assign(e,v);pvSv();re()},()=>{D.jr=D.jr.filter(x=>x!==e);pvSv();re()});bd.appendChild(r)})}
/* ---- coffre ---- */
async function pvDocKey(){const D=PV.d;if(!D.dk){D.dk=pvB64(crypto.getRandomValues(new Uint8Array(32)));pvSv();await pvSave()}return crypto.subtle.importKey('raw',pvUnB(D.dk),'AES-GCM',false,['encrypt','decrypt'])}
const pvDel=async k=>{const d=await pvIdb();return new Promise(ok=>{const t=d.transaction('k','readwrite');t.objectStore('k').delete(k);t.oncomplete=ok;t.onerror=ok})};
async function pvDocPrep(f){if(/^image\//.test(f.type)){const bm=await createImageBitmap(f),k=Math.min(1,1800/Math.max(bm.width,bm.height)),cv=document.createElement('canvas');cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);const bl=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',.82));return {buf:await bl.arrayBuffer(),type:'image/jpeg'}}
if(f.type==='application/pdf'){if(f.size>10*1048576)throw new Error('PDF trop lourd (max 10 Mo).');return {buf:await f.arrayBuffer(),type:'application/pdf'}}throw new Error('Format non pris en charge (image ou PDF).')}
function pvCof(bd,re){const D=PV.d;D.docs=D.docs||[];
bd.appendChild(el('p','pvp','Photos et PDF chiffrés avec une clé propre à la salle. Si vous êtes connecté au cloud, une copie chiffrée y est gardée (illisible sans votre code).'));
const ad=el('button','pvb','➕ Ajouter un document');ad.onclick=()=>{const fi=el('input');fi.type='file';fi.accept='image/*,application/pdf';fi.onchange=async()=>{const f=fi.files[0];if(!f)return;if(!PV.d||!document.getElementById('pv')){info('La salle s’est verrouillée : rouvrez-la puis ajoutez le document.');return}try{const pr=await pvDocPrep(f);pvSheet('Nom du document',p=>{const n=pvIn(p,'Nom',f.name.replace(/\.[^.]+$/,''),'ex. Carte nationale');return ()=>n.value.trim()},async nm=>{if(!nm){info('Donnez un nom.');return false}try{const id=pvId(),key=await pvDocKey(),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,pr.buf);await pvPut({iv,ct,type:pr.type},'doc:'+id);D.docs.push({id,n:nm,type:pr.type,size:pr.buf.byteLength,d:today()});pvSv();await pvSave();toast('Document ajouté 🔐');re()}catch(e){info('Erreur : '+(e&&e.message||e))}})}catch(e){info(e.message||'Fichier non lisible.')}};pvAway();fi.click()};bd.appendChild(ad);
if(!D.docs.length)bd.appendChild(el('div','pvmeta','Aucun document.'));
D.docs.slice().reverse().forEach(m=>{const r=el('div','pvcard pvtx');const l=el('div');l.append(el('div',null,(m.type==='application/pdf'?'📄 ':'🖼 ')+m.n),el('div','pvmeta',m.d.split('-').reverse().join('/')+' · '+Math.max(1,Math.round(m.size/1024))+' Ko'));r.append(l,el('span',null,'›'));
r.onclick=async()=>{try{let rec=await pvGet('doc:'+m.id);if(!rec){toast('☁ Téléchargement…');rec=await pvDocDown(m).catch(()=>null)}if(!rec)throw new Error('Fichier introuvable (ni ici, ni dans le cloud).');const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:rec.iv},await pvDocKey(),rec.ct);if(PV.url)URL.revokeObjectURL(PV.url);const bl=new Blob([pt],{type:m.type});PV.url=URL.createObjectURL(bl);
pvPanel(m.n,(p,close)=>{if(m.type==='application/pdf'){const o=el('button','pvb','Ouvrir le PDF');o.onclick=()=>{pvAway();window.open(PV.url,'_blank')};p.appendChild(o)}else{const im=el('img');im.src=PV.url;im.style.cssText='width:100%;border-radius:12px;margin:8px 0';p.appendChild(im)}
const sh=el('button','pvb g','📤 Partager / enregistrer');sh.onclick=async()=>{const fn=m.n.replace(/[^\w\- ]+/g,'')+(m.type==='application/pdf'?'.pdf':'.jpg'),f=new File([bl],fn,{type:m.type});pvAway();if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:fn});return}catch(e){if(e&&e.name==='AbortError')return}}const a=document.createElement('a');a.href=PV.url;a.download=fn;document.body.appendChild(a);a.click();a.remove()};p.appendChild(sh);
const rn=el('button','pvb g','✏️ Renommer');rn.onclick=()=>pvSheet('Renommer',q=>{const n=pvIn(q,'Nom',m.n);return ()=>n.value.trim()},v=>{if(!v){return false}m.n=v;pvSv();close();re()});p.appendChild(rn);
const dl=el('button','pvb r','🗑 Supprimer');dl.onclick=()=>pvAsk('Supprimer ce document définitivement ?',async()=>{await pvDel('doc:'+m.id);pvDocCloudDel(m.id);D.docs=D.docs.filter(x=>x!==m);pvSv();close();re()});p.appendChild(dl)})}catch(e){info('Impossible d’ouvrir : '+(e&&e.message||e))}};bd.appendChild(r)})}
/* ---- Argent : hub ---- */
function pvMonthNav(bd,re){const mo=PV.bm||(PV.bm=today().slice(0,7)),[y,m]=mo.split('-').map(Number),nav=el('div','pvmn'),a=el('button','pvi','‹'),b=el('button','pvi','›');const sh=k=>{const d=new Date(y,m-1+k,1);PV.bm=d.getFullYear()+'-'+pvPad(d.getMonth()+1);re()};a.onclick=()=>sh(-1);b.onclick=()=>sh(1);nav.append(a,el('b',null,pvMn[m-1]+' '+y),b);bd.appendChild(nav);return mo}
function pvMon(bd,re){
const subs=[['ap','Aperçu',pvBud],['dt','Dettes',pvDet],['ep','Épargne',pvEpa],['en','Envies',pvEnv],['bl','Bilan',pvBil]];if(!subs.some(s=>s[0]===PV.sub))PV.sub='ap';
const sg=el('div','pvseg');subs.forEach(([k,l])=>{const b=el('button',k===PV.sub?'on':'',l);b.onclick=()=>{PV.sub=k;re()};sg.appendChild(b)});bd.appendChild(sg);
const c=el('div');bd.appendChild(c);subs.find(s=>s[0]===PV.sub)[2](c,re)}
function pvCanBuy(D){const t=today(),cm=t.slice(0,7),td=+t.slice(8),dim=new Date(+t.slice(0,4),+t.slice(5,7),0).getDate(),left=dim-td+1;
const S=(a,k)=>a.filter(x=>x.t===k).reduce((s,x)=>s+x.a,0),cur=D.tx.filter(x=>x.d.slice(0,7)===cm),mi=S(cur,'in'),mo=S(cur,'out'),bal=D.start+S(D.tx,'in')-S(D.tx,'out');
let pend=0;(D.fx||[]).forEach(f=>{if(f.last!==cm&&f.from<=cm&&f.day>td)pend+=f.t==='out'?f.a:-f.a});
const d30=new Date();d30.setDate(d30.getDate()-30);const k30=d30.getFullYear()+'-'+pvPad(d30.getMonth()+1)+'-'+pvPad(d30.getDate());const avg=D.tx.filter(x=>x.t==='out'&&x.d>=k30).reduce((s,x)=>s+x.a,0)/30;
return {bal,mi,net:mi-mo-pend,left,avg}}
function pvBuyCard(bd,re,D){const c=el('div','pvcard');c.appendChild(el('div','pvl','PUIS-JE ACHETER ?'));const pr=pvIn(c,'','','Prix de ce que vous voulez acheter (DH)','num');pr.parentNode.querySelector('label').remove();const out=el('div','pvmeta');out.style.cssText='font-size:14px;line-height:1.5;margin-top:6px';c.appendChild(out);
const wb=el('button','pvb g','❤️ Ajouter aux envies');wb.style.display='none';c.appendChild(wb);
pr.oninput=()=>{const p=pvNum(pr.value);if(!(p>0)){out.textContent='';wb.style.display='none';return}wb.style.display='';const k=pvCanBuy(D),after=k.bal-p,mr=k.net-p;let t;
if(after<0)t='❌ Solde insuffisant : il manquerait '+pvMoney(-after)+'.';
else if(k.mi>0&&mr<0)t='⚠️ Possible, mais vous dépasseriez les entrées du mois de '+pvMoney(-mr)+'. Solde après : '+pvMoney(after)+'.';
else t='✅ Oui. Solde après : '+pvMoney(after)+(k.mi>0?' · il resterait ≈ '+pvMoney(mr/k.left)+' par jour jusqu’à fin du mois.':'.');
if(k.avg>0)t+=' Cela équivaut à '+Math.round(p/k.avg)+' jours de vos dépenses habituelles.';out.textContent=t};
wb.onclick=()=>pvEnvForm(null,re,pvNum(pr.value));bd.appendChild(c)}
/* ---- Envies ---- */
function pvEnvForm(w,re,p0){const D=PV.d;pvSheet(w?'Modifier':'❤️ Nouvelle envie',p=>{const n=pvIn(p,'Quoi ?',w&&w.n,'ex. Écouteurs');const pr=pvIn(p,'Prix estimé (DH)',w?w.p:(p0||''),'0','num');p.appendChild(el('label','pvl','Priorité'));const pg=pvChips(p,['⭐ Faible','⭐⭐ Moyenne','⭐⭐⭐ Haute'],w?['⭐ Faible','⭐⭐ Moyenne','⭐⭐⭐ Haute'][w.pri-1]:'⭐⭐ Moyenne');const u=pvIn(p,'Lien (facultatif)',w&&w.url,'https://…');return ()=>({n:n.value.trim(),p:pvNum(pr.value),pri:pg().length,url:u.value.trim()})},
v=>{if(!v.n||!(v.p>0)){info('Nom et prix requis.');return false}if(v.pri>3)v.pri=3;if(w)Object.assign(w,v);else D.wish.push(Object.assign({id:pvId(),d:today()},v));pvSv();re()},w?()=>{D.wish=D.wish.filter(x=>x!==w);pvSv();re()}:null)}
function pvEnv(bd,re){const D=PV.d;D.wish=D.wish||[];D.goals=D.goals||[];
const ad=el('button','pvb','➕ Nouvelle envie');ad.onclick=()=>pvEnvForm(null,re);bd.appendChild(ad);
const tot=D.wish.reduce((s,x)=>s+x.p,0);bd.appendChild(el('div','pvmeta','Total de la liste : '+pvMoney(tot)));
if(!D.wish.length)bd.appendChild(el('div','pvmeta','Notez ici ce que vous voulez acheter. Classées par priorité.'));
D.wish.slice().sort((a,b)=>b.pri-a.pri||a.p-b.p).forEach(w=>{const c=el('div','pvcard'),h=el('div','pvcrh');h.append(el('b',null,'⭐'.repeat(w.pri)+' '+w.n),el('b',null,pvMoney(w.p)));c.appendChild(h);
if(w.url){const a=el('a','pvmeta','🔗 '+w.url.replace(/^https?:\/\//,'').slice(0,40));a.href=w.url;a.target='_blank';a.onclick=pvAway;a.rel='noopener noreferrer';a.style.color='var(--g2)';c.appendChild(a)}
const f=el('div','pvf');const g=el('button','pvb g','🎯 En objectif'),bo=el('button','pvb g','✅ Acheté'),ed=el('button','pvb g','✏️');ed.style.minWidth='60px';ed.style.flex='0 0 60px';
g.onclick=()=>pvAsk('Transformer « '+w.n+' » en objectif d’épargne ?',()=>{D.goals.push({id:pvId(),n:w.n,target:w.p,by:'',dep:[]});D.wish=D.wish.filter(x=>x!==w);pvSv();PV.sub='ep';toast('Objectif créé 🎯');re()});
bo.onclick=()=>pvAsk('Marquer comme acheté et l’ajouter aux dépenses ('+pvMoney(w.p)+') ?',()=>{D.tx.push({id:pvId(),t:'out',a:w.p,c:'💼 Autre',n:w.n,d:today()});D.wish=D.wish.filter(x=>x!==w);pvSv();toast('Ajouté aux dépenses ✅');re()});
ed.onclick=()=>pvEnvForm(w,re);f.append(g,bo,ed);c.appendChild(f);bd.appendChild(c)})}
/* ---- Bilan ---- */
function pvBil(bd,re){const D=PV.d;D.tx=D.tx||[];pvFxApply();const mo=pvMonthNav(bd,re),[y,m]=mo.split('-').map(Number);
const S=(a,k)=>a.filter(x=>x.t===k).reduce((s,x)=>s+x.a,0),cur=D.tx.filter(x=>x.d.slice(0,7)===mo),pm=new Date(y,m-2,1),pk=pm.getFullYear()+'-'+pvPad(pm.getMonth()+1),prev=D.tx.filter(x=>x.d.slice(0,7)===pk);
const mi=S(cur,'in'),mout=S(cur,'out'),net=mi-mout,pout=S(prev,'out');
if(!cur.length){bd.appendChild(el('div','pvmeta','Aucune opération ce mois-ci.'));return}
const t=today(),dim=new Date(y,m,0).getDate(),el_=mo===t.slice(0,7)?+t.slice(8):(mo<t.slice(0,7)?dim:0),outs=cur.filter(x=>x.t==='out'),days=new Set(outs.map(x=>x.d)),nospend=Math.max(0,el_-days.size);
const c=el('div','pvcard');const L=(a,b,cl)=>{const r=el('div','pvcrh');r.style.padding='5px 0';r.append(el('span',null,a),el('b',cl,b));c.appendChild(r)};
L('Entrées',pvMoney(mi),'pvc_in');L('Dépenses',pvMoney(mout),'pvc_out');L(net>=0?'Économisé':'Déficit',pvMoney(Math.abs(net)),net>=0?'pvc_in':'pvc_out');if(mi>0)L('Taux d’épargne',Math.round(net/mi*100)+' %');if(el_>0)L('Dépense moyenne / jour',pvMoney(mout/el_));L('Jours sans dépense',nospend+' / '+el_);bd.appendChild(c);
const I=el('div','pvcard');const add=x=>{const p=el('div',null,x);p.style.cssText='padding:5px 0;line-height:1.5';I.appendChild(p)};
add(net>=0?'🎉 Ce mois : vous avez gardé '+pvMoney(net)+(mi>0?' ('+Math.round(net/mi*100)+' % des entrées).':'.'):'⚠️ Ce mois : les dépenses dépassent les entrées de '+pvMoney(-net)+'.');
if(pout>0&&mout>0){const d=Math.round((mout-pout)/pout*100);add((d<=0?'📉 ':'📈 ')+'Dépenses '+(d<=0?'en baisse':'en hausse')+' de '+Math.abs(d)+' % par rapport à '+pvMn[pm.getMonth()]+'.')}
const by={};outs.forEach(x=>by[x.c]=(by[x.c]||0)+x.a);const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,3);if(top.length)add('🏆 Plus gros postes : '+top.map(([k,v])=>k+' '+pvMoney(v)).join(' · '));
if(outs.length){const bg=outs.reduce((a,b)=>b.a>a.a?b:a);add('💸 Plus grosse dépense : '+pvMoney(bg.a)+' ('+bg.c+(bg.n?', '+bg.n:'')+') le '+bg.d.split('-').reverse().join('/')+'.')}
bd.appendChild(I)}
/* ---- Rappels ---- */
