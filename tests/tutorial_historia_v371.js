// v371 · Primera partida (espacio de guardado nuevo), orden de Nogal (10-dic): «Nueva partida» → la historia entera → elegir héroe
// → el libro pregunta tutorial completo / rápido / saltar → empieza lo elegido con ese héroe (el completo, sin volver a elegir héroe).
// En esa partida, al elegir héroe no sale «‹ Duración» ni el resumen. Y el tutorial completo desde Ayuda no vuelve a preguntar. Con SHOT=1 guarda capturas en tests/out/.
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
 let saw=false,last=false;for(let i=0;i<60;i++){s=await st();if(s.step==='learn'||s.step==='hero'||s.step==='res')break;if(/elija quién nos acompaña/.test(s.last)&&!last){last=true;}if(/firmas hostiles/.test(s.last)&&!saw){saw=true;}
  await p.evaluate(()=>{if(CMC.on){CMC.lock=0;comicNext();}else if(DLG.on){DLG.n=DLG.full.length;dlgNext();}});await p.waitForTimeout(i===0?700:120);}
 await p.waitForTimeout(900);s=await st();
 // elegir héroe (va con la historia), antes de preguntar el tutorial
 if(s.step!=='hero')fails.push(dev+' '+mode+': al acabar la historia no sale elegir héroe ('+s.step+')');
 if(!saw||!last)fails.push(dev+' '+mode+': la historia no se cuenta entera antes de elegir héroe');
 if(await p.evaluate(()=>!!document.querySelector('#comp [data-a="herobk"]')))fails.push(dev+' '+mode+': al elegir héroe en la primera partida sale «‹ Duración»');
 if(mode==='tutfull')await shot(p,'v371_heroe_'+dev);
 const hid=mode==='tutquick'?'sylvana':'reinhart';
 await p.evaluate(id=>{RL.hsel=id;renderHeroPick();},hid);await p.waitForTimeout(300);
 await p.click('#comp [data-a="pickhero"]');await p.waitForTimeout(500);
 if(await p.evaluate(()=>LB.step==='res'))fails.push(dev+' '+mode+': en la primera partida sale el resumen tras elegir héroe');
 await p.waitForTimeout(1500);s=await st();
 if(s.step!=='learn')fails.push(dev+' '+mode+': tras elegir héroe no se abre el libro con la elección de tutorial ('+s.step+')');
 if(mode==='tutfull')await shot(p,'v371_libro_'+dev);
 const nb=await p.evaluate(()=>['tutfull','tutquick','tutskip'].map(a=>!!document.querySelector('#comp [data-a="'+a+'"]')));if(nb.includes(false))fails.push(dev+' '+mode+': faltan opciones en el libro '+nb);
 if(await p.evaluate(()=>!!document.querySelector('#comp [data-a="lbcover"]')))fails.push(dev+' '+mode+': el libro de la primera partida lleva «Menú»');
 // elegir el tutorial: empieza ya
 if(mode==='tutskip'){await p.click('#comp [data-a="tutskip"]');await p.waitForTimeout(700);s=await st();if(s.step!=='skip')fails.push(dev+': saltar no enseña «Tutorial saltado»');await shot(p,'v371_saltado_'+dev);await p.click('#comp [data-a="skipok"]');}
 else{await p.click(`#comp [data-a="${mode}"]`);await p.waitForTimeout(300);await p.click('#comp [data-a="tutgo"]');}
 await p.waitForTimeout(1600);s=await st();
 if(mode==='tutquick'){if(!s.qs)fails.push(dev+': rápido no abre el repaso');else{await shot(p,'v371_rapido_'+dev);
  if(!(await p.evaluate(()=>{const r=document.querySelector('#comp video.qtclip');if(!r||!LB.open||LB.step!=='quick')return false;const b=r.getBoundingClientRect();return b.width>50&&b.height>30&&r.readyState>=2&&!r.paused;})))fails.push(dev+': el repaso rápido no se ve en el libro o su escena no se reproduce');
  for(let i=0;i<14&&(await st()).qs;i++){await p.evaluate(()=>{const b=[...document.querySelectorAll('#comp button')].find(x=>/Continuar|jugar/i.test(x.textContent));if(b)b.click();});await p.waitForTimeout(250);}
  await p.waitForTimeout(900);if(!(await p.evaluate(()=>!!(LB.open&&LB.msg&&LB.msg.key==='guia'))))fails.push(dev+': rápido: al acabarlo no sale la guía de opciones');
  await p.evaluate(()=>{const c=document.querySelector('#comp [data-a="guiacont"]');if(c)c.click();});await p.waitForTimeout(1500);}}
 const g=await p.evaluate(()=>({tut:!!(S&&S.tut),hero:S&&S.hero?S.hero.id:null,lb:!!LB.open,step:LB.step,dlg:!!DLG.on,qs:!!QS.on,qsg:document.body.classList.contains('qsgame')}));
 if(mode==='tutfull'&&!g.tut)fails.push(dev+': completo no empieza el tutorial');
 if(mode!=='tutfull'&&g.tut)fails.push(dev+' '+mode+': empieza el tutorial completo sin elegirlo');
 if(g.hero!==hid)fails.push(dev+' '+mode+': la partida no empieza con el héroe elegido ('+g.hero+')');
 if(g.lb||g.dlg||g.qs||g.qsg)fails.push(dev+' '+mode+': no empieza la partida (queda algo abierto) '+JSON.stringify(g));
 if(dev==='pc')await shot(p,'v371_juego_'+mode);
 const ch=await p.evaluate(()=>localStorage.getItem('rt-tutchoice'));if(ch!==({tutfull:'full',tutquick:'quick',tutskip:'skip'})[mode])fails.push(dev+' '+mode+': no se guarda la elección ('+ch+')');
 await ctx.close();}
{// tutorial completo desde Ayuda sin haber visto la historia: la historia entera y sin volver a preguntar
 const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',x=>errs.push('ayuda: '+x.message));
 await p.addInitScript(()=>{try{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1);}localStorage.setItem('rt-guia','1');}catch(e){}});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1000);
 await p.evaluate(()=>{const i=document.getElementById('intro');if(i)i.style.display='none';INTRO.on=false;const q=document.createElement('button');q.dataset.a='tutfull';act({target:q,stopPropagation(){},preventDefault(){}});});
 await p.waitForTimeout(1200);let asked=false,seen=false;
 for(let i=0;i<60;i++){const s=await p.evaluate(()=>({learn:LB.open&&LB.step==='learn',dlg:DLG.on,c:CMC.on,}));if(s.learn)asked=true;if(s.dlg)seen=true;if(seen&&!s.dlg&&!s.c)break;await p.evaluate(()=>{if(CMC.on){CMC.lock=0;comicNext();}else if(DLG.on){DLG.n=DLG.full.length;dlgNext();}});await p.waitForTimeout(150);}
 await p.waitForTimeout(1500);const e=await p.evaluate(()=>({tut:!!(S&&S.tut),h:!!(LB.open&&LB.step==='hero')}));
 if(asked)fails.push('ayuda: el tutorial completo vuelve a preguntar qué tutorial');if(!e.tut||!e.h)fails.push('ayuda: el tutorial completo no acaba en elegir héroe con la historia entera '+JSON.stringify(e));await p.close();}
await b.close();if(errs.length)console.log('ERRS',errs);if(fails.length||errs.length){console.log('FALLOS',JSON.stringify(fails,null,1));process.exit(1);}console.log('ok');})();
