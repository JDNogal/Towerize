// ==================== HISTORIA: intro de la primera partida y presentaciones de héroes ====================
// Primera vez (sin tutorial o con él): se va directo a una partida de 15 rondas en la Fantástica, sin pasos de era ni duración.
// Al entrar el libro en el núcleo sale la intro (ÉTER, Reinhart y Sylvana) y justo después la elección de héroe de siempre.
{const _re=renderEra;renderEra=function(){if(!STO.intro){ERA=1;startGame(15);return;}return _re.apply(this,arguments);};}
// v371 · la primera vez (Nogal, 10-dic): «Nueva partida» va directa a la historia; justo después de «firmas hostiles» se abre el libro
// con la elección de tutorial (completo / rápido / saltar) y, al elegir, sigue el resto de la historia y la elección de héroe.
// STO.irest = queda por contar el resto de la intro (si se elige el tutorial completo, se cuenta al empezarlo).
const ICUT=Math.max(1,STORY.intro.findIndex(l=>/firmas hostiles/.test(l.t))+1);
{const _oh=openHero;openHero=function(){if(!PREVIEWING&&S&&!S.pvE&&!S.pvH){const a=arguments,self=this;
  if(!STO.intro){STO.intro=1;STO.irest=1;saveSto();setTimeout(()=>playDialog(STORY.intro.slice(0,ICUT),()=>{if(!tutChosen()&&!S.tut){LB.tst=1;LB.tsel=null;renderTutPick();}else openHero.apply(self,a);}),550);return;}
  if(STO.irest){STO.irest=0;saveSto();setTimeout(()=>playDialog(STORY.intro.slice(ICUT),()=>_oh.apply(self,a)),400);return;}}
 return _oh.apply(this,arguments);};}
// tras elegir el tutorial rápido o saltarlo en plena historia: se cierra el libro y sigue la historia
function tutStoryGo(){if(document.body.classList.contains('qsgame')){document.body.classList.remove('qsgame');$('menu').classList.remove('setup');}LB.tst=0;LB.step=null;lbClose(true);openHero();}
// al acabar la partida en la que se desbloquean, Radagast e Yrsa se presentan
{const _eg=endGame;endGame=function(){const r=_eg.apply(this,arguments);try{const q=[];if(STO.qrad){q.push(STORY.rad);STO.qrad=0;}if(STO.qyrsa){q.push(STORY.yrsa);STO.qyrsa=0;}if(q.length){saveSto();setTimeout(()=>{for(const L of q)dlgQueue(L);},700);}}catch(e){}return r;};}
// ---- ofertas en la era 2: en las 3 primeras partidas de la era, 2 torres futuristas y 1 de la Fantástica; después, al menos 1 futurista ----
function towPick3(p){if(!S||S.era!==2)return shuf(p).slice(0,3);const fut=shuf(p.filter(k=>TW[k].era===2)),fan=shuf(p.filter(k=>TW[k].era!==2)),nf=Math.min(fut.length,(STO.e2r||0)<=3?2:1);
 const out=fut.slice(0,nf).concat(fan.slice(0,3-nf));for(const k of fut.slice(nf))if(out.length<3)out.push(k);return shuf(out);}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{if(S&&S.era===2&&!S.tut){STO.e2r=(STO.e2r||0)+1;saveSto();}}catch(e){}return r;};}
