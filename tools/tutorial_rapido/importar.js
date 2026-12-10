// Escenas del tutorial rápido (v371, Nogal 10-dic): mete en el juego los vídeos de cada diapositiva.
// Uso:
//   node tools/tutorial_rapido/importar.js <carpeta>                       → todas las que haya en la carpeta
//   node tools/tutorial_rapido/importar.js <carpeta> torres --desde 1.5 --hasta 8   → solo una, recortada (segundos)
// En la carpeta, un vídeo por escena con su nombre: objetivo, torres, heroe, piezas, casillas, cofres, dano
// (.mp4, .webm, .mov, .mkv, .avi…; da igual el tamaño). Las que no estén se quedan como estaban.
// Cada vídeo se recorta por el centro a la forma del recuadro del libro (21:11), se reduce a 840×440, 20 fps, sin sonido,
// y se guarda en H.264 (se ve también en iPhone) dentro de src/js/data/tutorial_rapido_clips.js. Después: node build.js.
// Necesita ffmpeg (winget install Gyan.FFmpeg). Si no está en el PATH, pon su ruta en la variable FFMPEG.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ESC=['objetivo','torres','heroe','piezas','casillas','cofres','dano'];
const OUT=path.join(__dirname,'..','..','src','js','data','tutorial_rapido_clips.js');
const args=process.argv.slice(2),dir=args[0];
if(!dir||!fs.existsSync(dir)){console.log('Uso: node tools/tutorial_rapido/importar.js <carpeta> [escena] [--desde s] [--hasta s]');process.exit(1);}
const opt=k=>{const i=args.indexOf(k);return i>0?parseFloat(args[i+1]):null;};
const only=args[1]&&!args[1].startsWith('--')?args[1]:null;
if(only&&!ESC.includes(only)){console.log('Escena desconocida: '+only+'. Valen: '+ESC.join(', '));process.exit(1);}
function ffmpeg(){if(process.env.FFMPEG)return process.env.FFMPEG;
 try{execFileSync('ffmpeg',['-version'],{stdio:'ignore'});return 'ffmpeg';}catch(e){}
 const base=path.join(process.env.LOCALAPPDATA||'','Microsoft','WinGet','Packages');
 try{for(const d of fs.readdirSync(base).filter(d=>/FFmpeg/i.test(d))){const walk=p=>{for(const f of fs.readdirSync(p)){const q=path.join(p,f);if(f==='ffmpeg.exe')return q;if(fs.statSync(q).isDirectory()){const r=walk(q);if(r)return r;}}return null;};const r=walk(path.join(base,d));if(r)return r;}}catch(e){}
 console.log('No encuentro ffmpeg. Instálalo con «winget install Gyan.FFmpeg» o pon su ruta en FFMPEG.');process.exit(1);}
// lo que ya hay
const cur={};if(fs.existsSync(OUT)){const m=fs.readFileSync(OUT,'utf8').matchAll(/^ (\w+):'([A-Za-z0-9+/=]*)'/gm);for(const x of m)cur[x[1]]=x[2];}
const FF=ffmpeg(),files=fs.readdirSync(dir);let n=0;
for(const e of ESC){if(only&&e!==only)continue;
 const f=files.find(f=>path.parse(f).name.toLowerCase()===e&&/\.(mp4|webm|mov|mkv|avi|m4v|wmv)$/i.test(f));if(!f){if(only)console.log('No está '+e+' en '+dir);continue;}
 const tmp=path.join(os.tmpdir(),'qclip_'+e+'.mp4'),d=opt('--desde'),h=opt('--hasta');
 const a=['-hide_banner','-loglevel','error','-y'];if(only&&d!=null)a.push('-ss',String(d));if(only&&h!=null)a.push('-to',String(h));
 a.push('-i',path.join(dir,f),'-vf',"crop='if(gt(iw/ih,21/11),ih*21/11,iw)':'if(gt(iw/ih,21/11),ih,iw*11/21)',scale=840:440:flags=lanczos,fps=20",
  '-c:v','libx264','-preset','slow','-crf','30','-profile:v','main','-pix_fmt','yuv420p','-movflags','+faststart','-an',tmp);
 execFileSync(FF,a,{stdio:'inherit'});const b=fs.readFileSync(tmp);fs.unlinkSync(tmp);cur[e]=b.toString('base64');n++;
 console.log(e.padEnd(9)+' ← '+f+'  '+Math.round(b.length/1024)+' KB');}
const tot=ESC.reduce((s,e)=>s+(cur[e]?cur[e].length*3/4:0),0);
fs.writeFileSync(OUT,'// Escenas del tutorial rápido (vídeo H.264 en base64). Lo genera tools/tutorial_rapido/importar.js: no lo edites a mano.\nconst QCLIP={\n'+ESC.filter(e=>cur[e]).map(e=>' '+e+":'"+cur[e]+"'").join(',\n')+'\n};\n');
console.log(n+' escenas nuevas · '+ESC.filter(e=>cur[e]).length+'/7 en el juego · '+Math.round(tot/1024)+' KB en total. Ahora: node build.js');
