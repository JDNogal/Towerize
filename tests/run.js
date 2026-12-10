#!/usr/bin/env node
// Batería de pruebas de Towerize.
//   node tests/run.js                 → prueba el index.html de la raíz (haz antes «node build.js»)
//   node tests/run.js ruta/al.html    → prueba otro archivo (p. ej. un towerize-vNNN.html)
//   node tests/run.js faro libro      → solo las pruebas cuyo nombre contenga «faro» o «libro»
//   node tests/run.js ui              → solo las de menús, libro y aspecto (rápidas, para cambios visuales); «juego» → el resto
// Necesita: npm install (jsdom y playwright) y, la primera vez, «npx playwright install chromium».
// Las capturas que hacen las pruebas quedan en tests/out/ (no se suben al repo).
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path');
const args=process.argv.slice(2),fileArg=args.find(a=>a.endsWith('.html'));
const FILE=path.resolve(fileArg||path.join(__dirname,'..','index.html'));
// grupos: «ui» = solo pruebas de menús, libro y aspecto (para cambios visuales); «juego» = el resto
const UI=['sintaxis.js','navegacion_teclado.js','compendio_libro.js','libro_filtros.js','libro_menus.js','bocadillo.js','libro_bordes.js','encuadernaciones.js','libro_flechas_puntitos.js','preparacion_partida.js','libro_nucleo.js','final_partida.js','registro_partidas.js','compendio_enlace.js','logro_enlace.js','novedades.js','novedades_fichas.js','filtros_era.js','vista_enemigos.js','piezas_compendio.js','habilidades_compendio.js','tablet.js'];
const grp=args.includes('ui')?'ui':args.includes('juego')?'juego':null;
const only=args.filter(a=>a!==fileArg&&a!=='ui'&&a!=='juego'&&!/^-j\d+$/.test(a));
if(!fs.existsSync(FILE)){console.error('No existe '+FILE+'. Ejecuta antes «node build.js».');process.exit(1);}
// [archivo, qué comprueba, variantes (pc / m = móvil), intentos]
const T=[
 ['sintaxis.js','El JavaScript montado se puede ejecutar'],
 ['vistos_al_cargar.js','Arranca sin nada descubierto (jsdom)'],
 ['contenido_jsdom.js','Reliquias, enemigos, eventos y logros se crean bien (jsdom)'],
 ['fallos_estudio.js','Interferencia y empujones a jefes (jsdom)'],
 ['portal_union.js','Portal en medio solo al unir dos extremos con una pieza (jsdom)'],
 ['logros_y_tutorial.js','Logros, tutorial y pistas (jsdom)'],
 ['pausa_y_estadisticas.js','Pausa, estadísticas y bocadillo de error, en PC y móvil',null,2],
 ['anillo_construccion.js','Anillo de construcción y compra marcada 🔖'],
 ['heroe_en_mapa.js','Héroe en el mapa: tocarlo, moverlo, bocadillo, avisos',['pc','m']],
 ['heroe_seleccion_v359.js','v359: héroe seleccionado y clic en una torre, aviso en rojo, ficha fijada que sigue a la torre y no se cierra al arrastrar, ficha del héroe nueva'],
 ['logros_ocultos.js','Logros ocultos sin spoilers'],
 ['navegacion_teclado.js','Menús con teclado (WASD/flechas, Intro, Q/E)'],
 ['compendio_libro.js','Compendio en formato libro',['pc','m']],
 ['libro_filtros.js','Filtros del libro, clic fuera, marcapáginas'],
 ['faro.js','Faro: zonas de luz, bonus y enfriamiento',null,3],
 ['libro_menus.js','Libro: portada, áreas, Esc, Q/E, clic fuera',['pc','m']],
 ['bocadillo.js','Bocadillo de pergamino en lugar del title del navegador'],
 ['libro_bordes.js','El libro y sus cintas caben en ventanas de varios tamaños'],
 ['encuadernaciones.js','Las 8 encuadernaciones cargan sus colores; la inicial es Pergamino'],
 ['libro_flechas_puntitos.js','Flechas de pasar página y puntito de novedad en las cintas'],
 ['preparacion_partida.js','Nueva partida en el libro: aprender, era, duración y héroe',['pc','m']],
 ['libro_nucleo.js','El libro sale del núcleo y vuelve a él; menú sobre el tablero',['pc','m']],
 ['final_partida.js','Victoria/Derrota como libro: ver mapa, logros, jugar de nuevo',['pc','m']],
 ['guardar_partida.js','Guardar y continuar: construcción, en oleada (vuelve al inicio), borrar al perder, formato antiguo'],
 ['niveles_vistos.js','Niveles de torre sin spoilers: solo los alcanzados, con aviso'],
 ['pista_bloquea.js','Con una pista abierta no se puede hacer nada más (ni empezar la oleada)'],
 ['tutorial_evento.js','El tutorial trae 2 eventos (santuario y mercader) y 2 cofres'],
 ['tutorial_completo.js','El tutorial completo se juega de principio a fin sin atascarse (10 rondas)'],
 ['eter_habla.js','ÉTER habla en partida: fallos, nombre, enfriamiento, opción',['pc','m']],
 ['guardar_ventanas_tutorial.js','Guardar con cofre, evento u oferta abiertos; fin de ronda; tutorial'],
 ['radagast_primera.js','Radagast se desbloquea al ganar la primera partida (aunque se salte el tutorial)'],
 ['registro_partidas.js','Registro de partidas: se apunta al empezar, se cierra al acabar y se ve en el libro'],
 ['primera_partida.js','Primera partida: directa a 15 rondas, intro con Reinhart y Sylvana y luego elegir héroe; Radagast se presenta al ganar'],
 ['era2.js','Era 2 (Distópica · Ruinas de Neón): se abre con 3 victorias, se elige en el libro y dibuja su mapa'],
 ['era2_torres.js','Torres de serie de la era 2, torres de bufo, Vega y la Radio de la Resistencia'],
 ['desbloqueables.js','Lanzallamas, Chorro de ácido y Torre sónica con sus especializaciones, habilidades y logros'],
 ['compendio_enlace.js','Compendio enlazado: botón 📖, pestaña Mecánicas, flechas de evolución y aviso de enemigo nuevo'],
 ['casillas_nuevas.js','Casillas especiales nuevas: Precisión, Perforación, Eco, Persistencia, Taller y Cuartel'],
 ['enemigos.js','Enemigos por facciones: tipos nuevos, iconos, escuadras con líder y cadena de mando'],
 ['velocidad_v363.js','Velocidad (v363): a mano como mucho ×2; ×3 solo con el avance rápido automático',null,1],
 ['guia_opciones_v363.js','Guía «Juega a tu manera» (v363) y «Ver más» del medidor de daño',null,1],
 ['vida_fija_v363.js','Vida fija (v363): Lobos, Mamá dragona y Bob como el resto; Lobatos según la ronda',null,1],
 ['habilidades_enemigos.js','Habilidades de los enemigos: embeleso, interferencia, golpes de campeón, disparos en arco y voladores que atacan',null,2],
 ['elites.js','Mini-élites y élites de cada era con sus habilidades'],
 ['jefes.js','Jefes de historia: los tres de cada era y su orden'],
 ['vales_boton.js','Vales y tickets: el botón de mejorar los ofrece cuando no llega el oro'],
 ['heroes_e2.js','Héroes de la era 2: Korr, Ferro y Kai con sus habilidades, reliquias y charcos en franja'],
 ['reliquias_e2.js','Reliquias de la era 2: cuatro de cofre y cinco de evento'],
 ['reliquias_e2b.js','Reliquias de la era 2: segunda tanda de doce'],
 ['alienigenas.js','Criaturas alienígenas: enjambre, Colmena, Depredadores y desbloqueo con Korr'],
 ['recompensa_evento.js','Torre de evento al acabar la oleada antes de la ronda siguiente'],
 ['teclas_bloqueo.js','Teclas rápidas bloqueadas cuando el ratón no puede pulsar el control'],
 ['codigo_guardado.js','Código de guardado: copiar progreso y partida a otro navegador'],
 ['logro_enlace.js','Logros pedidos: enlace a Logros desde torres y héroes bloqueados, fijar y volver'],
 ['pergamino_v336.js','Pergamino nuevo en piezas, torres y eventos; cofres y eventos del mapa'],
  ['mimico_activo.js','Activo del Mímico: copiar el activo de otra reliquia'],
  ['moneda_oro.js','Moneda: +20% de todo el oro que recibes'],
  ['boton_fallo.js','Informar de un fallo: se puede pulsar en todas las pantallas (PC y móvil)'],
  ['flechas_libro.js','Las flechas del libro no se montan encima de los botones de abajo (PC y móvil)'],
  ['novedades_fichas.js','Novedades del compendio por ficha y marcar todos como vistos'],
 ['construir_anillo.js','Construir con el anillo y el ratón (dos clics en la torre)'],
 ['area_casillas.js','La casilla Expansión agranda el cono de la Salamandra y los radios de las habilidades'],
 ['fabricador.js','Fabricador de sectores: el evento, los 5 pasos, cobrar, colocar y guardar para la próxima elección'],
 ['eventos_cambio.js','Eventos que no se pueden jugar bien (casilla especial, héroe al máximo, oro y vida a la vez) se cambian por otro al abrirse'],
 ['revision_v351.js','Revisión de eventos, reliquias y héroes: duplicados, avisos, Yunque, Moneda, Reinhart, huellas, Implante y versión'],
 ['ficha_unidad_v361.js','v361: tarjeta de unidad con «Volver» en las torres con unidades (Baluarte, Gremio, cerditos; PC y móvil)'],
 ['sos_coordenadas_v362.js','v362: Señal de socorro › Pedirles coordenadas (cofre y evento lejos y separados; sin sitio, se cambia el evento)'],
 ['ficha_reintentar_v362.js','v362: la ficha de una torre no tapa «Reintentar» ni el resto de la interfaz'],
 ['barras_palabra_v361.js','v361: el nombre de cada barra de mecánica abre el bocadillo de su propia palabra clave'],
 ['anillo_bordes_v361.js','v361: el anillo de la torre no queda debajo de la interfaz con la torre en cualquier borde (PC y móvil)'],
 ['tarjeta_gracia.js','Fichas del anillo y del menú de torre: aguantan al salir y dejan mirar sus palabras clave'],
 ['historia_kai.js','Historia de Kai: aparece con Vega en la ronda de jefe y se une si la oleada sale perfecta'],
 ['cruces_reparto.js','Cruces: los enemigos se reparten entre ramas igual de largas; cada escuadra va entera por una'],
 ['pendientes_evento.js','Pendientes de eventos: oro de la cámara, élites de encargo y extras de la oleada con su cuenta atrás'],
 ['linea_rondas.js','Línea de rondas: 5 puntos que rotan, jefe, élites y mini-élites, y la línea se rellena con la oleada'],
 ['filtros_era.js','Compendio: familias sin partir por era y filtro por era en todas las pestañas'],
 ['red_electrica.js','Red eléctrica: se conecta con las torres dentro de su alcance'],
 ['vista_enemigos.js','Vistas previas: enemigos en tarjeta con scroll y filtros; el núcleo no cae'],
 ['piezas_compendio.js','Compendio de piezas: variantes vistas y decorado de cada era'],
 ['habilidades_compendio.js','Compendio: el bocadillo de las habilidades de Nv 4'],
 ['equilibrio_v305.js','Retoques de equilibrio tras el estudio de torres'],
 ['evento_logro.js','Salamandra desde el principio; «Todo arde» desbloquea el Nido abandonado'],
 ['eventos_e2.js','Eventos de la era 2, evento por fases y torre Prototipo Omega'],
 ['eventos_imagenes.js','Eventos en pergamino: dibujo de cada evento y de cada opción'],
 ['sonidos_e2.js','Sonidos nuevos de la era 2 y música por era'],
 ['sonidos_andres.js','Sonidos de Andres: conjunto Andres/Claude, eras, bolsa barajada'],
 ['volumen_interfaz_v364.js','Volumen: barra Interfaz aparte de Efectos'],
 ['ficha_torre.js','Ficha de torre nueva: mecánica con barra, 4 números, DPS real en directo y pliegues'],
 ['pergamino_v353.js','Pergamino nuevo en la oferta de torres y en todos los eventos de la era 1, sin rodillos viejos ni scroll'],
 ['hud_v354.js','Interfaz de PC v354: fila ☰ F3 X, Reintentar abajo, medidor de daño, cajones y barra de Almas'],
 ['barras_v353.js','Barras de mecánica: Heraldo (20, bajas de otras torres), Cadencia del Búnker y barras dibujadas en la ficha'],
 ['barras_v360.js','v360: tanda 2 de barras (Racha, Concentración y Sin pestañear, Presión con tope de 6 por roca, Reserva de escarcha y Botín), sus palabras clave y partidas guardadas antiguas'],
 ['ventanas_clic_v360.js','v360: durante las animaciones de cofre, oferta y evento el primer clic acelera y los demás no eligen nada; «Saltar» pide un segundo clic; los eventos nunca abiertos salen primero'],
 ['fichas_zoom.js','Fichas del mapa: pegadas a su torre, crecen con el zoom, compendio con L, sin «casillas»'],
 ['especializaciones_nuevas.js','Especializaciones nuevas: Senda rúnica, Dron petrolero, Cañón de riel y Drones bombarderos',null,2],
 ['compendio_eventos.js','Compendio de eventos: imagen de cada evento, opciones y página de cada opción'],
 ['puntuacion.js','Puntuación: durante la partida, en la pausa, en Estadísticas, al final y en Partidas'],
 ['regen_resmag.js','Regeneración de enemigos fuertes y resistencia mágica rota'],
 ['paneles_mazo.js','Paneles del mazo y del cofre con la elección de pieza pendiente'],
 ['amenazas.js','Amenazas: desbloqueo, botón, pantalla, resumen, Supercampeones, Venganza, puntuación y Borrar progreso'],
 ['logros_cerca.js','Aviso de «¡Cerca de un logro!» al 80 %, con botón para fijarlo'],
 ['novedades.js','Menú principal (Continuar / Nueva partida) y Novedades'],
 ['amenazas2.js','Amenazas, tanda 2: Asedio sin tregua, Inflación y Niebla de guerra'],
 ['amenazas3.js','Amenazas, tanda 3: Sabotaje y Abanderados'],
 ['amenazas4.js','Amenazas: Piezas corruptas (casilla maldita)'],
 ['apoyos.js','Apoyos: desbloqueo, doble página, puntuación y efectos'],
 ['enemigos_pz.js','Enemigos que entran poco a poco en cada era'],
 ['escuadrones_versiones_v366.js','v366: versiones Nv 1/2/3 diseñadas, formaciones del Taller en 5 carriles, reparto por ronda, jefe con escolta, valor por unidad y Coloso fuera'],
 ['ranuras_v368.js','v368: espacios de guardado (la primera vez se elige, cada uno aparte, Opciones › Guardado: usar, renombrar, borrar, preguntar siempre)'],
 ['momentos_v369.js','v369: momentos (aviso y presentación del jefe, carteles y barras de élites, opción, núcleo en peligro, jefe derrotado, el nuevo enemigo espera)'],
 ['oleadas_fijas.js','wip: oleadas fijas en las partidas 1-3 (élites con escolta, jefe de la partida en la 15, otra salida, sin portales vacíos), vida y oro por ronda'],
 ['mecanicas_taller_t1_v366.js','v366: enemigos nuevos del Taller, tanda 1 (Limo, Cornetero orco, Jabalí de guerra, Jinete de buitre goblin)'],
 ['mecanicas_taller_t2_v366.js','v366: enemigos nuevos del Taller, tanda 2 (Bruja goblin, Globo trasgo, Ogro retador, Murciélago de fuego, Portatótem y Portalero)'],
 ['mecanicas_taller_t3_v366.js','v366: enemigos nuevos del Taller, tanda 3 (Guiverno, Ogro glotón, Sacrificador, Gólem de magma, Transportador aéreo, Guardián y Portaestandarte alado)'],
 ['mecanicas_taller_t4_v366.js','v366: enemigos nuevos del Taller, tanda 4 (Microbot, Sobrecargador, Avispa de colmena, Caza interceptor y Escupidor alado)'],
 ['mecanicas_taller_t5_v366.js','v366: enemigos nuevos del Taller, tanda 5 (Gusano, Amalgama, Garrapata, Dron arpón, Inhibidor, Nexo, Fragata y Saltador)'],
 ['mecanicas_taller_t6_v366.js','v366: enemigos nuevos del Taller, tanda 6 (Proyector, Arrojador, Lanzadera, Reciclador, Feromonas y Saboteador)'],
 ['mecanicas_taller_t7_v366.js','v366: enemigos de evento de la Fantástica (Sicarios, Espíritu maldito, Mímico enfurecido y bestias del encargo) y sus eventos'],
 ['mecanicas_taller_t8_v366.js','v366: enemigos de evento de la Distópica (Contención, Núcleo andante, Cazaseñales, Centinela Omega, Prototipos, Espécimen y Durmientes) y sus eventos'],
 ['cinco_carriles_v365.js','v365: 5 carriles (casillas de 5×5, portal en el borde, carriles -2…2, tamaños por ficha, encuadre, guardados de 3 carriles fuera)'],
 ['eter_cristal.js','ÉTER en la era fantástica: cristal atado a la cinta del libro'],
 ['suerte.js','Mala suerte con red: misma media y sin rachas largas'],
 ['solares.js','Solares revisados: tres disposiciones por pieza'],
 ['casillas_era.js','Casillas especiales por era y Rebote'],
 ['supercampeones_rasgos.js','Supercampeones: rasgos que se descubren'],
 ['vigia.js','Apoyo Vigía: las 2 rondas siguientes en la línea de rondas'],
 ['amenazas_rangos.js','Rangos nuevos de amenazas'],
 ['vallas.js','Vallas: las piezas solo se unen por sus salidas'],
 ['piezas_era.js','Piezas por era: 2/1/1 en la era 2'],
 ['cofre_anim.js','Animación del cofre y del paquete al elegir reliquia'],
 ['iphone_giro.js','iPhone: al girar, el lienzo se vuelve a medir (no se ve estirado)'],
 ['ojo_piezas.js','Móvil: mazo, reliquias y ojo de arriba funcionan al tocarlos (elegir pieza y reliquias)'],
 ['ayudas_v330.js','Ayudas: alcances, oro sin gastar, avisos de la línea, ¿por qué he perdido?, Sabías que, fallos y carrera'],
 ['libro_bocadillos.js','Libro: sin bocadillos al abrirse hasta mover el ratón; el de una habilidad sale debajo y no tapa las demás'],
 ['tutorial_elegir.js','Elegir tutorial (desde Ayuda): tocar solo elige, Empezar/Ver el repaso/Saltar funcionan y la historia sale siempre'],
 ['cursor_eter.js','Cursor del cristal de ÉTER: normal, pulsable y clic; la barra «Tamaño del cursor» lo cambia y se guarda; en móvil no sale'],
 ['girar_boton_central.js','Clic con el botón central del ratón gira la pieza; arrastrarlo mueve la cámara'],
 ['tutorial_historia_v371.js','Primera partida: Nueva partida va a la historia; al acabarla entera, el libro con los 3 tutoriales; cada uno lleva a elegir héroe'],
 ['libro_cerrar_menu.js','Menú principal: cerrar cualquier página del libro (✕ o Esc), Novedades incluida, vuelve a la portada'],
 ['ojo_tecla.js','La tecla del ojo deja ver el mapa al elegir pieza y en las ventanas (también cambiada)'],
 ['clasificacion.js','Clasificación: botón al final, aviso, nombre del piloto, subida y tabla'],
 ['logros_niveles.js','Logros por niveles (bronce, plata, oro, platino), bajas con cada torre y Estadísticas › Marcas'],
 ['torres_evento_hab.js','Habilidades de las torres de evento: Faro, cerditos, Gremio, Mímico y Dragón anciano',null,2],
];
// una prueba pasa si termina sin error y su última línea dice que no hubo errores de página
const okLast=l=>/^(\[\]|ok|ERRS \[\]|\{.*\}|.* ok)$/.test(l)||/ OK$|sin cintas\)$/.test(l);
let pass=0,fail=0;const t0=Date.now();
console.log('Probando '+path.relative(process.cwd(),FILE)+'\n');
// se lanzan varias a la vez (por defecto 2; «-j3» para cambiarlo)
const J=+((args.find(a=>/^-j\d+$/.test(a))||'-j2').slice(2));
const jobs=[];for(const [f,desc,vars,tries] of T){
 if(only.length&&!only.some(o=>f.includes(o)&&!/^-j\d+$/.test(o)))continue;if(grp==='ui'&&!UI.includes(f))continue;if(grp==='juego'&&UI.includes(f)&&f!=='sintaxis.js')continue;
 for(const v of vars||['pc'])jobs.push({f,desc,vars,tries,v});}
const {spawn}=require('child_process');
function runOne(jb){return new Promise(res=>{const p=spawn(process.execPath,[path.join(__dirname,jb.f),FILE,...(jb.v==='m'?['m']:[])]);let o='',e='';const to=setTimeout(()=>p.kill(),180000);
 p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>e+=d);p.on('close',code=>{clearTimeout(to);res({code,stdout:o,stderr:e});});});}
async function tryJob(jb){let ok=false,out=[];for(let i=0;i<(jb.tries||1)&&!ok;i++){const r=await runOne(jb);out=((r.stdout||'')+(r.stderr||'')).split('\n').filter(l=>l.trim()&&!/agent-proxy|fonts\.g|Allowed|details/.test(l));
  const last=(out[out.length-1]||'').trim();ok=r.code===0&&okLast(last)&&!out.some(l=>/^FALLOS\b/.test(l.trim()))&&!/Error|Uncaught/.test(r.stderr||'');}return {ok,out};}
const jobName=jb=>jb.f+(jb.vars?' ('+jb.v+')':'')+' — '+jb.desc;
// v369 (Nogal, 3-dic): con varias a la vez, las que fallan se repiten al final, solas y de una en una (hasta dos veces). Si así pasan, no es un fallo del juego
// sino que van justas de tiempo con el ordenador cargado: salen como «inestable» (aviso) y no cuentan como mal. Si vuelven a fallar, sí.
const redo=[],flaky=[];
async function job(jb){const {ok,out}=await tryJob(jb);if(ok){pass++;console.log('✓ '+jobName(jb));}else if(J>1)redo.push(jb);else{fail++;console.log('✗ '+jobName(jb));console.log(out.slice(-12).map(l=>'    '+l).join('\n'));}}
(async()=>{let k=0;await Promise.all(Array.from({length:Math.max(1,J)},async()=>{while(k<jobs.length)await job(jobs[k++]);}));
 if(redo.length){console.log(`\nRepitiendo solas las que han fallado con ${J} a la vez (${redo.length})…`);
  for(const jb of redo){let r=await tryJob(jb);if(!r.ok){await new Promise(z=>setTimeout(z,3000));r=await tryJob(jb);}const {ok,out}=r;if(ok){pass++;flaky.push(jobName(jb));console.log('⚠ '+jobName(jb)+'  (inestable: falló con varias a la vez y pasa sola)');}
   else{fail++;console.log('✗ '+jobName(jb));console.log(out.slice(-12).map(l=>'    '+l).join('\n'));}}}
 console.log(`\n${pass} bien · ${fail} mal${flaky.length?' · '+flaky.length+' inestables (pasan solas)':''} · ${((Date.now()-t0)/1000).toFixed(0)} s`);process.exit(fail?1:0);})();
