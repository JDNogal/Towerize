// tanda del medidor de la curva: node tanda_curva.js <html> <dir> [paralelo=1]   (9-dic; una partida a la vez por defecto)
// Las mismas 24 partidas que la tanda 4 (bot Nogal, semillas 1-4, un héroe por semilla), primero las que más dicen de la curva.
const {spawn}=require('child_process');const fs=require('fs');const path=require('path');
const [,,html,dir,par]=process.argv;const P=+par||1;const RB=path.join(__dirname,'run_curva.js');fs.mkdirSync(dir,{recursive:true});
const H={1:{1:'reinhart',2:'sylvana',3:'radagast',4:'yrsa'},2:{1:'korr',2:'ferro',3:'kai',4:'vega'}};
const PRI=['p1_e1_s1','p1_e1_s3','p2_e1_s2','p2_e1_s3','p3_e1_s1','p3_e1_s2','p1_e2_s1','p2_e2_s3','p2_e2_s4','p3_e2_s4','p2_e1_s4','p1_e1_s2'];
const all=[];for(const pz of [1,2,3])for(const era of [1,2])for(const seed of [1,2,3,4])all.push({era,hero:H[era][seed],seed,bot:'nogal',rounds:15,pz,cfg:process.env.SABE==='0'?{sabe:false}:{},n:`p${pz}_e${era}_s${seed}`});
// 9-dic, Nogal: héroe y semilla por separado (cada héroe con las mismas semillas), una era cada vez. ERA=1 SEMILLAS=1,2 → 4 héroes × 2 semillas × P1-3 = 24
if(process.env.ERA){const era=+process.env.ERA,SS=(process.env.SEMILLAS||'1,2').split(',').map(Number);all.length=0;
 for(const pz of [1,2,3])for(const hero of Object.values(H[era]))for(const seed of SS)all.push({era,hero,seed,bot:'nogal',rounds:15,pz,cfg:{},n:`p${pz}_e${era}_${hero}_s${seed}`});}
all.sort((a,b)=>(PRI.includes(a.n)?PRI.indexOf(a.n):99)-(PRI.includes(b.n)?PRI.indexOf(b.n):99));
const jobs=all.filter(j=>{try{const l=JSON.parse(fs.readFileSync(path.join(dir,j.n+'.jsonl'),'utf8').trim().split('\n').pop());return !(l.res&&!l.err);}catch(e){return true;}});
let i=0,run=0;const t0=Date.now();
function next(){while(run<P&&i<jobs.length){const j=jobs[i++];run++;const jf=path.join(dir,j.n+'.job.json');const o=path.join(dir,j.n+'.jsonl');if(fs.existsSync(o))fs.unlinkSync(o);
 const {n,...job}=j;if(process.env.SNAPR)job.snapR=+process.env.SNAPR;fs.writeFileSync(jf,JSON.stringify([job]));const patch=(j.era===1?`STO.p=${j.pz-1};STO.bb=0;`:`STO.p=3;STO.bb=${j.pz-1};`)+(process.env.EXTRA||""); // EXTRA: código de prueba (p. ej. otro oro por ronda)
 const c=spawn(process.execPath,[RB,html,jf,o],{env:{...process.env,PATCH:patch},stdio:'ignore'});
 c.on('exit',()=>{run--;console.log(new Date().toISOString().slice(11,19),'hecho',j.n,Math.round((Date.now()-t0)/60000)+' min');next();});}
 if(run===0&&i>=jobs.length)console.log('TODO HECHO');}
next();
