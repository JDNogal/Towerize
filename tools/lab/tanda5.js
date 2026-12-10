// Tanda 5 (9-dic): 4 perfiles × partidas 1-3 × 2 eras × semillas. node tanda5.js <html> <dir> [paralelo=2] [fase]
// fase: «p1» (solo partida 1), «p23» (partidas 2 y 3) o nada (todas, en orden de prioridad: P1 primero).
// Cada partida en su proceso (PATCH elige la partida: STO.p / STO.bb). Las que acabaron bien no se repiten.
const {spawn}=require('child_process');const fs=require('fs');const path=require('path');
const [,,html,dir,par,fase]=process.argv;const P=+par||2;const RB=path.join(__dirname,'run_bot.js');fs.mkdirSync(dir,{recursive:true});
const H={1:{1:'reinhart',2:'sylvana',3:'radagast',4:'yrsa'},2:{1:'korr',2:'ferro',3:'kai',4:'vega'}};
const PERF=['novato','monotorre','nogal','experto'],PZ=fase==='p1'?[1]:fase==='p23'?[2,3]:[1,2,3];
const jobs=[];for(const pz of PZ)for(const seed of [1,2,3,4])for(const era of [1,2])for(const bot of PERF){const n=`${bot}_p${pz}_e${era}_s${seed}`,o=path.join(dir,n+'.jsonl');let ok=false;
 try{const l=JSON.parse(fs.readFileSync(o,'utf8').trim().split('\n').filter(x=>x.includes('"res"')).pop());ok=!!l.res&&!l.err;}catch(e){}if(!ok)jobs.push({n,era,hero:H[era][seed],seed,bot,rounds:15,pz});}
let i=0,run=0;const t0=Date.now();console.log('partidas:',jobs.length);
function next(){while(run<P&&i<jobs.length){const j=jobs[i++];run++;const jf=path.join(dir,j.n+'.job.json'),of=path.join(dir,j.n+'.jsonl');try{fs.unlinkSync(of);}catch(e){}fs.writeFileSync(jf,JSON.stringify([j]));
 const patch=j.era===1?`STO.p=${j.pz-1};STO.bb=0;`:`STO.p=3;STO.bb=${j.pz-1};`;const ts=Date.now();
 const c=spawn(process.execPath,['--max-old-space-size=3072',RB,html,jf,of],{env:{...process.env,PATCH:patch},stdio:'ignore'});
 c.on('exit',()=>{run--;let r='?';try{const l=JSON.parse(fs.readFileSync(of,'utf8').trim().split('\n')[0]);r=(l.res||l.err||'?')+' r'+l.round;}catch(e){}
  console.log(new Date().toISOString().slice(11,19),j.n,j.hero,r,Math.round((Date.now()-ts)/60000)+' min (total '+Math.round((Date.now()-t0)/60000)+')');next();});}
 if(run===0&&i>=jobs.length)console.log('TODO HECHO');}
next();
