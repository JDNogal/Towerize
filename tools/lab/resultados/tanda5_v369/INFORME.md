# Tanda 5 · perfiles de bot (9-dic, v369)

Rama `wip-bots-perfiles`, commit 48bb29c (perfiles + `tanda5.js`). Nada en `dev`.

## Qué es cada perfil (`tools/lab/bot_perfiles.js`, objeto `PF`)
- **nogal**: el de siempre, hecho con el cuestionario de Nogal.
- **monotorre**:
  - casi todo en una sola torre de daño (la primera del mazo del héroe), con todas sus copias a Nv 4 desde la ronda 3;
  - además, un apoyo y uno o dos de soldados;
  - en las ofertas solo coge soldados o apoyo; si no hay, salta por oro.
- **novato**:
  - pocas torres y tarde (1 / 3 / 5 / 7 en las rondas 1 / 5 / 10 / 15), al azar del mazo y cerca del núcleo;
  - una mejora por ronda como mucho, solo hasta Nv 2, y nunca Nv 4;
  - ni habilidades, ni héroe, ni banderas, ni activas, ni reintentos;
  - solo compra entre oleadas.
- **experto**:
  - más torres (5 / 8 / 12) y control pronto;
  - primer Nv 4 en la ronda 5, soldados enseguida, y el 3.º y 4.º Nv 4 en las rondas 9 y 12;
  - todo lo demás como el «nogal».

## Tanda
- 4 perfiles × 2 eras × 4 semillas (un héroe por semilla) = 32 partidas, todas de la partida 1 de cada era, de 15 rondas.
- Tardó 18 min con 4 a la vez.
- Se lanza así: `node tanda5.js ../../index.html resultados/tanda5_v369 4 p1`. Con `p23` se lanzan las partidas 2 y 3 (no se han lanzado).

## Resultados (ronda en la que pierden; ninguno gana)

| Perfil | Fantástica (Reinhart / Sylvana / Radagast / Yrsa) | Media | Distópica (Korr / Ferro / Kai / Vega) | Media |
|---|---|---|---|---|
| novato | 8 / 10 / 10 / 7 | 8,8 | 9 / 9 / 5 / 10 | 8,3 |
| nogal | 13 / 14 / 14 / 4 | 11,3 | 6 / 15 / 14 / 9 | 11,0 |
| experto | 14 / 15 / 12 / 10 | 12,8 | 5 / 13* / 15 / 11 | 11,0 |
| monotorre | 14 / 15 / 15 / 12 | 14,0 | 14 / 15 / 12 / 12 | 13,3 |

\* Ferro con el experto se quedó atascado en la oleada 13: se acabaron los pasos del bot, no la partida.

## Lo que dice (opinión sincera)
- **Monotorre es el que mejor va, y eso es una mala señal para el juego.** Llevar todas las copias de una torre a Nv 4 rinde más que repartir, que es lo que los principios de diseño quieren premiar.
  - Puede que sea el juego: las mejoras de una misma torre salen muy a cuenta.
  - También puede ser el bot «nogal», que reparte mal el oro (sube 2-3 Nv 4 y nada más).
  - Para saberlo, haría falta que Nogal juegue una partida monotorre a mano.
- **El experto apenas mejora al «nogal».** Fantástica 12,8 frente a 11,3; Distópica, empatados. Lo que más ayuda es tener más Nv 4 (4 en las que llegan lejos).
- **El novato cae en la ronda 8-10**, que es razonable para alguien que no mejora torres. Las rondas 1-4 las pasa casi siempre; la excepción es Kai en la Distópica, que cae en la 5 por un Enjambre.
- **Caídas muy pronto, siempre de las mismas combinaciones:**
  - Yrsa (Fantástica, semilla 4): ronda 4 con el «nogal», 7 con el novato y 10 con el experto.
  - Korr (Distópica, semilla 1): ronda 6 con el «nogal» y 5 con el experto. Le tumban los Acechadores (`stalk`) y los Autómatas con Enjambre.
- **Lo que tumba en las rondas altas:** Campeones y Veteranos (Fantástica), y Avispas de colmena, Carroñeros y Pretorianos (Distópica). Los Estandartes (`banner`) aparecen en las fugas, pero ya se sabía que el contador los cuenta aunque no sean fugas de verdad.
- Coincide con la curva (`propuestas_9dic/curva_dificultad.md`): desde la ronda 8 la oleada crece mucho más que el oro.

## Siguiente (si Nogal quiere)
1. Lanzar las partidas 2 y 3 (`p23`, 64 partidas, ~40 min con 4 a la vez).
2. Si se aplica la curva prudente, repetir esta tanda para comparar.
3. Mirar por qué Yrsa y Korr caen tan pronto con la semilla de su mapa: puede ser la pieza o el héroe.
