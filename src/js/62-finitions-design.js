/* ===== v207 : finitions design ===== */
/* texte arabe mêlé au français : chaque paragraphe prend le sens de sa première lettre.
   Jamais dans une zone déjà en arabe (dir=rtl, ex. leçons de l'Académie) : elle garde son sens. */
(function(){const AR=/[؀-ۿ]/;
const fix=root=>{if(!root||root.nodeType!==1)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode())){if(!AR.test(t.data))continue;const p=t.parentElement;if(!p||p.classList.contains('bdx')||p.hasAttribute('dir')||p.closest('svg,textarea,script,style'))continue;const cs=getComputedStyle(p);if(cs.direction==='rtl')continue;const d=cs.display;if(/^(block|list-item|inline-block)$/.test(d)&&!p.matches('button,label'))p.dir='auto';else p.classList.add('bdx')}};
let q=[],sch=0;const run=()=>{sch=0;const L=q;q=[];L.forEach(n=>{if(n.isConnected)fix(n.nodeType===3?n.parentElement:n)})};
try{new MutationObserver(ms=>{ms.forEach(m=>{if(m.type==='characterData')q.push(m.target);else m.addedNodes.forEach(n=>q.push(n))});if(!sch){sch=1;requestAnimationFrame(run)}}).observe(document.body,{childList:true,subtree:true,characterData:true});fix(document.body)}catch(_){}})();
/* Dashboard : chaque groupe se plie ; seuls les groupes du jour sont ouverts au départ */
function dshGroups(m){const OPEN=['à faire','suivi du mois'];
[...m.children].filter(c=>c.classList.contains('dgh')).forEach(h=>{
const nm=h.textContent.trim(),k='dg-'+nm.slice(0,18),sv=UI.get(k),body=[];
let n=h.nextElementSibling;while(n&&!n.classList.contains('dgh')&&n.tagName!=='BUTTON'){body.push(n);n=n.nextElementSibling}
if(!body.length)return;
h.classList.add('dgx');h.setAttribute('role','button');h.tabIndex=0;
const set=o=>{h.classList.toggle('shut',!o);h.setAttribute('aria-expanded',o?'true':'false');body.forEach(b=>b.classList.toggle('dgoff',!o))};
set(sv==null?OPEN.some(o=>nm.toLowerCase().includes(o)):sv==='1');
h.onclick=()=>{const o=h.classList.contains('shut');set(o);UI.set(k,o?'1':'0')};
h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();h.onclick()}}})}
{const _vd=viewDsh;viewDsh=function(m){_vd(m);try{dshGroups(m)}catch(_){}}}
