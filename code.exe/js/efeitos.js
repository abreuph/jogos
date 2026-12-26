// Particulas, aneis, textos que flutuam e projeteis.
'use strict';
const J = { cena: 'titulo', pers: 'ph', motos: [], aliados: [], t: 0, cam: 0, tremor: 0, congela: 0, inimigos: [], proj: [], part: [], aneis: [], itens: [], quebra: [], avisos: [], placar: 0, combo: 0, comboT: 0, comboMax: 0 };

const treme = (n, c = 0) => { J.tremor = Math.max(J.tremor, n); J.congela = Math.max(J.congela, c); };
function solta(n, x, y, z, cores, f = 2, tam = 2) {
  if (J.part.length > 420) return;
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, f); J.part.push({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .35, vz: rnd(.2, f * 1.3), g: .12, c: sorteia(cores), t: rnd(14, 34), tam: rnd(1, tam + 1) | 0 }); }
}
const FAISCA = ['#fff', '#ffe89a', '#ffb03c'], SUCATA = ['#8ea4be', '#56586e', '#383a4a', '#ffb03c'], FOGO = ['#fff2b0', '#ffb03c', '#f06a2a', '#7a2a34'];
function impacto(x, y, z, forte) {
  solta(forte ? 12 : 6, x, y, z, FAISCA, forte ? 3 : 2);
  J.part.push({ estrela: forte ? 11 : 7, x, y: y + 1, z, vx: 0, vy: 0, vz: 0, g: 0, c: '#fff', t: 7, tam: 1 });
}
function explosao(x, y, z, k = 1) {
  solta(16 * k, x, y, z, FOGO, 2.4 * k, 3); solta(9 * k, x, y, z, SUCATA, 3 * k, 3);
  for (let i = 0; i < 5 * k; i++) J.part.push({ bola: rnd(4, 9) * k, x: x + rnd(-9, 9) * k, y, z: z + rnd(-8, 12) * k, vx: rnd(-.3, .3), vy: 0, vz: rnd(.1, .6), g: 0, t: rnd(12, 26), t0: 26 });
  J.aneis.push({ x, y, z, r: 4, v: 2.6 * k, t: 12, c: '#ffe89a' });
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
  if (p.estrela) { const r = p.estrela * p.t / 7; for (let i = -r; i <= r; i++) { const w = Math.max(1, (r - Math.abs(i)) / 3.5); ret(x + i, y - w / 2, 1, w, '#fff'); ret(x - w / 2, y + i, w, 1, '#ffe89a'); } return; }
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
      p.z -= p.vz; p.vz += .05; if (p.t % 2) J.part.push({ x: p.x, y: p.y, z: p.z + 8, vx: 0, vy: 0, vz: .3, g: 0, c: sorteia(FOGO), t: 12, tam: 3 });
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
  else if (p.tipo === 'bala') { elipse(x, y, 6, 4, '#c8401c'); elipse(x, y, 5, 3, '#ffb03c'); elipse(x + Math.sign(p.vx) * 2, y, 2, 2, '#fff'); }
  else if (p.tipo === 'onda') for (let i = 0; i < 22; i++) { const h = i * 2, w = Math.sin(i / 22 * 3.14) * 10; ret(x + p.dir * w - 2, p.y - h, 4, 2, i % 3 ? '#ffd65a' : '#fff'); }
  else if (p.tipo === 'plasma') { elipse(x, y, 5, 5, '#1a7a9a'); elipse(x, y, 4, 4, '#46ecff'); elipse(x, y, 2, 2, '#fff'); }
  else if (p.tipo === 'missil') { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.PI / 2); const s = SPRITES.obj, q = s.anims.missil[0]; g.drawImage(IMG.obj, q % s.cols * 96, (q / s.cols | 0) * 96, 96, 96, -24, -24, 48, 48); g.restore(); }
  else if (p.tipo === 'choque') { desenhaAnel({ x: p.x, y: p.y, z: 0, r: p.r, c: '#ffd65a', chao: true }); desenhaAnel({ x: p.x, y: p.y, z: 2, r: Math.max(1, p.r - 4), c: '#f06a2a', chao: true }); }
}
