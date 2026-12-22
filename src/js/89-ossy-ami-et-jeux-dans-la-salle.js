/* ===== v246 : Ossy ami et jeux dans la salle privée ===== */
/* Dans la salle privée, Ossy n'est plus l'assistant du travail : c'est un ami (صاحبك) qui parle en darija,
   se souvient de ce que tu lui racontes (mémoire chiffrée dans la salle, jamais dans les données de travail)
   et te salue une fois par jour. Nouvel onglet « 🎮 Jeux » : tu ajoutes tes jeux, Ossy donne astuces, aides
   et réponses en darija ; pour League of Legends (PC) et Wild Rift : tous les champions (liste officielle
   Riot Data Dragon) et, pour chacun, build / runes / sorts / ordre des compétences / counters.
   Les infos viennent d'une recherche web (Gemini + Google Search, sinon Groq compound) quand c'est possible,
   et sont gardées en cache dans la salle (1 appel par champion ou sujet, bouton 🔄 pour mettre à jour). */
const PVO_GM='gemini-2.5-flash',PVO_DD='https://ddragon.leagueoflegends.com';
const pvoMe=()=>{let n='';try{n=String((PROF&&PROF.name)||'').trim().split(/\s+/)[0]}catch(_){}return !n||/^othmane?$/i.test(n)?'Othman':n};
const pvoClean=t=>{t=String(t||'').replace(/<think>[\s\S]*?<\/think>/g,'').trim();try{if(typeof iagClean==='function')t=iagClean(t)}catch(_){}return t};
/* appel IA : recherche web d'abord si demandée (infos à jour), sinon modèle normal */
async function pvoAI(sys,user,o){o=o||{};const c=iaCfg();
 if(!iaProv())throw {status:0,msg:'زيد مفتاح IA فـ Paramètres → Assistant IA باش Ossy يقدر يجاوب.'};
 if(o.search&&iaKey(c,'gem')){const k=iaKey(c,'gem');try{
  const b={systemInstruction:{parts:[{text:sys}]},contents:[{role:'user',parts:[{text:user}]}],tools:[{google_search:{}}],generationConfig:{temperature:.2,maxOutputTokens:8192}};
  const r=await iaUp('gem','/models/'+PVO_GM+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify(b)},k);
  if(r.ok){const j=await r.json(),cd=(j.candidates||[])[0]||{},g=cd.groundingMetadata||{};const t=pvoClean((cd.content&&cd.content.parts||[]).map(x=>x.text||'').join(''));
   if(t)return {t,web:!!((g.webSearchQueries||[]).length||(g.groundingChunks||[]).length),src:(g.groundingChunks||[]).map(x=>x.web&&x.web.title).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).slice(0,4)}}}catch(e){if(e&&e.status==='oss')throw e}}
 if(o.search&&iaKey(c,'groq')){const k=iaKey(c,'groq');try{
  const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},body:JSON.stringify({model:'groq/compound-mini',temperature:.2,messages:[{role:'system',content:sys},{role:'user',content:user}]})},k);
  if(r.ok){const j=await r.json(),m=((j.choices||[])[0]||{}).message||{},t=pvoClean(m.content);if(t)return {t,web:/compound/.test(j.model||'')&&!!(m.executed_tools||[]).length,src:[]}}}catch(e){if(e&&e.status==='oss')throw e}}
 const p=iaProv();let m=c[p+'m'];if(!m){m=iaPick(p,await iaModels(p,iaKey(c,p)));c[p+'m']=m;iaSv(c)}
 const t=pvoClean(await iaCall(p,iaKey(c,p),m,sys,user,null,false));if(!t)throw {status:0,msg:'réponse vide'};return {t,web:false,src:[]}}
const pvoErr=e=>(e&&e.msg&&!e.status)?e.msg:(typeof iaErr==='function'?iaErr(e):'Erreur');
/* texte simple (titres, **gras**, listes) -> éléments, sans HTML de l'IA */
/* v248 : arabe + noms latins sur la même ligne : la ligne prend le sens arabe (rtl) et chaque morceau latin
   (avec son icône) est isolé dans <bdi> ; sinon les phrases se mélangent (« Doran's Shield (كيعطي… ») */
const PVO_AR=/[\u0600-\u06FF]/,PVO_LAT=/[A-Za-zÀ-ÿŒœ0-9](?:[A-Za-zÀ-ÿŒœ0-9]|[ '’\-\/.,:%+&]+(?=[A-Za-zÀ-ÿŒœ0-9]))*/g;
function pvoBidi(d,t,put){put=put||((n,x)=>n.appendChild(document.createTextNode(x)));if(!PVO_AR.test(t)){put(d,t);return}let i=0;t.replace(PVO_LAT,(m,o)=>{if(o>i)d.appendChild(document.createTextNode(t.slice(i,o)));const b=document.createElement('bdi');b.dir='ltr';put(b,m);d.appendChild(b);i=o+m.length;return m});if(i<t.length)d.appendChild(document.createTextNode(t.slice(i)))}
function pvoDir(d,t){d.dir=PVO_AR.test(t)?'rtl':'ltr'}
function pvoMd(t,im){const w=el('div','pvomd');const IK=im?Object.keys(im).filter(k=>k.length>2).sort((a,b)=>b.length-a.length):[],IR=IK.length?new RegExp('('+IK.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi'):null;
 const txt=(d,p)=>{if(!IR){d.appendChild(document.createTextNode(p));return}let i=0;p.replace(IR,(m,_,o)=>{if(o>i)d.appendChild(document.createTextNode(p.slice(i,o)));const k=IK.find(x=>x.toLowerCase()===m.toLowerCase()),g=el('img','pvoic');g.alt='';g.src=im[k];g.onerror=()=>g.remove();d.append(g,document.createTextNode(m));i=o+m.length;return m});if(i<p.length)d.appendChild(document.createTextNode(p.slice(i)))};
 String(t||'').split('\n').forEach(l=>{const s=l.trim();if(!s){w.appendChild(el('div','pvosp'));return}
 let cls='pvol',x=s;if(/^#{1,4}\s/.test(s)){cls='pvoh';x=s.replace(/^#+\s*/,'')}else if(/^\*\*[^*]+\*\*:?$/.test(s)){cls='pvoh';x=s.replace(/\*\*/g,'')}else if(/^([-*•]|\d+[.)])\s+/.test(s)){cls='pvol pvob';x=s.replace(/^[-*•]\s+/,'• ')}
 const d=el('div',cls);pvoDir(d,x);x.split(/(\*\*[^*]+\*\*)/).forEach(p=>{if(/^\*\*[^*]+\*\*$/.test(p)){const b=el('b');pvoBidi(b,p.slice(2,-2),txt);d.appendChild(b)}else if(p)pvoBidi(d,p.replace(/\*/g,''),txt)});w.appendChild(d)});return w}
/* ---------- Ossy ami ---------- */
const pvoOz=()=>{const D=PV.d;D.oz=D.oz||{};D.oz.h=D.oz.h||[];D.oz.mem=D.oz.mem||[];return D.oz};
function pvoSys(){const O=pvoOz(),me=pvoMe(),D=PV.d,h=new Date().getHours();
 const jr=(D.jr||[]).find(x=>x.d===today()),gm=((D.gm||{}).L||[]).filter(g=>pvgSt(g)!=='done').map(g=>g.n),gd=((D.gm||{}).L||[]).filter(g=>pvgSt(g)==='done').map(g=>g.n);
 return 'نتا Ossy، الصاحب المقرب ديال '+me+' (ماشي مساعد ديال الخدمة، هنا غير بيناتكم). كتهضر بالدارجة المغربية بحروف عربية، بحال صاحب حقيقي: قريب، ضحوك، صريح، كتشجعو وكتسول عليه، وكتفكرو بحوايج قالهم ليك من قبل. '+
 'جاوب قصير (1 حتى 4 جمل) إلا إلا طلب التفاصيل، و emoji قليل. ماتعاودش تقدم راسك وماتقولش «كمساعد». إلا كان مقلق ولا حزين: سمع ليه وسول قبل ما تنصح. ماتعطيش نصائح طبية ولا مالية خطيرة، وإلا كان شي حاجة كبيرة نصحو يهضر مع شي حد قريب ولا مختص. '+
 'كتعرف الألعاب مزيان (gamer بحالو)'+(gm.length?' — كيلعب دابا: '+gm.join('، '):'')+(gd.length?' — ألعاب ختمها: '+gd.join('، '):'')+'. ماتخترعش معلومات: إلا ماكنتيش متأكد قولها. '+
 'دابا: '+today()+' مع '+h+'h.'+(jr?' المزاج ديالو اليوم فالجورنال: '+jr.m+'.':'')+
 (O.mem.length?'\nشنو كتعرف عليه (استعملها بلا ما تعاودها كلها):\n'+O.mem.slice(0,30).map(x=>'- '+x.t).join('\n'):'')+
 '\nإلا عرفتي شي حاجة جديدة ومهمة عليه (ذوق، حدث، هدف، شخص مهم) زيد فآخر الجواب سطر بوحدو: [[عقل: الحاجة]]. غير إلا كانت جديدة.'}
function pvoMemAdd(t){t=String(t||'').trim().slice(0,200);if(!t)return false;const O=pvoOz();if(O.mem.some(x=>nrm(x.t)===nrm(t)))return false;O.mem.unshift({t,d:today()});O.mem=O.mem.slice(0,60);return true}
async function pvoSend(q){const O=pvoOz();O.h.push({r:'u',t:q,d:Date.now()});pvSv();
 let a;try{a=await pvoTalk(pvoSys()+PVO_LANG,O.h.filter(x=>!x.err).slice(-16))}catch(e){a='⚠️ '+pvoErr(e);O.h.push({r:'a',t:a,d:Date.now(),err:1});pvSv();return}
 const M=[];a=a.replace(/\[\[\s*عقل\s*:\s*([^\]]+)\]\]/g,(_,x)=>{M.push(x);return ''}).trim();let learned=0;M.forEach(x=>{if(pvoMemAdd(x))learned++});
 O.h.push({r:'a',t:a||'👍',d:Date.now(),m:learned||undefined});O.h=O.h.slice(-80);pvSv()}
function pvoChat(){const o=document.getElementById('pv');if(!o||!PV.d||o.querySelector('.pvoc'))return;const O=pvoOz();
 const w=el('div','pvs pvoc'),p=el('div','pvsp');w.appendChild(p);
 const hd=el('div','pvoch'),av=el('span','pvoav');av.innerHTML=ossySvg('happy','pvo'+Date.now()%1e4,false);const tt=el('div');tt.append(el('b',null,'Ossy'),el('div','pvmeta','صاحبك · كيعقل على الهضرة'));
 const mb=el('button','pvi','🧠'),cl=el('button','pvi','✕');mb.title='شنو كيعرف عليك';cl.onclick=()=>w.remove();hd.append(av,tt,mb,cl);p.appendChild(hd);
 const list=el('div','pvol2'),f=el('div','pvoin'),ta=el('textarea'),go=el('button','pvb','➤');ta.rows=1;ta.dir='auto';ta.placeholder='كتب لـ Ossy…';f.append(ta,go);p.append(list,f);
 let busy=0;
 const draw=()=>{list.innerHTML='';if(!O.h.length){const h=new Date().getHours(),g=h<12?'صباح الخير':h<18?'السلام':'مساء الخير';
   list.appendChild(el('div','pvom a',g+' أ '+pvoMe()+' 👋 أنا Ossy، صاحبك هنا فالغرفة. هضر معايا على أي حاجة: النهار ديالك، شي حاجة مقلقاك، ولا الألعاب 🎮'));
   const sg=el('div','pvch');['كيف دايز النهار؟ 😅','عطيني فكرة نديرها الليلة','شنو نلعب اليوم؟ 🎮','عاوني نخطط للسيمانة'].forEach(x=>{const b=el('button',null,x);b.type='button';b.onclick=()=>{ta.value=x;send()};sg.appendChild(b)});list.appendChild(sg)}
  O.h.forEach(x=>{const d=el('div','pvom '+x.r+(x.err?' er':''));x.t.split('\n').forEach((l,k)=>{if(k)d.appendChild(document.createTextNode('\n'));pvoBidi(d,l)});d.dir=PVO_AR.test(x.t)?'rtl':'auto';if(x.m)d.appendChild(el('div','pvmeta','🧠 Ossy عقل على شي حاجة جديدة'));list.appendChild(d)});
  if(busy)list.appendChild(el('div','pvom a pvow','Ossy كيكتب…'));list.scrollTop=list.scrollHeight};
 const send=async()=>{const q=ta.value.trim();if(!q||busy)return;if(!navigator.onLine){info('ماكاينش الإنترنت دابا.');return}ta.value='';busy=1;go.disabled=true;O.h.push({r:'u',t:q,d:Date.now(),tmp:1});draw();O.h.pop();
  try{await pvoSend(q)}finally{busy=0;go.disabled=false;if(w.isConnected)draw()}};
 go.onclick=send;ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}};
 mb.onclick=()=>pvPanel('🧠 شنو كيعرف عليك Ossy',(pp)=>{const ls=el('div');pp.appendChild(ls);const dr=()=>{ls.innerHTML='';if(!O.mem.length)ls.appendChild(el('div','pvmeta','والو دابا. هضر معاه وغادي يعقل بوحدو، ولا زيد هنا.'));
   O.mem.forEach(x=>{const r=el('div','pvcard pvtx'),t=el('span',null,x.t);t.dir='auto';const del=el('button','pvi','✕');del.onclick=()=>{O.mem=O.mem.filter(q=>q!==x);pvSv();dr()};r.append(t,del);ls.appendChild(r)})};dr();
  const i=el('input');i.dir='auto';i.placeholder='مثلا: كنبغي الأتاي بلا سكر';const ad=el('button','pvb','＋ عقل على هادي');ad.onclick=()=>{if(pvoMemAdd(i.value)){i.value='';pvSv();dr()}};pp.append(i,ad);
  const cl2=el('button','pvb r','🗑 مسح الهضرة كاملة');cl2.onclick=()=>pvAsk('نمسحو الهضرة كاملة مع Ossy ؟ (اللي عقل عليه كيبقى)',()=>{O.h=[];pvSv();draw()});pp.appendChild(cl2)});
 o.appendChild(w);draw();setTimeout(()=>ta.focus(),120)}
/* v247 : Ossy comprend mieux : darija en lettres latines (3=ع, 7=ح, 9=ق), abréviations de chat (cv = ça va…),
   français mélangé ; une correction est acceptée tout de suite et retenue. Vraie conversation à tours (pas un résumé collé),
   Gemini d'abord (meilleur en darija), sinon Groq gpt-oss-120b, puis les autres modèles (iaUp). */
const PVO_LANG='\n\nكيفاش تفهم الكتابة ديالو: كيكتب بزاف بالدارجة بحروف لاتينية (Arabizi: 3=ع، 7=ح، 9=ق، 5/kh=خ، gh=غ، ch=ش) وكيخلط مع الفرنسية واختصارات الشات. أمثلة: cv/cava/sava = ça va (لاباس)، slm/salam = السلام، bsh/bach = باش، wach = واش، mzn/mzyan = مزيان، hmd/lhamdolah = الحمد لله، bzf = بزاف، ghi = غير، dyal = ديال، nta = نتا، ana = أنا، bghit = بغيت، chno/achno = شنو، fin = فين، kifach = كيفاش، 3lach = علاش، wakha/wkha = واخا، safi = صافي، tbarklah = تبارك الله، mrc/merci = شكرا، stp = عافاك، dsl = سمح ليا، tkt = ماتقلقش، jsp = ماعرفتش، pk = علاش، mdr/lol/hhh = كيضحك، bjr/bsr = صباح/مساء الخير، wsh/wesh = واش / السلام، ntla9aw = نتلاقاو، bslama = بسلامة. '+
 'فكر فالمعنى ديال الجملة كاملة وفالسياق ماشي فكلمة بوحدها: «cv» فالتحية ولا بوحدها = ça va، ماشي curriculum vitae. إلا ما فهمتيش مزيان سول سؤال قصير عوض ما تخمن. '+
 'إلا صححك (مثلا «لا، بغيت نقول…»)، قبل التصحيح ديريكت، سمح بكلمة وحدة وجاوب على المعنى الصحيح، وماتعاودش الجواب القديم ولا التفسير الغالط أبدا، وزيد [[عقل: «الكلمة» عندو = المعنى]]. ماتعاودش نفس الجملة اللي قلتي من قبل.';
async function pvoTalk(sys,H){const c=iaCfg(),last=H[H.length-1];
 const gk=iaKey(c,'gem');if(gk){try{const C=[];H.forEach(x=>{const role=x.r==='u'?'user':'model';if(C.length&&C[C.length-1].role===role)C[C.length-1].parts[0].text+='\n'+x.t;else C.push({role,parts:[{text:x.t}]})});if(C[0]&&C[0].role!=='user')C.shift();
  const r=await iaUp('gem','/models/'+PVO_GM+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':gk},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:C,generationConfig:{temperature:.8,maxOutputTokens:4096}})},gk);
  if(r.ok){const j=await r.json(),cd=(j.candidates||[])[0]||{},t=pvoClean((cd.content&&cd.content.parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join(''));if(t)return t}}catch(e){if(e&&e.status==='oss'&&!iaKey(c,'groq'))throw e}}
 const k=iaKey(c,'groq');if(k){const M=[{role:'system',content:sys}].concat(H.map(x=>({role:x.r==='u'?'user':'assistant',content:x.t})));
  const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},body:JSON.stringify({model:c.groqam||'openai/gpt-oss-120b',temperature:.8,max_tokens:1500,messages:M})},k);
  if(!r.ok){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}throw {status:r.status,msg:m.slice(0,120)}}const j=await r.json(),t=pvoClean(((j.choices||[])[0]||{}).message?.content);if(t)return t}
 if(!iaProv())throw {status:0,msg:'زيد مفتاح IA فـ Paramètres → Assistant IA باش Ossy يقدر يجاوب.'};
 return (await pvoAI(sys,last.t,{})).t}
/* bouton Ossy flottant + bonjour une fois par jour */
const PVO_HI=[['صباح الخير أ {n} ☀️ كيف فقتي اليوم؟','نهار زوين أ {n}! شنو البرنامج اليوم؟ 💪'],['السلام أ {n} 👋 كيف داير مع النهار؟','أهلا صاحبي! شي جديد اليوم؟ 😄'],['مساء الخير أ {n} 🌙 كيف دوزتي النهار؟','تعشيتي؟ 😄 حكي ليا شنو وقع اليوم']];
function pvoFab(o){if(!o||o.querySelector('.pvoz'))return;const b=el('button','pvoz');b.setAttribute('aria-label','Ossy');b.innerHTML=ossySvg('happy','pvz'+Date.now()%1e4,false);b.onclick=()=>{const t=o.querySelector('.pvotip');if(t)t.remove();pvoChat()};
 /* v248 : Ossy est dans la barre du haut (à côté de 🔒) : toujours visible, ne cache plus jamais le texte */
 const top=o.querySelector('.pvt'),lk=top&&top.lastElementChild,an=el('div','pvoa');b.classList.add('top');if(top){const w=el('div','pvtr');top.insertBefore(w,lk);w.append(b,lk)}else o.appendChild(b);if(top)top.appendChild(an);else o.appendChild(an);
 const O=pvoOz();if(O.hi===today())return;O.hi=today();pvSv();const h=new Date().getHours(),L=PVO_HI[h<12?0:h<18?1:2],tx=L[Math.floor(Math.random()*L.length)].replace('{n}',pvoMe());
 const t=el('div','pvotip',tx);t.dir='auto';t.onclick=()=>{t.remove();pvoChat()};an.appendChild(t);setTimeout(()=>{if(t.isConnected)t.classList.add('out');setTimeout(()=>t.remove(),400)},7000)}
pvMain=(function(old){return function(o){old.apply(this,arguments);try{pvoFab(o)}catch(_){}}})(pvMain);
/* ---------- Jeux ---------- */
const pvgD=()=>{const D=PV.d;D.gm=D.gm||{};const G=D.gm;G.L=G.L||[];G.c=G.c||{};G.fav=G.fav||{};G.qa=G.qa||{};return G};
const pvgKind=n=>/wild\s*rift|\bwr\b/i.test(n)?'wr':/league\s*of\s*legends|^\s*lol\b/i.test(n)?'lol':'';
const pvgKey=n=>nrm(n).replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim();
const PVG_SUG=['Ghost of Tsushima','League of Legends (PC)','Wild Rift'];
/* v249 : statut d'un jeu : 'cur' en cours, 'done' terminé (date + note ⭐), 'inf' sans fin (LoL, Wild Rift, jeux en ligne) */
const pvgSt=g=>g.st||(g.kind?'inf':'cur');
const PVG_ST=[['cur','🎮 كنلعب دابا'],['done','✅ ختمتها'],['inf','♾ ديما (ماكتختمش)']];
const pvgStars=n=>n?'⭐'.repeat(n):'';
function pvgFinish(g,re){let r=g.rate||0;pvSheet('✅ ختمتي '+g.n+' ؟',p=>{const d=pvIn(p,'نهار ختمتيها',g.fin||today(),'','date');p.appendChild(el('label','pvl','شحال عطيتيها ؟'));const box=el('div','pvch pvgst');p.appendChild(box);
  const dr=()=>{box.innerHTML='';for(let k=1;k<=5;k++){const b=el('button',k<=r?'on':'','⭐');b.type='button';b.onclick=()=>{r=r===k?0:k;dr()};box.appendChild(b)}};dr();
  const n=pvIn(p,'كلمة على اللعبة (اختياري)',g.note||'','مثلا: القصة واعرة، النهاية…');n.dir='auto';return ()=>({fin:d.value||today(),rate:r,note:n.value.trim()})},
 v=>{Object.assign(g,v,{st:'done'});pvSv();try{confetti()}catch(_){}toast('🏆 مبروك! '+g.n+' تختمات');re()})}
function pvgAdd(n){n=String(n||'').trim();if(!n)return null;const G=pvgD(),k=pvgKey(n);let g=G.L.find(x=>x.k===k);if(!g){g={k,n,kind:pvgKind(n),d:today()};G.L.unshift(g);pvSv()}return g}
/* v250 : précision : réponses basées sur la recherche web du jour, aucun nom inventé, doute marqué (؟) */
const PVG_EXACT='قواعد الدقة (مهمة بزاف): اعتمد غير على نتائج البحث ديال دابا والمصادر الرسمية ولا المعروفة (wiki، patch notes، مواقع ديال builds). ماتذكر حتى item ولا rune ولا skill ولا boss ولا بلاصة إلا كنتي متأكد بلي كاين فهاد اللعبة بالضبط (Wild Rift ماشي بحال PC). ماتخترعش أرقام. إلا كانت شي معلومة ماشي مؤكدة حط حداها (؟). ديما قول شمن patch ولا version. ';
const pvgSys=()=>PVG_EXACT+'نتا Ossy، صاحب '+pvoMe()+' وgamer محترف. جاوب بالدارجة المغربية بحروف عربية، وخلي الأسماء ديال اللعبة (items، runes، skills، بلايص، boss، quests) بالإنجليزية بحال فاللعبة. نظم الجواب بعناوين قصيرة (##) ونقط (-). كون عملي ومباشر. ماتخترعش: إلا ماكنتيش متأكد من شي معلومة قول «ماشي متأكد». ماتحطش روابط.';
const PVG_T={
 gen:[['🚀','بداية','أهم النصائح للبداية: شنو خاصني نعرف فالساعات الأولى، الأخطاء اللي كيديرو المبتدئين، والإعدادات المزيانة.'],['⚔️','القتال','كيفاش نتحسن فالقتال: الميكانيك الأساسية، combos، كيفاش نتعامل مع الأعداء الصعاب و les boss.'],['⬆️','التطوير','شنو نطور ونجمع بالأولوية (skills، عتاد، upgrades) وفين نلقاه.'],['🗺️','أسرار','الأسرار و collectibles و side quests اللي ماخاصنيش نفوتهم، وفين كاينين تقريبا.'],['🏆','Trophées','نصائح على les trophées / achievements الصعاب واللي كيتفاتو (missable).']],
 lol:[['📈','Meta','شنو هي الـ meta دابا (patch الحالي): أقوى champions فكل role، وشنو تبدل فآخر patch.'],['🌲','Jungle','نصائح jungle: clear، ganks، objectives (dragon، herald، baron، grubs)، tracking ديال jungler العدو.'],['🧠','Macro','نصائح macro باش نطلع فالرانك: wave management، rotations، vision، شنو ندير مور ما نربح lane.']],
 wr:[['📈','Meta','شنو هي الـ meta دابا فـ Wild Rift (patch الحالي): أقوى champions فكل role، وشنو تبدل.'],['🌲','Jungle','نصائح jungle فـ Wild Rift: clear، ganks، dragons، baron، herald.'],['🧠','Rank','نصائح باش نطلع فالرانك فـ Wild Rift: macro، vision، wave، teamfights، والأخطاء الكبار.']]};
const pvgGame=k=>pvgD().L.find(x=>x.k===k);
const pvgLbl=g=>g.kind==='lol'?'League of Legends (PC)':g.kind==='wr'?'League of Legends: Wild Rift (mobile)':g.n;
function pvgCachePut(key,v){const G=pvgD();G.c[key]=Object.assign({d:today()},v);const K=Object.keys(G.c);if(K.length>50)K.sort((a,b)=>(G.c[a].d||'')<(G.c[b].d||'')?-1:1).slice(0,K.length-50).forEach(k=>delete G.c[k]);pvSv()}
/* v247 : images. L'IA termine par [[icons: A | B]] (noms exacts des pages) et, hors LoL, [[wiki: xxx.fandom.com]].
   Les images viennent des wikis (pageimages = image principale de la page) : LoL PC = wiki LoL, Wild Rift = pages « WR: » du même wiki,
   autres jeux = wiki Fandom du jeu. Rien trouvé -> pas d'image (jamais une image au hasard). */
const pvgTagAsk=k=>k?'\nفآخر الجواب زيد سطر بوحدو بهاد الشكل: [[icons: Name 1 | Name 2 | …]] فيه الأسماء الإنجليزية الدقيقة (بحال فاللعبة) ديال كل rune و item و summoner spell اللي ذكرتي.':
 '\nفآخر الجواب زيد جوج سطور بوحدهم: [[wiki: الدومين ديال Fandom wiki ديال هاد اللعبة، مثلا ghostoftsushima.fandom.com]] و [[icons: Name 1 | Name 2 | …]] فيه حتى 6 ديال الأسماء الإنجليزية الدقيقة ديال pages فـ wiki (boss، شخصيات، بلايص، عتاد، skills) اللي ذكرتي.';
async function pvgWikiImg(base,titles,sz,icon){const out={},ex=new Set();Object.defineProperty(out,'_ex',{value:ex});Object.defineProperty(out,'_ok',{value:false,writable:true});titles=[...new Set(titles.map(t=>t.trim()).filter(t=>t&&t.length<70))].slice(0,45);if(!titles.length)return out;
 try{const r=await fetch(base+'api.php?action=query&prop=pageimages&piprop=thumbnail|name&pithumbsize='+sz+'&redirects=1&format=json&formatversion=2&origin=*&titles='+encodeURIComponent(titles.join('|')));const q=(await r.json()).query||{};
  const back={};(q.normalized||[]).concat(q.redirects||[]).forEach(x=>{back[x.to]=back[x.from]||x.from});
  out._ok=!!(q.pages||[]).length;(q.pages||[]).forEach(p=>{const u=p.thumbnail&&p.thumbnail.source,from=back[p.title]||p.title;const k0=t=>pvgCk(String(t).replace(/^WR:/,'').replace(/ Enchant(ment)?$/i,''));if(!p.missing&&!p.invalid&&k0(p.title)===k0(from))ex.add(from);if(!u)return;
   /* v248 : icônes LoL/WR : seulement une vraie icône d'objet/rune et la bonne page (« Stasis » redirigeait vers « Invulnerability ») */
   if(icon){if(!/_(WR_)?(item|rune)\.(png|jpe?g|webp)$/i.test(p.pageimage||''))return;const k=t=>pvgCk(String(t).replace(/^WR:/,'').replace(/ Enchant(ment)?$/i,''));if(k(p.title)!==k(from))return}
   out[from]=u})}catch(_){}return out}
async function pvgPics(x,ctx){if(!ctx)return x;const t=String(x.t||'');let icons=[],wk='';
 const t2=t.replace(/\[\[\s*icons?\s*:\s*([^\]]*)\]\]/gi,(_,a)=>{icons=icons.concat(a.split('|'));return ''}).replace(/\[\[\s*wiki\s*:\s*([^\]]*)\]\]/gi,(_,a)=>{wk=a.trim();return ''}).trim();
 const y=Object.assign({},x,{t:t2});icons=icons.map(s=>s.trim().replace(/^["'“”]|["'“”]$/g,'')).filter(Boolean);if(!icons.length||!navigator.onLine)return y;
 if(ctx.kind){const pre=ctx.kind==='wr'?'WR:':'';let m=await pvgWikiImg(PVG_WIKI,icons.map(n=>pre+n),64,1);const im={},seen=new Set(),wok=m._ok;icons.forEach(n=>{if(m[pre+n])im[n]=m[pre+n];if(m._ex.has(pre+n))seen.add(n)});
  if(pre){const miss=icons.filter(n=>!im[n]&&!/enchant/i.test(n));if(miss.length){m=await pvgWikiImg(PVG_WIKI,miss.map(n=>pre+n+' Enchant'),64,1);miss.forEach(n=>{if(m[pre+n+' Enchant'])im[n]=m[pre+n+' Enchant'];if(m._ex.has(pre+n+' Enchant'))seen.add(n)})}}
  else{const miss=icons.filter(n=>!im[n]);if(miss.length){m=await pvgWikiImg(PVG_WIKI,miss,64,1);miss.forEach(n=>{if(m[n])im[n]=m[n];if(m._ex.has(n))seen.add(n)})}}
  const D=await pvgDdIcons();{const miss=icons.filter(n=>!im[n]);miss.forEach(n=>{const u=D[pvgCk(n)];if(u)im[n]=u})}
  /* v250 : contrôle des noms. LoL PC : chaque objet / rune / sort doit exister dans les données officielles Riot (patch actuel)
     ou sur le wiki ; Wild Rift : doit avoir sa page « WR: » (sinon c'est souvent un objet du PC). Seulement si la source a répondu. */
  const hasD=Object.keys(D).length>50;const bad=icons.filter(n=>!/adaptive|attack speed|ability haste|scaling|health|armor|magic res|tenacity|move(ment)? speed|shard/i.test(n)).filter(n=>pre?(wok&&!seen.has(n)):(hasD&&!D[pvgCk(n)]&&!(wok&&seen.has(n))));if(bad.length)y.bad=bad;
  if(Object.keys(im).length)y.im=im;return y}
 const doms=[];const d0=(wk.match(/[a-z0-9-]+\.fandom\.com/i)||[])[0];if(d0)doms.push(d0.toLowerCase());const sl=nrm(ctx.n).replace(/\(.*?\)/g,'').replace(/[^a-z0-9]/g,'');if(sl)doms.push(sl+'.fandom.com');
 for(const d of [...new Set(doms)]){const m=await pvgWikiImg('https://'+d+'/',icons.slice(0,8),320);const gal=icons.filter(n=>m[n]).map(n=>[n,m[n]]);if(gal.length){y.gal=gal;y.wk=d;break}}
 return y}
/* secours sans wiki : icônes officielles Riot (Data Dragon) des objets, runes et sorts, par nom */
async function pvgDdIcons(){if(PV.ddi)return PV.ddi;const L=await pvgLol();if(!L||!L.v)return {};const v=L.v,B=PVO_DD+'/cdn/'+v,M={};
 const J=async u=>{try{return await (await fetch(u)).json()}catch(_){return null}};const [it,ru,sp]=await Promise.all([J(B+'/data/en_US/item.json'),J(B+'/data/en_US/runesReforged.json'),J(B+'/data/en_US/summoner.json')]);
 if(it&&it.data)Object.entries(it.data).forEach(([id,x])=>{if(x.name)M[pvgCk(x.name)]=M[pvgCk(x.name)]||B+'/img/item/'+id+'.png'});
 (ru||[]).forEach(t=>{M[pvgCk(t.name)]=PVO_DD+'/cdn/img/'+t.icon;(t.slots||[]).forEach(sl=>(sl.runes||[]).forEach(r=>{M[pvgCk(r.name)]=PVO_DD+'/cdn/img/'+r.icon}))});
 if(sp&&sp.data)Object.values(sp.data).forEach(x=>{M[pvgCk(x.name)]=B+'/img/spell/'+x.id+'.png'});
 if(Object.keys(M).length)PV.ddi=M;return M}
function pvgGal(x){const w=el('div','pvggal');(x.gal||[]).forEach(([n,u])=>{const f=el('figure'),i=el('img');i.loading='lazy';i.alt=n;i.src=u;i.onerror=()=>f.remove();f.append(i,el('figcaption',null,n));w.appendChild(f)});
 if(x.wk){const s=el('div','pvmeta pvgwk','🖼 الصور من '+x.wk);w.appendChild(s)}return w}
/* bloc réponse (cache + 🔄) */
function pvgBlock(bd,key,title,ask,re,ctx){key+='|3';/* v247 : réponses avec images ; v250 : noms contrôlés */const G=pvgD(),c=G.c[key],card=el('div','pvcard pvgr');
 const hd=el('div','pvcrh');hd.append(el('b',null,title));const rf=el('button','pvi',c?'🔄':'⏳');rf.title='Mettre à jour';hd.appendChild(rf);card.appendChild(hd);
 const body=el('div');card.appendChild(body);bd.appendChild(card);
 const show=x=>{body.innerHTML='';body.appendChild(pvoMd(x.t,x.im));if(x.bad&&x.bad.length){const w=el('div','pvgbad');w.dir='rtl';w.append('⚠️ هاد الأسماء ماتلقاوش فالمصادر الرسمية ديال '+(ctx&&ctx.kind==='wr'?'Wild Rift':'LoL')+' دابا، ممكن يكونو غالطين: ');x.bad.forEach((n,i)=>{if(i)w.append('، ');const b=document.createElement('bdi');b.dir='ltr';b.textContent=n;w.appendChild(b)});body.appendChild(w)}if(x.gal&&x.gal.length)body.appendChild(pvgGal(x));body.appendChild(el('div','pvmeta pvgsrc',(x.web?'🌐 من الأنترنت':'🤖 من الذاكرة ديال IA (ممكن تكون قديمة)')+' · '+x.d.split('-').reverse().join('/')+(x.src&&x.src.length?' · '+x.src.join(', '):'')))};
 const load=async()=>{if(!navigator.onLine){body.innerHTML='';body.appendChild(el('div','pvmeta','ماكاينش الإنترنت دابا.'));return}rf.disabled=true;rf.textContent='⏳';body.innerHTML='';body.appendChild(el('div','pvmeta pvow','Ossy كيقلب ليك…'));
  try{const W=PV.gl=PV.gl||{};if(!W[key])W[key]=pvoAI(pvgSys(),ask+(ctx?pvgTagAsk(ctx.kind):''),{search:true}).then(x=>pvgPics(x,ctx)).then(x=>{pvgCachePut(key,x);return x}).finally(()=>{delete W[key]});await W[key];if(card.isConnected&&PV.d)show(pvgD().c[key])}catch(e){body.innerHTML='';body.appendChild(el('div','pvmeta pvc_out','⚠️ '+pvoErr(e)))}finally{rf.disabled=false;rf.textContent='🔄'}};
 rf.onclick=load;if(c)show(c);else load();return card}
/* questions libres sur un jeu */
function pvgAsk(bd,qk,ctx,gx){const G=pvgD(),L=G.qa[qk]=G.qa[qk]||[];const card=el('div','pvcard');card.appendChild(el('div','pvl','💬 سول Ossy على هاد اللعبة'));
 const f=el('div','pvoin'),i=el('textarea'),go=el('button','pvb','➤');i.rows=1;i.dir='auto';i.placeholder='مثلا: كيفاش نغلب هاد boss؟';f.append(i,go);card.appendChild(f);const ls=el('div');card.appendChild(ls);bd.appendChild(card);
 const dr=()=>{ls.innerHTML='';L.slice().reverse().forEach(x=>{const r=el('div','pvgqa');const q=el('div','pvgq',x.q);q.dir='auto';const del=el('button','pvi','✕');del.onclick=()=>{L.splice(L.indexOf(x),1);pvSv();dr()};const h=el('div','pvcrh');h.append(q,del);r.append(h,pvoMd(x.a,x.im));if(x.bad&&x.bad.length){const w=el('div','pvgbad','⚠️ ماتلقاوش فالمصادر الرسمية: '+x.bad.join('، '));w.dir='rtl';r.appendChild(w)}if(x.gal&&x.gal.length)r.appendChild(pvgGal(x));ls.appendChild(r)})};dr();
 const send=async()=>{const q=i.value.trim();if(!q)return;if(!navigator.onLine){info('ماكاينش الإنترنت دابا.');return}go.disabled=true;go.textContent='⏳';
  try{const x=await pvgPics(await pvoAI(pvgSys(),'اللعبة: '+ctx+'\nالسؤال: '+q+(gx?pvgTagAsk(gx.kind):''),{search:true}),gx);L.push({q,a:x.t,d:today(),web:x.web,im:x.im,gal:x.gal,wk:x.wk,bad:x.bad});if(L.length>30)L.shift();pvSv();i.value='';dr()}catch(e){info(pvoErr(e))}finally{go.disabled=false;go.textContent='➤'}};
 go.onclick=send;i.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}}
/* v247 : deux listes séparées, mises à jour toutes seules (tous les 3 jours) :
   LoL PC = Riot Data Dragon ; Wild Rift = roster officiel WR du wiki League of Legends (Template:Champion roster/WR),
   sinon copie intégrée (144 champions, décembre 2026). Un champion qui apparaît dans une liste est marqué 🆕 pendant 3 semaines. */
const PVG_WIKI='https://wiki.leagueoflegends.com/en-us/';
const PVG_WR0="Aatrox,Ahri,Akali,Akshan,Alistar,Ambessa,Amumu,Annie,Ashe,Aurelion Sol,Aurora,Bard,Blitzcrank,Brand,Braum,Caitlyn,Camille,Cho'Gath,Corki,Darius,Diana,Dr. Mundo,Draven,Ekko,Evelynn,Ezreal,Fiddlesticks,Fiora,Fizz,Galio,Garen,Gnar,Gragas,Graves,Gwen,Hecarim,Heimerdinger,Hwei,Irelia,Janna,Jarvan IV,Jax,Jayce,Jhin,Jinx,K'Sante,Kai'Sa,Kalista,Karma,Kassadin,Katarina,Kayle,Kayn,Kennen,Kha'Zix,Kindred,Kog'Maw,Lee Sin,Leona,Lillia,Lissandra,Lucian,Lulu,Lux,Malphite,Maokai,Master Yi,Mel,Milio,Miss Fortune,Mordekaiser,Morgana,Nami,Nasus,Nautilus,Nidalee,Nilah,Nocturne,Norra,Nunu & Willump,Olaf,Orianna,Ornn,Pantheon,Poppy,Pyke,Rakan,Rammus,Rek'Sai,Rell,Renekton,Rengar,Riven,Rumble,Ryze,Samira,Senna,Seraphine,Sett,Shen,Shyvana,Singed,Sion,Sivir,Skarner,Smolder,Sona,Soraka,Swain,Sylas,Syndra,Taliyah,Talon,Teemo,Thresh,Tristana,Tryndamere,Twisted Fate,Twitch,Urgot,Varus,Vayne,Veigar,Vel'Koz,Vex,Vi,Viego,Viktor,Vladimir,Volibear,Warwick,Wukong,Xayah,Xin Zhao,Yasuo,Yone,Yunara,Yuumi,Zed,Zeri,Ziggs,Zilean,Zoe,Zyra".split(',');
const pvgCk=n=>nrm(n).replace(/[^a-z0-9]/g,'');
async function pvgLol(){const G=pvgD(),c=G.lol;if(c&&c.ch&&c.ch.length&&c.d>=addD(today(),-3)&&c.ch[0].length>3)return c;if(!navigator.onLine&&c)return c;
 try{const v=(await (await fetch(PVO_DD+'/api/versions.json')).json())[0];const j=await (await fetch(PVO_DD+'/cdn/'+v+'/data/en_US/champion.json')).json();
  const ch=Object.values(j.data||{}).map(x=>[x.id,x.name,(x.tags||[]).join(','),PVO_DD+'/cdn/'+v+'/img/champion/'+x.id+'.png']).sort((a,b)=>a[1].localeCompare(b[1]));if(ch.length){G.lol={v,d:today(),ch};pvSv()}return G.lol}catch(_){return c&&c.ch&&c.ch[0].length>3?c:null}}
async function pvgWrNames(){const G=pvgD(),c=G.wr;if(c&&c.n&&c.n.length&&c.d>=addD(today(),-3))return c.n;if(!navigator.onLine)return (c&&c.n)||PVG_WR0;
 try{const r=await fetch(PVG_WIKI+'api.php?action=parse&page='+encodeURIComponent('Template:Champion roster/WR')+'&prop=links|text&format=json&formatversion=2&origin=*');const j=await r.json(),P=j.parse||{};
  let n=(P.links||[]).map(x=>String(x.title||x['*']||'')).filter(t=>/^WR:[^/#]+$/.test(t)).map(t=>t.slice(3));
  if(n.length<60){const h=typeof P.text==='string'?P.text:((P.text||{})['*']||'');n=[...h.matchAll(/title="WR:([^"/#]+)"/g)].map(m=>m[1].replace(/&#0?39;|&apos;/g,"'").replace(/&amp;/g,'&'))}
  n=[...new Set(n)];if(n.length>=60){G.wr={d:today(),n};pvSv();return n}}catch(_){}
 return (c&&c.n)||PVG_WR0}
function pvgSeen(kind,ch){const G=pvgD(),S=G.seen=G.seen||{},first=!S[kind];const m=S[kind]=S[kind]||{};let ch2=0;ch.forEach(x=>{if(!m[x[0]]){m[x[0]]=first?'0':today();ch2=1}});if(ch2)pvSv();
 const lim=addD(today(),-21);return x=>m[x[0]]&&m[x[0]]!=='0'&&m[x[0]]>=lim}
async function pvgChamps(kind){const L=await pvgLol();if(kind!=='wr')return L&&L.ch?Object.assign({},L,{isNew:pvgSeen('lol',L.ch)}):null;
 const by={};((L&&L.ch)||[]).forEach(x=>{by[pvgCk(x[1])]=x;by[pvgCk(x[0])]=by[pvgCk(x[0])]||x});
 const ch=(await pvgWrNames()).map(n=>{const x=by[pvgCk(n)];return x?[x[0],n,x[2],x[3]]:[n.replace(/[^A-Za-z0-9]/g,''),n,'',PVG_WIKI+'Special:FilePath/'+encodeURIComponent(n.replace(/ /g,'_')+'_OriginalSquare_WR.png')]}).sort((a,b)=>a[1].localeCompare(b[1]));
 return {ch,isNew:pvgSeen('wr',ch)}}
const PVG_TAG={Fighter:'🗡 Fighter',Tank:'🛡 Tank',Mage:'🔮 Mage',Assassin:'🔪 Assassin',Marksman:'🏹 ADC',Support:'💚 Support'};
function pvgChampGrid(bd,g,re){const G=pvgD(),fav=G.fav[g.kind]=G.fav[g.kind]||[];const card=el('div','pvcard');card.appendChild(el('div','pvl','🧙 CHAMPIONS · اختار واحد باش تشوف build ديالو'));
 const s=el('input');s.placeholder='🔎 Ahri، Yasuo، Lee Sin…';s.value=PV.gq||'';card.appendChild(s);const tg=el('div','pvch');card.appendChild(tg);const grid=el('div','pvgch');card.appendChild(grid);bd.appendChild(card);
 let tag=PV.gt||''; const tags=[['','الكل'],['*','⭐'],['n','🆕'],...Object.entries(PVG_TAG)];const drT=()=>{tg.innerHTML='';tags.forEach(([k,l])=>{const b=el('button',k===tag?'on':'',l);b.type='button';b.onclick=()=>{tag=PV.gt=k;drT();drG()};tg.appendChild(b)})};
 let C=null;const drG=()=>{grid.innerHTML='';if(!C){grid.appendChild(el('div','pvmeta pvow','كنجيب لائحة champions…'));return}if(!C.ch){grid.appendChild(el('div','pvmeta','ماقدرتش نجيب اللائحة (الإنترنت؟). كتب سمية champion فالبحث وضغط Entrée.'));return}
  const q=nrm(s.value.trim());const L=C.ch.filter(x=>(!q||nrm(x[1]).includes(q)||nrm(x[0]).includes(q))&&(!tag||(tag==='*'?fav.includes(x[0]):tag==='n'?C.isNew(x):x[2].split(',').includes(tag))));
  if(!L.length)grid.appendChild(el('div','pvmeta',tag==='n'?'حتى champion جديد ف 3 سيمانات اللخرين.':tag==='*'?'مازال ماعندك حتى champion ⭐. حل champion وضغط ⭐.':'حتى champion بهاد السمية.'));
  L.forEach(x=>{const nw=C.isNew(x),b=el('button','pvgc'+(fav.includes(x[0])?' fav':'')+(nw?' nw':''));const im=el('img');im.loading='lazy';im.alt='';im.src=x[3];im.onerror=()=>im.remove();b.append(im,el('span',null,x[1]));if(nw)b.appendChild(el('i','pvgnw','🆕'));b.onclick=()=>{PV.gv={k:g.k,ch:x[0],cn:x[1],img:x[3]};re()};grid.appendChild(b)});
  grid.appendChild(el('div','pvmeta pvgct',L.length+' champions'+(g.kind==='wr'?' فـ Wild Rift':' فـ LoL PC')))};
 s.oninput=()=>{PV.gq=s.value;drG()};s.onkeydown=e=>{if(e.key==='Enter'&&s.value.trim()&&(!C||!C.ch||!grid.querySelector('.pvgc'))){PV.gv={k:g.k,ch:s.value.trim(),cn:s.value.trim()};re()}};
 drT();drG();pvgChamps(g.kind).then(x=>{C=x||{};if(grid.isConnected)drG()})}
function pvgChampPage(bd,g,re){const v=PV.gv,G=pvgD(),fav=G.fav[g.kind]=G.fav[g.kind]||[],wr=g.kind==='wr';
 const top=el('div','pvgtop'),bk=el('button','pvi','‹ '+g.n);bk.onclick=()=>{PV.gv={k:g.k};re()};const st=el('button','pvi'+(fav.includes(v.ch)?' on':''),fav.includes(v.ch)?'⭐':'☆');st.title='Champion ديالي';
 st.onclick=()=>{const i=fav.indexOf(v.ch);if(i>=0)fav.splice(i,1);else fav.unshift(v.ch);pvSv();re()};top.append(bk,st);bd.appendChild(top);
 const hd=el('div','pvcard pvghero');const C=G.lol,src=v.img||(C&&C.v?PVO_DD+'/cdn/'+C.v+'/img/champion/'+v.ch+'.png':'');if(src){const im=el('img');im.alt='';im.src=src;im.onerror=()=>im.remove();hd.appendChild(im)}
 const tx=el('div');tx.append(el('h2',null,v.cn),el('div','pvmeta',wr?'📱 Wild Rift':'🖥 League of Legends PC'));hd.appendChild(tx);bd.appendChild(hd);
 const game=wr?'League of Legends: Wild Rift (la version mobile, items et runes de Wild Rift, PAS ceux du PC)':'League of Legends PC (Summoner\'s Rift)';
 pvgBlock(bd,g.kind+'|'+v.ch+'|build','🛠 Build و runes',
  'قلب على آخر المعلومات ('+(wr?'patch الحالي ديال Wild Rift':'patch الحالي ديال LoL')+') وعطيني guide كامل ديال '+v.cn+' فـ '+game+'. بهاد الترتيب:\n'+
  '## Patch و role: شمن patch والـ role(s) اللي كيتلعب فيهم بزاف.\n## Runes: '+(wr?'keystone + 3 runes الآخرين':'keystone + primary + secondary + shards')+'.\n## Summoner spells.\n## Build: '+(wr?'starting item، 3 core items بالترتيب، boots + enchantment، situational':'starting items، 3 core items بالترتيب، boots، situational (ضد AD/AP/tanks/heal)')+'.\n## Skill order: شنو كتماكسي أول وعلاش.\n## Combos الأساسية.\n## Power spikes.\n## Counters: 3 كيغلبوه و 3 كيغلبهم، بجملة على كل واحد.\n## 5 tips باش تربح بيه.\nإلا كان '+v.cn+' ماكاينش فـ '+(wr?'Wild Rift':'LoL PC')+' قولها من اللول.',re,{kind:g.kind,n:g.n});
 pvgAsk(bd,g.kind+'|'+v.ch,v.cn+' — '+game,{kind:g.kind,n:g.n})}
function pvgPage(bd,g,re){const top=el('div','pvgtop'),bk=el('button','pvi','‹ الألعاب');bk.onclick=()=>{PV.gv=null;re()};
 const del=el('button','pvi','🗑');del.title='Supprimer';del.onclick=()=>pvAsk('نحيدو '+g.n+' من اللائحة ديالك ؟',()=>{const G=pvgD();G.L=G.L.filter(x=>x!==g);Object.keys(G.c).forEach(k=>{if(k.startsWith(g.k+'|'))delete G.c[k]});delete G.qa[g.k];pvSv();PV.gv=null;re()});top.append(bk,del);bd.appendChild(top);
 bd.appendChild(el('h2','pvgh',(g.kind?'🏆 ':'🎮 ')+g.n));
 {const st=pvgSt(g),sc=el('div','pvch pvgst');PVG_ST.forEach(([k,l])=>{const b=el('button',k===st?'on':'',l);b.type='button';b.onclick=()=>{if(k==='done')pvgFinish(g,re);else{g.st=k;delete g.fin;pvSv();re()}};sc.appendChild(b)});bd.appendChild(sc);
  if(st==='done'){const c=el('div','pvcard pvgdone');c.append(el('b',null,'🏆 ختمتيها نهار '+String(g.fin||'').split('-').reverse().join('/')+(g.rate?' · '+pvgStars(g.rate):'')));if(g.note){const q=el('div','pvmeta',g.note);q.dir='auto';c.appendChild(q)}c.style.cursor='pointer';c.onclick=()=>pvgFinish(g,re);bd.appendChild(c)}}
 if(g.kind){pvgChampGrid(bd,g,re)}
 const T=PVG_T[g.kind||'gen'],cur=PV.gv.t||T[0][2],tb=el('div','pvch pvgtb');bd.appendChild(el('label','pvl',g.kind?'💡 نصائح عامة':'💡 اختار شنو بغيتي'));
 T.forEach(([ic,l,ask])=>{const b=el('button',ask===cur&&!g.kind||PV.gv.t===ask?'on':'',ic+' '+l);b.type='button';b.onclick=()=>{PV.gv.t=PV.gv.t===ask&&g.kind?null:ask;re()};tb.appendChild(b)});bd.appendChild(tb);
 const t=T.find(x=>x[2]===cur);if(t&&(!g.kind||PV.gv.t))pvgBlock(bd,g.k+'|'+t[1],t[0]+' '+t[1],'اللعبة: '+pvgLbl(g)+'.\n'+t[2],re,{kind:g.kind,n:g.n});
 pvgAsk(bd,g.k,pvgLbl(g),{kind:g.kind,n:g.n})}
function pvGames(bd,re){const G=pvgD(),v=PV.gv;
 if(v&&v.k){const g=pvgGame(v.k);if(g){if(v.ch&&g.kind)pvgChampPage(bd,g,re);else pvgPage(bd,g,re);return}PV.gv=null}
 const card=el('div','pvcard');card.appendChild(el('div','pvl','🎮 شنو كتلعب دابا؟'));const f=el('div','pvoin'),i=el('input'),ad=el('button','pvb','＋');i.dir='auto';i.placeholder='كتب سمية اللعبة… (ex. Elden Ring)';f.append(i,ad);card.appendChild(f);
 const go=n=>{const g=pvgAdd(n);if(g){PV.gv={k:g.k};PV.gq='';re()}};ad.onclick=()=>go(i.value);i.onkeydown=e=>{if(e.key==='Enter')go(i.value)};
 const sug=PVG_SUG.filter(n=>!G.L.some(x=>x.k===pvgKey(n)));if(sug.length){const sg=el('div','pvch');sug.forEach(n=>{const b=el('button',null,'＋ '+n);b.type='button';b.onclick=()=>go(n);sg.appendChild(b)});card.appendChild(sg)}bd.appendChild(card);
 if(!G.L.length){bd.appendChild(el('div','pvmeta','زيد اللعبة اللي كتلعب و Ossy يعطيك tips، أسرار، وأجوبة بالدارجة. لـ League of Legends و Wild Rift: كل champion مع build ديالو.'));return}
 const grp=[['cur','🎮 كنلعب دابا'],['inf','♾ ألعاب ديما (ماكتختمش)'],['done','✅ الألعاب اللي ختمت']];
 grp.forEach(([sk,lb])=>{let L=G.L.filter(g=>pvgSt(g)===sk);if(!L.length)return;if(sk==='done')L=L.slice().sort((a,b)=>(b.fin||'')<(a.fin||'')?-1:1);
 bd.appendChild(el('label','pvl',lb+' · '+L.length));const gr=el('div','pvgl');
 L.forEach(g=>{const b=el('button','pvcard pvgi');const n=Object.keys(G.c).filter(k=>k.startsWith(g.k+'|')||(g.kind&&k.startsWith(g.kind+'|'))).length+((G.qa[g.k]||[]).length);
  const dn=sk==='done';if(dn)b.classList.add('dn');
  b.append(el('span','pvgie',dn?'🏆':g.kind==='lol'?'🖥':g.kind==='wr'?'📱':sk==='inf'?'♾':'🎮'),el('b',null,g.n),el('span','pvmeta',dn?String(g.fin||'').split('-').reverse().join('/')+(g.rate?' · '+pvgStars(g.rate):''):g.kind?'champions · builds · tips':(n?n+' جواب محفوظ':'tips · أسرار · مساعدة')));b.onclick=()=>{PV.gv={k:g.k};PV.gq='';re()};gr.appendChild(b)});bd.appendChild(gr)})}
