"""Confere se nenhum nome se repete entre os arquivos do jogo (no navegador, isso impede o arquivo inteiro de carregar). python ferramentas/confere.py"""
import re, subprocess, sys, tempfile
from pathlib import Path
R = Path(__file__).resolve().parent.parent; h = (R / 'index.html').read_text(encoding='utf8'); junto = '\n'.join((R / f).read_text(encoding='utf8') for f in re.findall(r'<script src="([^"?]+)', h))
with tempfile.TemporaryDirectory() as d: p = Path(d) / 'tudo.js'; p.write_text(junto, encoding='utf8'); r = subprocess.run(['node', '--check', str(p)], capture_output=True, text=True, encoding='utf8')
nomes = re.findall(r'^(?:async )?function (\w+)', junto, re.M); repete = sorted({n for n in nomes if nomes.count(n) > 1})      # funcao repetida nao da erro: a ultima toma o lugar da outra, calada
if repete: print('funcao com o mesmo nome em dois lugares:', ', '.join(repete)); sys.exit(1)
print('tudo certo' if r.returncode == 0 else r.stderr[:600]); sys.exit(r.returncode)
