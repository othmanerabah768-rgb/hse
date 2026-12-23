/* ===== couleur d'accent ===== */
const ACS={Bleu:['#2383e2','#529cca'],Vert:['#17715a','#4cc2a0'],Orange:['#d9480f','#ff8a5b'],Violet:['#6b4fbb','#a58df0']};
function acApply(dk){const n=LS.g('oss-ac')||'Bleu',r=document.documentElement;if(thGet()==='sun'||n==='Bleu'){r.style.removeProperty('--acc')}else r.style.setProperty('--acc',(ACS[n]||ACS.Bleu)[dk?1:0])}
function acSet(n){LS.s('oss-ac',n);thApply()}
