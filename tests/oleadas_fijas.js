// wip · Oleadas fijas en las partidas 1-3 de cada era: las mismas rondas 1-15 (OLF), élites con escolta, jefe de la partida en la 15,
// respiros y «otra salida», sin portales vacíos; vida que crece por ronda (hpG) con el oro igual, y el generador de siempre desde la partida 4
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('rt-tutchoice','skip');}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const out={};INTRO.on=false;STO.intro=1;OPT.hints=false;OPT.eter=false;
 const setup=(era,pz)=>{ERA=era;OPT.u_era=1;STO.p=era===1?pz-1:3;STO.bb=era===2?pz-1:0;for(let tr=0;tr<8;tr++){startGame(15);chooseHero('reinhart');for(let i=0;i<5&&DLG.on;i++)dlgEnd();S.chests={};S.evts={};RL.open=false;HQ.q=[];
  for(let n=0;n<4&&!(S.ends&&S.ends.length>=2);n++){for(let i=0;i<5&&DLG.on;i++)dlgEnd();for(let pi=0;pi<3;pi++){S.pi=pi;const o=S.offers[pi];let ok=0;for(let r=0;r<4&&!ok;r++){for(let by=0;by<BN&&!ok;by++)for(let bx=0;bx<BN&&!ok;bx++)if(check(bx,by,o.p)===0){placePiece(bx,by);ok=1;}if(!ok)rotO(o);}if(ok)break;}S.phase='build';}
  if(S.ends&&S.ends.length>=2)break;}return S.ends.slice();};
 const keysOf=()=>S.portals.flatMap(q=>q.sq||[]);
 // partida 1 de la Fantástica: la clave, la ronda 1 (dos Patrullas, la segunda con respiro) y la 2 (Tropel por otra salida)
 let E0=setup(1,1);out.key=olfKey()==='1-1';
 S.round=1;S.ends=E0.slice();makePortals(null);{const ks=keysOf();out.r1=ks.length===2&&ks.every(k=>k==='patrol')&&S.portals.some(q=>q.olw&&q.olw[1]>=OLFRESP);}
 S.round=2;S.ends=E0.slice();makePortals(null);{const tq=S.portals.filter(q=>(q.sq||[]).includes('tropel')),pq=S.portals.filter(q=>(q.sq||[]).includes('patrol'));out.otra=tq.length>=1&&tq.every(q=>!pq.includes(q));}
 out.vacios=S.portals.every(q=>(q.sq||[]).length||q.bsq);
 // ronda de élite: la élite sale con su escolta y no hay élites sueltas
 S.round=4;S.ends=E0.slice();makePortals(null);{const ks=keysOf();out.elite=ks.includes('qelite_troll')&&S.portals.every(q=>!q.plan.mini&&!q.plan.elite);}
 // versiones: en la 12 salen Nv 2 y Nv 3 y la Patrulla grande
 S.round=12;S.ends=E0.slice();makePortals(null);{const ks=keysOf();out.nv=ks.some(k=>/_n2$/.test(k))&&ks.some(k=>/_n3$/.test(k))&&ks.some(k=>/^patrol_gr/.test(k));}
 // la oleada sale entera y sin errores
 {S.round=6;S.ends=E0.slice();makePortals(null);const plan=S.portals.reduce((a,q)=>a+(q.sqm||[]).reduce((x,m)=>x+Object.values(m).reduce((y,z)=>y+z,0),0),0);S.hp=9999;S.phase='build';startWave();const seen=new Set();let t=0;
  while(S.phase==='wave'&&t<300){update(.1);t+=.1;for(const e of S.enemies)seen.add(e);if(t>200)for(const e of S.enemies)e.hp=0;}out.salen=seen.size>=plan&&plan>20;out.salenTxt=seen.size+'/'+plan;}
 // ronda 15: el jefe de la partida (no el Grupo de élites), también en partida larga
 {const R0=ROUNDS;ROUNDS=20;S.round=15;out.jefe15=storyBoss()==='kgob';ROUNDS=R0;}
 // partida 3 de la Distópica y partida 4 (sin oleadas fijas)
 E0=setup(2,3);out.key23=olfKey()==='2-3';S.round=15;out.jefe23=storyBoss()==='symb';
 {E0=setup(1,1);S.round=10;const a=killGoldF('norm');const f=OLFORO['1-1'][10];out.oroF=f>1&&olfOro()===f;E0=setup(1,4);S.round=10;out.oroF=out.oroF&&olfOro()===1&&Math.abs(a/killGoldF('norm')-f)<1e-6;}
 E0=setup(1,4);out.sin4=olfKey()===null;S.round=8;S.ends=E0.slice();makePortals(null);out.gen4=keysOf().length>0;
 // las élites con escolta y las versiones de tamaño no salen en el generador
 {let bad=0;for(let i=0;i<30;i++)for(const k of waveSquads(12))if(SQUADS[k].fija)bad++;out.fija=bad===0;}
 // vida y oro crecen igual con la ronda; el tutorial, fijo
 out.hp=Math.abs(hpG(15)-2.97)<.01&&Math.abs(ehpOf('norm',10)-ET.norm.hf*hpG(10))<1e-6;S.round=10;const g10=killGoldF('norm');S.round=1;const g1=killGoldF('norm');out.oro=Math.abs(g10/g1-hpG(10)/hpG(1)*goldNorm(10)/goldNorm(1))<1e-6;
 // Garrapatas pegadas a una torre sola: cuando solo quedan ellas, se mueren y la oleada acaba
 {E0=setup(2,2);S.round=2;S.ends=E0.slice();makePortals(null);S.hp=999;S.phase='build';startWave();S.list.push({id:999,type:'laser',lvl:1,ab:{},acd:{},x:S.core.x,y:S.core.y-3,cells:[],sq:[],cd:0,tgt:null,mode:'core'});if(S.hero&&S.hero.pt){S.hero.pt.x=-50;S.hero.pt.y=-50;}
  let t=0,peg=0;while(S.phase==='wave'&&t<300){update(.1);t+=.1;if(S.enemies.some(e=>e.tkT))peg++;}out.tick=peg>0&&S.phase!=='wave';}
 return out;});
const f=[];const ck=(c,m)=>{if(!c)f.push(m);};
ck(r.key,'la partida 1 de la Fantástica no usa sus oleadas fijas');ck(r.r1,'la ronda 1 no son dos Patrullas con respiro');ck(r.otra,'el Tropel de la ronda 2 no sale por otra salida');ck(r.vacios,'hay portales abiertos sin enemigos');
ck(r.elite,'la ronda 4 no trae la Banda del Troll (o trae élites sueltas)');ck(r.nv,'en la 12 no salen Nv 2, Nv 3 y la Patrulla grande');ck(r.salen,'la oleada no sale entera ('+r.salenTxt+')');ck(r.jefe15,'la ronda 15 de la partida larga no trae al Rey Goblin');
ck(r.key23&&r.jefe23,'la partida 3 de la Distópica no usa sus oleadas o su jefe');ck(r.sin4&&r.gen4,'la partida 4 no usa el generador');ck(r.fija,'élites con escolta o versiones de tamaño en el generador');ck(r.hp,'la vida no crece por ronda');ck(r.oro,'el oro no sube igual que la vida');ck(r.oroF,'el oro de las oleadas fijas no lleva su multiplicador por ronda (o se aplica en la partida 4)');ck(r.tick,'las Garrapatas pegadas a una torre sola atascan la oleada');
console.log(f.length?'FALLOS '+JSON.stringify(f)+' '+JSON.stringify(r):'oleadas fijas ok');console.log(errs.length?'ERRS '+JSON.stringify(errs):'ERRS []');await b.close();})();
