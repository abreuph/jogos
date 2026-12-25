// Robo que joga sozinho, para testar a fase. No console do navegador: carregue este arquivo e use robo(60000).
window.robo = function (maxF, ate) {
  const T = Entrada.teclado, log = []; let onda = J.onda, vid = J.ph.vidas, parado = 0;
  for (let i = 0; i < maxF; i++) {
    const P = J.ph; if (J.cena !== 'jogo') { log.push('fim: ' + J.cena + ' f' + J.tempo); break; }
    for (const k of ['esq', 'dir', 'cima', 'baixo']) T[k] = false;
    const it = J.itens.find(o => o.poder) || (P.hp < 60 && J.itens[0]);
    const e = alvos().sort((a, b) => Math.abs(a.x - P.x) + Math.abs(a.y - P.y) * 2 - Math.abs(b.x - P.x) - Math.abs(b.y - P.y) * 2)[0]; let gx, gy;
    if (it) { gx = it.x; gy = it.y; } else if (e) { const s = P.x < e.x ? -1 : 1; gx = e.x + s * (e.larg + 18); gy = e.y; if (e.est === 'raio' && e.t > 10) gy = e.y > 180 ? RUA_MIN : RUA_MAX; } else { gx = P.x + 60; gy = 180; }
    if (Math.abs(gx - P.x) > 5) T[gx > P.x ? 'dir' : 'esq'] = true; if (Math.abs(gy - P.y) > 3) T[gy > P.y ? 'baixo' : 'cima'] = true;
    if (e && !it && Math.abs(e.y - P.y) < 10 + (e.prof || 0) && i % 7 === 0) {
      const d = Math.abs(e.x - P.x), r = Math.random(); let a;
      if (d < e.larg + 36) { if (P.est !== 'moto') T.esq = T.dir = false; if (P.est === 'livre') P.dir = e.x > P.x ? 1 : -1; a = r < .6 ? 'soco' : r < .85 ? 'chute' : r < .9 ? 'especial' : r < .92 ? 'laser' : 'crocs'; } else if (d < 200) a = r < .12 ? 'crocs' : r < .16 && P.en > 45 && P.est !== 'moto' ? 'laser' : r < .18 && P.est !== 'moto' ? 'pulo' : null;
      if (a) Entrada.aperta(a);
    }
    passo();
    if (![P.x, P.y, P.z, P.en, P.hp].every(isFinite) || P.crocs < 0 || P.crocs > P.arma) { log.push('ESTADO INVALIDO ' + [P.x, P.y, P.z, P.en, P.hp, P.crocs, P.est]); break; }
    if (J.onda !== onda || P.vidas !== vid) { log.push(`o${J.onda} f${J.tempo} v${P.vidas} hp${P.hp | 0}`); onda = J.onda; vid = P.vidas; parado = J.tempo; }
    if (J.tempo - parado > 9000) { log.push('TRAVOU na onda ' + J.onda + ' ' + J.inimigos.map(q => q.tipo + ':' + q.est)); break; }
    if (ate && ate()) break;
  }
  for (const k in T) T[k] = false; return log.join(' | ');
};
