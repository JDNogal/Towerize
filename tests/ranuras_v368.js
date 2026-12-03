// v368 · Espacios de guardado: la primera vez se elige espacio (los que ya jugaban ven su progreso en el 1), cada espacio guarda aparte
// progreso, logros y partida (también la base de datos), las opciones se comparten, Opciones › Guardado deja usar, renombrar, borrar
// (nunca el que está en uso) y «Preguntar siempre al iniciar». Capturas en PC y móvil.
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const f=[];const ck=(c,m)=>{if(!c)f.push(m);};const OUT=path.join(__dirname,'out');
for(const [nm,opt] of [['pc',{viewport:{width:1280,height:720}}],['movil',devices['iPhone 13 landscape']]]){
 const c=await b.newContext(opt);const p=await c.newPage();p.on('pageerror',e=>errs.push(nm+': '+e.message));
 await p.addInitScript(()=>{window.RAN_FORCE=1;});
 const skip=async()=>{await p.waitForTimeout(900);for(let i=0;i<3;i++){await p.mouse.click(5,5);await p.waitForTimeout(350);}await p.waitForTimeout(700);};
 const url='file://'+process.argv[2];
 // un jugador de antes: progreso en las claves de siempre, sin espacio elegido
 await p.goto(url);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('rt-tutchoice','skip');localStorage.setItem('rt-story',JSON.stringify({p:3,bb:1,intro:1}));
  localStorage.setItem('rt-ach',JSON.stringify({tut_m:1,[Object.keys(ACH)[1]]:2}));localStorage.setItem('rt-opts',JSON.stringify(Object.assign({},OPT,{hints:false})));});
 await p.reload();await skip();
 const a=await p.evaluate(()=>({on:ranPickOn(),n:RAN.n,txt:(document.querySelector('.ranl')||{}).innerText||'',ach:Object.keys(ACHS).length}));
 ck(a.on&&a.n===1,nm+': la primera vez no sale la página de elegir espacio');ck(a.txt.includes('Era 2 · '+a.ach+'/')&&a.ach>=2&&/Nueva partida/.test(a.txt),nm+': el espacio 1 no enseña su progreso o los vacíos no dicen «Nueva partida» ('+a.txt.replace(/\n/g,' | ')+')');
 await p.evaluate(()=>{document.querySelectorAll('.achpop,.ach-toast,#achq').forEach(e=>e.remove());});
 await p.screenshot({path:path.join(OUT,'ranuras_elegir_'+nm+'.png')});
 // elige el 2 (tecla 2): se recarga en un espacio vacío, con las opciones de siempre
 await p.keyboard.press('2');await p.waitForLoadState('load');await skip();
 const s2=await p.evaluate(()=>({n:RAN.n,p:STO.p||0,ach:Object.keys(ACHS).length,hints:OPT.hints,pick:ranPickOn(),raw1:!!RAN.raw.get('rt-ach')}));
 ck(s2.n===2&&s2.p===0&&s2.ach===0,nm+': el espacio 2 no empieza de cero '+JSON.stringify(s2));ck(s2.hints===false,nm+': las opciones no se comparten');ck(!s2.pick,nm+': vuelve a preguntar sin «Preguntar siempre»');ck(s2.raw1,nm+': se ha tocado el espacio 1');
 // en el 2: un logro y una partida guardada, que van a sus claves y a su base de datos
 const sv=await p.evaluate(async()=>{achieve('tut_m');STO.p=1;saveSto();INTRO.on=false;startGame(15);chooseHero('reinhart');for(let i=0;i<5&&DLG.on;i++)dlgEnd();const ok=await saveRun(true);
  const dbs=indexedDB.databases?(await indexedDB.databases()).map(d=>d.name):[];
  return {ok,k2:!!RAN.raw.get('rt-s2-ach')&&!!RAN.raw.get('rt-s2-save'),k1:JSON.parse(RAN.raw.get('rt-ach')||'{}').tut_m===1,dbs};});
 ck(sv.k2&&sv.k1,nm+': lo del espacio 2 no va a sus claves '+JSON.stringify(sv));ck(!sv.dbs.length||sv.dbs.includes('towerize-s2'),nm+': la partida del espacio 2 no va a su base de datos '+JSON.stringify(sv.dbs));
 // Opciones › Guardado
 await p.goto(url);await skip();
 await p.evaluate(()=>{lbOpen('op');OP.tab='sv';renderOpts();});await p.waitForTimeout(500);
 const o=await p.evaluate(()=>{const R=[...document.querySelectorAll('.ransl')];return R.map(r=>({on:r.classList.contains('on'),t:r.innerText.replace(/\n/g,' | '),del:!!r.querySelector('[data-ran="del"]')}));});
 ck(o.length===3&&o[1].on&&!o[1].del&&o[0].del&&!o[2].del,nm+': Opciones › Guardado: el que está en uso se puede borrar o falta algo '+JSON.stringify(o));
 ck(/Nueva partida/.test(o[2].t)&&/partida a medias/.test(o[1].t),nm+': el vacío no dice «Nueva partida» o el 2 no dice que hay partida '+JSON.stringify(o));
 // renombrar el 2
 await p.click('[data-ran="ren"][data-n="2"]');await p.fill('.ranin','Pruebas v367');await p.keyboard.press('Enter');await p.waitForTimeout(200);
 ck(await p.evaluate(()=>ranName(2)==='Pruebas v367'),nm+': no se renombra');
 await p.evaluate(()=>{document.querySelectorAll('.achpop,.ach-toast,#achq').forEach(e=>e.remove());});
 await p.screenshot({path:path.join(OUT,'ranuras_opciones_'+nm+'.png')});
 // volver al 1: está todo
 await p.click('[data-ran="use"][data-n="1"]');await p.waitForLoadState('load');await skip();
 const s1=await p.evaluate(()=>({n:RAN.n,p:STO.p,ach:Object.keys(ACHS).length}));ck(s1.n===1&&s1.p===3&&s1.ach===a.ach,nm+': al volver al 1 falta el progreso '+JSON.stringify(s1));
 // borrar el 2 (dos pulsaciones); el 1 sigue igual
 await p.evaluate(()=>{lbOpen('op');OP.tab='sv';renderOpts();});await p.waitForTimeout(300);
 await p.click('[data-ran="del"][data-n="2"]');await p.click('[data-ran="del"][data-n="2"]');await p.waitForTimeout(200);
 const d=await p.evaluate(()=>({e:ranEmpty(2),k:RAN.keys(2).filter(k=>!RAN.shared.includes(k)).length,one:Object.keys(JSON.parse(RAN.raw.get('rt-ach')||'{}')).length,nm2:ranName(2)}));
 ck(d.e&&d.k===0&&d.one===a.ach&&d.nm2==='Espacio 2',nm+': borrar el 2 no lo deja vacío o toca el 1 '+JSON.stringify(d));
 // «Preguntar siempre al iniciar»
 await p.click('[data-ran="ask"]');await p.goto(url);await skip();ck(await p.evaluate(()=>ranPickOn()),nm+': con «Preguntar siempre» no pregunta al iniciar');
 await c.close();}
console.log(f.length?'FALLOS '+JSON.stringify(f):'espacios de guardado ok');console.log(errs.length?'ERRS '+JSON.stringify(errs):'ERRS []');await b.close();})();
