/* ===== v175 : Assistant IA (Groq / Gemini, offres gratuites) — clé saisie sur le téléphone, jamais exportée ===== */
const IA_P={groq:{n:'Groq',u:'https://console.groq.com/keys',e:'https://api.groq.com/openai/v1'},gem:{n:'Gemini',u:'https://aistudio.google.com/apikey',e:'https://generativelanguage.googleapis.com/v1beta'}};
/* v256 : un modèle enregistré puis arrêté par Groq ou Google est remplacé tout seul */
const IA_OLD={groqm:/llama|kimi|compound|mixtral|gemma|deepseek|qwen3\.6/i,groqam:/llama|kimi|compound|mixtral|gemma|deepseek|qwen3\.6/i,gemm:/^gemini-(1|2)\.|latest$/},IA_NEW={groqm:'openai/gpt-oss-120b',groqam:'openai/gpt-oss-120b',gemm:'gemini-3.8-flash'};
const iaCfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem('oss-ia')||'{}')}catch(_){}for(const k in IA_OLD)if(c[k]&&IA_OLD[k].test(c[k]))c[k]=IA_NEW[k];return Object.assign({p:'groq',anon:1,conf:1},c)};
const iaSv=c=>{try{localStorage.setItem('oss-ia',JSON.stringify(c))}catch(_){}};
/* v205 : clés sur le serveur (fonction Supabase « ia ») : rien de secret sur le téléphone */
const iaKey=(c,p)=>c.srv&&c[p+'s']?'@srv':(c[p+'k']||'');
async function iaUp(p,path,init,key){if(key!=='@srv')return iaFetch(IA_P[p].e+path,init);let tk;try{tk=await sbTok()}catch(_){throw {status:'oss',oss:'auth'}}
const r=await iaFetch(SB.url+'/functions/v1/ia',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key,Authorization:'Bearer '+tk},body:JSON.stringify({p,path,body:init&&init.body?JSON.parse(init.body):null})});
if(!r.ok){let j=null;try{j=await r.clone().json()}catch(_){}if(j&&j.oss)throw {status:'oss',oss:j.oss};if(r.status===401)throw {status:'oss',oss:'auth'};if(r.status===404&&!(j&&j.error))throw {status:'oss',oss:'nofn'}}return r}
const iaBase='Tu es l’assistant d’un animateur HSE/SST dans une usine au Maroc. Contexte : normes marocaines et françaises (DGPC, APSAD, ISO 45001), vocabulaire industriel. Sois concret et clair. N’invente aucun chiffre ni fait : si une information manque, écris [à compléter].';
const iaLg=l=>l==='fr'?'Réponds en français.':'Réponds en darija marocaine écrite en lettres arabes, avec les termes techniques en français.';
async function iaFetch(u,init){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),(typeof IA_TO!=='undefined'&&IA_TO)||45000);try{return await fetch(u,Object.assign({signal:ac.signal},init))}finally{clearTimeout(t)}}
function iaErr(e){const s=e&&e.status;if(s==='oss')return ({auth:'Session cloud expirée : reconnectez-vous dans Paramètres → Cloud.',forbidden:'Ce compte n’a pas accès à l’IA du serveur (ALLOWED_EMAILS).',nokey:'Clé absente sur le serveur : ajoutez le secret dans Supabase.',nofn:'La fonction « ia » n’est pas encore installée sur Supabase.',path:'Requête refusée par le serveur.'})[e.oss]||'Erreur du serveur.';if(e&&e.name==='AbortError')return 'Trop long : réessayez.';if(s===401||s===403)return 'Clé refusée : vérifiez-la dans ⚙️.';if(s===429)return 'Quota gratuit atteint pour le moment. Réessayez plus tard, ou utilisez « Copier pour Claude ».';if(s===400)return 'Requête refusée par le service ('+(e.msg||'400')+').';if(s)return 'Erreur du service ('+s+').';return 'Pas de connexion au service. Vérifiez Internet.'}
async function iaModels(p,key){const g=p==='groq',r=await iaUp(p,g?'/models':'/models?pageSize=200',{headers:g?{Authorization:'Bearer '+key}:{'x-goog-api-key':key}},key);if(!r.ok)throw {status:r.status};const j=await r.json();
return g?(j.data||[]).map(x=>x.id):(j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')).map(x=>x.name.replace(/^models\//,''))}
function iaPick(p,ids){if(p==='groq'){for(const m of ['openai/gpt-oss-120b','openai/gpt-oss-20b','qwen/qwen3.8-27b'])if(ids.includes(m))return m;return ids.find(i=>!/whisper|tts|guard|distil|playai|embed|orpheus/i.test(i))||ids[0]}
for(const m of ['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite'])if(ids.includes(m))return m;const f=ids.filter(i=>/flash/.test(i)&&!/image|tts|audio|live|embed|lite|thinking|preview|exp/.test(i)).sort().reverse();return f[0]||ids.find(i=>/flash/.test(i))||ids[0]}
async function iaCall(p,key,model,sys,user,img,json){
if(p==='groq'){const b={model,temperature:.3,max_tokens:1800,messages:[{role:'system',content:sys},{role:'user',content:user}]};if(json)b.response_format={type:'json_object'};
const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(b)},key);if(!r.ok){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}throw {status:r.status,msg:m.slice(0,120)}}
const j=await r.json();return ((j.choices||[])[0]||{}).message?.content||''}
const parts=[{text:user}];if(img)parts.push({inline_data:{mime_type:'image/jpeg',data:img.split(',')[1]}});
const b={systemInstruction:{parts:[{text:sys}]},contents:[{role:'user',parts}],generationConfig:Object.assign({temperature:.3,maxOutputTokens:4096},json?{responseMimeType:'application/json'}:{})};
const r=await iaUp('gem','/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(b)},key);if(!r.ok){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}throw {status:r.status,msg:m.slice(0,120)}}
const j=await r.json(),c=(j.candidates||[])[0];if(!c)throw {status:0,msg:'réponse bloquée'};return (c.content&&c.content.parts||[]).map(x=>x.text||'').join('')}
function iaNames(){const s=new Set(),add=v=>{if(typeof v==='string')v.split(/[,;/]/).forEach(n=>{n=n.trim();if(n.length>=3&&!/^\d+$/.test(n))s.add(n)})};
try{[...db.ec,...db.am,...incAll()].forEach(x=>{add(x.resp);add(x.vic)});fmAll().forEach(x=>(x.part||[]).forEach(p=>add(p.n)));twAll().forEach(x=>{add(x.dem)})}catch(_){}
return [...s].sort((a,b)=>b.length-a.length)}
function iaAnon(t,c){if(!c.anon)return t;iaNames().forEach((n,i)=>{t=t.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'Personne '+(i+1))});return t}
function iaCopy(t){try{if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(()=>1,()=>0)}catch(_){}try{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();return Promise.resolve(1)}catch(_){return Promise.resolve(0)}}
function iaProv(need){const c=iaCfg();if(need&&iaKey(c,need))return need;if(!need&&iaKey(c,c.p))return c.p;if(need)return null;const o=c.p==='groq'?'gem':'groq';return iaKey(c,o)?o:null}
/* envoi : confirmation + anonymisation + erreurs ; cb(texte) */
function iaRun(sys,user,o,cb){o=o||{};const c=iaCfg(),p=iaProv(o.need);
if(!p){info(o.need?'Cette fonction demande une clé '+IA_P[o.need].n+'. Ajoutez-la dans ⚙️.':'Ajoutez d’abord une clé dans ⚙️.');return}
const u=iaAnon(user,c),send=async()=>{try{if(o.busy)o.busy(1);let m=c[p+'m'];if(!m){m=iaPick(p,await iaModels(p,iaKey(c,p)));c[p+'m']=m;iaSv(c)}const out=await iaCall(p,iaKey(c,p),m,sys,u,o.img,o.json);if(!out.trim())throw {status:0,msg:'réponse vide'};cb(out.trim())}catch(e){info(iaErr(e))}finally{if(o.busy)o.busy(0)}};
if(!c.conf||o.skip){send();return}
ask('Envoyer à '+IA_P[p].n+' (service externe) ?\n\n'+(c.anon?'Noms de personnes masqués.\n':'⚠ Noms non masqués.\n')+(o.img?'Une photo sera envoyée.\n':'')+'\nAperçu : '+u.slice(0,260)+(u.length>260?'…':''),send,'Envoyer')}
function iaClaude(sys,user){const c=iaCfg(),t=iaAnon(sys+'\n\n'+user,c);iaCopy(t).then(ok=>{toast(ok?'Copié. Collez dans Claude.':'Copie impossible');try{window.open('https://claude.ai/new','_blank','noopener')}catch(_){}})}
function iaImg(f){return new Promise((ok,ko)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,1024/Math.max(i.width,i.height)),cv=document.createElement('canvas');cv.width=Math.round(i.width*k);cv.height=Math.round(i.height*k);cv.getContext('2d').drawImage(i,0,0,cv.width,cv.height);URL.revokeObjectURL(u);ok(cv.toDataURL('image/jpeg',.72))};i.onerror=()=>ko();i.src=u})}
function iaFacts(days){const t=today(),f=addD(t,-days),E=db.ec,A=db.am,I=incAll(),L=[];const zc={},cnt=(a,k)=>a.reduce((o,x)=>{const v=x[k]||'—';o[v]=(o[v]||0)+1;return o},{}),top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,5).map(a=>a.join(' : ')).join(' ; ')||'—';
const ne=E.filter(x=>(x.date||'')>=f),ca=[...E,...A].filter(x=>x.st==='done'&&(x.dd||'')>=f);
L.push('Période : du '+f+' au '+t+' ('+days+' jours).','Écarts créés : '+ne.length+' ; actions clôturées (écarts+améliorations) : '+ca.length+'.','Écarts ouverts au total : '+E.filter(x=>x.st!=='done').length+' ; P1 ouverts : '+E.filter(x=>x.st!=='done'&&/^1/.test(x.g||'')).length+' ; actions en retard : '+[...E,...A].filter(late).length+'.','Zones des écarts créés : '+top(cnt(ne,'z'))+'.','Améliorations créées : '+A.filter(x=>(x.date||'')>=f).length+'.');
const ni=I.filter(x=>(x.date||'')>=f);L.push('Incidents : '+ni.length+' ('+top(cnt(ni,'typ'))+').');
L.push('Tâches terminées : '+(db.tk||[]).filter(x=>x.f&&x.f>=f).length+' ; en retard : '+(db.tk||[]).filter(x=>!x.f&&x.d<t).length+'.');
const pr=(db.pr||[]).filter(x=>x.d>=f);L.push('Mesures de pression RIA : '+pr.length+' (sous 2,5 bar : '+pr.filter(x=>+x.v<2.5).length+').');
L.push('Formations : '+fmAll().filter(x=>(x.date||'')>=f).length+' ; simulations réalisées : '+simAll().filter(x=>x.st!=='plan'&&(x.date||'')>=f).length+'.');
try{const cm=t.slice(0,7);L.push('Checklists du mois : '+CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length+' / '+CKN.length+'.')}catch(_){}
try{L.push('Jours de tournée SST : '+Object.keys(db.tr||{}).filter(d=>d>=f).length+'.')}catch(_){}
return L.join('\n')}
function iaFacts2(){const t=today(),f=addD(t,-180),R=[...db.ec.map(x=>({...x,k:'écart'})),...incAll().map(x=>({...x,k:'incident'}))].filter(x=>(x.date||'')>=f);const by=(k)=>{const o={};R.forEach(x=>{const v=(typeof k==='function'?k(x):x[k])||'—';o[v]=(o[v]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,8).map(a=>a.join(' : ')).join(' ; ')};
return ['Données des 180 derniers jours (écarts + incidents) : '+R.length+' lignes.','Par zone : '+by('z'),'Par mois : '+by(x=>(x.date||'').slice(0,7)),'Par cause (5M) : '+by('cause'),'Par typologie : '+by(x=>(x.tn||'').slice(0,50)),'Par type d’incident : '+by(x=>x.k==='incident'?x.typ:''),
'Exemples d’écarts ouverts : '+db.ec.filter(x=>x.st!=='done').slice(0,8).map(x=>'['+(x.z||'—')+'] '+(x.desc||'').slice(0,80)).join(' | ')].join('\n')}
const iaLessons=q=>iaRang(q).slice(0,3).map(([,e])=>{const fr=FR[e.id];return {t:fr?fr.t:e.t,x:(fr?fr.s:e.s).join(' ').slice(0,1800)}});
function iaRang(q){const A=[ISO,ISO14,ISO9,APS,R7L,CTL,DGL,CAL,SSA,NBL,EPIL,CHML,OTL,FFL].flat(),T=nrm(q).split(/\s+/).filter(w=>w.length>=3&&!/^(les|des|une|que|qui|quand|pour|dans|est|sur|par|avec|comment|quel|quelle|quels|combien|faut|doit|sont|nous|vous|شنو|شنهو|شنهي|كيفاش|علاش|واش|ديال|هاد|اللي|اليوم|عندي|عندك)$/.test(w)).map(w=>w.length>6?w.slice(0,w.length-2):w);if(!T.length)return [];
const H=A.map(e=>{const fr=FR[e.id];return [nrm(e.t+' '+(fr?fr.t:'')),nrm((e.k||[]).join(' ')),nrm((e.s||[]).join(' ')+' '+(fr?fr.s.join(' '):''))]}),W=T.map(w=>1+Math.log(A.length/(1+H.filter(h=>h.some(x=>x.includes(w))).length)));
return A.map((e,i)=>{const [ttl,kw,tx]=H[i];let s=0;T.forEach((w,j)=>{let v=0;if(ttl.includes(w))v+=5;if(kw.includes(w))v+=4;if(tx.includes(w))v+=1;s+=v*W[j]});return [s,e]}).filter(a=>a[0]>0).sort((a,b)=>b[0]-a[0])}
function iaOut(box,text,sys,user){box.innerHTML='';const ta=el('textarea','iao');ta.value=text;ta.dir='auto';box.appendChild(ta);const r=el('div','row'),cp=el('button','btn sm','📋 Copier'),sh=el('button','btn sm','📤 Partager');cp.onclick=()=>iaCopy(ta.value).then(ok=>toast(ok?'Copié':'Copie impossible'));sh.onclick=()=>shareIt(ta.value);r.append(cp,sh);box.appendChild(r)}
function iaClBtn(sys,getUser){const b=el('button','btn sm','Copier pour Claude (sans clé)');b.onclick=()=>{const u=getUser();if(u)iaClaude(sys,u)};return b}
function viewIa(m){const s=S.ia=S.ia||{msgs:[]},c=iaCfg(),has=!!(iaKey(c,'groq')||iaKey(c,'gem'));if(!has)s.cfg=1;
const box=el('div','iaw');m.appendChild(box);const msgs=s.msgs=s.msgs||[];
if(s.cfg){
const p=c.p,ok=!!iaKey(c,p),sv_=iaKey(c,p)==='@srv';if(has){const bk=el('button','btn sm','← Retour à la discussion');bk.onclick=()=>{s.cfg=0;render()};box.appendChild(bk)}
const st=el('div','iast'+(ok?' ok':''),ok?'✅ Prêt · '+IA_P[p].n+(c[p+'m']?' ('+c[p+'m']+')':'')+(sv_?' · 🔒 clé sur le serveur':' · clé sur ce téléphone'):'⚠️ Aucune clé enregistrée');box.appendChild(st);
box.appendChild(el('div','iah','🔒 Clés sur le serveur (recommandé)'));
if(!sess())box.appendChild(el('div','meta','Connectez-vous d’abord au cloud (Paramètres → Cloud). Ensuite, les clés Groq/Gemini restent sur Supabase et ne sont plus sur le téléphone.'));
else{box.appendChild(el('div','meta',c.srv?'Activé. Serveur : '+['groq','gem'].map(k=>IA_P[k].n+(c[k+'s']?' ✔':' ✖')).join(' · '):'Les clés restent sur Supabase (fonction « ia »). Rien de secret sur le téléphone.'));
const sr=el('div','row'),sb=el('button','btn'+(c.srv?' sm':' pri'),c.srv?'Retester le serveur':'Activer et tester');
sb.onclick=async()=>{sb.disabled=true;sb.textContent='⏳ Test…';let any=0,err=null;for(const k of ['groq','gem']){try{const ids=await iaModels(k,'@srv');if(!ids.length)throw {status:0};c[k+'s']=1;c[k+'m']=iaPick(k,ids);any=1}catch(e){c[k+'s']=0;if(!err||(e&&e.oss&&e.oss!=='nokey'))err=e}}
sb.disabled=false;if(!any){c.srv=0;iaSv(c);info(iaErr(err));render();return}c.srv=1;if(!c[c.p+'s'])c.p=c.groqs?'groq':'gem';iaSv(c);toast('Serveur OK ✅');
if(c.groqk||c.gemk)ask('Les clés du serveur marchent. Supprimer les clés enregistrées sur ce téléphone ?',()=>{delete c.groqk;delete c.gemk;iaSv(c);render()},'Supprimer');render()};sr.append(sb);
if(c.srv){const so=el('button','btn sm','Désactiver');so.onclick=()=>{c.srv=0;delete c.groqm;delete c.gemm;iaSv(c);render()};sr.append(so)}box.appendChild(sr)}
box.appendChild(el('div','iah','1 · Choisissez le service'));
const pc=el('div','iapc');[['groq','⚡ Groq','Textes : rédiger, résumé, analyse, normes'],['gem','✨ Gemini','Comprend aussi les photos']].forEach(([k,t,d])=>{const b=el('button','iacd'+(c.p===k?' on':''));b.type='button';b.append(el('b',null,t),el('span',null,d),el('em',null,iaKey(c,k)==='@srv'?'🔒 clé serveur':c[k+'k']?'✔ clé enregistrée':'pas de clé'));b.onclick=()=>{c.p=k;iaSv(c);render()};pc.appendChild(b)});box.appendChild(pc);
if(sv_){if(c[p+'k']){const dk=el('button','btn sm del','Supprimer l’ancienne clé de ce téléphone');dk.onclick=()=>{delete c[p+'k'];iaSv(c);render()};box.appendChild(dk)}}else{
box.appendChild(el('div','iah','Sans serveur : clé sur ce téléphone'));
box.appendChild(el('div','iah','2 · Créez une clé gratuite'));
const lk=el('a','iabt','🔗 Ouvrir le site de '+IA_P[p].n);lk.href=IA_P[p].u;lk.target='_blank';lk.rel='noopener noreferrer';box.appendChild(lk);
box.appendChild(el('div','meta','Connectez-vous, créez une « API key », puis copiez-la.'));
box.appendChild(el('div','iah','3 · Collez-la ici'));
const ki=el('input','iain');ki.type='password';ki.placeholder=c[p+'k']?'Clé enregistrée (••••'+c[p+'k'].slice(-4)+') — collez pour remplacer':'Collez votre clé';ki.autocomplete='off';box.appendChild(ki);
const r=el('div','row'),sv=el('button','btn pri','Tester et enregistrer'),dl=el('button','btn del','Supprimer');
sv.onclick=async()=>{const k=ki.value.trim()||c[p+'k'];if(!k){info('Collez d’abord une clé.');return}sv.disabled=true;sv.textContent='⏳ Test…';try{const ids=await iaModels(p,k);if(!ids.length)throw {status:0};c[p+'k']=k;c[p+'m']=iaPick(p,ids);iaSv(c);toast('Clé valide ✅');s.cfg=0;render()}catch(e){info(iaErr(e))}finally{sv.disabled=false;sv.textContent='Tester et enregistrer'}};
dl.onclick=()=>ask('Supprimer la clé '+IA_P[p].n+' de ce téléphone ?',()=>{delete c[p+'k'];delete c[p+'m'];iaSv(c);render()},'Supprimer');
r.append(sv);if(c[p+'k'])r.append(dl);box.appendChild(r)}
box.appendChild(el('div','iah','Confidentialité'));
const sw=(lab,key)=>{const w=el('button','iasw'+(c[key]?' on':''));w.type='button';w.append(el('span',null,lab),el('i'));w.onclick=()=>{c[key]=c[key]?0:1;iaSv(c);render()};return w};
box.append(sw('Masquer les noms de personnes','anon'),sw('Confirmer avant chaque envoi','conf'));
box.appendChild(el('div','meta','Avec « Clés sur le serveur », aucune clé n’est sur le téléphone. Sinon, la clé reste sur ce téléphone (jamais dans les sauvegardes ni les exports) : ne la partagez avec personne. Les textes et photos envoyés quittent l’application : évitez les informations confidentielles sans accord. Les limites gratuites peuvent changer.'));return}
const hd=el('div','iahd');hd.appendChild(el('b',null,'💬 Discussion'));const hb=el('div');
if(msgs.length){const n=el('button','btn sm','🗑');n.title='Nouvelle discussion';n.onclick=()=>{s.msgs=[];s.img=null;render()};hb.appendChild(n)}
const g=el('button','btn sm','⚙️');g.onclick=()=>{s.cfg=1;render()};hb.appendChild(g);hd.appendChild(hb);box.appendChild(hd);
const list=el('div','iach');box.appendChild(list);
const bar=el('div','iabar'),pvw=el('div','iapv'),fi=el('input');fi.type='file';fi.accept='image/*';fi.hidden=true;
const cam=el('button','iacam','📷');cam.type='button';cam.title='Photo';cam.onclick=()=>fi.click();
const ta=el('textarea','iatx');ta.rows=1;ta.placeholder='Écrivez votre question…';ta.dir='auto';
const sd=el('button','iasd','➤');sd.type='button';
const clean=x=>x.replace(/^\s*\*\s+/gm,'- ').replace(/\*\*|__/g,'').replace(/^#+\s*/gm,'').replace(/\*/g,'');
const scr=()=>setTimeout(()=>{try{bar.scrollIntoView({block:'end',behavior:'smooth'})}catch(_){}},30);
const draw=()=>{list.innerHTML='';
if(!msgs.length){list.appendChild(el('div','iawel','Posez votre question comme dans une discussion : rédiger une causerie, un rapport, un mail, résumer votre semaine, répondre sur une norme ou analyser une photo.'));
const sg=el('div','iasg');[['🗣 Causerie','Écris-moi une causerie sécurité de 5 minutes sur : '],['📋 Rapport du jour','Rédige mon rapport journalier SST. Aujourd’hui : '],['📊 Ma semaine','Fais-moi le résumé de ma semaine.'],['📚 Une norme','Question : ']].forEach(([l,v])=>{const b=el('button','chip',l);b.type='button';b.onclick=()=>{ta.value=v;ta.focus()};sg.appendChild(b)});list.appendChild(sg)}
msgs.forEach(x=>{const d=el('div','iamsg '+x.r);if(x.img){const i=el('img');i.src=x.img;d.appendChild(i)}const tx=el('div',null,x.t);tx.dir='auto';d.appendChild(tx);
if(x.r==='a'){const r=el('div','iaact'),cp=el('button','btn sm','📋 Copier'),sh=el('button','btn sm','📤 Partager');cp.onclick=()=>iaCopy(x.t).then(ok=>toast(ok?'Copié':'Copie impossible'));sh.onclick=()=>shareIt(x.t);r.append(cp,sh);if(x.act){const cr=el('button','btn sm pri','➡ Créer l’écart');cr.onclick=x.act;r.appendChild(cr)}d.appendChild(r)}
list.appendChild(d)});
if(s.wait)list.appendChild(el('div','iamsg a','⏳ …'))};
const send=()=>{if(s.wait)return;const q=ta.value.trim(),img=s.img;if(!q&&!img)return;
const hist=msgs.slice(-6).map(x=>(x.r==='u'?'Utilisateur : ':'Assistant : ')+x.t.slice(0,600)).join('\n'),ex=[];
msgs.push({r:'u',t:q||'📷',img});s.img=null;ta.value='';ta.style.height='';pvw.innerHTML='';
const busy=v=>{s.wait=!!v;sd.disabled=!!v;draw();scr()};
const ok=t=>{s.okd=1;msgs.push(Object.assign({r:'a',t:clean(t)},ok.x||{}));draw();scr()};
draw();scr();
if(img){const sys=iaBase+' Analyse la photo d’un poste de travail. Réponds uniquement en JSON : {"desc":"description factuelle du danger (2 phrases, en français)","gravite":"1 si danger immédiat, 2 si important, 3 si faible","cause":"Homme|Machine|Méthode|Milieu|Matière","action":"action corrective proposée (1 phrase, en français)"}. Si la photo ne montre aucun danger, mets desc="Aucun danger visible".';
iaRun(sys,(q||'Analyse cette photo.')+(hist?'\n\nDiscussion précédente :\n'+hist:''),{need:'gem',img,json:1,skip:s.okd,busy},txt=>{let j;try{j=JSON.parse(txt.replace(/^```json|```$/g,'').trim())}catch(_){info('Réponse illisible. Réessayez.');return}
const gg={'1':'1 · Urgente','2':'2 · Importante','3':'3 · Faible'}[String(j.gravite)]||'2 · Importante',cs=CAUSES.includes(j.cause)?j.cause:'';s.okd=1;
msgs.push({r:'a',t:'📝 '+(j.desc||'—')+'\n⚠️ Priorité : '+gg+(cs?' · Cause : '+cs:'')+'\n🛠 '+(j.action||'—'),act:()=>trForm('ec',null,{desc:j.desc||'',act:j.action||'',g:gg,cause:cs,p1:img})});draw();scr()});return}
const L=iaLessons(q);if(L.length)ex.push('EXTRAITS DES LEÇONS QHSE (à utiliser seulement si la question porte sur une norme, une règle ou une formation) :\n'+L.map((x,i)=>'['+(i+1)+'] '+x.t+'\n'+x.x).join('\n\n'));
if(/résum|resum|bilan|semaine|mois|rapport|chiffre|écart|ecart|incident|retard|tendance|analys|pourquoi|combien|ملخص|حصيلة|تقرير|أرقام|الأسبوع|الشهر|كم|علاش/i.test(q))ex.push('CHIFFRES DE L’APPLICATION ('+(/mois|شهر/i.test(q)?30:7)+' derniers jours) :\n'+iaFacts(/mois|شهر/i.test(q)?30:7));
if(/pourquoi|analys|tendance|cause|زيادة|علاش|سبب/i.test(q))ex.push('DONNÉES AGRÉGÉES (180 jours) :\n'+iaFacts2());
const sys=iaBase+' Tu discutes dans une messagerie : réponse simple, directe et courte. Pas de Markdown (aucun astérisque, aucun #), texte brut, listes avec des tirets. Si on te demande de rédiger (causerie, rapport, mail, compte rendu), donne directement le texte prêt à l’emploi. Langue : celle demandée par l’utilisateur, sinon celle de son message (darija en lettres arabes avec termes techniques en français s’il écrit en arabe ou en darija ; français s’il écrit en français). Pour les chiffres de l’application, n’utilise que ceux fournis. Pour une norme ou une règle, appuie-toi sur les extraits fournis ; s’ils ne suffisent pas, dis-le et conseille de vérifier.';
iaRun(sys,(hist?'Discussion précédente :\n'+hist+'\n\n':'')+'MESSAGE : '+q+(ex.length?'\n\n'+ex.join('\n\n'):''),{skip:s.okd,busy},ok)};
sd.onclick=send;ta.oninput=()=>{ta.style.height='auto';ta.style.height=Math.min(120,ta.scrollHeight)+'px'};
fi.onchange=async()=>{const f=fi.files[0];if(!f)return;try{s.img=await iaImg(f)}catch(_){info('Photo illisible.');return}pvw.innerHTML='';const i=el('img');i.src=s.img;const x=el('button','btn sm','✕');x.onclick=()=>{s.img=null;pvw.innerHTML=''};pvw.append(i,x)};
if(s.img){const i=el('img');i.src=s.img;const x=el('button','btn sm','✕');x.onclick=()=>{s.img=null;pvw.innerHTML=''};pvw.append(i,x)}
const row=el('div','iarow');row.append(cam,ta,sd);bar.append(pvw,row,fi);box.appendChild(bar);draw()}
function iaCard(m){const b=el('button','mcell');b.type='button';b.style.cssText='margin:12px 16px 0;width:calc(100% - 32px)';b.append(el('div','mi','🤖 Assistant IA'),el('b',null,'Posez une question, comme dans une discussion'),el('div','mi','Rédiger · résumer · photo · normes — gratuit'));b.onclick=()=>goto_('ia');m.appendChild(b)}
function agenda(m,home){
const T=today(),lim=addD(T,14),R=[],cm=T.slice(0,7),me=cm+'-'+String(new Date(+T.slice(0,4),+T.slice(5,7),0).getDate()).padStart(2,'0');
[...db.ec,...db.am].filter(x=>x.st!=='done'&&x.ech&&x.ech<=lim).forEach(x=>R.push([x.ech,'⚠️',(x.desc||x.act||'Écart').slice(0,70),[x.z,x.resp].filter(Boolean).join(' · '),db.ec.includes(x)?'ec':'am',x.ech<T&&late(x)]));
(db.tk||[]).filter(x=>!x.f&&x.d<=lim).forEach(x=>R.push([x.d,'📌',tkInfo(x).ti,x.h||'','dh',x.d<T]));
{const P=[];REF.forEach((r,i)=>{const n=nextPr(i);if(n.d<=lim)P.push([n.d,r.n])});if(P.length){P.sort();R.push([P[0][0],'💧','Pression RIA : '+P.length+' zone'+(P.length>1?'s':'')+' à relever',P.map(x=>x[1]).slice(0,3).join(', ')+(P.length>3?'…':''),'pr',P[0][0]<T])}}
if(me<=lim){const k=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length;if(k<CKN.length)R.push([me,'✅','Checklists du mois : '+k+' / '+CKN.length,'fin de mois','ck',false]);
const M=simMonth();if(M.todo.length)R.push([me,'🔁','Simulations à faire : '+M.todo.map(r=>r.n).join(', '),'fin de mois','sim',false])}
if(home){for(let i=R.length-1;i>=0;i--)if(R[i][0]<=T||['ck','sim'].includes(R[i][4]))R.splice(i,1)}
R.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);if(home&&!R.length)return;
const sk=tourStreak(),ch=el('button','btn sm','🔥 '+sk+' j');ch.onclick=()=>badgeDlg();
m.appendChild(secH(home?'📌 À venir · 14 jours':'📌 Prochaines échéances · 14 jours',sk>=2&&!home?ch:null));
const w=el('div','agw');
if(!R.length)w.appendChild(el('div','agm','Rien d’urgent dans les 14 prochains jours. ✅'));
const row=r=>{const b=el('button','agr'+(r[5]?' lt':''));b.type='button';const d=r[0]<T?'En retard':r[0]===T?'Aujourd’hui':r[0]===addD(T,1)?'Demain':frs(r[0]);b.append(el('span','agd',d),el('span','agi',r[1]),(()=>{const c=el('span','agt');c.append(el('b',null,r[2]));if(r[3])c.appendChild(el('small',null,r[3]));return c})());b.onclick=()=>goto_(r[4]);return b};
const N=7;R.slice(0,N).forEach(r=>w.appendChild(row(r)));
if(R.length>N){const mo=el('button','btn sm','Voir les '+(R.length-N)+' autres');mo.style.margin='8px auto 0';mo.onclick=()=>{mo.remove();R.slice(N).forEach(r=>w.appendChild(row(r)))};w.appendChild(mo)}
m.appendChild(w)}
function actHeat(m){
const T=today(),y=+T.slice(0,4),mo=+T.slice(5,7)-1,n=new Date(y,mo+1,0).getDate(),off=(new Date(y,mo,1).getDay()+6)%7,P2=q=>String(q).padStart(2,'0'),dd=i=>T.slice(0,8)+P2(i);
const sc=d=>{let a=0;const o=[];if((db.tr||{})[d]){a++;o.push('🛡️ Tournée')}
const tk=(db.tk||[]).filter(x=>x.f===d).length;if(tk){a+=tk;o.push('📌 '+tk+' tâche(s)')}
const ec=db.ec.filter(x=>x.date===d).length,ed=[...db.ec,...db.am].filter(x=>x.st==='done'&&x.dd===d).length;if(ec){a+=ec;o.push('⚠️ '+ec+' écart(s)')}if(ed){a+=ed;o.push('✔ '+ed+' clôturé(s)')}
const pr=(db.pr||[]).filter(x=>x.d===d).length;if(pr){a+=pr;o.push('💧 '+pr+' mesure(s)')}
const sm=simAll().filter(x=>x.st!=='plan'&&x.date===d).length;if(sm){a+=2*sm;o.push('🔁 simulation')}
const fm=fmAll().filter(x=>x.date===d).length;if(fm){a+=2*fm;o.push('🎓 formation')}
return {a,o}};
const sk=tourStreak(),ch=el('button','btn sm','🔥 '+sk+' j');ch.onclick=()=>badgeDlg();
m.appendChild(secH('🗓️ Mon mois en un coup d’œil',sk>=2?ch:null));
const wrap=el('div','ahw'),g=el('div','ah'),cap=el('div','ahc','Touchez un jour pour voir ce que vous avez fait.');
['L','M','M','J','V','S','D'].forEach(q=>g.appendChild(el('div','ahh',q)));
for(let i=0;i<off;i++)g.appendChild(el('div','ahe'));
for(let i=1;i<=n;i++){const d=dd(i),fu=d>T,w=okDay(d,MA),S_=fu?{a:0,o:[]}:sc(d),lv=!w&&!S_.a?'off':S_.a===0?'l0':S_.a<=1?'l1':S_.a<=3?'l2':S_.a<=6?'l3':'l4';
const b=el('button','ahd '+lv+(fu?' fu':'')+(d===T?' td':''),String(i));b.type='button';b.onclick=()=>{cap.textContent=frs(d)+' · '+(fu?'à venir':(!w&&!S_.a)?'jour de repos':S_.o.length?S_.o.join(' · '):'aucune activité enregistrée')};g.appendChild(b)}
wrap.append(g,cap);m.appendChild(wrap)}
function monthStrip(m){const t=today(),cm=t.slice(0,7),M=simMonth(),ck=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length,pd=REF.filter((_,i)=>nextPr(i).d<=t).length,late=simLate().length;
m.appendChild(secH('📅 Ce mois · '+MOIS[+t.slice(5,7)-1]));
const g=el('div','mstrip'),C=(ic,lb,val,pc,bad,v)=>{const c=el('button','mcell'+(bad?' bad':''));c.type='button';c.append(el('div','mi',ic+' '+lb),el('b',null,val));const b=el('div','mb'),f=el('i');f.style.width=Math.max(0,Math.min(100,pc))+'%';b.appendChild(f);c.appendChild(b);c.onclick=()=>goto_(v);return c};
g.appendChild(C('✅','Checklists',ck+' / '+CKN.length,CKN.length?100*ck/CKN.length:0,+t.slice(8)>=25&&ck<CKN.length,'ck'));
g.appendChild(C('🔁','Simulations',M.L.length?M.done.length+' / '+M.L.length:(late?late+' en retard':'—'),M.L.length?100*M.done.length/M.L.length:0,late>0&&!M.L.length||(M.todo.length&&+t.slice(8)>=25),'sim'));
g.appendChild(C('💧','Pression',pd?pd+' à faire':'✔ à jour',pd?35:100,pd>0&&REF.some((_,i)=>nextPr(i).d<t),'pr'));
m.appendChild(g)}
function viewUs(m){const u=useGet(),T=today(),GC=v=>['mat','cv','ins','det','pr','ck','ph','rq'].includes(v)?'#0e7490':['nt','dsh'].includes(v)?'#6d4ac9':'#d9480f';
const R=USEK.map(v=>({v,n:useScore(v,30,u),w:useScore(v,7,u)})),tot=R.reduce((s,a)=>s+a.n,0),act=R.filter(a=>a.n>0).sort((a,b)=>b.n-a.n),mx=Math.max(1,...R.map(a=>a.n));
const days=[];for(let i=13;i>=0;i--){const d=addD(T,-i);days.push([d,USEK.reduce((s,v)=>s+(((u[v]||{})[d])||0),0)])}
const dm=Math.max(1,...days.map(a=>a[1])),ad=new Set();USEK.forEach(v=>Object.entries(u[v]||{}).forEach(([d,n])=>{if(d>=addD(T,-29)&&n>0)ad.add(d)}));
const hero=el('div','ush'),hd=el('div','ush1');
const S3=(n,l)=>{const c=el('div','usst');c.append(el('b',null,String(n)),el('span',null,l));return c};
hd.append(S3(tot,'ouvertures'),S3(ad.size,'jours actifs'),S3(act[0]?(ICON[act[0].v]||'📄'):'—','favori'));hero.appendChild(hd);
const sp=el('div','ussp');days.forEach(([d,n],i)=>{const c=el('div','usc'),b=el('i');b.style.height=Math.max(n?14:4,Math.round(n/dm*100))+'%';if(i===13)b.classList.add('now');c.append(b,el('small',null,['D','L','M','M','J','V','S'][new Date(d+'T12:00:00').getDay()]));sp.appendChild(c)});
hero.append(el('div','usl','Activité · 14 derniers jours'),sp);m.appendChild(hero);
if(!tot){const e=el('div','usem');e.append(el('div',null,'🦅'),el('b',null,'Pas encore de données'),el('span',null,'استعمل التطبيق شي أيام وغادي تبان هنا الأقسام اللي كتعمر بزاف.'));m.appendChild(e)}
else{
m.appendChild(el('div','ush2','🏆 Les plus utilisées'));
const pod=el('div','uspod');act.slice(0,3).forEach((a,i)=>{const c=el('button','usp');c.type='button';c.style.setProperty('--c',GC(a.v));c.append(el('div','usmed',['🥇','🥈','🥉'][i]),el('div','usem2',ICON[a.v]||'📄'),el('b',null,NAMES[a.v]),el('span',null,a.n+' fois'));c.onclick=()=>goto_(a.v);pod.appendChild(c)});m.appendChild(pod);
if(act.length>3){m.appendChild(el('div','ush2','📚 Toutes les sections'));const L=el('div','usl2');act.slice(3).forEach((a,i)=>{const r=el('button','usr');r.type='button';r.style.setProperty('--c',GC(a.v));const ic=el('span','usi',ICON[a.v]||'📄'),mid=el('div','usm'),nm=el('div','usn',NAMES[a.v]),bw=el('div','usb'),bf=el('i');bf.style.width=Math.max(6,Math.round(a.n/mx*100))+'%';bw.appendChild(bf);mid.append(nm,bw);r.append(el('span','usk',String(i+4)),ic,mid,el('b','usv',String(a.n)));r.onclick=()=>goto_(a.v);L.appendChild(r)});m.appendChild(L)}
const un=R.filter(a=>!a.n);if(un.length){const dt=el('details','usd');dt.appendChild(el('summary',null,'💤 Pas encore ouvertes · '+un.length));const w=el('div','usch');un.forEach(a=>{const b=el('button','usq');b.type='button';b.textContent=(ICON[a.v]||'')+' '+NAMES[a.v];b.onclick=()=>goto_(a.v);w.appendChild(b)});dt.appendChild(w);m.appendChild(dt)}}
const on=favOn(),st=el('div','usset'),rw=el('div','usrow');rw.append(el('div',null,'⭐ Raccourcis sur l’Accueil'));const sw=el('button','ussw'+(on?' on':''));sw.type='button';sw.setAttribute('role','switch');sw.setAttribute('aria-checked',on?'true':'false');sw.appendChild(el('i'));sw.onclick=()=>{try{localStorage.setItem('oss-fav',on?'0':'1')}catch(_){}render()};rw.appendChild(sw);
const rs=el('button','usrs','🗑 Remettre les compteurs à zéro');rs.type='button';rs.onclick=()=>ask('Remettre à zéro les compteurs d’usage ?',()=>{try{localStorage.removeItem('oss-use')}catch(_){}render()},'Remettre');
st.append(rw,el('div','meta','Les données restent sur ce téléphone.'),rs);m.appendChild(st)}
const LQ={};
function autoSearch(m){
if(['us','dh','dsh','mh','sst'].includes(view)||m.querySelector('input[type=search]'))return;
const ls=[...m.querySelectorAll('.list')].filter(l=>l.children.length>=6);if(!ls.length)return;
const key=view+'|'+[...m.querySelectorAll('.chip.on,.tabs .on')].map(x=>x.textContent).join('/');
const bar=el('div','bar'),q=el('input'),cnt=el('div','sub');q.type='search';q.placeholder='🔎 Rechercher dans cette liste…';q.value=LQ[key]||'';bar.appendChild(q);cnt.style.display='none';
const wr=n=>new RegExp('(^|[^0-9])0*'+(+n)+'([^0-9]|$)');
const go=()=>{const v=q.value;LQ[key]=v;const T=nrm(v.trim()).split(/\s+/).filter(Boolean);let sh=0,tot=0;
ls.forEach(l=>[...l.children].forEach(c=>{tot++;if(!T.length){c.style.display='';sh++;return}const h=nrm(c.textContent);const ok=T.every(t=>/^\d+$/.test(t)?wr(t).test(h):h.includes(t));c.style.display=ok?'':'none';if(ok)sh++}));
cnt.style.display=T.length?'':'none';cnt.textContent=sh?sh+' résultat'+(sh>1?'s':'')+' sur '+tot:'Aucun résultat';};
q.oninput=go;ls[0].parentNode.insertBefore(bar,ls[0]);bar.after(cnt);go()}
function render(){
if(view==='td')view='dh';if(view==='mo')view='mh';try{useBump()}catch(_){}
$('#t').textContent=NAMES[view];{const ti=$('#ti');if(IC[view]&&view!=='ai'){ti.innerHTML=icoSvg(view)}else ti.textContent=ICON[view]||'📄'}{const h=fr(today());$('#hs').textContent=h[0].toUpperCase()+h.slice(1)}refR();
document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===(['mat','cv','ins','det','pr','ck','cz','hz','ph','rq'].includes(view)?'mh':['ec','am','pl','fi','fl','rp','tw','twd','pdp','scn','inc','mch','asp','sim','fm','ob'].includes(view)?'sst':view==='nt'?'dh':view)));
{const D=document.documentElement;D.dataset.view=view;D.style.setProperty('--wm','"'+(EMO[view]||ICON[view]||'📄')+'"');try{const hs=heroStat(view);if(hs){const sp=el('span','hst',hs);$('#hs').appendChild(sp)}}catch(_){}}
navBadges();document.documentElement.dataset.sec=['mat','cv','ins','det','pr','ck','cz','hz','ph','mh','rq'].includes(view)?'mh':['ec','am','pl','fi','fl','rp','sst','tw','twd','pdp','scn','inc','mch','asp','sim','fm','ob'].includes(view)?'sst':'dh';$('#mem').hidden=!mem;const m=$('#main');m.innerHTML='';m.classList.remove('in','rv');void m.offsetWidth;{const lv=LVL[view]==null?1:LVL[view];m.classList.add('in');if(lv<_pl)m.classList.add('rv');_pl=lv}lists();
$('#add').hidden=['fi','cz','rp','rq','ob','us','ia'].includes(view);
if(['mat','cv','ins','det','pr','ck'].includes(view)){const tb=el('div','tabs'),bb=el('button','chip','← MLCI');bb.onclick=()=>goto_('mh');tb.appendChild(bb);m.appendChild(tb)}
if(['ec','am','pl'].includes(view)){const tb=el('div','tabs'),bb=el('button','chip','← QHSE');bb.onclick=()=>goto_('sst');tb.appendChild(bb);m.appendChild(tb)}
if(!['dh','dsh','cz','fi','td','mh','sst','twd','pdp','scn','us'].includes(view))mascot(m,view);
if(['cz','fi','twd'].includes(view)&&mcOn()){const tp=ossyDetailTip(view);if(tp)m.appendChild(otipEl(tp[0],tp[1],1))}
ossyFloat();
{const sp=['ec','am','pl','mat','cv','pr','ck','nt','fl'].includes(view)?stripFor(view):null;if(sp)m.appendChild(sp)}
({ins:viewIns,sim:viewSim,fm:viewFm,ob:viewOb,asp:viewAsp,mch:viewMch,inc:viewInc,dsh:viewDsh,dh:viewHome,mh:viewMh,sst:viewSst,rp:viewRp,ph:viewPh,nt:viewNt,fl:viewFl,pr:viewPr,ck:viewCk,mat:viewMat,cv:viewCv,det:viewDet,pl:viewPl,cz:viewCz,hz:viewHz,fi:viewFi,ec:viewTr,am:viewTr,rq:viewRq,tw:viewTw,twd:viewTwd,pdp:viewPdp,scn:viewScn,us:viewUs,ia:viewIa})[view](m);try{autoSearch(m)}catch(_){}if(view==='dh')countUp(m);ringAnim(m);badgeCheck()}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{view=b.dataset.v;render();scrollTo(0,0)});
$('#add').onclick=()=>view==='scn'?scnStart():view==='pdp'?pdpForm():view==='ins'?insDlg():view==='det'?detAdd():view==='inc'?incForm():view==='mch'?mchForm():view==='asp'?aspForm():view==='sim'?simForm():view==='fm'?fmForm():['tw','twd'].includes(view)?twForm():['mat','ec','am'].includes(view)?(view==='mat'?matForm():trForm(view)):quickAdd();$('#sr').onclick=searchDlg;$('#oc').onclick=()=>ossyChat();
$('#bk').onclick=()=>backupDlg();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
(async()=>{
db=await load();
if(!db){db={mat:SEED.map(x=>Object.assign({},x)),ec:[],am:[],s:{ec:0,am:0}};save()}
try{if(!db.fabmig){let n=0;(db.mat||[]).forEach(x=>{if(x.d){const r=fabTxt(x.d);if(r&&r!==x.d){x.d=r;n++}}});db.fabmig=1;db._fabn=n}}catch(_){}
if(!WSC.main)Object.values(TWT).forEach(t=>{t.ref=''});
trashPurge();SY.busy=true;ensureIds();save().finally(()=>{SY.busy=false});csShow();setTimeout(()=>syncNow(),800);setTimeout(remCheck,1500);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
try{await Promise.race([OSI.load(),new Promise(r=>setTimeout(r,1500))])}catch(_){}
try{const sb=document.getElementById('spb');if(sb&&OSI.ok)sb.innerHTML='<img alt="" src="base.webp" style="width:100%;height:100%;object-fit:contain">'}catch(_){}
render();try{spReady()}catch(_){}
setTimeout(updAuto,7000);setTimeout(snapMaybe,5000);try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}document.addEventListener('visibilitychange',()=>{if(!document.hidden)updAuto()});
setTimeout(()=>{try{const sn=+LS.g('oss-seen')||0;if(!sn){LS.s('oss-seen',String(BUILD))}else if(sn<BUILD&&!$('#dlg').open){LS.s('oss-seen',String(BUILD));chgDlg()}}catch(_){}},6500);setTimeout(ossyBriefAuto,4200);
try{const lb=+LS.g('oss-lb')||0,cloud=!!sess()&&SY.st!=='err';if(!cloud&&Date.now()-lb>7*864e5&&db.ec.length+db.am.length>0){setTimeout(()=>{const js=JSON.stringify(db),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([js],{type:'application/json'}));a.download='hse-sauvegarde-auto-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();LS.s('oss-lb',String(Date.now()));toast('Sauvegarde automatique faite (fichier téléchargé)')},3000)}}catch(e){}})();
