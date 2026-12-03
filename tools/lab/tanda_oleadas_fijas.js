// tanda de bots con oleadas fijas: node tanda.js <html> <dir> [paralelo]
const {spawn}=require('child_process');const fs=require('fs');const path=require('path');
const [,,html,dir,par]=process.argv;const P=+par||12;const RB='C:/Users/Nogal/Documents/Towerize/tools/lab/run_bot.js';
const H={1:{1:'reinhart',2:'sylvana',3:'radagast',4:'yrsa'},2:{1:'korr',2:'ferro',3:'kai',4:'vega'}};
const jobs=[];for(const pz of [1,2,3])for(const era of [1,2])for(const seed of [1,2,3,4]){const o=path.join(dir,`p${pz}_e${era}_s${seed}.jsonl`);let ok=false;try{const l=JSON.parse(fs.readFileSync(o,'utf8').trim().split('\n').pop());ok=!!l.res&&!l.err;}catch(e){}if(!ok)jobs.push({era,hero:H[era][seed],seed,bot:'nogal',rounds:15,pz});}/* las que ya acabaron bien no se repiten */
let i=0,run=0;const t0=Date.now();
function next(){while(run<P&&i<jobs.length){const j=jobs[i++];run++;const n=`p${j.pz}_e${j.era}_s${j.seed}`;const jf=path.join(dir,n+'.job.json');fs.writeFileSync(jf,JSON.stringify([j]));
 const patch=j.era===1?`STO.p=${j.pz-1};STO.bb=0;`:`STO.p=3;STO.bb=${j.pz-1};`;
 const c=spawn(process.execPath,[RB,html,jf,path.join(dir,n+'.jsonl')],{env:{...process.env,PATCH:patch},stdio:'ignore'});
 c.on('exit',()=>{run--;console.log(new Date().toISOString().slice(11,19),'hecho',n,Math.round((Date.now()-t0)/60000)+' min');next();});}
 if(run===0&&i>=jobs.length)console.log('TODO HECHO');}
next();
