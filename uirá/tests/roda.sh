#!/bin/bash
# uso: tests/roda.sh caso [pasta_fotos] -> mostra resultado e QUALQUER erro de script
cd "$(dirname "$0")/.."
G=tools/godot/Godot_v4.8-stable_win64_console.exe
L=$(mktemp); timeout ${T:-90} $G --path . ${X} res://tests/teste.tscn -- $1 ${2:+fotos=$2} >$L 2>&1; c=$?
echo "== $1 (saida $c)"; grep -E '^  (ok|FALHOU|info)|RESULTADO' $L
n=$(grep -cE 'SCRIPT ERROR|^ERROR' $L); n=$((n - $(grep -cE 'resources still in use at exit|Parse JSON failed' $L))); [ $n -gt 0 ] && echo "*** INVALIDO: $n erros de script ***" || echo 'sem erros de script'; [ $n -gt 0 ] && grep -A4 -E 'SCRIPT ERROR|^ERROR' $L | sort | uniq -c | sort -rn | head -14
rm -f $L
