// Página para revisar la red de sinergias del bot (9-dic).
// node tools/lab/sinergias_pagina.js <index.html> <salida.html> [captura.png]
// Lee del juego las torres, reliquias y eventos, les aplica tools/lab/sinergias.js y escribe una página interactiva.
const fs=require('fs'),path=require('path');const {chromium}=require(path.join(__dirname,'../../node_modules/playwright'));
const [,,html,outF,png]=process.argv;const SRC=fs.readFileSync(path.join(__dirname,'sinergias.js'),'utf8');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('file://'+path.resolve(html));await p.waitForTimeout(1500);await p.addScriptTag({content:SRC});
const D=await p.evaluate(()=>{const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
 const F=['n','cost','dt','udt','rate','dmg','splash','puddle','cone','zap','sonic','augur','arc','swarm','ground','support','burn','dot','slow'];
 const keys=Object.keys(TW).filter(k=>!TW[k].uniq&&k!=='tesla');const TWm={};for(const k of keys){TWm[k]={};for(const f of F)if(TW[k][f]!==undefined)TWm[k][f]=TW[k][f];}
 const torres=keys.map(k=>({k,n:TW[k].n,ic:TW[k].ic,era:TW[k].era||1,tags:SIN.etiquetasTorre(k)}));
 const rel=RELICS.map(x=>({id:x.id,n:x.n,ic:x.ic,era:x.era||1,ini:!!x.ini,evr:x.evr?(EVENTS[x.ev]||{}).n||x.ev:'',pas:strip(typeof x.pas==='function'?x.pas():x.pas)}));
 const ev=[];for(const [k,E] of Object.entries(EVENTS))(E.opts||[]).forEach((o,i)=>ev.push({k,i,n:E.n,ic:E.ic,era:E.era||1,l:o.l,c:typeof o.c==='function'?strip(o.c()):(o.c||''),f:String(SIN.EVAL[k+':'+i]||'').replace(/^\(\)=>/,'')}));
 return {TW:TWm,torres,rel,ev};});
const page=`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Red de sinergias del bot · para revisar (9-dic)</title>
<style>
body{font-family:system-ui,sans-serif;background:#1f1a17;margin:0;padding:18px;color:#191919}
.pg{background:#f2e6c9;border-radius:10px;padding:14px 18px;max-width:1240px;margin:0 auto 14px}
h1{font:700 23px Georgia,serif;margin:0 0 4px}h2{font:700 17px Georgia,serif;margin:0 0 6px}p{font-size:13.5px;margin:4px 0;color:#3a2a1a}
.tabs{display:flex;gap:6px;margin:6px 0}.tabs button{font:600 13px system-ui;border:1px solid #a88a50;background:#fbf3dd;border-radius:6px;padding:5px 12px;cursor:pointer}.tabs button.on{background:#5a3d1a;color:#fff}
.tw{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.tw button{font:13px system-ui;border:1px solid #c9a96a;background:#fffdf7;border-radius:16px;padding:4px 10px;cursor:pointer}.tw button.on{background:#2d5a8a;color:#fff;border-color:#2d5a8a}
.ctl{display:flex;gap:18px;font-size:13px;align-items:center;flex-wrap:wrap;margin:6px 0}.ctl input{width:120px;vertical-align:middle}
.chip{display:inline-block;font-size:11.5px;border-radius:10px;padding:1px 7px;margin:1px 2px;background:#e8dcc0;color:#4a3a20;white-space:nowrap}.chip.hit{background:#2d5a8a;color:#fff}
table{border-collapse:collapse;width:100%;font-size:13px;background:#fffdf7}td,th{border:1px solid #d8c69a;padding:4px 7px;vertical-align:top;text-align:left}th{background:#e2cf9f}
.bar{height:9px;border-radius:0 4px 4px 0;background:#2d5a8a;display:inline-block;vertical-align:middle;margin-right:6px}
.sc{font-variant-numeric:tabular-nums;font-weight:700;width:34px;display:inline-block;text-align:right;margin-right:6px}
.muted{color:#776;font-size:12px}.ic{font-size:16px}.best{background:#eef6e6}.best td:first-child{border-left:4px solid #4a8a2a}
.ev{margin:8px 0;background:#fffdf7;border-radius:8px;padding:6px 10px}.ev h3{font:700 14px Georgia,serif;margin:2px 0 4px}
.q{background:#fff6d8;border:1px solid #d9b860;border-radius:8px;padding:8px 12px;font-size:13px;margin:8px 0}
code{font-size:12px;background:#efe4c8;padding:0 3px;border-radius:3px}
</style></head><body>
<div class="pg"><h1>Red de sinergias del bot · para que la revises</h1>
<p>El bot ya no elige reliquias ni eventos al azar: cada torre lleva unas <b>etiquetas</b> (salen solas de sus datos), cada reliquia dice <b>qué etiquetas busca</b> y cuánto, y cada opción de evento vale <b>lo que da menos lo que cuesta</b> según cómo vas.</p>
<p><b>Prueba:</b> elige abajo unas torres como si fueran tu build y mira qué reliquias cogería el bot y qué opción de cada evento. Si algo no lo harías tú, dímelo («la X no va con la Y», «esto vale más», «esta opción es una trampa») y lo cambio en <code>tools/lab/sinergias.js</code>.</p>
<div class="tabs" id="eras"><button data-e="1" class="on">Era Fantástica</button><button data-e="2">Era Distópica</button></div>
<div class="tw" id="tws"></div>
<div class="ctl"><label>Ronda <input type="range" id="ronda" min="1" max="15" value="6"> <b id="vr">6</b></label><label>Vida <input type="range" id="vida" min="1" max="20" value="20"> <b id="vv">20</b></label><label>Oro <input type="range" id="oro" min="0" max="600" step="10" value="200"> <b id="vo">200</b></label></div>
<div class="q">Dudas mías que tú sabrás mejor: <b>(1)</b> Lanzallamas y Salamandra cuentan como «dispara rápido» (4 golpes por segundo): ¿cada golpe cuenta como impacto para el Frasco de veneno, la Brasa, el Amuleto de escarcha…? <b>(2)</b> ¿Las reliquias de soldados también sirven a la Sede del Gremio y a las casas de los cerditos? <b>(3)</b> Lo buena que es cada reliquia «en general» (Base) y lo que vale cada opción de evento lo he puesto a ojo.</div>
</div>
<div class="pg"><h2>Reliquias, de la que más le conviene a la que menos (con esta build)</h2><p class="muted">Puntuación = base + sinergia (hasta 45 si tu build encaja del todo) ± oro pronto. En azul, las etiquetas de tu build que la hacen mejor. «Conecta con»: las torres que tienen alguna de las etiquetas que busca (en claro, las que no llevas).</p>
<table><thead><tr><th style="width:220px">Reliquia</th><th style="width:140px">Puntuación</th><th>Busca</th><th style="width:220px">Conecta con</th><th>Por qué (y su efecto)</th></tr></thead><tbody id="rel"></tbody></table></div>
<div class="pg"><h2>Eventos: qué opción elegiría</h2><p class="muted">Valor en «oro equivalente»: una reliquia al azar ≈ 150; una vida vale 15 con la vida llena y hasta 91 si vas con 1; los enemigos de más cuestan un 30% más desde la ronda 10. En verde, la que elige.</p><div id="evs"></div></div>
<div class="pg"><h2>Etiquetas de cada torre</h2><p class="muted">Salen de los datos del juego (cadencia, área, tipo de daño, estados que aplica, si da a voladores). «Dispara rápido» = 2 o más disparos por segundo; «lenta y fuerte» = menos de 1 por segundo y 10+ de daño.</p><table><thead><tr><th>Torre</th><th>Era</th><th>Etiquetas</th></tr></thead><tbody id="tags"></tbody></table></div>
<script>
const D=${JSON.stringify({torres:D.torres,rel:D.rel,ev:D.ev})};
window.TW=${JSON.stringify(D.TW)};
window.TWFAM={arrow:'fis',bunker:'fis',cata:'fis',cannon:'fis',orb:'mag',nano:'mag',sala:'fue',flame:'fue',poison:'ven',acid:'ven',augur:'ele',laser:'ele',tesla:'ele',frost:'con',sonic:'con',bastion:'uni',monk:'uni',robots:'uni',alien:'uni',altar:'apo',dron:'apo'};
window.r2Fx=function(t){const T=TW[t.type],o=[];if(T.burn)o.push('burn');if(T.dot)o.push('pois');if(T.slow||T.sonic)o.push('slow');if(T.zap||T.arc||t.type==='augur')o.push('ez');if(t.type==='frost')o.push('chill');if(t.type==='cannon'||t.type==='bastion')o.push('bleed');return o;};
${SRC}
let era=1;const sel=new Set(['arrow','sala','bastion']);const $=id=>document.getElementById(id);const nm={};for(const t of D.torres)nm[t.k]=t;
const torresEra=()=>D.torres.filter(t=>era===2||t.era===1);
function drawTw(){$('tws').innerHTML=torresEra().map(t=>'<button data-k="'+t.k+'" class="'+(sel.has(t.k)?'on':'')+'">'+t.ic+' '+t.n+'</button>').join('');}
function mkS(){window.S={round:+$('ronda').value,hp:+$('vida').value,gold:+$('oro').value,relics:[],chests:{'1,1':1},evts:{},list:[...sel].map(k=>({type:k,lvl:1,inv:TW[k].cost})),deck:[...sel],hero:{},era};}
const human=f=>f.replace(/vRel\\(\\)/g,'reliquia al azar').replace(/vRel\\('(\\w+)'\\)/g,(m,id)=>'reliquia «'+((D.rel.find(r=>r.id===id)||{}).n||id)+'»').replace(/vEnem\\((\\d+)\\)/g,'enemigos de más ($1)').replace(/vVida\\(\\)/g,'vida').replace(/S\\.round/g,'ronda').replace(/S\\.gold/g,'oro').replace(/S\\.hp/g,'vida').replace(/lv1\\(\\)/g,'torres Nv 1');
function draw(){$('vr').textContent=$('ronda').value;$('vv').textContent=$('vida').value;$('vo').textContent=$('oro').value;mkS();
 const P=SIN.perfilBuild();const rels=D.rel.filter(x=>era===2||x.era!==2).map(x=>({...x,s:SIN.puntuaReliquia(x.id,P)})).sort((a,b)=>b.s-a.s);const mx=Math.max(...rels.map(x=>x.s));
 $('rel').innerHTML=rels.map(x=>{const R=SIN.RELIQ[x.id]||{};const q=R.quiere||{};
  const busca=Object.entries(q).map(([e,w])=>'<span class="chip'+((P[e]||0)>0?' hit':'')+'">'+(SIN.ETQ[e]||e)+' '+'●'.repeat(w)+'</span>').join('')+(R.eco?'<span class="chip">oro (mejor pronto)</span>':'')+(R.aire?'<span class="chip">pocas antiaéreas</span>':'');
  const con=Object.keys(q).length?torresEra().filter(t=>t.tags.some(e=>q[e])).map(t=>'<span title="'+t.n+'" class="ic" style="opacity:'+(sel.has(t.k)?1:.4)+'">'+t.ic+'</span>').join(' '):'<span class="muted">todas por igual</span>';
  return '<tr><td><span class="ic">'+x.ic+'</span> '+x.n+(x.era===2?' <span class="muted">(era 2)</span>':'')+(x.ini?'<br><span class="chip">inicial de héroe: no sale en cofres</span>':'')+(x.evr?'<br><span class="chip">solo en el evento «'+x.evr+'»</span>':'')+'</td><td><span class="sc">'+Math.round(x.s)+'</span><span class="bar" style="width:'+Math.max(2,80*Math.max(0,x.s)/mx)+'px"></span><br><span class="muted">base '+(R.base||0)+'</span></td><td>'+busca+'</td><td>'+con+'</td><td>'+(R.nota||'')+'<br><span class="muted">'+x.pas+'</span></td></tr>';}).join('');
 const by={};for(const o of D.ev)if(era===2||o.era!==2)(by[o.k]=by[o.k]||[]).push(o);
 $('evs').innerHTML=Object.values(by).map(ops=>{const v=ops.map(o=>{try{return SIN.EVAL[o.k+':'+o.i]();}catch(e){return NaN;}});const b=v.indexOf(Math.max(...v));
  return '<div class="ev"><h3>'+ops[0].ic+' '+ops[0].n+(ops[0].era===2?' <span class="muted">(era 2)</span>':'')+'</h3><table>'+ops.map((o,i)=>'<tr class="'+(i===b?'best':'')+'"><td style="width:260px"><b>'+o.l+'</b></td><td style="width:300px" class="muted">'+(o.c||'—')+'</td><td style="width:60px"><span class="sc" style="color:'+(v[i]<0?'#b0473a':'#191919')+'">'+Math.round(v[i])+'</span></td><td class="muted"><code>'+human(o.f)+'</code></td></tr>').join('')+'</table></div>';}).join('');
 $('tags').innerHTML=D.torres.map(t=>'<tr><td><span class="ic">'+t.ic+'</span> '+t.n+'</td><td>'+t.era+'</td><td>'+t.tags.map(e=>'<span class="chip">'+(SIN.ETQ[e]||e)+'</span>').join('')+'</td></tr>').join('');}
$('tws').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;sel.has(k)?sel.delete(k):sel.add(k);drawTw();draw();};
$('eras').onclick=e=>{const b=e.target.closest('button');if(!b)return;era=+b.dataset.e;for(const x of $('eras').children)x.classList.toggle('on',x===b);if(era===1)for(const k of[...sel])if(nm[k].era!==1)sel.delete(k);drawTw();draw();};
for(const id of['ronda','vida','oro'])$(id).oninput=draw;drawTw();draw();
</script></body></html>`;
fs.writeFileSync(outF,page);
const q=await b.newPage({viewport:{width:1280,height:720}});const errs=[];q.on('pageerror',e=>errs.push(e.message));await q.goto('file://'+path.resolve(outF));await q.waitForTimeout(400);
console.log('errores:',errs.length?errs:'ninguno');if(png)await q.screenshot({path:png});await b.close();})();
