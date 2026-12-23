/* ===== v228 : écart à la voix et photo analysée ===== */
/* Dans « Nouvel écart » : 🎙️ on parle (darija / français) ou 📷 on photographie, et l'IA remplit la fiche
   (quoi, zone, emplacement, priorité, cause 5M, action, responsable, échéance). Rien n'est enregistré sans « Enregistrer ».
   Voix : enregistrement converti en WAV 16 kHz → Gemini (comprend la darija). Sans Gemini : dictée Chrome → Groq. */
const VX={last:null};
const vxSys=()=>iaBase+' Tu remplis une fiche d’écart (non-conformité HSE) à partir d’une dictée vocale (darija marocaine, français ou mélange) ou d’une photo prise sur le terrain.'
+' Réponds UNIQUEMENT avec un objet JSON : {"transcription":"ce qui a été dit, mot à mot (vide pour une photo)","description":"description factuelle courte en français : quoi, où, quel danger","zone":"une valeur exacte de la liste des zones, ou vide","emplacement":"emplacement précis cité, ou vide","priorite":"1, 2 ou 3","cause":"une valeur exacte de la liste 5M, ou vide","action":"action corrective concrète en français","responsable":"nom cité, ou vide","echeance":"AAAA-MM-JJ ou vide","domaine":"SST ou Environnement"}.'
+' Zones : '+zl().join(', ')+'. Causes 5M : '+CAUSES.join(', ')+'. Aujourd’hui : '+today()+' ('+new Date().toLocaleDateString('fr-FR',{weekday:'long'})+') : convertis « demain », « lundi », « la semaine prochaine »… en date.'
+' Priorité : 1 = danger immédiat (blessure, incendie, issue bloquée), 2 = à traiter cette semaine, 3 = amélioration. Si rien n’est dit sur l’échéance : P1 → aujourd’hui ou demain, P2 → 7 jours, P3 → 30 jours. N’invente ni nom ni zone.';
function vxParse(t){t=String(t||'').replace(/```(json)?/g,'').trim();try{return JSON.parse(t)}catch(_){}const m=t.match(/\{[\s\S]*\}/);if(m){try{return JSON.parse(m[0])}catch(_){}}throw {status:0,msg:'réponse illisible'}}
async function vxGem(parts){const c=iaCfg(),key=iaKey(c,'gem');let m=c.gemm;if(!m){m=iaPick('gem',await iaModels('gem',key));c.gemm=m;iaSv(c)}
const b={systemInstruction:{parts:[{text:vxSys()}]},contents:[{role:'user',parts}],generationConfig:{temperature:.2,maxOutputTokens:4096,responseMimeType:'application/json'}};
const r=await iaUp('gem','/models/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(b)},key);
if(!r.ok){let s='';try{s=((await r.json()).error||{}).message||''}catch(_){}throw {status:r.status,msg:s.slice(0,120)}}
const j=await r.json(),cd=(j.candidates||[])[0];if(!cd)throw {status:0,msg:'réponse bloquée'};return vxParse((cd.content&&cd.content.parts||[]).map(x=>x.text||'').join(''))}
async function vxGroq(txt){const c=iaCfg(),key=iaKey(c,'groq');let m=c.groqm;if(!m){m=iaPick('groq',await iaModels('groq',key));c.groqm=m;iaSv(c)}
const a=vxParse(await iaCall('groq',key,m,vxSys(),'Dictée : '+txt,null,true));if(!a.transcription)a.transcription=txt;return a}
const vxB64=bl=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>ko(r.error);r.readAsDataURL(bl)});
/* enregistrement du téléphone (webm/opus…) → WAV mono 16 kHz, format que Gemini lit à coup sûr */
async function vxWav(bl){const AC=window.AudioContext||window.webkitAudioContext,ac=new AC();let buf;try{buf=await ac.decodeAudioData(await bl.arrayBuffer())}finally{try{ac.close()}catch(_){}}
const sr=16000,oc=new OfflineAudioContext(1,Math.max(1,Math.ceil(buf.duration*sr)),sr),s=oc.createBufferSource();s.buffer=buf;s.connect(oc.destination);s.start();const d=(await oc.startRendering()).getChannelData(0);
const v=new DataView(new ArrayBuffer(44+d.length*2)),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
w(0,'RIFF');v.setUint32(4,36+d.length*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,d.length*2,true);
for(let i=0;i<d.length;i++){const x=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,x<0?x*0x8000:x*0x7fff,true)}return new Blob([v],{type:'audio/wav'})}
/* résultat de l'IA → champs du formulaire */
function vxPre(a){const g=IAG_G[String(a.priorite||'').trim().charAt(0)]||'',e=String(a.echeance||'').slice(0,10);
return Object.fromEntries(Object.entries({desc:String(a.description||'').trim(),z:a.zone?iagZone(a.zone):'',loc:String(a.emplacement||'').trim(),g,cause:CAUSES.includes(a.cause)?a.cause:'',act:String(a.action||'').trim(),resp:String(a.responsable||'').trim(),ech:/^\d{4}-\d\d-\d\d$/.test(e)?e:'',dm:a.domaine==='Environnement'?'Environnement':''}).filter(([,v])=>v))}
/* garde ce qui est déjà tapé dans le formulaire ouvert (les champs de l'IA ne remplacent que les cases vides) */
function vxTyped(){const d=$('#dlg'),o={};if(!d)return o;const ta=d.querySelector('.fb textarea');if(ta&&ta.value.trim())o.desc=ta.value.trim();return o}
function vxFill(k,pre,a,photo){const af=pre&&pre._after,base=Object.assign({},pre||{});delete base._after;const typed=vxTyped(),ai=vxPre(a);
const v=Object.assign({},ai,base,typed);if(typed.desc&&ai.desc&&!typed.desc.includes(ai.desc))v.desc=typed.desc;if(photo&&!v.p1)v.p1=photo;
VX.last={tr:String(a.transcription||'').trim(),photo:!!photo,n:Object.keys(ai).length};if(af)v._after=af;trForm(k,null,v)}
function vxErr(e){if(e&&e.mic)return info('Micro refusé : autorisez le micro pour OSS dans les réglages de Chrome.');info(iaErr(e))}
function vxBar(k,pre){const d=$('#dlg'),h=d&&d.querySelector('h2');if(!h||d.querySelector('.vxb'))return;const c=iaCfg(),gem=!!iaKey(c,'gem'),groq=!!iaKey(c,'groq'),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const bx=el('div','vxb'),hd=el('div','vxh');hd.append(el('b',null,'✨ Remplir avec l’IA'),el('span','meta',bdx('هضر ولا صور، وOssy يعمر الخانات')));bx.appendChild(hd);
const row=el('div','vxr'),mic=el('button','btn vxm'),cam=el('button','btn vxp'),st=el('div','meta vxs');mic.type=cam.type='button';mic.innerHTML='🎙️ Dicter l’écart';cam.innerHTML='📷 Analyser une photo';row.append(mic,cam);bx.append(row,st);
if(VX.last){const L=VX.last,q=el('div','vxq',L.photo?'📷 Photo analysée':'🎙️ '+L.tr.slice(0,220)+(L.tr.length>220?'…':''));q.dir='auto';st.append(q,el('div',null,'✅ '+L.n+' case(s) remplie(s) : vérifiez puis Enregistrez.'));VX.last=null}
const busy=on=>{mic.disabled=cam.disabled=!!on;if(on)st.textContent='⏳ Ossy analyse…'};
if(!gem&&!groq){mic.onclick=cam.onclick=()=>info('Ajoutez d’abord une clé IA : Paramètres → Assistant IA.')}
else{
/* photo : Gemini (vision) */
const fi=el('input');fi.type='file';fi.accept='image/*';fi.setAttribute('capture','environment');fi.hidden=true;bx.appendChild(fi);
cam.onclick=()=>{if(!gem){info('L’analyse de photo demande Gemini : ajoutez-le dans Paramètres → Assistant IA.');return}fi.value='';fi.click()};
fi.onchange=async()=>{const f=fi.files&&fi.files[0];if(!f)return;busy(1);try{const [ph,ai]=await Promise.all([shrink(f),iaImg(f)]);
const a=await vxGem([{text:'Photo prise sur le terrain. Décris l’anomalie visible (danger, matériel, état), propose la priorité, la cause 5M et l’action corrective.'},{inline_data:{mime_type:'image/jpeg',data:ai.split(',')[1]}}]);vxFill(k,pre,a,ph)}catch(e){busy(0);st.textContent='';vxErr(e)}};
/* voix */
let rec=null,chunks=[],tm=null,t0=0,sr=null;
const stop=()=>{if(tm){clearInterval(tm);tm=null}if(rec&&rec.state!=='inactive')try{rec.stop()}catch(_){}if(sr)try{sr.stop()}catch(_){}};
const reset=()=>{mic.classList.remove('rec');mic.innerHTML='🎙️ Dicter l’écart';cam.disabled=false};
mic.onclick=async()=>{if(rec||sr){stop();return}
if(gem&&navigator.mediaDevices&&window.MediaRecorder){let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(_){vxErr({mic:1});return}
chunks=[];rec=new MediaRecorder(s);rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
rec.onstop=async()=>{s.getTracks().forEach(t=>t.stop());const mt=(rec.mimeType||'audio/webm').split(';')[0];rec=null;reset();const bl=new Blob(chunks,{type:mt});if(bl.size<800){st.textContent='Rien entendu : touchez 🎙️ et parlez.';return}
busy(1);try{let au=bl;try{au=await vxWav(bl)}catch(_){}const a=await vxGem([{text:'Dictée vocale d’un écart constaté sur le terrain. Transcris-la puis remplis la fiche.'},{inline_data:{mime_type:au.type||mt,data:await vxB64(au)}}]);vxFill(k,pre,a)}catch(e){busy(0);st.textContent='';vxErr(e)}};
rec.start();t0=Date.now();mic.classList.add('rec');cam.disabled=true;const tick=()=>{const n=Math.round((Date.now()-t0)/1000);mic.innerHTML='⏹ Terminer · 0:'+String(n).padStart(2,'0');if(n>=90)stop()};tick();tm=setInterval(tick,500);st.textContent=bdx('كنسمع… قول شنو لقيتي، فين، وشنو خاص يتدار. ملي تسالي ورك ⏹');return}
if(!SR||!groq){info('La dictée n’est pas disponible sur ce navigateur.');return}
if(!navigator.onLine){info('La dictée vocale demande internet.');return}
sr=new SR();sr.lang='ar-MA';sr.interimResults=false;sr.continuous=true;let txt='';sr.onresult=ev=>{txt=[...ev.results].map(r=>r[0].transcript).join(' ').trim();st.textContent='🎙️ '+txt};sr.onerror=()=>{};
sr.onend=async()=>{sr=null;reset();if(!txt){st.textContent='Rien entendu : touchez 🎙️ et parlez.';return}busy(1);try{vxFill(k,pre,await vxGroq(txt))}catch(e){busy(0);st.textContent='';vxErr(e)}};
try{sr.start();mic.classList.add('rec');mic.innerHTML='⏹ Terminer';cam.disabled=true;st.textContent=bdx('كنسمع…')}catch(_){sr=null}};
d.addEventListener('close',stop,{once:true})}
h.after(bx)}
trForm=(function(old){return function(k,x,pre){old(k,x,pre);try{if(k==='ec'&&!x)vxBar(k,pre)}catch(_){}}})(trForm);
