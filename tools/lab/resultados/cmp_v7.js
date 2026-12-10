const fs=require('fs');const rd=d=>{const o={};for(const f of fs.readdirSync(d))if(f.endsWith('.jsonl')&&/_s[12]\./.test(f)){const t=fs.readFileSync(d+'/'+f,'utf8').trim();if(!t)continue;o[f]=JSON.parse(t.split('\n').pop());}return o;};
const ds=process.argv.slice(2),D=ds.map(rd);const v=o=>o?(o.res==='won'?16:o.round):NaN;
for(const [i,X] of D.entries()){const ks=Object.keys(X);const m=ks.reduce((a,k)=>a+v(X[k]),0)/ks.length;const w=ks.filter(k=>X[k].res==='won').length;
 const r15=ks.map(k=>(X[k].rounds||[]).find(r=>r.r===15)).filter(Boolean);const r12=ks.map(k=>(X[k].rounds||[]).find(r=>r.r===12)).filter(Boolean);
 const pts=R=>(R.ab||'').split('/').map(x=>+x.split(':')[1]||0);
 console.log(ds[i].padEnd(14),'n',ks.length,'media',m.toFixed(1),'ganadas',w,'| Nv4 r12',(r12.reduce((a,R)=>a+R.l4,0)/r12.length).toFixed(1),'| llegan r15',r15.length,'Nv4 r15',(r15.reduce((a,R)=>a+R.l4,0)/(r15.length||1)).toFixed(1),'torres r15',(r15.reduce((a,R)=>a+R.tw,0)/(r15.length||1)).toFixed(1),'| puntos hab r15:',r15.map(R=>pts(R).join('-')).join(' '));}
const H={};for(const k of Object.keys(D[0]).sort())console.log(k.replace('.jsonl','').padEnd(22),D.map(X=>!X[k]?'-':X[k].res==='won'?'gana':'r'+X[k].round).map(s=>s.padEnd(6)).join(''));
