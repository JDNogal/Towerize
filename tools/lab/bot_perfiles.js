// Bot con perfiles de jugador (se inyecta en la página, como bot4.js). Encargo: claude/bots_perfiles.md
// window.BOTP.play({perfil:'nogal', hero, rounds, seed, ...}) -> resultado
// Perfil «nogal» (cuestionario de Nogal, 23-nov): pocas torres (4/7/11 en las rondas 5/10/15), dos zonas (una lejos y otra
// cerca del núcleo), primer Nv 4 en las rondas 6-9 en su torre principal y el resto a Nv 1 hasta que sobre oro; mazo con
// soldados lo primero; piezas hacia cofres y eventos; banderas y héroe hacia donde se acumulan o se escapan los enemigos;
// activas en oleadas duras; gasta todos los reintentos. Especializaciones y eventos: va rotando (para medir).
(function(){
const R=()=>Math.random();
const pick=a=>a[Math.floor(R()*a.length)];
const hsh=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};
const own=()=>S.list.filter(t=>!TW[t.type].uniq);
const isU=k=>!!TW[k].unit,isSup=k=>!!TW[k].support,isDmg=k=>!isU(k)&&!isSup(k)&&!TW[k].uniq;
const isArea=k=>{const T=TW[k];return !!(T.splash||T.puddle||T.cone||T.zap||T.sonic||T.augur);};
const isCtrl=k=>{const T=TW[k];return !!(T.slow||T.sonic||k==='acid'||k==='nano');};
const hitsAir=k=>!TW[k].ground&&!TW[k].unit;
// ---- medidas del mapa ----
function maxF(){let m=1;for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(S.cells[y][x]!==2)continue;const v=S.field&&S.field[y]&&S.field[y][x];if(v>m&&v<1e9)m=v;}return m;}
const fOf=(x,y)=>{const v=S.field&&S.field[y]&&S.field[y][x];return v<1e9?v:0;};
function pcells(x,y,rg){const out=[],r=Math.ceil(rg);for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++){if(!inb(xx,yy)||S.cells[yy][xx]!==2)continue;if(Math.hypot(xx-x,yy-y)<=rg)out.push([xx,yy]);}return out;}
function spots(){const out=[];for(let ky=0;ky<NC;ky++)for(let kx=0;kx<NC;kx++){if(S.cc[ky][kx]!==1)continue;const x=kx*K+KC,y=ky*K+KC;if(S.occ[x+','+y])continue;out.push({x,y});}return out;}
const rgOf=t=>{try{return stats(t).range;}catch(e){return TW[t.type].range;}};
// torres de daño que cubren una celda
const dCover=(x,y)=>{let n=0;for(const t of own())if(isDmg(t.type)&&Math.hypot(t.x-x,t.y-y)<=rgOf(t))n+=t===mainOf(0)?2:1;return n;};
// ---- torre principal (la que sube a Nv 4) ----
function mainOf(i){const m=(S.botM||[])[i];return m&&S.list.includes(m)?m:null;}
// Nogal (3-dic): «suelo subir pronto a Nv 4 una de soldados», normalmente la segunda: primero la de daño principal y luego una de
// soldados, para que pare el grueso (a Nv 1 los matan y, mientras reviven, pasa el 90 %). Después, las demás.
const uMain=()=>own().some(t=>isU(t.type)&&!t.merc&&!t.summ);
function nMains(cfg){const m0=mainOf(0);cfg=cfg||{};
 if(cfg.mono)return S.round>=3?(S.botM||[]).length:0; // monotorre: todas las copias de su torre, a Nv 4 en cuanto pueda
 if(cfg.novato)return 0; // novato: nunca especializa
 if(S.botSabe&&!cfg.experto){if(S.round<3)return 0;if(ZFON()&&S.round<8&&!zonaFuerte()&&window.ZF_P0E)return 0;let cap=S.round>=10?4:S.round>=8?3:S.round>=6?2:1;if(ZFON()&&S.round<8&&!zonaFuerte())cap=1; // 10-dic, Nogal: la 1.ª Nv 4 sale en la zona de aguante; las demás, en la fuerte
 // 9-dic noche, Nogal: unas 4 a Nv 4 en la r15 (no 6), mejor con habilidades // 9-dic, Nogal: 1.er Nv 4 en la 6-7 como mucho y luego casi uno por ronda → la principal se elige en la 3
let n=1;while(n<cap&&full4(mainOf(n-1)))n++;return n;} // 9-dic, Nogal: Nv 4 + 1 habilidad y a la siguiente
 if(cfg.experto)return S.round>=12?4:S.round>=9?3:S.round>=5?(uMain()&&full4(m0)?2:1):0; // experto: primer Nv 4 desde la 5, soldados enseguida, 3.º en la 9 y 4.º en la 12
 return S.round>=14?3:S.round>=10?2:S.round>=6?(uMain()&&full4(m0)?2:1):0;} // Nogal: primer Nv 4 en las rondas 6-9; luego, ya, el de soldados; los demás según sobre
function chooseMain(i){S.botM=S.botM||[];if(mainOf(i))return mainOf(i);const taken=new Set(S.botM.filter(Boolean));
 if(i===1){const u=own().filter(t=>isU(t.type)&&!t.merc&&!t.summ&&!taken.has(t)).sort((a,b)=>(a.zone==='E'?0:1)-(b.zone==='E'?0:1)||(a.zone==='A'?0:1)-(b.zone==='A'?0:1)||b.lvl-a.lvl);const espU=ZFON()&&zonaFuerte()&&S.round<12&&(S.deck||[]).some(k=>TW[k]&&isU(k));if(u.length&&!(espU&&u[0].zone!=='E')){S.botM[1]=u[0];return u[0];}if(espU)return null;}
 let c=own().filter(t=>isDmg(t.type)&&!taken.has(t)&&!(S.botSabe&&t.zone==='N'));
 if(ZFON()&&zonaFuerte()&&(i>0||window.ZF_P0E)){const ce=c.filter(t=>t.zone==='E');if(ce.length)c=ce.sort((a,b)=>espSpot(b)-espSpot(a));else if(S.round<10)return null;}
 if(!c.length)return null;
 // la que más daño lleva hecho; la 2.ª, a ser posible de la zona de cerca del núcleo
 const eco=t=>{if(ZFON()&&t.zone==='E'&&espSpot(t))return 1e3;if(!S.botSabe)return 1;const b=S.buff&&S.buff[t.y]&&S.buff[t.y][t.x];if(!b||!BF[b])return 1;const k=bkey(b);return k==='tal'?(BF[b].sup?1.8:1.5):k==='gold'?(BF[b].sup?1.6:1.35):1;};
 c.sort((a,b)=>((b.dmgT||1)*eco(b)+(i===1&&b.zone==='B'?1e5:0))-((a.dmgT||1)*eco(a)+(i===1&&a.zone==='B'?1e5:0)));S.botM[i]=c[0];return c[0];}
// Nogal (3-dic): «subir a Nv 4» es Nv 4 y al menos el primer nivel de cada habilidad (si no, no se nota)
// Con el cuestionario «Orden de habilidades» (window.BOTAB = {torre_espec: {ord:[ids], n}}): solo las n primeras de su orden cuentan
// para «Nv 4» y se compran en ese orden; las demás, cuando sobre oro. Sin respuesta: el primer nivel de todas.
function abList(t){const ids=(typeof abIds==='function'?abIds(t):SPECS[t.type][t.spec].ab).slice(),P=window.BOTAB&&window.BOTAB[t.type+(t.spec?'_'+t.spec:'')];
 if((!P||!Array.isArray(P.ord))&&S.botSabe&&window.SINH&&t.spec)return SINH.ordenHab(t,ids).slice(0,1); // 9-dic, Nogal: Nv 4 + la habilidad más importante y a la siguiente torre
 if(!P||!Array.isArray(P.ord))return ids;const o=P.ord.filter(i=>ids.includes(i)).concat(ids.filter(i=>!P.ord.includes(i)));return P.n?o.slice(0,P.n):o;}
function ab0(t){if(!(t.lvl>=4&&t.spec&&SPECS[t.type]&&SPECS[t.type][t.spec]))return null;for(const id of abList(t)){if((t.ab[id]||0)>0||!AB[id]||(typeof abReq==='function'&&abReq(t,id)))continue;return id;}return null;}
const full4=t=>t&&t.lvl>=4&&!ab0(t);
// siguiente paso hacia Nv 4 (o sus habilidades) de una torre: {c, f}
function stepOf(t,cfg){const T=TW[t.type];if(t.lvl<3)return{c:upCost(T,t.lvl+1),f:()=>upgrade(t)};
 if(t.lvl===3&&SPECS[t.type]){const sp=specFor(t,cfg);return{c:upCost(T,4),f:()=>chooseSpec(t,sp),spec:sp};}
 if(t.lvl===4&&t.spec){const a0=ab0(t);if(a0)return{c:typeof tCost==='function'?tCost(t,AB[a0].ranks[0].c):AB[a0].ranks[0].c,f:()=>buyAb(t,a0)};let b=null;for(const id of SPECS[t.type][t.spec].ab){const rk=t.ab[id]||0;if(rk>=AB[id].ranks.length||(typeof abReq==='function'&&abReq(t,id)))continue;const c=AB[id].ranks[rk].c;
  if(S.botSabe&&window.SINH){const v=SINH.valorHab(t,id)*(rk?.6:1)/c;if(!b||v>b.v)b={v,c:typeof tCost==='function'?tCost(t,c):c,f:()=>buyAb(t,id)};}else if(!b||c<b.c)b={c,f:()=>buyAb(t,id)};}return b;}
 return null;}
// Nogal: «molaría que el bot pruebe todas» → rota la especialización según la semilla y la torre
function specFor(t,cfg){if(S.botSabe&&!cfg.mono)return specV2(t);const ks=Object.keys(SPECS[t.type]);if(cfg.spec&&cfg.spec[t.type])return cfg.spec[t.type];return ks[(hsh(t.type)+(cfg.seed|0)+(cfg.mono?0:(S.botM||[]).indexOf(t)+1))%ks.length];} // monotorre: la misma especialización en todas sus copias
// ---- cuántas torres: 4 / 7 / 11 en las rondas 5 / 10 / 15 (novato 6 / 11 / 16) ----
function tgtN(cfg){const pts=cfg.ntor||(S.botSabe&&!cfg.mono?[[2,3],[5,5],[10,6],[15,7]]:[[1,2],[5,4],[10,7],[15,11]]),r=S.round;if(r<=pts[0][0])return pts[0][1];
 for(let i=1;i<pts.length;i++)if(r<=pts[i][0]){const[a,va]=pts[i-1],[b,vb]=pts[i];return Math.round(va+(vb-va)*(r-a)/(b-a));}
 const[a,va]=pts[pts.length-2],[b,vb]=pts[pts.length-1];return Math.round(vb+(vb-va)/(b-a)*(r-b));}
// ---- qué construir (de su mazo) ----
function nextWaveAir(){let n=0,a=0;try{for(const p of S.portals)for(const t of baseQueue(p)){if(t==='|'||!ET[t])continue;n++;if(ET[t].fly)a++;}}catch(e){}return n?a/n:0;}
function whatBuild(cfg){if(S.botSabe&&!cfg.mono&&!cfg.novato&&window.SIN)return whatBuildV2(cfg);const deck=(S.deck||[]).filter(k=>TW[k]&&!TW[k].uniq);if(!deck.length)return null;const o=own(),cnt={};for(const t of o)cnt[t.type]=(cnt[t.type]||0)+1;
 if(cfg.novato)return{k:pick(deck),zone:'B',alt:1}; // novato: lo que le toque del mazo, cerca del núcleo
 const zone=zoneFor();
 if(cfg.mono){ // monotorre: su torre + un apoyo (Altar/Dron) + soldados (como mucho uno por zona)
  const mk=S.botMono,nm=cnt[mk]||0,us=deck.filter(isU),sp=deck.filter(isSup);
  const zu=o.filter(t=>t.zone===zone&&isU(t.type)).length,nu=o.filter(t=>isU(t.type)).length;
  if(us.length&&!zu&&nu<2&&nm>=(nu?3:1))return{k:us[0],zone,alt:1};
  if(sp.length&&nm>=2&&!o.some(t=>isSup(t.type)))return{k:sp[0],zone:(mainOf(0)&&mainOf(0).zone)||'A',alt:1};
  if(mk&&deck.includes(mk))return{k:mk,zone,ord:[mk]};}const zu=o.filter(t=>t.zone===zone&&isU(t.type)).length;
 // soldados en cada zona (para parar a los enemigos y que la principal les pegue)
 const air=nextWaveAir(),zd=o.filter(t=>t.zone===zone&&isDmg(t.type)).length;
 const us=deck.filter(isU);if(us.length&&!zu&&zd>=1&&o.length>=(zone==='A'?1:4)&&air<.35)return{k:us[0],zone,alt:1};
 // apoyo (Altar o Dron) junto a la principal, una vez la haya
 const sp=deck.filter(isSup);if(sp.length&&mainOf(0)&&!o.some(t=>isSup(t.type))&&o.length>=4)return{k:sp[0],zone:mainOf(0).zone||'A',alt:1};let dk=deck.filter(isDmg);if(!dk.length)dk=deck;
 // «apostar por 2-3 torres»: de las de daño, las 2-3 que mejor rinden (daño por oro invertido), y la principal la primera
 // de las que ya rinden, la que mejor; pero cubriendo antes los huecos (área y un objetivo, los tres tipos de daño, control)
 // y sin pasar de 2-3 tipos de torre de daño («apostar por 2-3 torres»)
 const perf=k=>{let d=0,inv=0;for(const t of o)if(t.type===k){d+=t.dmgT||0;inv+=t.inv||TW[k].cost;}return inv?d/inv:0;};
 const bd=o.filter(t=>isDmg(t.type)).map(t=>t.type),bset=new Set(bd),dts=new Set(bd.map(k=>TW[k].dt));
 const pv=[...bset].map(perf),avg=pv.length?pv.reduce((a,b)=>a+b,0)/pv.length:0,mt=mainOf(0)&&mainOf(0).type;
 const sc=k=>{let s=(k===mt?3:0)-(cnt[k]||0)*1.5;
  if(isArea(k)&&!bd.some(isArea))s+=8;if(!isArea(k)&&!bd.some(x=>!isArea(x)))s+=6;if(!dts.has(TW[k].dt))s+=6;if(isCtrl(k)&&!bd.some(isCtrl)&&o.length>=(cfg.experto?2:3))s+=cfg.experto?12:5;
  if(bset.has(k)&&avg)s+=2*perf(k)/avg;if(bset.size>=3&&!bset.has(k))s-=6;
  if(air>.25&&!hitsAir(k))s-=8+air*20;if(air>.25&&hitsAir(k))s+=2+air*10;return s+R();};
 return{k:dk.slice().sort((a,b)=>sc(b)-sc(a))[0],zone,ord:dk.slice().sort((a,b)=>sc(b)-sc(a))};}
// ---- zonas: A lejos del núcleo (la primera) y B cerca del núcleo (para lo que se escapa) ----
function zoneFor(){const o=own();if(o.length<2)return'A';const a=o.filter(t=>t.zone==='A').length,b=o.filter(t=>t.zone==='B').length;return b<Math.round((a+b+1)*.4)?'B':'A';}
function band(z,f,mf){const r=f/mf;return z==='B'?(r<=.4?1:.2):(r>=.35&&r<=.92?1:r>.92?.5:.2);}
const BADB={nido:['rng','rng+'],bunker:['spd','spd+'],monk:['spd','spd+'],robots:['spd','spd+']}; // casillas que empeoran (pendientes › Equilibrio)
function spotScore(q,k,zone,mf,air){const T=TW[k],rg=T.range;let s=0;
 if(isSup(k)){for(const t of own())if(isDmg(t.type)&&Math.hypot(t.x-q.x,t.y-q.y)<=rg)s+=t===mainOf(0)?60:25;return s?s+pcells(q.x,q.y,rg).length*.05:0;}
 const pc=pcells(q.x,q.y,rg);if(!pc.length)return 0;for(const[x,y]of pc)s+=S.botSabe?zw(zone,x,y,mf):band(zone,fOf(x,y),mf);
 if(S.botSabe&&isCtrl(k)){let c=0;for(const[x,y]of pc)c+=Math.min(3,dCover(x,y));s+=c*.8;} // el control, en medio de donde disparan las demás
 if(!hitsAir(k)&&air>.25)s*=.8;
 const b=S.buff&&S.buff[q.y]&&S.buff[q.y][q.x];if(b&&BF[b]&&b!=='cur'&&!(BADB[k]||[]).includes(b)){
  if(S.botSabe&&bkey(b)==='gold'){ // 9-dic, Nogal: la economía es prioritaria → Codicia solo para torres buenas matando (si no, no tiene sentido)
   const mata=isDmg(k)&&!isCtrl(k)&&(rolT(k,'rapida')||rolT(k,'area')||(mainOf(0)&&mainOf(0).type===k));s*=mata?(BF[b].sup?2.2:1.8):.7;}
  else if(S.botSabe&&bkey(b)==='tal'&&isDmg(k)&&own().filter(t=>isDmg(t.type)).length<=4)s*=BF[b].sup?2:1.7; // Taller: la que va a ser principal (Nv 4 más barato)
  else s*=1.3;}
 for(const t of own()){const d=Math.hypot(t.x-q.x,t.y-q.y);if(t.zone===zone&&d<=3*K)s+=6;if(isSup(t.type)&&d<=rgOf(t))s+=15;}
 if(isU(k))s+=Math.min(30,dCoverArea(pc)*.5);
 return s;}
const dCoverArea=pc=>{let n=0;for(const[x,y]of pc)n+=dCover(x,y)>0?1:0;return n;};
function build1(k,zone,mf,air){const T=TW[k],c=S.half?Math.ceil(T.cost/2):T.cost;if(S.gold<c)return 0;
 let b=null,be=null;for(const q of spots()){const v=spotScore(q,k,zone,mf,air);if(v>0&&(!b||v>b.v))b={...q,v};if(zone==='E'&&v>0&&espSpot(q)&&!(BADB[k]||[]).includes(S.buff[q.y][q.x])&&(!be||v>be.v))be={...q,v};}if(!b)return -1;
 if(be&&be!==b&&isDmg(k)&&be.v>=b.v*.4){b=be;S.botLog.espUsa=(S.botLog.espUsa||0)+1;} // 10-dic: en la zona fuerte, sobre las especiales
 const g0=S.gold,n0=S.list.length;S.tsel=k;build(b.x,b.y);S.tsel=null;if(S.list.length>n0){S.list[S.list.length-1].zone=zone;}return S.gold<g0?1:-1;}
// si la elegida no tiene sitio (p. ej. el Altar sin torres de daño a su alcance), prueba la siguiente; si no llega el oro, espera
function tryBuild(cfg,w){if(!w)return false;const mf=maxF(),air=nextWaveAir();const ks=[w.k,...(w.ord||(S.deck||[]).filter(k=>TW[k]&&isDmg(k))).filter(k=>k!==w.k)];
 for(const k of ks){const r=build1(k,w.zone,mf,air);if(r===1)return true;{const m=S.round+':'+k+':'+w.zone+':'+r;if(S.phase!=='wave'&&S.botLog&&S.botLog.bf&&S.botLog.bf.length<80&&S.botLog.bf[S.botLog.bf.length-1]!==m)S.botLog.bf.push(m+':'+Math.floor(S.gold));}if(r===0&&!w.alt)return false;}return false;}
// ---- gastar el oro ----
// novato: construye poco y tarde (solo entre oleadas, hasta su objetivo); apenas mejora (una mejora por ronda, como mucho a Nv 2, y solo si le sobra el doble)
function spendNovato(cfg){if(window.BOTDECK)S.deck=window.BOTDECK.slice();let guard=0;
 while(guard++<20){const o=own();if(o.length>=tgtN(cfg))break;if(!tryBuild(cfg,whatBuild(cfg)))break;}
 if(S.botUpR!==S.round){const o=own().filter(t=>t.lvl<2).map(t=>({t,c:upCost(TW[t.type],t.lvl+1)})).sort((a,b)=>a.c-b.c)[0];
  if(o&&own().length>=tgtN(cfg)&&S.gold>=o.c*2){const g0=S.gold;upgrade(o.t);if(S.gold<g0)S.botUpR=S.round;}}}
// 9-dic, Nogal: «si tienes la Balanza, nunca bajo del oro que me da el interés» → con Balanza, no gasta por debajo de un suelo (100 por ronda, hasta 1000, que es el interés máximo)
// Activo de la Balanza (interés de 3 rondas ya; el pasivo se apaga 3 rondas): cuando el oro hace falta ahora (le entran) o al final, cuando el interés futuro ya no sirve
function spend(cfg){const fin=S.round>=ROUNDS-2;
 if(S.botSabe&&S.relics&&S.relics.includes('scale')&&relUsable('scale')&&interest()>=30&&(apurado()||fin)){useRelic('scale');S.botLog.act.push('scale@'+S.round);}
 const fl=S.botSabe&&S.relics&&S.relics.includes('scale')&&!fin&&!apurado()&&S.rs.scale&&S.rs.scale.cd===0?Math.min(500,S.round<=3?50:35*S.round):0; // Nogal: solo si va bien; al principio poco y luego el excedente (si por guardar se le cuelan, no tiene sentido)if(!fl||S.gold<=fl){if(fl)return;return spend0(cfg);}
 GNOX++;S.gold-=fl;GNOX--;try{spend0(cfg);}finally{GNOX++;S.gold+=fl;GNOX--;}
 // 9-dic (Nogal: al menos 4 Nv 4 para la r15): el suelo de la Balanza nunca frena el siguiente paso de las principales hacia el Nv 4
 if(S.botSabe&&!cfg.mono&&!cfg.novato){let g=0;while(g++<6){const need=nMains(cfg);let st=null;for(let i=0;i<need;i++){const m=chooseMain(i);if(m&&!full4(m)){st=stepOf(m,cfg);break;}}if(!st||S.gold<st.c)break;const g0=S.gold;st.f();if(S.gold>=g0)break;}}}
function spend0(cfg){let guard=0;if(window.BOTDECK)S.deck=window.BOTDECK.slice();
 if(cfg.novato)return spendNovato(cfg);
 while(guard++<60){const o=own(),target=tgtN(cfg);let did=false;
  if(cfg.mono)S.botM=o.filter(t=>t.type===S.botMono).sort((a,b)=>a.id-b.id);
  const need=nMains(cfg);let pend=null;for(let i=0;i<need;i++){const m=chooseMain(i);if(!m)break;if(!full4(m)){pend=m;break;}}
  const minC=Math.min(...((S.deck||[]).filter(k=>TW[k]&&!TW[k].uniq).map(k=>TW[k].cost)),999);
  if(o.length>=2&&ZFON()&&!window.ZF_TOPE&&S.round>=4&&zonaFuerte()&&o.filter(t=>t.zone==='E').length<3){const w=whatBuild(cfg);if(w&&w.zone==='E'){if(tryBuild(cfg,w))continue;if(S.gold<TW[w.k].cost&&!apurado())break;}}
  if(o.length<2){did=tryBuild(cfg,whatBuild(cfg));} // 10-dic, Nogal: la zona fuerte (soldados, control y daño) va por encima del tope de torres y antes de ahorrar para las Nv 4
  else if(S.botSabe&&S.round<=5&&o.length<target)did=tryBuild(cfg,whatBuild(cfg)); // 9-dic: al principio, primero las torres que tocan; luego ya se ahorra para la principal
  else if(pend&&S.botSabe&&apurado()){ // 9-dic: le entran enemigos → nada de ahorrar; torres y niveles en la zona por donde entran
   // Nogal: «poner más torres a Nv 1 no resuelve que se cuelen, solo lo acelera; al jefe no lo matas con Nv 1 y 2» → primero subir (la principal hacia el Nv 4 y las de la zona por donde entran); torres nuevas solo si va por debajo de su número
   const z=zonaDebil(),st=stepOf(pend,cfg);if(st&&S.gold>=st.c){const g0=S.gold;st.f();did=S.gold<g0;}
   if(!did&&(!st||S.gold-st.c<0))did=upOther(st?Math.max(0,st.c-(S.botInc||80)):0,z);
   if(!did&&o.length<target-1){const w=whatBuild(cfg);if(w&&w.k)did=tryBuild(cfg,z?Object.assign(w,{zone:z,alt:1}):w);}}
  else if(pend){ // guarda oro para el Nv 4 de la principal; solo construye si va muy por detrás
   const st=stepOf(pend,cfg);if(st&&S.gold>=st.c){const g0=S.gold;st.f();did=S.gold<g0;}
   else if(o.length<target-1)did=tryBuild(cfg,whatBuild(cfg));
   else if(S.botSabe&&st){const reserve=Math.max(0,st.c-(S.botInc||80));did=upOther(reserve);if(!did&&S.gold-reserve>=minC*1.5&&o.length<target+2)did=tryBuild(cfg,whatBuild(cfg));}}
  else if(o.length<target)did=tryBuild(cfg,whatBuild(cfg));
  let abRes=0;if(!did&&!pend){ // habilidades de las principales y, si sobra, subir el resto (de la más barata a la más cara)
   if(S.botSabe&&!cfg.experto&&!cfg.mono){ // Nogal: las 4 con al menos 1 punto en cada habilidad; 2 casi con todo (la 1.ª y la 2.ª), las otras 2 con un poco menos
    const ms=[];for(let i=0;i<need;i++){const m=mainOf(i);if(m&&m.lvl>=4&&m.spec)ms.push(m);}
    const abStep=(t,solo0)=>{let b=null;for(const id of SPECS[t.type][t.spec].ab){const rk=t.ab[id]||0;if(!AB[id]||rk>=AB[id].ranks.length||(solo0&&rk>0)||(typeof abReq==='function'&&abReq(t,id)))continue;const c0=AB[id].ranks[rk].c,c=typeof tCost==='function'?tCost(t,c0):c0;const v=(window.SINH?SINH.valorHab(t,id):10)*(rk?.6:1)/c0;if(!b||v>b.v)b={v,c,f:()=>buyAb(t,id)};}return b;};
    const fases=[[ms,true],[ms.slice(0,2),false],[ms.slice(2),false]];
    for(const [L,solo0] of fases){if(did)break;for(const m of L){const st=abStep(m,solo0);if(!st)continue;if(S.gold>=st.c){const g0=S.gold;st.f();did=S.gold<g0;}else abRes=st.c;break;}if(L.some(m=>abStep(m,solo0)))break;}}
   else for(let i=0;i<need&&!did;i++){const m=mainOf(i);const st=m&&stepOf(m,cfg);if(st&&S.gold>=st.c){const g0=S.gold;st.f();did=S.gold<g0;}}
   if(!did&&S.botSabe)did=upOther(abRes?Math.max(0,abRes-(S.botInc||80)):0); // ahorra para la habilidad que toca (salvo lo que entra en una ronda)
   if(!did&&!S.botSabe&&S.gold>=minC*(cfg.sobra||1.5)){const ups=[];for(const t of o){if((S.botM||[]).includes(t))continue;if(t.lvl>=3)continue;ups.push({c:upCost(TW[t.type],t.lvl+1),t});}
    ups.sort((a,b)=>a.c-b.c);const u=ups[0];if(u&&S.gold-u.c>=minC*.5){const g0=S.gold;upgrade(u.t);did=S.gold<g0;}}
   if(!did&&S.gold-abRes>=minC*(S.botSabe?2:3)&&(!S.botSabe||o.length<target+2))did=tryBuild(cfg,whatBuild(cfg));} // con mucho oro parado y nada que subir, otra torre
  if(!did)break;}}
// ==== Perfil v2 (9-dic, Nogal): zonas por la primera división, papeles de torres, especializaciones con sentido y oro sin parar ====
// Zonas: N = 1-2 torres junto al núcleo (una básica de daño y una de soldados; sin subir hasta que sobre); A = en la primera división del
// camino; B = en la otra rama de esa división (la que deja a los enemigos más cerca del núcleo). Después, A y B por turnos.
const CCREL=['frost','compass','gravity','seal','cryo','balance','emp','repro','jammer','barricade']; // reliquias que ya dan control
const SPROL={'arrow.rapid':'rapida','arrow.xbow':'uno','cata.treb':'uno','cata.ogre':'masa','cannon.rail':'uno','cannon.bomb':'masa','frost.hel':'uno','frost.vent':'masa',
 'augur.lord':'masa','augur.herald':'uno','orb.foco':'uno','orb.reap':'masa','laser.red':'masa','laser.volt':'uno','bunker.sup':'rapida','bunker.nido':'uno',
 'robots.mecha':'tanque','robots.kami':'masa','nano.hack':'rapida','nano.devour':'masa','altar.altar':'apoyo','altar.senda':'masa','dron.dron':'apoyo','dron.petro':'control',
 'poison.alch':'masa','poison.pest':'uno','monk.fist':'tanque','monk.drunk':'dano','bastion.pal':'tanque','bastion.ass':'dano','tesla.cad':'masa','tesla.ele':'uno',
 'sala.volc':'masa','sala.forge':'uno','flame.detn':'masa','flame.muro':'masa','acid.corr':'uno','acid.cloud':'masa','sonic.spk':'control','sonic.giant':'control',
 'alien.hive':'masa','alien.pred':'tanque'};
const tagsOf=k=>window.SIN?SIN.etiquetasTorre(k):[];
const rolT=(k,r)=>r==='control'?(isCtrl(k)||tagsOf(k).includes('ralentiza')):tagsOf(k).includes(r);
// Topología del camino: de cada portal (y extremo libre) al núcleo. J = primera división (la casilla más lejana por la que pasan todos).
let TOPO=null;
function topo(){const key=S.round+'|'+Object.keys(S.blocks).length+'|'+(S.portals||[]).length;if(TOPO&&TOPO.key===key&&TOPO.S===S)return TOPO;
 const cf=cfield(),ok=(x,y)=>cf[y]&&cf[y][x]!=null&&cf[y][x]<1e9;
 const snap=(px,py)=>{let cx=Math.floor(px/K),cy=Math.floor(py/K);if(ok(cx,cy))return[cx,cy];for(const[a,b]of D)if(ok(cx+a,cy+b))return[cx+a,cy+b];return null;};
 const src=[];for(const p of(S.portals||[]))src.push(snap(p.x,p.y));for(const e of collectEnds())src.push(snap(e.x-e.dir[0]*KC,e.y-e.dir[1]*KC));
 const via={},ss=[];const seen=new Set();
 for(const s0 of src){if(!s0||seen.has(s0+''))continue;seen.add(s0+'');const i=ss.length;ss.push(s0);let[x,y]=s0,g=0;
  while(g++<600){const k=x+','+y;(via[k]=via[k]||new Set()).add(i);if(cf[y][x]===0)break;let nx=null;
   for(const[a,b]of D){if(ok(x+a,y+b)&&cf[y+b][x+a]===cf[y][x]-1&&!(typeof cutC==='function'&&cutC(x,y,x+a,y+b))){nx=[x+a,y+b];break;}}if(!nx)break;[x,y]=nx;}}
 let J=null;if(ss.length>=2)for(const k in via)if(via[k].size===ss.length){const[x,y]=k.split(',').map(Number);if(!J||cf[y][x]>J[2])J=[x,y,cf[y][x]];}
 // lados de J: cada fuente va por una casilla vecina de J; B = el lado cuya fuente más cercana al núcleo está más cerca
 const side={};let B=null;
 if(J){const kids={};for(const k in via){const[x,y]=k.split(',').map(Number);if(cf[y][x]!==J[2]+1||Math.abs(x-J[0])+Math.abs(y-J[1])!==1)continue;kids[k]=via[k];}
  const kidOf=i=>{for(const k in kids)if(kids[k].has(i))return k;return null;};
  for(const k in via){const[x,y]=k.split(',').map(Number);if(cf[y][x]<=J[2])continue;const i=[...via[k]][0];side[k]=kidOf(i);}
  let best=1e9;for(const kk in kids){let m=1e9;for(const i of kids[kk]){const[x,y]=ss[i];m=Math.min(m,cf[y][x]);}if(m<best){best=m;B=kk;}}}
 const pass={};for(const k in via)pass[k]=via[k].size/Math.max(1,ss.length);
 return TOPO={key,S,cf,J,side,B,n:ss.length,pass};}
// ==== Zona fuerte (10-dic, Nogal) ====
// «Las de las primeras rondas son para aguantar; las que suben a Nv 4 van en una 2.ª zona de control montada sobre casillas especiales,
// y luego construir un poco alrededor». Zona E = un sitio del camino por donde pasa casi todo, con casillas especiales que valgan cerca.
// Hasta tenerla no sube nada a Nv 4 (salvo que llegue la ronda 8 sin ella: entonces, como antes).
const ZFON=()=>S.botSabe&&!window.ZF_VIEJO;
function espSpot(q){const b=S.buff&&S.buff[q.y]&&S.buff[q.y][q.x];return !!(b&&BF[b]&&b!=='cur');}
function zfCov(q,rg){const T=topo();let v=0;for(const[x,y]of pcells(q.x,q.y,rg)){const k=Math.floor(x/K)+','+Math.floor(y/K);v+=T.pass[k]||0;}return v;}
function zfPaso(q){const T=topo();let v=0,n=0;for(const[x,y]of pcells(q.x,q.y,2.8*K)){const k=Math.floor(x/K)+','+Math.floor(y/K);if(T.pass[k]!=null){v=Math.max(v,T.pass[k]);n++;}}return v;}
// salidas de la pieza en la que está una subcelda (Nogal, 10-dic: la zona fuerte, en piezas de 3-4 salidas: más solares y por ellas pasan varias ramas)
function salidasDe(x,y){const NB=N/BN,bx=Math.floor(x/NB),by=Math.floor(y/NB),m=Math.floor(K/2);let n=0;for(let i=0;i<P;i++)for(const[cx,cy]of[[i,0],[i,P-1],[0,i],[P-1,i]]){const sx=bx*NB+cx*K+m,sy=by*NB+cy*K+m;if(S.cells[sy]&&S.cells[sy][sx]===2)n++;}return n;}
function zonaFuerte(){if(!ZFON())return null;if(S.botZF&&S.botZF.r===S.round)return S.botZF.q;
 const fija=S.botZF&&S.botZF.q&&own().some(t=>t.zone==='E');if(fija){S.botZF.r=S.round;return S.botZF.q;}
 const rg=2.8*K,all=[];for(let ky=0;ky<NC;ky++)for(let kx=0;kx<NC;kx++){if(S.cc[ky][kx]!==1)continue;const q={x:kx*K+KC,y:ky*K+KC};q.esp=espSpot(q);q.libre=!S.occ[q.x+','+q.y];q.cov=zfCov(q,rg);all.push(q);}
 const mx=Math.max(1,...all.map(q=>q.cov));let best=null;
 for(const q of all){if(!q.esp||!q.libre||q.cov<mx*.2)continue;const cerca=all.filter(o=>o!==q&&o.esp&&o.libre&&Math.hypot(o.x-q.x,o.y-q.y)<=3*K&&o.cov>=mx*.35).length,sol=all.filter(o=>o!==q&&o.libre&&Math.hypot(o.x-q.x,o.y-q.y)<=5*K).length,sal=salidasDe(q.x,q.y);
  if(sol<2)continue; // que quepan soldados y control al lado
  const pa=zfPaso(q);if(pa<.5&&S.round<8)continue; // 10-dic: que pase por ella al menos la mitad de los portales
  const v=q.cov/mx*(1+.45*cerca)*(sal>=4?1.25:sal>=3?1.12:1)*(.4+pa);if(!best||v>best.v)best={x:q.x,y:q.y,v,cerca};}
 // con 1 sola especial buena basta desde la ronda 5; antes, mejor 2 juntas
 if(best&&S.round>=4){S.botZF={q:best,r:S.round};(S.botLog.zf=S.botLog.zf||[]).push(S.round+':'+best.cerca);return best;}
 {const es=all.filter(q=>q.esp);(S.botLog.zfd=S.botLog.zfd||[]).push(S.round+': esp '+es.length+' libres '+es.filter(q=>q.libre).length+' cov '+es.map(q=>(q.cov/mx).toFixed(2)).join('/'));}
 S.botZF={q:null,r:S.round};return null;}
// peso de una celda del camino (subcelda x,y) para una zona
function zw(zone,x,y,mf){const T=topo(),cx=Math.floor(x/K),cy=Math.floor(y/K),c=T.cf[cy]&&T.cf[cy][cx];if(c==null||c>=1e9)return 0;
 if(zone==='N')return c<=4?1:c<=7?.3:0;
 if(zone==='E'){const z=zonaFuerte();if(!z)return band('A',fOf(x,y),mf);const d=Math.hypot(x-z.x,y-z.y)/K;return d<=3.5?1:d<=5?.4:.05;}
 if(zone==='F'){let mx=T.maxC;if(mx==null){mx=0;for(const r of T.cf)if(r)for(const v of r)if(v!=null&&v<1e9&&v>mx)mx=v;T.maxC=mx;}return mx?Math.pow(c/mx,1.5):0;} // adelantada: cuanto más lejos del núcleo, mejor
 if(!T.J)return band('A',fOf(x,y),mf);
 if(zone==='A'){const d=Math.hypot(cx-T.J[0],cy-T.J[1]);return d<=3?1:d<=5?.5:.1;}
 if(zone==='B'){return T.side[cx+','+cy]===T.B&&c>=T.J[2]+3?1:.05;}
 return band(zone,fOf(x,y),mf);}
// 9-dic (Nogal): las 2 torres junto al núcleo solo valen con torres de golpe rápido (Arqueros, Búnker…); con elementales/de área, la 1.ª va adelantada en el camino
const golpeRapido=k=>isDmg(k)&&!isArea(k)&&!isCtrl(k)&&(TW[k].udt||TW[k].dt)!=='elem';
function zoneV2(){const o=own(),n=z=>o.filter(t=>t.zone===z).length,rap=(S.deck||[]).some(k=>TW[k]&&golpeRapido(k));if(rap&&o.length<2&&n('N')<2)return'N';
 if(ZFON()&&o.length>=2&&zonaFuerte()&&n('E')<4)return'E';
 const T0=topo();if(!rap&&(!T0.J||!T0.B))return'F';
 const T=topo();if(!T.J||!T.B)return'A';if(n('A')<3)return'A';if(n('B')<3)return'B';
 if(rap&&S.round>=12&&n('N')<3&&S.gold>=300)return'N';return n('A')<=n('B')?'A':'B';}
function whatBuildV2(cfg){const deck=(S.deck||[]).filter(k=>TW[k]&&!TW[k].uniq);if(!deck.length)return null;const o=own(),zone=zoneV2(),cnt={};for(const t of o)cnt[t.type]=(cnt[t.type]||0)+1;
 const inZ=o.filter(t=>t.zone===zone),us=deck.filter(isU),sp=deck.filter(isSup),air=nextWaveAir();let dk=deck.filter(isDmg);if(!dk.length)dk=deck;
 if(zone==='N'){ // junto al núcleo: una básica de daño (rápida y barata) y una de soldados
  if(!inZ.some(t=>isDmg(t.type))){const b=dk.slice().sort((a,c)=>(rolT(c,'rapida')-rolT(a,'rapida'))||TW[a].cost-TW[c].cost)[0];return{k:b,zone,alt:1,ord:dk};}
  if(us.length&&!inZ.some(t=>isU(t.type)))return{k:us[0],zone,alt:1};}
 if(zone!=='N'&&us.length&&!inZ.some(t=>isU(t.type))&&inZ.some(t=>isDmg(t.type))&&(air<.35||zone==='E'))return{k:us[0],zone,alt:1}; // 10-dic, Nogal: en la zona fuerte siempre una de soldados (que pare a los enemigos en medio del fuego) + daño + control
 if(zone==='E'&&inZ.some(t=>isDmg(t.type))&&(inZ.some(t=>isU(t.type))||!us.length)){const cz=dk.filter(k=>rolT(k,'control')&&!golpeRapido(k));if(cz.length&&!inZ.some(t=>rolT(t.type,'control')&&!golpeRapido(t.type)))return{k:cz[0],zone,alt:1,ord:cz};} // y una de control en la zona fuerte
 if(sp.length&&mainOf(0)&&!o.some(t=>isSup(t.type))&&o.length>=5)return{k:sp[0],zone:mainOf(0).zone||'A',alt:1};
 // papeles: daño rápido, área y control (si las reliquias no dan control); una torre puede cubrir varios. Un pelín, las reliquias.
 const bd=o.filter(t=>isDmg(t.type)).map(t=>t.type),bset=new Set(bd),hasR=r=>bd.some(k=>rolT(k,r)),ccRel=(S.relics||[]).some(r=>CCREL.includes(r)),mt=mainOf(0)&&mainOf(0).type;
 const perf=k=>{let d=0,inv=0;for(const t of o)if(t.type===k){d+=t.dmgT||0;inv+=t.inv||TW[k].cost;}return inv?d/inv:0;};const pv=[...bset].map(perf),avg=pv.length?pv.reduce((a,b)=>a+b,0)/pv.length:0;
 const sc=k=>{let s=(k===mt?3:0)-(cnt[k]||0)*1.5;
  if(!hasR('rapida')&&rolT(k,'rapida'))s+=9;if(!hasR('area')&&rolT(k,'area'))s+=9;
  if(!ccRel&&!hasR('control')&&rolT(k,'control')&&o.length>=3)s+=7;if(ccRel&&rolT(k,'control')&&!rolT(k,'area')&&!rolT(k,'rapida'))s-=3;
  if(bset.has(k)&&avg)s+=2*perf(k)/avg;if(bset.size>=3&&!bset.has(k))s-=6;
  if(air>.25&&!hitsAir(k))s-=8+air*20;if(air>.25&&hitsAir(k))s+=2+air*10;
  let rel=0;for(const r of(S.relics||[])){const q=(SIN.RELIQ[r]||{}).quiere||{};for(const e of tagsOf(k))rel+=q[e]||0;}s+=Math.min(4,rel);
  return s+R();};
 // Nogal: primero daño y luego control; nunca dos de control en la misma zona (ni más de control que zonas con daño)
 const ctrlP=k=>rolT(k,'control')&&!golpeRapido(k)&&!(rolT(k,'area')&&!isCtrl(k));const nDano=o.filter(t=>isDmg(t.type)&&!ctrlP(t.type)).length,ctrlZ=inZ.filter(t=>ctrlP(t.type)).length,ctrlT=o.filter(t=>ctrlP(t.type)).length;
 const zonasDano=new Set(o.filter(t=>isDmg(t.type)&&!ctrlP(t.type)).map(t=>t.zone)).size;
 const veto=k=>ctrlP(k)&&(nDano<2||ctrlZ>=1||ctrlT>=Math.max(1,zonasDano));
 let ord=dk.slice().sort((a,b)=>sc(b)-sc(a));const ok=ord.filter(k=>!veto(k));if(ok.length)ord=ok;return{k:ord[0],zone,ord,alt:o.length<tgtN(cfg)?1:0};} // si va por detrás, la siguiente que pueda pagar
// especialización: la que falte (contra grupos o contra uno fuerte); soldados, la que aguanta; apoyo, la de apoyo
function specV2(t){const ks=Object.keys(SPECS[t.type]),rol=(k,sp)=>SPROL[k+'.'+sp]||'';
 if(isU(t.type)){const s=ks.find(sp=>rol(t.type,sp)==='tanque');if(s)return s;}
 if(isSup(t.type)){const s=ks.find(sp=>rol(t.type,sp)==='apoyo');if(s)return s;}
 const ot=own().filter(o=>o!==t&&!isU(o.type)&&!isSup(o.type)),has=r=>ot.some(o=>o.spec&&rol(o.type,o.spec)===r);
 const masa=has('masa')||ot.some(o=>isArea(o.type)&&o.lvl>=3),uno=has('uno');
 const want=!masa?'masa':!uno?'uno':(isArea(t.type)?'masa':'uno');
 return ks.find(sp=>rol(t.type,sp)===want)||(want==='masa'&&ks.find(sp=>rol(t.type,sp)==='rapida'))||ks.find(sp=>rol(t.type,sp)==='uno')||ks[0];}
// subir otra torre (no principal) con el oro que sobra por encima de la reserva: la que más daño hace; las del núcleo, solo si sobra mucho
function upOther(reserve,zona){const late=S.round>=10&&S.gold-reserve>=250;let b=null;
 for(const t of own()){if((S.botM||[]).includes(t)||t.lvl>=3)continue;if(t.zone==='N'&&!late)continue;if(zona&&t.zone!==zona)continue;const c=upCost(TW[t.type],t.lvl+1);if(S.gold-c<reserve)continue;
  const v=(t.dmgT||0)+(isU(t.type)?500:0)+(t.zone==='N'?-1e6:0);if(!b||v>b.v)b={t,v};}
 if(!b)return false;const g0=S.gold;upgrade(b.t);return S.gold<g0;}
// «Apurado» (9-dic): en la última oleada perdió vida o algún enemigo llegó a 2 casillas o menos del núcleo
function apurado(){const z=S.botFz||[];if(!z.length)return S.round<=2;const o=z[z.length-1];return o.lost>0||o.minD<=2;}
// Por qué rama de la primera división le entran (cuenta enemigos que llegan cerca del núcleo, con algo de memoria)
function ladoCuentas(){const T=topo();if(!T.J)return null;const c=S.botLado||{},ks=Object.keys(c).filter(k=>k!=='J');if(c.J!==T.J+'')return null;return c;}
function zonaDebil(){const c=ladoCuentas(),T=topo();if(!c||!T.B)return null;let w=null,mx=0;for(const k in c)if(k!=='J'&&c[k]>mx){mx=c[k];w=k;}if(!w||mx<1)return null;return w===T.B?'B':'A';}
function ladoFuerte(){const c=ladoCuentas(),T=topo();if(!c)return null;const ks=Object.keys(c).filter(k=>k!=='J');let lo=null,hi=null;for(const k of ks){if(!lo||c[k]<c[lo])lo=k;if(!hi||c[k]>c[hi])hi=k;}
 if(!lo||!hi||lo===hi||c[hi]<2||c[lo]>c[hi]*.3)return null;return{fuerte:lo,debil:hi};}
// Afinidad del altar (9-dic, Nogal): favorita = la que más daño hizo en la ronda anterior (si no, en la partida), dentro del alcance y mejor si está en una zona de control
function favAltar(){for(const a of S.list){if(a.type!=='altar'||!(a.ab&&a.ab.affin>0))continue;const rg=stats(a).range;let b=null;
 for(const t of S.list){if(t===a||!TW[t.type]||TW[t.type].support||TW[t.type].uniq||Math.hypot(t.x-a.x,t.y-a.y)>rg)continue;
  const v=((t.botDR||0)*3+(t.dmgT||0)/Math.max(1,S.round))*(t.zone==='A'||t.zone==='B'?1.2:1);if(!b||v>b.v)b={t,v};}
 if(b)a.fav=b.t.id;}}
// ---- ofertas: torres, reliquias, eventos ----
function towerScore(k,cfg){const deck=(S.deck||[]).filter(x=>TW[x]&&!TW[x].uniq);let s=0;cfg=cfg||{};
 if(cfg.mono)return(isU(k)&&!deck.some(isU)?100:isSup(k)&&!deck.some(isSup)?50:0)+R(); // monotorre: solo le interesan soldados y apoyo
 if(cfg.novato)return R()*10+10; // novato: al azar, nunca salta
 if(cfg.experto&&isCtrl(k)&&!deck.some(isCtrl))s+=15;
 if(isU(k)&&!deck.some(isU))s+=100; // Nogal: «antes que nada, una torre de soldados»
 const dts=new Set(deck.map(x=>TW[x].dt));if(!dts.has(TW[k].dt)&&!isSup(k))s+=30;
 if(isArea(k)&&!deck.some(isArea))s+=25;if(isDmg(k)&&!isArea(k)&&!deck.filter(isDmg).some(x=>!isArea(x)))s+=20;
 if(isCtrl(k)&&!deck.some(isCtrl))s+=20;if(hitsAir(k)&&deck.filter(hitsAir).length<2)s+=20;
 const H=S.hero&&HEROES[S.hero.id];if(H&&H.dt&&TW[k].dt===H.dt)s+=8;if(isSup(k)&&deck.length>=4&&!deck.some(isSup))s+=12;
 return s+R()*4;}
const ECO=['coin','scale'];
function relicScore(id){if(S.botSabe&&window.SIN)return SIN.puntuaReliquia(id)+R()*3; // 9-dic: red de sinergias (sinergias.js)
 const deck=(S.deck||[]),has=x=>deck.includes(x),dt=new Set(deck.filter(k=>TW[k]).map(k=>TW[k].dt));let s=R()*5;
 if(ECO.includes(id))s+=S.relics.some(r=>ECO.includes(r))?5:(S.round<=6?60:30); // economía pronto si no tiene otra fuente de oro
 if(id==='frost'&&(has('frost')||dt.has('elem')))s+=20;if(id==='ember'&&(has('sala')||has('flame')))s+=25;if(id==='venom'&&(has('poison')||has('acid')))s+=25;
 if(id==='tome'&&dt.has('magic'))s+=20;if(id==='balance'&&(has('frost')&&(has('sala')||has('flame'))))s+=25;
 if(['horn','lens','quiver','anvil','map','notebook'].includes(id))s+=18;if(id==='horn'&&deck.some(isCtrl))s+=10; // Nogal: con Cryomago las rondas duran más
 if(['banner','barricade'].includes(id)&&deck.some(isU))s+=15;if(id==='badge')s+=10;if(id==='harpoon'&&deck.filter(hitsAir).length<2)s+=15;if(id==='crystal')s+=8;if(id==='hammer')s+=10;
 return s;}
function handleModals(cfg){let n=0;
 while(n++<10){
  if(S.towOff){tryTowerOffer();}
  if(RL.towo){const sc={};for(const k of RL.towo)sc[k]=towerScore(k,cfg);const best=RL.towo.slice().sort((a,b)=>sc[b]-sc[a])[0];const deck=(S.deck||[]).filter(x=>TW[x]&&!TW[x].uniq);
   if(sc[best]<6&&(deck.length>=5||cfg.mono)&&typeof towerSkip==='function'){towerSkip();S.botLog.skip++;}else{towerPick(best);S.botLog.pick.push(best);}continue;}
  if(RL.open&&RL.ev){const E=EVENTS[RL.ev];const ok=E.opts.map((o,i)=>i).filter(i=>!(E.opts[i].req&&E.opts[i].req()));
   let i;if(S.botSabe&&window.SIN){const r=SIN.eligeEvento(RL.ev,ok);i=r.i;S.botLog.evv=(S.botLog.evv||[]);S.botLog.evv.push(RL.ev+':'+JSON.stringify(r.v));}else i=ok[((cfg.seed|0)+(S.botEvN=(S.botEvN||0)+1))%ok.length];S.botLog.ev.push(RL.ev+':'+i);chooseEvent(i);closeEvent();
   if(S.aim==='sharp'){const t=mainOf(0)&&sharpOk(mainOf(0))?mainOf(0):S.list.find(sharpOk);if(t)sharpAt({x:t.x,y:t.y});else S.aim=null;}
   let g=0;while(S.aim==='dism'&&g++<10){const t=S.list.find(t=>lv1Ok(t)&&!S.dsel.includes(t)&&!(S.botM||[]).includes(t));if(!t){S.aim=null;break;}dismAt({x:t.x,y:t.y});}
   if(S.aim==='uplace'){const q=uSpots(S.uq[0].bk)[0];if(q)uPlaceAt({x:q.x,y:q.y});else S.aim=null;}
   if(S.aim)S.aim=null;
   continue;}
  if(RL.open&&RL.choices&&RL.choices.length){const id=cfg.novato?pick(RL.choices):RL.choices.slice().sort((a,b)=>relicScore(b)-relicScore(a))[0];S.botLog.rel.push(id);act({target:{closest:()=>({dataset:{a:'relic',id}})}});continue;}
  if(RL.open){RL.open=false;continue;}
  break;}}
// ---- piezas ----
function placeScore(snap,cfg,base){const f=field(),ends=collectEnds();let mx=0;for(const e of ends){const v=f[e.y]&&f[e.y][e.x];if(v<1e9)mx=Math.max(mx,v);}
 const early=S.round<=8,extra=Math.max(0,ends.length-1)-base.ends,wp=early?(cfg.wp1!=null?cfg.wp1:15):(cfg.wp2!=null?cfg.wp2:15);
 let sc=mx*.6;
 if(S.botSabe){
  // 9-dic (Nogal): planificar hacia TODOS los cofres y eventos a la vez (suma de distancias), dividir pronto si hay objetivos a varios lados.
  // Ramas: en la 1.ª ronda nunca («ahí te pierden muy fácil»); después solo cuentan en contra las que no van a por nada; desde la 10, yendo fuerte, ni esas.
  const p=planObj(ends);sc-=p.sum*10;
  if(S.round===1&&ends.length>1)sc-=1000;
  else{let u=Math.max(0,p.useless-base.useless);
   // 9-dic (Nogal): si una rama aguanta y la otra deja pasar, abrir los portales nuevos por la que aguanta
   const lf=base.lf;if(lf){const T=topo();let nf=0,nd=0;for(const e of ends){const cx=Math.floor((e.x-e.dir[0]*KC)/K),cy=Math.floor((e.y-e.dir[1]*KC)/K),sd=T.side[cx+','+cy];if(sd===lf.fuerte)nf++;else if(sd===lf.debil)nd++;}
    sc+=(nf-base.nf)*wp*1.2-(nd-base.nd)*wp;u=Math.max(0,u-Math.max(0,nf-base.nf));}
   sc-=u*wp;}
 }else{
  sc-=Math.max(0,extra)*wp;
  // hacia los cofres y eventos que quedan: distancia del extremo más cercano
  const NB=N/BN,tg=objetivos();
  if(tg.length){let d=99;for(const e of ends){const bx=Math.floor(e.x/NB),by=Math.floor(e.y/NB);for(const[x,y]of tg)d=Math.min(d,Math.abs(x-bx)+Math.abs(y-by));}sc-=d*6;}
 }
 // que el camino nuevo quede al alcance de las torres que ya tengo
 let cv=0;for(const t of own()){if(isSup(t.type))continue;cv+=pcells(t.x,t.y,rgOf(t)).length;}sc+=(cv-base.cv)*.25;
 return sc;}
const objetivos=()=>[...Object.keys(S.chests).filter(k=>S.chests[k]),...Object.keys(S.evts||{}).filter(k=>S.evts[k])].map(k=>k.split(',').map(Number));
// Planificación (9-dic): para cada cofre/evento, la distancia (en piezas) desde la casilla a la que da el extremo más cercano.
// sum = suma de esas distancias; useless = extremos que no son el más cercano a ningún objetivo (uno siempre está permitido).
function planObj(ends){const tg=objetivos(),nbs=ends.map(e=>[e.bx+Math.sign(e.dir[0]),e.by+Math.sign(e.dir[1])]);let sum=0;const useful=new Set();
 for(const[x,y]of tg){let d=99,bi=-1;nbs.forEach(([a,b],i)=>{const dd=Math.abs(a-x)+Math.abs(b-y);if(dd<d){d=dd;bi=i;}});sum+=Math.min(d,8);if(bi>=0)useful.add(bi);}
 return{sum,useless:Math.max(0,ends.length-Math.max(1,useful.size))};}
// «Ir fuerte» (Nogal, 9-dic): en las 2 últimas oleadas no ha perdido vida y ningún enemigo ha llegado a 2 casillas o menos del núcleo.
function fuerte(){const z=S.botFz||[];if(z.length<2)return false;return z.slice(-2).every(o=>o.lost===0&&o.minD>2);}
// 9-dic (Nogal): pagaba ~470 de oro por partida en 13-14 casillas especiales y usaba 1. Ahora solo valen las que le quedan por usar:
// tantas como torres le faltan por construir (objetivo de dentro de 4 rondas + 2) menos las especiales libres que ya tiene.
function espLibres(){const ocu=new Set(S.list.map(t=>Math.floor(t.x/K)+','+Math.floor(t.y/K))),v=new Set();for(let y=0;y<N;y++)for(let x=0;x<N;x++){const b=S.buff[y]&&S.buff[y][x];if(b&&BF[b]&&b!=='cur'){const k=Math.floor(x/K)+','+Math.floor(y/K);if(!ocu.has(k))v.add(k);}}return v.size;}
function espHueco(cfg){const r0=S.round;S.round=r0+4;const t=tgtN(cfg)+2;S.round=r0;return Math.max(0,t-S.list.filter(t=>!TW[t.type].uniq&&!TW[t.type].eco).length-espLibres());}
function blockBuffs(bx,by){const NB=N/BN;let n=0;for(let y=by*NB;y<(by+1)*NB;y++)for(let x=bx*NB;x<(bx+1)*NB;x++){const b=S.buff[y]&&S.buff[y][x];if(b&&BF[b]&&b!=='cur')n+=S.botSabe&&['gold','tal'].includes(bkey(b))?2:1;}return n/(K*K);}
function place(cfg){if(S.round<=6)(S.botLog.ofe=S.botLog.ofe||[]).push(S.round+': oro '+Math.floor(S.gold)+' ofertas '+S.offers.map(o=>(o.b||[]).map(b=>b.k).join('+')+'('+(typeof pcost==='function'?pcost(o):0)+')').join(' | '));let best=null;const ends0=collectEnds().length-1;let cv0=0;for(const t of own()){if(isSup(t.type))continue;cv0+=pcells(t.x,t.y,rgOf(t)).length;}let hueco=S.botSabe&&!window.ESP_VIEJO?espHueco(cfg):99;const ZFq=ZFON()&&zonaFuerte(),zfp0=ZFq?zfPaso(ZFq):0;
 // 10-dic: sin zona fuerte, busca piezas con especiales en sitios por donde pase casi todo (y siempre puede comprar 2 más)
 const sinZF=ZFON()&&!zonaFuerte();let zfMx=1;if(sinZF){hueco=Math.max(hueco,2);for(const q of spots())zfMx=Math.max(zfMx,zfCov(q,2.8*K));}const base={ends:Math.max(0,ends0),cv:cv0,useless:S.botSabe?planObj(collectEnds()).useless:0};
 if(S.botSabe){const lf=ladoFuerte();if(lf){const T=topo();base.lf=lf;base.nf=0;base.nd=0;for(const e of collectEnds()){const cx=Math.floor((e.x-e.dir[0]*KC)/K),cy=Math.floor((e.y-e.dir[1]*KC)/K),sd=T.side[cx+','+cy];if(sd===lf.fuerte)base.nf++;else if(sd===lf.debil)base.nd++;}S.botLog.lf=(S.botLog.lf||0)+1;}}
 for(let pi=0;pi<S.offers.length;pi++){let p=S.offers[pi].p;for(let r=0;r<4;r++){for(let by=0;by<BN;by++)for(let bx=0;bx<BN;bx++){if(check(bx,by,p)!==0)continue;
   const pc=typeof pcost==='function'?pcost(S.offers[pi]):0;if(pc>S.gold)continue;const snap=structuredClone(S);for(let i=0;i<r;i++)rotO(S.offers[pi]);S.pi=pi;placePiece(bx,by);
   let sc=placeScore(snap,cfg,base)+R()*4;if(ZFq){TOPO=null;sc+=(zfPaso(ZFq)-zfp0)*400;}const k=bx+','+by;if(snap.chests[k])sc+=S.botSabe?140:80;if(snap.evts[k])sc+=S.botSabe?120:60;const bb0=blockBuffs(bx,by),bb=Math.min(bb0,hueco);sc+=bb*25;
   if(sinZF&&bb0>0){const NB=N/BN;let zb=0;for(const q of spots()){if(q.x<bx*NB||q.x>=(bx+1)*NB||q.y<by*NB||q.y>=(by+1)*NB||!espSpot(q))continue;const f=zfCov(q,2.8*K)/zfMx,sal=salidasDe(q.x,q.y);if(f>=.3)zb=Math.max(zb,45*f*(sal>=4?1.25:sal>=3?1.12:1));}sc+=zb;}
   if(pc){const dk=(snap.deck||[]).filter(k=>TW[k]&&!TW[k].uniq),minC=dk.length?Math.min(...dk.map(k=>TW[k].cost)):60,left=snap.gold-pc;
    // paga si la casilla especial (o el cofre/evento) merece la pena y no le deja sin oro para el Nv 4
    const pInut=S.botSabe&&!window.ESP_VIEJO&&bb0>0?pc*(bb0-bb)/bb0:0;sc+=(bb||snap.chests[k]||snap.evts[k])&&left>=minC?-.6*pInut:left>=minC*1.5?-.1*pc-.6*pInut:-.6*pc;}
   S=snap;if(!best||sc>best.sc)best={sc,pi,r,bx,by};}p=rot(p);}}
 if(!best)return false;{const k=best.bx+','+best.by;if(S.chests[k]){S.botLog.cofre=(S.botLog.cofre||0)+1;(S.botLog.cofreR=S.botLog.cofreR||[]).push(S.round);}if(S.evts&&S.evts[k]){S.botLog.evento=(S.botLog.evento||0)+1;(S.botLog.eventoR=S.botLog.eventoR||[]).push(S.round);}}for(let i=0;i<best.r;i++)rotO(S.offers[best.pi]);S.pi=best.pi;placePiece(best.bx,best.by);return true;}
// ---- en la oleada: banderas, héroe, habilidades, activas ----
function flags(force){const mf=maxF();for(const t of S.list){const T=TW[t.type];if(!T.unit||!t.sd||t.merc||t.home||t.summ)continue;const rg=rgOf(t);
  let b=null,cur=null;const en=S.enemies.filter(e=>e.hp>0&&!ET[e.t].fly);
  for(const[x,y]of pcells(t.x,t.y,rg)){let v=dCover(x,y)*10+fOf(x,y)/mf*3;for(const e of en)if(Math.hypot(e.x-x,e.y-y)<=K)v+=2;if(!b||v>b.v)b={x,y,v};if(t.flag&&t.flag.x===x&&t.flag.y===y)cur=v;}
  if(b&&(force||cur==null||b.v>cur*1.25+4)&&!(t.flag&&t.flag.x===b.x&&t.flag.y===b.y)){setFlag(t,b);S.botLog.flag++;}}}
function escapes(mf){return S.enemies.filter(e=>e.hp>0&&fieldAt(e)>0&&fieldAt(e)<mf*.3).sort((a,b)=>fieldAt(a)-fieldAt(b));}
function heroMove(mf){const H=S.hero;if(!H||H.s.hp<=0||!H.pt)return;let tg=null;let es=escapes(mf).filter(e=>!(ET[e.t].fly&&!H.def.ranged));
 // 10-dic (Nogal): con zona fuerte, el héroe se queda en ella (soldados + control + daño + héroe); solo sale a por élites/jefes o lo que ya está casi en el núcleo
 if(ZFON()&&zonaFuerte()&&(S.botM||[]).some(m=>m&&m.zone==='E'))es=es.filter(e=>ET[e.t].el||isBoss(e)||fieldAt(e)<mf*.12);
 if(es.length){const e=es[0];tg=pathNear(Math.round(e.x),Math.round(e.y));}
 else if(S.botAlt&&S.botAlt.r===S.round&&S.botAlt.at)tg=S.botAlt.at;
 else{let b=null;const m=mainOf(0);if(m)for(const[x,y]of pcells(m.x,m.y,rgOf(m))){const v=dCover(x,y)+fOf(x,y)/mf;if(!b||v>b.v)b={x,y,v};}tg=b;}
 if(!tg)return;const fl=H.pt.flag;if(fl&&Math.hypot(fl.x-tg.x,fl.y-tg.y)<2*K)return;setFlag(H.pt,{x:tg.x,y:tg.y});S.botLog.hmv++;}
function cluster(r){let b=null;const en=S.enemies.filter(e=>e.hp>0);for(const e of en){let n=0;for(const o of en)if(Math.hypot(o.x-e.x,o.y-e.y)<=r)n++;if(!b||n>b.n)b={e,n};}return b;}
function heroCast(mf){const H=S.hero;if(!H||H.s.hp<=0)return;const cl=cluster(1.5*K),es=escapes(mf);
 for(const k of['b','u']){if(habOk(k))continue;let tg=null;if(cl&&cl.n>=5)tg=cl.e;else if(es.length)tg=es[0];if(!tg)continue;const p=pathNear(Math.round(tg.x),Math.round(tg.y));if(p){castHab(p,k);S.botLog.hab++;}}}
// activas de reliquia en oleadas duras (Nogal). Las que piden un punto del mapa se usan donde más enemigos hay.
const AIMR=['frost','quiver','balance','tome','ember','harpoon','barricade'];
function hard(mf){const n=S.enemies.filter(e=>e.hp>0).length,boss=S.enemies.some(e=>e.hp>0&&ET[e.t]&&(ET[e.t].story||ET[e.t].boss));return boss||n>=40||escapes(mf).length>=2;}
let BOTC=null;
function aimAt(c){BOTC={x:c.x,y:c.y,fx:c.x+.5,fy:c.y+.5};try{document.getElementById('c').dispatchEvent(new window.MouseEvent('click',{bubbles:true}));}catch(e){}BOTC=null;if(S.aim)S.aim=null;}
function relics(mf){if(!S.relics.length)return;const h=hard(mf);
 for(const id of S.relics){if(!relUsable(id))continue;
  if(id==='crystal'){if(S.hp<=17){useRelic(id);S.botLog.act.push(id+'@'+S.round);}continue;}
  // Moneda (Nogal): su activo da 200 de golpe; úsalo en las primeras rondas o al final de una oleada, cuando quedan pocos enemigos (se pierde poco del +20 %)
  if(id==='coin'&&S.botSabe){const vivos=S.enemies.filter(e=>e.hp>0).length,cola=S.portals.some(p=>p.q&&p.q.length);if(S.round<=3||(!cola&&vivos<=5)){useRelic(id);S.botLog.act.push(id+'@'+S.round);}continue;}
  // 10-dic (Nogal: «que no las use indica que pierde la oportunidad de hacer cosas mejores»): Mapa, Martillo, Ídolo y Mímico, ahora sí
  const usa=()=>S.botLog.act.push(id+'@'+S.round);
  if(window.REL_VIEJO&&['map','hammer','idol','mimic'].includes(id))continue;
  if(id==='map'&&S.botSabe){const g0=Object.keys(S.chests||{}).length;useRelic(id);if(Object.keys(S.chests||{}).length>g0)usa();continue;} // cofre gratis en cuanto se pueda
  if(id==='hammer'&&S.botSabe){const c=own().filter(t=>t.lvl<=2&&!t.merc&&!t.summ).sort((a,b)=>((b.zone==='E')-(a.zone==='E'))||((S.botM||[]).includes(b)-(S.botM||[]).includes(a))||TW[b.type].cost-TW[a.type].cost)[0];
   if(c){const l0=c.lvl;useRelic(id);if(S.aim==='hammer'){aimAt({x:c.x,y:c.y});if(S.aim==='hammer')S.aim=null;}if(c.lvl>l0)usa();}continue;} // subida gratis: mejor en la zona fuerte o una principal
  if(id==='idol'&&S.botSabe){const jefe=S.enemies.some(e=>e.hp>0&&isBoss(e)&&fieldAt(e)<mf*.6);if(jefe&&S.hp>=12){useRelic(id);usa();}continue;} // −2 vidas por disparar el doble de rápido: solo con el jefe ya metido en la defensa
  if(id==='mimic'&&S.botSabe){if(!h)continue;const otra=S.relics.find(r=>r!=='mimic'&&['frost','lens','tome','balance','horn','venom','compass','emp','gravity','cryo','seal'].includes(r)&&S.rs[r]&&(S.rs[r].cd>0));if(!otra)continue;useRelic('mimic');if(S.aim==='mimic'){useRelic(otra);if(S.aim)S.aim=null;}if(S.rs.mimic&&S.rs.mimic.cd>0)usa();continue;} // (solo cuenta si de verdad se gastó) // repite una de las que potencian/frenan en una oleada dura
  if(id==='hammer'||id==='coin'||id==='scale'||id==='map'||id==='square'||id==='mimic'||id==='idol')continue; // las demás económicas (Moneda y Balanza van aparte; Escuadra, en la colocación)
  if(!h)continue;
  let c=null;if(id==='barricade'){const e=escapes(mf)[0];if(!e)continue;c=pathNear(Math.round(e.x),Math.round(e.y));}
   else if(id==='harpoon'){const f=S.enemies.filter(e=>e.hp>0&&ET[e.t].fly);if(f.length<3)continue;c={x:Math.round(f[0].x),y:Math.round(f[0].y)};}
   else if(id==='quiver'){const m=mainOf(0);if(!m)continue;c={x:m.x,y:m.y};}
   else{const cl=cluster(1.5*K);if(cl&&cl.n>=4)c={x:Math.round(cl.e.x),y:Math.round(cl.e.y)};}
  useRelic(id);if(S.aim===id){if(!c){S.aim=null;continue;}aimAt(c);}
  const st=S.rs[id];if(st&&(st.cd>0||st.t>0))S.botLog.act.push(id+'@'+S.round);}}
// ---- partida ----
// ---- perfiles (tanda 5, 9-dic). Lo que no se pone aquí es como el bot «nogal» ----
// monotorre: casi todo en una torre de daño (la primera de daño del mazo del héroe), todas sus copias a Nv 4 desde la ronda 3,
//   más un apoyo y uno o dos de soldados; en las ofertas solo coge soldados o apoyo (si no, salta por oro).
// novato: pocas torres y tarde (1/3/5/7 en las rondas 1/5/10/15), solo compra entre oleadas, al azar del mazo y cerca del núcleo;
//   una mejora por ronda como mucho y solo a Nv 2; nunca Nv 4; ni habilidades, ni héroe, ni banderas, ni activas, ni reintentos;
//   mazo y reliquias al azar; no le importa abrir portales.
// experto: más torres (5/8/12), control pronto, primer Nv 4 en la 5 (con el primer rango de habilidades), soldados enseguida,
//   3.º y 4.º Nv 4 en las rondas 9 y 12; usa héroe, banderas, activas y reintentos como el «nogal».
const PF={nogal:{sabe:true},
 monotorre:{sabe:true,mono:true,ntor:[[1,2],[5,4],[10,6],[15,9]]},
 novato:{novato:true,ntor:[[1,1],[5,3],[10,5],[15,7]],hab:false,hmove:false,flags:false,relAct:false,retry:false,midSpend:false,wp1:0,wp2:0},
 experto:{sabe:true,experto:true,ntor:[[1,2],[5,5],[10,8],[15,12]]}};
window.BOTDBG={rgOf:t=>rgOf(t),pcells:(x,y,r)=>pcells(x,y,r),place:c=>place(c),spend:c=>spend(c),topo:()=>topo(),zoneV2:()=>zoneV2(),whatBuildV2:c=>whatBuildV2(c||{}),spots:()=>spots(),spotScore:(q,k,z)=>spotScore(q,k,z,maxF(),0),zw:(z,x,y)=>zw(z,x,y,maxF())};
window.BOTP={play(cfg){
 cfg=Object.assign({},PF[(cfg||{}).perfil]||{},cfg||{});const out={rounds:[],res:null};
 // 9-dic (Nogal): guardar la partida al empezar una ronda (cfg.snapR) y poder seguir desde ese guardado (cfg.resume) para probar cambios del jefe sin jugar la partida entera
 if(cfg.resume){loadRun(cfg.resume);if(cfg.reseed!=null){let a=cfg.reseed>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  out.perfil=cfg.perfil||'nogal';S.botLog=S.botLog||{bf:[],pick:[],skip:0,rel:[],ev:[],act:[],flag:0,hmv:0,hab:0,retry:[]};S.botSabe=!!cfg.sabe&&!cfg.novato;}
 else{startGame(cfg.rounds||15);chooseHero(cfg.hero||'reinhart');if(window.BOTDECK)S.deck=window.BOTDECK.slice();
 S.botMono=cfg.mono?((S.deck||[]).find(k=>TW[k]&&isDmg(k))||null):null;out.perfil=cfg.perfil||'nogal';out.mono=S.botMono;
 S.botLog={bf:[],pick:[],skip:0,rel:[],ev:[],act:[],flag:0,hmv:0,hab:0,retry:[]};S.botSabe=!!cfg.sabe&&!cfg.novato;}window.SNAP=null;
 {const _c=window.cell;if(typeof _c==='function'&&!window._cellBot){window._cellBot=1;window.cell=function(e){return BOTC||_c(e);};}}
 let steps=0;
 while(S.phase!=='won'&&S.phase!=='lost'&&steps++<(cfg.maxSteps||400)){
  handleModals(cfg);
  if(S.phase==='place'){if(!place(cfg)){out.err='noplace r'+S.round;break;}handleModals(cfg);continue;}
  if(S.phase==='build'){if(cfg.snapR&&S.round===cfg.snapR&&!window.SNAP){try{window.SNAP=svRecord(S,'build');}catch(e){window.SNAP={err:String(e)};}}spend(cfg);if(cfg.flags!==false)flags(true);handleModals(cfg);const hp0=S.hp,r=S.round,log=S.botLog;for(const t of S.list)t.botD0=t.dmgT||0;favAltar();const sigW=S.list.map(t=>t.type+t.lvl+(t.spec||'')+'@'+t.x+','+t.y).join(';'); // 9-dic: repetir la oleada sin haber cambiado nada es gastar el reintento
const gW0=S.gold;startWave();S.botLog.jefe=S.botLog.jefe||[];let k=0;const mf=maxF();const cfW=cfield();let minD=1e9;
   const lk={},alt=S.botAlt&&S.botAlt.r===r;let retried=false;const TW0=S.botSabe?topo():null,lado={};
   const jf={}; // 9-dic (Nogal): contador del jefe: vida máxima, cómo baja según se acerca al núcleo y con cuánta llega
   while(S.phase==='wave'&&k++<24000){const pe=S.enemies.slice();update(.05);for(const e of pe)if(e.leak&&!S.enemies.includes(e))lk[e.t]=(lk[e.t]||0)+1; // 9-dic (Nogal): solo lo que llega al núcleo (e.leak); antes contaba todo lo que desaparecía vivo (tótems que caducan, embelesados…)
    for(const e of pe)if(typeof isBoss==='function'&&isBoss(e)){let j=jf[e.id||e.t];if(!j)j=jf[e.id||e.t]={t:e.t,max:Math.round(e.max),s:[],fin:null,t0:k};
     if(j.fin==null&&!S.enemies.includes(e)){j.fin=e.leak?{llega:+(e.hp/e.max).toFixed(3),seg:+((k-j.t0)*.05).toFixed(1)}:e.hp>0?{desaparece:+(e.hp/e.max).toFixed(3)}:{muere:1,seg:+((k-j.t0)*.05).toFixed(1)};}
     else if(j.fin==null&&k%40===0){const row=cfW[Math.floor(e.y/K)],v=row&&row[Math.floor(e.x/K)];j.s.push([+((k-j.t0)*.05).toFixed(0),+(e.hp/e.max).toFixed(2),v==null||v>=1e9?null:Math.round(v)]);}}
    if(k%20===0){for(const e of S.enemies)if(e.hp>0){const row=cfW[Math.floor(e.y/K)],v=row&&row[Math.floor(e.x/K)];if(v!=null&&v<minD)minD=v;
      if(TW0&&TW0.J){const sd=TW0.side[Math.floor(e.x/K)+','+Math.floor(e.y/K)];if(sd)e.botSide=sd;if(e.botSide&&!e.botNr&&v!=null&&v<=3){e.botNr=1;lado[e.botSide]=(lado[e.botSide]||0)+1;}}}if(cfg.hab!==false)heroCast(mf);if(cfg.midSpend!==false)spend(cfg);if(cfg.relAct!==false)relics(mf);}
    if(k%40===0&&cfg.hmove!==false)heroMove(mf);
    if(k%60===0&&cfg.flags!==false)flags(false);
    // reintentos (Nogal: «gasta todos»): si la oleada se tuerce, se repite cambiando lo de esta oleada
    const thr=Math.max(2,Math.ceil(hp0*.15));
    if(cfg.retry!==false&&S.rc>0&&(S.phase==='lost'||(hp0-S.hp>=thr&&!(S.botSabe&&S.botRS&&S.botRS.r===r&&S.botRS.sig===sigW)))){if(S.botSabe)S.botRS={r,sig:sigW};const es=escapes(mf);const at=es.length?pathNear(Math.round(es[0].x),Math.round(es[0].y)):null;
     retryWave();S.botLog=log;S.botLog.retry.push(r);S.botAlt={r,at};retried=true;break;}}
   for(const j of Object.values(jf)){delete j.t0;(log.jefe=log.jefe||[]).push(Object.assign({r,vidas:[hp0,Math.max(0,S.hp)],acaba:retried?'repite':S.phase},j));}
   if(retried)continue;
   if(S.phase==='lost'&&cfg.retry!==false&&S.rc>0){retryWave();S.botLog=log;S.botLog.retry.push(r+':lost');S.botAlt={r,at:null};continue;}
   if(S.phase==='wave'){out.stall={r:S.round,n:S.enemies.length};break;}
   for(const t of S.list)t.botDR=(t.dmgT||0)-(t.botD0||0);S.botInc=Math.max(40,S.gold-gW0);if(TW0&&TW0.J){const prev=S.botLado&&S.botLado.J===TW0.J+''?S.botLado:{};const nl={J:TW0.J+''};for(const kk in TW0.side){const sd=TW0.side[kk];if(sd&&nl[sd]==null)nl[sd]=(prev[sd]||0)*.5+(lado[sd]||0);}S.botLado=nl;}handleModals(cfg);S.botFz=(S.botFz||[]).concat([{lost:hp0-S.hp,minD}]);const o=own();out.rounds.push({r,lk,minD:minD>=1e9?null:minD,fz:fuerte()?1:0,lost:hp0-S.hp,hp:S.hp,gold:Math.floor(S.gold),tw:o.length,lv:o.map(t=>t.lvl+(t.spec?t.spec[0]:'')).join(''),zones:o.map(t=>t.zone||'-').join(''),hl:S.hero?S.hero.lvl:0,l4:o.filter(t=>t.lvl>=4).length,ab:(S.botM||[]).filter(Boolean).map(t=>t.type+':'+Object.values(t.ab||{}).reduce((a,b)=>a+b,0)).join('/'),rc:S.rc});continue;}
  handleModals(cfg);if(RL.open)RL.open=false;
  if(S.phase==='reward'){let g=0;while(S.phase==='reward'&&g++<12){if(S.uq&&S.uq.length){const q=uSpots(S.uq[0].bk)[0];if(q){uPlaceAt({x:q.x,y:q.y});if(S.uq.length&&S.phase==='reward')uPlaceAt({x:q.x,y:q.y});}else S.uq.shift();}else uqFinish();}continue;}
  if(S.phase!=='place'&&S.phase!=='build'&&S.phase!=='won'&&S.phase!=='lost'){out.err='phase '+S.phase;break;}}
 out.quedan={cofres:Object.values(S.chests||{}).filter(Boolean).length,eventos:Object.values(S.evts||{}).filter(Boolean).length};out.res=S.phase;out.round=S.round;out.hp=S.hp;out.log=S.botLog;out.deck=(S.deck||[]).slice();out.mains=(S.botM||[]).filter(Boolean).map(t=>t.type+':'+(t.spec||t.lvl));return out;}};
})();
