/* ===== v236 : Ossy filtre par responsable ===== */
/* « عطيني غاع les écarts لي انا هو responsable عليهن » : Ossy listait des écarts d'autres personnes,
   car l'outil « chercher » n'avait pas de filtre responsable et l'IA ne savait pas qui est « moi ».
   - chercher reçoit responsable : 'moi' (= le nom du profil) ou un nom (Personne N accepté) ;
   - le prompt dit qui est l'utilisateur et comment traduire « ana / dyali / 3liya / mes écarts ». */
function iagMe(){try{return String((typeof PROF==='object'&&PROF&&PROF.name)||'').trim()}catch(_){return ''}}
function iagRespMatch(resp,who){const r=nrm(resp);if(!r)return false;
 const T=nrm(who).split(/[^a-z0-9\u0600-\u06ff]+/).filter(w=>w.length>=3);if(!T.length)return false;
 if(r.includes(T.join(' ')))return true;
 return r.split(/\s*[·,;/&+]\s*|\s+et\s+/).some(p=>{const W=p.split(/\s+/);return T.every(t=>W.includes(t))||(T.length>1&&W.length===1&&W[0]===T[0])})}
(function(){const t=IAG_TOOLS.find(x=>x[0]==='chercher');if(!t)return;
 t[2].responsable=S_('Filtre responsable : « moi » pour l’utilisateur lui-même (ana, dyali, 3liya, mes écarts), sinon le nom ou « Personne N ». Facultatif.');
 t[1]+=' Pour « mes écarts / li ana responsable / dyali », mets responsable:"moi" et statut:"ouvert" sauf demande contraire.'})();
iagFind=(function(old){return function(a){a=Object.assign({},a||{});let who=String(a.responsable||'').trim();delete a.responsable;
 if(!who)return old(a);
 const me=/^(moi|me|myself|ana|انا|أنا|l.?utilisateur|utilisateur|user|je)$/i.test(who);
 if(me)who=iagMe();else{try{who=iagDeanon(who,iaCfg())}catch(_){}}
 if(!who)return {erreur:'nom de l’utilisateur inconnu (Paramètres → profil)'};
 const lim=Math.max(1,Math.min(40,+a.limite||15));
 const src=IAG_SRC[a.type];const all=src?src():[];const keep=new Set(all.filter(x=>iagRespMatch(x.resp||x.r||x.dem||'',who)));
 const save=IAG_SRC[a.type];IAG_SRC[a.type]=()=>all.filter(x=>keep.has(x));
 try{const r=old(Object.assign({},a,{limite:lim}));if(r&&!r.erreur)r.filtre_responsable=me?'l’utilisateur lui-même':who;return r}finally{IAG_SRC[a.type]=save}}})(iagFind);
iagSys=(function(old){return function(){const c=iaCfg(),me=iagMe();let n='';try{n=me?iagAnon(me,c):''}catch(_){n=me}
 return old.apply(this,arguments)+(n?' L’utilisateur s’appelle '+n+'.':'')+' Quand il parle de lui (« ana », « dyali », « 3liya / عليا », « li ana responsable », « mes écarts »), appelle chercher avec responsable:"moi" et ne liste QUE les éléments dont il est responsable ; ne mélange jamais avec ceux des autres. Indique le total et, pour chaque élément : id, zone, description courte, échéance (⚠️ si en retard). Si aucun : dis-le.'}})(iagSys);
