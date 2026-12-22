/* ===== v207 : finitions design ===== */
/* texte arabe mêlé au français : chaque paragraphe prend le sens de sa première lettre.
   Jamais dans une zone déjà en arabe (dir=rtl, ex. leçons de l'Académie) : elle garde son sens. */
(function(){const AR=/[؀-ۿ]/;
/* v250 : « auto » prend le sens de la 1re lettre : une phrase darija qui commence par un mot français s'affichait à l'envers.
   Maintenant un paragraphe surtout en arabe passe en rtl (les mots latins restent groupés), sinon auto ; recalculé si le texte change.
   Les zones déjà en arabe (dir=rtl posé par l'app, ex. Académie) et les sens fixés à la main (rtl/ltr) ne sont pas touchés. */
const ARG=/[\u0600-\u06FF]/g,LTG=/[A-Za-z\u00C0-\u024F]/g,arMost=x=>{const a=(x.match(ARG)||[]).length,l=(x.match(LTG)||[]).length;return a>=3&&a>=l*.5};
const fix=root=>{if(!root||root.nodeType!==1)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode())){const p=t.parentElement;if(!AR.test(t.data)&&!(p&&p.hasAttribute('data-bdr')))continue;if(!p||p.classList.contains('bdx')||p.closest('svg,textarea,script,style,input,select'))continue;
 const dv=p.getAttribute('dir'),mine=p.hasAttribute('data-bdr');if(dv&&dv!=='auto'&&!mine)continue;if(p.parentElement&&p.parentElement.closest('[dir="rtl"]:not([data-bdr])'))continue;
 const cs=getComputedStyle(p);if(!dv&&cs.direction==='rtl')continue;const d=cs.display;
 if(/^(block|list-item|inline-block)$/.test(d)&&!p.matches('button,label')){const nd=arMost(p.textContent)?'rtl':'auto';if(dv!==nd)p.dir=nd;if(!mine)p.setAttribute('data-bdr','')}else if(!dv)p.classList.add('bdx')}};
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
