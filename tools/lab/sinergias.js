// Red de sinergias del bot (9-dic). Encargo de Nogal: que el bot elija reliquias y opciones de eventos «como una persona»,
// sabiendo qué potencia cada cosa y con qué torres conecta. Se inyecta en la página antes de bot_perfiles.js.
// Lo revisa Nogal en maquetas/sinergias_bot.html: si una conexión está mal, se cambia AQUÍ (las tablas de abajo).
//
// Nogal (9-dic): cada golpe de Lanzallamas y Salamandra cuenta como impacto (son «rápidas»). Las reliquias de «tus unidades» valen
// para cualquier torre con unidades propias (también las de evento); lo que invoca otra cosa (Radio, Insignia) es aparte.
// 1 · Etiquetas de cada torre: salen solas de sus datos (TW, TWFAM y r2Fx del juego). Ver etiquetasTorre().
// 2 · Reliquias: «base» = lo buena que es en general (0-30) y «quiere» = qué etiquetas de tu build la hacen mejor (peso por etiqueta).
//     Puntuación = base + 45 × mín(1, Σ peso × parte de tu build con esa etiqueta ÷ 3) + ajustes (economía pronto, etc.).
// 3 · Eventos: cada opción vale lo que da menos lo que cuesta, en «oro equivalente», según cómo vas (oro, vida, ronda, build).
(function(G){
const ETQ={ // nombre para la página de revisión
 rapida:'Dispara rápido (2+ por s)',lenta:'Lenta y fuerte',area:'Daño en área',antiaerea:'Da a voladores',
 fisica:'Daño físico',magica:'Daño mágico',elemental:'Daño elemental',
 quemadura:'Quemadura',veneno:'Veneno',hipotermia:'Hipotermia',ralentiza:'Ralentiza',electrizado:'Electrizado',sangrado:'Sangrado',
 estados:'Aplica estados',unidades:'Unidades (tuyas)',apoyo:'Apoyo',heroe:'Héroe',variedad:'Muchos tipos de torre',muchas:'Muchas torres'};

function etiquetasTorre(k){const T=TW[k];if(!T)return[];const t=new Set();
 const fam=(typeof TWFAM!=='undefined'&&TWFAM[k])||'';
 if(T.unit||T.udt||fam==='uni')t.add('unidades');
 if(T.support||fam==='apo')t.add('apoyo');
 if(!t.has('unidades')&&!t.has('apoyo')){
  if((T.rate||0)>=2)t.add('rapida');
  if((T.rate||0)<1&&(T.dmg||0)>=10)t.add('lenta');
  if(T.splash||T.puddle||T.cone||T.zap||T.sonic||T.augur||T.arc||T.swarm)t.add('area');
  if(!T.ground)t.add('antiaerea');}
 const dt=T.udt||T.dt;if(dt==='phys')t.add('fisica');if(dt==='magic')t.add('magica');if(dt==='elem')t.add('elemental');
 let fx=[];try{if(typeof r2Fx==='function')fx=r2Fx({type:k});}catch(e){}
 const M={burn:'quemadura',pois:'veneno',slow:'ralentiza',ez:'electrizado',chill:'hipotermia',bleed:'sangrado'};
 for(const f of fx)if(M[f])t.add(M[f]);if(k==='frost')t.add('ralentiza');
 if(fx.length)t.add('estados');
 return[...t];}

// Reliquias. quiere: {etiqueta: peso}. Pesos 1 = algo, 2 = bastante, 3 = mucho. eco: reliquia de oro (pronto vale más).
const RELIQ={
 coin:{base:35,eco:1,nota:'Oro: mejor cuanto antes'},
 scale:{base:20,eco:1,nota:'Interés: mejor pronto y si guardas oro'},
 hammer:{base:30,eco:1,nota:'Mejorar más barato: vale con cualquier build'},
 board:{base:15,eco:1,nota:'Oro extra por matar al «Se busca»'},
 lens:{base:16,quiere:{rapida:2,fisica:1},nota:'Críticos: más impactos, más críticos'},
 quiver:{base:22,quiere:{rapida:1,lenta:1},nota:'−15% de enfriamiento a todas: siempre buena'},
 horn:{base:20,quiere:{ralentiza:1},nota:'+20% de daño a partir de 30 s: mejor si ralentizas (rondas largas)'},
 map:{base:20,nota:'Daño por piezas colocadas: crece sola'},
 trophy:{base:14,quiere:{lenta:1},nota:'Rango por élite: mejor en torres lentas de mucho alcance'},
 notebook:{base:12,nota:'Daño si no pierdes vida'},
 dice:{base:10,nota:'Repetir elecciones'},
 square:{base:8,nota:'4 piezas para elegir: más cofres y eventos'},
 starmap:{base:10,nota:'4 reliquias por cofre'},
 anvil:{base:10,nota:'Casillas especiales: depende del mapa'},
 compass:{base:14,nota:'Los enemigos se desvían: control general'},
 frost:{base:8,quiere:{rapida:3,hipotermia:1,area:1},nota:'Cada impacto puede ralentizar: torres rápidas'},
 venom:{base:6,quiere:{rapida:3,veneno:2},nota:'Cada impacto puede envenenar: torres rápidas y de veneno'},
 ember:{base:6,quiere:{rapida:3,quemadura:2},nota:'Cada impacto puede quemar: torres rápidas y de fuego'},
 emp:{base:6,quiere:{rapida:3,electrizado:2},nota:'Cada impacto puede electrizar: torres rápidas y eléctricas'},
 repro:{base:6,quiere:{rapida:3},nota:'Cada impacto puede transformar: torres rápidas'},
 cryo:{base:6,quiere:{rapida:3,hipotermia:2},nota:'Cada 5 impactos, hipotermia: torres rápidas'},
 balance:{base:2,quiere:{quemadura:3,hipotermia:3},nota:'Quemadura + hipotermia a la vez: necesita las dos'},
 cell:{base:4,quiere:{estados:3},nota:'Enemigos con 2+ estados: torres que aplican estados distintos'},
 core2:{base:8,quiere:{variedad:3,estados:1},nota:'Daño por cada tipo de torre distinto'},
 gravity:{base:6,quiere:{ralentiza:3,hipotermia:1},nota:'Daño extra a ralentizados'},
 tome:{base:4,quiere:{magica:4},nota:'Penetración mágica: solo si haces daño mágico'},
 grim:{base:2,quiere:{magica:4},nota:'Rompe la resistencia mágica: daño mágico'},
 emisor:{base:2,quiere:{magica:3},nota:'Necesita resistencia mágica rota (Grimorio o daño mágico)'},
 harpoon:{base:6,aire:1,nota:'Contra voladores: si tienes pocas torres antiaéreas'},
 banner:{base:2,quiere:{unidades:4},nota:'Tus unidades reaparecen antes'},
 barricade:{base:8,quiere:{unidades:3},nota:'Armadura a tus unidades y al héroe + cortar el camino'},
 seal:{base:4,quiere:{unidades:3,heroe:1},nota:'Daño a quien pega a tus unidades'},
 shgen:{base:2,quiere:{unidades:4,heroe:1},nota:'Escudo a tus unidades y al héroe'},
 sample:{base:4,quiere:{unidades:3,heroe:1},nota:'Tus unidades y el héroe se curan'},
 adren:{base:4,quiere:{unidades:2,heroe:2},nota:'Velocidad a tus unidades y al héroe'},
 clone:{base:4,quiere:{unidades:3,heroe:1},nota:'Tus unidades reaparecen al momento'},
 badge:{base:10,quiere:{heroe:2},nota:'Héroe más fuerte'},
 implant:{base:10,quiere:{heroe:2},nota:'Héroe más fuerte'},
 jetpack:{base:6,quiere:{heroe:2},nota:'Héroe más móvil'},
 printer:{base:14,quiere:{muchas:2},nota:'Sube torres de Nv 1: con muchas torres'},
 aichip:{base:12,quiere:{area:2},nota:'Mejor objetivo automático'},
 scouter:{base:18,nota:'+20% contra élites y jefes: justo lo que más cuesta'},
 satlaser:{base:16,nota:'Daño automático al enemigo con más vida'},
 drone:{base:12,nota:'Dron que dispara y descubre camuflados'},
 radio:{base:12,nota:'2 soldados invulnerables junto al núcleo'},
 crystal:{base:10,nota:'Seguro de vida'},
 beacon:{base:12,nota:'El primer enemigo que llega vuelve a su portal'},
 barrel:{base:10,nota:'Corta la curación de los enemigos'},
 trojan:{base:8,nota:'Habilidades enemigas más lentas'},
 jammer:{base:8,nota:'Aterra a los escuadrones sin líder'},
 idol:{base:4,nota:'Daño por vida perdida: arriesgada'},
 mimic:{base:4,nota:'Mímico que hay que alimentar'}};

// Perfil de la build: qué parte (0-1) de lo invertido lleva cada etiqueta. Si aún no hay torres, mira el mazo.
// Cuentan también las torres de evento (Sede del Gremio, Huevo de dragón, Mímico glotón…): Nogal, 9-dic.
function perfilBuild(){const P={},own=S.list.filter(t=>TW[t.type]&&!t.holo);let tot=0;
 const add=(k,w)=>{for(const e of etiquetasTorre(k))P[e]=(P[e]||0)+w;tot+=w;};
 if(own.length)for(const t of own)add(t.type,t.inv||TW[t.type].cost||150);
 else for(const k of(S.deck||[]))if(TW[k]&&!TW[k].uniq)add(k,1);
 if(tot)for(const e in P)P[e]/=tot;
 const tipos=new Set(own.map(t=>t.type)).size;P.variedad=Math.min(1,tipos/6);P.muchas=Math.min(1,own.length/10);
 P.heroe=S.hero?.6:0;return P;}

function puntuaReliquia(id,P){const R=RELIQ[id];if(!R)return 10;P=P||perfilBuild();let s=R.base,q=0;
 for(const e in(R.quiere||{}))q+=R.quiere[e]*(P[e]||0);
 s+=45*Math.min(1,q/3); // sinergia con tope: una build que encaja del todo suma 45, como mucho
 if(R.eco)s+=S.round<=5?25:S.round<=9?10:-5;
 if(R.aire){const aa=P.antiaerea||0;s+=aa<.4?20:0;}
 if(S.relics&&S.relics.includes(id))s-=100;
 return s;}

// ---- Eventos: valor de cada opción en oro equivalente ----
function vVida(){return 15+(20-S.hp)*4;} // cuánto «vale» 1 vida: poco con la vida llena, mucho si vas justo
function vRel(id){if(id&&S.relics.includes(id))return 100;return id?60+3*Math.max(0,puntuaReliquia(id)):150;}
function vEnem(x){ // coste de enemigos de más (x: «élite», n enemigos normales, %)
 const tarde=S.round>=10?1.3:1;return x*tarde;}
// El oro vale más al principio y si vas corto de torres (9-dic: con 2 torres en la ronda 3, pagaba 150 por una reliquia y se quedaba sin defensa)
function vOro(g){const n=S.list.filter(t=>TW[t.type]&&!TW[t.type].uniq).length;let m=S.round<=5?1.8:S.round<=9?1.3:1;if(n<3)m*=2;else if(n<5&&S.round<=6)m*=1.4;return g*m;}
const lv1=()=>S.list.filter(t=>t.lvl===1&&TW[t.type]&&!TW[t.type].uniq).length;
const EVAL={
 'merchant:0':()=>vRel()-vOro(150),'merchant:1':()=>vRel()-vEnem(110),'merchant:2':()=>vRel('scale')-(Object.values(S.chests||{}).some(Boolean)?100:30),
 'shrine:0':()=>140-Math.floor(S.hp/2)*vVida(),'shrine:1':()=>90-vOro(100),'shrine:2':()=>vRel('idol')-vEnem(40),'shrine:3':()=>Math.min(8,20-S.hp)*vVida(),
 'smith:0':()=>lv1()*55-vOro(100),'smith:1':()=>110+(S.round>=6?40:0)-vOro(100),'smith:2':()=>vRel('hammer')-80,
 'chest:0':()=>.5*150-.5*vEnem(120),'chest:1':()=>vRel('mimic')-vOro(50),'chest:2':()=>130-2*vVida(),'chest:3':()=>-vEnem(50),
 'lighthouse:0':()=>170-Math.min(2,lv1())*70-vOro((2-Math.min(2,lv1()))*50),'lighthouse:1':()=>90+(S.round>=8?60:0),'lighthouse:2':()=>130,
 'nest:0':()=>260,'nest:1':()=>vOro(250)-vEnem(190),'nest:2':()=>vRel('ember')-3*vVida(),
 'guild:0':()=>230-vOro(150),'guild:1':()=>30-vEnem(70),'guild:2':()=>vRel('badge')-vOro(80),
 'pigs:0':()=>160-vEnem(40),'pigs:1':()=>170-vEnem(70),'pigs:2':()=>190-vEnem(120),'pigs:3':()=>430-vEnem(230),
 'capsule:0':()=>220,'capsule:1':()=>vOro(150),'capsule:2':()=>vRel('sample')-vEnem(110),
 'lab:0':()=>vRel('repro')-vEnem(110),'lab:1':()=>110,'lab:2':()=>.5*vOro(200)-.5*vEnem(150),
 'sos:0':()=>200-vOro(100),'sos:1':()=>vRel('jammer')-vEnem(110),'sos:2':()=>140,
 'cryocam:0':()=>140-vOro(120),'cryocam:1':()=>vRel('cryo')-vEnem(100),'cryocam:2':()=>Math.min(150,S.gold)*(S.round<=12?.6:0)-(S.gold>150?0:20)-(vOro(100)-100),
 'omega:0':()=>190-vOro(100),'omega:1':()=>vOro(120),'omega:2':()=>70-vEnem(40),
 'omega2:0':()=>260-vEnem(110),'omega2:1':()=>vRel('core2')-vEnem(100),'omega2:2':()=>110-vEnem(80),
 'fabric:0':()=>-999,'fabric:1':()=>-999,'fabric:2':()=>60}; // el bot no sabe usar el Fabricador: desguaza
function eligeEvento(id,ok){let best=ok[0],bv=-1e9;const v={};for(const i of ok){const f=EVAL[id+':'+i];const x=f?f():0;v[i]=Math.round(x);if(x>bv){bv=x;best=i;}}return{i:best,v};}

G.SIN={ETQ,RELIQ,EVAL,etiquetasTorre,perfilBuild,puntuaReliquia,eligeEvento};
})(typeof window!=='undefined'?window:globalThis);
