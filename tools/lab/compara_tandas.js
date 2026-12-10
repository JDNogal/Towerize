// Compara tandas de tanda_curva.js (mismas 24 partidas): node compara_tandas.js <dir1> <dir2> [...]
// Por tanda: ganadas, ronda media en la que pierde, eventos jugados, cofres/eventos cubiertos con piezas, sin coger al final, reliquias.
const fs=require('fs'),path=require('path');
const load=d=>{const G={};for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.jsonl'))){const L=fs.readFileSync(path.join(d,f),'utf8').trim().split('\n').map(x=>{try{return JSON.parse(x)}catch(e){return{}}});const o=L.find(x=>x.res);if(o)G[f.replace('.jsonl','')]=o;}return G;};
const dirs=process.argv.slice(2),T=dirs.map(load);const keys=Object.keys(T[0]).filter(k=>T.every(t=>t[k])).sort();
const R=o=>o.res==='won'?16:o.round;
// «Perdida en la práctica» (Nogal, 9-dic): llega a la ronda 12 sin ninguna torre a Nv 4 → al jefe no lo mata; esa partida no tiene sentido
const sinSentido=o=>{const r=(o.rounds||[]).find(x=>x.r===12);return !!r&&!(r.l4>=1);};
console.log('partidas comunes:',keys.length);
for(let i=0;i<dirs.length;i++){const t=T[i];let w=0,s=0,ev=0,cub=0,q=0,rel=0,ss=0;const lost={};
 for(const k of keys){const o=t[k];w+=o.res==='won';s+=R(o);ev+=(o.log.ev||[]).length;cub+=(o.log.cofre||0)+(o.log.evento||0);q+=o.quedan?o.quedan.cofres+o.quedan.eventos:0;rel+=(o.relics||[]).length;ss+=sinSentido(o);if(o.res!=='won')lost[o.round]=(lost[o.round]||0)+1;}
 const n=keys.length;console.log(path.basename(dirs[i]).padEnd(14),'ganadas',w,'| ronda media',(s/n).toFixed(2),'| eventos',ev,'| piezas sobre cofre/evento',cub,'| sin coger',q,'| reliquias',rel,'| perdidas en la práctica',ss,'| pierde en',JSON.stringify(lost));}
console.log('\npor partida:');for(const k of keys)console.log(k.padEnd(10),T.map(t=>(t[k].res==='won'?'GANA':'r'+t[k].round)+(sinSentido(t[k])?'*':'')).join(' → '));
