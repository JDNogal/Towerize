#!/bin/bash
# Juega solo la ronda guardada (run_curva con snapR) de cada partida de una tanda, con un cambio de prueba.
# uso (desde tools/lab): bash jugar_r15.sh <carpeta tanda> <carpeta salida> '<código PATCH extra>'
src=$1;out=$2;extra=$3;mkdir -p $out
for b in $src/*_r15.bin; do g=$(basename $b _r15.bin);pz=$(echo $g|cut -c2);
 node -e "const fs=require('fs');const j=JSON.parse(fs.readFileSync('$src/$g.job.json','utf8'));delete j[0].snapR;j[0].resumeF='$b';fs.writeFileSync('$out/$g.job.json',JSON.stringify(j));"
 echo "$g $pz"; done | xargs -P4 -n2 sh -c 'PATCH="STO.p=$(($1-1));STO.bb=0;'"$extra"'" node run_curva.js ../../index.html '"$out"'/$0.job.json '"$out"'/$0.jsonl'
