// node resumen_bots.js <salida.jsonl>... -> tabla por partida (bot, era, héroe, resultado, torres, Nv 4, reintentos)
// resumen por partida: bot, era, héroe, resultado, ronda, torres r5/10/15, primer Nv4, reintentos
const rows=[];for(const f of process.argv.slice(2))for(const l of require('fs').readFileSync(f,'utf8').split('\n').filter(Boolean)){const r=JSON.parse(l);if(!r.rounds)continue;rows.push(r);}
rows.sort((a,b)=>a.era-b.era||a.seed-b.seed||(a.bot?1:0)-(b.bot?1:0));
console.log('| Bot | Era | Héroe | Resultado | Torres r5/r10/r15 | 1.er Nv 4 | Nv 4 al final | Reintentos | min |');console.log('|---|---|---|---|---|---|---|---|---|');
for(const r of rows){const at=n=>{const x=r.rounds.find(x=>x.r===n);return x?x.tw:'–';};const f4=r.rounds.find(x=>x.l4>0);const last=r.rounds[r.rounds.length-1]||{};
 console.log(`| ${r.bot||'base'} | ${r.era} | ${r.hero} | ${r.res==='won'?'**gana** ('+r.hp+' vida)':'pierde r'+r.round} | ${at(5)}/${at(10)}/${at(15)} | ${f4?'r'+f4.r:'–'} | ${last.l4||0} | ${r.retries||0} | ${Math.round(r.ms/60000*10)/10} |`);}
