// v371 (Nogal, 10-dic) · Cursor propio: el cristal de ÉTER. En PC: cristal en el mapa, en los botones (versión «pulsable») y al hacer clic;
// la barra «Tamaño del cursor» (Opciones › Gráficos, ×1 a ×3 de 0,1 en 0,1) lo cambia al momento y se guarda. En táctil no se toca nada.
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const fails=[],errs=[];
 const ctx=await b.newContext({viewport:{width:1280,height:720}});const p=await ctx.newPage();p.on('pageerror',x=>errs.push(x.message));
 await p.addInitScript(()=>{try{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1);}}catch(e){}});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(900);
 await p.evaluate(()=>{const i=document.getElementById('intro');if(i)i.style.display='none';INTRO.on=false;});
 const cur=sel=>p.evaluate(s=>{const e=document.querySelector(s);return e?getComputedStyle(e).cursor:'(no está)';},sel);
 const has=(v,st)=>v.includes('data:image/svg')&&v.includes(encodeURIComponent(st===1?'#2cc4dc':'#1aa8c4'));
 if(!has(await cur('body'),0))fails.push('el cursor normal no es el cristal');
 const bsel=await p.evaluate(()=>{const e=[...document.querySelectorAll('button,[data-a]')].find(e=>e.offsetParent&&getComputedStyle(e).cursor.includes('svg'));if(!e)return null;e.id=e.id||'zzbtn';return '#'+e.id;});
 if(!bsel||!has(await cur(bsel),1))fails.push('los botones no llevan el cristal «pulsable»');
 // el dibujo se pinta de verdad (no sale transparente)
 const px=await p.evaluate(()=>new Promise(r=>{const m=/url\("([^"]+)"\)/.exec(ecurURL(0,1))[1];const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,40,40).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>100)n++;r(n);};im.onerror=()=>r(-1);im.src=m;}));
 if(px<80)fails.push('la imagen del cristal no se pinta ('+px+' píxeles)');
 // clic: brilla y deja destello
 await p.mouse.move(640,400);await p.mouse.down();const clk=await p.evaluate(()=>[document.documentElement.classList.contains('ecclk'),!!document.querySelector('.ecfl')]);await p.mouse.up();
 if(!clk[0]||!clk[1])fails.push('al hacer clic el cristal no brilla o no sale el destello');
 // opción de tamaño
 await p.evaluate(()=>{OP.tab='gf';lbOpen('op');});await p.waitForTimeout(700);
 const sl=await p.$('input[type=range][data-o="'+(await p.evaluate(()=>OPTS.findIndex(o=>o.key==='csz')))+'"]');
 if(!sl)fails.push('no sale la barra «Tamaño del cursor» en Opciones › Gráficos');
 else{if(process.env.SHOT)await p.screenshot({path:path.join(__dirname,'out','cursor_opcion.png')});
  await sl.evaluate(e=>{e.value='1.7';e.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForTimeout(100);
  const w=await p.evaluate(()=>{const m=/width%3D%22(\d+)%22/.exec(getComputedStyle(document.body).cursor);return m?+m[1]:0;});
  if(w!==68)fails.push('a ×1,7 el cursor no mide 68 px ('+w+')');
  if(await p.evaluate(()=>JSON.parse(localStorage.getItem('rt-opts')).csz)!==1.7)fails.push('el tamaño no se guarda');
  const out=await sl.evaluate(e=>e.closest('label').querySelector('output').textContent);if(out!=='×1,7')fails.push('la barra no enseña ×1,7 ('+out+')');}
 await ctx.close();
 // móvil: ni opción ni cursor
 const c2=await b.newContext({...devices['iPhone 13 landscape']});const m=await c2.newPage();m.on('pageerror',x=>errs.push('móvil: '+x.message));
 await m.goto('file://'+process.argv[2]);await m.waitForTimeout(900);
 if(await m.evaluate(()=>getComputedStyle(document.body).cursor.includes('svg')||optVis(OPTS.find(o=>o.key==='csz'))))fails.push('en móvil sale el cursor o su opción');
 await b.close();for(const f of fails)console.log('✗ '+f);for(const e of errs)console.log('✗ error: '+e);if(!fails.length&&!errs.length)console.log('cursor de ÉTER ok');process.exit(fails.length||errs.length?1:0);})();
