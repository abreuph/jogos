// Marcelo: desenvolvedor e cozinheiro, mestre do cara roxo. Frigideira, faca, rolo de massa, fogo e panela de pressao; cada golpe tempera, e o prato pronto recupera o time. O especial e um banquete.
'use strict';
const COR_FOGAO = ['#fff2b0', '#ffb03c', '#ff6e3a', '#e02a1a'], COR_CARA = ['#7a2a9a', '#a84ac8', '#d88af0', '#5a3420'], COR_SAL = ['#fff', '#e8f4ff', '#bcd4e8'];
// chamas que andam para a frente e somem: quem fica no caminho queima
function chama(P, dx, z, v, dura, dano, tam = 1) { J.proj.push({ tipo: 'm_fogo', x: P.x + P.dir * dx, y: P.y + rnd(-5, 5), z, vx: P.dir * v * rnd(.8, 1.15), vz: rnd(-.1, .3), dir: P.dir, t: 0, dura, dano, tam, gira: rnd(0, 6) }); }
function marmita(x, y) { const i = novoItem('marmita', x, y, 30); J.itens.push(i); return i; }
function atualizaMarcelo(P) {
  recarregaArma(P); const novos = Math.max(0, J.combo - (P.viu || 0)); P.viu = J.combo; P.tempero = lim((P.tempero || 0) + novos * 3.4 - .012, 0, 100);
  if (P.tempero >= 100) { P.tempero = 0; marmita(P.x + P.dir * 34, P.y + 1); flutua('CARÁ NO PONTO!', P.x, P.y, 78, '#ffd65a', 60); Som.toca('sino'); }
  if (P.queimando > 0 && P.est !== 'golpe') P.queimando = 0;
}
// os quatro que chegaram depois: a arma (L) volta sozinha, uma de cada vez
function recarregaArma(P) { P.volta = (P.volta || []).map(t => t - 1); while (P.volta[0] <= 0) { P.volta.shift(); if (P.crocs < P.arma) { P.crocs++; Som.toca('pega'); } } }
const gastaArma = (P, t) => { P.volta = [...(P.volta || []), P.pod.crocs ? t * .7 : t].sort((a, b) => a - b); };
const perto2 = (e, x, y, dx, dy) => Math.abs(e.x - x) < dx + e.larg && Math.abs(e.y - y) < dy + (e.prof || 0);

function golpeMarcelo(P, G, q) {
  if (G.fogo && q === 1) { if (P.t % 3 === 0) { chama(P, 30, rnd(26, 38), 1.7, 15, 4); if (P.t % 9 === 0) Som.toca('chama'); } }
  if (G.bafo && q === 1) { chama(P, 16, rnd(40, 48), 4.4, 24, 5, 1.2); if (P.t % 5 === 0) Som.toca('chama'); if (P.t % 6 === 0) solta(2, P.x - P.dir * 6, P.y, 52, ['#fff', '#c8b8d0'], 1.2, 2); }
  if (G.garcom && P.t % 4 === 0) J.part.push({ bola: 3, x: P.x + P.dir * 22, y: P.y, z: 62, vx: 0, vy: 0, vz: .5, g: 0, t: 14, t0: 40 });
  if (P.soltou || q < 1) return;
  if (G.sal) { P.soltou = true; Som.toca('chuvinha'); J.proj.push({ tipo: 'm_sal', x: P.x + P.dir * 52, y: P.y, z: 0, dir: P.dir, t: 0, bateu: new Set() }); }
  if (G.rola) { P.soltou = true; Som.toca('rola'); J.proj.push({ tipo: 'm_rolo', x: P.x + P.dir * 26, y: P.y, z: 0, vx: P.dir * 4.8, dir: P.dir, t: 0, bateu: new Set() }); }
}
function arMarcelo(P) {
  if (Entrada.quer('soco')) { P.ar = 'facas'; P.vz = Math.max(P.vz, 2.2); P.vx = -P.dir * .6; Som.toca('metal'); for (let i = 0; i < 3; i++) J.proj.push({ tipo: 'm_faca', x: P.x + P.dir * 16, y: P.y + (i - 1) * 5, z: P.z + 34, vx: P.dir * (3 + i * 1.3), vz: -3.6 + i * .45, dir: P.dir, t: -i * 3 }); }
  else if (Entrada.quer('chute')) { P.ar = 'panela'; P.vz = Math.min(P.vz, -4.8); P.vx = P.dir * 1.6; Som.toca('vento'); }
  else if (P.crocs > 0 && Entrada.quer('crocs')) lancaArma();
}
function tampaRobo(P) {      // caiu com a panela na cabeca deles: quem estava embaixo fica tampado
  if (P.ar !== 'panela') return; treme(6, 4); Som.toca('sino'); Som.toca('tremor'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 6, v: 3.6, t: 13, c: '#e8f4ff', chao: true }); solta(16, P.x, P.y, 4, ['#fff', '#c8d4e8', '#8a7a98'], 2.8, 2); let n = 0;
  for (const e of alvos()) if (perto2(e, P.x, P.y, 34, 18) && e.z < 40) { fere(e, { dano: danoMao(15), emp: .4, dir: Math.sign(e.x - P.x) || P.dir, atordoa: 70, peso: 44, forte: true }, e.x, e.alt * .8); if (!e.chefe && e.hp > 0) { e.tampado = 70; n++; } } if (n) flutua('TAMPADO!', P.x, P.y, 80, '#e8f4ff', 40); quebraEm(P.x, P.y, 30, 16);
}
function jogaPressao(P) {      // L: a panela de pressao apita, treme e explode
  gastaArma(P, 380); Som.toca('crocs'); J.proj.push({ tipo: 'm_pressao', x: P.x + P.dir * 20, y: P.y, z: P.z + 42, vz: 2.2, vx: P.dir * 2.9, dir: P.dir, t: 0, chia: 0, grande: !!P.pod.crocs });
}
function projMarcelo(p, P) {
  if (p.tipo === 'm_fogo') {
    p.x += p.vx; p.vx *= .97; p.z += p.vz; if (p.t > p.dura) { p.fim = true; return; }
    for (const e of alvos()) if (toca(p, e, 9 * p.tam, 11, 26) && J.tempo - (e.fogoT || -99) > 7) { e.fogoT = J.tempo; queima(e); fere(e, { dano: danoMao(p.dano), emp: .4, dir: p.dir, atordoa: 26, peso: 7, semPausa: true }, e.x, p.z + 8); } if (p.t === 4) quebraEm(p.x, p.y, 10, 12);
  } else if (p.tipo === 'm_faca') {
    if (p.t < 0) return; if (p.presa) { if (p.t - p.presa > 40) p.fim = true; return; } p.x += p.vx; p.z += p.vz;
    const e = alvos().find(o => toca(p, o, 7, 12, 16)); if (e) { p.fim = true; Som.toca('metal'); return fere(e, { dano: danoMao(9), emp: .9, dir: p.dir, atordoa: 26, peso: 14 }, p.x, p.z); } if (p.z <= 3) { p.z = 3; p.presa = p.t; Som.toca('tecla'); solta(3, p.x, p.y, 1, FAISCA, 1.4, 1); }
  } else if (p.tipo === 'm_pressao') {
    if (p.z > 0 || p.vz > 0) { p.vz -= .2; p.z = Math.max(0, p.z + p.vz); p.x += p.vx; if (p.z === 0) { p.vx *= .3; if (Math.abs(p.vz) > 1.4) p.vz *= -.35; else p.vz = 0; Som.toca('metal'); } }
    if (p.vx && alvos().some(e => toca(p, e, 7, 12, 14))) { p.vx = 0; p.vz = Math.min(p.vz, 0); Som.toca('metal'); }      // bateu em alguem: cai aos pes dele, em vez de passar por cima
    p.chia++; if (p.chia % 12 === 0) { Som.toca('panela'); solta(2, p.x, p.y, 24, ['#fff', '#d8e8f0'], 1.2, 3); } if (p.chia < 74 && !alvos().some(e => p.chia > 26 && perto2(e, p.x, p.y, 6, 9))) return;
    p.fim = true; const k = p.grande ? 1.4 : 1; explosao(p.x, p.y, 14, 1.7 * k); J.aneis.push({ x: p.x, y: p.y, z: 0, r: 8, v: 5 * k, t: 14, c: '#ffb03c', chao: true }); solta(20, p.x, p.y, 20, COR_CARA, 4, 3); solta(8, p.x, p.y, 20, ['#fff', '#ffd65a'], 3, 2); flutua('PSSSHHH!', p.x, p.y, 60, '#d88af0', 40);      // cara roxo para todo lado
    for (const e of alvos()) if (perto2(e, p.x, p.y, 56 * k, 27 * k)) { queima(e, true); fere(e, { dano: danoMao(28), emp: 3.4, sobe: 4.4, cai: true, dir: Math.sign(e.x - p.x) || p.dir, peso: 50, forte: true }, e.x, 24); } quebraEm(p.x, p.y, 52 * k, 26);
  } else if (p.tipo === 'm_rolo') {
    p.x += p.vx; if (p.t % 3 === 0) solta(1, p.x - p.dir * 9, p.y, 1, ['#fff', '#f0e0c0'], 1.2, 2); if (p.t % 14 === 0) Som.toca('rola');
    for (const e of alvos()) if (!p.bateu.has(e) && toca(p, e, 13, 15, 20)) { p.bateu.add(e); fere(e, { dano: danoMao(14), emp: 1.4, sobe: 1.8, cai: true, dir: p.dir, peso: 36, forte: true, semPausa: true }, e.x, 10); if (!e.chefe) flutua('ESTICADO!', e.x, e.y, 46, '#f0e0c0', 34); } quebraEm(p.x, p.y, 13, 14); if (p.t > 64 || p.x < J.cam - 20 || p.x > J.cam + VW + 20) p.fim = true;
  } else if (p.tipo === 'm_sal') {      // o sal entra no circuito: param todos os que estiverem embaixo
    if (p.t < 26) for (let i = 0; i < 3; i++) J.part.push({ x: p.x + rnd(-36, 36), y: p.y + rnd(-12, 12), z: rnd(50, 74), vx: 0, vy: 0, vz: -2.4, g: 0, c: sorteia(COR_SAL), t: 24, tam: 1 });
    if (p.t > 8) for (const e of alvos()) if (!p.bateu.has(e) && perto2(e, p.x, p.y, 40, 19)) { p.bateu.add(e); fere(e, { dano: danoMao(9), emp: 0, dir: p.dir, atordoa: 84, peso: 50, semPausa: true }, e.x, 40); solta(8, e.x, e.y + 1, 40, ['#fff', '#46ecff', '#ffd65a'], 2, 1); Som.toca('energia'); } if (p.t > 32) p.fim = true;
  } else if (p.tipo === 'm_prato') {
    p.x += p.vx; p.y += p.vy; if (p.t % 2) J.part.push({ bola: 4, x: p.x - p.vx, y: p.y - .1, z: p.z, vx: 0, vy: 0, vz: .2, g: 0, t: 12, t0: 22 });
    for (const e of alvos()) if (!p.bateu.has(e) && toca(p, e, 12, 13, 24)) { p.bateu.add(e); queima(e, true); fere(e, { dano: 26, emp: 3, sobe: 3.4, cai: true, dir: Math.sign(p.vx) || 1, peso: 44, forte: true, semPausa: true }, e.x, p.z); solta(8, e.x, e.y + 1, p.z, ['#fff', ...COR_CARA], 3, 3); } quebraEm(p.x, p.y, 12, 12); if (p.t > 80) p.fim = true;
  } else if (p.tipo === 'm_panelao') { if (P.est !== 'banquete') p.sai = (p.sai || 0) + 1; if (p.sai > 20) p.fim = true; }
}
function labareda(x, y, r, h, n = 7) { for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, k = (1 - Math.abs(u) * .6) * h * (.7 + .3 * Math.sin(J.t * .5 + i * 2.3)); for (let j = 0; j < 4; j++) { const w = (4 - j) * r / n * .62, z = k * (1 - j * .22); ret(x + u * r - w, y - z, w * 2, z, ['#c8281a', '#ff6e3a', '#ffb03c', '#fff2b0'][j]); } } }
function desenhaProjMarcelo(p, x, y) {
  if (p.tipo === 'm_fogo') { const k = p.t / p.dura, r = (3 + k * 7) * p.tam; elipse(x, y, r | 0, r * .8 | 0, k > .75 ? 'rgba(90,40,50,.6)' : k > .45 ? '#e0462a' : '#ff8a3c'); if (k < .75) elipse(x - p.dir * 2, y + 1, r * .55 | 0, r * .5 | 0, k < .4 ? '#fff2b0' : '#ffb03c'); }
  else if (p.tipo === 'm_faca') { if (p.t >= 0) sprite('tralha', 'faca', p.presa ? 2 : 1, x, y, p.dir); }
  else if (p.tipo === 'm_pressao') { const s = p.chia > 30 ? (J.t % 4 < 2 ? 1 : -1) * (p.chia > 54 ? 2 : 1) : 0; sprite('tralha', 'pressao', 0, x + s, y, p.dir, { }); if (p.chia > 54 && J.t % 6 < 3) { g.globalAlpha = .5; sprite('tralha', 'pressao', 0, x + s, y, p.dir, { branco: true, alfa: .5 }); g.globalAlpha = 1; } }
  else if (p.tipo === 'm_rolo') sprite('tralha', 'rolo', p.t / 2, x, y - 8, p.dir);
  else if (p.tipo === 'm_prato') { labareda(x, y + 2, 11, 12, 5); sprite('tralha', 'prato', 0, x, y + 6, p.vx < 0 ? -1 : 1); }
  else if (p.tipo === 'm_panelao') { const q = p.sai ? 1 - p.sai / 20 : 1, cai = Math.max(0, 190 - p.t * p.t * .42), s = p.t > 60 && p.t < 232 ? Math.sin(J.t * .9) * 1.2 : 0; g.globalAlpha = Math.max(0, q); elipse(x, p.y, 40, 6, 'rgba(12,8,20,.55)'); if (p.t > 26) labareda(x, p.y + 3, 38, 13 + (p.t > 170 ? 8 : 0), 11); for (const [t0, dx, d] of [[26, -10, 1], [34, 12, -1], [42, 0, 1]]) { const u = p.t - t0; if (u > 0 && u < 16) sprite('tralha', 'cara', 0, x + dx, p.y - 50 - (16 - u) ** 2 * .55, d); } sprite('tralha', 'panelao', 0, x + s, p.y - cai, 1); if (p.t > 226) { const u = p.t - 226; if (u < 60) sprite('tralha', 'tampa', 0, x + u * 1.4, p.y - 60 - u * 5 + u * u * .06, 1); } else sprite('tralha', 'tampa', 0, x - 36, p.y - cai + 2, 1); g.globalAlpha = 1; }
}
SEM_SOMBRA.push('m_fogo', 'm_sal', 'm_panelao');

// ---------- especial (I): BANQUETE. A tela trava, cai um panelao, os robos viram ingrediente e a tampa voa
const BANQ = { cai: 22, puxa: 56, prova: 176, tampa: 226, fim: 286 };
function abreBanquete() {
  const P = J.ph; if (!podeEspecial(P)) return; gastaEspecial(P); muda(P, 'banquete'); comecaTrava(); P.dir = 1; P.panela = []; J.proj.push({ tipo: 'm_panelao', x: J.cam + 192, y: 188, z: 0, t: 0, dir: 1 }); Som.toca('sino');
}
function estadoBanquete(P, t) {
  P.inv = 4; const cx = J.cam + 192, cy = 188; P.x += (cx - 62 - P.x) * .14; P.y += (cy + 1 - P.y) * .14; P.dir = 1; J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo));
  if (t === BANQ.cai) { treme(9, 4); Som.toca('tremor'); Som.toca('metal'); solta(18, cx, cy, 0, ['#8a7a98', '#c8b8d0'], 3.4, 3); }
  if (t === 34) { Som.toca('chama'); flutua('HOJE TEM CARÁ!', cx, cy, 118, '#d88af0', 80); } if (t > 34 && t % 16 === 0 && t < BANQ.tampa) Som.toca('borbulha');
  if (t > 40 && t < BANQ.tampa && t % 4 === 0) J.part.push({ x: cx + rnd(-22, 22), y: cy + .2, z: 58, vx: rnd(-.3, .3), vy: 0, vz: rnd(.5, 1.2), g: 0, c: sorteia(['#d88af0', '#a84ac8', '#fff']), t: 30, tam: 3 });
  if (t >= BANQ.puxa && t < BANQ.tampa) for (const e of alvosNaTela()) if (!P.panela.some(l => l.e === e)) { P.panela.push({ e, n: P.panela.length, x: e.x, y: e.y, z: e.z, t: BANQ.puxa + Math.min(80, P.panela.length * 11) }); e.foto = e.danca = e.amor = 0; e.raio = 0; if (!e.chefe) { e.vez = false; for (const q of time()) if (q.preso === e) q.preso = null; muda(e, 'anda'); } }
  for (const l of P.panela || []) {
    const e = l.e, u = lim((t - Math.max(l.t, BANQ.puxa)) / 34, 0, 1); if (e.hp <= 0 || u <= 0) continue;
    if (e.chefe) { if (t % 18 === 0 && t < BANQ.tampa) { J.proj.push({ tipo: 'm_fogo', x: cx, y: cy, z: 60, vx: (e.x - cx) / 26, vz: .6, dir: Math.sign(e.x - cx) || 1, t: 0, dura: 26, dano: 4, tam: 1.2, gira: 0 }); Som.toca('chama'); } continue; }      // chefe nao cabe na panela: leva caldo quente
    e.x = l.x + (cx - l.x) * u; e.y = l.y + (cy - .5 - l.y) * u; e.z = l.z * (1 - u) + 40 * u + Math.sin(u * 3.14) * 74; e.dir = t % 8 < 4 ? 1 : -1; e.vx = 0;
    if (u === 1) { e.hp = 0; destroi(e); Som.toca('agua'); solta(14, cx, cy + 1, 58, COR_CARA, 3.2, 3); treme(3, 1); }
  }
  if (t === BANQ.prova + 6) flutua('HUMMM...', P.x, P.y, 82, '#fff', 34);
  if (t === BANQ.tampa) {
    J.clarao = 14; treme(12, 8); Som.toca('grande'); Som.toca('sino'); flutua('BOM APETITE!', cx, cy, 126, '#ffd65a', 80); solta(46, cx, cy, 60, [...COR_CARA, '#fff', '#5ac83c'], 5, 3); for (const [r, c] of [[10, '#fff'], [26, '#d88af0'], [44, '#7a2a9a']]) J.aneis.push({ x: cx, y: cy, z: 0, r, v: 9, t: 20, c, chao: true });
    for (const e of alvosNaTela()) { queima(e, true); fere(e, { dano: e.chefe ? (P.pod.lente ? 92 : 62) : 999, emp: 4.4, sobe: 4, cai: true, dir: Math.sign(e.x - cx) || 1, peso: 60, forte: true, semPausa: true }, e.x, e.z + 26); }
    for (const Q of comVida()) { const c = P.pod.lente ? 40 : 28; Q.hp = Math.min(Q.hpMax, Q.hp + c); flutua('+' + c, Q.x, Q.y, 66, '#8cf082', 60); }      // o time inteiro come
  }
  if (t > BANQ.fim) { muda(P, 'livre'); P.inv = 50; P.panela = []; Entrada.limpa(); }
}
// ---------- furia (U): rodizio. Pratos em chamas saem para todo lado
function estadoRodizio(P, t) {
  P.inv = 6; if (t % 7 === 1 && t < 96) { const n = t / 7 | 0, d = n % 2 ? 1 : -1, e = alvos().filter(o => (o.x - P.x) * d > 0)[n % 3], vy = e ? lim((e.y - P.y) / Math.max(20, Math.abs(e.x - P.x)) * 5.4, -2, 2) : (n % 3 - 1) * .7; P.dir = d; J.proj.push({ tipo: 'm_prato', x: P.x + d * 20, y: P.y, z: 34, vx: d * 5.4, vy, dir: d, t: 0, bateu: new Set() }); Som.toca('vento'); Som.toca('chama'); }
  if (t > 108) { muda(P, 'livre'); P.inv = 40; Entrada.limpa(); }
}
function quadroMarcelo(P) {
  const t = P.t; if (P.est === 'banquete') return t < BANQ.cai ? ['ergue', 0] : t < BANQ.prova ? ['mexe', t / 7] : t < BANQ.tampa ? ['prova', 0] : ['ergue', 0];
  if (P.est === 'rodizio') return ['frigi', t % 7 < 4 ? 1 : 0]; if (P.est === 'crocs') return ['joga', P.t < 7 ? 0 : 1]; return null;
}
function hudMarcelo(P) {      // a panela esquenta com os golpes; cheia, sai um prato
  const x = 84, y = 38, k = (P.tempero || 0) / 100; ret(x, y, 58, 11, 'rgba(36,14,8,.82)'); ret(x + 2, y + 4, 9, 5, '#8a94a8'); ret(x + 1, y + 3, 11, 1, '#e8f4ff'); ret(x + 11, y + 5, 3, 1, '#3a3044'); if (J.t % 20 < 10 && k > .3) ret(x + 5, y + 1, 1, 2, '#fff'); if (k > .7) ret(x + 8, y + (J.t % 10 < 5 ? 0 : 1), 1, 2, '#fff');
  texto('CARÁ', x + 17, y + 1, k > .8 && J.t % 16 < 8 ? '#ffd65a' : '#fff', 1, null); ret(x, y + 10, 58, 1, '#3a1450'); ret(x, y + 10, 58 * k, 1, '#d88af0');
}
chegaHeroi('marcelo', { nome: 'MARCELO', vel: [1.35, 2.55], hp: 115, arma: 2, ini: { S: 'm_frigi', C: 'm_flamba', R: 'm_bandeja' }, nomes: { SSSS: 'FRIGIDEIRA DE FERRO', SSC: 'BAFO DE PIMENTA', SSL: 'CHUVA DE SAL', CC: 'BAFO DE PIMENTA' }, icone: { soco: 'ic_frigi', crocs: 'ic_pressao', lente: 'ic_chapeu' }, rosto: 'rosto',
  cor: '#ff8a3c', sprArma: 'ic_panela', resumo: ['DEV COZINHEIRO: O CARÁ DELE', 'CURA O TIME. O ESPECIAL', 'É UM BANQUETE'], barras: [4, 3, 4], semArma: 'A PANELA ESTÁ NO FOGO', furia: 'RODÍZIO DE CARÁ!',
  cmd: [['J / K', 'FRIGIDEIRADA / FLAMBADO'], ['L', 'PANELA DE PRESSÃO: APITA E EXPLODE'], ['I', 'BANQUETE: CALDO DE CARÁ COM ROBÔ'], ['U', 'RODÍZIO DE CARÁ (COM O REATOR)']],
  combos: [['J J J J', 'PANQUECA E FRIGIDEIRA DE FERRO'], ['J J K', 'BAFO DE PIMENTA'], ['J J L', 'CHUVA DE SAL (DÁ CURTO)'], ['CORRER + J', 'GARÇOM APRESSADO'], ['CORRER + K', 'ROLO DE MASSA'], ['PULO + J', 'TRÊS FACAS'], ['PULO + K', 'PANELA NA CABEÇA']],
  poder: { soco: ['FRIGIDEIRA DE FERRO', 'GOLPES E FOGO +40%'], crocs: ['PRESSÃO TOTAL', 'EXPLOSÃO MAIOR E VOLTA MAIS RÁPIDO'], lente: ['CHAPÉU DE CHEF', 'BANQUETE MAIS FORTE E CARREGA ANTES'], reator: ['REATOR DE ANDROIDE', 'APERTE U: RODÍZIO!'] } }, {
  m_frigi: { anim: 'frigi', t: [4, 6, 5], bate: [1], alc: 44, dano: 10, emp: .7, atordoa: 26, peso: 12, av: .8, S: 'm_pica', C: 'm_flamba' },
  m_pica: { anim: 'pica', t: [3, 3, 3, 3, 3, 5], bate: [0, 2, 4], alc: 42, dano: 5, emp: .4, atordoa: 26, peso: 6, av: .4, serie: true, corta: 3, S: 'm_vira', C: 'm_sopra', L: 'm_sal' },
  m_vira: { anim: 'vira', t: [5, 9, 6], bate: [1], alc: 40, dano: 11, emp: .3, sobe: 5, cai: true, peso: 26, av: .8, alt: 70, S: 'm_esmaga', C: 'm_sopra', L: 'm_sal' },
  m_esmaga: { anim: 'esmaga', t: [9, 6, 13], bate: [1], alc: 46, dano: 24, emp: 1.4, sobe: 3.6, cai: true, peso: 46, av: 1, alt: 74, forte: true, chao: true },
  m_flamba: { anim: 'flamba', t: [5, 16, 6], bate: [1], alc: 34, dano: 5, emp: .4, atordoa: 26, peso: 8, fogo: true, C: 'm_sopra', S: 'm_pica' },
  m_sopra: { anim: 'sopra', t: [6, 26, 8], bate: [], alc: 0, dano: 0, bafo: true, corta: 9 },
  m_sal: { anim: 'sal', t: [6, 26, 8], bate: [], alc: 0, dano: 0, sal: true, corta: 9 },
  m_bandeja: { anim: 'bandeja', t: [30], bate: [0], alc: 34, dano: 15, emp: 3.4, sobe: 3.2, cai: true, peso: 32, corre: 4.3, forte: true, garcom: true },
  m_rolo: { anim: 'rolo', t: [7, 12, 6], bate: [], alc: 0, dano: 0, av: 2, rola: true, corta: 9 } },
  { proj: ['m_fogo', 'm_faca', 'm_pressao', 'm_rolo', 'm_sal', 'm_prato', 'm_panelao'], atualiza: atualizaMarcelo, golpe: golpeMarcelo, ar: arMarcelo, cai: tampaRobo, arma: jogaPressao, projeta: projMarcelo, desenhaProj: desenhaProjMarcelo, estados: { banquete: estadoBanquete, rodizio: estadoRodizio }, corrida: ['m_rolo', 'ROL'], furia: 'rodizio', especial: () => abreBanquete(), hud: hudMarcelo, quadro: quadroMarcelo, trava: ['#1c0a04', '#ff8a3c'] });
TRAVA.push('banquete');
