// 10-dic (Nogal) · Libro: al abrirse con el ratón quieto encima de algo no sale ningún bocadillo hasta mover el ratón;
// y el bocadillo de una habilidad sale debajo de la fila, sin tapar las de al lado (se pasa de una a otra sin salir)
const {chromium}=require('playwright');const path=require('path');(async()=>{const b=await chromium.launch();const errs=[],fails=[];
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',x=>errs.push(x.message));
await p.addInitScript(()=>{try{localStorage.setItem('rt-tutdone','1');localStorage.setItem('rt-tutchoice','skip');}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1000);
await p.evaluate(()=>{const i=document.getElementById('intro');if(i)i.style.display='none';INTRO.on=false;STO.intro=1;openHero();});await p.waitForTimeout(900);
const pop=()=>p.evaluate(()=>{const h=document.getElementById('hpop');const r=h.getBoundingClientRect();return{on:h.style.display==='block',txt:h.textContent.slice(0,40),r:{l:r.left,t:r.top,r:r.right,b:r.bottom}};});
// 1) un bocadillo del libro que no sea de habilidad (p. ej. la torre del mazo inicial)
const q=await p.evaluate(()=>{const e=[...document.querySelectorAll('#comp .lbhpc [data-tip]')].find(x=>!x.closest('.habs'));if(!e)return null;const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};});
if(!q)fails.push('no encuentro un bocadillo en la ficha del héroe');
else{await p.evaluate(()=>{lbClose&&lbClose(true);});await p.waitForTimeout(800);await p.mouse.move(q.x,q.y);await p.waitForTimeout(200);
 await p.evaluate(()=>openHero());await p.waitForTimeout(900);
 if((await pop()).on)fails.push('al abrir el libro con el ratón quieto encima, ya sale el bocadillo');
 await p.mouse.move(q.x+3,q.y+2,{steps:3});await p.waitForTimeout(400);
 if(!(await pop()).on)fails.push('al mover el ratón después, no sale el bocadillo');}
// 2) habilidades: el bocadillo de la 1.ª no tapa la 2.ª y se pasa de una a otra directamente
const hs=await p.evaluate(()=>[...document.querySelectorAll('#comp .lbhpc .habs [data-tip]')].map(e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,l:r.left,t:r.top,r:r.right,b:r.bottom};}));
if(hs.length<2)fails.push('no encuentro las habilidades');
else{await p.mouse.move(hs[0].x,hs[0].y,{steps:4});await p.waitForTimeout(400);const a=await pop();
 const tapa=h=>!(a.r.r<=h.l||a.r.l>=h.r||a.r.b<=h.t||a.r.t>=h.b);
 if(!a.on)fails.push('no sale el bocadillo de la 1.ª habilidad');else if(hs.slice(1).some(tapa))fails.push('el bocadillo de la 1.ª habilidad tapa las de al lado');
 await p.screenshot({path:path.join(__dirname,'out','libro_habilidad_pc.png')});
 await p.mouse.move(hs[1].x,hs[1].y,{steps:6});await p.waitForTimeout(400);const c=await pop();
 if(!c.on||c.txt===a.txt)fails.push('al pasar a la 2.ª habilidad no cambia el bocadillo');}
await b.close();if(errs.length)console.log('ERRS',errs);if(fails.length||errs.length){console.log('FALLOS',JSON.stringify(fails));process.exit(1);}console.log('ok');})();
