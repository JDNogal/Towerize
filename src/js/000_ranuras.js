// ==================== v368 · Espacios de guardado (Nogal, 3-dic-2026) ====================
// Tres espacios, cada uno con su progreso, logros, compendio, eras, historial y partida a medias. Va lo primero de todo: antes de que
// nada lea lo guardado, decide qué espacio se usa y hace que cada «rt-…» del navegador apunte al suyo.
// · Espacio 1 = lo que ya había (las claves de siempre, sin tocar): nadie pierde nada al actualizar.
// · Espacios 2 y 3 = las mismas claves con prefijo (rt-s2-…, rt-s3-…) y sus bases de datos aparte (towerize-s2, towerize-hist-s2…).
// · Compartido entre espacios: el propio espacio elegido y las opciones del jugador (pantalla, sonido, teclas).
// · Cambiar de espacio = guardar cuál y recargar la página (ranuras.js, en Opciones › Guardado y la primera vez que se juega).
const RAN={max:3,n:1,shared:['rt-slot','rt-slotnames','rt-slotask','rt-opts','rt-keys','rt-keys2','rt-sv','rt-iosfs']};
{const P=Storage.prototype,g=P.getItem,s=P.setItem,r=P.removeItem;let LS=null;try{LS=localStorage;}catch(e){}
 RAN.raw={get:k=>{try{return LS?g.call(LS,k):null;}catch(e){return null;}},set:(k,v)=>{try{if(LS)s.call(LS,k,v);}catch(e){}},del:k=>{try{if(LS)r.call(LS,k);}catch(e){}}};
 {const v=+RAN.raw.get('rt-slot');if(v>=1&&v<=RAN.max)RAN.n=v;}
 // la clave de verdad de «rt-x» en el espacio n
 RAN.key=(k,n)=>{n=n||RAN.n;return n>1&&typeof k==='string'&&k.startsWith('rt-')&&!RAN.shared.includes(k)?'rt-s'+n+'-'+k.slice(3):k;};
 // las claves (con su nombre de siempre) que tiene guardadas el espacio n
 RAN.keys=n=>{n=n||RAN.n;const out=[];if(!LS)return out;try{for(let i=0;i<LS.length;i++){const k=LS.key(i);if(!k||!k.startsWith('rt-')||k==='rt-slot')continue;
  const m=/^rt-s(\d)-(.*)$/.exec(k);if(m){if(+m[1]===n)out.push('rt-'+m[2]);}else if(n===1||RAN.shared.includes(k))out.push(k);}}catch(e){}return out;};
 const db=typeof indexedDB!=='undefined'&&indexedDB?indexedDB:null;
 RAN.dbName=(nm,n)=>{n=n||RAN.n;return n>1&&/^towerize/.test(nm)?nm+'-s'+n:nm;};
 RAN.dbDel=db?(nm=>{try{indexedDB.deleteDatabase.call(db,nm);}catch(e){}}):(()=>{});
 if(RAN.n>1&&LS){
  P.getItem=function(k){return g.call(this,this===LS?RAN.key(k):k);};
  P.setItem=function(k,v){return s.call(this,this===LS?RAN.key(k):k,v);};
  P.removeItem=function(k){return r.call(this,this===LS?RAN.key(k):k);};
  if(db){const o=db.open,d=db.deleteDatabase;RAN.dbDel=nm=>{try{d.call(db,nm);}catch(e){}};
   db.open=function(nm,...a){return o.call(db,RAN.dbName(nm),...a);};db.deleteDatabase=function(nm){return d.call(db,RAN.dbName(nm));};}}
}
