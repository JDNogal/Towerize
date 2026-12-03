// node tools/lab/oro_por_ronda.js <html v366> <html nuevo> > oro.json · oro de cada ronda 1-15 matando toda la oleada (v366: eras 1-2, partidas 1 y 4, 6 semillas; nuevo: partidas 1-3, 3 semillas). Sirve para recalcular OLFORO (oleadas_fijas.js) si cambian las oleadas fijas.
const R='C:/Users/Nogal/Documents/Towerize/';const {chromium}=require(R+'node_modules/playwright');const url=require('url');
(async()=>{const b=await chromium.launch();const out={};
for(const [nm,f] of [['v366',process.argv[2]],['ahora',process.argv[3]]]){const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',nm,e.message));
await p.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('rt-tutchoice','skip');}catch(e){}});
await p.goto(url.pathToFileURL(f).href);await p.waitForTimeout(1000);
out[nm]=await p.evaluate(([JOBS,SEEDS])=>{INTRO.on=false;STO.intro=1;OPT.hints=false;OPT.eter=false;const res={};
 const setup=(era,pz,seed)=>{let a=seed>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  ERA=era;OPT.u_era=1;STO.p=era===1?pz-1:3;STO.bb=era===2?pz-1:0;for(let tr=0;tr<8;tr++){startGame(15);chooseHero('reinhart');for(let i=0;i<5&&DLG.on;i++)dlgEnd();S.chests={};S.evts={};RL.open=false;HQ.q=[];
  for(let n=0;n<4&&!(S.ends&&S.ends.length>=2);n++){for(let i=0;i<5&&DLG.on;i++)dlgEnd();for(let pi=0;pi<3;pi++){S.pi=pi;const o=S.offers[pi];let ok=0;for(let r=0;r<4&&!ok;r++){for(let by=0;by<BN&&!ok;by++)for(let bx=0;bx<BN&&!ok;bx++)if(check(bx,by,o.p)===0){placePiece(bx,by);ok=1;}if(!ok)rotO(o);}if(ok)break;}S.phase='build';}
  if(S.ends&&S.ends.length>=2)break;}return S.ends.slice();};
 for(const [era,pz] of JOBS){const tot=[];for(const seed of SEEDS){const E0=setup(era,pz,seed);
  for(let r=1;r<=15;r++){S.round=r;S.ends=E0.slice();S.phase='build';S.hp=9999;try{makePortals(r===15||(typeof bossRound==='function'&&bossRound(r))?true:null);}catch(e){makePortals(null);}
   S.gold=0;let n=0;startWave();let t=0;while(S.phase==='wave'&&t<400){for(const e of S.enemies)if(e.hp>0){e.hp=0;n++;}update(.1);t+=.1;}
   tot[r]=tot[r]||{g:0,n:0};tot[r].g+=S.gold/SEEDS.length;tot[r].n+=n/SEEDS.length;}}
  res[era+'-'+pz]=tot.slice(1).map(x=>[Math.round(x.g),Math.round(x.n)]);}
 return res;},nm==='v366'?[[[1,1],[1,4],[2,1],[2,4]],[1,2,3,4,5,6]]:[[[1,1],[1,2],[1,3],[2,1],[2,2],[2,3]],[1,2,3]]);await p.close();}
console.log(JSON.stringify(out));await b.close();})();
