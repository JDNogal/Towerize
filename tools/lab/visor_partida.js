// node visor_partida.js <era> <pz> <semilla> <héroe> <carpeta salida> [rondas=4] · juega con el bot «Nogal» en Chromium, pinta el mapa
// cada segundo de oleada y al empezar cada una, y escribe <carpeta>/index.html (visor que reproduce las imágenes como un vídeo).
const path=require('path'),fs=require('fs');const {chromium}=require(path.join(__dirname,'../../node_modules/playwright'));
const [,,era,pz,seed,hero,out,maxR='4',resF]=process.argv; // resF: guardado .bin (run_curva con snapR) → juega desde ahí
const REC=resF?require('v8').deserialize(fs.readFileSync(resF)):null;fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1600}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.addInitScript(()=>{try{localStorage.setItem('rt-tutdone','1');localStorage.setItem('rt-tutchoice','skip');}catch(e){}});
 await p.goto('file://'+path.resolve(__dirname,'../../index.html'));await p.waitForTimeout(1200);
 for(const f of ['bot4.js','sinergias.js','habilidades.js','bot_perfiles.js'])await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,f),'utf8')});
 // 9-dic: los dibujos de los enemigos se cargan la primera vez que se pintan, y la oleada se juega de golpe sin dar tiempo: se cargan antes
 await p.evaluate(()=>{const c=document.createElement('canvas').getContext('2d');for(const k in ET){try{enIcDraw(c,k,0,0,20);const ic=enIc(k);if(ic&&ic.esvg)svgIm(ic.esvg);}catch(e){}}});await p.waitForTimeout(2500);await p.evaluate(()=>{for(const k in ENC)delete ENC[k];});
 // 9-dic: se juega dos veces; la 1.ª solo para que carguen los dibujos de torres, portales y enemigos (se cargan al pintarlos por primera vez)
 for(const pasada of [0,1]){if(pasada){await p.evaluate(()=>{const b=S.list.find(t=>!TW[t.type].uniq);if(!b)return;const L0=S.list.slice();for(const k in TW){if(TW[k].uniq)continue;for(const lv of [1,2,3,4])for(const sp of (lv===4&&SPECS[k]?Object.keys(SPECS[k]):[null])){const t=Object.assign(structuredClone(b),{type:k,lvl:lv,spec:sp,ab:{}});S.list=L0.concat([t]);try{draw();}catch(e){}}}S.list=L0;});await p.waitForTimeout(3000);}
 const n=await p.evaluate(([era,pz,seed,hero,maxR,REC])=>{OPT.hints=false;OPT.eter=false;OPT.dnum=false;try{INTRO.on=false;STO.intro=1;}catch(e){};for(const h in HEROES)delete HEROES[h].lockTxt;
  if(era==1){STO.p=pz-1;STO.bb=0;}else{STO.p=3;STO.bb=pz-1;}
  let a=seed>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};ERA=era;
  window.FR=[];let k=0,last='';const cv=document.getElementById('c');
  const snap=(tag)=>{if(S.round>maxR)return;try{/* 9-dic: 1600 px y encuadre del mapa entero (antes ZMIN a 1000 px: los enemigos medían ~8 px y no se veía su icono) */cv.width=cv.height=1600;{const d=field();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let y=0;y<d.length;y++)for(let x=0;x<d[y].length;x++)if(d[y][x]<1e9){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
    const m=K*2;x0-=m;y0-=m;x1+=m;y1+=m;const w=(x1-x0+1)*CS,h=(y1-y0+1)*CS;CAM.z=Math.min(cv.width/w,(cv.height-60)/h)/BS;CAM.x=x0*CS-(cv.width/sc()-w)/2;CAM.y=y0*CS-(cv.height/sc()-h)/2-30/sc();}draw();const g=cv.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,0,cv.width,34);g.fillStyle='#fff';g.font='bold 20px sans-serif';g.textAlign='left';g.textBaseline='alphabetic';
   const vivos=S.enemies.filter(e=>e.hp>0).length;g.fillText(`Ronda ${S.round} · ${tag} · vida ${S.hp} · oro ${Math.floor(S.gold)} · torres ${S.list.filter(t=>!TW[t.type].uniq).map(t=>TW[t.type].n.split(' ')[0]+' '+t.lvl).join(', ')} · enemigos ${vivos}`,8,24);g.restore();
   {const tl=S.list.filter(t=>!TW[t.type].uniq).map(t=>TW[t.type].n.split(' ')[0]+' '+t.lvl+(t.spec?'·'+t.spec+'('+Object.values(t.ab||{}).reduce((a,b)=>a+b,0)+')':'')).join(', ');const bs=S.enemies.filter(e=>e.hp>0&&typeof isBoss==='function'&&isBoss(e)).map(e=>'JEFE '+Math.round(100*e.hp/e.max)+' %').join(' ');g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,34,cv.width,30);g.fillStyle=bs?'#ff8':'#fff';g.font='bold 16px sans-serif';g.textAlign='left';g.fillText((bs?bs+' · ':'')+tl,8,55);g.restore();}FR.push(cv.toDataURL('image/jpeg',.7));}catch(e){FR.push('ERR '+e.message);}};
  window.SNAPF=snap;if(!window.HOOKED){window.HOOKED=1;
  {const _s=startWave;startWave=function(){SNAPF('antes de la oleada');window.KK=0;return _s.apply(this,arguments);};}
  {const _u=update;update=function(dt){const r=_u.apply(this,arguments);if(S.phase==='wave'&&(++window.KK)%20===0)SNAPF('oleada '+Math.round(k*dt)+' s');return r;};}
  {const _r=retryWave;retryWave=function(){SNAPF('REPITE LA OLEADA');return _r.apply(this,arguments);};}}
  const o=BOTP.play(REC?{hero,seed,perfil:'nogal',maxSteps:400,resume:REC,reseed:seed*1000+REC.S.round}:{hero,rounds:15,seed,perfil:'nogal',maxSteps:400});snap(o.res==='lost'?'PIERDE':'fin');window.RES=o.res+' r'+o.round;return FR.length;},[+era,+pz,+seed,hero,+maxR,REC]);}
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
