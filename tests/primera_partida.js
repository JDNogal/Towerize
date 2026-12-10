// Primera partida: sin pasos de era ni duración (15 rondas, Fantástica); la intro sale al empezar y después la elección de héroe (v371, orden de Nogal del 10-dic: luego el libro pregunta el tutorial). Al ganar la primera, Radagast se presenta.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const fails=[];const ck=(c,m)=>{if(!c)fails.push(m);};const errs=[];
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{try{localStorage.clear();}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
await p.evaluate(()=>{const i=document.getElementById('intro');if(i)i.style.display='none';INTRO.on=false;OPT.eter=false;});
await p.evaluate(()=>document.querySelector('[data-a="newgame"]').click());await p.waitForTimeout(600);
// v371: «Nueva partida» va directa a la historia (sin preguntar el tutorial); al acabar la historia se elige el tutorial en el libro
ck(!(await p.evaluate(()=>LB.open&&LB.step==='learn')),'Nueva partida pregunta el tutorial antes de la historia');
await p.waitForTimeout(700);
const comic=await p.evaluate(()=>typeof CMC!=='undefined'&&CMC.on);if(comic){for(let k=0;k<10&&await p.evaluate(()=>CMC.on);k++){await p.evaluate(()=>{CMC.lock=0;comicNext();});await p.waitForTimeout(80);}await p.waitForTimeout(900);}
const a=await p.evaluate(()=>({R:ROUNDS,era:S&&S.era,dlg:DLG.on,step:LB.open?LB.step:null,who:!!document.querySelector('#dlg .dpp')}));
ck(a.R===15,'la primera partida no es de 15 rondas');ck(a.era===1,'la primera partida no es de la Fantástica');ck(comic&&a.dlg,'no sale la intro (cómic y diálogo) al empezar');ck(a.step!=='era'&&a.step!=='rounds','salen los pasos de era o duración en la primera partida');
let n=0,port=0;while(n<40){
 if(!(await p.evaluate(()=>DLG.on)))break;port+=await p.evaluate(()=>/REINHART|SYLVANA/.test((document.querySelector('#dlg .dsp')||{}).textContent||'')&&!!document.querySelector('#dlg .dpp svg')?1:0);await p.evaluate(()=>{DLG.n=DLG.full.length;dlgTap();});await p.waitForTimeout(80);n++;if(!(await p.evaluate(()=>DLG.on)))await p.waitForTimeout(900);}
ck(port>=2,'Reinhart y Sylvana no salen con su retrato');
await p.waitForTimeout(800);ck(await p.evaluate(()=>LB.open&&RL.hpick),'tras la intro no se abre la elección de héroe');
await p.evaluate(()=>{RL.hsel='reinhart';renderHeroPick();});await p.waitForTimeout(300);await p.click('#comp [data-a="pickhero"]');await p.waitForTimeout(700);
ck(await p.evaluate(()=>LB.open&&LB.step==='learn'),'tras elegir héroe no sale la elección de tutorial');
await p.evaluate(()=>document.querySelector('#comp [data-a="tutskip"]').click());await p.waitForTimeout(600);await p.evaluate(()=>document.querySelector('#comp [data-a="skipok"]').click());await p.waitForTimeout(900);
ck(await p.evaluate(()=>!LB.open&&S&&S.hero&&S.hero.id==='reinhart'),'al saltar el tutorial no empieza la partida con el héroe elegido');
await p.evaluate(()=>{S.phase='won';endGame();if(typeof SCT!=='undefined'&&LB.endv==='tally'){LB.endv='';lbRender();}});await p.waitForTimeout(2500);
let rad=false;for(let k=0;k<40;k++){const t=await p.evaluate(()=>DLG.on?((document.querySelector('#dlg .dsp')||{}).textContent||''):'');if(/RADAGAST/.test(t)){rad=true;break;}await p.evaluate(()=>{if(DLG.on){DLG.n=DLG.full.length;dlgTap();}});await p.waitForTimeout(120);}
ck(rad,'Radagast no se presenta al ganar la primera partida');
console.log(fails.length?'FALLOS '+JSON.stringify(fails):'primera ok');console.log(errs.length?'ERRS '+JSON.stringify(errs):'ERRS []');await b.close();})();
