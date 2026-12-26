// Fotografa varios instantes do jogo lado a lado, por cima da tela. No console: folhaDe([() => iniciaFase(6), () => { J.cam = 900; }], 3)
'use strict';
function folhaDe(fotos, cols = 4) {
  const c = document.createElement('canvas'), tela = document.querySelector('canvas'); c.width = VW * cols; c.height = VH * Math.ceil(fotos.length / cols); const q = c.getContext('2d'); q.imageSmoothingEnabled = false;
  fotos.forEach((f, i) => { f(); J.clarao = 0; J.tremor = 0; desenha(); q.drawImage(tela, i % cols * VW, (i / cols | 0) * VH, VW, VH); });
  c.id = 'folha'; document.getElementById('folha')?.remove(); c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;z-index:9;background:#000'; document.body.append(c);
}
// Deixa o jogo andar n passos, segurando a vida do time
function anda(n) { for (let i = 0; i < n; i++) { for (const P of time()) P.hp = Math.max(P.hp, P.hpMax * .5); passo(); } }
