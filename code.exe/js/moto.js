// Especial do Gabriel: assobia, a tela trava, ele anda de moto a vontade; no fim ela ataca todo mundo sozinha e explode.
'use strict';
function chamaMoto() {
  const P = J.ph;
  if (P.en < custoLaser()) { flutua('SEM ENERGIA', P.x, P.y, 66, '#46ecff', 40); Som.toca('nega'); return; }
  P.en -= custoLaser(); muda(P, 'assobia'); Som.toca('assobio'); comecaTrava();
  J.motos.push({ x: P.dir > 0 ? J.cam - 70 : J.cam + VW + 70, y: P.y - 1, dir: P.dir, chega: true, t: 0 });
}
function atropela(P, alc, d) {
  let bateu = false;
  for (const e of alvos()) {
    const chefe = e.chefe;
    if ((P.ultimo.get(e) || 0) > P.t || Math.abs(e.x - P.x) > alc + e.larg || Math.abs(e.y - P.y) > 15 + (e.prof || 0) || e.z > 62) continue;
    P.ultimo.set(e, P.t + (chefe ? 46 : 30)); bateu = true;
    fere(e, { emp: 4.4, sobe: 3.6, cai: true, peso: 34, forte: true, energia: 0, dir: Math.sign(e.x - P.x) || P.dir, ...d, dano: d.dano * (chefe ? .7 : 1) }, e.x, e.z + 26);
  }
  quebraEm(P.x, P.y, alc, 15); return bateu;
}
function estadoMoto(P, lr, ud) {
  P.inv = 2;
  if (P.est === 'assobia') {
    const m = J.motos.find(q => q.chega); if (!m) { muda(P, 'livre'); return; }
    m.x += Math.sign(P.x - m.x) * 9;
    if (Math.abs(P.x - m.x) < 10) { m.fim = true; muda(P, 'moto'); P.vx = P.dir * 3; P.resta = P.pod.lente ? 340 : 230; P.truque = null; P.ultimo = new Map(); Entrada.limpa(); solta(10, P.x, P.y, 2, ['#8a7a98', '#c8b8d0'], 2); }
    return;
  }
  const max = P.pod.lente ? 5.4 : 4.3; P.resta--;
  if (P.t % 5 === 0) Som.toca('motor');
  if (P.truque) { P.truqueT--; if (P.truqueT <= 0) { if (P.truque === 'pau') { P.dir = -P.dir; P.vx = P.dir * 2.5; } P.truque = null; } }
  else if (Entrada.quer('soco')) { P.truque = 'empina'; P.truqueT = 30; P.vx = P.dir * (max + 1.4); P.ultimo.clear(); Som.toca('vento'); }
  else if (Entrada.quer('chute')) { P.truque = 'pau'; P.truqueT = 26; P.ultimo.clear(); Som.toca('derrapa'); }
  else if (lr && lr !== P.dir) { P.dir = lr; Som.toca('derrapa'); solta(6, P.x, P.y, 1, ['#8a7a98', '#c8b8d0'], 2); }
  const alvo = P.truque === 'pau' ? 0 : P.dir * max * (P.truque ? 1.3 : 1);
  P.vx += lim(alvo - P.vx, -.42, .42); P.x += P.vx; P.y += ud * 1.7;
  // nas bordas da tela ele da meia-volta sozinho quando ha luta
  if (J.luta && !P.truque && ((P.x < J.cam + 24 && P.dir < 0 && lr >= 0) || (P.x > J.cam + VW - 24 && P.dir > 0 && lr <= 0))) { P.dir = -P.dir; P.vx = P.dir * 2; Som.toca('derrapa'); solta(8, P.x, P.y, 1, ['#8a7a98', '#c8b8d0'], 2); }
  if (P.truque === 'pau') { atropela(P, 42, { dano: 15, sobe: 4 }); solta(2, P.x + rnd(-30, 30), P.y + 3, 1, ['#c8b8d0', '#8a7a98', '#ffb03c'], 1.6, 3); }
  else if (P.truque) atropela(P, 32, { dano: 22, sobe: 5 });
  else atropela(P, 26, { dano: 12 });
  if (P.pod.lente && P.t % 2) J.part.push({ bola: rnd(4, 7), x: P.x - P.dir * 28, y: P.y, z: 3, vx: -P.dir * .4, vy: 0, vz: rnd(.2, .7), g: 0, t: 20, t0: 26 });
  else if (P.t % 4 === 0) J.part.push({ x: P.x - P.dir * 28, y: P.y, z: 6, vx: -P.dir, vy: 0, vz: .3, g: 0, c: '#8a7a98', t: 16, tam: 3 });
  if (P.resta <= 0 || (P.t > 20 && (Entrada.quer('laser') || Entrada.quer('pulo')))) {
    P.moto = { x: P.x, y: P.y - 1, dir: P.dir, vx: 0, t: 0, louca: true, pavio: 0, bateu: new Set() }; J.motos.push(P.moto); muda(P, 'motofim'); P.vz = 5; P.vx = -P.dir * 1.1; P.boom = 0; P.truque = null; Entrada.limpa(); Som.toca('pulo');
  }
}
// a moto sem piloto vai em cada inimigo, para no meio da tela e explode tudo
function fimDaMoto(P) {
  P.inv = 4; const m = P.moto;
  if (P.z > 0 || P.vz > 0) { P.vz -= GRAV; P.z = Math.max(0, P.z + P.vz); P.x += P.vx; if (!P.z) P.vz = 0; }
  if (P.boom) {
    const k = P.t - P.boom; if (k % 5 === 0 && k < 40) { explosao(J.cam + rnd(16, VW - 16), rnd(RUA_MIN, RUA_MAX), rnd(4, 50), rnd(.9, 1.7)); J.tremor = Math.max(J.tremor, 6); }
    if (k > 50) { P.boom = 0; P.moto = null; P.z = 0; muda(P, 'livre'); P.inv = 50; Entrada.limpa(); } return;
  }
  if (P.t < 12) return;
  if (P.t % 5 === 0) Som.toca('motor');
  J.part.push({ bola: rnd(4, 8), x: m.x - m.dir * 26, y: m.y, z: 4, vx: -m.dir * .5, vy: 0, vz: rnd(.2, .8), g: 0, t: 20, t0: 26 });
  const e = P.t < 260 && !m.pavio && alvosNaTela().filter(o => !m.bateu.has(o)).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
  const ax = e ? e.x : J.cam + VW / 2, ay = e ? e.y : 182, dx = ax - m.x, dy = ay - m.y, v = e ? 10 : 7;
  if (Math.abs(dx) > 6 && Math.sign(dx) !== m.dir) { m.dir = Math.sign(dx); Som.toca('derrapa'); solta(6, m.x, m.y, 1, ['#8a7a98', '#c8b8d0'], 2); }
  if (!m.pavio) { m.x += lim(dx, -v, v); m.y += lim(dy, -3.4, 3.4); }
  if (e) {
    if (Math.abs(dx) < 20 + e.larg && Math.abs(dy) < 10) { m.bateu.add(e); fere(e, { dano: 24, emp: 3, sobe: 4.5, cai: true, dir: m.dir, peso: 40, forte: true, energia: 0 }, e.x, e.z + 26); explosao(e.x, e.y + 1, e.z + 20, .8); }
  } else if (m.pavio || P.t >= 260 || (Math.abs(dx) < 8 && Math.abs(dy) < 4)) {
    if (m.pavio++ % 6 === 0) Som.toca('tecla'); solta(1, m.x, m.y, 20, FOGO, 2);
    if (m.pavio > 26) explodeMoto(P, m);
  }
}
function explodeMoto(P, m) {
  P.boom = P.t; m.fim = true; J.clarao = 16; treme(12, 8); Som.toca('grande'); Som.toca('explode'); explosao(m.x, m.y + 1, 18, 2.6);
  for (const [r, c] of [[10, '#fff'], [4, '#fe8310']]) J.aneis.push({ x: m.x, y: m.y, z: 0, r, v: 8, t: 26, c, chao: true });
  J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo));
  for (const e of alvosNaTela()) { fere(e, { dano: e.chefe ? (P.pod.lente ? 75 : 55) : 120, emp: 4, sobe: 5.5, cai: true, dir: Math.sign(e.x - m.x) || 1, peso: 60, forte: true, energia: 0, semPausa: true }, e.x, e.z + 26); explosao(e.x, e.y + 1, 26, 1.2); }
  for (const q of J.quebra) if (naTela(q, 0)) quebraEm(q.x, q.y, 1, 2);
}
function atualizaMotos() {
  for (const m of J.motos) { m.t++; if (m.louca) { if (donoDe('gabriel').est !== 'motofim') m.fim = true; continue; } if (!m.chega) { m.vx += m.dir * .25; m.x += m.vx; } if ((!m.chega && Math.abs(m.x - J.cam - VW / 2) > VW) || m.t > 300) m.fim = true; }
  if (donoDe('gabriel').est !== 'assobia') J.motos = J.motos.filter(m => !m.chega);
  J.motos = J.motos.filter(m => !m.fim);
}
function desenhaMotoSo(m) { elipse(m.x - J.cam, m.y, 30, 3, 'rgba(12,8,20,.5)'); sprite('moto', 'vazia', m.t / 3, m.x - J.cam + (m.pavio ? m.pavio % 4 < 2 ? 1 : -1 : 0), m.y, m.dir, { branco: m.pavio % 6 > 2 }); }
function desenhaNaMoto(P) {
  let a = P.pod.lente ? 'turbo' : 'anda', q = P.t / 3, d = P.dir;
  if (P.est === 'furia') { a = 'queima'; d = (P.t / 4 | 0) % 2 ? 1 : -1; }
  else if (P.truque === 'pau') d = (P.truqueT / 5 | 0) % 2 ? -P.dir : P.dir;
  else if (P.truque) { a = 'empina'; q = P.truqueT > 25 ? 0 : P.truqueT > 6 ? 1 + (P.t / 4 | 0) % 2 : 3; }
  sprite('moto', a, q, P.x - J.cam, P.y - P.z + (P.t % 6 < 2 ? 1 : 0), d);
  if (P.est === 'moto') { const w = Math.max(0, 40 * P.resta / (P.pod.lente ? 340 : 230)); ret(P.x - J.cam - 21, P.y + 5, 42, 4, '#140c16'); ret(P.x - J.cam - 20, P.y + 6, w, 2, '#fe8310'); }
}
