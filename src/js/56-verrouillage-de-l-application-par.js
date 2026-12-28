/* ===== v134 : verrouillage de l'application par PIN ===== */
const LKK='oss-lock',LKF='oss-lockf',LK={idle:0,hid:0};
const lkCfg=()=>{try{return JSON.parse(localStorage.getItem(LKK)||'null')}catch(_){return null}};
const lkSetCfg=c=>{try{if(c)localStorage.setItem(LKK,JSON.stringify(c));else localStorage.removeItem(LKK)}catch(_){}};
async function lkHash(pin,salt){const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},km,256))}
async function lkCheck(pin){const c=lkCfg();if(!c)return true;const h=await lkHash(pin,pvUnB(c.s)),r=pvUnB(c.h);return h.length===r.length&&h.every((v,i)=>v===r[i])}
const lkFail=()=>{try{return JSON.parse(localStorage.getItem(LKF)||'{}')}catch(_){return {}}};
function lkDlg(){const o=el('dialog','lkov');o.setAttribute('closedby','none');o.addEventListener('cancel',e=>e.preventDefault());document.body.appendChild(o);o.showModal();return o}
function lkPadUI(box,title,sub,onPin){
box.innerHTML='';const w=el('div','lkw'),dots=el('div','lkd'),msg=el('div','lkm');w.append(el('h1',null,title),el('p','lkp',sub||''),dots,msg);
for(let i=0;i<6;i++)dots.appendChild(el('i'));let v='',busy=false;
const draw=()=>[...dots.children].forEach((d,i)=>d.classList.toggle('on',i<v.length));
const push=async d=>{if(busy||v.length>=6)return;v+=d;draw();msg.textContent='';if(v.length===6){busy=true;let e=null;try{e=await onPin(v)}catch(x){e='Erreur.'}busy=false;if(e){v='';draw();msg.textContent=e;dots.classList.remove('sh');void dots.offsetWidth;dots.classList.add('sh');vib([40,30,40])}}};
const pop=()=>{if(busy)return;v=v.slice(0,-1);draw()};
const g=el('div','lkg');['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(k=>{if(!k){g.appendChild(el('span'));return}const b=el('button',null,k);b.type='button';b.onclick=()=>k==='⌫'?pop():push(k);g.appendChild(b)});w.appendChild(g);box.appendChild(w);
const kd=e=>{if(!box.isConnected){document.removeEventListener('keydown',kd);return}if(/^[0-9]$/.test(e.key))push(e.key);else if(e.key==='Backspace')pop()};document.addEventListener('keydown',kd);
return {wrap:w,msg}}
function lkShow(){if(document.getElementById('lk')||!lkCfg())return;const o=lkDlg();o.id='lk';/* deux « retour » (ou Échap) de suite fermaient l’écran du PIN sans code : sans _ok, il se rouvre */o.addEventListener('close',()=>{if(!o._ok&&o.isConnected&&lkCfg())o.showModal()});lkLogin(o)}
function lkLogin(o){
o.classList.add('lks');let sp=document.getElementById('sp');
if(!sp&&LK.sp){const t=document.createElement('div');t.innerHTML=LK.sp;sp=t.firstChild;delete sp.dataset.h}
if(!sp){o.textContent='';sp=el('div');sp.id='sp'}
sp.dataset.h='1';sp.classList.remove('out');sp.classList.add('lkon');sp.querySelectorAll('.lkb').forEach(x=>x.remove());o.innerHTML='';o.appendChild(sp);
const w=el('div','lkb'),inp=el('input'),msg=el('div','lkm'),fg=el('button','lkl','PIN oublié ?');
inp.type='password';inp.inputMode='numeric';inp.maxLength=6;inp.placeholder='Code PIN';inp.autocomplete='off';inp.setAttribute('aria-label','Code PIN');w.append(inp,msg,fg);sp.appendChild(w);
const vv=window.visualViewport,fit=()=>{if(!o.isConnected){if(vv){vv.removeEventListener('resize',fit);vv.removeEventListener('scroll',fit)}return}const h=vv?vv.height:innerHeight;sp.style.height=h+'px';sp.style.top=(vv?vv.offsetTop:0)+'px';sp.classList.toggle('lksm',h<700)};
if(vv){vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}fit();
let busy=false;
inp.oninput=async()=>{inp.value=inp.value.replace(/\D/g,'').slice(0,6);msg.textContent='';if(inp.value.length<6||busy)return;busy=true;
const f=lkFail();let err=null,ok=false;
if(f.u&&Date.now()<f.u)err='Trop d’essais. Attendez '+Math.ceil((f.u-Date.now())/1000)+' s.';
else{try{ok=await lkCheck(inp.value)}catch(_){}
if(ok){try{localStorage.removeItem(LKF)}catch(_){}inp.blur();sp.classList.add('out');setTimeout(()=>{o._ok=1;o.close();o.remove()},520);lkIdleReset();busy=false;return}
const n=(f.n||0)+1;try{localStorage.setItem(LKF,JSON.stringify({n,u:n>=5?Date.now()+30000*(n-4):0}))}catch(_){}err='Code incorrect.'+(n>=5?' Attendez avant de réessayer.':'')}
inp.value='';msg.textContent=err;inp.classList.remove('sh');void inp.offsetWidth;inp.classList.add('sh');vib([40,30,40]);busy=false};
fg.onclick=lkForgot;setTimeout(()=>{try{inp.focus()}catch(_){}},250)}
function lkForgot(){cfDlg('⚠️ Si vous avez oublié le PIN, la seule solution est d’effacer toutes les données de OSS sur cet appareil (vous pourrez ensuite restaurer un fichier de sauvegarde). Tapez EFFACER pour confirmer.',[['Effacer','pri bad2',v=>{if(v.toUpperCase()==='EFFACER')lkWipe();else info('Confirmation incorrecte : rien n’a été effacé.')}],['Annuler','']],'EFFACER')}
async function lkWipe(){try{if(indexedDB.databases){const l=await indexedDB.databases();await Promise.all(l.map(d=>new Promise(k=>{const q=indexedDB.deleteDatabase(d.name);q.onsuccess=q.onerror=q.onblocked=()=>k()})))}}catch(_){}try{localStorage.clear();sessionStorage.clear()}catch(_){}location.reload()}
function lkAskPin(title,sub,validate){return new Promise(res=>{const o=lkDlg();o.id='lk2';let done=0;const fin=v=>{if(done)return;done=1;o.close();o.remove();res(v)};
const ctl=lkPadUI(o,title,sub,async p=>{const e=validate?await validate(p):null;if(e)return e;fin(p);return null});const c=el('button','lkl','Annuler');c.onclick=()=>fin(null);ctl.wrap.appendChild(c)})}
const lkWeak=p=>/^(\d)\1{5}$/.test(p)||p==='123456'||p==='654321'?'PIN trop simple, choisissez-en un autre.':null;
async function lkSetup(){
if(!(window.crypto&&crypto.subtle)){info('Cette fonction demande une connexion sécurisée (https).');return}
const a=await lkAskPin('Nouveau PIN','Choisissez 6 chiffres',async p=>lkWeak(p));if(!a)return;
const b=await lkAskPin('Confirmer le PIN','Saisissez-le une deuxième fois',async p=>p===a?null:'Les deux codes ne sont pas identiques.');if(!b)return;
const salt=crypto.getRandomValues(new Uint8Array(16)),h=await lkHash(a,salt),m=(lkCfg()||{}).m||3;lkSetCfg({s:pvB64(salt),h:pvB64(h),m});try{localStorage.removeItem(LKF)}catch(_){}lkIdleReset();toast('PIN activé 🔐')}
async function lkVerify(){return lkAskPin('Code actuel','Entrez votre PIN',async p=>(await lkCheck(p))?null:'Code incorrect.')}
function lkMenu(){
const c=lkCfg(),[d,bd]=twSheet('🔐 Verrouillage par PIN');
bd.appendChild(el('p','note',c?'Le PIN est demandé à l’ouverture et après une période sans utilisation. Il protège l’écran de l’application ; il est propre à cet appareil et n’est inclus dans aucune sauvegarde.':'Protégez l’accès à OSS par un code à 6 chiffres. Vous le choisissez vous-même : personne d’autre ne le voit.'));
const act=(l,cls,f)=>{const b=el('button','btn '+cls,l);b.style.width='100%';b.style.marginTop='8px';b.onclick=f;bd.appendChild(b)};
if(!c)act('Activer le PIN','pri',async()=>{d.close();await lkSetup();lkMenu()});
else{bd.appendChild(el('label',null,'Se verrouiller après'));const sel=[String(c.m)];bd.appendChild(twChips(['1','3','10'],sel,false,()=>{const k=lkCfg();k.m=+sel[0];lkSetCfg(k);lkIdleReset()},x=>x+' min'));
act('Changer le PIN','',async()=>{d.close();if(await lkVerify())await lkSetup();lkMenu()});
act('Désactiver le PIN','bad2',async()=>{d.close();if(await lkVerify()){lkSetCfg(null);clearTimeout(LK.idle);toast('PIN désactivé')}lkMenu()});
bd.appendChild(el('p','note','PIN oublié ? Au verrouillage, « PIN oublié ? » efface les données de cet appareil : gardez un fichier de sauvegarde.'))}
const r=el('div','row'),x=el('button','btn','Fermer');x.onclick=()=>d.close();r.appendChild(x);d.appendChild(r);if(!d.open)d.showModal()}
function lkIdleReset(){clearTimeout(LK.idle);const c=lkCfg();if(!c)return;LK.idle=setTimeout(lkShow,c.m*60000)}
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{if(lkCfg()&&!document.getElementById('lk'))lkIdleReset()},{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{const c=lkCfg();if(!c)return;if(document.hidden)LK.hid=Date.now();else if(LK.hid&&Date.now()-LK.hid>=c.m*60000)lkShow()});
LK.sp=(document.getElementById('sp')||{}).outerHTML||'';lkShow();
const LVL={scn:1,pdp:1,ins:1,sim:1,fm:1,ob:1,asp:1,mch:1,inc:1,dsh:0,tw:1,twd:2,rq:2,dh:0,mh:0,sst:0,rp:1,ph:1,nt:1,fl:1,pr:1,ck:1,mat:1,det:1,cv:1,pl:1,ec:1,am:1,cz:2,hz:2,fi:2};let _pl=0;
function ringAnim(root){if(!animOn())return;root.querySelectorAll('circle[stroke-dasharray]').forEach(c=>{const fin=c.getAttribute('stroke-dasharray'),pr=fin.split(/[ ,]+/);if(pr.length<2||!(+pr[0]>0))return;c.style.transition='none';c.setAttribute('stroke-dasharray','0 '+pr[1]);void c.getBoundingClientRect();requestAnimationFrame(()=>{c.style.transition='stroke-dasharray .9s cubic-bezier(.2,.8,.2,1)';c.setAttribute('stroke-dasharray',fin)})})}
function swipeItem(c,o){const w=el('div','swr'),bg=el('div','swb');bg.append(el('span','a',o.ra||''),el('span','b',o.la||''));w.append(bg,c);
let sx=0,sy=0,dx=0,mv=false;
c.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;mv=false},{passive:true});
c.addEventListener('touchmove',e=>{const x=e.touches[0].clientX-sx,y=e.touches[0].clientY-sy;if(!mv&&Math.abs(y)>Math.abs(x))return;if(Math.abs(x)>14)mv=true;if(!mv)return;if((x>0&&!o.right)||(x<0&&!o.left))return;dx=x;c.style.transition='none';c.style.transform='translateX('+Math.max(-150,Math.min(150,x))+'px)';bg.style.background=x>0?'color-mix(in srgb,var(--ok) 18%,var(--card))':'color-mix(in srgb,var(--warn) 18%,var(--card))'},{passive:true});
c.addEventListener('touchend',()=>{c.style.transition='';c.style.transform='';if(dx>90&&o.right){vib(14);o.right()}else if(dx<-90&&o.left){vib([14,30,14]);o.left()}if(mv){c._sw=1;setTimeout(()=>c._sw=0,120)}dx=0});
return w}
function heroStat(v){
const op=a=>a.filter(x=>x.st!=='done');
if(v==='ec'){const o=op(db.ec),p=o.filter(x=>gr(x)===1).length;return o.length+' ouverts'+(p?' · '+p+' P1':'')}
if(v==='am')return op(db.am).length+' ouvertes';
if(v==='pl'){const o=[...op(db.ec),...op(db.am)],l=o.filter(late).length;return o.length+' actions'+(l?' · '+l+' en retard':'')}
if(v==='mat')return db.mat.length+' équipements';
if(v==='inc')return incStats().op+' ouvert(s)';
if(v==='asp')return aspStats().sig+' significatif(s)';
if(v==='sim')return simStats().yr+' cette année';
if(v==='fm')return fmStats().n+' cette année';
if(v==='ob'){const L=obData();return L.filter(o=>o.s==='ok').length+' / '+L.length+' atteints'}
return ''}
const USEK=['ec','am','pl','fl','rp','tw','twd','pdp','scn','inc','mch','asp','sim','fm','ob','mat','cv','ins','det','pr','ck','ph','rq','nt','dsh'],USFD=['ec','pr','ck','tw','pdp','sim'];
const USKW={scn:'document photo copie scan وثيقة تصويرة',ec:'ecart anomalie non conformite خلل',am:'amelioration idee تحسين',pl:'plan action actions خطة',fl:'enquete fiche accident',rp:'rapport mensuel pdf',tw:'registre travaux permis feu hauteur consignation رخصة',twd:'travaux bon',pdp:'plan prevention sous-traitant',inc:'incident 5 pourquoi accident حادث',mch:'machine ligne filiere الة ماكينة',asp:'aspect environnement environnemental',sim:'simulation evacuation exercice محاكاة',fm:'formation presence participants تكوين',ob:'objectifs objectif',mat:'materiel extincteur ria pia liste',cv:'cycle vie reepreuve remplacement co2',ins:'inspection clean fire',det:'detection incendie lfs alarme centrale',pr:'pression ria manometre bar ضغط',ck:'checklist verification mensuelle',ph:'historique pression',rq:'remarque',nt:'note idee mur',dsh:'dashboard indicateurs tableau bord',us:'usage statistiques raccourcis'};
let _ulv='';
function useGet(){try{return JSON.parse(localStorage.getItem('oss-use')||'{}')||{}}catch(_){return {}}}
function useBump(){if(view===_ulv)return;_ulv=view;if(!USEK.includes(view))return;try{const u=useGet(),d=today();(u[view]=u[view]||{})[d]=(u[view][d]||0)+1;const lim=addD(today(),-90);Object.keys(u).forEach(k=>Object.keys(u[k]).forEach(x=>{if(x<lim)delete u[k][x]}));localStorage.setItem('oss-use',JSON.stringify(u))}catch(_){}}
function useScore(v,days,u){const lim=addD(today(),-days);return Object.entries((u||useGet())[v]||{}).reduce((s,[d,n])=>d>=lim?s+n:s,0)}
function favList(){const u=useGet(),sc=USEK.map(v=>[v,useScore(v,14,u)]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);const L=sc.slice(0,6);USFD.forEach(v=>{if(L.length<6&&!L.includes(v))L.push(v)});return {L,real:Math.min(6,sc.length)}}
function favOn(){try{return localStorage.getItem('oss-fav')!=='0'}catch(_){return true}}
function favRow(m){if(!favOn())return;const F=favList(),ub=el('button','btn sm','📊 Usage ›');ub.onclick=()=>goto_('us');m.appendChild(secH('⭐ Mes raccourcis',ub));
const g=el('div','hchips');F.L.forEach(v=>{const b=el('button','hchip');b.type='button';b.append(el('span','he',ICON[v]||'📄'),el('span',null,NAMES[v]));b.onclick=()=>goto_(v);g.appendChild(b)});m.appendChild(g)}
