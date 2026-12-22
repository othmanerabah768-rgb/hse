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
 // v250 : une ligne darija qui commence par un mot français / anglais reste rtl ; une ligne surtout française reste auto
 const m=await p.evaluate(async()=>{const mk=(t,d)=>{const x=document.createElement('div');if(d)x.dir=d;x.textContent=t;document.querySelector('#main').appendChild(x);return x};
  const a=mk("Starting item: Doran's Shield (كيعطي صمود فالبداية ضد الـ poke)."),b=mk('Extincteur manquant près du quai de chargement (طفاية).'),c=mk('Zone B فيها 3 ديال les extincteurs ناقصين','auto'),f=mk('هاد السطر ثابت','ltr');
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));const r1={a:getComputedStyle(a).direction,b:b.dir,c:getComputedStyle(c).direction,f:f.dir};
  c.textContent='Hello everyone, this is all English now ok';await new Promise(ok=>setTimeout(ok,60));await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));r1.c2=c.dir;return r1});
 assert(m.a==='rtl','Darija line starting with English reads right to left ('+m.a+')');
 assert(m.b==='auto','mostly French line with one Arabic word stays auto ('+m.b+')');
 assert(m.c==='rtl','chat bubble with dir=auto, mostly Darija, becomes rtl ('+m.c+')');
 assert(m.f==='ltr','a direction fixed by the app is not touched');
 assert(m.c2==='auto','direction re-checked when the text changes ('+m.c2+')');
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});
