// 9-dic · Las flechas ‹ › del libro no se montan encima de los botones de abajo (en móvil se montaban al elegir héroe, en el resumen, etc.)
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const fails=[];const errs=[];
for(const [dev,o] of [['pc',{viewport:{width:1280,height:720}}],['móvil',devices['iPhone 13 landscape']]]){const c=await b.newContext(o);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('rt-tutchoice','skip');localStorage.setItem('rt-guia','1');}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(900);
await p.evaluate(()=>{const i=document.getElementById('intro');if(i)i.style.display='none';INTRO.on=false;STO.intro=1;OPT.hints=false;startGame(15);});await p.waitForTimeout(1200);
const pisa=()=>p.evaluate(()=>{const out=[];const bs=[...document.querySelectorAll('#comp .lbft button')].filter(x=>x.offsetWidth);for(const a of document.querySelectorAll('#comp .bkarr')){const r=a.getBoundingClientRect();for(const x of bs){const q=x.getBoundingClientRect();const ix=Math.min(r.right,q.right)-Math.max(r.left,q.left),iy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(ix>2&&iy>2)out.push(a.className+' × '+x.textContent.trim());}}return out;});
let v=await pisa();if(v.length)fails.push(dev+' (elegir héroe): '+v.join(', '));
await p.evaluate(()=>{const x=document.querySelector('#comp [data-a="pickhero"]');x&&x.click();});await p.waitForTimeout(900);
v=await pisa();if(v.length)fails.push(dev+' (resumen): '+v.join(', '));
await c.close();}
console.log(fails.length?'FALLOS '+JSON.stringify(fails):'flechas_libro ok');console.log(errs.length?'ERRS '+JSON.stringify(errs):'ERRS []');await b.close();})();
