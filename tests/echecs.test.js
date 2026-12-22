// Échecs (salle privée) : Stockfish, exercices, Elo, erreurs -> exercices, finales, partie au niveau du joueur, repli sans fichiers.
const {chromium}=require('playwright');
const SHOT=process.env.SHOT;
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function room(br,block){const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:SHOT?2:1});await c.route('https://gxemyngyizlpebfhfeil.supabase.co/**',r=>r.abort());
 if(block)await c.route('**/chess/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<html></html>'}));
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof db!=='undefined'&&db&&typeof pvOpen==='function');await wait(1200);
 await p.evaluate(async()=>{const d=document.getElementById('dlg');if(d.open)d.close();pvOpen();for(let i=0;i<40&&!document.getElementById('pv');i++)await new Promise(r=>setTimeout(r,100));await pvCreate('code-123456',true);const o=document.getElementById('pv');o.classList.remove('pvplain');pvMain(o);PV.d.oz={hi:today()};document.querySelectorAll('.pvotip').forEach(x=>x.remove());PV.tab='x';PV.rr();window.sq=q=>{const f=document.querySelector('#pv .chb .chf').textContent==='h'&&document.querySelector('#pv .chb .chn').textContent==='1';const i=q.charCodeAt(0)-97+(8-+q[1])*8;document.querySelectorAll('#pv .chb .chs')[f?63-i:i].click()};window.uci=u=>{sq(u.slice(0,2));sq(u.slice(2,4))}});return p}
const shot=async(p,n)=>{if(SHOT){await wait(300);await p.screenshot({path:SHOT+'/'+n+'.png'})}};
const until=(p,f,a,t=20000)=>p.waitForFunction(f,a,{timeout:t}).then(()=>true,()=>false);
(async()=>{const br=await chromium.launch(),p=await room(br);
 assert(await p.evaluate(()=>!!document.querySelector('.cxgo')),'l’onglet entraînement s’ouvre en premier');
 // FEN aller-retour (dont prise en passant)
 assert(await p.evaluate(()=>['r3k2r/8/8/3pP3/8/8/8/R3K2R w Kq d6 3 1','8/8/8/3k4/8/8/8/3QK3 b - - 0 1'].every(f=>cxToFen(cxFen(f))===f)),'FEN lu et réécrit à l’identique');
 // toute la banque se joue avec nos règles
 const bk=await p.evaluate(async()=>{const B=await cxBank();let bad=0;B.forEach(z=>{let s=cxFen(z.f);z.m.forEach(u=>{const m=cxParse(s,u);if(!m){bad++;return}s=cxMake(s,m)});if(z.m.length%2||!(z.r>300)||![...z.th].every(k=>CXTH[k]))bad++});return {n:B.length,bad,ids:new Set(B.map(z=>z.id)).size}});
 assert(bk.n>=3000&&!bk.bad&&bk.ids===bk.n,'banque de problèmes valide ('+bk.n+')');
 // moteur
 const e=await p.evaluate(async()=>{const a=await cxGo('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',{d:8}),b=await cxGo('4k3/8/8/8/8/8/8/Q3K3 b - - 0 1',{d:8,mp:3});return {m:a[0].mate,pv:a[0].pv[0],n:b.length,neg:b[0].cp<-300}});
 assert(e.m===1&&e.pv==='a1a8'&&e.n===3&&e.neg,'Stockfish répond (mat, MultiPV, score du côté au trait)');
 await p.evaluate(()=>{const X=cxTr();X.h=[960,985,970,1010,1000].map((r,i)=>[cxDay(i-5),r,900]);PV.rr()});await shot(p,'1-accueil');
 // séance du jour : bonne réponse, puis mauvaise réponse
 await p.click('.cxgo');await until(p,()=>/لقا أحسن/.test((document.querySelector('#pv .chst')||{}).textContent));
 const sol=()=>p.evaluate(async()=>{const X=cxTr(),z=(await cxBank()).find(x=>x.id===X.day.q[X.day.i].slice(2));return {m:z.m,r:X.pr}});
 let z=await sol();
 for(let i=1;i<z.m.length;i+=2){await p.evaluate(u=>uci(u),z.m[i]);if(z.m[i][4])await p.click('.cxctl button');await wait(1100)}
 assert(await until(p,()=>!!document.querySelector('#pv .cxok')&&/الموالي/.test(document.querySelector('#pv').textContent)),'bonne solution acceptée');
 let r1=await p.evaluate(()=>cxTr());assert(r1.pr>z.r&&r1.pn===1&&r1.day.i===1&&r1.day.ok===1,'Elo problèmes monte');await shot(p,'2-exercice');
 await p.evaluate(()=>[...document.querySelectorAll('#pv .pvb')].find(b=>/الموالي/.test(b.textContent)).click());await until(p,()=>/لقا أحسن/.test(document.querySelector('#pv .chst').textContent));z=await sol();
 await p.evaluate(async m=>{let s=cxFen((await cxBank()).find(x=>x.id===cxTr().day.q[1].slice(2)).f);s=cxMake(s,cxParse(s,m[0]));const w=cxLegal(s).find(x=>cxU(x)!==m[1]&&!x.p&&cxLegal(cxMake(s,x)).length);uci(cxU(w))},z.m);
 assert(await until(p,()=>/عاود جرب/.test((document.querySelector('.cxsub')||{}).textContent)),'mauvaise réponse : réplique montrée et nouvel essai');await shot(p,'3-erreur');
 r1=await p.evaluate(()=>cxTr());assert(r1.pr<z.r&&r1.day.i===2&&r1.day.ok===1,'Elo problèmes baisse, une seule fois');
 await p.evaluate(()=>[...document.querySelectorAll('.cxctl button')].find(b=>/الحل/.test(b.textContent)).click());assert(await until(p,()=>/الموالي/.test(document.querySelector('#pv').textContent)),'solution jouée');
 assert((await p.evaluate(()=>cxTr().pn))===2,'un problème ne compte qu’une fois');
 // fin de séance -> série
 await p.evaluate(()=>{const X=cxTr();X.day.i=X.day.q.length;X.st={d:cxDay(-1),n:4};X.th.f=[.3,6];PV.rr()});assert(await p.evaluate(()=>cxTr().st.n===5&&/8/.test(document.querySelector('.chacc').textContent)),'fin de séance : série +1');
 await p.evaluate(()=>{PV.cxm=null;PV.rr()});assert(await p.evaluate(()=>/نقطة الضعف: الفورشيت/.test(document.querySelector('#pv').textContent)),'thème faible affiché');await shot(p,'4-faiblesse');
 // analyse : 1.e4 e5 2.Dh5 Cc6 3.Fc4 Cf6?? 4.Dxf7# vu par les Noirs
 await p.evaluate(()=>{let s=cxNew();const mv='e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7'.split(' ').map(u=>{const m=cxParse(s,u);s=cxMake(s,m);return {f:m.f,t:m.t,p:m.p}});PV.d.cxg=[{d:today(),mode:'ai',lvl:0,elo:900,me:-1,mv,res:'loss'}];PV.cxs='rev';PV.cxv=PV.d.cxg[0];PV.rr()});
 assert(await until(p,()=>!!document.querySelector('.cxev svg'),null,40000),'analyse Stockfish terminée');
 const an=await p.evaluate(()=>{const g=PV.d.cxg[0];return {c:g.an.rows[5].cls,my:cxTr().my.length,ok:cxTr().my[0]&&cxTr().my[0].ok,pm:cxTr().my[0]&&cxTr().my[0].pm,ev:g.an.ev}});
 assert(an.c==='blu'&&an.pm==='g8f6'&&!an.ok.includes('g8f6')&&an.ev.length===8&&an.ev[7]===100,'la gaffe devient un exercice');
 await p.evaluate(()=>[...document.querySelectorAll('#pv .chc.big')][1].click());await p.evaluate(()=>{const b=[...document.querySelectorAll('#pv .chlr')].pop();b.click()});await shot(p,'5-analyse');
 await p.evaluate(()=>[...document.querySelectorAll('#pv .pvb')].find(b=>/تمرن على الأغلاط/.test(b.textContent)).click());await until(p,()=>/كانت غلطة/.test(document.querySelector('#pv').textContent));await shot(p,'6-mon-erreur');
 await p.evaluate(u=>uci(u),an.ok[an.ok.length-1]);assert(await until(p,()=>!!document.querySelector('#pv .cxok')),'toute bonne réponse est acceptée');
 assert(await p.evaluate(()=>{const m=cxTr().my[0];return m.iv===1&&m.due===cxDay(3)}),'l’erreur revient dans 3 jours');
 // finales : positions justes et partie jouable
 const fi=await p.evaluate(async()=>{const L=[];for(const f of CXFI){const r=await cxGo(f[2],{d:20,mt:1500});L.push([f[0],f[3],r[0].cp])}return L});
 assert(fi.every(([,g,c])=>g==='win'?c>400:Math.abs(c)<120),'finales : objectifs corrects '+JSON.stringify(fi));
 await p.evaluate(()=>{PV.cxs='train';PV.cxm={m:'fin',id:'q'};PV.rr()});await p.evaluate(()=>uci('d1d3'));assert(await until(p,()=>/خاصك تربح/.test(document.querySelector('#pv .chst').textContent)),'Stockfish répond dans les finales');await shot(p,'7-finale');
 // partie au niveau du joueur
 await p.evaluate(()=>{PV.cxm=null;PV.cxs='play';PV.rr();uci('e2e4')});assert(await until(p,()=>PV.d.chess.mv.length===2),'l’ordinateur répond');
 assert(await p.evaluate(()=>PV.d.chess.lvl===0&&PV.d.chess.elo===900),'adversaire réglé sur l’Elo du joueur');await wait(500);await shot(p,'8-partie');
 const g=await p.evaluate(()=>{const G=PV.d.chess;let s=cxNew();G.mv='f2f3 e7e5 g2g4'.split(' ').map(u=>{const m=cxParse(s,u);s=cxMake(s,m);return {f:m.f,t:m.t,p:m.p}});G.me=-1;G.und=0;PV.rr();uci('d8h4');return {gr:cxTr().gr,w:G.st.w,dl:G.dl}});
 assert(g.gr>900&&g.w===1&&g.dl>0,'victoire : Elo parties monte');
 assert(await p.evaluate(()=>{const X=cxTr(),a=X.gr;const u=[...document.querySelectorAll('#pv .pvb')].find(b=>/Annuler/.test(b.textContent));u.click();uci('d8h4');return X.gr===a}),'annuler puis rejouer ne compte pas deux fois');
 // import Chess.com (API simulée) : PGN avec pendules, désambiguïsation, roque, promotion, variante ; Chess960 ignoré
 const cc=[];let st=200;const pg=(t,r)=>'[Event "Live Chess"]\n[White "TestJoueur"]\n[Black "x"]\n[ECOUrl "https://www.chess.com/openings/(a)"]\n\n'+t+' '+r+'\n';
 const G=(id,t,me,op,o)=>Object.assign({uuid:id,url:'u'+id,pgn:pg(t,'1-0'),rules:'chess',rated:true,time_class:'rapid',end_time:1797800000+id*100,white:{username:'TestJoueur',rating:1210+id,result:me},black:{username:'Adv'+id,rating:1200,result:op}},o||{});
 const g1='1. e4 {[%clk 0:09:58.9]} 1... e5 {[%clk 0:09:59]} 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6 5. d3 d6 6. Nbd2 O-O 7. Nb3 Bb6 8. Nbd4 $1 (8. Re1 a5 (8... a6)) 8... Nxd4 9. Nxd4',g2='1. e4 d5 2. exd5 c6 3. dxc6 Nf6 4. cxb7 Nbd7 5. bxa8=Q Nb6 6. Qxa7 e6';
 await p.context().route('https://api.chess.com/**',r=>{const u=r.request().url();cc.push(u);const b=u.endsWith('/archives')?{archives:['05','09','11'].map(m=>'https://api.chess.com/pub/player/testjoueur/games/2026/'+m)}:u.endsWith('/11')?{games:[G(3,g1,'win','resigned'),G(4,g2,'timeout','win'),G(5,g1,'win','resigned',{rules:'chess960'})]}:{games:[G(1,g1,'agreed','agreed')]};r.fulfill({status:st,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(b)})});
 await p.evaluate(()=>{const X=cxTr();X.gn=0;X.pn=0;PV.cxs='rev';PV.cxv=null;PV.rr()});await p.fill('#pv .pvcard input','TestJoueur');await p.click('#pv .pvcard .cxgo');await until(p,()=>PV.d.cxc&&PV.d.cxc.at);
 const ci=await p.evaluate(()=>({g:PV.d.cxc.g.map(g=>[g.id,g.res,g.mv.length].join()).join(' '),gr:cxTr().gr,q:PV.d.cxc.g[0].mv[8].p}));
 assert(ci.g==='4,loss,12 3,win,17 1,draw,17'&&ci.q===5&&ci.gr===1214,'parties Chess.com lues, niveau de départ repris '+JSON.stringify(ci));assert(cc.length===3&&!cc.some(u=>u.endsWith('/05')),'peu de requêtes');await wait(300);
 await p.click('#pv .pvcard .cxgo');assert(await until(p,()=>PV.d.cxc.g.every(g=>g.an&&g.an.sf)&&/لعبات محللين/.test(document.querySelector('#pv').textContent),null,60000),'parties analysées à la suite, bilan affiché');await wait(3000);await shot(p,'9-chesscom');
 st=403;await p.evaluate(()=>{PV.d.cxc.at=1;PV.rr();[...document.querySelectorAll('#pv .pvb')].find(b=>/جيب الجداد/.test(b.textContent)).click()});assert(await until(p,()=>/حبس الطلبات/.test(document.querySelector('#pv').textContent))&&await p.evaluate(()=>PV.d.cxc.g.length===3),'refus de Chess.com expliqué, rien perdu');
 await p.evaluate(()=>pvLockNow());assert(await p.evaluate(()=>!CXE.w),'moteur arrêté au verrouillage');assert(!p.errs.length,'aucune erreur '+p.errs.join('|'));
 // fichiers absents (hors ligne la première fois) : moteur local et message clair
 const q=await room(br,true);await q.evaluate(()=>{PV.cxs='play';PV.rr();uci('e2e4')});assert(await until(q,()=>PV.d.chess.mv.length===2),'sans Stockfish, le moteur local joue');
 await q.evaluate(()=>{PV.cxs='train';PV.cxm={m:'free'};PV.rr()});assert(await until(q,()=>/خاصك الإنترنت/.test(document.querySelector('#pv').textContent)),'sans banque : message clair');
 assert(!q.errs.length,'aucune erreur hors ligne '+q.errs.join('|'));await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
