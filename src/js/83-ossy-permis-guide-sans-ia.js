/* ===== v255 : Ossy permis guidé sans IA ===== */
/* Othman : « هادشي ديال يعمر لpermi واش مانقدروش يديرو اوسي بلا ai ? »
   Dans la discussion, « permis hauteur » lance des questions une par une (boutons ou texte), sans aucun appel à l'IA :
   ça marche hors ligne, sans clé et quand le quota est fini. Les questions viennent du formulaire lui-même (TWT, twForm).
   - la carte se remplit au fur et à mesure ; toucher une ligne = la corriger ; rien n'est enregistré avant « سجل » ;
   - le brouillon reste si on quitte l'application (LS oss-pg) ;
   - l'IA ne sert que pour les longs messages (plusieurs lignes) ou une question posée au milieu ;
   - les conditions du permis sont choisies, jamais cochées comme vérifiées : ça se fait sur place. */
const PG_K='oss-pg',PG_LONG=14,PG_EQ=6;
let _pg;
function pgGet(){if(_pg===undefined){try{_pg=JSON.parse(LS.g(PG_K)||'null')}catch(_){_pg=null}if(!_pg||!Array.isArray(_pg.k)||!_pg.a)_pg=null}return _pg}
function pgPut(st){_pg=st||null;if(_pg)LS.s(PG_K,JSON.stringify(_pg));else LS.d(PG_K)}
const pgKeep=()=>!!(pgGet()||(S.ia&&S.ia.pgk));
const pgOnline=()=>ozHasIa()&&navigator.onLine!==false;
/* ---- comprendre le texte (sans IA) ---- */
const PG_AR='\u0600-\u06ff';
const pgDig=s=>String(s||'').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632);
/* « لEuromel », « الـpermis » : on sépare l'arabe du latin avant de lire les mots */
const pgNorm=s=>' '+nrm(pgDig(s)).replace(/ـ/g,'').replace(new RegExp('(['+PG_AR+'])(?=[a-z0-9])|([a-z0-9])(?=['+PG_AR+'])','g'),'$1$2 ').replace(/[^\p{L}\p{N}:]+/gu,' ').trim()+' ';
const pgHas=(T,w)=>{const n=pgNorm(w);return n.trim().length>=3&&T.includes(n)};
const PG_KIND={hau:/hauteur|nacelle|echafaud|echelle|ارتفاع|العلو|سقالة/,feu:/ feu |soudure|soudage|meulage|chalumeau|tronconn|لحام|سودور|النار/,chi:/chimi|كيماوي|كيميائ|شيمي/,net:/nettoy|تنظيف/,con:/consign/};
const pgKinds=T=>Object.keys(PG_KIND).filter(k=>PG_KIND[k].test(T));
const PG_WORD=/ (permis?|permits?|بيرمي|برمي|رخصة|الرخصة|تصريح) /;
const PG_DO=/ (حل|حلي|افتح|فتح|عمر|عمري|نعمر|تعمر|يعمر|دير|ديري|ندير|صاوب|صايب|كريي|بغيت|خاصني|خاصنا|محتاج|جديد|creer|cree|nouveau|nouvelle?|ouvre|ouvrir|fais|faire|remplir|remplis|besoin|new|7el|dir|3mer|3ammer|bghit|khasni) | زيد (?:(?:ليا|لي|لينا|واحد|شي) )*permi/;
const PG_NO=/ (هوما|شحال|المفتوحين|مفتوح|مفتوحين|ouverts?|retards?|liste|وريني|جبد|سد|سدي|clotur\w*|ferme\w*|بدل|modifi\w*|صحح|corrig\w*|supprim\w*|مسح|حيد|combien|quels?|quelles?|علاش|كيفاش|comment|pourquoi|نسيتي|ليه|اخر|dernier|prolong\w*|norme|regles?|القانون) /;
/* any : même un long message (utilisé quand l'IA ne répond pas) */
function pgWant(t,any){const T=pgNorm(t);if(!PG_WORD.test(T)||PG_NO.test(T))return false;const n=T.trim().split(' ').length;
 if(!PG_DO.test(T)&&(/[؟?]/.test(t)||n>(pgKinds(T).length?5:2)))return false;
 return any||!pgOnline()||(n<=PG_LONG&&pgLines(t)<3)}
const pgLines=t=>String(t).split('\n').filter(l=>l.trim()).length;
const pgHM=(h,m)=>h<=23&&m<=59?String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'):'';
function pgTimes(t){const s=pgDig(t).toLowerCase().replace(/\b(\d{2})(\d{2})\b/g,'$1:$2');if(/دابا|daba|\bnow\b|maintenant/.test(s))return [nowT()];
 const pm=/العشية|لعشية|مساء|\bpm\b/.test(s),R=[];s.replace(/(\d{1,2})(?:\s*[:h.]\s*(\d{1,2}))?/g,(_,h,m)=>{h=+h;if(pm&&h<12)h+=12;const v=pgHM(h,+(m||0));if(v)R.push(v);return ''});return R}
const pgNames=t=>[...new Set(String(t).split(new RegExp('[,،;/+&\\n]|\\s(?:et|و|w)\\s|\\sو(?=[A-Za-z])')).map(s=>s.trim()).filter(Boolean))];
function pgPick(L,t){const n=nrm(t).trim();if(!n)return null;const x=L.find(o=>nrm(o)===n);if(x)return x;if(n.length<3)return null;
 const M=L.filter(o=>nrm(o).includes(n)||(nrm(o).length>=4&&n.includes(nrm(o))));return M.length===1?M[0]:null}
/* réponse écrite à une liste : ce qui correspond est coché, le reste va dans « Autre à préciser » */
function pgMulti(O,t){const s=[],r=[];String(t).split(/[,،;\n]/).map(x=>x.trim()).filter(Boolean).forEach(x=>{const o=pgPick(O,x);if(o){s.push(o);return}
 const P=pgNames(x),M=P.map(y=>pgPick(O,y));if(P.length>1&&M.every(Boolean))s.push(...M);else r.push(x)});return {s:[...new Set(s)],r}}
/* ---- les questions, à partir du formulaire ---- */
const PG_G={mat:'بشنو غادي يخدمو؟',tx:'شنو نوع الخدمة؟',ri:'شنو هي المخاطر اللي كاينين؟',rd:'شنو يقدر يوقع؟',mp:'شنو هي وسائل الوقاية؟ كل وحدة غادي تولي شرط كتأكد منو فالميدان.',pi:'شنو كاين من extincteur، وشحال؟',ep:'شنو هي الـEPI اللي خاصهم يلبسو؟',pg:'شنو هي الـpictogrammes اللي على المنتوج؟',ty:'شنو نوع الـconsignation؟',mu:'شنو هي الأدوات اللي غادي يخدمو بها؟',vs:'واش خاص الـvisa ديال service SST؟'};
/* en fin de travaux : se remplit dans la fiche, pas à l'ouverture */
const PG_END=['fn'];
const pgTop=(L,n)=>{const c={};L.filter(Boolean).forEach(x=>{c[x]=(c[x]||0)+1});return Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,n)};
const pgPms=k=>{const R=[];twAll().forEach(x=>(x.pm||[]).forEach(p=>{if(!k||p.k===k)R.push([p,x])}));return R};
function pgSteps(st){const a=st.a,L=['desc',...(mchAll().length?['mch']:[]),'z','svc','eq','dem'];if(a.dem&&(a.fn!==undefined||!twNames()[a.dem]))L.push('fn');L.push('h1','h2');
 st.k.forEach(k=>{const T=TWT[k];T.X.forEach(([x])=>L.push('x:'+k+':'+x));T.G.forEach(g=>{if(!PG_END.includes(g.k))L.push('g:'+k+':'+g.k)})});return L}
const pgCur=st=>st.e||(!st.k.length?'k':pgSteps(st).find(x=>st.a[x]===undefined)||'fin');
function pgDef(st,key){const a=st.a,[t,k,f]=key.split(':'),mk=st.k.length>1&&k?TWT[k].i+' ':'';
 if(t==='g'){const g=TWT[k].G.find(x=>x.k===f),txt=!(g.o&&g.o.length);const last=pgPms(k).map(r=>r[0]).find(p=>txt?(p.go||{})[f]:((p.g||{})[f]||[]).length);
  return {l:mk+g.l,q:PG_G[f]||g.l,ty:txt?'gt':'multi',o:g.o||[],free:!!g.t,last,sug:txt?pgTop(pgPms(k).map(([p])=>(p.go||{})[f]),4):[],ph:g.t||''}}
 if(t==='x'){const l=(TWT[k].X.find(x=>x[0]===f)||[])[1]||f;return {l:mk+l,q:l+'؟',ty:'text',sug:[...new Set([...(f==='lu'||f==='mz'?[a.mch,a.z]:f==='mc'?[a.mch]:f==='ut'?[(a.eq||[]).join(', ')]:[]),...pgTop(pgPms(k).map(([p])=>(p.x||{})[f]),4)].filter(Boolean))]}}
 if(t==='num')return {l:mk+'N° du permis',q:'شنو هو رقم الـpermis؟',ty:'text'};
 const W=twAll();return {
 k:()=>({l:'Permis',q:st.k.length?'شنو هما الـpermis اللي محتاج؟':'شنو نوع الـpermis؟',ty:st.k.length?'kinds':'kind',must:1}),
 desc:()=>({l:'Travaux',q:'شنو هي الخدمة اللي غادي تدار؟',ty:'text',ph:'Ex. entretien du palan',sug:pgTop(W.filter(x=>(x.pm||[]).some(p=>st.k.includes(p.k))).map(x=>x.desc&&x.desc.length<=60?x.desc:''),4)}),
 mch:()=>({l:'Machine',q:'على شمن ماكينة؟ كتب السمية ولا اختار. الـzone كتعمر بوحدها.',ty:'pick',ph:'Ex. nom de la machine',sug:[...new Set([...pgTop(W.map(x=>x.mch),4),...mchStats().map(x=>x.n)])].slice(0,8)}),
 z:()=>({l:'Zone',q:'فين غادي تكون الخدمة؟',ty:'pick',sug:zl().filter(x=>x&&x!=='Non classé').slice(0,12)}),
 svc:()=>({l:'Service / société',q:'شكون غادي يدير الخدمة: الشركة ولا الـservice؟',ty:'pick',sug:twSvcs().slice(0,8),must:1}),
 eq:()=>{const m=pgPms(),own=m.filter(([p,x])=>(p.svc2||x.svc)===a.svc);return {l:'Équipe',q:'شكون هما الناس اللي غادي يخدمو؟',ty:'names',ph:'Ex. Jawad, Mohamed',o:[...new Set([...pgTop(own.flatMap(([p])=>p.eq||[]),12),...pgTop(m.flatMap(([p])=>p.eq||[]),12)])].slice(0,12)}},
 dem:()=>({l:'Demandeur',q:'شكون طلب الخدمة؟',ty:'pick',ph:'Nom et prénom',sug:pgTop(W.map(x=>x.dem),8)}),
 fn:()=>({l:'Fonction',q:'شنو الـfonction ديال '+a.dem+'؟',ty:'pick',sug:TW_FN}),
 h1:()=>({l:'Heure début',q:'فوقاش بداو ولا غادي يبداو؟',ty:'time',ph:'Ex. 8:30',now:1,sug:['08:00','08:30','09:00','14:00']}),
 h2:()=>({l:'Heure fin',q:'فوقاش يساليو؟ إلا باقي، الساعة كتزاد بوحدها ملي تسد الـpermis.',ty:'time',ph:'Ex. 12:00',skip:'باقي ما سالاوش',sug:['12:00','16:00','17:00']}),
 d:()=>({l:'Date',q:'شنو هو التاريخ ديال الخدمة؟',ty:'date'}),
 bon:()=>({l:'N° du bon',q:'شنو هو رقم الـbon de travaux؟',ty:'text'}),
 chg:()=>({l:'Chargé d’opération',q:'شكون هو الـchargé d’opération؟',ty:'pick',sug:[...new Set([...(a.eq||[]),...pgTop(pgPms().map(([p])=>p.chg),4)])].slice(0,8)}),
 rep:()=>({l:'Représentant du sous-traitant',q:'شكون هو الـreprésentant ديال الشركة؟',ty:'pick',sug:[...new Set([...(a.eq||[]),...pgTop(pgPms().map(([p])=>p.rep),4)])].slice(0,8)})}[key]()}
const pgOpt=st=>[...st.k.map(k=>'num:'+k),'bon','chg','rep','d'];
const pgVal=(key,v)=>v===null||v===undefined?'':key[0]==='g'&&key[1]===':'?[...(v.s||[]),v.t].filter(Boolean).join(' · '):key==='d'?frs(v):Array.isArray(v)?v.join(', '):String(v);
/* ---- créer dans le registre ---- */
function pgSave(st){const a=st.a,b=String(a.bon||'').trim();if(!st.k.length||!a.svc)return {err:'خاص نوع الـpermis والشركة ولا الـservice.'};
 if(b&&twAll().some(x=>String(x.bon||'').trim()===b))return {err:'رقم الـbon '+b+' كاين ديجا فالـregistre. بدلو ولا حيدو.'};
 const o={id:uid(),st:'open',pm:[],ph:[],bon:b,date:a.d||today(),heure:a.h1||nowT(),svc:a.svc,dem:a.dem||'',fn:a.dem?(a.fn||twNames()[a.dem]||''):'',z:a.z||'',mch:a.mch||'',desc:a.desc||''};
 Object.keys(TWT).filter(k=>st.k.includes(k)).forEach(k=>{const p=twNewPm(k,o);Object.assign(p,{num:a['num:'+k]||'',d:a.d||today(),h1:a.h1||'',h2:a.h2||'',eq:(a.eq||[]).slice(0,PG_EQ),chg:a.chg||'',rep:a.rep||''});
  TWT[k].X.forEach(([x])=>{if(a['x:'+k+':'+x])p.x[x]=a['x:'+k+':'+x]});
  TWT[k].G.forEach(g=>{const v=a['g:'+k+':'+g.k];if(!v)return;if((v.s||[]).length)p.g[g.k]=v.s.slice();if(v.t)p.go[g.k]=v.t});o.pm.push(p)});
 twAll().unshift(o);logAdd('Travaux · '+twBn(o));save();return {o}}
/* carte finale dans la discussion (jamais proposée à l'IA : absente de IAG_TOOLS) */
IAG_ACT.permis_guide={l:'Enregistrer',t:'Permis enregistré',ic:'🪪',chk:a=>'',show:a=>a.rows||[],run:a=>'',
 voir:a=>{const x=twFind(a.id);if(!x){info(bdx('هاد الخدمة ما بقاتش فالـregistre.'));return}S.twId=x.id;iaFrom='ia';goto_('twd')}};
/* ---- déroulé ---- */
function pgStart(q){const T=pgNorm(q||''),st={k:q?pgKinds(T):[],a:{}};
 if(q){const a=st.a,z=zl().find(x=>x&&x!=='Non classé'&&pgHas(T,x)),sv=twSvcs().find(x=>pgHas(T,x));const mc=mchAll().length?mchIn(q):'',mo=mc&&mchFind(mc);if(mc)a.mch=mc;if(z||mo&&mo.z)a.z=z||mo.z;if(sv)a.svc=sv;
  /* « permis hauteur ل Euromel، tirage du câble » : le morceau en français après la virgule = la nature des travaux */
  const ds=q.split(/[,،\n]/).slice(1).map(x=>x.trim()).find(x=>/\S\s+\S/.test(x)&&!/[\u0600-\u06ff\d]/.test(x)&&!PG_WORD.test(pgNorm(x))&&!zl().concat(twSvcs()).some(y=>y&&pgHas(pgNorm(x),y)));if(ds)a.desc=ds;
  const h=(pgDig(q).match(/\d{1,2}\s*[:hH]\s*\d{0,2}/g)||[]).flatMap(pgTimes);if(h[0])a.h1=h[0];if(h[1])a.h2=h[1];
  st.k.forEach(k=>{const g=TWT[k].G.find(x=>x.k==='mat'||x.k==='tx'),M=g?g.o.filter(o=>pgHas(T,o)):[];if(M.length)a['g:'+k+':'+g.k]={s:M,t:''}})}
 pgPut(st)}
/* ouvrir depuis n'importe quel écran */
function pgOpen(q){try{const d=$('#dlg');if(d&&d.open)d.close()}catch(_){}const s=S.ia=S.ia||{msgs:[]};if(!pgGet())pgStart(q||'');s.pgk=1;iaGo()}
function pgSet(key,v){const st=pgGet();if(!st)return;if(key==='k')st.k=v;else{st.a[key]=v;if(key==='mch'&&v){const m=mchFind(v);if(m&&m.z)st.a.z=m.z}if(key==='dem')delete st.a.fn}delete st.e;delete st.big;pgPut(st);pgPaint(1)}
function pgBack(){const st=pgGet();if(!st)return;const c=pgCur(st),L=pgSteps(st);if(st.e&&L.every(x=>st.a[x]!==undefined)){delete st.e}else{const i=c==='fin'?L.length:L.indexOf(c),P=L.slice(0,Math.max(0,i)).filter(x=>st.a[x]!==undefined);st.e=P.length?P[P.length-1]:'k'}pgPut(st);pgPaint(1)}
function pgStop(){const st=pgGet();if(!st)return;const go=()=>{pgPut(null);render()};if(Object.keys(st.a).length)ask(bdx('نحبسو هاد الـpermis؟ الأجوبة غادي يتمسحو.'),go,'حبس');else go()}
function pgDone(){const st=pgGet();if(!st)return;const rows=pgRows(st).filter(r=>r[2]).map(r=>[r[1],r[2]]),r=pgSave(st);if(r.err){info(bdx(r.err));return}
 const n=r.o.pm.reduce((s,p)=>s+twCond(p).n,0),res=(r.o.pm.length>1?r.o.pm.length+' permis enregistrés':'Permis enregistré')+(n?' · '+n+' condition'+(n>1?'s':'')+' à vérifier sur place':' · conditions à compléter');
 const s=S.ia=S.ia||{msgs:[]};(s.msgs=s.msgs||[]).push({r:'a',pr:{n:'permis_guide',a:{id:r.o.id,rows},st:1,res}});iagSave(s.msgs);s.pgk=1;pgPut(null);render();toast('✅ '+res)}
/* réponse écrite au clavier */
function pgAnswer(t){const st=pgGet(),key=pgCur(st);t=String(t).trim();if(!t)return;
 if(key==='fin'){if(/^(ok|oui|اه|إيه|ايه|سجل|صافي|واخا|موافق)$/i.test(t))pgDone();else toast(bdx('ورك على السطر اللي بغيتي تبدل، ولا على « سجل »'));return}
 const D=pgDef(st,key);
 if(/^(تجاوز|دوز|بلاش|ما ?عرفتش|ماكاينش|ما ?كاينش|skip|passer|-|—)$/i.test(t)&&!D.must){pgSkip(key);return}
 if(D.ty==='kind'||D.ty==='kinds'){const T=pgNorm(t),K=pgKinds(T);if(/ autre | اخر /.test(T))K.push('aut');if(!K.length){toast(bdx('اختار النوع من الأزرار'));return}pgSet('k',K);return}
 if(D.ty==='time'){const h=pgTimes(t);if(!h.length){toast(bdx('كتب الساعة بحال 8:30'));return}if(key==='h1'&&h[1])st.a.h2=h[1];pgSet(key,h[0]);return}
 if(D.ty==='date'){const m=pgDig(t).match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{4}))?$/),v=m?(m[3]||today().slice(0,4))+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):iagD(t);if(!v||isNaN(new Date(v+'T12:00:00'))||new Date(v+'T12:00:00').getDate()!==+v.slice(8)){toast(bdx('كتب التاريخ بحال 22/12'));return}pgSet(key,v);return}
 if(D.ty==='names'){pgNamesSet(key,[...(D.sel||st.sel||[]),...pgNames(t)]);return}
 if(D.ty==='multi'){const o=pgMulti(D.o,t),c=st.sel||st.a[key]&&st.a[key].s||[];if(o.r.length&&!D.free){toast(bdx('اختار من اللائحة'));return}const old=st.a[key]&&st.a[key].t;delete st.sel;pgSet(key,{s:[...new Set([...c,...o.s])],t:[old,...o.r].filter(Boolean).join('\n')});return}
 if(D.ty==='gt'){pgSet(key,{s:[],t});return}
 t=t.replace(/\s*\n\s*/g,' ');pgSet(key,key==='mch'?mchCanon(t):D.ty==='pick'?pgPick(D.sug||[],t)||t:t)}
function pgNamesSet(key,L){L=[...new Set(L)];if(L.length>PG_EQ)toast(bdx('الـformulaire فيه غير '+PG_EQ+' ديال السميات: خديت '+PG_EQ+' اللولين'));const st=pgGet();delete st.sel;pgSet(key,L.length?L.slice(0,PG_EQ):null)}
function pgSkip(key){const st=pgGet();delete st.sel;pgSet(key,null)}
/* ---- affichage ---- */
const pgRows=st=>{const L=[];if(st.k.length)L.push(['k','Permis',st.k.map(k=>TWT[k].i+' '+TWT[k].n).join(' + ')]);
 [...pgSteps(st),...pgOpt(st).filter(k=>st.a[k])].forEach(k=>{if(st.a[k]!==undefined)L.push([k,pgDef(st,k).l,pgVal(k,st.a[k])])});return L};
function pgMiss(st){const M=[];[['desc','Travaux'],['z','Zone'],['eq','Équipe'],['h1','Heure début']].forEach(([k,l])=>{if(!st.a[k]||!st.a[k].length)M.push(l)});
 st.k.forEach(k=>{if(!TWT[k].G.some(g=>{const v=st.a['g:'+k+':'+g.k];return g.c&&v&&((v.s||[]).length||g.k==='mp'&&v.t)}))M.push('Conditions '+TWT[k].n)});return M}
const pgBtn=(l,f,c)=>{const b=el('button',c||'',l);b.type='button';b.onclick=f;return b};
function pgPanel(){const st=pgGet(),w=el('div','pgw'),key=pgCur(st),fin=key==='fin',L=pgSteps(st),dn=L.filter(x=>st.a[x]!==undefined).length;
 const rows=pgRows(st);
 if(rows.length){const c=el('div','iagc pgc'+(fin?' fin':''));c.appendChild(el('b',null,fin?'🪪 Vérifiez puis enregistrez':'🪪 Permis · '+dn+'/'+L.length));
  const pb=el('div','pgb'),i=el('i');i.style.width=Math.round(100*dn/L.length)+'%';pb.appendChild(i);c.appendChild(pb);
  rows.forEach(([k,l,v])=>{const r=pgBtn(null,()=>{st.e=k;delete st.sel;pgPut(st);pgPaint(1)},'iagr'+(k===st.e?' on':''));r.dataset.k=k;r.innerHTML='';const e=el('em',null,v||'—');e.dir='auto';r.append(el('span',null,l),e,el('i',null,'✏️'));c.appendChild(r)});
  if(fin){const M=pgMiss(st);if(M.length){const n=el('div','pgm',bdx('⚠️ باقي خاوي: '+M.join('، ')+'. تقدر تسجل دابا وتكملو من بعد.'));n.dir='rtl';c.appendChild(n)}}
  w.appendChild(c)}
 const say=t=>{const b=el('div','iamsg a'),x=el('div',null,bdx(t));x.dir='rtl';b.appendChild(x);w.appendChild(b);return b};
 const nav=el('div','pgn');
 if(st.big){say('هاد الميساج طويل. بغيتي الـAI يقراه ويعمر كلشي، ولا نحطو كجواب على السؤال؟');const c=el('div','chips pgq');
  c.append(pgBtn('🤖 '+'يقراه الـAI',()=>{const t=(st.k.length?'Permis : '+st.k.map(k=>TWT[k].n).join(' + ')+'\n':'')+rows.filter(r=>r[2]&&r[0]!=='k').map(r=>r[1]+' : '+r[2]).join('\n')+'\n'+st.big;pgPut(null);S.ia.pgk=0;S.ia.q0=t;S.ia.q0ai=1;render()},'on'),pgBtn('✍️ حطو كجواب',()=>{const t=st.big;delete st.big;pgAnswer(t)}));w.appendChild(c);return w}
 if(fin){say('ها هو الـpermis عامر. راجعو، وإلا كان كلشي هو هداك سجلو.');
  const c=el('div','chips pgq'),lab={bon:'N° bon',chg:'Chargé d’opération',rep:'Représentant',d:'Date'};
  pgOpt(st).filter(k=>!st.a[k]).forEach(k=>c.appendChild(pgBtn('＋ '+(lab[k]||(st.k.length>1?TWT[k.slice(4)].i+' ':'')+'N° permis'),()=>{st.e=k;pgPut(st);pgPaint(1)})));
  c.appendChild(pgBtn('＋ Autre permis',()=>{st.e='k';pgPut(st);pgPaint(1)}));w.appendChild(c);
  nav.append(pgBtn('✔ سجل الـpermis',pgDone,'btn pri pgok'),pgBtn('✕ حبس',pgStop,'btn sm'));w.appendChild(nav);return w}
 const D=pgDef(st,key);say(D.q);const c=el('div','chips pgq');
 const one=(o,v,cl)=>c.appendChild(pgBtn(o,()=>pgSet(key,v),cl));
 let ok=null;
 if(D.ty==='kind')Object.keys(TWT).forEach(k=>one(TWT[k].i+' '+TWT[k].n,[k]));
 else if(D.ty==='kinds'||D.ty==='multi'||D.ty==='names'){
  const kd=D.ty==='kinds',cur=kd?st.k:D.ty==='names'?st.a[key]||[]:(st.a[key]||{}).s||[],sel=(st.sel||cur).slice(),O=[...new Set([...(kd?Object.keys(TWT):D.o),...sel])];
  const lab=()=>{ok.textContent=sel.length?'✔ صافي ('+sel.length+')':D.must?'✔ صافي':'تجاوز ⏭';ok.classList.toggle('pri',!!sel.length)};
  const mark=()=>{[...c.querySelectorAll('[data-o]')].forEach(b=>b.classList.toggle('on',sel.includes(b.dataset.o)));st.sel=sel.slice();pgPut(st);lab()};
  if(D.last){const n=D.last.g[key.split(':')[2]].filter(o=>D.o.includes(o));if(n.length)c.appendChild(pgBtn(bdx('↺ بحال آخر permis')+' ('+n.length+')',()=>{n.forEach(o=>{if(!sel.includes(o))sel.push(o)});mark()},'pgl'))}
  O.forEach(o=>{const b=pgBtn(kd?TWT[o].i+' '+TWT[o].n:o,()=>{const i=sel.indexOf(o);if(i>=0)sel.splice(i,1);else sel.push(o);mark()});b.dataset.o=o;b.classList.toggle('on',sel.includes(o));c.appendChild(b)});
  ok=pgBtn('',()=>{if(!sel.length&&D.must){toast(bdx('اختار واحد على الأقل'));return}delete st.sel;const t=(st.a[key]||{}).t||'';
   if(kd)pgSet('k',Object.keys(TWT).filter(k=>sel.includes(k)));else if(D.ty==='names')pgNamesSet(key,sel);else pgSet(key,sel.length||t?{s:sel,t}:null)},'btn pgok');lab();nav.appendChild(ok)}
 else if(D.ty==='date'){one('Aujourd’hui',today());one('Hier',addD(today(),-1));one('Demain',addD(today(),1))}
 else{if(D.now)one('🕐 دابا',nowT());(D.sug||[]).forEach(o=>one(o,D.ty==='gt'?{s:[],t:o}:o))}
 if(c.children.length)w.appendChild(c);
 if(!ok&&!D.must)nav.appendChild(pgBtn(D.skip||'تجاوز ⏭',()=>pgSkip(key),'btn sm pgsk'));
 if(st.k.length)nav.appendChild(pgBtn('↩ رجع',()=>{delete st.sel;pgBack()},'btn sm'));nav.appendChild(pgBtn('✕ حبس',pgStop,'btn sm'));w.appendChild(nav);return w}
function pgPaint(down){const list=document.querySelector('.iach');if(!list)return;const st=pgGet(),o=list.querySelector('.pgw');if(o)o.remove();list.classList.toggle('pgon',!!st);
 const ta=document.querySelector('.iatx');if(ta){const k=st&&pgCur(st),D=k&&k!=='fin'?pgDef(st,k):null;ta.placeholder=D?D.ph||(D.ty==='multi'||D.ty==='kind'||D.ty==='kinds'?'Choisissez ou écrivez…':'Écrivez la réponse…'):'Écrivez…'}
 if(!st)return;list.appendChild(pgPanel());if(down)setTimeout(pgScroll,0)}
/* la question (ou la carte à vérifier) reste visible en haut, même avec une longue liste */
function pgScroll(){const list=document.querySelector('.iach'),t=list&&(list.querySelector('.pgc.fin')||list.querySelector('.pgw>.iamsg'));if(t)list.scrollTop+=t.getBoundingClientRect().top-list.getBoundingClientRect().top-8}
/* ---- branchement sur la discussion ---- */
function pgSend(ta,orig){const s=S.ia||{},q=ta.value.trim(),st=pgGet(),clr=()=>{ta.value='';ta.style.height=''};
 if(s.wait||s.img)return orig();const ai=s.q0ai;s.q0ai=0;
 if(!st){if(q&&!ai&&pgWant(q)){(s.msgs=s.msgs||[]).push({r:'u',t:q});iagSave(s.msgs);clr();pgStart(q);render();return}
  if(q&&!ozHasIa()){info(bdx('بلا AI كنقدر نعمر الـpermis: كتب « permis hauteur ». للأسئلة الأخرى خاصك تفعل الـAI من ⚙️.'));return}return orig()}
 if(!q)return;
 if(/^(حبس|سالينا|annuler|stop|cancel)$/i.test(q)){clr();pgStop();return}
 if(/^(رجع|retour|back)$/i.test(q)){clr();delete st.sel;pgBack();return}
 if(/[؟?]\s*$/.test(q)&&pgOnline())return orig();
 if(pgLines(q)>=3&&pgOnline()&&pgCur(st)!=='fin'){clr();st.big=q;pgPut(st);pgPaint(1);return}
 clr();pgAnswer(q)}
viewIa=(function(old){return function(m){old(m);try{const list=m.querySelector('.iach');
 if(!list){const w=m.querySelector('.iaw');if(w){const b=pgBtn(bdx('🪪 عمر permis مع Ossy (بلا AI)'),()=>pgOpen(''),'btn pri pgno');w.prepend(b)}return}
 const ta=m.querySelector('.iatx'),sd=m.querySelector('.iasd'),orig=sd.onclick;sd.onclick=()=>pgSend(ta,orig);
 ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(pointer:fine)').matches){e.preventDefault();sd.click()}};
 const extra=()=>{if(pgGet()){if(!list.querySelector('.pgw'))pgPaint();return}
  const M=(S.ia&&S.ia.msgs)||[],a=M[M.length-1],u=M[M.length-2];
  if(a&&u&&u.r==='u'&&a.r==='a'&&/^⚠️/.test(a.t||'')&&!S.ia.wait&&pgWant(u.t,1)&&!list.querySelector('.pgai')){const c=el('div','chips pgai');c.appendChild(pgBtn(bdx('🪪 كمل الـpermis بلا AI'),()=>{pgStart(u.t);render()},'on'));list.appendChild(c)}
  const sg=list.querySelector('.iasg');if(sg&&!sg.querySelector('.pgs')){const b=pgBtn('🪪 Nouveau permis',()=>{pgStart('');pgPaint(1)},'chip pgs');sg.prepend(b)}};
 new MutationObserver(extra).observe(list,{childList:true});extra();pgPaint();if(pgGet())setTimeout(pgScroll,180)}catch(e){console.warn('permis guidé',e)}}})(viewIa);
render=(function(old){return function(){try{if(view!=='ia'&&S.ia)S.ia.pgk=0}catch(_){}return old.apply(this,arguments)}})(render);
ossyChat=(function(old){return function(q0){if(q0&&pgWant(q0)){pgOpen(q0);return}return old.apply(this,arguments)}})(ossyChat);
/* page Travaux : même entrée à côté de « Nouveau travail » */
viewTw=(function(old){return function(m){old(m);try{const nw=[...m.querySelectorAll('.btn.pri')].find(b=>/Nouveau travail/.test(b.textContent));if(!nw)return;const b=pgBtn(bdx(pgGet()?'🪪 كمل الـpermis اللي بديتي مع Ossy':'🪪 عمر permis مع Ossy'),()=>pgOpen(''),'btn pgtw');nw.after(b)}catch(_){}}})(viewTw);
