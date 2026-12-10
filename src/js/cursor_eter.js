// ==================== v371 · Cursor propio: el cristal de ÉTER ====================
// Nogal (10-dic-2026), maqueta «cursor_eter», versión A: el cristal de ÉTER (el de eter_cristal.js) girado como la flecha de un ratón.
// Tres estados: normal, sobre algo pulsable (se aviva) y al hacer clic (brilla con destellos y deja un destello en el sitio).
// Tamaño en Opciones › Gráficos («Tamaño del cursor», de ×1 a ×3 poco a poco). Solo con ratón: en táctil no hay cursor.
// Cómo: reescribe las reglas CSS con cursor:pointer (→ pulsable) y cursor:default/help (→ normal); el resto lo hereda del <html>.
const ECUR={rules:null,el:null,t:0};
function ecurSVG(st){
 const c=st===2?['#5fe7ff','#ffffff']:st===1?['#2cc4dc','#dcfdff']:['#1aa8c4','#bff8ff'];
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 40 40"><defs><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#000" flood-opacity=".55"/></filter>'
  +'<linearGradient id="k" x1="0" x2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset=".5" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[0]+'"/></linearGradient>'
  +'<radialGradient id="g"><stop offset="0" stop-color="rgb(63,232,255)" stop-opacity=".9"/><stop offset="1" stop-color="rgb(63,232,255)" stop-opacity="0"/></radialGradient></defs>'
  +'<g transform="translate(2 2) rotate(-32) scale(.47) translate(-30 -75)">'
  +(st===2?'<ellipse cx="30" cy="104" rx="34" ry="42" fill="url(#g)" opacity=".95"/>':'')
  +'<g filter="url(#s)"><path d="M30 75 L46.2 109.8 L30 133 L13.8 109.8 Z" fill="url(#k)" stroke="#0a4a5a" stroke-width="3.2" stroke-linejoin="round"/></g>'
  +'<path d="M30 80 V128" stroke="#fff" stroke-width="'+(st===2?3:2.2)+'" stroke-linecap="round" opacity=".9"/><path d="M30 75 L24.8 109.8 L30 133" fill="#fff" opacity=".18"/>'
  +(st===2?'<path d="M30 60 V66 M30 141 V147 M6 104 H12 M48 104 H54 M13 85 l4 4 M47 85 l-4 4" stroke="#dffcff" stroke-width="3" stroke-linecap="round"/>':'')
  +'</g></svg>';}
// k: escala (1 = 40 px de imagen, punta en el píxel 6,6). Los navegadores no admiten cursores de más de 128 px: ×3 = 120.
function ecurURL(st,k){const px=Math.round(40*k),svg=ecurSVG(st).replace('<svg ','<svg width="'+px+'" height="'+px+'" ');
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") '+Math.round(6*k)+' '+Math.round(6*k);}
function ecurScale(){return Math.max(1,Math.min(3,+((typeof OPT!=='undefined'&&OPT.csz)||1)));}
function ecurRules(){const out=[];const walk=list=>{for(const r of list){if(r.cssRules&&!r.selectorText)walk(r.cssRules);else if(r.style){const v=r.style.getPropertyValue('cursor');if(v==='pointer')out.push([r,1]);else if(v==='default'||v==='help')out.push([r,0]);}}};
 for(const sh of document.styleSheets){try{walk(sh.cssRules);}catch(e){}}return out;}
function ecurApply(){if(typeof TOUCH!=='undefined'&&TOUCH)return;const k=ecurScale();
 const N=ecurURL(0,k)+', default',H=ecurURL(1,k)+', pointer',C=ecurURL(2,k)+', default';
 if(!ECUR.el){ECUR.el=document.createElement('style');ECUR.el.id='ecurcss';document.head.appendChild(ECUR.el);}
 ECUR.el.textContent='html,body{cursor:'+N+'}html.ecclk,html.ecclk *{cursor:'+C+'!important}'
  +'.ecfl{position:fixed;pointer-events:none;z-index:2147483000;border-radius:50%;background:radial-gradient(circle,rgba(190,250,255,.95) 0,rgba(63,232,255,.55) 35%,rgba(63,232,255,0) 70%);animation:ecfl .38s ease-out forwards}'
  +'@keyframes ecfl{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.25);opacity:0}}';
 if(!ECUR.rules)ECUR.rules=ecurRules();
 for(const [r,h] of ECUR.rules)r.style.setProperty('cursor',h?H:N);}
// clic: el cristal brilla un momento y deja un destello donde se pulsa
addEventListener('mousedown',e=>{if(e.button!==0||(typeof TOUCH!=='undefined'&&TOUCH))return;const k=ecurScale(),s=Math.round(46*k),de=document.documentElement;
 de.classList.add('ecclk');clearTimeout(ECUR.t);ECUR.t=setTimeout(()=>de.classList.remove('ecclk'),200);
 const f=document.createElement('div');f.className='ecfl';f.style.cssText='left:'+(e.clientX-s/2)+'px;top:'+(e.clientY-s/2)+'px;width:'+s+'px;height:'+s+'px';document.body.appendChild(f);setTimeout(()=>f.remove(),420);},true);
// la barra de Opciones cambia el tamaño al momento
addEventListener('input',e=>{const o=e.target&&e.target.dataset&&e.target.dataset.o!==undefined?OPTS[+e.target.dataset.o]:null;if(o&&o.key==='csz')setTimeout(ecurApply,0);},true);
ecurApply();
