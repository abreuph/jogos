// Travada de tela dos especiais: o tempo para, o cenario escurece e so o heroi age. Aqui tambem fica o laser do PH.
'use strict';
const TRAVA = ['laser', 'assobia', 'moto', 'motofim', 'enxame'], HOSTIL = ['bala', 'plasma', 'missil', 'choque', 'traco', 'meia', 'pena', 'orbe', 'coluna'];
const travado = () => !!J.ph && TRAVA.includes(J.ph.est);
const naTela = (e, m = 10) => Math.abs(e.x - J.cam - VW / 2) < VW / 2 + m;
const alvosNaTela = () => alvos().filter(e => naTela(e));
// quem leva golpe ainda voa e cai; quem esta fora da tela ainda pode chegar
function congelado(e) {
  if (e.hp <= 0 || ['queda', 'cai', 'chega'].includes(e.est)) return false;
  return e.chefe || (!['voando', 'dor', 'caido', 'preso'].includes(e.est) && naTela(e, -10));
}
function atualizaInimigos() {
  const tr = travado(), lento = J.ph.est === 'programa' && J.tempo % 4 !== 0;
  for (const e of [...J.inimigos]) { if (lento) continue; if (tr && congelado(e)) { if (e.brilha > 0) e.brilha--; } else atualizaInimigo(e); }
  J.inimigos = J.inimigos.filter(e => !e.morto);
}
function atualizaTiros() {
  if (!travado()) return atualizaProj();
  const parados = J.proj.filter(p => HOSTIL.includes(p.tipo)); J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo)); atualizaProj(); J.proj.push(...parados);
}
function comecaTrava() { J.clarao = 8; treme(5, 14); Som.toca('forte'); }
function fundoTravado() {
  const br = J.ph && J.ph.pers === 'breno', k = J.travaA = lim((J.travaA || 0) + (travado() ? .12 : -.08), 0, 1); if (!k) return;
  const ph = J.ph && J.ph.pers === 'ph'; g.globalAlpha = .62 * k; ret(-8, -8, VW + 16, VH + 16, ph ? '#1a0410' : br ? '#04140e' : '#160a04');
  g.globalAlpha = .5 * k; for (let i = 0; i < 16; i++) { const v = 5 + i * 37 % 6, l = 26 + i * 53 % 60; ret(VW + 60 - (J.t * v + i * 97) % (VW + 160), 8 + i * 13, l, 1, i % 3 ? (ph ? '#ff421e' : br ? '#34d078' : '#fe8310') : '#fff'); }
  g.globalAlpha = 1;
}

// ---------- laser do PH: carrega no olho e acerta um inimigo de cada vez, em qualquer altura da rua
const CARGA = 34;
function atiraLaser() {
  const P = J.ph;
  if (P.en < custoLaser()) { flutua('SEM ENERGIA', P.x, P.y, 66, '#46ecff', 40); Som.toca('nega'); return; }
  P.en -= custoLaser(); muda(P, 'laser'); P.raio = null; Som.toca('oculos'); comecaTrava();
}
const olhoPH = P => [P.x + P.dir * 8, P.y - P.z - 46];
function raioPH(P) {
  P.inv = 4;
  if (P.t < CARGA) {
    if (P.t > 14 && P.t % 2) { const a = rnd(0, 6.28); J.part.push({ x: P.x + P.dir * 8 + Math.cos(a) * 26, y: P.y + 1, z: 46 + Math.sin(a) * 26, vx: -Math.cos(a) * 2, vy: 0, vz: -Math.sin(a) * 2, g: 0, c: P.t % 4 === 1 ? '#fff' : '#ff5a5a', t: 12, tam: 2 }); }
    return;
  }
  if (!P.raio) {
    const lado = e => (e.x - P.x) * P.dir >= 0 ? 0 : 1, l = alvosNaTela().sort((a, b) => lado(a) - lado(b) || Math.abs(a.x - P.x) - Math.abs(b.x - P.x)), n = Math.max(1, l.length);
    P.raio = { l, dir0: P.dir, slot: Math.max(12, Math.round(36 / n)), i: -1, mx: P.x + P.dir * 160, my: P.y - 40 }; P.raio.fim = P.raio.slot * n;
    J.clarao = 8; treme(4); quebraEm(P.x + P.dir * 190, P.y, 185, 12);
  }
  const R = P.raio, T = P.t - CARGA, i = Math.floor(T / R.slot), e = R.l[i];
  if (T < R.fim) {
    if (i !== R.i) { R.i = i; Som.toca('laser'); if (e) { const d = Math.sign(e.x - P.x) || P.dir; if (d !== P.dir) { P.dir = d; R.mx = P.x + d * 120; } } }
    if (e) { R.mx += (e.x - R.mx) * .4; R.my += (e.y - e.z - Math.min(70, e.alt * .55) - R.my) * .4; }
    J.tremor = Math.max(J.tremor, 2); const [ox, oy] = olhoPH(P); solta(1, ox, P.y, P.y - oy, ['#fff', '#ff5a5a'], 1.6);
    const r = T % R.slot, h = Math.floor((r + 1) * 3 / R.slot);
    if (e && e.hp > 0 && h > Math.floor(r * 3 / R.slot)) {
      const fim = h === 3, z = Math.min(70, e.alt * .55);
      fere(e, { dano: P.pod.lente ? 18 : 12, emp: fim ? 3.4 : .3, dir: P.dir, atordoa: 24, peso: 16, cai: fim, sobe: fim ? 4 : 0, forte: fim, semPausa: true, energia: 0 }, e.x, e.z + z); if (fim) explosao(e.x, e.y + 1, e.z + z, 1.2);
    }
  } else if (T <= R.fim + GIGA.fim) laserGigante(P, R, T - R.fim);
  else { P.raio = null; muda(P, 'livre'); P.inv = 40; }
}
// final do especial: olha para o alto, solta um laser gigante e ele cai do ceu em cima de todo mundo
const GIGA = { solta: 32, cai: 50, golpes: [54, 61, 68], fim: 96 };
const finalPH = P => P.raio ? P.t - CARGA - P.raio.fim : -1;
const pertoDaTela = () => alvos().filter(e => naTela(e, 90));      // inclui quem foi jogado para fora da borda
function laserGigante(P, R, t) {
  const [ox, oy] = olhoAlto(P), z = P.y - oy;
  if (t === 0) { J.clarao = 4; Som.toca('carrega'); P.dir = R.dir0 || P.dir; }
  if (t < GIGA.solta) { for (let i = 0; i < 2; i++) { const a = rnd(0, 6.28), d = rnd(24, 46); J.part.push({ x: ox + Math.cos(a) * d, y: P.y + 1, z: z + Math.sin(a) * d, vx: -Math.cos(a) * d / 12, vy: 0, vz: -Math.sin(a) * d / 12, g: 0, c: sorteia(['#fff', '#ff5a5a', '#ff3c28']), t: 12, tam: 2 }); } J.tremor = Math.max(J.tremor, t / 14); return; }
  if (t === GIGA.solta) { J.clarao = 10; treme(9, 6); Som.toca('laser'); Som.toca('grande'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 8, v: 6, t: 14, c: '#ff5a3c', chao: true }); solta(16, P.x, P.y, 2, ['#8a7a98', '#5a4c68'], 3, 3); }
  if (t < GIGA.fim - 14) J.tremor = Math.max(J.tremor, 4);
  if (t === GIGA.cai) {      // uma coluna por inimigo, e mais algumas para cobrir a rua
    R.col = pertoDaTela().map(e => ({ e, x: e.x, y: e.y })); for (let i = 0; R.col.length < 5; i++) R.col.push({ x: J.cam + 34 + (i * 137 + 40) % (VW - 68), y: RUA_MIN + 8 + i * 23 % 50 });
    Som.toca('explode'); J.clarao = 8; for (let x = 20; x < VW; x += 40) for (const y of [158, 180, 202]) quebraEm(J.cam + x, y, 20, 12);
  }
  if (R.col) for (const c of R.col) { if (c.e && c.e.hp > 0) { c.x = c.e.x; c.y = c.e.y; } if (t < GIGA.fim - 14 && t % 2) solta(1, c.x, c.y + 1, 3, FOGO, 2.6, 3); }
  const h = GIGA.golpes.indexOf(t); if (h < 0) return;
  const fim = h === 2; treme(fim ? 10 : 5); Som.toca(fim ? 'grande' : 'explode');
  for (const e of pertoDaTela()) { const c = R.col.find(c => c.e === e); if (!c) R.col.push({ e, x: e.x, y: e.y }); fere(e, { dano: P.pod.lente ? 12 : 8, emp: fim ? 2.6 : 0, dir: Math.sign(e.x - P.x) || P.dir, atordoa: 30, peso: 24, cai: fim, sobe: fim ? 5 : 0, forte: fim, semPausa: true, energia: 0 }, e.x, e.z + Math.min(60, e.alt * .5)); }
  for (const c of R.col) { if (fim || !c.e) explosao(c.x, c.y + 1, 8, fim ? 1.5 : .8); J.aneis.push({ x: c.x, y: c.y, z: 0, r: 5, v: 3, t: 10, c: '#ff8a6a', chao: true }); }
}
const olhoAlto = P => [P.x + P.dir * 1, P.y - P.z - 46];
function desenhaGigante(P, t) {
  const [wx, ey] = olhoAlto(P), ex = Math.round(wx - J.cam), pisca = P.t % 4 < 2 ? 1 : 0;
  if (t < GIGA.solta) { if (t < 6) return; const r = Math.round(2 + (t - 6) / 3.4 + pisca); g.globalAlpha = .4; elipse(ex, ey, r * 2, r * 2, '#ff2a1a'); g.globalAlpha = 1; elipse(ex, ey, r + 3, 1, '#ff5a5a'); elipse(ex, ey, r, r, '#ff3c28'); elipse(ex, ey, r >> 1, r >> 1, '#fff'); return; }
  const u = t - GIGA.solta, f = lim(u / 5, .2, 1) * lim((GIGA.fim - 10 - t) / 10, 0, 1); if (!f) return;
  const w = (P.pod.lente ? 17 : 13) * f + pisca * 2;
  for (const [k, c, a] of [[3.4, '#ff2a1a', .28], [2.3, '#ff3c28', 1], [1.6, '#ff8a6a', 1], [1, '#fff', 1]]) { g.globalAlpha = a; for (let j = 0; j < ey + 8; j++) { const l = Math.max(1, Math.round(w * k * Math.min(1, .3 + j / 26) * (1 + j / 260))); ret(Math.round(ex + P.dir * j * .55 - l / 2), Math.round(ey) - j, l, 1, c); } }
  for (let k = 0; k < 12; k++) { const j = (k * 31 + P.t * 9) % Math.max(1, ey); ret(ex + P.dir * j * .55 + rnd(-w, w), ey - j, 1, rnd(5, 14), k % 2 ? '#fff' : '#ffb0a0'); }
  g.globalAlpha = 1; elipse(ex, ey, Math.round(6 * f + 2), Math.round(5 * f + 2), '#fff');
  if (P.raio.col) for (const c of [...P.raio.col].sort((a, b) => a.y - b.y)) {
    const x = Math.round(c.x - J.cam), y = Math.round(c.y), q = Math.round(y * lim((t - GIGA.cai + 1) / 4, 0, 1)), s = 7 * f + pisca;
    for (const [k, cor, a] of [[3.2, '#ff2a1a', .3], [2, '#ff3c28', .9], [1, '#fff', 1]]) { const l = Math.max(1, Math.round(s * k)); g.globalAlpha = a; ret(x - (l >> 1), 0, l, q, cor); if (q === y) elipse(x, y, l, Math.max(1, Math.round(l * .3)), cor); }
    g.globalAlpha = 1;
  }
}
function desenhaRaio() {
  const P = J.ph; if (!P || P.est !== 'laser' || P.t < 20) return;
  const [wx, ey] = olhoPH(P), ex = Math.round(wx - J.cam), R = P.raio;
  if (!R) { const k = (P.t - 18) / 16, r = Math.round(2 + 5 * k + P.t % 3); elipse(ex, ey, r + 2, 1, '#ff5a5a'); elipse(ex, ey, r, r, '#ff3c28'); elipse(ex, ey, r >> 1, r >> 1, '#fff'); return; }
  if (finalPH(P) >= 0) return desenhaGigante(P, finalPH(P));
  const f = lim((R.fim - (P.t - CARGA)) / 6, 0, 1); if (!f) return;
  const h = (P.pod.lente ? 6 : 4) * f + (P.t % 4 < 2 ? 1 : 0), m = (R.my - ey) / Math.max(12, Math.abs(R.mx - wx)), e = Math.sqrt(1 + m * m), n = P.dir > 0 ? VW - ex : ex;
  for (const [esp, c, a] of [[h * 4, '#ff2a1a', .35], [h * 2, '#ff3c28', 1], [h, '#fff', 1]]) { g.globalAlpha = a; for (let i = 0; i < n; i += 2) ret(ex + (P.dir > 0 ? i : -i - 2), ey + m * i - esp * e / 2, 2, Math.max(1, esp * e), c); }
  g.globalAlpha = 1; elipse(ex, ey, Math.round(h + 3), Math.round(h + 2), '#fff');
  for (let k = 0; k < 6; k++) { const i = rnd(0, n); ret(ex + P.dir * i, ey + m * i + rnd(-h * 2.4, h * 2.4), rnd(4, 14), 1, '#ff9a8a'); }
}
