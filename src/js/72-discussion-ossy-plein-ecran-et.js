/* ===== v235 : discussion Ossy plein écran et pression modifiable ===== */
/* 1) Discussion Ossy comme une vraie messagerie : plein écran entre la barre du haut et la barre du bas,
      messages qui défilent seuls, zone de saisie toujours en bas, barre d'en-tête compacte
      (← retour, avatar, nom + état, menu ⋯ avec Mémoire / Nouvelle discussion / Réglages) : plus rien ne déborde.
   2) Plus de « Carte affichée : en attente de confirmation… » recopié par l'IA : phrase courte à la place.
   3) Pression RIA : les dernières mesures de chaque zone sont listées avec ✏️ pour corriger ou supprimer une erreur,
      et après une saisie, un bandeau « ✏️ Corriger » permet de revenir dessus tout de suite. */
/* ---------- 1) mise en page ---------- */
function iaLay(){const D=document.documentElement,w=document.querySelector('.iaw.iachat');if(!w)return;
const h=document.querySelector('header'),n=document.querySelector('nav'),vv=window.visualViewport,H=vv?vv.height:innerHeight;
const top=h?Math.max(0,h.getBoundingClientRect().bottom):0,nr=n&&getComputedStyle(n).display!=='none'?n.getBoundingClientRect():null;
const kb=innerHeight-H>120;let bot=nr&&!kb&&nr.top<innerHeight&&nr.top>H*.5?innerHeight-nr.top:0;
const mn=document.querySelector('#main'),mr=mn?{left:mn.offsetLeft,right:mn.offsetLeft+mn.offsetWidth}:null,cw=D.clientWidth;
D.style.setProperty('--ial',Math.max(0,Math.round(mr?mr.left:0))+'px');D.style.setProperty('--iar',Math.max(0,Math.round(mr?cw-mr.right:0))+'px');
D.style.setProperty('--iat',Math.round(top+6)+'px');D.style.setProperty('--iab',Math.round(bot+6+(kb?innerHeight-H:0))+'px')}
addEventListener('resize',()=>{try{iaLay()}catch(_){}});if(window.visualViewport)visualViewport.addEventListener('resize',()=>{try{iaLay()}catch(_){}});
function iaMenu(hd){const hb=hd.querySelector(':scope>div:last-child');if(!hb||hb.classList.contains('iamn'))return;const bts=[...hb.querySelectorAll('button')];if(!bts.length)return;
const lab=b=>b.title==='Mémoire d’Ossy'?'🧠 Mémoire d’Ossy':b.title==='Nouvelle discussion'?'🗑 Nouvelle discussion':b.textContent.trim()==='⚙️'?'⚙️ Réglages de l’IA':b.title||b.textContent;
const wrap=el('div','iamn'),tg=el('button','iadot','⋯');tg.type='button';tg.setAttribute('aria-label','Menu');tg.title='Menu';const pop=el('div','iapop');pop.hidden=true;
bts.forEach(b=>{const it=el('button',null,lab(b));it.type='button';it.onclick=()=>{pop.hidden=true;b.click()};pop.appendChild(it)});
tg.onclick=e=>{e.stopPropagation();pop.hidden=!pop.hidden;if(!pop.hidden)setTimeout(()=>document.addEventListener('click',()=>{pop.hidden=true},{once:true}),0)};
wrap.append(tg,pop);hb.replaceWith(wrap);bts.forEach(b=>{b.hidden=true;wrap.appendChild(b)})}
viewIa=(function(old){return function(m){old(m);try{const w=m.querySelector('.iaw');if(!w||!w.querySelector('.iach'))return;w.classList.add('iachat');document.documentElement.classList.add('iafull');
 const hd=w.querySelector('.iahd');if(hd){const bk=hd.querySelector('.iabk');if(bk){bk.textContent='←';bk.setAttribute('aria-label','Retour');bk.title='Retour'}iaMenu(hd)}
 const list=w.querySelector('.iach');const down=()=>{list.scrollTop=list.scrollHeight};
 if(!list._sc){list._sc=1;new MutationObserver(()=>{if(list.scrollHeight-list.scrollTop-list.clientHeight<260||list.querySelector('.iagw'))down()}).observe(list,{childList:true,subtree:true})}
 requestAnimationFrame(()=>{iaLay();down()});setTimeout(()=>{iaLay();down()},120)}catch(_){}}})(viewIa);
render=(function(old){return function(){const r=old.apply(this,arguments);try{if(view!=='ia'||!document.querySelector('.iaw.iachat'))document.documentElement.classList.remove('iafull')}catch(_){}return r}})(render);
/* ---------- 2) pas de statut d'outil recopié ---------- */
const IAG_ECHO=/^\s*(carte (affichée|proposée)|ok, carte proposée)[^\n]*/i;
['iagGroq','iagGem'].forEach(n=>{const f=window[n];if(typeof f!=='function')return;const w=async function(){const t=await f.apply(this,arguments);if(typeof t==='string'&&IAG_ECHO.test(t)){const r=t.replace(IAG_ECHO,'').trim();return r||'شوف الكارط لتحت وأكدها 👇'}return t};
 if(n==='iagGroq')iagGroq=w;else iagGem=w});
iagSys=(function(old){return function(){return old.apply(this,arguments)+' Après un outil d’action, réponds en UNE phrase courte dans la langue de l’utilisateur (ex. « شوف الكارط وأكدها 👇 »), sans parler de statut ni de « carte affichée ».'}})(iagSys);
/* ---------- 3) pression modifiable ---------- */
viewPr=(function(old){return function(m){old(m);try{const items=m.querySelectorAll('.list>.item');REF.forEach((r,i)=>{const c=items[i];if(!c)return;
 const L=(db.pr||[]).filter(x=>x.s===i).sort((a,b)=>prK(b).localeCompare(prK(a))).slice(0,4);if(!L.length)return;
 const bx=el('div','prl');bx.appendChild(el('div','meta','Dernières mesures · touchez ✏️ pour corriger'));
 L.forEach(x=>{const b=el('button','prr'+(x.v<2.5?' low':''));b.type='button';b.append(el('span',null,frs(x.d)+' · '+x.p),el('b',null,String(x.v).replace('.',',')+' bar'),el('i',null,'✏️'));b.onclick=()=>prForm(i,x);bx.appendChild(b)});
 const mini=c.querySelector('.mini');if(mini)c.insertBefore(bx,mini);else c.appendChild(bx)})}catch(_){}}})(viewPr);
prForm=(function(old){return function(i,x,p){old(i,x,p);try{if(x)return;const d=$('#dlg'),ok=d&&d.querySelector('.row .btn.pri');if(!ok)return;const f=ok.onclick;
 ok.onclick=function(){const n0=(db.pr||[]).length;f.apply(this,arguments);const L=db.pr||[];if(L.length>n0){const nx=L[L.length-1];prUndo(i,nx)}}}catch(_){}}})(prForm);
function prUndo(i,x){let b=$('#prub');if(!b){b=el('div');b.id='prub';document.body.appendChild(b)}b.innerHTML='';
const t=el('span',null,'✔ '+REF[i].n+' : '+String(x.v).replace('.',',')+' bar enregistré'),e=el('button','btn sm','✏️ Corriger');e.onclick=()=>{b.classList.remove('on');prForm(i,x)};
const z=el('button','btn sm','✕');z.onclick=()=>b.classList.remove('on');b.append(t,e,z);void b.offsetWidth;b.classList.add('on');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('on'),8000)}
