// Red de habilidades de Nv 4 para el bot (9-dic, a ojo de Claude; Nogal la revisa en maquetas/habilidades_bot.html).
// Por habilidad: v = cuánto pesa en general (0-100), rol = qué cubre (uno: enemigo fuerte; masa: grupos; control; aguante: soldados;
// apoyo: ayuda a otras torres; dano: más daño de la torre), quiere = etiquetas de tu build que la mejoran (peso 0-1),
// pide = otra habilidad de la misma torre sin la que vale poco, nota = por qué.
(function(){
const H={
// Arqueros
rain:[70,'masa',{},'Golpe en área cada 30 s; la que más sube a los arqueros contra grupos.'],
poison:[55,'dano',{veneno:.6,estados:.4},'Veneno a ratos; mejor si ya hay veneno o reliquias de veneno.'],
burst:[60,'dano',{},'Más disparos: +17 % de daño plano.'],
charged:[85,'uno',{},'Mata de un golpe al más fuerte cada 30 s y quita el 20 % a élites: la clave contra tanques.'],
racha:[65,'uno',{},'Hasta +30 % de daño sobre el mismo objetivo.'],
mark:[50,'apoyo',{rapida:.5,muchas:.5,unidades:.3},'+10 % de crítico para todas tus torres; mejor con muchas torres.'],
// Catapulta
arsenal:[70,'masa',{quemadura:.5},'Ralentiza y enjambre; la brea arde con fuego.'],
debris:[45,'control',{},'Aturde poco y a un solo enemigo.'],
breach:[55,'apoyo',{fisica:.6},'Rompe armadura a todos los alcanzados: buena con daño físico.'],
roll:[55,'masa',{},'Roca más larga: más enemigos por tiro.'],
crush:[70,'control',{},'Aturde a todo lo que arrolla.'],
presion:[75,'masa',{},'Avalancha: mucho daño y empuja hacia atrás.'],
// Cañoneros
perfor:[80,'masa',{},'El riel ya no pierde daño: atraviesa filas enteras.'],
recarga:[60,'dano',{},'Más cadencia si mata varios.'],
estela:[50,'apoyo',{electrizado:.6},'Electrizado en línea; con torres eléctricas.'],
escuad:[80,'masa',{},'Un dron más: +50 % de daño.'],
picado:[70,'masa',{antiaerea:.2},'Bombazo contra el grupo más grande; también voladores.'],
metafil:[45,'dano',{sangrado:.6},'Sangrado; con otras de sangrado.'],
// Cryomago
frzh:[65,'control',{},'Congela a menudo: control fiable.'],
icicle:[70,'masa',{},'Mucho daño en área y ralentiza.'],
shatter:[50,'masa',{},'Estalla al descongelar: necesita Congelación.','frzh'],
deep:[40,'control',{},'Solo +5 % de ralentización.'],
resv:[75,'control',{},'Congela a todo el aura 2 s: el mejor control de la Ventisca.'],
bite:[55,'dano',{},'Más daño a los que se quedan dentro.'],
// Augur
drench:[50,'apoyo',{electrizado:.7,ralentiza:.2},'+20 % de daño eléctrico: depende de tener rayos.'],
cumulo:[70,'masa',{},'Nube un 40 % más grande.'],
hail:[70,'masa',{},'Daño físico continuo a todo lo de debajo.'],
wrath:[80,'uno',{},'8 % de la vida actual: brutal contra tanques.'],
fork:[65,'masa',{},'Un segundo rayo a mitad de daño.'],
fulg:[55,'dano',{electrizado:.4},'Suelo que electriza.'],
// Orbe
hex:[55,'apoyo',{magica:.6},'Rompe resistencia mágica; con más daño mágico.'],
nova:[65,'masa',{},'Estallido en área cada 6 orbes.'],
poly:[70,'control',{},'Transforma en rana: los saca de la pelea 3 s.'],
raise:[70,'control',{},'Espectros que bloquean y golpean.'],
knight:[60,'control',{},'Caballero que bloquea todo; necesita Alzar a los caídos.','raise'],
harvest:[65,'dano',{},'Crece toda la partida: mejor cuanto antes.'],
// Láser
fence:[70,'control',{},'Aturde al cruzar la red.'],
shortc:[55,'masa',{},'Saltos entre torres de la red.'],
overload:[70,'masa',{},'Descarga en toda la red cada 15 s.'],
hv:[75,'uno',{},'Carga más rápido: más daño al objetivo.'],
ground:[55,'masa',{},'Algo de daño alrededor.'],
jump:[65,'dano',{},'No pierde la carga al cambiar de objetivo.'],
// Búnker
trigger:[75,'dano',{},'Hasta +50 % de cadencia.'],
magz:[60,'dano',{},'Más balas antes de recargar.'],
expan:[45,'dano',{sangrado:.6},'Sangrado a ratos.'],
concen:[80,'uno',{},'+230 % por disparo: el francotirador de verdad.'],
lmark:[55,'apoyo',{rapida:.6,unidades:.4,muchas:.3},'+2,5 por golpe de todas tus torres: con torres rápidas.'],
blink:[50,'dano',{},'Más rápido tras matar.'],
// Robots
drill:[65,'masa',{},'Carga que atraviesa el carril y empuja.'],
react:[70,'aguante',{},'Aguantan más y devuelven daño.'],
shoulder:[60,'uno',{},'Misil al más fuerte cada 6 s.'],
reens:[70,'aguante',{},'Vuelven antes: más explosiones.'],
decoy:[65,'control',{area:.4},'Amontona enemigos y explota: genial con torres de área.'],
scrap:[65,'masa',{},'Más explosiones.'],
// Nanitos
infect:[80,'apoyo',{},'+15 % de daño de todo a lo que toca.'],
virus:[55,'masa',{},'Extiende la infección.','infect'],
reprog:[50,'control',{},'Los infectados se pegan entre ellos.','infect'],
hunger:[80,'masa',{},'El enjambre crece hasta ×1,8.'],
acid:[60,'apoyo',{fisica:.3,magica:.3},'Rompe armadura y resistencia.'],
bottom:[55,'dano',{},'Conserva el crecimiento: necesita Hambre voraz.','hunger'],
// Altar
twin:[80,'apoyo',{},'El doble de runas.'],
major:[70,'apoyo',{},'Runas un 50 % más fuertes.'],
affin:[65,'apoyo',{},'Media de las runas a la favorita: la que más daño hizo la ronda anterior, en una zona de control.'],
cadena:[60,'apoyo',{},'Una runa activa las cercanas.'],
persist:[70,'apoyo',{},'Cada runa sirve dos veces.'],
sello:[65,'masa',{},'Sello fuerte que no caduca.'],
// Dron
fleet:[80,'apoyo',{},'Dos drones.'],
overclock:[85,'apoyo',{muchas:.3},'×2 de cadencia a la torre que ajusta.'],
weld:[50,'aguante',{unidades:.8},'Cura y escuda unidades: solo si tienes soldados.'],
mancha:[55,'control',{},'Charcos más grandes y lentos.'],
chispazo:[60,'masa',{quemadura:.3},'Prende los charcos.'],
municion:[70,'apoyo',{quemadura:.5},'Quemadura en las torres de al lado.'],
// Envenenadora
plague:[70,'masa',{},'El veneno salta al morir.'],
catal:[55,'dano',{estados:.7},'+15 % si ya sufren otro estado.'],
flask:[60,'masa',{},'Charco extra donde hay más enemigos.'],
ponz:[75,'uno',{},'+30 % de stacks.'],
toxin:[70,'uno',{},'Más daño contra élites y jefes.'],
epid:[60,'masa',{},'Explotan al morir.'],
// Monasterio
chi:[60,'dano',{},'+40 % de daño mágico por golpe espiritual.'],
fists:[70,'dano',{},'Golpean un 15 % más rápido.'],
counter:[55,'aguante',{},'Devuelven golpes.'],
gourd:[70,'aguante',{},'Se curan solos.'],
stagger:[50,'aguante',{},'Esquivan ebrios: necesita el trago.','gourd'],
fireb:[55,'masa',{quemadura:.3},'Cono de fuego al beber.','gourd'],
// Baluarte
heal:[80,'aguante',{},'Cura a todos cada 10 s: aguantan mucho más.'],
wall:[75,'aguante',{},'Menos daño y paran a dos a la vez.'],
sacred:[55,'aguante',{heroe:.5,unidades:.3},'Armadura y resistencia a soldados y héroe.'],
dodge:[70,'aguante',{},'Esquivan uno de cada cinco golpes.'],
cut:[60,'dano',{sangrado:.4},'Sangrado y lo hace estallar.'],
back:[60,'dano',{},'Primer golpe ×2.'],
// Tesla
cond:[75,'masa',{},'Un rebote más.'],
disch:[65,'control',{},'Aturde a ratos.'],
storm:[65,'uno',{},'Rayo fuerte al de más vida.'],
accum:[75,'dano',{electrizado:.3},'El doble de electrizado.'],
short:[70,'uno',{},'Golpe ×3 a los 10 stacks; mejor con Acumulador.'],
reson:[55,'dano',{},'El electrizado dura más.'],
// Salamandra
erupt:[75,'masa',{},'Anillo de fuego con el Calor lleno.'],
flare:[50,'dano',{},'Algo más de alcance.'],
embr:[55,'dano',{},'Conserva el Calor entre grupos.'],
melt:[55,'apoyo',{fisica:.5},'Rompe armadura a los muy quemados.'],
blue:[70,'uno',{},'Daño mágico extra a los muy quemados.'],
sbite:[65,'uno',{},'Mordisco fuerte cada 5 s.'],
// Lanzallamas
overp:[75,'masa',{},'Explosión más grande y fuerte.'],
chainr:[60,'masa',{veneno:.6},'Quemadura en la explosión; con veneno, explotan antes.'],
tarb:[55,'masa',{},'Bidón que explota.'],
morew:[80,'masa',{},'Dos franjas de fuego: el doble de cobertura.'],
densef:[65,'dano',{},'Franjas más largas y con más quemadura.'],
ash:[65,'control',{unidades:.3},'Ralentiza y frena sus ataques a tus unidades.'],
// Ácido
conc:[70,'apoyo',{fisica:.5},'El doble de armadura rota.'],
pudd:[50,'masa',{},'Charco al morir.'],
sores:[50,'dano',{sangrado:.4},'Sangrado a los que no tienen armadura.'],
dfront:[75,'masa',{},'Dos nubes: cubre las dos ramas.'],
slowadv:[65,'dano',{},'Más lenta y con más veneno.'],
trailx:[55,'masa',{quemadura:.6},'Rastro de veneno; estalla con fuego.'],
// Sónica
bass:[70,'control',{},'Aturde en área cada 8 s.'],
seren:[55,'aguante',{unidades:.5},'Guitarrista que pega y cura.'],
feedb:[60,'apoyo',{ralentiza:.7},'+15 % de daño a los ralentizados.'],
daze:[65,'control',{},'Los empujados se paran y reciben +50 %.'],
echo:[70,'control',{},'Réplica de cada onda.'],
swall:[60,'control',{antiaerea:.2},'También empuja voladores y élites.'],
// Alienígenas
larva:[70,'aguante',{},'Larvas al morir.'],
brood:[70,'aguante',{},'Dos criaturas más.'],
swcor:[55,'apoyo',{magica:.6},'Rompe resistencia mágica.'],
devour:[70,'dano',{},'Se comen a los heridos y se curan.'],
ambush:[65,'control',{},'Salto que aturde.'],
frenzy:[60,'dano',{},'Más rápido al matar.']};
const HAB={};for(const id in H){const[v,rol,quiere,nota,pide]=H[id];HAB[id]={v,rol,quiere,nota,pide};}
// valor en esta partida: base + lo que combina con tu build + el papel que falta; sin su requisito, vale poco
function valorHab(t,id,P){const h=HAB[id];if(!h)return 40;P=P||(window.SIN?SIN.perfilBuild():{});let v=h.v,q=0;
 for(const e in h.quiere)q+=h.quiere[e]*Math.min(1,(P[e]||0)*2);v+=25*Math.min(1,q)-(Object.keys(h.quiere).length&&q<.15?10:0);
 if(h.pide&&!((t.ab||{})[h.pide]>0))v*=.5;
 if(h.rol==='uno'&&S.round>=12)v+=5; // élites y jefe
 return Math.round(v);}
function ordenHab(t,ids,P){return ids.slice().sort((a,b)=>valorHab(t,b,P)-valorHab(t,a,P));}
window.SINH={HAB,valorHab,ordenHab};
})();
