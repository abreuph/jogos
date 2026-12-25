// Fotografa partes da introducao lado a lado. No console: folhaIntro([[parte, tempo, fala], ...], colunas)
function folhaIntro(l, w = 2) {
  document.querySelectorAll('#folha').forEach(e => e.remove()); const c = document.createElement('canvas'); c.width = VW * 2 * w; c.height = VH * 2 * Math.ceil(l.length / w); const q = c.getContext('2d'); q.imageSmoothingEnabled = false;
  l.forEach(([i, t, f], n) => { comecaIntro(); J.intro.i = i - 1; proximaParte(); for (let k = 0; k < t; k++) { J.t++; atualizaIntro(); if (k % 3 === 0) desenha(); } J.clarao = 0; if (f !== undefined) { J.intro.fala.i = f; J.intro.fala.c = 999; } desenha(); q.drawImage(tela, n % w * VW * 2, (n / w | 0) * VH * 2, VW * 2, VH * 2); vaiMenu(); });
  c.id = 'folha'; c.style.cssText = 'position:fixed;left:0;top:0;max-width:100vw;max-height:100vh;z-index:9;background:#000'; document.body.append(c); return PARTES.map((p, i) => i + ':' + p.cena + (p.n ?? '')).join(' ');
}
