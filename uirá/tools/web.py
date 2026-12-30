"""Gera a versao de navegador numa copia limpa e divide o pacote em partes (o GitHub recusa arquivo acima de 100 MB).
python tools/web.py <pasta de saida>      Precisa de tools/godot/modelos/web_nothreads_release.zip (modelos de exportacao oficiais do Godot 4.8)."""
import shutil, subprocess, sys, tempfile
from pathlib import Path
R = Path(__file__).resolve().parent.parent; S = Path(sys.argv[1]).resolve(); PARTE = 40 * 1024 * 1024
JUNTA = '''<script>
(function () {      // o pacote do jogo vem em partes: quem pede index.pck recebe todas emendadas
	var busca = window.fetch.bind(window), N = %d, V = "%s";
	window.fetch = function (u, o) {
		var s = String(u && u.url || u);
		if (!/index\\.pck(\\?|$)/.test(s)) return busca(u, o);
		var i = 0, leitor = null;
		function abre() {
			return busca(s.replace(/index\\.pck.*/, "index.pck." + i + "?" + V)).then(function (r) {
				if (!r.ok) throw new Error("parte " + i + ": " + r.status);
				leitor = r.body.getReader(); i++;
			});
		}
		return abre().then(function () {
			return new Response(new ReadableStream({ pull: function le(c) {
				return leitor.read().then(function (p) {
					if (!p.done) { c.enqueue(p.value); return; }
					if (i >= N) { c.close(); return; }
					return abre().then(function () { return le(c); });
				});
			} }), { status: 200, headers: { "Content-Type": "application/octet-stream" } });
		});
	};
})();
</script>'''
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
    t = Path(t)
    for n in ('.godot', 'scripts', 'scenes', 'resources', 'assets'): shutil.copytree(R / n, t / n)
    for n in ('project.godot', 'export_presets.cfg'): shutil.copy(R / n, t)
    (t / 'web').mkdir(); (t / 'web/.gdignore').touch(); shutil.copytree(R / 'tools/godot/modelos', t / 'tools/godot/modelos'); (t / 'tools/.gdignore').touch()
    r = subprocess.run([str(R / 'tools/godot/Godot_v4.8-stable_win64_console.exe'), '--headless', '--path', str(t), '--export-release', 'Web', 'web/index.html'], capture_output=True, text=True, encoding='utf8', errors='replace')
    e = [l for l in (r.stdout + r.stderr).splitlines() if 'ERROR' in l]
    if e or not (t / 'web/index.pck').exists(): sys.exit('FALHOU a exportacao:\n' + '\n'.join(e[:20]))
    b = (t / 'web/index.pck').read_bytes(); ps = [b[i:i + PARTE] for i in range(0, len(b), PARTE)]; S.mkdir(parents=True, exist_ok=True)
    for v in S.glob('index.*'): v.unlink()
    for a in (t / 'web').iterdir():
        if a.name not in ('.gdignore', 'index.pck'): shutil.copy(a, S)
    for i, p in enumerate(ps): (S / f'index.pck.{i}').write_bytes(p)
    import hashlib
    h = (S / 'index.html').read_text('utf8'); assert '</head>' in h; (S / 'index.html').write_text(h.replace('</head>', JUNTA % (len(ps), hashlib.md5(b).hexdigest()[:8]) + '\n</head>', 1), 'utf8')
    print(f'web pronto: pacote de {len(b) / 1e6:.0f} MB em {len(ps)} partes')
