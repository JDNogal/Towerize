// node sonda_semillas.js <html> <salida.json> · cómo empieza cada semilla (sin jugar): cofres, eventos, oro, mazo, piezas ofrecidas
const {JSDOM,VirtualConsole}=require('jsdom');const vc=new VirtualConsole();vc.on('jsdomError',()=>{});const fs=require('fs');
const [,,file,outF]=process.argv;const H={1:['reinhart','sylvana','radagast','yrsa'],2:['korr','ferro','kai','vega']};const ERA=+(process.env.ERA||1),SS=(process.env.SEMILLAS||'1,2,3,4').split(',').map(Number);
const res=[];let pend=0;
function uno(pz,hero,seed){return new Promise(ok=>{const dom=new JSDOM(fs.readFileSync(file,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'http://localhost/',virtualConsole:vc,
 beforeParse(w){const c=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:0}):()=>{},set:()=>true});w.matchMedia=()=>({matches:false});w.HTMLCanvasElement.prototype.getContext=()=>c;w.structuredClone=globalThis.structuredClone;
  w.Element.prototype.getBoundingClientRect=function(){return{left:0,top:0,right:900,bottom:900,width:900,height:900,x:0,y:0};};w.requestAnimationFrame=()=>0;}});
 const w=dom.window;setTimeout(()=>{try{
  w.eval(`OPT.hints=false;try{localStorage.setItem('rt-tutdone','1');localStorage.setItem('rt-tutchoice','skip');}catch(e){};try{INTRO.on=false;STO.intro=1;}catch(e){};for(const h in HEROES)delete HEROES[h].lockTxt;`+(ERA===1?`STO.p=${pz-1};STO.bb=0;`:`STO.p=3;STO.bb=${pz-1};`));
  const r=JSON.parse(w.eval(`(function(){let a=${seed}>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
   ERA=${ERA};startGame(15);chooseHero('${hero}');const c=BN>>1;
   const pos=k=>k.split(',').map(Number),d=k=>{const[x,y]=pos(k);return Math.abs(x-c)+Math.abs(y-c);},lado=k=>{const[x,y]=pos(k);return (y<c?'N':y>c?'S':'')+(x<c?'O':x>c?'E':'');};
   const ch=Object.keys(S.chests).filter(k=>S.chests[k]),ev=Object.keys(S.evts||{}).filter(k=>S.evts[k]);
   const ends=collectEnds();
   return JSON.stringify({gold:S.gold,deck:S.deck,salida:ends.map(e=>e.bx+','+e.by),cofres:ch.map(k=>k+'(d'+d(k)+','+lado(k)+')'),eventos:ev.map(k=>S.evts[k]+'@'+k+'(d'+d(k)+','+lado(k)+')'),
    lados:[...new Set([...ch,...ev].map(lado))].length,dmed:([...ch,...ev].reduce((s,k)=>s+d(k),0)/Math.max(1,ch.length+ev.length)).toFixed(1),
    reliq:S.relics.slice(),piezas:(S.offers||[]).map(o=>{try{return (o.p||[]).length+'x'}catch(e){return '?'}})});})()`));
  res.push({pz,hero,seed,...r});}catch(e){res.push({pz,hero,seed,err:e.message});}w.close();ok();},300);});}
(async()=>{for(const pz of [1,2,3])for(const hero of H[ERA])for(const seed of SS)await uno(pz,hero,seed);fs.writeFileSync(outF,JSON.stringify(res,null,1));console.log('hecho',res.length);process.exit(0);})();
