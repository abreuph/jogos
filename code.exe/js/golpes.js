// Golpes dos 50 monstros. Cada golpe roda todo quadro do ataque, com t a partir de 1. boca(e) = ponta da arma no desenho.
'use strict';
function boca(e, anim = 'prepara') { const b = SPRITES[e.tipo].boca[anim]; return [e.x + e.dir * b[0], e.z + b[1], b[0], b[1]]; }
function pertoDe(e, P, a, b, dy = 11, alto = 30) { const d = (P.x - e.x) * e.dir; return d > a && d < b && Math.abs(P.y - e.y) < dy && P.z < alto; }
function atiraM(e, tipo, vx, op = {}) { const [x, z] = boca(e); J.proj.push({ tipo, x, y: e.y, z: op.reto ? z : Math.min(z, 48), vx: e.dir * vx, vy: 0, dano: e.f.dano, cor: e.f.cor, t: 0, ...op }); }
function mirado(e, P, v, max = .8) { return lim((P.y - e.y) / Math.max(20, Math.abs(P.x - e.x)) * v, -max, max); }
const GOLPE = {
  soco(e, P, t) { if (t < 7) e.x += e.dir * 1.6; if (!e.acertou && t < e.f.bate - 2 && pertoDe(e, P, -10, e.f.alc + 9)) e.acertou = machuca(e.f.dano, e.dir, e.f.derruba); },
  corre(e, P, t) { if (t === 1) e.passo = Math.max(e.f.corre, (Math.abs(P.x - e.x) - 28) / 8.6);      // o bote anda 8,6 passos: chega em quem estava ao alcance
    if (t < 16) { e.x += e.dir * e.passo * (1 - t / 19); if (t % 3 === 0) rastro(e, 'ataca'); if (t % 2) solta(1, e.x, e.y, 1, ['#8a7a98'], 1); } if (!e.acertou && t < 17 && pertoDe(e, P, -12, 42)) e.acertou = machuca(e.f.dano, e.dir, e.f.derruba); },
  salta(e, P, t) {
    if (t === 1) { e.pousou = false; e.vz = 4.6; e.vx = lim((P.x - e.x) / 33, -4.2, 4.2); Som.toca('pulo'); } if (e.pousou) return;
    e.vz -= GRAV; e.z = Math.max(0, e.z + e.vz); e.x += e.vx; e.t = Math.min(e.t, e.f.bate - 2);
    if (e.z === 0) { e.pousou = true; e.t = e.f.bate; treme(3); Som.toca('tremor'); solta(8, e.x, e.y, 0, ['#8a7a98', '#c8b8d0'], 2.2); if (Math.abs(P.x - e.x) < 25 + e.larg * .3 && Math.abs(P.y - e.y) < 13 && P.z < 26) machuca(e.f.dano, Math.sign(P.x - e.x) || e.dir, true); } },
  tiro(e, P, t) { if (t === 2) { atiraM(e, 'tirinho', 3, { vy: mirado(e, P, 3) }); clarao(e); Som.toca('energia'); } },
  duplo(e, P, t) { if (t === 2 || t === 12) { atiraM(e, 'tirinho', 4, { vy: mirado(e, P, 4) + (t > 5 ? .25 : -.25) }); clarao(e); Som.toca('tiro'); } },
  rajada(e, P, t) { const n = e.f.n || 3, k = e.f.passo || 6; if (t % k === 2 && t / k < n) { atiraM(e, 'bico', 5.2, { vy: rnd(-.12, .12) }); clarao(e); Som.toca('tiro'); e.x -= e.dir * .6; } },
  laser(e, P, t) { const [x, , , n] = miraDoRaio(e); if (t === 1) { Som.toca('laser'); treme(2); } if (t < 16) { e.raio = 1 - t / 18; if (!e.acertou && (P.x - x) * e.dir > -8 && (P.x - x) * e.dir < n + 8 && Math.abs(P.y - e.y) < 7 && P.z < 24) e.acertou = machuca(e.f.dano, e.dir, true); } else e.raio = 0; },
  foguete(e, P, t) { const n = e.f.n || 1; if (t % 14 === 2 && t / 14 < n) { atiraM(e, 'bala', 3.3, { z: Math.min(40, boca(e)[1]) }); Som.toca('foguete'); solta(8, boca(e)[0], e.y, boca(e)[1], FOGO, 2); e.x -= e.dir * 2; } },
  missil(e, P, t) { const n = e.f.n || 3; if (t % 9 === 2 && t / 9 < n) { missil(P.x + (t > 5 ? rnd(-60, 60) : 0), P.y + (t > 5 ? rnd(-16, 16) : 0)); Som.toca('tiro'); solta(6, e.x, e.y, e.alt, FOGO, 2, 3); } },
  mina(e, P, t) { if (t === 3) { J.proj.push({ tipo: 'mina', x: e.x + e.dir * 22, y: lim(e.y + 1, RUA_MIN, RUA_MAX), z: 18, vz: 1.6, vx: lim((P.x - e.x - e.dir * 22) / 22, -3, 3), dano: e.f.dano, t: 0 }); Som.toca('tecla'); } },
  mergulha(e, P, t) {
    if (t === 1) { e.ax = lim(P.x, J.cam + 14, J.cam + VW - 14); e.ay = P.y; Som.toca('vento'); }
    if (t < 15) { const k = 1 / Math.max(1, 15 - t); e.x += (e.ax - e.x) * k; e.y += (e.ay - e.y) * k; e.z += (8 - e.z) * k; if (t % 3 === 0) rastro(e, 'ataca'); if (!e.acertou && Math.abs(P.x - e.x) < 18 && Math.abs(P.y - e.y) < 10 && P.z < 34) e.acertou = machuca(e.f.dano, e.dir, e.f.derruba); }
    else { e.z += (e.f.voa - e.z) * .12; e.x -= e.dir * 1.6; } },
  rola(e, P, t) { if (t === 1) Som.toca('motor'); if (t < 52) { e.x += e.dir * 3.6; if (t % 4 === 0) solta(1, e.x - e.dir * 10, e.y, 1, ['#8a7a98', '#c8b8d0'], 1.4); if (!e.acertou && pertoDe(e, P, -14, 20, 10, 16)) e.acertou = machuca(e.f.dano, e.dir, true); if ((e.dir > 0 && e.x > J.cam + VW - 14) || (e.dir < 0 && e.x < J.cam + 14)) e.dir = -e.dir; } },
  tremor(e, P, t) { if (t === 2) { const x = e.x + e.dir * e.f.alc * .7; treme(6); Som.toca('tremor'); solta(14, x, e.y, 0, ['#8a7a98', '#c8b8d0', '#ffb03c'], 2.6); J.proj.push({ tipo: 'choque', x, y: e.y, z: 0, r: 5, v: 2.3, max: 84, dano: Math.round(e.f.dano * .7), t: 0 }); } if (!e.acertou && t < 8 && pertoDe(e, P, 0, e.f.alc + 8, 13)) e.acertou = machuca(e.f.dano, e.dir, true); },
  chama(e, P, t) { if (t > 40) return; const [x, z] = boca(e), l = Math.min(66, t * 5); if (t % 9 === 1) Som.toca('foguete'); for (let i = 0; i < 3; i++) { const v = rnd(3, 4.6); J.part.push({ bola: rnd(3, 6), x, y: e.y + rnd(-2, 2), z: z + rnd(-2, 2), vx: e.dir * v, vy: 0, vz: rnd(-.7, .5), g: 0, t: 16, t0: 17 }); } if (!e.acertou && (P.x - x) * e.dir > -14 && (P.x - x) * e.dir < l && Math.abs(P.y - e.y) < 10 && P.z < 34) e.acertou = machuca(e.f.dano, e.dir, true); },
  onda(e, P, t) { GOLPE.soco(e, P, t); if (t === 3) { J.proj.push({ tipo: 'meia', x: e.x + e.dir * 30, y: e.y, z: 0, vx: e.dir * 3.6, dano: e.f.dano, cor: e.f.cor, t: 0 }); Som.toca('crocs'); } },
  orbe(e, P, t) { const n = e.f.n || 1; if (t % 16 === 2 && t / 16 < n) { atiraM(e, 'bolha', 1.6, { r: 6 }); Som.toca('energia'); } },
  flecha(e, P, t) { if (t === 2) { atiraM(e, 'flecha', 6.4, { vy: mirado(e, P, 6.4, .5) }); Som.toca('vento'); } },
  leque(e, P, t) { if (t === 2) { Som.toca('energia'); for (let i = -2; i <= 2; i++) atiraM(e, 'pena', 2.8, { vy: mirado(e, P, 2.8) + i * .42 }); } },
  cospe(e, P, t) { if (t === 3) { const [x, z] = boca(e, 'ataca'); J.proj.push({ tipo: 'cuspe', x, y: e.y, z, vx: lim((P.x - x) / 34, -4, 4), vy: lim((P.y - e.y) / 34, -1, 1), vz: 2.6 - z / 34, cor: e.f.cor, dano: e.f.dano, t: 0 }); Som.toca('pulo'); } },
  teia(e, P, t) { if (t === 3) { atiraM(e, 'teia', 3.4, { z: 24, vy: mirado(e, P, 3.4) }); Som.toca('vento'); } },
  sonico(e, P, t) { if (t % 8 === 2 && t < 24) { atiraM(e, 'sonico', 3.2, { z: Math.min(34, boca(e)[1]), vy: mirado(e, P, 3.2, .5) }); Som.toca('hack'); } },
  gira(e, P, t) { if (t < 34) { e.x += Math.sign(P.x - e.x) * 2; e.y += Math.sign(P.y - e.y) * .5; if (t % 5 === 0) { e.dir = -e.dir; Som.toca('vento'); solta(3, e.x, e.y, 30, [e.f.cor, '#fff'], 3, 2); } if (!e.acertou && Math.abs(P.x - e.x) < 44 && Math.abs(P.y - e.y) < 12 && P.z < 34) e.acertou = machuca(e.f.dano, Math.sign(P.x - e.x) || 1, true); } },
};
function rastro(e, a) { J.part.push({ eco: [e.tipo, a, e.t / 3], dir: e.dir, x: e.x, y: e.y - .2, z: e.z, vx: 0, vy: 0, vz: 0, g: 0, t: 9 }); }
function clarao(e) { const [x, z] = boca(e); J.part.push({ estrela: 6, x, y: e.y + 1, z, vx: 0, vy: 0, vz: 0, g: 0, c: '#fff', t: 5, tam: 1 }); }

const PROJ_MONSTRO = ['tirinho', 'bico', 'mina', 'bolha', 'flecha', 'cuspe', 'poca', 'teia', 'sonico']; HOSTIL.push(...PROJ_MONSTRO);      // os especiais param e apagam estes tiros tambem
function projMonstro(p, P) {
  if (p.tipo === 'vortice') return vortice(p, P); if (PROJ_TEATRO.includes(p.tipo)) return projTeatro(p, P);
  const pega = (dx, dy = 8, der) => Math.abs(P.x - p.x) < dx && Math.abs(P.y - p.y) < dy && P.z < p.z + 10 && machuca(p.dano, Math.sign(p.vx) || 1, der);
  if (p.tipo === 'mina') { if (p.z > 0 || p.vz > 0) { p.vz -= .2; p.z = Math.max(0, p.z + p.vz); p.x += p.vx; if (p.z === 0) p.vz = 0; return; } if (p.t > 40 && Math.abs(P.x - p.x) < 15 && Math.abs(P.y - p.y) < 8 && P.z < 8 || p.t > 300) { p.fim = true; explosao(p.x, p.y, 6, 1); if (Math.abs(P.x - p.x) < 26 && Math.abs(P.y - p.y) < 13 && P.z < 26) machuca(p.dano, Math.sign(P.x - p.x) || 1, true); } return; }
  if (p.tipo === 'poca') { if (p.t % 26 === 5 && Math.abs(P.x - p.x) < 15 && Math.abs(P.y - p.y) < 6 && P.z < 3) machuca(3, Math.sign(P.x - p.x) || 1); if (p.t % 9 === 0) solta(1, p.x + rnd(-9, 9), p.y, 1, [p.cor, '#fff'], .8); if (p.t > 130) p.fim = true; return; }
  if (p.tipo === 'cuspe') { p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vz -= .15; if (p.t % 2) J.part.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, g: 0, c: p.cor, t: 9, tam: 2 }); if (p.z < 40 && pega(11)) p.fim = true; else if (p.z <= 0) { p.fim = true; solta(8, p.x, p.y, 0, [p.cor, '#fff'], 2); J.proj.push({ tipo: 'poca', x: p.x, y: lim(p.y, RUA_MIN, RUA_MAX), z: 0, cor: p.cor, t: 0 }); } return; }
  if (p.tipo === 'bolha') { const d = Math.hypot(P.x - p.x, P.y - p.y) || 1; if (p.t < 130) { p.vx += lim((P.x - p.x) / d * 1.7 - p.vx, -.06, .06); p.vy += lim((P.y - p.y) / d * 1.1 - p.vy, -.05, .05); } p.z += (28 - p.z) * .05; if (p.t % 3 === 0) J.part.push({ x: p.x + rnd(-4, 4), y: p.y, z: p.z + rnd(-4, 4), vx: 0, vy: 0, vz: .2, g: 0, c: p.cor, t: 12, tam: 2 }); if (p.t > 190) { p.fim = true; solta(8, p.x, p.y, p.z, [p.cor, '#fff'], 2); } }
  p.x += p.vx; p.y += p.vy;
  if (p.tipo === 'tirinho' && p.t % 4 === 0) J.part.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, g: 0, c: p.cor, t: 9, tam: 2 });
  if (p.tipo !== 'sonico' && p.tipo !== 'bolha') p.z += (30 - p.z) * .06;
  if (pega(p.tipo === 'sonico' ? 14 : 11, p.tipo === 'sonico' ? 12 : 8, ['flecha', 'bolha'].includes(p.tipo))) { p.fim = true; solta(7, p.x, p.y, p.z, [p.cor || '#ffe89a', '#fff'], 2); if (p.tipo === 'teia' && P.est === 'dor') { P.vx = 0; P.t = -26; flutua('PRESO NA TEIA!', P.x, P.y, 70, '#fff', 40); } }
  if (p.t > 200 || Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 40) p.fim = true;
}
function desenhaProjMonstro(p, x, y) {
  if (p.tipo === 'vortice') return desenhaVortice(p, x, y); if (PROJ_TEATRO.includes(p.tipo)) return desenhaProjTeatro(p, x, y);
  const s = Math.sign(p.vx) || 1;
  if (p.tipo === 'tirinho') { elipse(x, y, 5, 4, '#140c16'); elipse(x, y, 4, 3, p.cor); elipse(x + s, y, 2, 1, '#fff'); }
  else if (p.tipo === 'bico') { ret(x - (s > 0 ? 9 : 0), y - 1, 9, 3, '#d86a1c'); ret(x - (s > 0 ? 6 : 0), y, 6, 1, '#fff2b0'); }
  else if (p.tipo === 'mina') { elipse(x, y - 2, 7, 3, '#140c16'); elipse(x, y - 3, 6, 2, '#ffc81e'); ret(x - 2, y - 7, 4, 3, '#383a4a'); if (p.t % (p.t > 200 ? 8 : 24) < 5) elipse(x, y - 7, 2, 2, '#ff304a'); }
  else if (p.tipo === 'bolha') { const r = 6 + (p.t % 8 < 4 ? 1 : 0); g.globalAlpha = .35; elipse(x, y, r + 3, r + 3, p.cor); g.globalAlpha = 1; elipse(x, y, r, r, p.cor); elipse(x - 1, y - 1, 3, 3, '#fff'); }
  else if (p.tipo === 'flecha') { ret(x - 9, y - 1, 18, 3, p.cor); ret(x - 8, y, 16, 1, '#fff'); for (let i = 0; i < 4; i++) ret(x + s * (9 - i), y - i, 1, i * 2 + 1, '#fff'); }
  else if (p.tipo === 'cuspe') { elipse(x, y, 5, 4, '#140c16'); elipse(x, y, 4, 3, p.cor); ret(x - 2, y - 2, 2, 1, '#fff'); }
  else if (p.tipo === 'poca') { const k = Math.min(1, p.t / 8, (130 - p.t) / 20); if (k > 0) { elipse(x, y, Math.round(15 * k), Math.round(4 * k), '#140c16'); elipse(x, y, Math.round(14 * k), Math.round(3 * k), p.cor); ret(x - 6, y - 1, 4, 1, '#fff'); } }
  else if (p.tipo === 'teia') { for (let i = 0; i < 8; i++) { const a = i * .785 + p.t * .1; for (let k = 2; k < 10; k += 2) ret(x + Math.cos(a) * k, y + Math.sin(a) * k, 1, 1, '#fff'); } desenhaAnel({ x: p.x, y: p.y, z: p.z, r: 5, c: '#d8e4f0' }); desenhaAnel({ x: p.x, y: p.y, z: p.z, r: 9, c: '#fff' }); }
  else for (let i = -12; i <= 12; i++) { const b = 6 * (1 - (i / 12) ** 2); ret(x + s * b, y + i, 3, 1, i % 4 ? p.cor : '#fff'); }
}
