{const _sw=startWave;startWave=function(){try{const ends=collectEnds();const nb=ends.map(e=>[e.bx+Math.sign(e.dir[0]),e.by+Math.sign(e.dir[1])]);
 const tg=[...Object.keys(S.chests).filter(k=>S.chests[k]).map(k=>['C',k]),...Object.keys(S.evts||{}).filter(k=>S.evts[k]).map(k=>['E',k])];
 const it=tg.map(([t,k])=>{const[x,y]=k.split(',').map(Number);let d=99;for(const[a,b]of nb)d=Math.min(d,Math.abs(a-x)+Math.abs(b-y));return t+k+':'+d;});
 (S.botLog.dbg=S.botLog.dbg||[]).push({r:S.round,BN,bl:Object.keys(S.blocks).length,ends:ends.length,nb:nb.map(x=>x.join(',')).join(' '),it:it.join(' '),off:S.offers?S.offers.length:0});}catch(e){(S.botLog.dbg=S.botLog.dbg||[]).push({err:String(e)});}
 return _sw.apply(this,arguments);};}
