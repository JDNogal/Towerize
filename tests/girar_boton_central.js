// v371 (Nogal, 10-dic) · Al colocar una pieza, un clic con el botón central del ratón la gira (como R).
// Si se mantiene pulsado y se arrastra, mueve la cámara y no gira.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[],fails=[];p.on('pageerror',x=>errs.push(x.message));
 await p.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('rt-tutchoice','skip');}catch(e){}});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(900);
 await p.evaluate(()=>{const i=document.getElementById('intro');if(i)i.style.display='none';INTRO.on=false;STO.intro=1;OPT.hints=false;startGame(15);chooseHero('reinhart');if(DLG.on)dlgEnd();});await p.waitForTimeout(4500);
 await p.evaluate(()=>{S.pi=0;S.phase='place';RL.open=false;const r=$('relic');if(r)r.classList.remove('open');document.body.classList.remove('pcpick');const e=$('panel');if(e)e.style.visibility='hidden';ui();});
 const sig=()=>p.evaluate(()=>JSON.stringify(S.offers[S.pi].p));const cam=()=>p.evaluate(()=>CAM.x+','+CAM.y);
 const r=await p.evaluate(()=>{const r=cv.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];});
 const s0=await sig();await p.mouse.move(r[0],r[1]);await p.mouse.down({button:'middle'});await p.mouse.up({button:'middle'});await p.waitForTimeout(200);
 const s1=await sig();if(s1===s0)fails.push('el clic central no gira la pieza');
 const c0=await cam();await p.mouse.down({button:'middle'});await p.mouse.move(r[0]+120,r[1]+60,{steps:8});await p.mouse.up({button:'middle'});await p.waitForTimeout(200);
 if(await sig()!==s1)fails.push('arrastrar con el botón central gira la pieza');if(await cam()===c0)fails.push('arrastrar con el botón central ya no mueve la cámara');
 await p.keyboard.press('r');await p.waitForTimeout(150);if(await sig()===s1)fails.push('la tecla R ya no gira la pieza');
 await b.close();for(const f of fails)console.log('✗ '+f);for(const e of errs)console.log('✗ error: '+e);if(!fails.length&&!errs.length)console.log('girar con el botón central ok');process.exit(fails.length||errs.length?1:0);})();
