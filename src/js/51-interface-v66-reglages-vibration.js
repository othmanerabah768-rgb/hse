/* ===== interface v66 : réglages, vibration, transitions, balayage ===== */
const UI={get:k=>{try{return localStorage.getItem('oss-'+k)}catch(_){return null}},set:(k,v)=>{try{localStorage.setItem('oss-'+k,v)}catch(_){}}};
document.addEventListener('pointerdown',e=>{try{if(!animOn())return;const t=e.target.closest&&e.target.closest('.tile,.btn,.chip,.kpi,.acl,.acg,.item,#add');if(!t)return;const r=t.getBoundingClientRect(),s=Math.max(r.width,r.height)*1.6,i=document.createElement('i');i.className='rpl';i.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';t.appendChild(i);setTimeout(()=>i.remove(),650)}catch(_){}},{passive:true});
const animOn=()=>{const v=UI.get('anim');return v==null?!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches):v==='1'};
const vibOn=()=>UI.get('vib')!=='0';
const applyAnim=()=>document.documentElement.classList.toggle('noanim',!animOn());
applyAnim();
function applyCh(){try{document.documentElement.classList.toggle('chantier',UI.get('ch')==='1')}catch(_){}}applyCh();
const vib=p=>{try{if(vibOn()&&navigator.vibrate)navigator.vibrate(p)}catch(_){}};
document.addEventListener('click',e=>{try{if(e.target.closest&&e.target.closest('button,.tile,.item,.mcell,.hchip'))vib(8)}catch(_){}},true);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.tg,.btn,.chip,nav button,.tkc,.cmx,.cms');if(!t)return;
if(t.classList.contains('no')&&t.classList.contains('tg'))vib([16,40,16]);else if(t.classList.contains('ok')&&t.classList.contains('tg'))vib(10);else if(t.classList.contains('pri')||t.classList.contains('cms'))vib(18);else if(t.classList.contains('del'))vib([20,30,20]);else vib(6)},true);
let _hy=0;function hdrApply(){document.documentElement.classList.toggle('hdrauto',UI.get('hdr')!=='0');if(UI.get('hdr')==='0')document.documentElement.classList.remove('hdrhide')}
addEventListener('scroll',()=>{const y=scrollY,d=y-_hy;if(UI.get('hdr')==='0'){_hy=y;return}if(y<80)document.documentElement.classList.remove('hdrhide');else if(d>10)document.documentElement.classList.add('hdrhide');else if(d<-10)document.documentElement.classList.remove('hdrhide');if(Math.abs(d)>10)_hy=y},{passive:true});
/* mode sombre */
function thGet(){try{return localStorage.getItem('oss-th')||'auto'}catch(e){return 'auto'}}
hdrApply();
function thApply(){const m=thGet(),r=document.documentElement;if(m==='auto')delete r.dataset.theme;else r.dataset.theme=m;
const dk=m==='dark'||(m==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);acApply(dk);
const c=document.getElementById('tc');if(c)c.content=dk?'#191919':'#ffffff';
const b=document.getElementById('th');if(b){b.textContent=m==='dark'?'🌙':m==='light'?'☀️':m==='sun'?'🔆':m==='usine'?'🏭':'🌓';b.title='Mode : '+(m==='auto'?'automatique':m==='dark'?'sombre':m==='sun'?'plein soleil (contraste élevé)':m==='usine'?'usine (orange et jaune)':'clair')}}
function thSet(m){try{localStorage.setItem('oss-th',m)}catch(e){}thApply()}
document.getElementById('th').onclick=()=>{const n={auto:'dark',dark:'light',light:'sun',sun:'usine',usine:'auto'}[thGet()];thSet(n)};
thApply();
