const {JSDOM,VirtualConsole}=require('jsdom');const vc=new VirtualConsole();const fs=require('fs');const L=__dirname+'/../../';
const dom=new JSDOM(fs.readFileSync(L+'../../index.html','utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'http://localhost/',virtualConsole:vc,
 beforeParse(w){const c=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:0}):()=>{},set:()=>true});w.matchMedia=()=>({matches:false});w.HTMLCanvasElement.prototype.getContext=()=>c;w.structuredClone=globalThis.structuredClone;
  w.Element.prototype.getBoundingClientRect=function(){return{left:0,top:0,right:900,bottom:900,width:900,height:900,x:0,y:0};};w.requestAnimationFrame=()=>0;}});
const w=dom.window;setTimeout(()=>{try{w.eval(fs.readFileSync(L+'bot4.js','utf8'));w.eval(fs.readFileSync(L+'sinergias.js','utf8'));w.eval(fs.readFileSync(L+'bot_perfiles.js','utf8'));
 w.eval(`OPT.hints=false;try{localStorage.setItem('rt-tutdone','1');localStorage.setItem('rt-tutchoice','skip');INTRO.on=false;STO.intro=1;}catch(e){};for(const h in HEROES)delete HEROES[h].lockTxt;STO.p=3;STO.bb=0;`);
 const r=w.eval(`(function(){let a=2;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};ERA=2;
  const o=BOTP.play({hero:'ferro',rounds:15,seed:2,perfil:'nogal',maxSteps:9});const cfg={perfil:'nogal',sabe:true,seed:2};BOTDBG.place(cfg);const g1=S.gold,ph=S.phase,n1=S.list.length;S.botLog.bf=[];BOTDBG.spend(cfg);const bf=JSON.stringify(S.botLog.bf);const tryMsg=bf+' '+S.msg+' n'+n1+'->'+S.list.length+' oro '+g1+'->'+S.gold+' fase '+ph+' lock '+placeLock();const T=BOTDBG.topo();const wb=BOTDBG.whatBuildV2({});
  const sp=BOTDBG.spots();let best=null,n=0;for(const q of sp){const v=BOTDBG.spotScore(q,wb.k,wb.zone);if(v>0)n++;if(!best||v>best.v)best={q,v};}
  return JSON.stringify({tryMsg,round:S.round,phase:S.phase,gold:S.gold,tw:S.list.map(t=>t.type+':'+t.zone),J:T.J,B:T.B,n:T.n,zone:BOTDBG.zoneV2(),wb:{k:wb.k,zone:wb.zone,alt:wb.alt},spots:sp.length,positivos:n,best});})()`);
 console.log(r);}catch(e){console.log('EXC',e.stack);}process.exit(0);},400);
