/* ===== v223 : assistant IA agent avec outils ===== */
/* L'assistant ne devine plus les chiffres avec des mots-clés : il CHERCHE lui-même dans les données (outils),
   garde la discussion entre deux ouvertures, et PROPOSE des actions (créer un écart, une tâche, clôturer…)
   que l'utilisateur confirme d'un tap. Rien n'est écrit sans le bouton « Confirmer ».
   Groq (texte) : outils au format OpenAI. Gemini (photos) : functionDeclarations. Les deux passent par la fonction « ia » sans la modifier. */
const IAG_H='oss-ia-h',IAG_MAX=40,IAG_ROUNDS=6;
const iagLoad=()=>{try{const a=JSON.parse(localStorage.getItem(IAG_H)||'[]');return Array.isArray(a)?a:[]}catch(_){return []}};
const iagSave=a=>{try{localStorage.setItem(IAG_H,JSON.stringify(a.slice(-IAG_MAX).map(x=>({r:x.r,t:x.t,pr:x.pr?{n:x.pr.n,a:x.pr.a,st:x.pr.st,res:x.pr.res}:undefined,ph:x.img?1:undefined}))))}catch(_){}};
/* anonymisation réversible : le service voit « Personne 3 », l'utilisateur voit le vrai nom */
function iagAnon(t,c){return c.anon?iaAnon(String(t),c):String(t)}
function iagDeanon(t,c){if(!c.anon||typeof t!=='string')return t;const N=iaNames();return t.replace(/Personne (\d+)/g,(m,i)=>N[+i-1]||m)}
function iagDeanonObj(o,c){if(!c.anon)return o;const r={};Object.keys(o||{}).forEach(k=>{r[k]=iagDeanon(o[k],c)});return r}
/* lignes compactes pour le modèle (pas de photos, pas de champs énormes) */
const IAG_SKIP=/^(p\d|p\dx|ph|phs|img|sig|sign|part|_|ckk|mu|u$)/;
function iagRow(x){const o={};Object.keys(x||{}).forEach(k=>{if(IAG_SKIP.test(k))return;const v=x[k];if(v===''||v==null)return;if(typeof v==='number'||typeof v==='boolean'){o[k]=v;return}if(typeof v!=='string'||/^(data:|sbimg:)/.test(v))return;o[k]=v.length>220?v.slice(0,220)+'…':v});return o}
const IAG_SRC={
 ecarts:()=>db.ec,ameliorations:()=>db.am,incidents:()=>incAll(),formations:()=>fmAll(),simulations:()=>simAll(),travaux:()=>twAll(),
 taches:()=>(db.tk||[]).map(x=>({t:x.t,d:x.d,h:x.h,f:x.f,pri:x.pri,rep:x.rep,st:x.f?'done':'open'})),
 pression:()=>(db.pr||[]).map(x=>({d:x.d,date:x.d,z:(REF[x.i]||{}).n||x.z,v:x.v})),
 equipements:()=>db.mat};
function iagFind(a){const src=IAG_SRC[a.type];if(!src)return {erreur:'type inconnu. Types : '+Object.keys(IAG_SRC).join(', ')};
const t=nrm(a.texte||''),W=t.split(/\s+/).filter(w=>w.length>=2),z=nrm(a.zone||''),st=a.statut||'tous',lim=Math.max(1,Math.min(40,+a.limite||15));
let R=src().filter(x=>{const d=String(x.date||x.d||'');if(a.depuis&&d&&d<a.depuis)return false;if(a.jusqua&&d&&d>a.jusqua)return false;
 if(st==='ouvert'&&(x.st==='done'||x.f))return false;if(st==='clos'&&!(x.st==='done'||x.f))return false;if(st==='en_retard'&&!(typeof late==='function'&&late(x)))return false;
 if(z&&!nrm([x.z,x.e,x.loc].join(' ')).includes(z))return false;
 if(W.length){const h=nrm(Object.values(iagRow(x)).join(' '));if(!W.every(w=>h.includes(w)))return false}return true});
if(a._all)return R;const n=R.length;R=(typeof iagSort==='function'?iagSort(R,a):R.slice().sort((p,q)=>String(q.date||q.d||'').localeCompare(String(p.date||p.d||'')))).slice(0,lim);
return {total:n,affiches:R.length,resultats:R.map(iagRow)}}
function iagGet(id){id=String(id||'').trim().toUpperCase();const x=[...db.ec,...db.am].find(e=>String(e.id).toUpperCase()===id);if(!x)return {erreur:'aucun élément '+id};const o=iagRow(x);o.photos=!!(x.p1||x.p2);o.en_retard=late(x);return o}
function iagStats(a){const j=Math.max(1,Math.min(365,+a.jours||7));return {chiffres:iaFacts(j),tendances_180j:a.tendances?iaFacts2():undefined}}
function iagNorm(a){const L=iaLessons(a.question||'');return L.length?{extraits:L}:{extraits:[],note:'Rien dans les leçons : dis-le et conseille de vérifier la norme.'}}
/* ---- actions (proposées, exécutées seulement après « Confirmer ») ---- */
const IAG_G={'1':'1 · Urgente','2':'2 · Importante','3':'3 · Faible'};
const iagZone=z=>{if(!z)return '';const n=nrm(z),f=ZONES.find(q=>nrm(q)===n)||ZONES.find(q=>nrm(q).includes(n)||n.includes(nrm(q)));return f||z};
const iagFindTr=id=>{id=String(id||'').trim().toUpperCase();return [...db.ec,...db.am].find(e=>String(e.id).toUpperCase()===id)};
const IAG_ACT={
 creer_ecart:{l:'Créer l’écart',t:'Nouvel écart',ic:'⚠️',chk:a=>!a.description?'description manquante':'',
  show:a=>[['Quoi',a.description],['Zone',iagZone(a.zone)],['Priorité',IAG_G[String(a.priorite)]],['Cause (5M)',a.cause],['Action',a.action],['Responsable',a.responsable],['Échéance',a.echeance&&frs(a.echeance)]],
  run:(a,ctx)=>{db.s.ec++;const v={id:'ECA-'+String(db.s.ec).padStart(3,'0'),date:today(),z:iagZone(a.zone),desc:a.description,act:a.action||'',resp:a.responsable||'',ech:a.echeance||'',g:IAG_G[String(a.priorite)]||'2 · Importante',cause:CAUSES.includes(a.cause)?a.cause:'',st:'open',src:'Assistant IA'};if(ctx&&ctx.img)v.p1=ctx.img;db.ec.unshift(v);return v.id+' créé'}},
 creer_amelioration:{l:'Créer l’amélioration',t:'Nouvelle amélioration',ic:'💡',chk:a=>!a.description?'description manquante':'',
  show:a=>[['Quoi',a.description],['Zone',iagZone(a.zone)],['Action',a.action],['Responsable',a.responsable],['Échéance',a.echeance&&frs(a.echeance)]],
  run:a=>{db.s.am++;const v={id:'AME-'+String(db.s.am).padStart(3,'0'),date:today(),z:iagZone(a.zone),desc:a.description,act:a.action||'',resp:a.responsable||'',ech:a.echeance||'',st:'open',src:'Assistant IA'};db.am.unshift(v);return v.id+' créée'}},
 creer_tache:{l:'Ajouter la tâche',t:'Nouvelle tâche',ic:'📌',chk:a=>!a.texte?'texte manquant':'',
  show:a=>[['Tâche',a.texte],['Date',frs(a.date||today())],['Heure',a.heure],['Prioritaire',a.prioritaire?'oui':'']],
  run:a=>{(db.tk=db.tk||[]).unshift({t:a.texte,d:a.date||today(),h:a.heure||'',f:'',pri:!!a.prioritaire,rep:''});return 'tâche ajoutée'}},
 modifier:{l:'Enregistrer',t:'Modifier',ic:'✏️',chk:a=>!iagFindTr(a.id)?'élément '+a.id+' introuvable':'',
  show:a=>{const x=iagFindTr(a.id)||{};return [['Élément',a.id+' — '+String(x.desc||'').slice(0,80)],['Action',a.action],['Responsable',a.responsable],['Échéance',a.echeance&&frs(a.echeance)],['Priorité',IAG_G[String(a.priorite)]],['Cause (5M)',a.cause]]},
  run:a=>{const x=iagFindTr(a.id);if(a.action)x.act=a.action;if(a.responsable)x.resp=a.responsable;if(a.echeance)x.ech=a.echeance;if(IAG_G[String(a.priorite)])x.g=IAG_G[String(a.priorite)];if(CAUSES.includes(a.cause))x.cause=a.cause;return x.id+' modifié'}},
 cloturer:{l:'Marquer réalisé',t:'Clôturer',ic:'✔',chk:a=>{const x=iagFindTr(a.id);return !x?'élément '+a.id+' introuvable':x.st==='done'?a.id+' est déjà réalisé':''},
  show:a=>{const x=iagFindTr(a.id)||{};return [['Élément',a.id],['Quoi',String(x.desc||'').slice(0,120)],['Zone',x.z]]},
  run:a=>{const x=iagFindTr(a.id);x.st='done';x.dd=today();setTimeout(()=>{try{ossyWin()}catch(_){}},300);return x.id+' réalisé'}}};
/* ---- description des outils ---- */
const S_=(d,e)=>Object.assign({type:'string',description:d},e?{enum:e}:{});
const IAG_TOOLS=[
 ['chercher','Cherche dans les données de l’application (écarts, améliorations, incidents, tâches, formations, simulations, travaux, mesures de pression RIA, équipements). Utilise-le avant de répondre à toute question sur les données.',{type:S_('Quoi chercher',Object.keys(IAG_SRC)),texte:S_('Mots à chercher (facultatif)'),statut:S_('Filtre statut',['tous','ouvert','clos','en_retard']),zone:S_('Zone (facultatif)'),depuis:S_('Date min AAAA-MM-JJ'),jusqua:S_('Date max AAAA-MM-JJ'),limite:{type:'integer',description:'Nombre max (défaut 15, max 40)'}},['type']],
 ['details','Fiche complète d’un écart (ECA-…) ou d’une amélioration (AME-…).',{id:S_('Identifiant, ex. ECA-012')},['id']],
 ['statistiques','Chiffres agrégés de l’application sur une période, et tendances sur 180 jours si demandé (pourquoi, causes, évolution).',{jours:{type:'integer',description:'Nombre de jours (7 = semaine, 30 = mois)'},tendances:{type:'boolean',description:'Ajouter les tendances 180 jours'}},['jours']],
 ['chercher_norme','Cherche dans les leçons QHSE (ISO 45001, APSAD R4/R7, DGPC, EPI, chimie…) les extraits utiles pour une question de norme ou de règle.',{question:S_('La question')},['question']],
 ['creer_ecart','PROPOSE la création d’un écart (non-conformité). L’utilisateur doit confirmer avec un bouton.',{description:S_('Description factuelle en français'),zone:S_('Zone, parmi : '+ZONES.join(', ')),priorite:S_('1 urgent, 2 important, 3 faible',['1','2','3']),cause:S_('Cause 5M',CAUSES),action:S_('Action corrective proposée'),responsable:S_('Responsable'),echeance:S_('Échéance AAAA-MM-JJ')},['description']],
 ['creer_amelioration','PROPOSE la création d’une amélioration. L’utilisateur confirme.',{description:S_('Amélioration proposée'),zone:S_('Zone'),action:S_('Action'),responsable:S_('Responsable'),echeance:S_('AAAA-MM-JJ')},['description']],
 ['creer_tache','PROPOSE l’ajout d’une tâche ou d’un rappel. L’utilisateur confirme.',{texte:S_('La tâche'),date:S_('AAAA-MM-JJ (défaut aujourd’hui)'),heure:S_('HH:MM'),prioritaire:{type:'boolean'}},['texte']],
 ['modifier','PROPOSE de modifier un écart ou une amélioration existant (responsable, échéance, action, priorité, cause). L’utilisateur confirme.',{id:S_('ECA-… ou AME-…'),action:S_('Nouvelle action'),responsable:S_('Nouveau responsable'),echeance:S_('AAAA-MM-JJ'),priorite:S_('1, 2 ou 3',['1','2','3']),cause:S_('Cause 5M',CAUSES)},['id']],
 ['cloturer','PROPOSE de marquer un écart ou une amélioration comme réalisé. L’utilisateur confirme.',{id:S_('ECA-… ou AME-…')},['id']]];
const iagToolsGroq=()=>IAG_TOOLS.map(([n,d,p,r])=>({type:'function',function:{name:n,description:d,parameters:{type:'object',properties:p,required:r}}}));
const iagUp=o=>{if(Array.isArray(o))return o.map(iagUp);if(!o||typeof o!=='object')return o;const r={};Object.keys(o).forEach(k=>{r[k]=k==='type'&&typeof o[k]==='string'?o[k].toUpperCase():iagUp(o[k])});return r};
const iagToolsGem=()=>[{functionDeclarations:IAG_TOOLS.map(([n,d,p,r])=>({name:n,description:d,parameters:iagUp({type:'object',properties:p,required:r})}))}];
function iagSys(){const t=today();return iaBase+' Tu es aussi un agent : tu as des outils pour lire les données de l’application et pour PROPOSER des actions.'
+' Date du jour : '+t+' ('+['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][new Date(t+'T12:00:00').getDay()]+'). Zones du site : '+ZONES.join(', ')+'.'
+' Règles : 1) Pour toute question sur les données (combien, quels écarts, retards, bilan, tendances, une zone, une personne), appelle d’abord les outils ; n’invente jamais un chiffre. 2) Pour une norme, appelle chercher_norme ; si les extraits ne suffisent pas, dis-le. 3) Si l’utilisateur demande de créer, modifier, clôturer ou de se rappeler de quelque chose, appelle l’outil correspondant : cela affiche une carte avec un bouton Confirmer, rien n’est fait sans lui ; dis-lui en une phrase de confirmer. Une demande avec plusieurs points = plusieurs appels. 4) Pour une photo d’un poste de travail, décris le danger, et propose creer_ecart si un danger est visible (la photo sera jointe).'
+' Style : messagerie, réponse simple, directe et courte, texte brut sans Markdown (aucun astérisque ni #), listes avec des tirets. Si on te demande de rédiger (causerie, rapport, mail), donne directement le texte prêt à l’emploi.'
+' Langue : celle de l’utilisateur (darija marocaine en lettres arabes avec les termes techniques en français s’il écrit en arabe ou en darija ; français s’il écrit en français). Les champs des actions (description, action) restent en français.'}
/* ---- un tour d'agent : appels successifs jusqu'à la réponse finale ---- */
async function iagExec(name,args,c,ctx,step){args=iagDeanonObj(args||{},c);
 if(IAG_ACT[name]){const A=IAG_ACT[name],e=A.chk(args);if(e)return {erreur:e};ctx.props.push({n:name,a:args,st:0});return {statut:'ok, carte proposée'}}
 step(name==='chercher'?'🔎 Je cherche dans '+(args.type||'les données')+'…':name==='statistiques'?'📊 Je calcule les chiffres…':name==='chercher_norme'?'📚 Je lis les leçons…':name==='details'?'📄 J’ouvre '+args.id+'…':'…');
 try{return name==='chercher'?iagFind(args):name==='details'?iagGet(args.id):name==='statistiques'?iagStats(args):name==='chercher_norme'?iagNorm(args):{erreur:'outil inconnu'}}catch(e){return {erreur:String(e&&e.message||e)}}}
const iagJ=(o,c)=>iagAnon(JSON.stringify(o),c).slice(0,9000);
async function iagGroq(c,hist,ctx,step){const key=iaKey(c,'groq');let m=c.groqam||'openai/gpt-oss-120b';
 const msgs=[{role:'system',content:iagSys()},...hist];
 for(let r=0;r<IAG_ROUNDS;r++){const b={model:m,temperature:.3,max_tokens:2000,messages:msgs,tools:iagToolsGroq(),tool_choice:'auto'};
  const res=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(b)},key);
  if(!res.ok){let er={};try{er=(await res.json()).error||{}}catch(_){}const msg=String(er.message||'');
   if(m!==c.groqm&&c.groqm&&(res.status===404||/model/i.test(msg)&&res.status===400)){m=c.groqam=c.groqm;iaSv(c);r--;continue}
   if(res.status===400&&er.code==='tool_use_failed'&&r<IAG_ROUNDS-1){msgs.push({role:'user',content:'(Ton dernier appel d’outil était mal formé : réessaie avec un JSON valide.)'});continue}
   throw {status:res.status,msg:msg.slice(0,120)}}
  const j=await res.json(),mm=((j.choices||[])[0]||{}).message||{},tc=mm.tool_calls||[];
  if(!tc.length)return mm.content||'';
  msgs.push({role:'assistant',content:mm.content||'',tool_calls:tc});
  for(const t of tc){let a={};try{a=JSON.parse(t.function.arguments||'{}')}catch(_){}msgs.push({role:'tool',tool_call_id:t.id,content:iagJ(await iagExec(t.function.name,a,c,ctx,step),c)})}}
 return 'J’ai fait plusieurs recherches sans conclure. Reformulez la question, svp.'}
async function iagGem(c,hist,ctx,step){const key=iaKey(c,'gem'),m=c.gemm||'gemini-3.8-flash';
 const C=hist.map(h=>({role:h.role==='assistant'?'model':'user',parts:[{text:h.content}]}));
 if(ctx.img&&C.length){const last=C[C.length-1];last.parts.push({inline_data:{mime_type:'image/jpeg',data:ctx.img.split(',')[1]}})}
 for(let r=0;r<IAG_ROUNDS;r++){const b={systemInstruction:{parts:[{text:iagSys()}]},contents:C,tools:iagToolsGem(),generationConfig:{temperature:.3,maxOutputTokens:4096}};
  const res=await iaUp('gem','/models/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(b)},key);
  if(!res.ok){let msg='';try{msg=((await res.json()).error||{}).message||''}catch(_){}throw {status:res.status,msg:msg.slice(0,120)}}
  const j=await res.json(),cd=(j.candidates||[])[0];if(!cd||!cd.content)throw {status:0,msg:'réponse bloquée'};
  const parts=cd.content.parts||[],fc=parts.filter(p=>p.functionCall);
  if(!fc.length)return parts.map(p=>p.thought?'':(p.text||'')).join('');
  C.push({role:'model',parts});const rp=[];
  for(const p of fc)rp.push({functionResponse:{...(p.functionCall.id?{id:p.functionCall.id}:{}),name:p.functionCall.name,response:{r:iagJ(await iagExec(p.functionCall.name,p.functionCall.args,c,ctx,step),c)}}});
  C.push({role:'user',parts:rp})}
 return 'J’ai fait plusieurs recherches sans conclure. Reformulez la question, svp.'}
/* ---- écran ---- */
const iagClean=x=>String(x||'').replace(/^\s*\*\s+/gm,'- ').replace(/\*\*|__/g,'').replace(/^#+\s*/gm,'').replace(/\*/g,'').trim();
viewIa=(function(old){return function(m){const s=S.ia=S.ia||{},c=iaCfg(),has=!!(iaKey(c,'groq')||iaKey(c,'gem'))||pgKeep();if(!has||s.cfg){s.cfg=1;s.msgs=s.msgs||[];return old(m)}
if(!s.ag){s.ag=1;s.msgs=iagLoad()}const msgs=s.msgs;
const box=el('div','iaw');m.appendChild(box);
const hd=el('div','iahd');hd.appendChild(el('b',null,'🤖 Assistant'));const hb=el('div');
if(msgs.length){const n=el('button','btn sm','🗑');n.title='Nouvelle discussion';n.onclick=()=>ask('Effacer cette discussion ?',()=>{s.msgs=[];iagSave([]);s.img=null;render()},'Effacer');hb.appendChild(n)}
const g=el('button','btn sm','⚙️');g.onclick=()=>{s.cfg=1;render()};hb.appendChild(g);hd.appendChild(hb);box.appendChild(hd);
const list=el('div','iach');box.appendChild(list);
const bar=el('div','iabar'),pvw=el('div','iapv'),fi=el('input');fi.type='file';fi.accept='image/*';fi.hidden=true;
const cam=el('button','iacam','📷');cam.type='button';cam.title='Photo';cam.onclick=()=>fi.click();
const ta=el('textarea','iatx');ta.rows=1;ta.placeholder='Écrivez…';ta.dir='auto';
const sd=el('button','iasd','➤');sd.type='button';
const scr=()=>setTimeout(()=>{try{bar.scrollIntoView({block:'end',behavior:'smooth'})}catch(_){}},30);
const card=(x)=>{const p=x.pr,A=IAG_ACT[p.n];if(!A)return null;const cd=el('div','iagc'+(p.st===1?' ok':p.st===2?' no':''));
 cd.appendChild(el('b',null,A.ic+' '+A.t));
 A.show(p.a).filter(r=>r[1]).forEach(([k,v])=>{const r=el('div','iagr');r.append(el('span',null,k),el('em',null,String(v)));r.lastChild.dir='auto';cd.appendChild(r)});
 if(IAG_ACT[p.n].photo&&x.img){const i=el('img');i.src=x.img;cd.appendChild(i)}
 if(p.st===1){cd.appendChild(el('div','iags','✅ '+(p.res||'Fait')));const id=String(p.res||'').match(/^(ECA|AME|INC|FOR)-\d+|^EQ-[A-Z0-9]+/);if(id&&typeof iagOpen==='function'){const vb=el('button','btn sm','👁 Voir');vb.onclick=()=>iagOpen(id[0]);cd.appendChild(vb)}if(A.voir){const vb=el('button','btn sm','👁 Voir');vb.onclick=()=>A.voir(p.a);cd.appendChild(vb)}}else if(p.st===2)cd.appendChild(el('div','iags','Annulé'));
 else{const r=el('div','iaact'),ok=el('button','btn sm pri','✔ '+A.l),no=el('button','btn sm','Annuler');
  ok.onclick=()=>{const e=A.chk(p.a);if(e){info(e);return}try{p.res=A.run(p.a,{img:x.img});p.st=1;save();iagSave(msgs);toast('✅ '+p.res);draw()}catch(er){info('Impossible : '+(er&&er.message||er))}};
  no.onclick=()=>{p.st=2;iagSave(msgs);draw()};
  if(p.n==='creer_ecart'){const ed=el('button','btn sm','✏️ Compléter');ed.onclick=()=>{const a=p.a;trForm('ec',null,{desc:a.description||'',z:iagZone(a.zone),act:a.action||'',resp:a.responsable||'',ech:a.echeance||'',g:IAG_G[String(a.priorite)]||'',cause:CAUSES.includes(a.cause)?a.cause:'',p1:x.img||'',_after:v=>{p.st=1;p.res=v.id+' créé';iagSave(msgs);setTimeout(draw,50)}})};r.append(ok,ed,no)}else r.append(ok,no);cd.appendChild(r)}
 return cd};
const draw=()=>{list.innerHTML='';
 if(!msgs.length){list.appendChild(el('div','iawel','Je lis vos données et je peux agir : « شحال من écart مفتوح فـ Zone A؟ », « زيد ليا tâche غدا 9h: تفقد RIA », « سد ECA-012 », « علاش طلعو les incidents هاد الشهر؟ ». Les actions s’affichent avec un bouton Confirmer.'));
  const sg=el('div','iasg');[['⏰ Mes retards','Quels écarts sont en retard ? Classe-les par priorité.'],['📊 Ma semaine','Fais-moi le bilan de ma semaine.'],['🔎 Tendances','Analyse les tendances des écarts et incidents sur 6 mois : où et pourquoi ?'],['🗣 Causerie','Écris-moi une causerie sécurité de 5 minutes sur un sujet lié à mes écarts récents.'],['📌 Rappel','Rappelle-moi demain à 9h de ']].forEach(([l,v])=>{const b=el('button','chip',l);b.type='button';b.onclick=()=>{ta.value=v;ta.focus()};sg.appendChild(b)});list.appendChild(sg)}
 msgs.forEach(x=>{if(x.pr){const cd=card(x);if(cd)list.appendChild(cd);return}
  const d=el('div','iamsg '+x.r);if(x.img){const i=el('img');i.src=x.img;d.appendChild(i)}else if(x.ph)d.appendChild(el('div','meta','📷 photo'));const tx=el('div',null,x.t);tx.dir='auto';d.appendChild(tx);
  if(x.r==='a'){const r=el('div','iaact'),cp=el('button','btn sm','📋'),sh=el('button','btn sm','📤');cp.title='Copier';sh.title='Partager';cp.onclick=()=>iaCopy(x.t).then(ok=>toast(ok?'Copié':'Copie impossible'));sh.onclick=()=>shareIt(x.t);r.append(cp,sh);d.appendChild(r)}
  list.appendChild(d)});
 if(s.wait)list.appendChild(el('div','iamsg a iagw',s.step||'⏳ …'))};
const send=()=>{if(s.wait)return;const q=ta.value.trim(),img=s.img;if(!q&&!img)return;
 const cc=iaCfg(),p=img?(iaKey(cc,'groq')?'groq':iaKey(cc,'gem')?'gem':null):(iaKey(cc,cc.p)?cc.p:iaKey(cc,'groq')?'groq':'gem');
 if(!p){info('Pour les photos, il faut Gemini. Activez-le dans ⚙️.');return}
 const go=async()=>{s.okd=1;msgs.push({r:'u',t:q||'📷 Analyse cette photo.',img});s.img=null;ta.value='';ta.style.height='';pvw.innerHTML='';
  const hist=msgs.filter(x=>!x.pr&&x.t).slice(-12).map(x=>({role:x.r==='u'?'user':'assistant',content:iagAnon(x.t,cc).slice(0,1500)}));
  const ctx={props:[],img};s.wait=1;s.step='⏳ …';sd.disabled=true;draw();scr();
  const step=t=>{s.step=t;draw()};
  try{let m=cc[p+'m'];if(!m){m=iaPick(p,await iaModels(p,iaKey(cc,p)));cc[p+'m']=m;iaSv(cc)}
   const out=iagClean(iagDeanon(p==='gem'?await iagGem(cc,hist,ctx,step):await iagGroq(cc,hist,ctx,step),cc));
   if(out)msgs.push({r:'a',t:out});ctx.props.forEach(pr=>msgs.push({r:'a',pr,img:IAG_ACT[pr.n]&&IAG_ACT[pr.n].photo?img:null}));
   if(!out&&!ctx.props.length)msgs.push({r:'a',t:'(réponse vide, réessayez)'});iagSave(msgs)}
  catch(e){msgs.push({r:'a',t:'⚠️ '+iaErr(e)});iagSave(msgs)}
  finally{s.wait=0;s.step='';sd.disabled=false;draw();scr()}};
 if(!cc.conf||s.okd){go();return}
 ask('Envoyer à '+IA_P[p].n+' (service externe) ?\n\nL’assistant pourra lire vos données (écarts, tâches, incidents…) pour répondre.\n'+(cc.anon?'Noms de personnes masqués.':'⚠ Noms non masqués.')+(img?'\nUne photo sera envoyée.':''),go,'Envoyer')};
sd.onclick=send;ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(pointer:fine)').matches){e.preventDefault();send()}};
ta.oninput=()=>{ta.style.height='auto';ta.style.height=Math.min(120,ta.scrollHeight)+'px'};
const pv=()=>{pvw.innerHTML='';if(!s.img)return;const i=el('img');i.src=s.img;const x=el('button','btn sm','✕');x.onclick=()=>{s.img=null;pv()};pvw.append(i,x)};
fi.onchange=async()=>{const f=fi.files[0];if(!f)return;try{s.img=await iaImg(f)}catch(_){info('Photo illisible.');return}pv()};pv();
const row=el('div','iarow');row.append(cam,ta,sd);bar.append(pvw,row,fi);box.appendChild(bar);draw();if(s.wait)scr()}})(viewIa);
