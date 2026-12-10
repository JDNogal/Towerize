// 10-dic (Nogal): al abrirse el libro con el ratón quieto encima de algo, no deben salir bocadillos (parecía un error).
// Mientras el libro se abre, y hasta que el ratón se mueve de verdad después, se ignoran los «pasar por encima».
// Va en la fase de captura de window y antes que tooltip.js y ui.js, así frena a todos sus bocadillos.
const HVG={until:0,wait:false};
function hvgBlock(ms){HVG.until=performance.now()+(ms||560);HVG.wait=true;}
const hvgOn=()=>HVG.wait;
for(const ty of['pointerover','mouseover','mouseenter'])addEventListener(ty,ev=>{if(HVG.wait)ev.stopImmediatePropagation();},true);
addEventListener('pointermove',ev=>{if(!HVG.wait||performance.now()<HVG.until)return;if(Math.abs(ev.movementX)+Math.abs(ev.movementY)<1)return;
 HVG.wait=false;const t=document.elementFromPoint(ev.clientX,ev.clientY);if(t){t.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:ev.pointerType,clientX:ev.clientX,clientY:ev.clientY}));t.dispatchEvent(new MouseEvent('mouseover',{bubbles:true,clientX:ev.clientX,clientY:ev.clientY}));}},true);
