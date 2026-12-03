// ==================== v369 · Momentos (Nogal, 3-dic-2026; maqueta maquetas/momentos_propuestas.html) ====================
// Lo importante tiene que sentirse importante, y no todo igual de fuerte:
// · Jefe: en la fase de colocar y construir de su ronda, un aviso arriba («Se acerca un jefe», en silueta si aún no lo conoces). Al salir,
//   presentación: el juego va muy lento (sale del portal sin que se escape nada), control bloqueado, franjas de cine, la cámara le sigue
//   con su nombre encima, grito y sacudida. 2,8 s la primera vez; las siguientes, 1,5 s y se puede saltar (clic, Espacio, Intro o Esc).
// · Élite: cartel mediano, grito y un momento de cámara lenta, sin tocar el control. Mini élite: cartel pequeño y su sonido.
// · Jefes, élites y mini élites llevan barra de vida arriba mientras vivan; más corta cuanto menos importante.
// · Núcleo en peligro (vida ≤ 25 %): borde rojo que late y latido de corazón. Jefe derrotado: cámara lenta, explosión, la música baja.
// · Opción «Presentaciones»: siempre / solo la primera vez / nunca (los carteles y las barras salen siempre).
// Los gritos son provisionales (sintetizados); un jefe con sonido propio usará la clave 'scr_<tipo>' cuando exista.
const MOM={on:null,q:[],spd:1,slow:null,seen:{},bars:[],known:new WeakSet(),waves:[],booms:[],ann:null,hb:0,duck:1,duckT:0,shk:0,ban:[]};
try{MOM.seen=JSON.parse(localStorage.getItem('rt-momseen'))||{};}catch(e){}
const momSave=()=>{try{localStorage.setItem('rt-momseen',JSON.stringify(MOM.seen));}catch(e){}};
// en pruebas automáticas y con los bots no se para ni se ralentiza nada (salvo window.MOM_FORCE)
const momAuto=()=>typeof navigator!=='undefined'&&(navigator.webdriver||/jsdom/i.test(navigator.userAgent||''))&&!window.MOM_FORCE;
const momMode=()=>OPT.momp||'always';
const momLive=()=>typeof S!=='undefined'&&S&&!S.tut&&!S.pvE&&!(typeof PREVIEWING!=='undefined'&&PREVIEWING)&&!(typeof PV!=='undefined'&&PV&&S===PV.S)&&!(typeof PE!=='undefined'&&PE&&S===PE.S)&&!(typeof PHV!=='undefined'&&PHV&&S===PHV.S)&&!document.body.classList.contains('inmenu');
function momTier(e){const t=e&&e.t,E=t&&ET[t];if(!E||e.sum)return null;if(isBoss(e))return 'b';
 if(t==='mini'||ELV[1].mini.includes(t)||ELV[2].mini.includes(t))return 'm';if(t==='elite'||ELV[1].elite.includes(t)||ELV[2].elite.includes(t)||E.el)return 'e';return null;}
const MOMTX={b:'Jefe',e:'Élite',m:'Mini élite'};
const momIc=t=>{const E=ET[t]||{},ic=typeof enIc==='function'&&enIc(t)?icHtml(enIc(t)):'';return `<span class="momic" style="background:${E.col||'#7a1a14'}">${ic||'☠'}</span>`;};
const momEl=(id,cls)=>{let el=document.getElementById(id);if(!el){el=document.createElement('div');el.id=id;if(cls)el.className=cls;document.body.appendChild(el);}return el;};
// ---- sonidos (provisionales) ----
Object.assign(SY2,{
 scrB:(T,N)=>{T('sawtooth',150,58,0,.06,1.1,.55);T('sawtooth',113,44,.03,.06,1.05,.45);T('square',75,38,0,.05,1.2,.25);N('bandpass',520,180,1.3,0,.05,1.1,.75);N('lowpass',900,140,.7,.08,.04,.9,.5);},
 scrE:(T,N)=>{T('sawtooth',210,90,0,.04,.6,.45);T('sawtooth',158,70,.02,.04,.55,.35);N('bandpass',700,260,1.2,0,.04,.55,.55);},
 scrM:(T,N)=>{T('sawtooth',300,150,0,.03,.32,.35);N('bandpass',1000,420,1.4,0,.03,.3,.35);},
 omen:(T,N)=>{for(const at of[0,.42]){T('sine',72,38,at,.005,.55,.9);N('lowpass',400,90,.8,at,.005,.35,.55);}T('sawtooth',55,52,.84,.25,1.3,.18);},
 heart:(T,N)=>{T('sine',62,40,0,.006,.16,.9);T('sine',58,38,.2,.006,.2,.7);},
 bdown:(T,N)=>{T('sine',120,30,0,.004,1.2,1);N('lowpass',2400,160,.7,0,.004,1.1,.9);T('sawtooth',90,40,.02,.01,.9,.3);[392,494,587,784].forEach((f,i)=>T('triangle',f,f,.55+i*.09,.02,.8,.22));}});
{const G=['Momentos',[['scr_b','Grito de jefe (provisional)',[{y:'scrB',v:.7,cd:1,mx:1,dk:1}]],['scr_e','Grito de élite (provisional)',[{y:'scrE',v:.55,cd:.6,mx:1}]],
 ['scr_m','Mini élite (provisional)',[{y:'scrM',v:.45,cd:.4,mx:1}]],['omen','Se acerca un jefe',[{y:'omen',v:.6,cd:2,mx:1}]],['heart','Latido (núcleo en peligro)',[{y:'heart',v:.55,cd:.3,mx:1}]],
 ['bdown','Jefe derrotado',[{y:'bdown',v:.7,cd:1,mx:1,dk:1}]]]];SFXG.push(G);for(const[k,n,vs]of G[1])SFXK[k]={n,vs};}
const momSfx=(k,t)=>{try{if(t&&SFXK[k+'_'+t])k=k+'_'+t;sfx(k);}catch(e){}};
// ---- la opción ----
{const i=OPTS.findIndex(o=>o.key==='ffwd');OPTS.splice(i>=0?i+1:OPTS.length,0,{tab:'jg',type:'choice',key:'momp',label:'Presentaciones de jefes',
 desc:'Cuando sale un jefe, el juego va muy lento un momento y la cámara le sigue con su nombre (las élites, un instante de cámara lenta). Siempre; solo la primera vez que ves a cada uno; o nunca. Los carteles y las barras de vida salen siempre.',
 get:()=>OPT.momp||'always',set:v=>{OPT.momp=v;saveOpt();},choices:[['always','Siempre'],['first','Solo la primera vez'],['never','Nunca']]});}
// ---- el aviso de siempre de los jefes (v334) lo sustituye esto: solo queda su onda ----
bossAnnounce=function(e){BOSSA.list.push({e,t0:performance.now()});};
// ---- carteles ----
function momBanner(e,ti,txt){const box=momEl('momban'),now=performance.now(),k=e.t+'|'+(txt||'');
 const old=MOM.ban.find(b=>b.k===k&&now-b.t0<1500&&b.el.isConnected);if(old){old.n++;old.el.querySelector('.momn').textContent='×'+old.n;old.t0=now;clearTimeout(old.tm);old.tm=setTimeout(()=>momBanOff(old),txt?3200:2800);return;}
 const el=document.createElement('div');el.className='mombn t-'+ti+(txt?' down':'');
 el.innerHTML=`${momIc(e.t)}<span><small>${txt||MOMTX[ti]}</small><b>${(ET[e.t]||{}).n||MOMTX[ti]}</b><i class="momn"></i></span>`;box.appendChild(el);
 const b={k,el,n:1,t0:now};MOM.ban.push(b);requestAnimationFrame(()=>el.classList.add('on'));b.tm=setTimeout(()=>momBanOff(b),txt?3200:ti==='m'?2400:2800);}
function momBanOff(b){b.el.classList.remove('on');setTimeout(()=>b.el.remove(),400);MOM.ban=MOM.ban.filter(x=>x!==b);}
// ---- cuando aparece algo importante ----
function momNew(e,ti){MOM.bars.push({e,ti,lag:1});const first=!MOM.seen[e.t],m=momMode(),big=!momAuto()&&m!=='never'&&(m==='always'||first);
 if(ti!=='b'){MOM.waves.push({e,ti,t0:performance.now()});momBanner(e,ti);momSfx(ti==='e'?'scr_e':'scr_m',e.t);
  if(ti==='e'&&big&&!MOM.on)MOM.slow={t:1.3,spd:.4};}
 else if(big){const P={e,first,t:0,dur:first?2.8:1.5,skip:!first};if(MOM.on)MOM.q.push(P);else momStart(P);}
 else{momBanner(e,'b');momSfx('scr_b',e.t);}
 if(first){MOM.seen[e.t]=1;momSave();}}
// ---- la presentación del jefe ----
function momStart(P){MOM.on=P;const w=VIEW/sc(),h=VH/sc();P.z0=CAM.z;P.cx0=(CAM.x+w/2-CS/2)/CS;P.cy0=(CAM.y+h/2-CS/2)/CS;P.zT=Math.max(ZMIN,Math.min(ZMAX,CAM.z*1.6));
 const ov=momEl('momov');const E=ET[P.e.t]||{};
 ov.innerHTML=`<i class="momlb t"></i><i class="momlb b"></i><div class="momcard"><small>${MOMTX.b}</small><b>${E.n||'Jefe'}</b></div>${P.skip?'<div class="momskip">Clic para saltar</div>':''}`;
 ov.className='on';MOM.spd=.18;try{necHide();}catch(e){}}
function momEnd(){const P=MOM.on;if(!P)return;MOM.on=null;const ov=document.getElementById('momov');if(ov)ov.className='';
 try{camGoT(P.z0,P.cx0,P.cy0,.7);}catch(e){}MOM.spd=1;try{ui();}catch(e){}
 const n=MOM.q.shift();if(n&&n.e.hp>0&&S.enemies.includes(n.e))setTimeout(()=>{if(!MOM.on)momStart(n);},250);}
function momShake(s){MOM.shk=Math.max(MOM.shk,s);}
// el juego avanza a esta velocidad mientras dura un momento (loop.js)
function momEff(eff){if(eff<=0)return eff;if(MOM.on)return MOM.spd*(HQ.f||1);if(MOM.slow)return Math.min(eff,MOM.slow.spd*(HQ.f||1));return eff;}
// bloquear el control durante la presentación (salvo saltarla, si se puede)
document.addEventListener('pointerdown',ev=>{if(!MOM.on||!ev.target.closest||!ev.target.closest('#momov'))return;ev.preventDefault();ev.stopPropagation();if(MOM.on.skip&&MOM.on.t>.3)momEnd();},true);
for(const t of['click','mousedown','mouseup','touchstart','contextmenu','wheel'])document.addEventListener(t,ev=>{if(MOM.on&&ev.target.closest&&ev.target.closest('#momov')){ev.stopPropagation();if(t!=='wheel'&&t!=='touchstart')ev.preventDefault();}},{capture:true,passive:false});
addEventListener('keydown',ev=>{if(!MOM.on)return;if(typeof LB!=='undefined'&&LB.open)return;ev.preventDefault();ev.stopPropagation();if(MOM.on.skip&&MOM.on.t>.3&&/^(Escape| |Enter)$/.test(ev.key))momEnd();},true);
// ---- jefe derrotado ----
function momBossDown(e){MOM.booms.push({x:e.x,y:e.y,t0:performance.now(),r:((ET[e.t]||{}).r||.5)});momShake(9);momBanner(e,'b','¡Derrotado!');momSfx('bdown',e.t);
 MOM.duck=.3;MOM.duckT=2.6;if(!momAuto()&&momMode()!=='never')MOM.slow={t:1.4,spd:.15};}
{const _k=sfxKill;sfxKill=function(e){const r=_k.apply(this,arguments);try{if(isBoss(e)&&momLive())momBossDown(e);}catch(_){}return r;};}
// la música baja un momento al derrotar a un jefe
{const _m=musTick;musTick=function(){const r=_m.apply(this,arguments);try{if(MUS.el&&MOM.duck<1)MUS.el.volume=musVol()*MUS.f*MOM.duck;}catch(e){}return r;};}
// ---- barra de vida arriba (Nogal, 3-dic): una sola barra; si hay varios, pestañitas encima con su icono (como los marcapáginas del libro).
// Pasar el ratón o tocar una pestaña cambia la barra a la suya. Por defecto, la del más importante. La barra es más corta cuanto menos importante.
function momBars(){const box=momEl('mombars');const on=momLive()&&S.phase==='wave';
 MOM.bars=MOM.bars.filter(b=>b.e.hp>0&&!b.e.leak&&S.enemies.includes(b.e));
 for(const b of MOM.bars){const f=Math.max(0,Math.min(1,b.e.hp/b.e.max));b.lag=b.lag>f?Math.max(f,b.lag-.004-(b.lag-f)*.04):f;}
 if(!on||!MOM.bars.length||MOM.on){if(box.innerHTML)box.innerHTML='';box._k='';return;}
 const rk={b:0,e:1,m:2},L=MOM.bars.slice().sort((a,b)=>rk[a.ti]-rk[b.ti]),T=L.slice(0,6);MOM.bl=T;
 if(!MOM.sel||!T.includes(MOM.sel))MOM.sel=T[0];const sb=MOM.sel,si=T.indexOf(sb);
 const key=T.map(b=>b.e.t+b.ti).join()+'|'+si+'|'+(L.length-T.length);
 if(box._k!==key){box._k=key;const E=ET[sb.e.t]||{};
  const tabs=T.length>1?`<div class="momtabs">${T.map((b,i)=>`<button class="momtab t-${b.ti}${i===si?' on':''}" data-mt="${i}">${momIc(b.e.t)}<i class="momth"><i></i></i></button>`).join('')}${L.length>T.length?`<span class="mommore">+${L.length-T.length}</span>`:''}</div>`:'';
  box.innerHTML=`${tabs}<div class="mombar t-${sb.ti}">${momIc(sb.e.t)}<div class="mombx"><div class="mombnm">${E.n||''}<small>${MOMTX[sb.ti]}</small></div><div class="mombt"><i class="lag"></i><i class="hp"></i></div></div></div>`;}
 const rb=document.getElementById('rtl'),r=rb?rb.getBoundingClientRect():null;box.style.top=(r&&r.height?Math.round(r.bottom+6):56)+'px';
 const f=Math.max(0,Math.min(1,sb.e.hp/sb.e.max)),bar=box.querySelector('.mombar');if(bar){bar.querySelector('.hp').style.width=(f*100)+'%';bar.querySelector('.lag').style.width=(sb.lag*100)+'%';}
 box.querySelectorAll('.momtab').forEach((el,i)=>{const b=T[i];if(b)el.querySelector('.momth i').style.width=(Math.max(0,b.e.hp/b.e.max)*100)+'%';});}
const momTabGo=ev=>{const t=ev.target.closest&&ev.target.closest('.momtab');if(!t)return null;const b=(MOM.bl||[])[+t.dataset.mt];if(b&&MOM.sel!==b){MOM.sel=b;try{momBars();}catch(e){}}return t;};
document.addEventListener('pointerover',ev=>{if(ev.pointerType==='mouse')momTabGo(ev);},true);
for(const ty of['pointerdown','click','mousedown','touchstart'])document.addEventListener(ty,ev=>{const t=ty==='pointerdown'?momTabGo(ev):ev.target.closest&&ev.target.closest('.momtab');if(t){ev.stopPropagation();if(ty!=='touchstart')ev.preventDefault();}},{capture:true,passive:false});
// ---- aviso de jefe en la fase de colocar y construir ----
function momAnn(){const el=momEl('momann');const want=momLive()&&S.hero&&(S.phase==='place'||S.phase==='build')&&S.round>=1&&typeof bossRound==='function'&&bossRound(S.round)&&!(typeof LB!=='undefined'&&LB.open);
 if(!want){if(el.classList.contains('on'))el.classList.remove('on');return;}
 const k=typeof storyBoss==='function'?storyBoss():'boss',known=!!(typeof SEEN!=='undefined'&&SEEN.en&&SEEN.en[k]),key=S.round+'|'+k+'|'+known;
 if(el._k!==key){el._k=key;el.innerHTML=`<small>${S.round>=ROUNDS?'Última ronda':'Ronda '+S.round} · se acerca un jefe</small><span class="momannr"><span class="${known?'':'momsil'}">${momIc(k)}</span><b>${known?(ET[k]||{}).n:'???'}</b></span>`;
  if(MOM.annR!==S.round){MOM.annR=S.round;momSfx('omen');}}
 const rb=document.getElementById('rtl'),r=rb?rb.getBoundingClientRect():null;el.style.top=(r&&r.height?Math.round(r.bottom+6):56)+'px';
 el.classList.add('on');}
// ---- núcleo en peligro ----
function momDanger(dt,held){const lim=Math.max(3,Math.round((S&&S.hp0||20)*.25)),on=momLive()&&S.phase==='wave'&&S.hp>0&&S.hp<=lim;
 document.body.classList.toggle('momdng',!!on);document.body.classList.toggle('momdng2',!!(on&&S.hp<=2));
 if(!on){MOM.hb=0;return;}if(held||!S.speed)return;MOM.hb-=dt;if(MOM.hb<=0){MOM.hb=S.hp<=2?.75:1.05;momSfx('heart');}}
// ---- cada fotograma (desde loop.js, en tiempo real) ----
function momTick(dt,held){if(typeof S==='undefined'||!S)return;const live=momLive();
 if(live&&S.enemies){for(const e of S.enemies){if(MOM.known.has(e))continue;MOM.known.add(e);if(e.hp>0){const ti=momTier(e);if(ti)momNew(e,ti);}}}
 if(MOM.on&&(!live||S.phase!=='wave'||MOM.on.e.hp<=0))momEnd();
 const P=MOM.on;
 if(P&&!held){P.t+=dt;const e=P.e;
  if(e.hp<=0||!S.enemies.includes(e)||S.phase!=='wave')momEnd();
  else{camGo(P.zT,e.x,e.y-.6*K/K3,P.t<.5?6:9);
   const ov=document.getElementById('momov');if(P.t>=.55&&!P.named){P.named=1;if(ov)ov.classList.add('name');momShake(7);momSfx('scr_b',e.t);}
   MOM.spd=P.t>P.dur-.3?.18+(1-.18)*Math.min(1,(P.t-(P.dur-.3))/.3):.18;
   if(P.t>=P.dur)momEnd();}}
 if(MOM.slow&&!held){MOM.slow.t-=dt;if(MOM.slow.t<=0)MOM.slow=null;}
 if(MOM.duckT>0){MOM.duckT-=dt;if(MOM.duckT<=0)MOM.duck=1;}else if(MOM.duck<1)MOM.duck=Math.min(1,MOM.duck+dt*.6);
 // sacudida de la pantalla
 const gm=document.getElementById('game');if(gm){if(MOM.shk>.2){const s=MOM.shk;gm.style.translate=`${(Math.random()*2-1)*s}px ${(Math.random()*2-1)*s}px`;MOM.shk*=Math.pow(.02,dt);}else if(gm.style.translate){gm.style.translate='';MOM.shk=0;}}
 momBars();momAnn();momDanger(dt,held);momStack();}
// los carteles y el «×3» van debajo de las barras (o del aviso), sin pisarse
function momStack(){document.body.classList.toggle('momon',!!MOM.on);const rb=document.getElementById('rtl'),r=rb?rb.getBoundingClientRect():null;let y=r&&r.height?Math.round(r.bottom+6):56;
 for(const id of['mombars','momann']){const el=document.getElementById(id);if(el&&el.offsetHeight&&(id!=='momann'||el.classList.contains('on'))){const q=el.getBoundingClientRect();y=Math.max(y,Math.round(q.bottom+6));}}
 const ff=document.getElementById('ffwd');if(ff&&ff.classList.contains('on')){ff.style.top=y+'px';y+=ff.offsetHeight+6;}
 const bn=document.getElementById('momban');if(bn)bn.style.top=Math.max(y+4,Math.round(innerHeight*.2))+'px';}
// nueva partida: nada pendiente
{const _g=startGame;startGame=function(){MOM.on=null;MOM.q=[];MOM.slow=null;MOM.bars=[];MOM.waves=[];MOM.booms=[];MOM.spd=1;const ov=document.getElementById('momov');if(ov)ov.className='';return _g.apply(this,arguments);};}
// ---- dibujos en el mapa: onda de entrada de élites y mini élites, explosión del jefe ----
{const _dw=e2DrawWorld;e2DrawWorld=function(lw){const r=_dw.apply(this,arguments);try{if(!S||!S.enemies)return r;const X=v=>v*CS+CS/2,now=performance.now();
 MOM.waves=MOM.waves.filter(a=>now-a.t0<1800&&S.enemies.includes(a.e));
 for(const a of MOM.waves){const u=(now-a.t0)/1800,n=a.ti==='e'?2:1,R=a.ti==='e'?3:2;for(let k=0;k<n;k++){const v=u*1.4-k*.25;if(v<=0||v>=1)continue;g.save();g.globalAlpha=(1-v)*.8;g.strokeStyle=a.ti==='e'?'#f0b429':'#e8d8a8';g.lineWidth=lw(3*(1-v)+1);g.beginPath();g.arc(X(a.e.x),X(a.e.y),CS*(.5+v*R),0,Math.PI*2);g.stroke();g.restore();}}
 MOM.booms=MOM.booms.filter(b=>now-b.t0<1600);
 for(const b of MOM.booms){const u=(now-b.t0)/1600,x=X(b.x),y=X(b.y),R0=b.r*CS*(typeof EVS!=='undefined'?EVS:1);
  g.save();if(u<.35){g.globalAlpha=1-u/.35;const gr=g.createRadialGradient(x,y,0,x,y,R0*6);gr.addColorStop(0,'#fff6d0');gr.addColorStop(.4,'rgba(255,170,60,.8)');gr.addColorStop(1,'rgba(255,80,30,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R0*6,0,Math.PI*2);g.fill();}
  for(let k=0;k<3;k++){const v=u*1.3-k*.15;if(v<=0||v>=1)continue;g.globalAlpha=(1-v)*.9;g.strokeStyle=k?'#ffb43a':'#fff3c0';g.lineWidth=lw(6*(1-v)+1);g.beginPath();g.arc(x,y,R0*(1.2+v*9),0,Math.PI*2);g.stroke();}
  g.restore();}
}catch(e){}return r;};}
// ---- el «¡Nuevo enemigo!» espera a que acabe el momento (Nogal, 3-dic): si no, se podría abrir la ficha en plena presentación ----
// Durante la presentación de un jefe no sale ninguno; el de un jefe, élite o mini élite espera además a que se vaya su cartel.
const momBusy=k=>{if(MOM.on||MOM.q.length)return true;if(MOM.ban.some(b=>b.k.split('|')[0]===k))return true;if(MOM.slow&&MOM.bars.some(b=>b.e.t===k))return true;
 return !!(S&&S.enemies&&S.enemies.some(e=>e.t===k&&!MOM.known.has(e)));};
{const _n=necShow;necShow=function(k){try{if(momBusy(k)){NEC.q.unshift(k);return;}}catch(e){}return _n.apply(this,arguments);};}
// jefe final derrotado: la pantalla de victoria espera un poco para que se vea la explosión (no en pruebas automáticas)
{const _e=endGame;endGame=function(){if(MOM.booms.length&&!momAuto()&&!MOM.endW&&S&&S.phase==='won'){MOM.endW=1;const a=arguments,t=this;setTimeout(()=>{MOM.endW=0;_e.apply(t,a);},1800);return;}return _e.apply(this,arguments);};}
