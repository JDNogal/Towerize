#!/bin/bash
# uso: correr.sh <job.json>  (desde tools/lab)
j=$1;b=${j%.job.json};pz=$(basename $b|cut -c2);
PATCH="STO.p=$((pz-1));STO.bb=0;TW.sala.dmg*=4/3;TW.poison.dmg*=4/3;" node run_curva.js ../../index.html $j $b.jsonl >/dev/null 2>&1
