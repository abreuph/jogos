// PH: laserzinho simples de um olho (L) e o especial FARMAR AURA (I): a tela trava, a musica toca, ele fica de frente farmando aura e, quando ela enche, a propria aura explode e pega a tela inteira.
'use strict';
const COR_AURA = ['#ffd65a', '#b45aff', '#ff5a3c', '#5ad0ff'], BATIDA = 28;      // BATIDA: quadros por tempo da musica, igual ao tema 'aura' (128,57 por minuto)
Som.TEMAS.aura = { bpm: 3600 / BATIDA, direto: true, bumbo: [0, 8, 11], caixa: [3, 6, 12, 14], sino: [3, 6, 11, 14], baixo: [33, 0, 0, 33, 0, 0, 36, 0, 33, 0, 0, 31, 0, 0, 28, 0], muda: [0, 0, 3, -2],
  solo: [69, 0, 0, 72, 0, 0, 69, 0, 76, 0, 0, 74, 0, 72, 0, 0, 69, 0, 0, 72, 0, 0, 74, 0, 72, 0, 0, 67, 0, 64, 0, 0] };
const AURA = { rapido: BATIDA * 4, carga: BATIDA * 7, solta: BATIDA * 8, tudo: BATIDA * 8 + 40, fim: BATIDA * 8 + 76 };      // farma, farma mais rapido, junta o poder, a aura explode, a tela toda explode

// ---------- L: laser de um olho so. Com a Lente de Rubi sao dois, e atravessam
const olhoPH = P => [P.x + P.dir * 8, P.y - P.z - 46];
function atualizaPHolho(P) {
  P.volta = (P.volta || []).map(t => t - 1); while (P.volta[0] <= 0) { P.volta.shift(); if (P.crocs < P.arma) { P.crocs++; Som.toca('pega'); } }
  if (P.feixe && --P.feixe.t <= 0) P.feixe = null;
}
function laserSimples(P) {
  P.volta = [...(P.volta || []), 80].sort((a, b) => a - b); Som.toca('laser'); treme(1); const rubi = P.pod.lente, [ox] = olhoPH(P), borda = P.dir > 0 ? J.cam + VW : J.cam;
  const l = alvosNaTela().filter(e => (e.x - ox) * P.dir > -6 && Math.abs(e.y - P.y) < 13 + (e.prof || 0) && e.z < 60).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x)), acerta = rubi ? l : l.slice(0, 1), fim = !rubi && l.length ? l[0].x : borda;
  P.feixe = { t: 9, fim, z: l.length ? l[0].z + Math.min(40, l[0].alt * .6) : 46, rubi };
  for (const e of acerta) { const z = e.z + Math.min(40, e.alt * .6); fere(e, { dano: rubi ? 16 : 11, emp: 1.2, dir: P.dir, atordoa: 22, peso: 12, energia: .5 }, e.x - P.dir * e.larg * .5, z); solta(5, e.x - P.dir * e.larg * .5, e.y + 1, z, ['#fff', '#ff5a5a'], 2, 2); }
  if (!l.length || rubi) quebraEm(P.x + P.dir * 60, P.y, 60, 12);
}
function desenhaFeixe() {
  const P = J.ph, F = P && P.pers === 'ph' && P.feixe; if (!F || P.est === 'aura') return; const [wx, oy] = olhoPH(P), ex = Math.round(wx - J.cam), n = Math.max(4, Math.abs(F.fim - wx)), m = (P.y - F.z - oy) / n, k = F.t > 3 ? 1 : 0;
  for (const dy of F.rubi ? [-2, 2] : [0]) for (let i = 0; i < n; i += 2) { const x = ex + (P.dir > 0 ? i : -i - 2), y = Math.round(oy + m * i + dy); if (k) ret(x, y - 1, 2, 3, '#ff3c28'); ret(x, y, 2, 1, k ? '#fff' : '#ff8a7a'); }
  elipse(ex, oy, 2, 2, '#fff');
}

// ---------- I: farmar aura
const AURA_TOTAL = 1000000;
function farmaAura() {
  const P = J.ph; if (P.en < custoLaser()) { flutua('SEM ENERGIA', P.x, P.y, 66, '#46ecff', 40); Som.toca('nega'); return; }
  P.en -= custoLaser(); muda(P, 'aura'); Object.assign(P, { pontos: 0, temaAntes: Som.tema, feixe: null, pegos: null }); Som.musica('aura'); comecaTrava();
}
function acabaAura(P) { if (Som.tema === 'aura') Som.musica(P.temaAntes || null); P.temaAntes = P.pegos = null; }
const poderAura = t => lim(t / AURA.carga, 0, 1) ** 2;      // de 0 a 1: o quanto a aura ja cresceu
function estadoAura(P) {
  const t = P.t, k = poderAura(t); P.inv = 4; P.pontos = Math.round(AURA_TOTAL * k / 1000) * 1000;
  if (t < AURA.solta) {
    for (let i = 0; i < (t < AURA.rapido ? 1 : 2); i++) { const a = rnd(0, 6.28), d = rnd(30, 60 + 60 * k); J.part.push({ x: P.x + Math.cos(a) * d, y: P.y - .5, z: 30 + Math.sin(a) * d * .7, vx: -Math.cos(a) * d / 16, vy: 0, vz: -Math.sin(a) * d * .7 / 16, g: 0, c: sorteia(COR_AURA), t: 15, tam: 2 }); }
    if (t % 5 === 0) J.part.push({ x: P.x + rnd(-60, 60) * (.4 + k), y: P.y + rnd(-6, 6), z: 0, vx: 0, vy: 0, vz: rnd(.6, 1.4 + k), g: 0, c: sorteia(['#8a7a98', '#5a4c68']), t: 40, tam: 2 });      // pedrinhas sobem do chao
    const passo = t < AURA.rapido ? BATIDA : BATIDA / 2; if (t && t < AURA.carga && t % passo === 0) { const lado = t / passo % 2 ? 1 : -1; flutua('+AURA', P.x + lado * 24, P.y, 62, COR_AURA[0], 26); Som.toca('pega'); }
    if (t % BATIDA === 0 && t) { treme(2 + 4 * k | 0, 3); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 8, v: 4 + 3 * k, t: 16, c: COR_AURA[(t / BATIDA | 0) & 3], chao: true }); }
    if (t === AURA.carga) { J.clarao = 6; Som.toca('carrega'); Som.toca('energia'); } if (t >= AURA.carga) J.tremor = Math.max(J.tremor, 4);
    return;
  }
  const u = t - AURA.solta, r = raioAura(P, t), tudo = t === AURA.tudo;
  if (!u) { P.pegos = new Map(); J.clarao = 14; treme(12, 8); Som.toca('grande'); Som.toca('poder'); J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo)); solta(24, P.x, P.y, 2, ['#8a7a98', '#5a4c68'], 3, 3); }
  if (t < AURA.fim - 20) J.tremor = Math.max(J.tremor, 5);
  if (t <= AURA.tudo) {
    if (u % 5 === 0 && !tudo) { Som.toca('explode'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: r + 4, v: 9, t: 14, c: COR_AURA[u / 5 & 3], chao: true }); for (const s of [-1, 1]) { const x = P.x + s * r, y = rnd(RUA_MIN + 4, RUA_MIN + 58); if (Math.abs(x - J.cam - VW / 2) < VW / 2) { explosao(x, y, 8, 1); solta(6, x, y, 16, COR_AURA, 3, 3); } for (const l of [158, 180, 202]) quebraEm(x, l, 24, 12); } }
    if (tudo) { J.clarao = 16; treme(14, 8); Som.toca('grande'); Som.toca('energia'); for (let x = 20; x < VW; x += 40) for (const y of [158, 180, 202]) quebraEm(J.cam + x, y, 20, 12); for (let i = 0; i < 9; i++) explosao(J.cam + 20 + i * 43, RUA_MIN + 6 + i * 23 % 52, 10, 1.3); }
    // cada robo explode quando a aura chega nele; o chefe leva tres pancadas, a ultima com a tela toda
    for (const e of alvos()) {
      if (!naTela(e, 90) || !tudo && Math.abs(e.x - P.x) > r) continue; const c = P.pegos.get(e) || { n: 0, t: -99 }; if (!tudo && (c.n >= (e.chefe ? 2 : 1) || t - c.t < 14)) continue;
      const n = tudo && e.chefe ? 3 - c.n : 1; P.pegos.set(e, { n: c.n + n, t }); const vai = !e.chefe || tudo; explosao(e.x, e.y + 1, 14, vai ? 1.4 : 1); solta(10, e.x, e.y + 1, 24, COR_AURA, 3, 3);
      fere(e, { dano: e.chefe ? (P.pod.lente ? 30 : 20) * n : 999, emp: vai ? 3 : 0, sobe: vai ? 5 : 0, cai: vai, dir: Math.sign(e.x - P.x) || 1, peso: vai ? 60 : 0, forte: true, energia: 0, semPausa: true, segura: !vai }, e.x, e.z + 26);
    }
  }
  if (t > AURA.fim) { acabaAura(P); muda(P, 'livre'); P.inv = 40; Entrada.limpa(); }
}
const raioAura = (P, t) => { const x = P.x - J.cam, u = lim((t - AURA.solta) / (AURA.tudo - AURA.solta), 0, 1); return 20 + (Math.max(x, VW - x) + 40) * u * u; };      // ate onde a explosao ja chegou
// os bracos comecam devagar e vao acelerando sem parar: de uma volta por segundo ate uma a cada 5 passos
const VOLTA0 = 1 / 60, VOLTA1 = 1 / 5, voltasAura = t => { const r = VOLTA1 / VOLTA0; return VOLTA0 * AURA.carga / Math.log(r) * (r ** (t / AURA.carga) - 1); };
function quadroAura(P) {      // sempre de frente para quem joga
  const t = P.t; if (t >= AURA.solta) return ['solta', t / 4, 1]; if (t >= AURA.carga) return ['carga', t / 3, 1];
  return ['aura', voltasAura(t) * 12, 1];
}
// a aura em volta dele: chama que sobe e cresce com o poder. Vem atras do heroi
function auraAtras(P, x, y, a, q) {
  const t = P.t, p = poderAura(t), k = lim(t / 30, 0, 1) * lim((AURA.fim - t) / 20, 0, 1), pulsa = 1 - (t % BATIDA) / BATIDA, c = COR_AURA[(t / BATIDA | 0) & 3]; if (!k) return; const m = .8 + p * .9;
  g.globalAlpha = .3 * k; elipse(x, P.y, (34 + pulsa * 8) * m, (7 + pulsa * 2) * m, c); g.globalAlpha = .2 * k; elipse(x, y - 30 * m, (26 + pulsa * 5) * m, (40 + pulsa * 5) * m, c); g.globalAlpha = .26 * k; elipse(x, y - 30, (19 + pulsa * 3) * m, (34 + pulsa * 3) * m, '#fff2b0');
  const n = Math.round(9 + p * 14); for (let i = 0; i < n; i++) { const alt = 58 + p * 60, u = (t * (1.6 + p * 1.6) + i * 31) % alt, d = (i - (n - 1) / 2) * 4.6, h = Math.max(4, 18 + p * 10 - Math.abs(d) * .32); g.globalAlpha = (1 - u / alt) * .75 * k; ret(x + d + Math.sin(t / 7 + i) * 2, y - 6 - u - h, 2, h, i % 2 ? c : COR_AURA[0]); }
  if (p > .4 && t < AURA.solta && t % 6 < 3) { g.globalAlpha = 1; for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, bx = x + s * rnd(18, 34); faisca(bx, y - rnd(10, 60), bx + s * rnd(4, 14), y - rnd(0, 40), 1, '#fff'); } }
  if (t > AURA.rapido && t < AURA.carga) for (const v of [2, 1]) sprite('ph', 'aura', voltasAura(t - v) * 12, x, y, 1, { alfa: .5 });      // rastro dos bracos quando fica muito rapido
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2]]) sprite('ph', a, q, x + dx, y + dy, 1, { alfa: .55 * k, branco: true }); g.globalAlpha = 1;
}
function faisca(x0, y0, x1, y1, esp, cor, treme = 5) {      // raio quebrado entre dois pontos
  const n = Math.max(3, Math.hypot(x1 - x0, y1 - y0) / 12 | 0); let px = x0, py = y0;
  for (let i = 1; i <= n; i++) { const u = i / n, f = i === n ? 0 : 1, qx = x0 + (x1 - x0) * u + rnd(-treme, treme) * f, qy = y0 + (y1 - y0) * u + rnd(-2, 2) * f, l = Math.max(Math.abs(qx - px), Math.abs(qy - py), 1); for (let j = 0; j < l; j++) ret(px + (qx - px) * j / l - esp / 2, py + (qy - py) * j / l, esp, 1.5, cor); px = qx; py = qy; }
}
function desenhaAura() {      // a aura explodindo e o placar da aura
  const P = J.ph; if (!P || P.est !== 'aura' || P.t < 8) return; const t = P.t, x = Math.round(P.x - J.cam), y = P.y - P.z;
  if (t >= AURA.solta) {
    const r = raioAura(P, t), k = lim((AURA.fim - 6 - t) / 26, 0, 1), cy = y - 28;
    if (t < AURA.tudo + 6) {      // a cupula de luz cresce ate cobrir a tela
      const b = lim((AURA.tudo + 6 - t) / 6, 0, 1); for (const [m, c, a] of [[1, '#b45aff', .2], [.86, '#ff5a3c', .2], [.7, '#ffb03c', .24], [.5, '#ffe27a', .28]]) { g.globalAlpha = a * b; elipse(x, cy, r * m, r * m * .8, c); }
      g.globalAlpha = b; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + t * .05, q = r * rnd(.75, 1.05); faisca(x + Math.cos(a) * 24, cy + Math.sin(a) * 26, x + Math.cos(a) * q, cy + Math.sin(a) * q * .8, i % 2 ? 2 : 1, i % 2 ? '#ffe27a' : '#fff', 6); } g.globalAlpha = 1;
      sprite('ph', 'solta', t / 4, x, y, 1);      // ele continua aparecendo no meio da luz
    }
    if (k > 0) centro('PODER TOTAL!', 62, t % 8 < 4 ? '#ffd65a' : '#fff', 3); return;
  }
  const s = 'AURA ' + milhar(P.pontos), w = 172, bx = 192 - w / 2, k = poderAura(t); ret(bx, 56, w, 30, 'rgba(18,8,28,.82)'); ret(bx, 56, w, 1, COR_AURA[0]); ret(bx, 85, w, 1, COR_AURA[0]);
  centro(s, 60, t % (BATIDA / 2) < 5 ? '#fff' : '#ffd65a', 2); ret(bx + 8, 78, w - 16, 4, '#3a2450'); ret(bx + 8, 78, (w - 16) * k, 4, k > .98 ? '#fff' : COR_AURA[(t / 6 | 0) % 2 ? 0 : 2]);
}
