// Fase 6, dentro do Overlord: a cena em que ele ajoelha e puxa o heroi, os 6 monstros digitais, o Nexus Leviathan e o cenario vivo.
'use strict';
const VERDES = ['#8cffa8', '#3cdc6e', '#fff', '#ffd65a'];

// ---------- os 6 monstros
Object.assign(FICHA, {
  wisp: { nome: 'VÍRUS DE PLASMA', hp: 48, vel: 1.1, larg: 12, alt: 56, alc: 130, prep: 34, bate: 18, dano: 10, folga: [90, 150], pontos: 350, g: 'orbe', longe: 118, voa: 12, cor: '#78a0ff' },
  fera: { nome: 'FERA DO RAIO', hp: 62, vel: 1.5, larg: 18, alt: 46, alc: 92, prep: 26, bate: 20, dano: 13, folga: [60, 110], pontos: 400, g: 'corre', corre: 8, derruba: true, cor: '#46ecff' },
  serpente: { nome: 'SERPENTE DE DADOS', hp: 80, vel: .7, larg: 18, alt: 62, alc: 130, prep: 38, bate: 22, dano: 11, folga: [120, 180], pontos: 450, g: 'vortice', longe: 112, poise: 20, cor: '#3cdc6e' },
  glitch: { nome: 'HORROR GLITCH', hp: 66, vel: 1.2, larg: 13, alt: 66, alc: 40, prep: 26, bate: 16, dano: 13, folga: [70, 130], pontos: 450, g: 'soco', some: true, voa: 6, cor: '#ff5a8a' },
  golem: { nome: 'GOLEM FIREWALL', hp: 150, vel: .55, larg: 20, alt: 82, alc: 50, prep: 42, bate: 30, dano: 17, folga: [80, 130], pontos: 700, g: 'firewall', derruba: true, poise: 36, escudo: 3, cor: '#ff8a2a' },
  fantasma: { nome: 'CIBER-FANTASMA', hp: 70, vel: 1, larg: 12, alt: 68, alc: 130, prep: 38, bate: 18, dano: 11, folga: [100, 160], pontos: 500, g: 'leque', longe: 122, voa: 10, cor: '#c060ff' },
});
for (const n of ['wisp', 'fera', 'serpente', 'glitch', 'golem', 'fantasma']) FICHA[n].atira = !!FICHA[n].longe;
Object.assign(CORTA, { glitch: '#ff5a8a', golem: '#ffb03c' });
Object.assign(GOLPE, {
  vortice(e, P, t) { if (t === 3) { const [x] = boca(e, 'ataca'); J.proj.push({ tipo: 'vortice', x, y: e.y, z: 0, vx: e.dir * 1.6, vy: 0, cor: e.f.cor, dano: e.f.dano, t: 0 }); Som.toca('vento'); Som.toca('hack'); } },
  firewall(e, P, t) { GOLPE.tremor(e, P, t); if (t === 4) for (let i = 1; i < 4; i++) coluna(e.x + e.dir * (34 + i * 34), e.y, '#ff8a2a', 14 + i * 9, 13, 14); },
});
PROJ_MONSTRO.push('vortice'); HOSTIL.push('vortice', 'feixe6', 'meteoro'); PROJ_CHEFE.push('feixe6', 'meteoro');
function vortice(p, P) {      // redemoinho de dados: anda pelo chao e puxa quem chega perto
  const dx = P.x - p.x, dy = P.y - p.y; p.vx += lim(Math.sign(dx) * 1.5 - p.vx, -.05, .05); p.x += p.vx; p.y += lim(dy, -.5, .5);
  if (Math.abs(dx) < 74 && Math.abs(dy) < 26 && ['livre', 'pulo'].includes(P.est)) P.x -= Math.sign(dx) * .55;
  if (Math.abs(dx) < 12 && Math.abs(dy) < 8 && P.z < 30 && machuca(p.dano, Math.sign(p.vx) || 1, true)) p.fim = true;
  if (p.t % 2) J.part.push({ x: p.x + rnd(-14, 14), y: p.y, z: rnd(0, 30), vx: -Math.sign(dx) * .3, vy: 0, vz: 1.2, g: 0, c: sorteia(VERDES), t: 12, tam: 2 });
  if (p.t > 190) p.fim = true; if (p.fim) solta(12, p.x, p.y, 14, VERDES, 2.6, 3);
}
function desenhaVortice(p, x, y) {
  const k = Math.min(1, p.t / 10, (190 - p.t) / 14); if (k <= 0) return;
  for (let i = 0; i < 11; i++) { const r = (4 + i * 1.3) * k, h = i * 3.4 * k; for (let j = 0; j < 9; j++) { const a = p.t * .32 + i * .7 + j * .3; ret(x + Math.cos(a) * r, y - h + Math.sin(a) * r * .3, 3, 2, j > 6 ? '#fff' : i % 3 ? p.cor : '#1e8c46'); } }
}
// os golpes diretos da fera deixam faisca
function solDigital() { for (const e of J.inimigos) { if (e.tipo === 'fera' && J.t % 4 === 0) solta(1, e.x + rnd(-20, 20), e.y, rnd(6, 40), ['#46ecff', '#fff'], 1.4, 2); if (e.tipo === 'glitch' && J.t % 5 === 0) J.part.push({ x: e.x + rnd(-24, 24), y: e.y, z: e.z + rnd(4, 56), vx: rnd(-.6, .6), vy: 0, vz: 0, g: 0, c: sorteia(['#ff5a8a', '#46ecff', '#b03cff']), t: 9, tam: 4 }); if (e.tipo === 'golem' && J.t % 6 === 0) J.part.push({ bola: 3, x: e.x + rnd(-22, 22), y: e.y + .1, z: rnd(50, 80), vx: 0, vy: 0, vz: .8, g: 0, t: 14, t0: 20 }); } }

// ---------- Nexus Leviathan
CHEFES.leviata = { nome: 'NEXUS LEVIATHAN', sub: 'O ARQUITETO DE MANAUS', hp: 1600, larg: 40, alt: 112, vel: .8, dist: 96, cor: '#5aff8c', entra: 'forma', perto: ['espada', 'foice', 'pisa', 'espada'], longe: ['maos', 'barragem6', 'foice', 'pisa'], especial: 'tempestade', poder: 'TEMPESTADE DE CÓDIGO', dica: 'FUJA DOS RAIOS E DOS METEOROS', queda: 'O CÓDIGO FOI QUEBRADO!', boca: { laser: [10, 95] } };
const nucleoL = e => CHEFES.leviata.boca.laser;
Object.assign(ATAQUES, {
  espada: { p: 32, dur: 50, anim: t => t < 0 ? 'espada_a' : t < 28 ? 'espada_b' : 'idle', age(e, P, dx, dy, t) {
    if (t < -8) mira(e, dx, dy, .8); if (t < 0) junta(e, -40, 110, '#5aff8c', 24);
    if (t === 0) { Som.toca('laser'); Som.toca('vento'); treme(4); } const a = bocaC(e, 'espada_b')[0];
    if (t >= 0 && t < 9) { e.x += e.dir * 3; if (!e.acertou) e.acertou = atinge(e, 17, 6, a + 14, 16); solta(2, e.x + e.dir * rnd(40, a), e.y, rnd(20, 60), VERDES, 2, 3); }
    if (t === 4 && e.forca > 1) J.proj.push({ tipo: 'meia', x: e.x + e.dir * a, y: e.y, z: 0, vx: e.dir * 4.4, cor: '#3cdc6e', dano: 12, t: 0 }); } },
  foice: { p: 40, dur: 74, anim: t => t < 0 ? 'foice_a' : t < 44 ? 'foice_b' : 'idle', age(e, P, dx, dy, t) {      // a foice racha o chao numa fila de luz dourada
    if (t < -12) mira(e, dx, dy, .8); if (t < 0) { junta(e, 20, 126, '#ffd65a', 26); e.linha = t > -20; }
    const a = bocaC(e, 'foice_b')[0]; if (t === 0) { e.linha = false; Som.toca('forte'); Som.toca('grande'); treme(9); solta(16, e.x + e.dir * a * .8, e.y, 0, ['#ffd65a', '#fff', '#ffb03c'], 3, 3); atinge(e, 18, 0, a + 12, 16); for (let i = 0; i < 6; i++) for (let s = 0; s < (e.forca > 2 ? 3 : 1); s++) coluna(e.x + e.dir * (a + 16 + i * 32), e.y + [0, -24, 24][s], '#ffc83c', 10 + i * 7, 14, 15); } } },
  pisa: { p: 34, dur: 58, anim: t => t < 0 ? 'pisa' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { mira(e, dx, dy, .5); e.x += e.dir * .5; } if (t === 0) { choque(e.x + e.dir * 40, e.y, 2.7, 12); solta(20, e.x + e.dir * 40, e.y, 0, ['#ffd65a', '#5aff8c', '#8a7a98'], 3.4, 3); if (Math.abs(dx) < 74 && Math.abs(dy) < 18 && P.z < 26) machuca(17, Math.sign(dx) || 1, true); }
    if (t === 24 && e.forca > 1) choque(e.x - e.dir * 30, e.y, 2.2, 10); } },
  maos: { p: 30, dur: 76, anim: t => t < 58 ? 'maos' : 'idle', age(e, P, dx, dy, t) {
    const [bx, bz] = bocaC(e, 'maos'); if (t < 0) { mira(e, dx, dy, .8); junta(e, bx, bz, '#5aff8c', 24); }
    if (t >= 0 && t < 54 && t % 9 === 0) { Som.toca('energia'); const d = Math.max(60, Math.abs(dx)) / 3.8; pena(e, e.x + e.dir * Math.min(bx, Math.max(20, Math.abs(dx) - 20)), Math.min(70, bz), e.dir * 3.8, lim(dy / d, -1.2, 1.2) + (t / 9 % 3 - 1) * .55, '#5aff8c'); } } },
  barragem6: { p: 54, dur: 120, anim: t => t < 96 ? 'laser' : 'idle', age(e, P, dx, dy, t) {      // laser do nucleo e lasers vermelhos das patas
    if (t < -18) mira(e, dx, dy, .9); if (t < 0) { e.linha = t > -20; junta(e, ...nucleoL(e), '#ffd65a', 40); }
    if (t === 0) { e.linha = false; Som.toca('laser'); treme(7); }
    if (t >= 0 && t < 60) { const b = raioReto(e, 'laser', t, { h: 8, cor: '#d8e83c', k: (60 - t) / 8 }); J.tremor = Math.max(J.tremor, 3); atinge(e, 17, nucleoL(e)[0] - 10, b + 16, 13, 99); }
    if (t >= 0 && t < 84 && t % (e.forca > 1 ? 9 : 13) === 0) { const perto = t % 2 === 0, x = perto ? P.x + rnd(-20, 20) : J.cam + rnd(20, VW - 20), y = perto ? P.y : rnd(RUA_MIN, RUA_MAX), s = Math.sign(x - e.x) || 1; J.proj.push({ tipo: 'feixe6', x: lim(x, J.cam + 10, J.cam + VW - 10), y: lim(y, RUA_MIN, RUA_MAX), z: 0, ox: e.x + s * rnd(28, 60), oy: e.y - 44, aviso: 32, dano: 11, t: 0 }); Som.toca('tecla'); } } },
  tempestade: { esp: true, p: 84, dur: 350, anim: t => t < 312 ? 'especial' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { e.x += (J.cam + VW / 2 - e.x) * .05; e.y += (160 - e.y) * .05; junta(e, 0, 80, '#5aff8c', 60); junta(e, 0, 80, '#ffd65a', 84); return; }
    if (t === 0) { J.clarao = 14; treme(12, 6); Som.toca('grande'); } const n = e.forca > 2 ? 17 : 23;
    if (t < 290 && t % n === 0) { const ouro = t / n % 2; Som.toca('carrega'); coluna(P.x, P.y, ouro ? '#ffc83c' : '#5aff8c', 32, 14, 15); for (let i = 0; i < 1 + e.forca; i++) coluna(J.cam + rnd(16, VW - 16), rnd(RUA_MIN, RUA_MAX), i % 2 ? '#ffc83c' : '#5aff8c', 32, 13, 14); }
    if (t > 40 && t < 290 && t % 31 === 0) { Som.toca('foguete'); J.proj.push({ tipo: 'meteoro', x: lim(P.x + rnd(-70, 70), J.cam + 14, J.cam + VW - 14), y: lim(P.y + rnd(-22, 22), RUA_MIN, RUA_MAX), z: 230, lado: Math.random() < .5 ? 1 : -1, cor: t % 2 ? '#ffc83c' : '#5aff8c', dano: 15, t: 0 }); } } },
});
function projDigital(p, P) {
  if (p.tipo === 'feixe6') { if (p.t === p.aviso) { Som.toca('laser'); solta(7, p.x, p.y, 1, ['#ff304a', '#fff', '#ffb03c'], 2.6, 3); if (Math.abs(P.x - p.x) < 15 && Math.abs(P.y - p.y) < 9 && P.z < 30) machuca(p.dano, P.x < p.x ? -1 : 1, true); quebraEm(p.x, p.y, 12, 10); } if (p.t > p.aviso + 11) p.fim = true; return; }
  p.z -= 4.2; if (p.t % 2) J.part.push({ x: p.x - p.lado * p.z * .45, y: p.y, z: p.z, vx: 0, vy: 0, vz: .4, g: 0, c: sorteia([p.cor, '#fff']), t: 14, tam: 3 });
  if (p.z <= 0) { p.fim = true; explosao(p.x, p.y, 4, 1.2); solta(10, p.x, p.y, 2, [p.cor, '#fff'], 3, 3); if (Math.abs(P.x - p.x) < 28 && Math.abs(P.y - p.y) < 14 && P.z < 26) machuca(p.dano, P.x < p.x ? -1 : 1, true); quebraEm(p.x, p.y, 20, 14); }
}
function desenhaProjDigital(p) {
  const x = p.x - J.cam;
  if (p.tipo === 'feixe6') {
    const ox = p.ox - J.cam, on = p.t >= p.aviso, w = on ? 5 * (1 - (p.t - p.aviso) / 12) + 1 : 1, n = Math.ceil(Math.max(Math.abs(x - ox), Math.abs(p.y - p.oy)) / 2);
    if (!on) desenhaAnel({ x: p.x, y: p.y, z: 0, r: 6 + (p.aviso - p.t) * .4, c: p.t % 6 < 3 ? '#fff' : '#ff304a', chao: true });
    for (const [k, c] of on ? [[2, '#ff304a'], [.8, '#fff']] : [[1, '#ff304a']]) for (let i = 0; i < n; i++) { if (!on && i % 4 > 1) continue; const u = i / n; ret(ox + (x - ox) * u - w * k / 2, p.oy + (p.y - p.oy) * u - w * k / 2, Math.max(1, w * k), Math.max(2, w * k), c); } return;
  }
  const k = 1 - p.z / 230; elipse(x, p.y, 6 + 12 * k, 2 + 3 * k | 0, J.t % 6 < 3 ? p.cor : 'rgba(255,255,255,.5)'); const mx = x - p.lado * p.z * .45, y = p.y - p.z;
  for (let i = 7; i >= 0; i--) elipse(mx - p.lado * i * 3, y - i * 6, Math.max(1, 7 - i), Math.max(1, 7 - i), p.cor); energia(mx, y, 8, p.cor);
}
function ceuDeCodigo(e) {      // o redemoinho da tempestade
  const t = e.t, k = lim(t / 60, 0, 1) * lim((ATAQUES.tempestade.p * lento(e) + 330 - t) / 30, 0, 1); if (k <= 0) return;
  for (let b = 0; b < 4; b++) for (let i = 0; i < 74; i++) { const r = 6 + i * 2.4 * k, a = b * 1.57 + i * .075 - J.t * .07, w = 2 + i / 16; ret(192 + Math.cos(a) * r, 24 + Math.sin(a) * r * .2, w, 2, i < 14 ? '#fff' : i % 7 === 0 ? '#ffc83c' : i % 3 ? '#3cdc6e' : '#8cffa8'); }
}

// ---------- o Overlord cai de joelhos, o peito abre e a luz verde puxa o heroi para dentro
function ajoelha(e, P) {
  const cx = e.x + e.dir * PEITO[0], cz = PEITO[1]; e.alfa = 1; e.z = Math.max(0, e.z - 2.4);
  if (e.t < 70) { if (e.t % 13 === 0) explosao(e.x + rnd(-34, 34), e.y + 2, rnd(10, 90), .8); return; }
  if (e.t === 70) { treme(10); Som.toca('tremor'); Som.toca('forte'); solta(20, e.x, e.y, 0, POEIRA, 3, 3); e.dir = P.x > e.x ? 1 : -1; }
  if (e.t === 104) { Som.toca('oculos'); Som.toca('hack'); avisa('O PEITO DELE ABRIU', 'TEM UMA LUZ VERDE LÁ DENTRO', '#8cffa8', 70); }
  e.luz = lim((e.t - 104) / 60, 0, 1); if (e.luz) J.part.push({ x: cx + rnd(-80, 80), y: e.y + 1, z: cz + rnd(-40, 50), vx: 0, vy: 0, vz: 0, g: 0, c: sorteia(VERDES), t: 8, tam: 2 });
  if (e.t === 186 && P.est !== 'puxado') { if (P.hp <= 0 || P.est !== 'livre' || P.z > 0) { e.t--; return; } soltaPreso(P); P.corre = false; P.vx = 0; muda(P, 'puxado'); P.de = [P.x, P.y]; P.dir = cx > P.x ? 1 : -1; Som.toca('vento'); Som.toca('foguete'); flutua('ELE TE PEGOU!', P.x, P.y, 84, '#8cffa8', 70); }
  if (P.est === 'puxado') {
    P.inv = 5; const k = lim(P.t / 78, 0, 1), u = k * k * (3 - 2 * k), so = Math.sin(k * 3.14) * 34; P.x = P.de[0] + (cx - P.de[0]) * u; P.y = P.de[1] + (e.y + 2 - P.de[1]) * u; P.z = cz * u + so * (1 - u); P.tam = 1 - Math.max(0, k - .45) * 1.7; J.tremor = Math.max(J.tremor, 2); if (P.t % 8 === 0) Som.toca('tecla');
    J.verde = lim((P.t - 60) / 40, 0, 1); if (P.t === 78) { Som.toca('grande'); treme(8); } if (P.t > 118) entraNoOverlord();
  }
}
const PEITO = [8, 53];
function entraNoOverlord() { proximaFase(); time().forEach((P, i) => { muda(P, 'pulo'); Object.assign(P, { x: 110 + i * 34, z: 190 + i * 26, vz: 0, vx: 0, ar: null, bateu: new Map(), inv: 120 }); }); J.verde = 1; Som.toca('poder'); }
function desenhaPuxado(P) {
  const x = P.x - J.cam, y = P.y - P.z - 26, k = Math.max(.12, P.tam ?? 1), e = J.inimigos.find(o => o.est === 'ajoelha');
  if (e) {      // o feixe verde que agarra o heroi: cinco fios torcidos e a mao de luz em volta dele
    const cx = e.x + e.dir * PEITO[0] - J.cam, cy = e.y - e.z - PEITO[1], n = Math.max(2, Math.ceil(Math.hypot(x - cx, y - cy) / 3)), chega = lim(P.t / 14, 0, 1);
    for (let f = 0; f < 5; f++) for (let i = 0; i <= n * chega; i++) { const u = i / n, o = Math.sin(u * 7 + J.t * .35 + f * 1.26) * (4 + 11 * u) * k; ret(cx + (x - cx) * u - 1, cy + (y - cy) * u + o - 1, 3, 3, f === 2 ? '#fff' : f % 2 ? '#3cdc6e' : '#8cffa8'); }
    for (let i = 0; i < 26; i++) { const a = i * .2417 + J.t * .2; ret(x + Math.cos(a) * 25 * k - 1, y + Math.sin(a) * 31 * k - 1, 3, 3, i % 4 ? '#3cdc6e' : '#fff'); }
  }
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(P.t * .16 * P.dir); g.scale(k, k); sprite(P.pers, P.t % 20 < 10 ? 'voando' : 'dor', 0, 0, 26, P.dir); g.restore();
}
function luzDoPeito(e, x, y, [c1, c2, c3] = ['#1e8c46', '#3cdc6e', '#8cffa8']) {
  if (!e.luz) return; const cx = x + e.dir * PEITO[0], cy = y - PEITO[1], b = 1 + Math.sin(J.t * .3) * .1, k = e.luz * b;
  for (let i = 0; i < 12; i++) { const a = i * .5236 + J.t * .012, l = (i % 2 ? 90 : 60) * k; g.globalAlpha = .3; for (let r = 6; r < l; r += 3) ret(cx + Math.cos(a) * r - 1, cy + Math.sin(a) * r - 1, 3, 3, i % 3 ? c2 : c3); }
  for (const [r, c, al] of [[26, c1, .3], [18, c2, .45], [11, c3, 1], [6, '#fff', 1]]) { g.globalAlpha = al; elipse(cx, cy, Math.max(1, Math.round(r * k)), Math.max(1, Math.round(r * k)), c); } g.globalAlpha = 1;
}
function telaVerde() {      // passagem para dentro do codigo
  const k = J.verde || 0; if (!k || !['jogo', 'pausa'].includes(J.cena)) return; g.globalAlpha = k; ret(0, 0, VW, VH, '#062414');
  for (let c = 0; c < 48; c++) { const v = 3 + c * 37 % 5, y0 = (J.t * v + c * 71) % 300 - 60; for (let j = 0; j < 9; j++) ret(c * 8 + 2, y0 - j * 8, 5 - (c + j) % 3, 5, j ? j < 4 ? '#3cdc6e' : '#1e8c46' : '#fff'); } g.globalAlpha = 1;
}

// ---------- a fase
Som.TEMAS.codigo = { bpm: 152, baixo: [36, 0, 36, 48, 36, 0, 39, 0, 36, 0, 36, 48, 43, 0, 42, 41], muda: [0, 3, -2, 5], solo: [72, 0, 75, 0, 79, 0, 84, 0, 0, 82, 0, 79, 0, 75, 0, 0, 72, 0, 74, 0, 75, 0, 79, 0, 0, 0, 78, 0, 74, 0, 0, 0] };
CHEGADA.leviata = 'O CÓDIGO ESTÁ TOMANDO FORMA'; PREMIOS.push([]);
FASES.push({ nome: 'DENTRO DO CODE.EXE', sub: 'O NÚCLEO DO OVERLORD', cor: '#8cffa8', larg: 2700, chefe: 'leviata', musica: 'codigo', ondas: [
  [60, [['wisp', 'wisp'], ['fera', 'wisp'], ['fera', 'fera']]],
  [480, [['serpente', 'fera'], ['glitch', 'wisp', 'glitch'], ['wisp', 'wisp', 'fera']]],
  [920, [['golem', 'wisp'], ['fantasma', 'fera'], ['glitch', 'glitch', 'serpente']], null, ['SETOR DO FIREWALL', 'ELES SÃO O CÓDIGO VIVO']],
  [1380, [['fantasma', 'glitch'], ['serpente', 'serpente', 'fera'], ['golem', 'wisp', 'wisp']]],
  [1850, [['golem', 'fantasma'], ['glitch', 'fera', 'fera'], ['serpente', 'wisp', 'fantasma'], ['golem', 'glitch', 'fera']], null, ['O NÚCLEO ESTÁ PERTO', 'NÃO DEIXE O CÓDIGO SE REFAZER']]],
  quebra: [[230, 'caixa', 160, 'pilha'], [410, 'explosivo', 188, ''], [640, 'tambor', 158, 'coxinha'], [850, 'caixa', 198, 'pilha'], [1080, 'explosivo', 166, ''], [1110, 'explosivo', 174, ''], [1300, 'tambor', 198, 'acai'], [1560, 'caixa', 158, 'coxinha'], [1780, 'explosivo', 190, ''], [2010, 'caixa', 200, 'pilha'], [2200, 'tambor', 160, 'acai'], [2290, 'caixa', 196, 'acai']] });
const COR_DADO = { caixa: ['#123a5a', '#2a7a9a', '#78e2ff'], tambor: ['#0e3a22', '#2a9a58', '#8cffa8'], explosivo: ['#4a1020', '#b02a3c', '#ff8a7a'] };
function desenhaDado(q, x, y) {      // dentro do codigo, caixote e tambor sao blocos de dados
  const [a, b, c] = COR_DADO[q.tipo]; if (q.q) { for (let i = 0; i < 6; i++) ret(x - 14 + i * 5, y - 2 - (i * 7 % 4), 4, 3, i % 2 ? b : a); return; }
  const f = q.tipo === 'explosivo' && J.t % 40 < 10; ret(x - 13, y - 24, 26, 25, c); ret(x - 12, y - 23, 24, 23, a); for (let i = 0; i < 5; i++) ret(x - 9, y - 20 + i * 4, 5 + (i * 7 + (J.t >> 4)) % 13, 2, b);
  ret(x - 13, y - 25, 26, 1, c); for (let i = 0; i < 6; i++) ret(x - 13 + i, y - 25 - i, 26, 1, i === 5 ? c : b); if (f) { ret(x - 1, y - 19, 3, 9, '#fff'); ret(x - 1, y - 8, 3, 3, '#fff'); }
}
CENAS.push({ carros: [], cena: [['servidor', 40], ['fw1', 150], ['escada', 250], ['blocos', 520], ['servidor2', 640], ['cristal', 760], ['fw2', 860], ['servidor', 980], ['blocos', 1090], ['fw1', 1230], ['fw1', 1320], ['escada', 1430, 1], ['servidor2', 1690], ['cristal', 1790], ['fw2', 1880], ['blocos', 1990], ['servidor', 2120], ['fw2', 2240], ['cristal', 2560]], anima: cam => {
  for (let i = 0; i < 26; i++) { const v = 1 + i * 37 % 5 * .4, x = ((i * 47 - cam * .35) % (VW + 20) + VW + 20) % (VW + 20) - 10, y0 = (J.t * v + i * 61) % 230 - 40; for (let j = 0; j < 7; j++) { const y = y0 - j * 7; if (y < 132) ret(x, y, 1 + (i + j) % 3, 4, j ? j < 3 ? '#3cdc6e' : '#1e6e46' : '#d2ffdc'); } }
  for (let i = 0; i < 7; i++) { const s = 5 + i % 3 * 2, x = ((i * 83 - cam * .5) % (VW + 40) + VW + 40) % (VW + 40) - 20, y = 22 + i * 31 % 74 + Math.sin(J.t * .03 + i) * 5; ret(x - 1, y - 1, s + 2, s + 2, '#5ac8dc'); ret(x, y, s, s, '#123a5a'); ret(x + 1, y + 1, 2, 1, '#8cf0ff'); }
  for (const x0 of [120, 420]) for (let k = 0; k < 6; k++) { const s = x0 + k * 600 - cam; if (s > -80 && s < VW) for (let i = 0; i < 9; i++) ret(s + (J.t * (1 + i % 3) + i * 29) % 66, 152 + i * 7, 7, 1, i % 3 ? '#8cffa8' : '#fff'); }      // dados correndo nas pontes do piso
  solDigital();
} });
