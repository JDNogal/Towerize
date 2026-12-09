#!/usr/bin/env node
// Repaso de la interfaz: captura todas las pantallas del juego en un tamaño de ventana y apunta lo que se corta,
// se sale de la pantalla o se pisa (comprobación automática; luego hay que mirar las capturas).
//   node tools/repaso_ui/capturas.js index.html pc|m|s|g DIR_SALIDA [filtro]
//   pc = 1280×720 · m = iPhone 13 apaisado · s = 1024×600 · g = 1920×1080
// Escribe DIR_SALIDA/<vp>/NN_nombre.png y DIR_SALIDA/<vp>/informe.json
const {chromium,devices}=require('playwright');const path=require('path'),fs=require('fs');
const [FILE,VP,OUTD,FLT]=process.argv.slice(2);
const VPS={pc:{viewport:{width:1280,height:720}},m:devices['iPhone 13 landscape'],s:{viewport:{width:1024,height:600}},g:{viewport:{width:1920,height:1080}}};
const OUT=path.join(OUTD,VP);fs.mkdirSync(OUT,{recursive:true});
const REP={};let N=0;
// comprobación dentro de la página: texto recortado, cosas fuera de la pantalla o de su contenedor, controles que se pisan, botones pequeños en táctil
const CHK=()=>{const W=innerWidth,H=innerHeight,out=[];const CS=e=>getComputedStyle(e);
 const vis=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement){const s=CS(x);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<0.05)return false;}const r=e.getBoundingClientRect();return r.width>2&&r.height>2;};
 const nm=e=>{let s=e.tagName.toLowerCase()+(e.id?'#'+e.id:'');const c=typeof e.className==='string'?e.className.trim().split(/\s+/).filter(Boolean).slice(0,3):[];if(c.length)s+='.'+c.join('.');if(e.dataset&&e.dataset.a)s+='[a='+e.dataset.a+(e.dataset.v?':'+e.dataset.v:'')+']';return s;};
 const tx=e=>(e.innerText||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,60);
 const scrollable=x=>{const s=CS(x);return /(auto|scroll)/.test(s.overflowY+s.overflowX)&&(x.scrollHeight>x.clientHeight+1||x.scrollWidth>x.clientWidth+1);};
 const clipper=x=>{const s=CS(x);return /(hidden|clip)/.test(s.overflowX+s.overflowY);};
 const ownTxt=e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1);
 const ctl=e=>e.matches('button,a,input,select,textarea,[data-a]');
 const rep=new Set();const skip=e=>{for(let x=e.parentElement;x;x=x.parentElement)if(rep.has(x))return true;return false;};
 const all=[...document.querySelectorAll('body *')].filter(e=>!(e.closest('svg')&&e.tagName.toLowerCase()!=='svg')&&e.tagName!=='CANVAS'&&e.tagName!=='SCRIPT'&&e.tagName!=='STYLE'&&!e.closest('#intro,.achpop,.ach-toast,#achq,#tip:not(.on)'));
 const V=all.filter(vis);
 for(const e of V){if(!(ctl(e)||ownTxt(e)))continue;const r=e.getBoundingClientRect();
  // 1) texto recortado dentro de sí mismo (overflow oculto o puntos suspensivos)
  const s=CS(e);if(ownTxt(e)&&clipper(e)&&!scrollable(e)&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3)){out.push({k:'texto cortado',el:nm(e),t:tx(e),d:`${e.scrollWidth}×${e.scrollHeight} en ${e.clientWidth}×${e.clientHeight}`});rep.add(e);continue;}
  if(skip(e))continue;
  // 2) cortado por un contenedor que no se desplaza
  let cut=null,inScroll=false;for(let x=e.parentElement;x&&x!==document.documentElement&&x!==document.body;x=x.parentElement){if(scrollable(x)){inScroll=true;break;}if(clipper(x)){const q=x.getBoundingClientRect();if(r.right>q.right+2||r.left<q.left-2||r.bottom>q.bottom+2||r.top<q.top-2){cut=x;break;}}}
  if(cut){const q=cut.getBoundingClientRect();out.push({k:'cortado por su caja',el:nm(e),t:tx(e),d:'caja '+nm(cut)+` sobra ${Math.round(Math.max(r.right-q.right,q.left-r.left,r.bottom-q.bottom,q.top-r.top))} px`});rep.add(e);continue;}
  // 3) fuera de la pantalla
  if(!inScroll&&(r.right>W+2||r.bottom>H+2||r.left<-2||r.top<-2)&&CS(e).position!=='fixed'||(!inScroll&&CS(e).position==='fixed'&&(r.right>W+2||r.bottom>H+2||r.left<-2||r.top<-2))){out.push({k:'fuera de la pantalla',el:nm(e),t:tx(e),d:`${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)} (pantalla ${W}×${H})`});rep.add(e);}
 }
 // 4) controles que se pisan (el de encima tapa al de debajo en su centro)
 const C=V.filter(e=>ctl(e)&&!e.closest('svg')).filter(e=>![...e.querySelectorAll('button,[data-a]')].length);
 const seenP=new Set();
 for(const a of C){const ra=a.getBoundingClientRect();for(const b of C){if(a===b||a.contains(b)||b.contains(a))continue;const rb=b.getBoundingClientRect();
  const ix=Math.min(ra.right,rb.right)-Math.max(ra.left,rb.left),iy=Math.min(ra.bottom,rb.bottom)-Math.max(ra.top,rb.top);if(ix<=3||iy<=3)continue;
  const ar=ix*iy/Math.min(ra.width*ra.height,rb.width*rb.height);if(ar<0.15)continue;const key=[nm(a),nm(b)].sort().join('|');if(seenP.has(key))continue;seenP.add(key);
  out.push({k:'se pisan',el:nm(a)+'  ×  '+nm(b),t:tx(a)+'  ×  '+tx(b),d:Math.round(ar*100)+' % del pequeño'});}}
 // 5) botones pequeños para el dedo (solo en táctil)
 if(matchMedia('(pointer:coarse)').matches){const sm=C.filter(e=>{const r=e.getBoundingClientRect();return (r.width<22||r.height<22)&&r.width>2;}).map(e=>{const r=e.getBoundingClientRect();return nm(e)+' '+Math.round(r.width)+'×'+Math.round(r.height);});if(sm.length)out.push({k:'pequeño para el dedo',el:sm.slice(0,12).join(' · '),t:'',d:sm.length+' botones'});}
 return out;};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext(VPS[VP]);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.MOM_FORCE=1;try{if(!sessionStorage.getItem('rui')){sessionStorage.setItem('rui','1');localStorage.clear();localStorage.setItem('rt-slot','1');localStorage.setItem('rt-tutchoice','skip');localStorage.setItem('rt-guia','1');
  localStorage.setItem('rt-story',JSON.stringify({p:3,name:'Nogal',intro:1,e2n:1,e2a:1,e2v:1}));}}catch(e){}});
 await p.goto('file://'+path.resolve(FILE));await p.waitForTimeout(900);
 const clean=()=>p.evaluate(()=>{document.querySelectorAll('.achpop,.ach-toast,#achq').forEach(e=>e.remove());if(typeof ACHQ!=='undefined'&&ACHQ.q)ACHQ.q=[];});
 const shot=async(n,wait)=>{N++;const id=String(N).padStart(2,'0')+'_'+n;if(FLT&&!id.includes(FLT))return;await p.waitForTimeout(wait||350);await clean();await p.waitForTimeout(60);
  await p.screenshot({path:path.join(OUT,id+'.png')});try{REP[id]=await p.evaluate(CHK);}catch(e){REP[id]=[{k:'error de la comprobación',el:'',t:e.message}];}};
 const ev=(f,a)=>p.evaluate(f,a);
 const nohint=()=>ev(()=>{try{HQ.q=[];if(HQ.cur)hintClose();}catch(e){}});
 const clk=async sel=>{await nohint();await p.waitForTimeout(150);const e=await p.$(sel);if(!e)return false;try{await e.click({timeout:3000});}catch(x){await ev(s=>{const q=document.querySelector(s);q&&q.click();},sel);}return true;};
 await ev(()=>{const i=document.getElementById('intro');if(i)i.style.display='none';INTRO.on=false;STO.intro=1;OPT.hints=false;OPT.eter=false;OPT.u_cp=true;OPT.u_era=true;try{lbOpen(null,true);}catch(e){}});
 // ---------- menú principal y libro ----------
 await shot('menu_portada',700);
 await ev(()=>novOpen());await shot('novedades');
 await ev(()=>lbOpen('pt'));await shot('partidas');
 for(const t of (await ev(()=>CTABS.map(x=>x[0]))).filter(t=>t!=='lg')){await ev(t=>{CP.tab=t;CP.flt={};CP.prev=null;PV=null;CP.eprev=null;PE=null;CP.hprev=null;PHV=null;lbOpen('cp');},t);await shot('compendio_'+t);}
 await ev(()=>{CP.tab='lg';lbOpen('lg');});await shot('logros');
 for(const t of [...new Set([...(await ev(()=>OTABS.map(x=>x[0]))),'sv'])]){await ev(t=>{OP.tab=t;LB.op=null;lbOpen('op');},t);await shot('opciones_'+t);}
 for(const t of await ev(()=>LBHELP.map(x=>x[0]))){await ev(t=>{LB.hp=t;lbOpen('hp');},t);await shot('ayuda_'+t);}
 await ev(()=>lbOpen('cr'));await shot('creditos');
 await ev(()=>ranPick());await shot('espacios_elegir');
 await ev(()=>{ranUse(RAN.n);lbOpen(null,true);});
 // ---------- preparar partida ----------
 await ev(()=>{localStorage.removeItem('rt-tutchoice');lbOpen(null,true);});await p.waitForTimeout(300);
 await clk('#comp [data-a="newgame"]');await shot('prep_aprender');
 if(await p.$('#comp [data-a="tutskip"]')){await clk('#comp [data-a="tutskip"]');await p.waitForTimeout(200);if(await p.$('#comp [data-a="skipok"]'))await clk('#comp [data-a="skipok"]');}
 await shot('prep_era');
 if(await p.$('#comp [data-a="erago"]'))await clk('#comp [data-a="erago"]');await shot('prep_rondas');
 if(await p.$('#comp [data-a="begin"]'))await clk('#comp [data-a="begin"]');await shot('prep_heroe',600);
 await ev(()=>{RL.hsel='reinhart';renderHeroPick();});await p.waitForTimeout(200);await clk('#comp [data-a="pickhero"]');
 await p.waitForTimeout(500);if(await p.$('#comp [data-a="azgo"]')){await shot('prep_resumen',300);await clk('#comp [data-a="azgo"]');} // desde la v36x, tras el héroe sale el resumen con las amenazas
 await p.waitForTimeout(1500);await ev(()=>{for(let i=0;i<5&&DLG.on;i++)dlgEnd();HQ.q=[];if(HQ.cur)hintClose();});
 await shot('pieza_elegir',4500);
 // ---------- partida: construir ----------
 await ev(()=>{S.chests={};S.evts={};for(let pi=0;pi<3;pi++){S.pi=pi;const o=S.offers[pi];let ok=0;for(let r=0;r<4&&!ok;r++){for(let by=0;by<BN&&!ok;by++)for(let bx=0;bx<BN&&!ok;bx++)if(check(bx,by,o.p)===0){placePiece(bx,by);ok=1;}if(!ok)rotO(o);}if(ok)break;}
  RL.open=false;$('relic').classList.remove('open');S.phase='build';S.gold=99999;HQ.q=[];if(HQ.cur)hintClose();ui();});
 await shot('construir_hud',1200);
 await ev(()=>{OPT.fps=true;OPT.treal=true;OPT.tcomb=true;OPT.kcap=true;ui();});await shot('construir_hud_todo',900);
 // anillo: solar libre más cercano al centro
 const pos=await ev(()=>{let best=null,bd=1e9;for(let ky=0;ky<NC;ky++)for(let kx=0;kx<NC;kx++){if(S.cc[ky][kx]!==1)continue;const x=kx*K+KC,y=ky*K+KC;if(S.occ[x+','+y])continue;const r=cellRect(x,y,1),px=(r.l+r.r)/2,py=(r.t+r.b)/2,d=Math.hypot(px-innerWidth/2,py-innerHeight/2);if(d<bd){bd=d;best={x:px,y:py};}}return best;});
 if(pos){await p.mouse.click(pos.x,pos.y);await shot('anillo',600);const btn=await p.$('#bmenu .tmb');if(btn){await btn.hover();await shot('anillo_raton',400);}}
 await p.keyboard.press('Escape');await p.waitForTimeout(200);
 // torres construidas y ficha
 await ev(()=>{if(!S.deck||!S.deck.length)S.deck=['arrow','sala','altar','bastion'];const ks=S.deck.slice(0,4);const free=[];for(let gy=0;gy<NC;gy++)for(let gx=0;gx<NC;gx++)if(S.cc[gy][gx]===1)free.push([gx,gy,Math.hypot(gx*K-S.core.x,gy*K-S.core.y)]);free.sort((a,b)=>a[2]-b[2]);
  window._T=[];let j=0;for(const k of ks){S.tsel=k;for(;j<free.length;j++){const n=S.list.length;build(free[j][0]*K+K/2,free[j][1]*K+K/2);if(S.list.length>n){_T.push(S.list[S.list.length-1]);j++;break;}}}S.tsel=null;ui();});
 await ev(()=>{if(_T[0])pinTower(_T[0]);});await shot('ficha_torre',600);
 await ev(()=>{const el=document.querySelector('#side .ftc,#tip .ftc');if(el)el.querySelectorAll('.ftfold').forEach(d=>d.open=true);});await shot('ficha_torre_abierta',300);
 await ev(()=>{if(_T[0]){_T[0].lvl=3;}try{if(typeof openTM==='function')openTM(_T[0]);}catch(e){}});
 await ev(()=>{try{unpinTower&&unpinTower();}catch(e){}try{closePrim();}catch(e){}});
 // menú de la torre (clic sobre ella)
 const tp=await ev(()=>{const t=_T[0];if(!t)return null;const r=cellRect(t.x,t.y,1);return {x:(r.l+r.r)/2,y:(r.t+r.b)/2};});
 if(tp){await p.mouse.click(tp.x,tp.y);await shot('torre_menu',600);await p.keyboard.press('Escape');await p.waitForTimeout(200);}
 // ventanas: nueva torre, evento, resultado, cofre
 await ev(()=>{RL.towo=['frost','sala','poison'];renderTowerOffer();});await shot('nueva_torre',3500);
 await ev(()=>{RL.open=false;$('relic').classList.remove('open');openEvent('merchant','x');});await shot('evento',3500);
 await ev(()=>{const x=document.querySelector('#relic [data-a="evopt"]');x&&x.click();});await shot('evento_resultado',3500);
 await ev(()=>{RL.open=false;$('relic').classList.remove('open');S.noChest=0;openRelic();});await shot('cofre_reliquias',3500);
 await ev(()=>{const x=document.querySelector('#relic [data-a="pickrelic"],#relic .card[data-a],#relic [data-v]');x&&x.click();RL.open=false;$('relic').classList.remove('open');closePrim();ui();});
 // otro evento (era 1, con imagen grande) y el de la era 2 si hay
 await ev(()=>{const ids=Object.keys(EVENTS);const id=ids.find(i=>/shrine|santu/i.test(i))||ids[1];openEvent(id,'y');});await shot('evento_2',3500);
 await ev(()=>{RL.open=false;$('relic').classList.remove('open');closePrim();ui();});
 // pausa y estadísticas
 await ev(()=>openPause());await shot('pausa',600);
 for(const t of await ev(()=>STABS.map(x=>x[0]))){await ev(t=>{STW.tab=t;lbOpen('st');},t);await shot('estadisticas_'+t);}
 await ev(()=>{OP.tab='jg';lbOpen('op');});await shot('pausa_opciones');
 await ev(()=>{CP.tab='en';lbOpen('cp');});await shot('pausa_compendio_en');
 await ev(()=>lbClose(true,true));await p.waitForTimeout(300);
 // ---------- oleada con jefe y élites ----------
 await ev(()=>{S.round=15;S.phase='build';ui();});await shot('jefe_aviso',800);
 await ev(()=>{for(const q of S.portals){q.sq=[];q.sqm=[];q.plan={norm:0,fast:0,tank:0,custodian:0,mini:0,elite:0,boss:0};}startWave();S.enemies=[];S.speed=1;spawnEnemy('boss',S.portals[0],null);});
 await shot('jefe_presentacion',1300);
 await p.waitForTimeout(2300);
 await ev(()=>{spawnEnemy('warlord',S.portals[0],null);spawnEnemy('troll',S.portals[0],null);for(let i=0;i<12;i++)spawnEnemy('norm',S.portals[0],null);});
 await shot('oleada_jefe_elites',900);
 await ev(()=>{S.speed=0;});
 const tb=await ev(()=>{const t=document.querySelectorAll('#mombars .momtab');if(!t.length)return null;const r=t[t.length-1].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});
 if(tb){await p.mouse.move(tb[0],tb[1]);await shot('oleada_barra_pestana',300);}
 await ev(()=>{S.lives=Math.max(1,Math.round((S.maxLives||20)*0.2));ui();});await shot('nucleo_peligro',600);
 // ---------- final de partida ----------
 await ev(()=>{S.enemies=[];S.st.dmg=18430;S.st.kills=212;S.round=9;S.phase='lost';endGame();});await shot('fin_perder_puntos',900);
 if(await p.$('#comp [data-a="scskip"]')){await clk('#comp [data-a="scskip"]');await p.waitForTimeout(2800);await shot('fin_perder_puntos_suma');if(await p.$('#comp [data-a="sccont"]'))await clk('#comp [data-a="sccont"]');}
 await shot('fin_perder',600);
 // ganar: partida nueva
 await ev(()=>{lbClose(false,true);startGame(15);chooseHero('sylvana');for(let i=0;i<5&&DLG.on;i++)dlgEnd();S.chests={};S.evts={};RL.open=false;$('relic').classList.remove('open');HQ.q=[];
  for(let pi=0;pi<3;pi++){S.pi=pi;const o=S.offers[pi];let ok=0;for(let r=0;r<4&&!ok;r++){for(let by=0;by<BN&&!ok;by++)for(let bx=0;bx<BN&&!ok;bx++)if(check(bx,by,o.p)===0){placePiece(bx,by);ok=1;}if(!ok)rotO(o);}if(ok)break;}
  RL.open=false;$('relic').classList.remove('open');S.st.dmg=99999;S.st.kills=900;S.round=15;S.phase='won';endGame();});
 await shot('fin_ganar_puntos',1500);
 if(await p.$('#comp [data-a="scskip"]')){await clk('#comp [data-a="scskip"]');await p.waitForTimeout(2800);if(await p.$('#comp [data-a="sccont"]'))await clk('#comp [data-a="sccont"]');}
 await shot('fin_ganar',900);
 await ev(()=>{for(let i=0;i<6&&DLG.on;i++)dlgEnd();});await shot('fin_ganar_tras_dialogo',600);
 fs.writeFileSync(path.join(OUT,'informe.json'),JSON.stringify({vp:VP,errs,rep:REP},null,1));
 console.log(VP,'capturas',N,'errores',errs.length,errs.slice(0,5));await b.close();})().catch(e=>{console.error(e);fs.writeFileSync(path.join(OUT,'informe.json'),JSON.stringify({vp:VP,fatal:String(e.stack||e),rep:REP},null,1));process.exit(1);});
