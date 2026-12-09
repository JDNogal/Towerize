// node visor_partida.js <era> <pz> <semilla> <héroe> <carpeta salida> [rondas=4] · juega con el bot «Nogal» en Chromium, pinta el mapa
// cada segundo de oleada y al empezar cada una, y escribe <carpeta>/index.html (visor que reproduce las imágenes como un vídeo).
const path=require('path'),fs=require('fs');const {chromium}=require(path.join(__dirname,'../../node_modules/playwright'));
const [,,era,pz,seed,hero,out,maxR='4',resF]=process.argv; // resF: guardado .bin (run_curva con snapR) → juega desde ahí
const REC=resF?require('v8').deserialize(fs.readFileSync(resF)):null;fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1000}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.addInitScript(()=>{try{localStorage.setItem('rt-tutdone','1');localStorage.setItem('rt-tutchoice','skip');}catch(e){}});
 await p.goto('file://'+path.resolve(__dirname,'../../index.html'));await p.waitForTimeout(1200);
 for(const f of ['bot4.js','sinergias.js','habilidades.js','bot_perfiles.js'])await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,f),'utf8')});
 const n=await p.evaluate(([era,pz,seed,hero,maxR,REC])=>{OPT.hints=false;OPT.eter=false;OPT.dnum=false;try{INTRO.on=false;STO.intro=1;}catch(e){};for(const h in HEROES)delete HEROES[h].lockTxt;
  if(era==1){STO.p=pz-1;STO.bb=0;}else{STO.p=3;STO.bb=pz-1;}
  let a=seed>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};ERA=era;
  window.FR=[];let k=0,last='';const cv=document.getElementById('c');
  const snap=(tag)=>{if(S.round>maxR)return;try{CAM.z=ZMIN;camCenter(S.core.x,S.core.y);draw();const g=cv.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,0,cv.width,34);g.fillStyle='#fff';g.font='bold 20px sans-serif';g.textAlign='left';g.textBaseline='alphabetic';
   const vivos=S.enemies.filter(e=>e.hp>0).length;g.fillText(`Ronda ${S.round} · ${tag} · vida ${S.hp} · oro ${Math.floor(S.gold)} · torres ${S.list.filter(t=>!TW[t.type].uniq).map(t=>TW[t.type].n.split(' ')[0]+' '+t.lvl).join(', ')} · enemigos ${vivos}`,8,24);g.restore();
   {const tl=S.list.filter(t=>!TW[t.type].uniq).map(t=>TW[t.type].n.split(' ')[0]+' '+t.lvl+(t.spec?'·'+t.spec+'('+Object.values(t.ab||{}).reduce((a,b)=>a+b,0)+')':'')).join(', ');const bs=S.enemies.filter(e=>e.hp>0&&typeof isBoss==='function'&&isBoss(e)).map(e=>'JEFE '+Math.round(100*e.hp/e.max)+' %').join(' ');g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,34,cv.width,30);g.fillStyle=bs?'#ff8':'#fff';g.font='bold 16px sans-serif';g.textAlign='left';g.fillText((bs?bs+' · ':'')+tl,8,55);g.restore();}FR.push(cv.toDataURL('image/jpeg',.7));}catch(e){FR.push('ERR '+e.message);}};
  {const _s=startWave;startWave=function(){snap('antes de la oleada');k=0;return _s.apply(this,arguments);};}
  {const _u=update;update=function(dt){const r=_u.apply(this,arguments);if(S.phase==='wave'&&(++k)%20===0)snap('oleada '+Math.round(k*dt)+' s');return r;};}
  {const _r=retryWave;retryWave=function(){snap('REPITE LA OLEADA');return _r.apply(this,arguments);};}
  const o=BOTP.play(REC?{hero,seed,perfil:'nogal',maxSteps:400,resume:REC,reseed:seed*1000+REC.S.round}:{hero,rounds:15,seed,perfil:'nogal',maxSteps:400});snap(o.res==='lost'?'PIERDE':'fin');window.RES=o.res+' r'+o.round;return FR.length;},[+era,+pz,+seed,hero,+maxR,REC]);
 const fr=await p.evaluate(()=>FR);const res=await p.evaluate(()=>RES);fr.forEach((d,i)=>{if(d.startsWith('data:'))fs.writeFileSync(path.join(out,String(i).padStart(4,'0')+'.jpg'),Buffer.from(d.split(',')[1],'base64'));});
 const ims=fr.map((d,i)=>String(i).padStart(4,'0')+'.jpg');
 fs.writeFileSync(path.join(out,'index.html'),`<!DOCTYPE html><html lang="es"><meta charset="utf-8"><title>Bot · era ${era} P${pz} semilla ${seed} · ${hero}</title><style>body{margin:0;background:#222;color:#eee;font:15px sans-serif;text-align:center}img{max-width:96vw;max-height:84vh;display:block;margin:8px auto}button{font-size:16px;margin:0 4px}</style>
<p>Bot «Nogal» · ${era==1?'Fantástica':'Distópica'} P${pz} · semilla ${seed} · ${hero} · resultado: ${res} · una imagen por segundo de oleada (a cámara rápida)</p>
<div><button id=pr>⏮</button><button id=pl>⏯</button><button id=nx>⏭</button> <input id=sl type=range min=0 max=${ims.length-1} value=0 style="width:50%"> <span id=n></span> · velocidad <select id=v><option value=250>×4</option><option value=125 selected>×8</option><option value=60>×16</option></select></div>
<img id=im src="${ims[0]}"><script>const L=${JSON.stringify(ims)};let i=0,t=null;const im=document.getElementById('im'),sl=document.getElementById('sl'),n=document.getElementById('n');
function go(j){i=Math.max(0,Math.min(L.length-1,j));im.src=L[i];sl.value=i;n.textContent=(i+1)+' / '+L.length;}
function play(){if(t){clearInterval(t);t=null;return;}t=setInterval(()=>{if(i>=L.length-1){clearInterval(t);t=null;return;}go(i+1);},+document.getElementById('v').value);}
pl.onclick=play;pr.onclick=()=>go(i-1);nx.onclick=()=>go(i+1);sl.oninput=()=>go(+sl.value);document.onkeydown=e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1);if(e.key===' '){e.preventDefault();play();}};go(0);</script></html>`);
 console.log(res,'imágenes',ims.length);await b.close();})();
