// node captura_guardados.js <carpeta con *_r15.bin> <carpeta salida> · una captura del mapa por guardado, con las torres
// como las deja el bot al empezar la oleada (gasta el oro de esa ronda y para justo antes de lanzarla).
const path=require('path'),fs=require('fs');const {chromium}=require('C:/Users/Nogal/Documents/Towerize/node_modules/playwright');
const [,,src,out]=process.argv;fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();const lista=[];
for(const f of fs.readdirSync(src).filter(f=>f.endsWith('_r15.bin')).sort()){const g=f.replace('_r15.bin','');const [pz,,hero,sd]=g.split('_');const REC=require('v8').deserialize(fs.readFileSync(path.join(src,f)));
 const p=await b.newPage({viewport:{width:1800,height:1800}});p.on('pageerror',e=>console.log('ERR',g,e.message));
 await p.addInitScript(()=>{try{localStorage.setItem('rt-tutdone','1');localStorage.setItem('rt-tutchoice','skip');}catch(e){}});
 await p.goto('file://'+path.resolve(__dirname,'../../index.html'));await p.waitForTimeout(1200);
 for(const s of ['bot4.js','sinergias.js','habilidades.js','bot_perfiles.js'])await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,s),'utf8')});
 const info=await p.evaluate(([REC,seed,pz])=>{OPT.hints=false;OPT.eter=false;OPT.dnum=false;try{INTRO.on=false;STO.intro=1;}catch(e){};STO.p=pz-1;STO.bb=0;ERA=1;
  window.FOTO=function(){const cv=document.getElementById('c');cv.width=cv.height=1800;
   let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(S.g&&S.g[y]&&S.g[y][x]!=null&&S.g[y][x]!==0){}
   {const d=field();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let y=0;y<d.length;y++)for(let x=0;x<d[y].length;x++)if(d[y][x]<1e9){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
    const m=K*2;x0-=m;y0-=m;x1+=m;y1+=m;const w=(x1-x0+1)*CS,h=(y1-y0+1)*CS;CAM.z=Math.min(cv.width/w,cv.height/h)/BS;CAM.x=x0*CS-(cv.width/sc()-w)/2;CAM.y=y0*CS-(cv.height/sc()-h)/2;}draw();
   const tw=S.list.filter(t=>!TW[t.type].uniq).map(t=>({n:TW[t.type].n,lv:t.lvl,sp:t.spec?(SPECS[t.type][t.spec].n||t.spec):'',ab:Object.values(t.ab||{}).reduce((a,b)=>a+b,0)}));
   const rutas=(S.portals||[]).map((p,i)=>{const d=field();let x=p.x,y=p.y,cel=[],seen=new Set();while(d[y]&&d[y][x]>0&&cel.length<4000){cel.push([x,y]);let b=null;for(const[a,c]of D){const nx=x+a,ny=y+c;if(inb(nx,ny)&&d[ny][nx]<d[y][x]&&(!b||d[ny][nx]<d[b[1]][b[0]]))b=[nx,ny];}if(!b)break;[x,y]=b;}
     const tw=S.list.filter(t=>!TW[t.type].uniq&&!TW[t.type].eco).filter(t=>{const rg=stats(t).range;return cel.some(([cx,cy])=>Math.hypot(cx-t.x,cy-t.y)<=rg);});return {i,largo:cel.length,torres:tw.map(t=>TW[t.type].n.split(' ')[0]+' '+t.lvl),E:tw.filter(t=>t.zone==='E').length,E4:tw.filter(t=>t.zone==='E'&&t.lvl>=4).length};});
   const esp={};for(let y=0;y<N;y++)for(let x=0;x<N;x++){const b=S.buff[y]&&S.buff[y][x];if(b&&BF[b]&&b!=='cur'){const k=Math.floor(x/K)+','+Math.floor(y/K);esp[k]=b;}}
   const usadas=new Set();for(const t of S.list){const k=Math.floor(t.x/K)+','+Math.floor(t.y/K);if(esp[k])usadas.add(k);}
   shot={esp:Object.keys(esp).length,usadas:usadas.size,bfpay:(S.st&&S.st.bfpay)||0,tipos:Object.values(esp).map(b=>BF[b].n||b),rutas,img:cv.toDataURL('image/jpeg',.8),vida:S.hp,oro:Math.floor(S.gold),tw,reliq:(S.relics||[]).slice()};return shot;};let shot=null;startWave=function(){throw 'PARA';};
  try{BOTP.play({seed,perfil:'nogal',maxSteps:50,resume:REC,reseed:seed*1000+15});}catch(e){if(e!=='PARA')return {err:String(e)};}return FOTO();},[REC,+sd.slice(1),+pz.slice(1)]);
 if(info&&!info.err){await p.waitForTimeout(3000);const s2=await p.evaluate(()=>FOTO());if(s2)Object.assign(info,s2);}
 if(!info||info.err){console.log('fallo',g,info&&info.err);await p.close();continue;}
 fs.writeFileSync(path.join(out,g+'.jpg'),Buffer.from(info.img.split(',')[1],'base64'));delete info.img;lista.push({g,hero,pz,sd,...info});console.log('ok',g);await p.close();}
fs.writeFileSync(path.join(out,'datos.json'),JSON.stringify(lista,null,1));await b.close();})();
