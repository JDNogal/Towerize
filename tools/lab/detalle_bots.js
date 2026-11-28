// node detalle_bots.js <salida.jsonl>... -> ronda a ronda de cada partida (vida, oro, torres, niveles, zonas) y registro del bot
for(const f of process.argv.slice(2))for(const l of require('fs').readFileSync(f,'utf8').split('\n').filter(Boolean)){const r=JSON.parse(l);if(r.errs){console.log('ERRS',r.errs);continue;}
console.log((r.bot||'base'),'era'+r.era,r.hero,'s'+r.seed,r.res,'r'+r.round,'hp',r.hp,r.err||'',r.stall?JSON.stringify(r.stall):'',Math.round(r.ms/1000)+'s','mains',JSON.stringify(r.mains||''),'deck',(r.deck||[]).join(','),'retries',r.retries);
if(r.log)console.log('  log',JSON.stringify({...r.log,pick:r.log.pick.join(',')}));
for(const x of r.rounds||[])console.log('  r'+x.r,'lost',x.lost,'hp',x.hp,'g',x.gold,'tw',x.tw,x.lv,x.zones||'');
if(r.tw)console.log('  tw',Object.entries(r.tw).map(([k,v])=>k+' x'+v.n+' '+v.dmg).join(' | '));}
