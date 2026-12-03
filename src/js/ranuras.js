// ==================== v368 · Espacios de guardado: lo que se ve (Nogal, 3-dic-2026) ====================
// La primera vez que se abre el juego (o siempre, con «Preguntar al iniciar»), una página del libro pide elegir espacio. Después se
// cambia en Opciones › Guardado: usar, renombrar, borrar (nunca el que está en uso) y «Nueva partida» en los vacíos. Lo de guardar
// cada espacio aparte está en 000_ranuras.js. Los nombres y «Preguntar al iniciar» se comparten entre espacios (rt-slotnames, rt-slotask).
RAN.ui={ren:0,del:0,msg:''};
const ranJ=k=>{try{return JSON.parse(RAN.raw.get(k))||null;}catch(e){return null;}};
const ranEsc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function ranName(n){const N=ranJ('rt-slotnames')||{};return N[n]||('Espacio '+n);}
// vacío = nunca se ha jugado en él (lo que el juego apunta solo al arrancar, como las novedades vistas, no cuenta)
function ranEmpty(n){const K=RAN.keys(n);return !['rt-story','rt-ach','rt-save','rt-seen','rt-tutchoice','rt-tutdone'].some(k=>K.includes(k));}
// lo que se ve de cada espacio: era, logros y si hay partida a medias
function ranInfo(n){if(ranEmpty(n))return 'Vacío';const get=k=>{try{return JSON.parse(RAN.raw.get(RAN.key(k,n)));}catch(e){return null;}};
 const sto=get('rt-story')||{},ach=Object.keys(get('rt-ach')||{}).filter(k=>ACH[k]).length,tot=Object.keys(ACH).length,sv=get('rt-save');
 return `Era ${(sto.p||0)>=3?2:1} · ${ach}/${tot} 🏆${sv?' · partida a medias':''}`;}
function ranUse(n){if(n===RAN.n){RAN.raw.set('rt-slot',String(n));return false;}
 RAN.raw.set('rt-slot',String(n));try{RAN.reloading=1;}catch(e){}location.reload();return true;}
function ranDelete(n){if(n===RAN.n)return;for(const k of RAN.keys(n))if(!RAN.shared.includes(k))RAN.raw.del(RAN.key(k,n));
 RAN.dbDel(RAN.dbName('towerize',n));RAN.dbDel(RAN.dbName('towerize-hist',n));
 const N=ranJ('rt-slotnames')||{};if(N[n]){delete N[n];RAN.raw.set('rt-slotnames',JSON.stringify(N));}}
// al cambiar de espacio no se guarda nada más del que se deja (la página se recarga)
{const _s=saveRun;saveRun=function(){if(RAN.reloading)return Promise.resolve(false);return _s.apply(this,arguments);};}
// ---- la página del libro para elegir espacio ----
function ranPickParts(){
 const left=`<h3>Espacios de guardado</h3><div class="bksub">Elige dónde se guarda tu progreso</div>
  <p class="ranp">Cada espacio guarda aparte su progreso, sus logros, su compendio y su partida a medias. Así puedes empezar de cero cuando quieras sin perder lo que llevas.</p>
  <p class="ranp">Puedes cambiar de espacio cuando quieras en <b>Opciones › Guardado</b>.</p>`;
 const right=`<div class="novl ranl">${[1,2,3].map(n=>`<div class="novr ranr${n===RAN.n?' sel':''}" data-a="ranpick" data-n="${n}" tabindex="0"><b class="v">${n}</b><span>${ranEsc(ranName(n))}<br><small>${ranEsc(ranInfo(n))}</small></span>${ranEmpty(n)?'<span class="ranv">Nueva partida</span>':n===RAN.n?'<span class="ranv on">Último usado</span>':''}</div>`).join('')}</div>
  <small class="ranh">Pulsa uno, o las teclas 1, 2 y 3.</small>`;
 return {left,right};}
function ranPick(){LB.msg={key:'ran',onBack:()=>{ranUse(RAN.n);lbOpen(null,true);},left:()=>ranPickParts().left,right:()=>ranPickParts().right,footL:'',footR:''};lbOpen('msg');}
const ranPickOn=()=>typeof LB!=='undefined'&&LB.open&&LB.area==='msg'&&LB.msg&&LB.msg.key==='ran';
function ranPickGo(n){if(!(n>=1&&n<=RAN.max))return;try{sfx('page');}catch(e){}if(!ranUse(n))lbOpen(null,true);}
// la primera vez (sin espacio elegido) o siempre con «Preguntar al iniciar»: en cuanto se ve la portada, una vez por sesión
RAN.ask=RAN.raw.get('rt-slot')==null||RAN.raw.get('rt-slotask')==='1';
{const auto=typeof navigator!=='undefined'&&(navigator.webdriver||/jsdom/i.test(navigator.userAgent||''));
 if(RAN.ask&&!(auto&&!window.RAN_FORCE)){const iv=setInterval(()=>{try{
  if(typeof INTRO!=='undefined'&&INTRO.on)return;if(typeof DLG!=='undefined'&&DLG.on)return;
  if(!document.body.classList.contains('inmenu')||!LB.open||!LB.cover)return;
  clearInterval(iv);ranPick();}catch(e){}},300);}}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-a="ranpick"]');if(!b)return;ev.stopPropagation();ev.preventDefault();ranPickGo(+b.dataset.n);},true);
document.addEventListener('keydown',ev=>{if(!ranPickOn())return;
 if(/^[1-3]$/.test(ev.key)){ev.preventDefault();ev.stopPropagation();ranPickGo(+ev.key);}
 else if(ev.key==='Enter'||ev.key===' '){const f=document.activeElement;if(f&&f.dataset&&f.dataset.a==='ranpick'){ev.preventDefault();ev.stopPropagation();ranPickGo(+f.dataset.n);}}
 else if(/^(ArrowUp|ArrowDown|w|s|W|S)$/.test(ev.key)){const L=[...document.querySelectorAll('[data-a="ranpick"]')];if(!L.length)return;ev.preventDefault();ev.stopPropagation();
  let i=L.indexOf(document.activeElement);if(i<0)i=L.findIndex(x=>x.classList.contains('sel'));i=(i+(/Up|w|W/.test(ev.key)?-1:1)+L.length)%L.length;L[i].focus();}},true);
// ---- Opciones › Guardado: los espacios, encima del código de guardado ----
function ranHTML(){const inG=typeof lbInGame==='function'&&lbInGame(),U=RAN.ui;
 const row=n=>{const on=n===RAN.n,em=ranEmpty(n);
  const nm=U.ren===n?`<input class="ranin" data-ran="name" maxlength="24" value="${ranEsc(ranName(n))}">`:`<b>${ranEsc(ranName(n))}</b>${on?' <span class="ranv on">En uso</span>':''}`;
  const bt=U.ren===n?`<button class="go" data-ran="okname" data-n="${n}">Vale</button>`:
   `<button data-ran="ren" data-n="${n}">Renombrar</button>${on?'':`<button class="go" data-ran="use" data-n="${n}"${inG?' disabled':''}>${em?'Nueva partida':'Usar'}</button>`}${on||em?'':`<button class="${U.del===n?'warn':''}" data-ran="del" data-n="${n}">${U.del===n?'¿Seguro? Otra vez':'Borrar'}</button>`}`;
  return `<div class="ransl${on?' on':''}"><div class="ranst">${nm}<small>${ranEsc(ranInfo(n))}</small></div><div class="ranb">${bt}</div></div>`;};
 return `<div class="svx ranx"><h3 class="osec">Espacios de guardado</h3>
 <p class="svxp">Cada espacio guarda aparte su progreso, logros y partida a medias. Las opciones son las mismas en todos.${inG?' Para cambiar de espacio, sal antes al menú.':''}</p>
 ${[1,2,3].map(row).join('')}
 <label class="ranask"><input type="checkbox" data-ran="ask"${RAN.raw.get('rt-slotask')==='1'?' checked':''}> Preguntar siempre al iniciar el juego</label>
 ${U.msg?`<div class="svxm">${ranEsc(U.msg)}</div>`:''}</div>`;}
{const _h=svxHTML;svxHTML=function(){return ranHTML()+_h.apply(this,arguments);};}
LBOPTXT.sv='Elige en qué espacio de guardado juegas (cada uno con su progreso, logros y partida) y crea un código con todo tu progreso para llevarlo a otro ordenador.';
const ranSetName=v=>{const n=RAN.ui.ren;if(!n)return;const N=ranJ('rt-slotnames')||{};v=String(v||'').trim().slice(0,24);if(v&&v!=='Espacio '+n)N[n]=v;else delete N[n];RAN.raw.set('rt-slotnames',JSON.stringify(N));RAN.ui.ren=0;};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ran]');if(!b||b.dataset.ran==='name')return;const a=b.dataset.ran,n=+b.dataset.n,U=RAN.ui;
 if(a==='ask'){RAN.raw.set('rt-slotask',b.checked?'1':'0');try{sfx('ui');}catch(er){}return;}
 e.preventDefault();e.stopPropagation();try{sfx('ui');}catch(er){}U.msg='';
 if(a!=='del')U.del=0;
 if(a==='ren'){U.ren=n;renderOpts();setTimeout(()=>{const i=document.querySelector('.ranin');if(i){i.focus();i.select();}},0);return;}
 if(a==='okname'){const i=document.querySelector('.ranin');ranSetName(i&&i.value);}
 else if(a==='use'){if(typeof lbInGame==='function'&&lbInGame()){U.msg='Sal al menú para cambiar de espacio.';}else{ranUse(n);return;}}
 else if(a==='del'){if(U.del!==n){U.del=n;}else{ranDelete(n);U.del=0;U.msg='Borrado: '+ranName(n)+' está vacío.';}}
 renderOpts();},true);
document.addEventListener('keydown',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('ranin'))return;e.stopPropagation();
 if(e.key==='Enter'){e.preventDefault();ranSetName(t.value);renderOpts();}else if(e.key==='Escape'){e.preventDefault();RAN.ui.ren=0;renderOpts();}},true);
