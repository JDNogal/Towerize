// v371 · Primera partida (espacio de guardado nuevo): «Nueva partida» no pregunta nada y va directa a la historia;
// justo después de «firmas hostiles» se abre el libro con las 3 opciones de tutorial y cada una sigue bien:
// completo → empieza el tutorial y se cuenta el resto de la historia; rápido → el repaso y luego el resto; saltar → el resto.
// Al final, la elección de héroe. Y el tutorial completo desde Ayuda (sin haber visto la historia) no vuelve a preguntar. Con SHOT=1 guarda capturas en tests/out/.
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[],fails=[];const out=path.join(__dirname,'out');
const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:path.join(out,n+'.png')});};
for(const dev of ['pc','movil'])for(const mode of ['tutfull','tutquick','tutskip']){
 const ctx=await b.newContext(dev==='pc'?{viewport:{width:1280,height:720}}:{...devices['iPhone 13 landscape']});const p=await ctx.newPage();p.on('pageerror',x=>errs.push(dev+' '+mode+': '+x.message));
 await p.addInitScript(()=>{try{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1);}}catch(e){}});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1000);
 await p.evaluate(()=>{const i=document.getElementById('intro');if(i)i.style.display='none';INTRO.on=false;});
 const st=()=>p.evaluate(()=>({step:LB.open?LB.step:null,lb:!!LB.open,tut:!!(S&&S.tut),qs:!!QS.on,dlg:!!DLG.on,last:DLG.on&&DLG.lines[DLG.i]?DLG.lines[DLG.i].t:'',hpick:!!RL.hpick,comic:!!CMC.on}));
 // «Nueva partida» desde la portada
 await p.evaluate(()=>{const q=document.createElement('button');q.dataset.a='newgame';act({target:q,stopPropagation(){},preventDefault(){}});});
 await p.waitForTimeout(1200);let s=await st();
 if(s.step==='learn')fails.push(dev+' '+mode+': «Nueva partida» pregunta el tutorial antes de la historia');
 if(!s.comic&&!s.dlg)fails.push(dev+' '+mode+': «Nueva partida» no lleva a la historia');
 // avanzar la historia hasta que se abra el libro
 let saw=false;for(let i=0;i<60;i++){s=await st();if(s.step==='learn')break;if(/firmas hostiles/.test(s.last)&&!saw){saw=true;if(mode==='tutfull'){await p.evaluate(()=>{DLG.n=DLG.full.length;dlgRender();});await p.waitForTimeout(150);await shot(p,'v371_firmas_'+dev);}}
  await p.evaluate(()=>{if(CMC.on){CMC.lock=0;comicNext();}else if(DLG.on){DLG.n=DLG.full.length;dlgNext();}});await p.waitForTimeout(i===0?700:120);}
 await p.waitForTimeout(900);s=await st();
 if(s.step!=='learn')fails.push(dev+' '+mode+': no se abre el libro con la elección de tutorial');
 if(!saw)fails.push(dev+' '+mode+': el libro sale sin haber llegado a «firmas hostiles»');
 if(dev==='pc'&&mode==='tutfull')await shot(p,'v371_libro_pc');if(dev==='movil'&&mode==='tutfull')await shot(p,'v371_libro_movil');
 const nb=await p.evaluate(()=>['tutfull','tutquick','tutskip'].map(a=>!!document.querySelector('#comp [data-a="'+a+'"]')));if(nb.includes(false))fails.push(dev+' '+mode+': faltan opciones en el libro '+nb);
 if(await p.evaluate(()=>!!document.querySelector('#comp [data-a="lbcover"]')))fails.push(dev+' '+mode+': el libro de la historia lleva «Menú»');
 // elegir
 if(mode==='tutskip'){await p.click('#comp [data-a="tutskip"]');await p.waitForTimeout(700);s=await st();if(s.step!=='skip')fails.push(dev+': saltar no enseña «Tutorial saltado»');if(dev==='pc')await shot(p,'v371_saltado_pc');await p.click('#comp [data-a="skipok"]');}
 else{await p.click(`#comp [data-a="${mode}"]`);await p.waitForTimeout(300);await p.click('#comp [data-a="tutgo"]');}
 await p.waitForTimeout(1400);s=await st();
 if(mode==='tutfull'&&!s.tut)fails.push(dev+': completo no empieza el tutorial');
 if(mode==='tutquick'){if(!s.qs)fails.push(dev+': rápido no abre el repaso');else{if(dev==='pc')await shot(p,'v371_rapido_pc');if(dev==='movil')await shot(p,'v371_rapido_movil');
  if(!(await p.evaluate(()=>{const r=document.querySelector('#qsc');if(!r)return false;const b=r.getBoundingClientRect();return b.width>50&&b.height>30&&getComputedStyle(document.getElementById('menu')).display!=='none';})))fails.push(dev+': el repaso rápido no se ve en partida');
  for(let i=0;i<14&&(await st()).qs;i++){await p.evaluate(()=>{const b=[...document.querySelectorAll('#msetup button')].find(x=>/Continuar|jugar/i.test(x.textContent));if(b)b.click();});await p.waitForTimeout(250);}
  await p.waitForTimeout(900);/* al acabar el repaso, la guía «Juega a tu manera» (como antes) */if(!(await p.evaluate(()=>!!(LB.open&&LB.msg&&LB.msg.key==='guia'))))fails.push(dev+': rápido: al acabarlo no sale la guía de opciones');
  await p.evaluate(()=>{const c=document.querySelector('#comp [data-a="guiacont"]');if(c)c.click();});await p.waitForTimeout(1200);}}
 // el resto de la historia y después elegir héroe
 s=await st();if(!s.dlg)fails.push(dev+' '+mode+': tras elegir no sigue la historia ('+JSON.stringify(s)+')');
 else if(/firmas hostiles/.test(s.last)||/Reinhart, capitán/.test(s.last))fails.push(dev+' '+mode+': la historia vuelve a empezar');
 for(let i=0;i<30&&(await st()).dlg;i++){await p.evaluate(()=>{DLG.n=DLG.full.length;dlgNext();});await p.waitForTimeout(100);}
 await p.waitForTimeout(900);s=await st();if(!s.hpick)fails.push(dev+' '+mode+': al acabar la historia no sale elegir héroe');
 if(dev==='pc'&&mode==='tutskip')await shot(p,'v371_heroe_pc');
 const ch=await p.evaluate(()=>localStorage.getItem('rt-tutchoice'));if(ch!==({tutfull:'full',tutquick:'quick',tutskip:'skip'})[mode])fails.push(dev+' '+mode+': no se guarda la elección ('+ch+')');
 await ctx.close();}
{// tutorial completo desde Ayuda sin haber visto la historia: la historia entera y sin volver a preguntar
 const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',x=>errs.push('ayuda: '+x.message));
 await p.addInitScript(()=>{try{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1);}localStorage.setItem('rt-guia','1');}catch(e){}});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1000);
 await p.evaluate(()=>{const i=document.getElementById('intro');if(i)i.style.display='none';INTRO.on=false;const q=document.createElement('button');q.dataset.a='tutfull';act({target:q,stopPropagation(){},preventDefault(){}});});
 await p.waitForTimeout(1200);let asked=false;
 for(let i=0;i<60;i++){const s=await p.evaluate(()=>({learn:LB.open&&LB.step==='learn',dlg:DLG.on,c:CMC.on,ir:!!STO.irest}));if(s.learn)asked=true;if(i>3&&!s.ir&&!s.dlg&&!s.c)break;await p.evaluate(()=>{if(CMC.on){CMC.lock=0;comicNext();}else if(DLG.on){DLG.n=DLG.full.length;dlgNext();}});await p.waitForTimeout(150);}
 const e=await p.evaluate(()=>({tut:!!(S&&S.tut),h:!!RL.hpick,ir:!!STO.irest}));
 if(asked)fails.push('ayuda: el tutorial completo vuelve a preguntar qué tutorial');if(!e.tut||!e.h||e.ir)fails.push('ayuda: el tutorial completo no acaba en elegir héroe con la historia entera '+JSON.stringify(e));await p.close();}
await b.close();if(errs.length)console.log('ERRS',errs);if(fails.length||errs.length){console.log('FALLOS',JSON.stringify(fails,null,1));process.exit(1);}console.log('ok');})();
