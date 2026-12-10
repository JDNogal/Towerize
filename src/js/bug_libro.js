// v371 (Nogal, 10-dic) · En móvil, con el libro abierto, el botón «Informar de un fallo» va dentro del libro (arriba a la derecha de la página),
// en vez de flotar en la esquina de la pantalla. Junto al ✕ (y al botón de historial) si los hay. En PC no cambia.
{const _r=lbRender;lbRender=function(){const r=_r.apply(this,arguments);try{const el=$('comp'),f=$('bugfab'),bk=el.querySelector('.bk');
 if(LB.open&&!LB.cover&&bk&&el.classList.contains('narrow')&&f&&f.classList.contains('on')&&!bk.querySelector('.lbbug')){
  const n=bk.querySelectorAll(':scope>.bkx').length,b=document.createElement('button');b.className='lbbug';b.dataset.a='bugrep';b.setAttribute('aria-label','Informar de un fallo');
  b.innerHTML=typeof BUGSVG!=='undefined'?BUGSVG:'🐞';b.style.right=(14+n*42)+'px';bk.appendChild(b);}}catch(e){}return r;};}
