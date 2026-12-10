// Texte arabe + français : une leçon en arabe (dir=rtl) garde son sens ; un message d'Ossy en zone française prend le sens de sa première lettre.
// Lancer : node tests/run.mjs bidi
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof render==='function'&&document.querySelector('#main .empty')?.textContent!=='Chargement…',null,{timeout:15000});
 await p.waitForTimeout(500);
 // leçon APSAD R7 en arabe dont « l'idée en une phrase » commence par du français
 const r=await p.evaluate(async()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();UI.set('aclang','ar');
  const e=R7L.find(x=>/^[A-Za-zÀ-ÿ]/.test(String((x.s||[])[0]||'').replace(/[⁦⁩]/g,'')))||R7L[0];isoDlg(e);
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
  const d=document.querySelector('#dlg'),key=d.querySelector('.lkey > div:last-child'),bad=[...d.querySelectorAll('[dir="auto"],.bdx')].length;
  return {dlg:d.dir,key:key&&getComputedStyle(key).direction,bad}});
 assert(r.dlg==='rtl','lesson dialog is rtl');
 assert(r.key==='rtl','lesson key sentence stays rtl even when it starts in French ('+r.key+')');
 assert(r.bad===0,'nothing inside the Arabic lesson is switched to auto direction ('+r.bad+')');
 // message d'Ossy en arabe dans une zone française
 const o=await p.evaluate(async()=>{document.querySelector('#dlg').close();const x=document.createElement('div');x.textContent='مساء الخير Othmane! عندك 2 حاجات اليوم.';document.querySelector('#main').appendChild(x);
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));return getComputedStyle(x).direction});
 assert(o==='rtl','Arabic Ossy line in a French page reads right to left ('+o+')');
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});
