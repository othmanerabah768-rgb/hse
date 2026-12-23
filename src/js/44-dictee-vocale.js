/* ===== dictée vocale ===== */
function micBox(ta){
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
const b=el('div','mic');let rec=null;
[['🎤 Français','fr-FR'],['🎤 عربية','ar-MA']].forEach(([l,lg])=>{const x=el('button','btn sm',l);x.type='button';
x.onclick=()=>{if(rec){try{rec.stop()}catch(e){}return}
if(!navigator.onLine){info('La dictée vocale demande internet.');return}
rec=new SR();rec.lang=lg;rec.interimResults=false;rec.continuous=false;x.classList.add('rec');x.textContent='⏹ Écoute…';
rec.onresult=ev=>{const s=[...ev.results].map(r=>r[0].transcript).join(' ').trim();if(s)ta.value=(ta.value?ta.value.trim()+' ':'')+s;ta.dispatchEvent(new Event('input'))};
rec.onerror=()=>{};rec.onend=()=>{rec=null;x.classList.remove('rec');x.textContent=l};try{rec.start()}catch(e){rec=null;x.classList.remove('rec');x.textContent=l}};b.appendChild(x)});
return b}
function emptyBox(msg,lab,fn){const d=el('div','empty');const o=el('div','oe');o.innerHTML=ossySvg('think','em'+Math.floor(Math.random()*1e5),false);d.append(o,el('span',null,msg));if(lab){const b=el('button','btn sm pri',lab);b.style.marginTop='10px';b.onclick=fn;d.appendChild(b)}return d}
function countUp(root){root.querySelectorAll('.kpi .n').forEach(n=>{const m=n.textContent.match(/^(\d+)(.*)$/);if(!m||+m[1]<2)return;const to=+m[1],suf=m[2],t0=performance.now();const f=now=>{const k=Math.min(1,(now-t0)/700);n.textContent=Math.round(to*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(f)};n.textContent='0'+suf;requestAnimationFrame(f)})}
