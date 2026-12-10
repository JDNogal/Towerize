// Medidor de la curva (9-dic): por ronda, el valor que sale, el oro ganado y gastado, la vida perdida y qué escuadrón se fuga.
// Se carga con eval dentro de la página (run_curva.js), después de bot4.js / bot_perfiles.js. Deja todo en window.CV.
// Valor = vida al salir × factor de valor_enemigos.md (FACV, por nombre del enemigo; élites, jefes y desconocidos ×1).
// Con «Reintentar», la ronda se vuelve a medir desde cero (se queda el último intento) y se cuenta en «int».
(function(){
 const W=window;W.CV={r:{}};
 const fac=t=>{if(W.FACK&&W.FACK[t]!=null)return W.FACK[t];const n=ET[t]&&ET[t].n;return (W.FACV&&n&&W.FACV[n])||1;};
 const ST=()=>{const s=S.st||{};return{gKill:s.gKill||0,gTile:s.gTile||0,gRel:s.gRel||0,gEv:s.gEv||0,gRound:s.gRound||0,gSell:s.gSell||0,spent:s.spent||0};};
 let cur=null,seen=new WeakSet(),prevEnd=null;
 const base=k=>String(k).replace(/_n[23]$/,'');
 // al empezar la oleada: ronda nueva (o reintento de la misma)
 const _sw=startWave;startWave=function(){const ph=S.phase;const r=_sw.apply(this,arguments);if(ph==='build'&&S.phase==='wave'){
   const old=CV.r[S.round];cur=CV.r[S.round]={r:S.round,int:(old?old.int:0)+1,gold0:Math.floor(S.gold),st0:prevEnd||(S.round===1?{gKill:0,gTile:0,gRel:0,gEv:0,gRound:0,gSell:0,spent:0}:ST()),hp0:S.hp,
    n:0,val:0,hp:0,sq:{},lk:{},lkN:0,lkHp:0,maxV:0,t:0,olf:S.olf||null};seen=new WeakSet();}return r;};
 // de qué escuadrón sale cada enemigo
 const _se=spawnEnemy;spawnEnemy=function(t,p,fo){const n0=S.enemies.length;const r=_se.apply(this,arguments);const e=S.enemies[S.enemies.length-1];
   if(e&&S.enemies.length>n0){e.sqk=fo&&p.sq&&p.sq[fo.sid]!=null?p.sq[fo.sid]:(/^qjefe_|boss/.test(t)?'(jefe)':'('+t+')');}return r;};
 // lo que llega al núcleo
 const _hl=hpLoss;hpLoss=function(n,en){if(cur&&en&&S.phase==='wave'){const k=en.sqk||(en.par&&en.par.sqk)||'(dentro:'+en.t+')';const q=cur.lk[k]=cur.lk[k]||{n:0,hp:0,t:{}};q.n++;q.hp+=n;q.t[en.t]=(q.t[en.t]||0)+1;cur.lkN++;cur.lkHp+=n;}return _hl.apply(this,arguments);};
 // cada paso: enemigos nuevos (también los que salen de dentro de otros) y máximo de vivos a la vez
 const _up=update;update=function(dt){const r=_up.apply(this,arguments);if(cur&&S.phase!=='build'){cur.t+=dt||0;let v=0;
   for(const e of S.enemies){const obj=ET[e.t]&&(ET[e.t].flag||ET[e.t].thrall);/* estandartes, tótems y soldados embelesados no son enemigos que lleguen */
    if(e.hp>0&&!obj)v++;if(!seen.has(e)){seen.add(e);if(obj)continue;const val=(e.max||e.hp||0)*fac(e.t);const k=e.sqk?base(e.sqk):'(dentro:'+e.t+')';
     const q=cur.sq[k]=cur.sq[k]||{n:0,val:0};q.n++;q.val+=val;cur.n++;cur.val+=val;cur.hp+=(e.max||e.hp||0);}}
   cur.maxV=Math.max(cur.maxV,v);}
  return r;};
 // fin de la oleada: oro y gasto acumulados
 const fin=()=>{if(!cur)return;const s=ST(),a=cur.st0;cur.oroBajas=s.gKill+s.gTile-a.gKill-a.gTile;cur.oroRonda=s.gRound-a.gRound;cur.oroOtros=s.gRel+s.gEv+s.gSell-a.gRel-a.gEv-a.gSell;
   cur.gastado=s.spent-a.spent;cur.hpPerd=cur.hp0-S.hp;cur.gold1=Math.floor(S.gold);cur.st1=s;delete cur.st0;prevEnd=s;cur.fin=S.phase;cur=null;};
 const _nr=nextRound;nextRound=function(){fin();return _nr.apply(this,arguments);};
 W.CVFIN=function(){if(cur)fin();};
 // tras un reintento el estado vuelve al de antes de la oleada: el gasto y el oro de referencia, también
 const _rw=retryWave;retryWave=function(){const k=cur&&cur.r;const r=_rw.apply(this,arguments);if(k&&CV.r[k]){prevEnd=CV.r[k].st0||prevEnd;}cur=null;return r;};
})();
