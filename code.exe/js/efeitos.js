// Particulas, aneis, textos que flutuam e projeteis.
'use strict';
const J = { cena: 'titulo', pers: 'ph', motos: [], aliados: [], t: 0, cam: 0, tremor: 0, congela: 0, inimigos: [], proj: [], part: [], aneis: [], itens: [], quebra: [], avisos: [], placar: 0, combo: 0, comboT: 0, comboMax: 0 };

const treme = (n, c = 0) => { J.tremor = Math.max(J.tremor, n); J.congela = Math.max(J.congela, c); };
function solta(n, x, y, z, cores, f = 2, tam = 2) {
  if (J.part.length > 420) return;
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, f); J.part.push({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .35, vz: rnd(.2, f * 1.3), g: .12, c: sorteia(cores), t: rnd(14, 34), tam: rnd(1, tam + 1) | 0 }); }
}
// ---------- folhas de efeito (assets/efeitos.js): chama, explosao, bafo de fogo, bola de fogo, energia, golpe e fumaca
const PINTADA = {};
function pintada(folha, cor) {      // a folha cinza ganha a cor pedida, uma vez so
  const n = folha + cor; if (PINTADA[n]) return PINTADA[n]; const im = IMG[folha], c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return PINTADA[n] = c;
}
/* i: quadro (da a volta) | k: tamanho | gira: angulo | cor: pinta a folha cinza */
function fx(folha, anim, i, x, y, { k = 1, dir = 1, gira = 0, cor, alfa } = {}) {
  const s = SPRITES[folha], l = s.anims[anim], n = l.length, q = l[((Math.floor(i) % n) + n) % n], e = s.e;
  g.save(); g.translate(Math.round(x), Math.round(y)); if (gira) g.rotate(gira); g.scale(dir * k, k); if (alfa !== undefined) g.globalAlpha *= alfa;
  g.drawImage(cor ? pintada(folha, cor) : IMG[folha], q % s.cols * s.w * e, (q / s.cols | 0) * s.h * e, s.w * e, s.h * e, -s.ox, -s.oy, s.w, s.h); g.restore();
}
const fogueira = (x, y, k = 1, fase = 0, larga = false) => fx('fx_chama', larga ? 'larga' : 'alta', J.t / 6 + fase, x, y, { k, dir: fase % 2 ? -1 : 1 });
function colorido(folha, anim, i, x, y, cor, op) { fx(folha, anim, i, x, y, { ...op, cor }); fx(folha, 'brilho', i, x, y, op); }      // corpo na cor de quem atirou, brilho branco por cima
const energia = (x, y, r, cor, dir = 1) => colorido('fx_energia', 'gira', J.t / 4, x, y, cor, { k: r / 14, dir });
const especialDoCarsio = () => time().some(P => P.est === 'programa');      // o especial dele fica com os efeitos de sempre
const FAISCA = ['#fff', '#ffe89a', '#ffb03c'], SUCATA = ['#8ea4be', '#56586e', '#383a4a', '#ffb03c'], FOGO = ['#fff2b0', '#ffb03c', '#f06a2a', '#7a2a34'];
function impacto(x, y, z, forte) {
  solta(forte ? 12 : 6, x, y, z, FAISCA, forte ? 3 : 2); const velha = especialDoCarsio();
  J.part.push({ estrela: forte ? 11 : 7, velha, gira: velha ? 0 : rnd(0, 6.28), x, y: y + 1, z, vx: 0, vy: 0, vz: 0, g: 0, c: '#fff', t: velha ? 7 : 10, t0: 10, tam: 1 });
}
function explosao(x, y, z, k = 1) {
  const velha = especialDoCarsio(); solta((velha ? 16 : 11) * k, x, y, z, FOGO, 2.4 * k, 3); solta(9 * k, x, y, z, SUCATA, 3 * k, 3);
  if (!velha) { const n = k > 1.2 ? 3 : 1; for (let i = 0; i < n; i++) J.part.push({ boom: k * (i ? .46 : .72), x: x + (i ? rnd(14, 22) * k * (i % 2 ? 1 : -1) : 0), y: y + .2, z: z + (i ? rnd(-4, 16) * k : 4), vira: Math.random() < .5 ? -1 : 1, vx: 0, vy: 0, vz: .25, g: 0, t: 27 + i * 5, t0: 27 }); }
  else for (let i = 0; i < 5 * k; i++) J.part.push({ velha, bola: rnd(4, 9) * k, x: x + rnd(-9, 9) * k, y, z: z + rnd(-8, 12) * k, vx: rnd(-.3, .3), vy: 0, vz: rnd(.1, .6), g: 0, t: rnd(12, 26), t0: 26 });
  if (velha) J.aneis.push({ x, y, z, r: 4, v: 2.6 * k, t: 12, c: '#ffe89a' });
  Som.toca(k > 1.4 ? 'grande' : 'explode'); treme(4 * k);
}
function flutua(t, x, y, z, c = '#fff', dur = 50) { J.part.push({ txt: t, x, y, z, vx: 0, vy: 0, vz: .5, g: 0, c, t: dur }); }
function avisa(titulo, sub, c = '#ffd65a', dur = 210) { J.avisos.push({ titulo, sub, c, t: 0, dur }); }

function atualizaEfeitos() {
  for (const p of J.part) { p.t--; p.x += p.vx; p.y += p.vy; p.z += p.vz; if (p.g) { p.vz -= p.g; if (p.z < 0) { p.z = 0; p.vz *= -.45; p.vx *= .6; } } }
  J.part = J.part.filter(p => p.t > 0);
  for (const a of J.aneis) { a.t--; a.r += a.v; }
  J.aneis = J.aneis.filter(a => a.t > 0);
  if (J.avisos[0] && ++J.avisos[0].t > J.avisos[0].dur) J.avisos.shift();
  if (J.tremor > 0) J.tremor = Math.max(0, J.tremor - .5);
}
const SEM_SOMBRA = [];      // projeteis que nao fazem sombra no chao
function desenhaParticula(p) {
  const x = p.x - J.cam, y = p.y - p.z; if (p.cor) return coracao(x + Math.sin(p.t * .3) * 2, y, p.t < 8 ? p.r / 2 : p.r, p.c);
  if (p.eco) return sprite(p.eco[0], p.eco[1], p.eco[2], x, y, p.dir, { alfa: Math.min(.6, p.t / 24) });
  if (p.emote) return sprite('live', p.emote, J.t / 5, x, y, 1, { alfa: Math.min(1, p.t / 12) });
  if (p.txt) return texto(p.txt, lim(x - larg(p.txt) / 2, 4, VW - 4 - larg(p.txt)), Math.max(54, y), p.c);
  if (p.nuvem) return fx('fx_fumaca', 'some', (1 - p.t / p.t0) * 4.9, x, y, { k: p.nuvem, dir: p.vira, cor: p.c, alfa: .8 });
  if (p.boom) { if (p.t <= p.t0) fx('fx_boom', 'boom', (p.t0 - p.t) / p.t0 * 8, x, y, { k: p.boom, dir: p.vira }); return; }
  if (p.estrela && !p.velha) return fx('fx_golpe', 'golpe', Math.min(3, (1 - p.t / (p.t0 || p.t)) * 4), x, y, { k: p.estrela / 15, gira: p.gira || 0 });
  if (p.estrela) { const r = p.estrela * p.t / 7; for (let i = -r; i <= r; i++) { const w = Math.max(1, (r - Math.abs(i)) / 3.5); ret(x + i, y - w / 2, 1, w, '#fff'); ret(x - w / 2, y + i, w, 1, '#ffe89a'); } return; }
  if (p.bola && !p.velha) { const k = p.t / p.t0, v = Math.abs(p.vx) > 1.5; return fx('fx_bafo', 'bafo', lim((1 - k) * 6, 0, 5), x, y, { k: p.bola / 8.5 * (.75 + k * .35), dir: p.bola * 97 & 1 ? -1 : 1, gira: v ? Math.sign(p.vx) * -1.57 : 0 }); }
  if (p.bola) { const k = p.t / p.t0, r = Math.max(1, Math.round(p.bola * (.4 + k * .7))); elipse(x, y, r, r, k > .7 ? '#fff2b0' : k > .45 ? '#ffb03c' : k > .25 ? '#d8502c' : '#4a2a44'); return; }
  ret(x, y, p.tam, p.tam, p.c);
}
function desenhaAnel(a) {
  g.fillStyle = a.c; const n = Math.max(20, a.r * 2.4 | 0);
  for (let i = 0; i < n; i++) { const k = i / n * 6.283, e = a.chao ? .32 : .6; g.fillRect(Math.round(a.x - J.cam + Math.cos(k) * a.r), Math.round(a.y - a.z + Math.sin(k) * a.r * e), 2, a.chao ? 2 : 1); }
}

// ---------- projeteis
function atualizaProj() {
  for (const p of J.proj) {
    if (emGrupo()) J.ph = alvoDoTiro(p); const P = J.ph; p.t++;
    if (['sola', 'gol', 'ciranda', 'urubu'].includes(p.tipo)) { projPH(p, P);
    } else if (p.tipo === 'boliche') { rolaCapacete(p, P);
    } else if (['pendrive', 'bug', 'parede', 'clone', 'energia'].includes(p.tipo)) { projCassio(p, P);
    } else if (['sentinela', 'mega'].includes(p.tipo)) { projBreno(p, P);
    } else if (PROJ_DINO.includes(p.tipo)) { projDino(p, P);
    } else if (PROJ_GUSTAVO.includes(p.tipo)) { projGustavo(p, P);
    } else if (donoNovo(p.tipo)) { NOVOS[donoNovo(p.tipo)].projeta(p, P);
    } else if (PROJ_CHEFE.includes(p.tipo)) { projChefe(p, P);
    } else if (PROJ_MONSTRO.includes(p.tipo)) { projMonstro(p, P);
    } else if (p.tipo === 'bala') {
      p.x += p.vx; if (p.t % 2) J.part.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: .2, g: 0, c: sorteia(FOGO), t: 10, tam: 2 });
      if (toca(p, P, 8, 9, 14) && machuca(p.dano, Math.sign(p.vx), true)) { p.fim = true; explosao(p.x, p.y, p.z, .6); }
      if (p.t > 150) p.fim = true;
    } else if (p.tipo === 'onda') {
      p.x += p.dir * 4.2; if (p.t % 2) solta(1, p.x, p.y, rnd(2, 40), ['#ffd65a', '#fff'], 1);
      for (const e of alvos()) if (!p.bateu.has(e) && toca(p, e, 14, 14, 60)) { p.bateu.add(e); fere(e, { dano: 14, emp: 3, dir: p.dir, sobe: 3.4, cai: true, peso: 30 }, e.x, 24); }
      if (p.t > 34) p.fim = true;
    } else if (p.tipo === 'plasma') {
      p.x += p.vx; p.y += p.vy; if (p.t % 4 === 0) J.part.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, g: 0, c: '#46ecff', t: 10, tam: 2 });
      if (toca(p, P, 9, 8, 30) && machuca(p.dano, p.vx > 0 ? 1 : -1)) p.fim = true;
      if (p.t > 200) p.fim = true;
    } else if (p.tipo === 'missil') {
      p.z -= p.vz; p.vz += .05; if (p.t % 3 === 0) J.part.push({ bola: p.grande ? 7 : 5, x: p.x + rnd(-1, 1), y: p.y - .1, z: p.z + 22, vx: 0, vy: 0, vz: .3, g: 0, t: 14, t0: 15 });
      if (p.z <= 0) { p.fim = true; explosao(p.x, p.y, 4, p.grande ? 1.7 : 1); const k = p.grande ? 1.5 : 1; if (Math.abs(P.x - p.x) < 24 * k && Math.abs(P.y - p.y) < 13 * k && P.z < 26) machuca(p.grande ? 16 : 13, P.x < p.x ? -1 : 1, true); }
    } else if (p.tipo === 'choque') {                       // onda no chao: pule!
      p.r += p.v; if (p.t % 2) for (const s of [-1, 1]) solta(1, p.x + s * p.r, p.y, 0, ['#c8b8d0', '#8a7a98', '#ffb03c'], 1.6, 3);
      p.pegou = p.pegou || new Set(); for (const Q of emPe()) if (!p.pegou.has(Q) && Math.abs(Math.hypot(Q.x - p.x, (Q.y - p.y) * 2.2) - p.r) < 9 && Q.z < 9 && com(Q, () => machuca(p.dano, Q.x < p.x ? -1 : 1, true))) p.pegou.add(Q);
      if (p.r > p.max) p.fim = true;
    }
  }
  J.proj = J.proj.filter(p => !p.fim); if (emGrupo()) J.ph = lider();
}
function desenhaProj(p) {
  const x = p.x - J.cam, y = p.y - p.z;
  if (['pendrive', 'bug', 'parede', 'clone', 'energia'].includes(p.tipo)) desenhaProjCassio(p, x, y);
  else if (['sola', 'gol', 'ciranda', 'urubu'].includes(p.tipo)) desenhaProjPH(p, x, y);
  else if (['sentinela', 'mega'].includes(p.tipo)) desenhaProjBreno(p, x, y);
  else if (PROJ_DINO.includes(p.tipo)) desenhaProjDino(p, x, y);
  else if (PROJ_GUSTAVO.includes(p.tipo)) desenhaProjGustavo(p, x, y);
  else if (donoNovo(p.tipo)) NOVOS[donoNovo(p.tipo)].desenhaProj(p, x, y);
  else if (PROJ_CHEFE.includes(p.tipo)) desenhaProjChefe(p, x, y);
  else if (PROJ_MONSTRO.includes(p.tipo)) desenhaProjMonstro(p, x, y);
  else if (p.tipo === 'boliche') { sprite('obj', 'capacete', p.giro, x, y + 19, p.vx < 0 ? -1 : 1); if (Math.abs(p.vx) < .3 && J.t % 30 < 18) { ret(x - 3, y - 20, 7, 1, '#ffd65a'); ret(x - 2, y - 19, 5, 1, '#ffd65a'); ret(x - 1, y - 18, 3, 1, '#ffd65a'); ret(x, y - 17, 1, 1, '#ffd65a'); } }
  else if (p.tipo === 'bala') fx('fx_bola', 'voa', p.t / 3, x + Math.sign(p.vx) * 4, y, { dir: Math.sign(p.vx) || 1 });
  else if (p.tipo === 'onda') colorido('fx_onda', 'voa', p.t / 4, x + p.dir * 4, p.y - 22, '#ffc83c', { dir: p.dir });
  else if (p.tipo === 'plasma') energia(x, y, 6, '#46ecff');
  else if (p.tipo === 'missil') { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.PI / 2); const s = SPRITES.obj, q = s.anims.missil[0]; g.drawImage(IMG.obj, q % s.cols * 96, (q / s.cols | 0) * 96, 96, 96, -24, -24, 48, 48); g.restore(); }
  else if (p.tipo === 'choque') { desenhaAnel({ x: p.x, y: p.y, z: 0, r: p.r, c: '#ffd65a', chao: true }); desenhaAnel({ x: p.x, y: p.y, z: 2, r: Math.max(1, p.r - 4), c: '#f06a2a', chao: true }); }
}
