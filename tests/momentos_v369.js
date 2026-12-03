// v369 · Momentos: aviso de jefe en la fase de construir, presentación del jefe (lento, control bloqueado, cámara, nombre; saltable la
// segunda vez), carteles de élite y mini élite, barras de vida arriba por rango, opción «Presentaciones», núcleo en peligro, jefe
// derrotado y el «¡Nuevo enemigo!» que espera a que acabe el momento. Capturas en PC y móvil.
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const f=[];const ck=(c,m)=>{if(!c)f.push(m);};const OUT=path.join(__dirname,'out');
for(const [nm,opt] of [['pc',{viewport:{width:1280,height:720}}],['movil',devices['iPhone 13 landscape']]]){
 const c=await b.newContext(opt);const p=await c.newPage();p.on('pageerror',e=>errs.push(nm+': '+e.message));
 await p.addInitScript(()=>{window.MOM_FORCE=1;try{localStorage.clear();localStorage.setItem('rt-tutchoice','skip');localStorage.setItem('rt-guia','1');}catch(e){}});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(900);
 const clean=()=>p.evaluate(()=>{document.querySelectorAll('.achpop,.ach-toast,#achq').forEach(e=>e.remove());});
 // partida en la ronda 15, fase de construir: aviso «se acerca un jefe» en silueta
 await p.evaluate(()=>{INTRO.on=false;STO.intro=1;{const i=document.getElementById('intro');if(i)i.style.display='none';}OPT.hints=false;OPT.eter=false;ERA=1;OPT.u_era=1;startGame(15);chooseHero('reinhart');for(let i=0;i<5&&DLG.on;i++)dlgEnd();S.chests={};S.evts={};RL.open=false;HQ.q=[];
  for(let pi=0;pi<3;pi++){S.pi=pi;const o=S.offers[pi];let ok=0;for(let r=0;r<4&&!ok;r++){for(let by=0;by<BN&&!ok;by++)for(let bx=0;bx<BN&&!ok;bx++)if(check(bx,by,o.p)===0){placePiece(bx,by);ok=1;}if(!ok)rotO(o);}if(ok)break;}
  RL.open=false;S.round=15;S.phase='build';S.gold=99999;});
 await p.waitForTimeout(700);await clean();
 const a=await p.evaluate(()=>{const el=document.getElementById('momann');return {on:!!el&&el.classList.contains('on'),t:el?el.innerText:'',sil:!!(el&&el.querySelector('.momsil'))};});
 ck(a.on&&/se acerca un jefe/i.test(a.t)&&/\?\?\?/.test(a.t)&&a.sil,nm+': no sale el aviso del jefe en silueta '+JSON.stringify(a));
 await p.screenshot({path:path.join(OUT,'momentos_aviso_'+nm+'.png')});
 // sale el jefe: presentación
 await p.evaluate(()=>{for(const q of S.portals){q.sq=[];q.sqm=[];q.plan={norm:0,fast:0,tank:0,custodian:0,mini:0,elite:0,boss:0};}startWave();S.enemies=[];S.speed=1;spawnEnemy('boss',S.portals[0],null);});
 await p.waitForTimeout(1300);await clean();
 const pr=await p.evaluate(()=>({on:!!MOM.on,skip:MOM.on&&MOM.on.skip,ov:document.getElementById('momov').className,name:document.querySelector('#momov .momcard b').textContent,nec:!!(document.getElementById('nenot')||{}).classList&&document.getElementById('nenot').classList.contains('on'),q:NEC.q.includes('kgob')||NEC.cur==='kgob'}));
 ck(pr.on&&!pr.skip&&/on/.test(pr.ov)&&/name/.test(pr.ov)&&pr.name==='Rey Goblin',nm+': no sale la presentación del jefe '+JSON.stringify(pr));
 ck(!pr.nec,nm+': el «¡Nuevo enemigo!» sale en plena presentación');
 await p.screenshot({path:path.join(OUT,'momentos_jefe_'+nm+'.png')});
 // control bloqueado: el espacio no pausa y un clic no la salta la primera vez
 const sp0=await p.evaluate(()=>S.speed);await p.keyboard.press(' ');await p.mouse.click(400,400);await p.waitForTimeout(150);
 const bl=await p.evaluate(()=>({sp:S.speed,on:!!MOM.on}));ck(bl.sp===sp0&&bl.on,nm+': durante la presentación se puede tocar el juego o saltarla la primera vez '+JSON.stringify(bl));
 await p.waitForTimeout(2200);await clean();
 const af=await p.evaluate(()=>({on:!!MOM.on,bars:[...document.querySelectorAll('#mombars .mombar')].map(x=>x.className),nec:NEC.cur==='kgob'||NEC.q.includes('kgob')||SEEN.en.kgob}));
 ck(!af.on&&af.bars.length>=1&&af.bars[0].includes('t-b'),nm+': tras la presentación no queda la barra del jefe '+JSON.stringify(af));
 // élite y mini élite: carteles y barras más cortas
 await p.evaluate(()=>{spawnEnemy('warlord',S.portals[0],null);spawnEnemy('troll',S.portals[0],null);});await p.waitForTimeout(600);await clean();
 const el=await p.evaluate(()=>({ban:[...document.querySelectorAll('#momban .mombn')].map(x=>x.className),bars:document.querySelectorAll('#mombars .mombar').length,tabs:document.querySelectorAll('#mombars .momtab').length,w0:Math.round(document.querySelector('#mombars .mombar').getBoundingClientRect().width),sel0:document.querySelector('#mombars .mombar').className,slow:!!MOM.slow}));
 ck(el.ban.some(x=>x.includes('t-e'))&&el.ban.some(x=>x.includes('t-m')),nm+': faltan los carteles de élite y mini élite '+JSON.stringify(el));
 ck(el.bars===1&&el.tabs===3&&/t-b/.test(el.sel0),nm+': no hay una sola barra (la del jefe) con 3 pestañas '+JSON.stringify(el));
 await p.screenshot({path:path.join(OUT,'momentos_barras_'+nm+'.png')});
 // tocar la pestaña del mini élite cambia la barra (más corta)
 const tb=await p.evaluate(()=>{const r=document.querySelectorAll('#mombars .momtab')[2].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});await p.mouse.click(tb[0],tb[1]);await p.waitForTimeout(100);
 const sw=await p.evaluate(()=>{const b=document.querySelector('#mombars .mombar');return {c:b.className,w:Math.round(b.getBoundingClientRect().width),n:b.innerText};});
 ck(/t-m/.test(sw.c)&&sw.w<el.w0&&/Troll/.test(sw.n),nm+': la pestaña no cambia la barra al mini élite '+JSON.stringify(sw));
 await p.screenshot({path:path.join(OUT,'momentos_pestana_'+nm+'.png')});
 // núcleo en peligro
 await p.evaluate(()=>{S.hp=3;});await p.waitForTimeout(300);ck(await p.evaluate(()=>document.body.classList.contains('momdng')),nm+': con 3 de vida no sale el núcleo en peligro');
 await p.evaluate(()=>{S.hp=20;});
 // segunda vez: más corta y se salta con un clic
 await p.evaluate(()=>{S.enemies=[];MOM.slow=null;spawnEnemy('boss',S.portals[0],null);});await p.waitForTimeout(600);
 const s2=await p.evaluate(()=>({on:!!MOM.on,skip:MOM.on&&MOM.on.skip,dur:MOM.on&&MOM.on.dur,t:MOM.on&&MOM.on.t,live:MOM.on&&S.enemies.includes(MOM.on.e),hp:MOM.on&&MOM.on.e.hp,q:MOM.q.length,seen:JSON.stringify(MOM.seen),n:S.enemies.filter(e=>e.t==='kgob').length}));ck(s2.on&&s2.skip&&s2.dur<2,nm+': la segunda vez no es más corta o no se puede saltar '+JSON.stringify(s2));
 const hit=await p.evaluate(()=>{const e=document.elementFromPoint(300,300);return (e.id||e.className)+' t='+(MOM.on&&MOM.on.t);});await p.mouse.click(300,300);await p.waitForTimeout(150);ck(await p.evaluate(()=>!MOM.on),nm+': el clic no salta la presentación '+hit);
 // opción «Nunca»: sin presentación, pero con cartel
 await p.evaluate(()=>{OPT.momp='never';S.enemies=[];spawnEnemy('boss',S.portals[0],null);});await p.waitForTimeout(400);
 const nv=await p.evaluate(()=>({on:!!MOM.on,ban:[...document.querySelectorAll('#momban .mombn.t-b')].length}));ck(!nv.on&&nv.ban>=1,nm+': con «Nunca» sigue saliendo la presentación o falta el cartel '+JSON.stringify(nv));
 // jefe derrotado
 await p.evaluate(()=>{OPT.momp='always';const k=S.enemies.find(e=>e.t==='kgob');for(const q of S.enemies)if(q.t==='porter')q.hp=0;k.hp=0;});await p.waitForTimeout(400);await clean();
 const dn=await p.evaluate(()=>({boom:MOM.booms.length,ban:[...document.querySelectorAll('#momban .mombn.down')].length,duck:MOM.duck<1}));
 ck(dn.boom>=1&&dn.ban>=1&&dn.duck,nm+': al derrotar al jefe no hay explosión, cartel o baja la música '+JSON.stringify(dn));
 await p.screenshot({path:path.join(OUT,'momentos_derrotado_'+nm+'.png')});
 await p.evaluate(()=>{OPT.momp='always';});
 await c.close();}
console.log(f.length?'FALLOS '+JSON.stringify(f):'momentos ok');console.log(errs.length?'ERRS '+JSON.stringify(errs):'ERRS []');await b.close();})();
