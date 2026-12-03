// ==================== wip · Oleadas fijas en las partidas 1-3 de cada era (Nogal, 3-dic-2026) ====================
// En las 3 partidas de historia de cada era, las rondas 1-15 son siempre las mismas (OLF, en data/oleadas_fijas_datos.js; salen de la
// propuesta 1 de notas/claude/oleadas_fijas*.md). Entre partidas solo cambia la formación (F1/F2, al azar). Desde la ronda 16 y desde
// la partida 4, el generador de siempre (waveSquads).
// Cada bloque dice qué escuadrón, cuántos de cada Nv, por qué salida (principal / otra / cualquiera), si sale a la vez que el anterior,
// si va con respiro antes y si es un enjambre (sus escuadrones salen espaciados a lo largo de la oleada).
// La élite va con su escolta (escuadrón qelite_*) en lugar de las élites sueltas de ELITES; el jefe de la ronda 15 sale como siempre
// (makePortals con su escuadrón qjefe_*), y es el de la partida, no el Grupo de élites (storyBoss en jefes.js).
const OLFRESP=5,OLFSW=7;/* segundos de un respiro (×1 o ×2) y entre escuadrones de un enjambre */
function olfKey(){if(typeof S==='undefined'||!S||S.tut||typeof OLF==='undefined')return null;const era=S.era===2?2:1,n=era===2?(STO.bb||0):(STO.p||0);if(n>=3)return null;const k=era+'-'+(n+1);return OLF[k]?k:null;}
// oro: las oleadas fijas siguen una curva más floja (menos enemigos), pero el oro de cada ronda es el mismo que con el generador de la v366
// (Nogal, 3-dic). Multiplicador del oro por enemigo en cada ronda (1-14; la 15 y desde la 16, ×1), medido matando toda la oleada
// (media de 12 partidas de la v366 / media de 3 de la oleada fija).
const OLFORO={"1-1":{"1":1,"2":1.25,"3":0.7,"4":1,"5":1,"6":0.95,"7":1.1,"8":1.1,"9":1.25,"10":1.3,"11":1.25,"12":1.3,"13":1.5,"14":1.45},"1-2":{"1":1.05,"2":1.45,"3":0.85,"4":1,"5":1.1,"6":1.15,"7":1.25,"8":1.1,"9":1.3,"10":1.35,"11":1.25,"12":1.2,"13":1.35,"14":1.3},"1-3":{"1":0.85,"2":1.45,"3":0.7,"4":0.95,"5":1.2,"6":1.15,"7":1.2,"8":1.1,"9":1.25,"10":1.3,"11":1.3,"12":1.2,"13":1.35,"14":1.25},"2-1":{"1":0.95,"2":1,"3":1.05,"4":1.2,"5":1.2,"6":1.15,"7":1.05,"8":1,"9":1.2,"10":1.2,"11":1.3,"12":1.3,"13":1.45,"14":1.35},"2-2":{"1":0.9,"2":1.15,"3":1.1,"4":1,"5":0.95,"6":1.25,"7":1.1,"8":1.1,"9":1.2,"10":1.3,"11":1.15,"12":1.4,"13":1.45,"14":1.45},"2-3":{"1":0.75,"2":1.05,"3":0.9,"4":1.15,"5":1.05,"6":1.35,"7":1.05,"8":1.1,"9":1.15,"10":1.2,"11":1.25,"12":1.3,"13":1.4,"14":1.3}};
function olfOro(){const k=olfKey();return k&&OLFORO[k]&&OLFORO[k][S.round]||1;}
function olfRonda(r){const k=olfKey();return k&&OLF[k][r]||null;}
// los escuadrones que solo están para las oleadas fijas (élites con escolta, versiones pequeña y grande) no se sortean en las demás partidas
for(const k in SQUADS)if(/^qelite_|_(pq|gr)$/.test(k))SQUADS[k].fija=1;
// la versión Nv n de un escuadrón (si no existe o está apagada, la de nivel más bajo que haya)
function olfVer(k,n){const ok=x=>SQUADS[x]&&!SQUADS[x].off;for(let i=n;i>=2;i--){const v=k+'_n'+i;if(ok(v)&&SQUADS[v].de===k)return v;}return ok(k)?k:null;}
// lo que tarda en salir un escuadrón por su portal (filas de la formación a la velocidad del más lento, más el hueco de detrás)
function olfDur(key){const q=SQUADS[key],f=SQF[key];let sp=99;for(const t in q.m)if(ET[t])sp=Math.min(sp,ET[t].sp);if(!(sp<99))sp=1;
 const rows=f&&f[0]?Math.max(0,...f[0].map(s=>+s[1]||0)):Object.values(q.m).reduce((a,b)=>a+b,0)/2;return rows*(q.t5?1:SQROW)/sp+SQGAP*Math.max(1,1/sp)+.5;}
const OLFLOG={sin:new Set()};
{const _mp=makePortals;makePortals=function(boss){
 const W=S&&!S.tut?olfRonda(S.round):null;if(!W)return _mp.apply(this,arguments);
 // 1) los bloques, con cada escuadrón ya en su versión (Nv 1/2/3 repartidos dentro del bloque)
 const items=[];
 for(const[k,n1,n2,n3,s,w,p,sw,E]of W[1]){if(/^qjefe_/.test(k))continue;/* el jefe lo pone makePortals con su escolta */
  const L=[];[n1,n2,n3].forEach((n,i)=>{const vk=olfVer(k,i+1);if(!vk){if(n)OLFLOG.sin.add(k);return;}for(let j=0;j<n;j++)L.push([vk,(j+.5)/n,i]);});
  L.sort((a,b)=>a[1]-b[1]||a[2]-b[2]);if(L.length)items.push({k,s,w,p,sw,E,keys:L.map(x=>x[0])});}
 const flat=items.flatMap(it=>it.keys);
 // 2) los portales, como siempre (cuántos se abren según la cantidad de enemigos), sin las élites sueltas de ELITES
 const ws=waveSquads,e0=ELITES[S.round];waveSquads=()=>flat.slice();delete ELITES[S.round];
 try{_mp.apply(this,arguments);}finally{waveSquads=ws;if(e0)ELITES[S.round]=e0;}
 const ends=new Set(S.ends.map(e=>e.x+','+e.y));let N=S.portals.filter(q=>ends.has(q.x+','+q.y));if(!N.length)N=S.portals.slice(0,1);
 // con bloques «por la otra salida», al menos dos portales si el camino tiene dos extremos
 if(items.some(it=>it.s==='O')&&N.length<2){const e=S.ends.find(e=>!N.some(q=>q.x===e.x&&q.y===e.y));if(e){const q={x:e.x,y:e.y,dir:e.dir||[0,0],split:e.split||null,si:0,ln:0,plan:{norm:0,fast:0,tank:0,custodian:0,mini:0,elite:0,boss:0},q:[],t:0};S.portals.push(q);N.push(q);}}
 for(const q of S.portals){(q.sqm||[]).forEach(m=>{for(const t in m)q.plan[t]-=m[t];});q.sq=[];q.sqm=[];q.sqt=[];q.olw=[];}
 // 3) el orden en el tiempo: cada bloque empieza cuando acaba el anterior (o a la vez), con su respiro; los enjambres, espaciados.
 //    Los escuadrones de un bloque se reparten entre los portales de su salida, empezando siempre por el principal (así los combos,
 //    como el Atajo con lo que va detrás, salen por el mismo sitio). «Otra salida» = un portal reservado; «cualquiera» = todos.
 const oth=N.length>1&&items.some(it=>it.s==='O')?[N[N.length-1]]:[],GP=N.filter(q=>!oth.includes(q));let T=0,prevS=0;const ent=[];
 for(const it of items){const st=it.w?prevS:T+(it.p||0)*OLFRESP;let G=it.s==='O'&&oth.length?oth:it.s==='C'?N:GP;if(it.s==='C'){const r0=Math.floor(Math.random()*G.length);G=G.slice(r0).concat(G.slice(0,r0));}
  const pc=new Map();let end=st;it.keys.forEach((key,j)=>{const q=G[j%G.length],d=olfDur(key),t0=it.sw?st+j*OLFSW:(pc.has(q)?pc.get(q):st);ent.push({q,key,t:t0,o:ent.length});
   if(!it.sw){pc.set(q,t0+d);end=Math.max(end,t0+d);}else if(!j)end=st+d;});
  T=it.w?Math.max(T,end):end;prevS=st;}
 // 4) a cada portal, sus escuadrones en orden y la espera antes de cada uno
 for(const q of N){let c=0;for(const e of ent.filter(e=>e.q===q).sort((a,b)=>a.t-b.t||a.o-b.o)){const m=Object.assign({},SQUADS[e.key].m);
  q.sq.push(e.key);q.sqm.push(m);q.sqt.push(0);q.olw.push(Math.max(0,e.t-c));for(const t in m)q.plan[t]=(q.plan[t]||0)+m[t];c=Math.max(c,e.t)+olfDur(e.key);}}
 S.portals=S.portals.filter(q=>q.sq.length||q.bsq||Object.values(q.plan).some(v=>v>0));/* sin portales vacíos */
 S.olf=olfKey();if(OLFLOG.sin.size)console.warn('Oleadas fijas: escuadrones que no se pueden usar (apagados o sin datos):',[...OLFLOG.sin].join(', '));};}
// la espera va en la formación del primer enemigo de cada escuadrón (update.js la respeta antes de sacarlo)
{const _bq=baseQueue;baseQueue=function(p,qf){const q=_bq.apply(this,arguments);if(qf&&p.olw){const seen={};for(const f of qf)if(f&&f.sid!=null&&!seen[f.sid]){seen[f.sid]=1;const w=p.olw[f.sid];if(w>0)f.w=w;}}return q;};}
