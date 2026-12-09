// node tools/lab/habilidades_pagina.js <out.html> [png] · página para que Nogal revise la red de habilidades (habilidades.js)
const fs=require('fs'),path=require('path');global.window=global;global.S={round:8,list:[]};
require('./habilidades.js');const J=require('./habilidades_juego.json');const[,,outF,png]=process.argv;
const ROL={uno:['Contra uno fuerte','#b5462f'],masa:['Contra grupos','#c07a1c'],control:['Control','#3f7fb0'],aguante:['Aguante','#5b8a3a'],apoyo:['Apoyo','#7b5aa6'],dano:['Más daño','#8a6a4a']};
const ETQ={veneno:'veneno',quemadura:'quemadura',electrizado:'electrizado',sangrado:'sangrado',ralentiza:'torres que ralentizan',estados:'otros estados',rapida:'torres rápidas',area:'torres de área',unidades:'torres con unidades',muchas:'muchas torres',heroe:'héroe cerca',fisica:'daño físico',magica:'daño mágico',antiaerea:'voladores'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');const g={};for(const x of J)(g[x.k+'.'+x.sp]=g[x.k+'.'+x.sp]||{tn:x.tn,spn:x.spn,l:[]}).l.push(x);
let body='';for(const key in g){const G=g[key];const l=G.l.slice().sort((a,b)=>SINH.HAB[b.id].v-SINH.HAB[a.id].v);
 body+=`<section><h2>${esc(G.tn)} · <span>${esc(G.spn)}</span></h2><table>`;
 l.forEach((x,i)=>{const h=SINH.HAB[x.id],r=ROL[h.rol];const q=Object.entries(h.quiere).map(([e,w])=>`${ETQ[e]||e}${w>=.6?' ★':''}`).join(', ');
  body+=`<tr class="${i===0?'pri':''}"><td class="ord">${i===0?'1.ª':i+1+'.ª'}</td><td class="n"><b>${esc(x.n)}</b><small>${x.c.join(' / ')} 🪙 · ${x.ranks} rango${x.ranks>1?'s':''}</small></td>
  <td class="v"><div class="bar"><i style="width:${h.v}%"></i></div>${h.v}</td><td><span class="rol" style="background:${r[1]}">${r[0]}</span></td>
  <td class="d">${esc(x.d)}<div class="nota">🤖 ${esc(h.nota)}${q?` <span class="q">Sube con: ${esc(q)}</span>`:''}${h.pide?` <span class="pide">Sin «${esc(J.find(y=>y.id===h.pide).n)}» vale la mitad</span>`:''}</div></td></tr>`;});
 body+='</table></section>';}
const html=`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Red de habilidades del bot</title><style>
body{margin:0;background:#efe3c8;color:#3a2a18;font:14px/1.4 Georgia,serif}main{max-width:1180px;margin:0 auto;padding:20px}
h1{margin:0 0 4px}p.i{margin:0 0 14px;max-width:900px}section{background:#f8f0dc;border:1px solid #cdb68c;border-radius:8px;margin:0 0 12px;padding:8px 12px}
h2{font-size:16px;margin:2px 0 6px}h2 span{color:#8a5a2e}table{border-collapse:collapse;width:100%}td{padding:5px 6px;border-top:1px solid #e2d2ad;vertical-align:top}
tr.pri{background:#fff6d6}tr.pri td.ord{color:#b5462f;font-weight:bold}td.ord{width:30px;color:#8a7a60}td.n{width:200px}td.n small{display:block;color:#8a7a60}
td.v{width:110px;white-space:nowrap}.bar{display:inline-block;width:70px;height:8px;background:#e2d2ad;border-radius:4px;margin-right:6px;vertical-align:middle}.bar i{display:block;height:100%;background:#8a5a2e;border-radius:4px}
.rol{color:#fff;border-radius:10px;padding:1px 8px;font-size:12px;white-space:nowrap}td.d{font-size:13px}.nota{color:#6a5030;margin-top:3px}.q{color:#3f7fb0}.pide{color:#b5462f}
</style></head><body><main><h1>Red de habilidades del bot</h1>
<p class="i">Las 126 habilidades de Nv 4, ordenadas por lo que valen para el bot (a ojo mío). <b>La 1.ª de cada especialización (en amarillo) es la que compra al llegar a Nv 4</b>; luego pasa a la siguiente torre, y las demás las compra cuando sobra oro, por valor y precio. El valor sube si tu build tiene lo que pone en azul («Sube con») y baja si no; ★ = combina mucho. Dime lo que no harías tú: «esta antes que esa», «esta vale más», «esta pide tal cosa».</p>
${body}</main></body></html>`;
fs.writeFileSync(outF,html);console.log('escrito',outF);
if(png){const {chromium}=require(path.join(__dirname,'../../node_modules/playwright'));(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});await p.goto('file://'+path.resolve(outF));await p.screenshot({path:png});await b.close();console.log('png',png);})();}
