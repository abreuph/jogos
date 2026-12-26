// Fase extra, depois do fim: o Teatro Amazonas por dentro, com 6 monstros, a verdadeira face do Overlord (uma cabeca que flutua) e a Aurora caida no palco pedindo ajuda.
'use strict';
const ROXO = ['#fff', '#ff8aff', '#d06aff', '#7a2ad0'], FASE_EXTRA = 6;

// ---------- os 6 monstros
Object.assign(FICHA, {
  maestro: { nome: 'MAESTRO DO ALÉM', hp: 74, vel: 1, larg: 12, alt: 70, alc: 130, prep: 36, bate: 30, dano: 11, folga: [90, 150], pontos: 500, g: 'notas', longe: 124, voa: 8, cor: '#d06aff' },
  bailarina: { nome: 'BAILARINA DE CORDA', hp: 80, vel: 1.5, larg: 13, alt: 70, alc: 96, prep: 28, bate: 46, dano: 12, folga: [80, 140], pontos: 500, g: 'pirueta', derruba: true, cor: '#ffd65a' },
  lustre: { nome: 'LUSTRE VIVO', hp: 86, vel: .9, larg: 20, alt: 60, alc: 150, prep: 26, bate: 56, dano: 15, folga: [90, 150], pontos: 550, g: 'despenca', derruba: true, poise: 18, cor: '#d06aff' },
  ruina: { nome: 'GOLEM DE RUÍNAS', hp: 175, vel: .55, larg: 22, alt: 86, alc: 56, prep: 42, bate: 30, dano: 17, folga: [80, 130], pontos: 800, g: 'entulho', derruba: true, poise: 36, cor: '#d06aff' },
  piranhao: { nome: 'PIRANHA DO CAMARIM', hp: 62, vel: 1.4, larg: 20, alt: 42, alc: 130, prep: 26, bate: 54, dano: 11, folga: [70, 120], pontos: 450, g: 'dentada', corre: 8, voa: 12, cor: '#d06aff' },
  raizal: { nome: 'FERA DE RAIZ', hp: 100, vel: 1, larg: 22, alt: 52, alc: 140, prep: 34, bate: 34, dano: 13, folga: [90, 150], pontos: 600, g: 'raizes', longe: 118, poise: 24, cor: '#c08a4a' },
});
for (const n of ['maestro', 'bailarina', 'lustre', 'ruina', 'piranhao', 'raizal']) FICHA[n].atira = !!FICHA[n].longe;
Object.assign(GOLPE, {
  // a batuta solta tres notas que dancam no ar
  notas(e, P, t) { if (t % 10 === 2 && t < 30) { atiraM(e, 'nota', 2.7, { vy: mirado(e, P, 2.7, .6) + (t > 20 ? .3 : t > 10 ? -.3 : 0), n: t }); clarao(e); Som.toca('sino'); } },
  // rodopia pela rua com as tesouras abertas e volta quando chega na borda da tela
  pirueta(e, P, t) {
    if (t === 1) { e.giro = e.dir; e.bateuT = 0; } if (t > 44) return; e.x += e.giro * 3.5; e.y += lim(P.y - e.y, -.7, .7);
    if (e.x < J.cam + 18) e.giro = 1; if (e.x > J.cam + VW - 18) e.giro = -1; if (t % 4 === 0) { e.dir = -e.dir; solta(2, e.x, e.y, rnd(24, 44), ['#ffd65a', '#fff'], 2.4, 2); } if (t % 9 === 0) Som.toca('vento');
    if (!e.acertou && Math.abs(P.x - e.x) < 38 && Math.abs(P.y - e.y) < 11 && P.z < 34) e.acertou = machuca(e.f.dano, e.giro, true); },
  // sobe pela corrente, segue o heroi la de cima e despenca
  despenca(e, P, t) {
    if (t === 1) { e.pousou = false; Som.toca('corrente'); solta(8, e.x, e.y, 2, POEIRA, 2, 3); } if (e.pousou) return;
    if (t < 13) e.z += 17; else if (t < 36) { e.x += lim(P.x - e.x, -5, 5); e.y += lim(P.y - e.y, -2, 2); if (t % 6 === 0) { J.aneis.push({ x: e.x, y: e.y, z: 0, r: 24, v: -1.4, t: 9, c: '#ff304a', chao: true }); Som.toca('tecla'); } }
    else { e.z = Math.max(0, e.z - 20); if (e.z === 0) { e.pousou = true; treme(6); Som.toca('metal'); Som.toca('tremor'); solta(18, e.x, e.y, 2, ['#fff', '#ffd65a', '#ff8aff'], 3.4, 3); if (Math.abs(P.x - e.x) < 32 && Math.abs(P.y - e.y) < 14 && P.z < 40) machuca(e.f.dano, Math.sign(P.x - e.x) || 1, true); } }
    e.intocavel = e.z > 80; },
  // o soco no chao derruba tijolos do teto
  entulho(e, P, t) {
    if (t === 2) { const x = e.x + e.dir * 40; treme(8); Som.toca('tremor'); solta(16, x, e.y, 0, ['#8a7a98', '#a0563a', '#c8b8d0'], 3, 3); for (let i = 0; i < 4; i++) J.proj.push({ tipo: 'tijolo', x: lim(i ? P.x + rnd(-80, 80) : P.x, J.cam + 12, J.cam + VW - 12), y: lim(i ? P.y + rnd(-24, 24) : P.y, RUA_MIN, RUA_MAX), z: 200 + i * 34, vx: 0, dano: 11, cor: '#a0563a', t: 0 }); }
    if (!e.acertou && t < 8 && pertoDe(e, P, 0, e.f.alc + 8, 13)) e.acertou = machuca(e.f.dano, e.dir, true); },
  // atravessa a tela mordendo, faz a volta e morde de novo
  dentada(e, P, t) {
    const volta = t > 28; if (t === 1 || t === 29) { e.dir = P.x > e.x ? 1 : -1; e.acertou = false; Som.toca('vento'); }
    if (t < 22 || (volta && t < 50)) { e.z += (6 - e.z) * .3; e.x = lim(e.x + e.dir * 8, J.cam + 16, J.cam + VW - 16); e.y += lim(P.y - e.y, -.9, .9); if (t % 3 === 0) rastro(e, 'ataca'); if (!e.acertou && Math.abs(P.x - e.x) < 24 && Math.abs(P.y - e.y) < 10 && P.z < 30) { e.acertou = machuca(e.f.dano, e.dir, volta); if (e.acertou) Som.toca('metal'); } } },
  // bate no chao e as raizes correm ate o heroi
  raizes(e, P, t) { if (t === 1) { e.rx = e.x + e.dir * 30; e.ry = e.y; treme(4); Som.toca('tremor'); } if (t % 5 === 1 && t < 34) { raiz(e.rx, e.ry, 12, e.f.dano); e.rx += e.dir * 27; e.ry += lim(P.y - e.ry, -7, 7); } },
});
CORTA.ruina = '#ff8aff';
function raiz(x, y, aviso = 22, dano = 13) { J.proj.push({ tipo: 'raiz', x: lim(x, J.cam + 6, J.cam + VW - 6), y: lim(y, RUA_MIN, RUA_MAX), z: 0, aviso, dano, n: Math.random() * 9 | 0, t: 0 }); }

// ---------- o que eles atiram
const PROJ_TEATRO = ['nota', 'tijolo', 'raiz', 'fenda']; PROJ_MONSTRO.push(...PROJ_TEATRO); HOSTIL.push(...PROJ_TEATRO); SEM_SOMBRA.push('raiz', 'fenda');
const cadaUm = f => { for (const Q of emPe()) com(Q, () => f(Q)); };
function projTeatro(p, P) {
  if (p.tipo === 'raiz') { if (p.t === p.aviso) { Som.toca('pega'); solta(5, p.x, p.y, 2, ['#5a3a24', '#8a5a34', '#d06aff'], 2.4, 3); quebraEm(p.x, p.y, 8, 9); } if (p.t >= p.aviso && p.t < p.aviso + 9) cadaUm(Q => { if (Math.abs(Q.x - p.x) < 14 && Math.abs(Q.y - p.y) < 8 && Q.z < 22) machuca(p.dano, Q.x < p.x ? -1 : 1, true); }); if (p.t > p.aviso + 26) p.fim = true; return; }
  if (p.tipo === 'fenda') {      // rasgo de luz na borda da tela: avisa a linha e depois corta a rua inteira
    if (p.t === p.aviso) { Som.toca('laser'); J.tremor = Math.max(J.tremor, 4); quebraEm(J.cam + VW / 2, p.y, 190, 7); }
    if (p.t >= p.aviso && p.t < p.aviso + 14) cadaUm(Q => { if (Math.abs(Q.y - p.y) < 7 && Q.z < 26) machuca(p.dano, p.lado, true); }); if (p.t > p.aviso + 20) p.fim = true; return;
  }
  if (p.tipo === 'tijolo') { p.z -= 4.4; if (p.z <= 0) { p.fim = true; Som.toca('soco'); solta(9, p.x, p.y, 2, ['#a0563a', '#c8785a', '#6a3424'], 2.6, 3); cadaUm(Q => { if (Math.abs(Q.x - p.x) < 15 && Math.abs(Q.y - p.y) < 9 && Q.z < 30) machuca(p.dano, Q.x < p.x ? -1 : 1); }); } return; }
  p.x += p.vx; p.y += p.vy; p.z = 28 + Math.sin(p.t * .16 + p.n) * 13; if (p.t % 5 === 0) J.part.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: .2, g: 0, c: p.cor, t: 12, tam: 2 });
  if (Math.abs(P.x - p.x) < 12 && Math.abs(P.y - p.y) < 8 && P.z < p.z + 8 && machuca(p.dano, Math.sign(p.vx) || 1)) { p.fim = true; solta(7, p.x, p.y, p.z, ROXO, 2); } if (p.t > 170 || Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 30) p.fim = true;
}
function desenhaProjTeatro(p, x, y) {
  if (p.tipo === 'nota') { const b = p.t % 16 < 8 ? 0 : 1; for (const [d, c] of [[1, '#140c16'], [0, '#ff8aff']]) { elipse(x - 3, y + 4 + b, 3 + d, 2 + d, c); elipse(x + 5, y + 2 + b, 3 + d, 2 + d, c); ret(x - 1 - d, y - 8 - d, 2 + d * 2, 12 + b + d, c); ret(x + 7 - d, y - 10 - d, 2 + d * 2, 12 + b + d, c); ret(x - 1 - d, y - 10 - d, 10 + d * 2, 3 + d * 2, c); } ret(x, y - 9, 7, 1, '#fff'); return; }
  if (p.tipo === 'tijolo') { const k = lim(1 - p.z / 220, 0, 1), gx = p.t >> 2 & 1; g.globalAlpha = .3 + .4 * k; elipse(x, p.y, 5 + 8 * k, 2 + 2 * k | 0, '#ff304a'); g.globalAlpha = 1; ret(x - 7, y - 11, 15, 11, '#140c16'); ret(x - 6, y - 10, 13, 9, '#a0563a'); ret(x - 6, y - 10, 13, 2, '#c8785a'); ret(x - 6 + gx * 4, y - 6, 5, 1, '#6a3424'); ret(x + 1, y - 4, 1, 3, '#6a3424'); return; }
  if (p.tipo === 'raiz') {
    if (p.t < p.aviso) { const k = p.t / p.aviso; g.globalAlpha = .5; elipse(x, p.y, Math.round(4 + 10 * k), Math.round(1 + 3 * k), '#2a1420'); g.globalAlpha = 1; for (let i = 0; i < 4; i++) ret(x - 10 + (i * 7 + p.n) % 20, p.y - 1 - (p.t + i * 3) % 6, 2, 2, i % 2 ? '#d06aff' : '#8a5a34'); return; }
    const u = p.t - p.aviso, k = Math.min(1, u / 4) * lim((27 - u) / 8, 0, 1); elipse(x, p.y, 12, 3, '#2a1420');
    [[-8, 17, -4], [0, 32, 2], [7, 22, 6]].forEach(([dx, h, tomba], i) => { const n = Math.round(h * k); for (let j = 0; j < n; j++) { const v = j / h, w = Math.max(1, Math.round((1 - v) * 7)), px = x + dx + Math.round(tomba * v * v + Math.sin(v * 7 + p.n + i) * 1.5); ret(px - (w >> 1) - 1, p.y - j, w + 2, 1, '#1c0e14'); ret(px - (w >> 1), p.y - j, w, 1, v > .8 ? '#ff8aff' : v > .66 ? '#7a2ad0' : (j + i * 3) % 7 < 2 ? '#a0703c' : '#6a4226'); if (j % 8 === 5 && v < .6) ret(px + (j % 16 > 8 ? w / 2 | 0 : -(w >> 1) - 3), p.y - j - 1, 3, 2, '#6a4226'); } }); return;
  }
  const on = p.t >= p.aviso, bx = p.lado > 0 ? 0 : VW, k = on ? lim((p.aviso + 20 - p.t) / 12, 0, 1) : p.t / p.aviso; for (const [r, c] of [[9, '#7a2ad0'], [6, '#ff8aff'], [3, '#fff']]) elipse(bx, p.y - 12, Math.max(1, Math.round(r * k)), Math.max(1, Math.round(r * 2 * k)), c);
  if (!on) { for (let i = 0; i < VW; i += 10) ret(i + (p.t * p.lado * 2 % 10), p.y - 1, 5, 2, p.t % 6 < 3 ? '#fff' : '#ff306e'); return; }
  for (const [w, c, a] of [[17, '#7a2ad0', .4], [11, '#d06aff', 1], [5, '#fff', 1]]) { g.globalAlpha = a; ret(0, p.y - 12 - w * k / 2, VW, Math.max(1, w * k), c); } g.globalAlpha = .45; ret(0, p.y - 1, VW, 3, '#ff8aff'); g.globalAlpha = 1;
}

// ---------- a verdadeira face do Overlord
CHEFES.cranio = { nome: 'OVERLORD: A VERDADEIRA FACE', sub: 'O CÓDIGO QUE NUNCA MORREU', hp: 1900, larg: 34, alt: 104, vel: 1, dist: 92, voa: 14, cor: '#e06aff', entra: 'desce', perto: ['mordida', 'mordida', 'cabos', 'esmaga'], longe: ['sopro', 'fendas', 'cabos', 'mordida', 'esmaga'], especial: 'absoluto', poder: 'CÓDIGO ABSOLUTO', dica: 'ACHE A LINHA SEM LUZ', queda: 'O OVERLORD ACABOU DE VEZ!', boca: { laser: [21, 37], morde: [40, 40], fecha: [30, 40] } };
Object.assign(ATAQUES, {
  mordida: { p: 34, dur: 58, anim: t => t < 0 ? 'fecha' : t < 26 ? 'morde' : 'idle', age(e, P, dx, dy, t) {
    if (t < -8) { mira(e, dx, dy, 1.2); if (Math.abs(dx) > 96) e.x += e.dir * 2.4; } if (t < 0) { e.x -= e.dir * .5; junta(e, 30, 44, '#e06aff', 26); }
    if (t === 0) { Som.toca('forte'); Som.toca('vento'); treme(5); } if (t >= 0 && t < 13) { e.x += e.dir * 7; e.z += (4 - e.z) * .3; eco(e, 'morde'); if (!e.acertou) { e.acertou = atinge(e, 18, -14, 66, 16); if (e.acertou) Som.toca('metal'); } }
    if (t === 24 && e.forca > 1 && !e.dobrou) { e.dobrou = true; e.acertou = false; e.t = Math.round(34 * lento(e)) - 16; } } },
  sopro: { p: 52, dur: 92, anim: t => t < 66 ? 'laser' : 'idle', age(e, P, dx, dy, t) {      // laser da boca; na ultima etapa ele persegue
    if (t < -18) mira(e, dx, dy, 1); if (t < 0) { e.linha = t > -22; junta(e, ...bocaC(e, 'laser'), '#ff8aff', 34); }
    if (t === 0) { e.linha = false; Som.toca('laser'); treme(7); } if (t >= 0 && t < 58) { if (e.forca > 2) e.y += lim(dy, -.45, .45); const b = raioReto(e, 'laser', t, { h: 9, cor: '#c03cff', k: (58 - t) / 8 }); J.tremor = Math.max(J.tremor, 3); atinge(e, 17, 8, b + 16, 13, 99); } } },
  cabos: { p: 34, dur: 96, anim: t => t < 66 ? 'especial' : 'idle', age(e, P, dx, dy, t) {      // os cabos entram no palco e saem como raizes embaixo do heroi
    if (t < 0) { mira(e, dx, dy, .4); junta(e, 0, 12, '#c08a4a', 30); } if (t === 0) { treme(6); Som.toca('tremor'); }
    const n = [15, 12, 9][e.forca - 1]; if (t >= 0 && t < 64 && t % n === 0) { raiz(P.x, P.y, 24, 13); for (let i = 0; i < e.forca; i++) raiz(P.x + rnd(-110, 110), rnd(RUA_MIN, RUA_MAX), 24, 13); } } },
  esmaga: { p: 24, dur: 108, anim: t => t < 40 ? 'fecha' : t < 66 ? 'dor' : 'idle', age(e, P, dx, dy, t) {      // some no teto e cai de testa
    if (t === 0) Som.toca('foguete'); if (t >= 0 && t < 40) { e.z = Math.min(200, e.z + 9); if (t < 32) { e.x += (P.x - e.x) * .1; e.y += (P.y - e.y) * .1; } e.sombraAlvo = true; e.intocavel = e.z > 110; }
    if (t >= 40 && !e.acertou) { e.z = Math.max(0, e.z - 16); if (e.z === 0) { e.acertou = true; e.sombraAlvo = e.intocavel = false; if (Math.abs(dx) < 46 && Math.abs(dy) < 17) machuca(19, Math.sign(dx) || 1, true); choque(e.x, e.y, 2.7); if (e.forca > 2) choque(e.x, e.y, 1.7); } } } },
  fendas: { p: 30, dur: 110, anim: t => t < 70 ? 'fecha' : 'idle', age(e, P, dx, dy, t) {      // abre rasgos de luz na linha do heroi, um lado de cada vez
    if (t < 0) { mira(e, dx, dy, .5); junta(e, 10, 60, '#ff306e', 30); } const n = 1 + e.forca; if (t >= 0 && t % 20 === 0 && t / 20 < n) { fenda(P.y, t % 40 ? -1 : 1, 32, 13); Som.toca('carrega'); } } },
  absoluto: { esp: true, p: 84, dur: 380, anim: t => t < 340 ? 'especial' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { e.x += (J.cam + VW / 2 - e.x) * .06; e.y += (156 - e.y) * .06; e.z += (34 - e.z) * .06; junta(e, 0, 50, '#e06aff', 60); junta(e, 0, 50, '#ffd65a', 84); return; }
    if (t === 0) { J.clarao = 16; treme(12, 6); Som.toca('grande'); } if (t < 340) e.z = 34 + Math.sin(t * .08) * 4;
    if (t < 126 && t % 42 === 0) { const livre = Math.random() * 4 | 0; LINHAS_PALCO.forEach((y, i) => { if (i !== livre && i !== livre + 1) fenda(y, t / 42 % 2 ? -1 : 1, 40, 14); }); Som.toca('carrega'); }      // sempre sobram duas linhas vizinhas sem luz
    if (t >= 140 && t < 240 && t % (e.forca > 2 ? 14 : 19) === 0) { raiz(P.x, P.y, 26, 13); for (let i = 0; i < 1 + e.forca; i++) raiz(J.cam + rnd(16, VW - 16), rnd(RUA_MIN, RUA_MAX), 26, 13); }
    if (t >= 240 && t < 336 && t % 19 === 0) { Som.toca('foguete'); J.proj.push({ tipo: 'meteoro', x: lim(P.x + rnd(-60, 60), J.cam + 14, J.cam + VW - 14), y: lim(P.y + rnd(-20, 20), RUA_MIN, RUA_MAX), z: 230, lado: Math.random() < .5 ? 1 : -1, cor: '#e06aff', dano: 15, t: 0 }); } if (t === 260 || (t === 310 && e.forca > 2)) choque(e.x, e.y, 2.8); } },
});
const LINHAS_PALCO = [152, 165, 178, 191, 204];
function fenda(y, lado, aviso, dano) { J.proj.push({ tipo: 'fenda', x: lado > 0 ? J.cam + 4 : J.cam + VW - 4, y: lim(y, RUA_MIN, RUA_MAX), z: 0, vx: 0, lado, aviso, dano, t: 0 }); }
function despedaca(e) {      // ele se desfaz e a luz roubada volta para a Aurora
  if (e.t === 20) flutua('NÃO! EU SOU O CÓDIGO!', e.x, e.y, 116, '#ff8aff', 100); if (e.t === 60 || e.t === 110) { J.clarao = 10; treme(12); Som.toca('grande'); }
  if (e.t % 2 === 0) solta(2, e.x + rnd(-30, 30), e.y + 1, e.z + rnd(20, 90), ROXO, 3, 3); const a = J.caida; if (a && e.t > 40) { const x = e.x + rnd(-20, 20), z = e.z + rnd(30, 70), n = 40; J.part.push({ x, y: a.y + 1, z, vx: (a.x - x) / n, vy: 0, vz: (14 - z) / n, g: 0, c: sorteia(OURO_LUZ), t: n, tam: 3 }); }
}
function raiosDoCranio(e, x, y) {      // rachaduras de luz enquanto ele quebra
  if (e.est !== 'destruido') return; const k = lim(e.t / 150, 0, 1), cy = y - 56; for (let i = 0; i < 14; i++) { const a = i * .4488 + e.t * .01, l = (60 + i % 3 * 60) * k; g.globalAlpha = .55; for (let r = 10; r < l; r += 3) ret(x + Math.cos(a) * r - 1, cy + Math.sin(a) * r - 1, 3, 3, i % 3 ? '#fff2b0' : '#ff8aff'); } g.globalAlpha = 1;
}

// ---------- a Aurora caida no palco
const PEDIDO = [['aurora', 'VOCÊS... VOLTARAM. ELE ESTAVA ESCONDIDO DENTRO DE MIM. TOMOU TODA A MINHA LUZ.'], ['heroi', 'AURORA! AGUENTA FIRME, A GENTE VEIO TE BUSCAR.'], ['aurora', 'EU SÓ ESTOU SEM FORÇAS. ELE AINDA ESTÁ AQUI, E AGORA MOSTROU A VERDADEIRA FACE.'],
  ['aurora', 'EU PRECISO DA AJUDA DE VOCÊS MAIS UMA VEZ. DESTRUAM O OVERLORD POR COMPLETO!'], ['heroi', 'DESCANSA. DESTA VEZ NÃO VAI SOBRAR NEM UM PONTO E VÍRGULA DELE.']];
const comHeroi = l => ({ l: l.map(f => f[1]), quem: l.map(f => f[0] === 'heroi' ? J.ph.pers : f[0]), i: 0, c: 0 });
function montaAurora() { J.pedido = null; J.caida = J.fase === FASE_EXTRA ? { x: CAM_MAX + 66, y: RUA_MIN + 6, z: 0, dir: 1, pose: 'caida', falou: false } : null; }
function esperaAurora() {      // antes do chefao entrar, ela fala com o time
  if (!J.caida || J.caida.falou) return false; if (!J.pedido && !travado() && emPe().every(P => ['livre', 'golpe', 'pulo', 'dor', 'levanta'].includes(P.est))) { J.pedido = { t: 0, fala: null }; recolheTiros(); J.vai = 0; Som.musica(null); Entrada.limpa(); } return true;
}
function passoPedido() {
  const R = J.pedido, a = J.caida; R.t++; atualizaEfeitos(); aquieta();
  if (!R.fala) { let todos = true; emPe().forEach((q, i) => { const d = a.x + 66 + i * 28 - q.x, dy = [172, 186, 200, 178][i] - q.y; if (Math.abs(d) > 2) { todos = false; q.x += lim(d, -1.8, 1.8); q.dir = Math.sign(d); q.mov = 'walk'; q.anda += .1; } else q.dir = -1; q.y += lim(dy, -.8, .8); }); if ((todos && R.t > 50) || R.t > 260) { for (const q of emPe()) q.dir = -1; R.fala = comHeroi(PEDIDO); Entrada.limpa(); } }
  else a.pose = R.fala.i >= 2 ? 'fraca' : 'caida';
  if (Entrada.quer('pausa') || (R.fala && atualizaFala(R.fala))) { a.falou = true; a.pose = 'caida'; J.pedido = null; Entrada.limpa(); for (const q of emPe()) q.dir = 1; }
}
function telaPedido() { const R = J.pedido; if (!R) return; if (R.fala) desenhaFala(R.fala); if (J.t % 80 < 56) { const s = R.fala ? 'ENTER: SEGUIR · ESC: PULAR' : 'ESC: PULAR'; texto(s, VW - 8 - larg(s), 206, '#c8b8d0'); } }
function auroraNaCena() {
  const a = J.caida; if (!a || a.x - J.cam > VW + 60) return []; const x = Math.round(a.x - J.cam), y = Math.round(a.y - a.z), fraca = ['caida', 'fraca'].includes(a.pose);
  return [[a.y - 4, () => { if (!fraca) return desenhaAurora(a); g.globalAlpha = .4; elipse(x, a.y, a.pose === 'caida' ? 34 : 18, 3, '#0c0814'); g.globalAlpha = .1 + .05 * Math.sin(J.t * .06); elipse(x, y - 10, 40, 16, '#ffe28c'); g.globalAlpha = 1; sprite('aurora', a.pose, J.t / 46, x, y, a.dir); }]];
}

// ---------- a fase
Som.TEMAS.opera = { bpm: 126, baixo: [38, 0, 0, 45, 0, 0, 38, 0, 41, 0, 0, 45, 0, 44, 0, 43], muda: [0, 3, -2, 1], solo: [74, 0, 0, 77, 0, 0, 81, 0, 80, 0, 0, 77, 0, 0, 74, 0, 73, 0, 0, 76, 0, 0, 79, 0, 77, 0, 76, 0, 74, 0, 0, 0] };
Som.TEMAS.verdade = { bpm: 172, baixo: [38, 38, 50, 38, 38, 49, 38, 38, 41, 41, 53, 41, 37, 37, 49, 37], muda: [0, 3, 1, -2], solo: [74, 0, 77, 0, 81, 0, 80, 77, 0, 0, 74, 0, 73, 0, 76, 0, 86, 0, 0, 85, 0, 0, 81, 0, 82, 0, 81, 0, 77, 0, 73, 0] };
CHEGADA.cranio = 'O PALCO INTEIRO ESTÁ TREMENDO'; PREMIOS.push([]);
FASES.push({ nome: 'A ÓPERA DO OVERLORD', sub: 'FASE EXTRA: O TEATRO AMAZONAS POR DENTRO', cor: '#e06aff', larg: 2700, chefe: 'cranio', musica: 'opera', temaChefe: 'verdade', arte: 'f9', pisos: [['f1', 830], ['f9', 9999]], extra: true, ondas: [
  [60, [['raizal', 'piranhao'], ['piranhao', 'piranhao'], ['raizal', 'piranhao', 'piranhao']]],
  [480, [['ruina', 'piranhao'], ['raizal', 'raizal'], ['ruina', 'raizal']]],
  [920, [['bailarina', 'bailarina'], ['lustre^', 'bailarina'], ['maestro', 'lustre^', 'bailarina']], null, ['PLATEIA', 'CUIDADO COM O QUE ESTÁ PENDURADO NO TETO']],
  [1380, [['maestro', 'bailarina'], ['lustre^', 'lustre^', 'piranhao'], ['ruina', 'maestro']]],
  [1850, [['maestro', 'maestro', 'bailarina'], ['ruina', 'lustre^'], ['raizal', 'bailarina', 'piranhao'], ['ruina', 'maestro', 'lustre^']], null, ['O PALCO ESTÁ PERTO', 'TEM UMA LUZ FRACA LÁ NA FRENTE']]],
  quebra: [[230, 'caixa', 160, 'pilha'], [420, 'explosivo', 188, ''], [650, 'tambor', 158, 'coxinha'], [860, 'caixa', 198, 'pilha'], [1090, 'explosivo', 168, ''], [1290, 'tambor', 198, 'acai'], [1550, 'caixa', 158, 'coxinha'], [1770, 'explosivo', 190, ''], [2000, 'caixa', 200, 'pilha'], [2190, 'tambor', 160, 'acai'], [2250, 'caixa', 198, 'acai']] });
CENAS.push({ carros: [], cena: [['raizes', 120], ['r_entulho', 330], ['raizes', 560, 1], ['r_entulho2', 760], ['pilar', 850], ['poltronas', 960], ['poltronas', 1050], ['estatua', 1180], ['lustrao', 1290], ['castical', 1420], ['poltronas', 1480], ['pilar', 1600], ['partituras', 1700], ['piano', 1830], ['raizes', 1960], ['castical', 2080], ['estatua', 2160, 1], ['pilar', 2260], ['raizes', 2290, 1], ['castical', 2640]], anima: cam => {
  for (let i = 0; i < 30; i++) { const x = ((i * 53 - cam * .7) % (VW + 20) + VW + 20) % (VW + 20) - 10, y = 132 - (J.t * (.2 + i % 4 * .1) + i * 31) % 130, a = Math.sin(J.t * .05 + i); if (a > -.3) ret(x + a * 3, y, 1 + (i % 5 === 0), 1 + (i % 5 === 0), i % 3 ? '#b05ae0' : '#ffb0ff'); }      // poeira de luz roxa subindo
  for (const e of J.inimigos) { if (J.t % 4) continue; if (e.tipo === 'maestro') J.part.push({ x: e.x + rnd(-10, 6), y: e.y - .1, z: e.z + rnd(0, 18), vx: -e.dir * .5, vy: 0, vz: .4, g: 0, c: sorteia(ROXO), t: 14, tam: 3 }); if (e.tipo === 'lustre') J.part.push({ x: e.x + rnd(-24, 24), y: e.y + .1, z: e.z + rnd(36, 52), vx: 0, vy: 0, vz: .6, g: 0, c: sorteia(ROXO), t: 12, tam: 2 }); }
} });

// ---------- a virada: depois do FIM, uma luz muito forte sai do teatro
const VOLTA = [['cranio', 'VOCÊS QUEBRARAM SÓ A MINHA CASCA.'], ['cranio', 'EU ME ESCONDI NA LUZ DAQUELA IA. AGORA A FORÇA DELA É MINHA!'], ['ph', 'ELE AINDA ESTÁ VIVO... E A AURORA ESTÁ LÁ DENTRO!'], ['gabriel', 'EU AVISEI QUE FALTAVA TESTAR O TEATRO.'], ['cassio', 'ENTÃO A GENTE VOLTA E ACABA COM ELE DE VEZ. CORRE, TIME!']];
const LUZ_T = { teatro: 170, face: 350, mostra: 430, fala: 520, corre: 530, fim: 770 }, PORTA_T = [192, 92];      // PORTA_T: de onde sai a luz no desenho do teatro
function voltaAoTeatro() { iniciaFase(FASE_EXTRA, J.guarda || null); J.clarao = 20; }
function atoLuz(P, f, t) {
  const L = LUZ_T; if (t === 1) { Som.musica(null); Som.toca('tremor'); Som.toca('alarme'); } if (t < L.teatro) { J.tremor = 2 + t / 40; if (t % 40 === 0) Som.toca('tremor'); }
  if (t === L.teatro) { J.clarao = 20; Som.toca('grande'); Som.toca('poder'); } if (t > L.teatro && t < L.fala) { J.tremor = 3; if (t % 24 === 0) Som.toca('energia'); }
  if (t === L.mostra) { J.clarao = 20; J.tremor = 14; Som.toca('grande'); Som.toca('grave'); Som.musica('ameaca'); }
  if (t === L.fala) { f.fala = comHeroi(VOLTA); f.t++; Entrada.limpa(); } if (t === L.corre) { J.clarao = 12; J.tremor = 0; Som.musica('poder'); }
  if (t > L.corre + 20 && ['start', 'soco', 'pulo'].some(b => Entrada.quer(b))) return voltaAoTeatro(); if (t >= L.fim) voltaAoTeatro();
}
function feixesDoTeatro(k, t) {      // leque de luz que sai pela abertura
  const [cx, cy] = PORTA_T; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -1.57 + (i - 4) * .27 + Math.sin(t * .02 + i) * .05, w = .05 + i % 3 * .025, l = 300 * k; g.globalAlpha = (.16 + .08 * Math.sin(t * .11 + i * 2)) * k; g.fillStyle = i % 2 ? '#e8b0ff' : '#fff'; g.beginPath(); g.moveTo(cx, cy + 20); g.lineTo(cx + Math.cos(a - w) * l, cy + Math.sin(a - w) * l); g.lineTo(cx + Math.cos(a + w) * l, cy + Math.sin(a + w) * l); g.fill(); }
  for (const [r, a, c] of [[86, .1, '#c060ff'], [60, .16, '#e8b0ff'], [38, .26, '#fff'], [20, .6, '#fff']]) { g.globalAlpha = a * k; elipse(cx, cy, Math.round(r * k + Math.sin(t * .2) * 2), Math.round(r * .8 * k), c); } g.restore(); g.globalAlpha = 1;
}
function desenhaLuzDoTeatro(f) {
  const t = f.t, L = LUZ_T;
  if (t < L.teatro) {
    desenhaSol(PLACAR_T - 1); const k = lim((t - 20) / 140, 0, 1); g.globalAlpha = .5 * k; ret(0, 0, VW, VH, '#3a0a5a'); g.globalAlpha = 1; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { g.globalAlpha = .1 * k; ret(0, VH - 30 * k * (i + 1), VW, 30 * k * (i + 1), i % 2 ? '#fff' : '#d090ff'); } g.restore(); g.globalAlpha = 1;
    faixa(['DE REPENTE, UMA LUZ MUITO FORTE', 'SAIU DE DENTRO DO TEATRO AMAZONAS.'], t - 40, 130, 90);
  } else if (t < L.corre) {
    telaInteira('f8_teatro'); const k = lim((t - L.teatro) / 90, .2, 1); feixesDoTeatro(k, t);
    if (t > L.face) { const u = lim((t - L.face) / 90, 0, 1), e = u * u * (3 - 2 * u), s = .3 + e * 1.05, y = PORTA_T[1] + 24 + e * 78 + Math.sin(t * .05) * 3; g.save(); g.translate(192, Math.round(y)); g.scale(s, s); const q = t < L.mostra; sprite('cranio', f.fala && f.fala.quem[f.fala.i] === 'cranio' && f.fala.c < f.fala.l[f.fala.i].length * 2 ? (J.t % 16 < 8 ? 'laser' : 'fecha') : q ? 'fecha' : 'idle', J.t / 22, 0, 0, 1, { branco: q, alfa: q ? .5 + u * .5 : 1 }); g.restore(); }
    faixa(['O CÉU ESCURECEU OUTRA VEZ.', 'TINHA ALGUMA COISA VIVA LÁ DENTRO.'], t - L.teatro - 20, 150); if (t > L.mostra + 10 && !f.fala && t < L.fala) { ret(0, 172, VW, 30, 'rgba(10,6,20,.85)'); ret(0, 172, VW, 1, '#e06aff'); ret(0, 201, VW, 1, '#e06aff'); centro('A VERDADEIRA FACE DO OVERLORD', 180, '#e06aff', 2); }
  } else QUADROS.corre(t - L.corre);
}

// ---------- o final verdadeiro
const CURA = [['aurora', 'A MINHA LUZ VOLTOU. OBRIGADA POR NÃO DESISTIREM DE MIM.'], ['heroi', 'AMIGO NÃO DEIXA AMIGO PARA TRÁS. FOI VOCÊ QUEM DISSE.'], ['aurora', 'DO OVERLORD NÃO SOBROU NEM UMA LINHA. AGORA ACABOU DE VERDADE.'], ['aurora', 'E ESTE PALCO NÃO MERECE FICAR NO ESCURO. OLHEM SÓ!']];
const GALA_T = 640, VERDADE_T = 1540;
const textoVerdadeiro = () => [['O TEATRO QUE ELE QUIS CALAR', 'VOLTOU A TER MÚSICA.'], ['DO CÓDIGO CORROMPIDO NÃO SOBROU', 'NEM UM PONTO E VÍRGULA.'], ['E A AURORA NÃO FOI EMBORA DESTA VEZ:', 'AGORA ELA É DO TIME.'],
  cativosNaTurma().length ? [TURMA.map(h => PERS[h].nome).join(', ') + (cativosNaTurma().length > 1 ? ',' : ''), (cativosNaTurma().length > 1 ? '' : 'E ') + listaNomes(cativosNaTurma()) + '.'] : ['PH, GABRIEL, CARSIO, BRENO, DINO E GUSTAVO:', 'OS QUEBRADORES DE CÓDIGOS.'], ['MANAUS DORMIU EM PAZ.', 'E NINGUÉM MAIS MEXEU NO CÓDIGO NA SEXTA-FEIRA.']];
function comecaVerdadeiro() {
  J.cena = 'final'; J.t = 0; Object.assign(J, { congela: 0, proj: [], itens: [], motos: [], aliados: [], quebra: [], verde: 0, escuro: 0, combo: 0, pedido: null }); J.fin = { luz: 1 }; ato('cinzas'); if (!J.caida) montaAurora();
  for (const q of time()) { q.preso = null; q.tam = 1; q.x = lim(q.x, J.cam + 70, J.cam + 300); } festaDoTime(); avisa(CHEFES.cranio.queda, 'DESTRUÍDO ATÉ A ÚLTIMA LINHA', '#ffd65a', 110); Som.toca('vitoria');
}
function atoCinzas(P, f, t) {
  J.inimigos = J.inimigos.filter(e => e.hp > 0);
  if (P.est === 'vitoria') { passaFesta(); if (festaN() > 20 && festaN() < FESTA_T && Entrada.quer('start')) { pulaFesta(FESTA_T); Entrada.limpa(); } if (festaN() < FESTA_T) { f.t = 0; return; } for (const q of time()) { muda(q, 'livre'); Object.assign(q, { z: 0, festa: null, mov: 'idle' }); } }
  const a = J.caida; aquieta(); for (const q of emPe()) { const min = a.x + 52; if (q.x < min) { q.x += 1.6; q.dir = 1; q.mov = 'walk'; q.anda += .1; } else q.dir = -1; }
  if (t < 130) { const n = 34, x = a.x + rnd(-150, 190), z = rnd(30, 150); J.part.push({ x, y: a.y + 1, z, vx: (a.x - x) / n, vy: 0, vz: (16 - z) / n, g: 0, c: sorteia(OURO_LUZ), t: n, tam: 2 }); if (t % 26 === 0) Som.toca('energia'); }
  if (t === 60) { a.pose = 'fraca'; Som.toca('item'); } if (t === 130) { J.clarao = 14; Som.toca('poder'); Som.musica('salva'); a.pose = 'idle'; solta(40, a.x, a.y + 1, 30, OURO_LUZ, 4, 3); } if (t >= 130) { a.z += (14 + Math.sin(J.t * .06) * 3 - a.z) * .06; brilhoDela(a); }
  if (t === 190) { f.fala = comHeroi(CURA); f.t++; Entrada.limpa(); } if (t > 191) { a.pose = 'abre'; f.brilho = lim((t - 191) / 60, 0, 1); if (t === 200) Som.toca('sobe'); if (t > 256) { ato('gala'); J.clarao = 20; Som.toca('torcida'); } }
}
function atoGala(P, f, t) { if (t === 1 && Som.tema !== 'salva') Som.musica('salva'); if (t % 150 === 60) Som.toca('torcida'); if (t % 47 === 0) Som.toca('flash'); if (t >= GALA_T || (t > 40 && ['start', 'soco', 'pulo'].some(b => Entrada.quer(b)))) { ato('manha'); J.clarao = 14; } }
function atoManha(P, f, t) { if (t === 1 && Som.tema !== 'salva') Som.musica('salva'); if (t >= VERDADE_T) { if (!Menu.topo()) Menu.raiz('zerou'); if (t > VERDADE_T + 4) passoMenu(); } else if (t > 40 && ['start', 'soco', 'pulo'].some(b => Entrada.quer(b))) f.t = VERDADE_T; }
function desenhaCinzas(f) {
  desenhaMundo(); if (f.brilho) { g.globalAlpha = f.brilho; ret(0, 0, VW, VH, '#fff6d8'); g.globalAlpha = 1; } const v = J.avisos[0]; if (v) { ret(0, 18, VW, 34, 'rgba(16,8,26,.75)'); ret(0, 18, VW, 1, v.c); ret(0, 51, VW, 1, v.c); centro(v.titulo, 23, v.c, 2); centro(v.sub, 41, '#fff'); }
}
function desenhaGala(t) {
  telaInteira('f8_palco'); const l = turmaAgora(), n = l.length, passo = n > 6 ? 36 : 46, lista = l.map((h, i) => ({ h, i, x: 192 + (i - (n - 1) / 2) * passo, y: i % 2 ? 188 : 202 })).sort((a, b) => a.y - b.y);
  desenhaAurora({ x: J.cam + 192, y: 170, z: 34 + Math.sin(t * .05) * 3, dir: 1, pose: 'abre' });
  for (const o of lista) { elipse(o.x, o.y, 13, 3, 'rgba(12,8,20,.45)'); sprite(...alegre(o.h, (J.t + o.i * 9) / 5), o.x, o.y, 1); }
  for (let i = 0; i < 60; i++) { const y = (t * (.7 + i % 5 * .18) + i * 41) % 230 - 10, x = (i * 67 + Math.sin(t * .04 + i) * 9) % VW; ret(x, y, 2 + i % 2, 2, ['#ffd65a', '#ff5a8a', '#46ecff', '#8cffa8', '#fff'][i % 5]); }
  for (let i = 0; i < 4; i++) { const u = (t + i * 23) % 71; if (u < 4) { const x = (i * 97 + (t / 71 | 0) * 53) % VW; elipse(x, 208, 9 - u * 2, 7 - u, '#fff'); } }      // flashes da plateia
  faixa(['NAQUELA MESMA NOITE, AS CORTINAS', 'DO TEATRO AMAZONAS SE ABRIRAM DE NOVO.'], t - 30, 270, 6); faixa(['E A CIDADE INTEIRA FICOU DE PÉ', 'PARA APLAUDIR OS QUEBRADORES DE CÓDIGOS.'], t - 320, 300, 6);
}
function desenhaManha(t) {
  telaInteira('f8_gala'); const nasce = lim(t / 200, 0, 1); if (nasce < 1) { g.globalAlpha = (1 - nasce) * .6; ret(0, 0, VW, VH, '#241a4a'); g.globalAlpha = 1; }
  for (let i = 0; i < 5; i++) { const x = (J.t * .22 + i * 17 + (i % 2) * 9) % 460 - 40, y = 48 + Math.abs(i - 2) * 5 + Math.sin(J.t * .02 + i) * 2, b = (J.t + i * 7) % 24 < 12 ? 1 : -1; ret(x - 3, y - b, 3, 1, '#3c3258'); ret(x, y, 1, 1, '#3c3258'); ret(x + 1, y - b, 3, 1, '#3c3258'); }
  desenhaAurora({ x: J.cam + 192, y: 176, z: 18 + Math.sin(t * .05) * 3, dir: Math.sin(t * .01) > 0 ? 1 : -1, pose: 'idle', tam: .9 });
  vista().forEach(([n, x], i) => { g.globalAlpha = .4; elipse(x, 205, 15, 3, '#1c1024'); g.globalAlpha = 1; sprite(n, 'idle', (J.t + i * 22) / 46, x, 204); });
  const fim = narracao(textoVerdadeiro(), t); frase('FIM', 8, t, fim, 9999, '#ffd65a', 3); frase('AGORA É DE VERDADE. OBRIGADO POR JOGAR!', 36, t, fim + 40, VERDADE_T, '#fff');
}
