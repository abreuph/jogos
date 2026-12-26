// Cassio, o hacker: bola de energia que sai do Mac, pendrive que vira robo para o nosso lado, firewall, bugs, clones e o programa que explode a tela.
'use strict';
const VERDE = ['#78ff96', '#3cdc6e', '#fff'], CIANO = ['#78e2ff', '#fff', '#78ff96'];
function atualizaCassio(P) {      // pendrives gastos voltam com o tempo
  P.volta = (P.volta || []).map(t => t - 1);
  while (P.volta[0] <= 0) { P.volta.shift(); if (P.crocs < P.arma) { P.crocs++; Som.toca('pega'); } }
}
const gastaPendrive = t => { const P = J.ph; P.volta = [...(P.volta || []), t].sort((a, b) => a - b); };

// ---------- golpes com regra propria
function golpeCassio(P, G, q) {
  if (G.bola && q === 1 && !P.soltou) { P.soltou = true; J.proj.push({ tipo: 'energia', x: P.x + P.dir * 24, y: P.y, z: 36, dir: P.dir, t: 0, r: 2, rmax: G.bola, grande: G.bola > 9, preso: true, dono: P.golpe, bateu: new Set() }); Som.toca('carrega'); }
  if (G.tela && G.bate.includes(q)) for (let i = 0; i < 3; i++) J.part.push({ x: P.x + P.dir * 24, y: P.y + rnd(-6, 6), z: 36 + rnd(-6, 6), vx: P.dir * rnd(3, 6), vy: 0, vz: rnd(-1, 1), g: 0, c: sorteia(['#2a6aff', '#78e2ff', '#fff']), t: rnd(9, 15), tam: 3 });
  if (G.parede && q === 1 && !P.soltou) { P.soltou = true; J.proj = J.proj.filter(p => p.tipo !== 'parede'); J.proj.push({ tipo: 'parede', x: P.x + P.dir * 40, y: P.y, z: 0, dir: P.dir, t: 0, dura: P.pod.soco ? 300 : 210, ultimo: new Map() }); Som.toca('poder'); }
}
function arCassio(P, lr, ud) {
  if (P.ar === 'cooler') {
    P.x += lr * .7; P.y += ud * .7; P.anda++;
    if (P.t % 3 === 0) J.part.push({ x: P.x + rnd(-10, 10), y: P.y, z: Math.max(0, P.z + 16), vx: rnd(-.4, .4), vy: 0, vz: -2.6, g: .01, c: sorteia(CIANO), t: 14, tam: 3 });
    if (P.t % 9 === 0) { Som.toca('vento'); for (const e of alvos()) if (Math.abs(e.x - P.x) < 28 + e.larg && Math.abs(e.y - P.y) < 16 + (e.prof || 0) && e.z < P.z + 24) fere(e, { dano: danoMao(7), emp: .5, dir: Math.sign(e.x - P.x) || 1, atordoa: 26, peso: 13 }, e.x, Math.min(e.alt, P.z + 12)); quebraEm(P.x, P.y, 22, 13); }
    return;
  }
  if (Entrada.quer('soco')) { P.ar = 'cooler'; P.vz = Math.max(P.vz, 2); Som.toca('derrapa'); }
  else if (Entrada.quer('chute')) {
    const l = J.proj.filter(p => p.tipo === 'bug'); if (l.length >= 3) l[0].t = 999;
    J.proj.push({ tipo: 'bug', x: P.x, y: P.y, z: P.z + 16, vz: 1, dir: P.dir, t: 0 }); Som.toca('tecla'); P.vz = Math.max(P.vz, .8);
  }
}

// ---------- projeteis
function projCassio(p, P) {
  if (p.tipo === 'energia') {      // cresce na frente da tela do Mac e depois voa
    if (p.preso) {
      if (P.est !== 'golpe' || P.golpe !== p.dono) { p.fim = true; solta(6, p.x, p.y, p.z, CIANO, 2, 2); return; }
      p.x = P.x + P.dir * 24; p.y = P.y; p.dir = P.dir; p.r = Math.min(p.rmax, p.r + p.rmax / 9);
      const a = rnd(0, 6.3); J.part.push({ x: p.x + Math.cos(a) * 20, y: p.y, z: p.z + Math.sin(a) * 20, vx: -Math.cos(a) * 1.9, vy: 0, vz: -Math.sin(a) * 1.9, g: 0, c: sorteia(['#78e2ff', '#fff', '#2a6aff']), t: 9, tam: 2 });
      if (P.quadroG >= 2) { p.preso = false; p.t = 0; Som.toca('energia'); if (p.grande) treme(3, 3); J.aneis.push({ x: p.x, y: p.y, z: p.z, r: 4, v: 2.6, t: 9, c: '#78e2ff' }); }
      return;
    }
    p.x += p.dir * (p.grande ? 4.6 : 5.4); const m = alvos().filter(o => (o.x - p.x) * p.dir > 0 && Math.abs(o.y - p.y) < 26).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (m) { p.y += lim(m.y - p.y, -.7, .7); p.z += lim(m.z + Math.min(36, m.alt * .6) - p.z, -1, 1); }
    J.part.push({ x: p.x - p.dir * p.r + rnd(-2, 2), y: p.y - .2, z: p.z + rnd(-p.r, p.r) * .6, vx: -p.dir * rnd(.2, 1), vy: 0, vz: 0, g: 0, c: sorteia(['#78e2ff', '#fff', '#2a6aff']), t: 11, tam: p.grande ? 3 : 2 });
    for (const e of alvos()) if (!p.fim && !p.bateu.has(e) && toca(p, e, p.r + 4, 12, 26)) {
      p.bateu.add(e); fere(e, { dano: danoMao(p.grande ? 19 : 11), emp: p.grande ? 3 : 1.4, sobe: p.grande ? 4 : 0, cai: p.grande, dir: p.dir, atordoa: 34, peso: p.grande ? 38 : 18, forte: p.grande, energia: .5 }, e.x - p.dir * e.larg * .4, p.z);
      solta(12, p.x, p.y, p.z, ['#78e2ff', '#fff', '#2a6aff'], 3, 3); J.aneis.push({ x: p.x, y: p.y, z: p.z, r: 5, v: 3.4, t: 10, c: '#78e2ff' }); if (!p.grande) p.fim = true;      // a grande atravessa todos
    }
    if (quebraEm(p.x, p.y, p.r, 12) && !p.grande) p.fim = true;
    if (Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 16) p.fim = true;
  } else if (p.tipo === 'pendrive') {
    p.x += p.dir * 6.4; if (p.t % 2) J.part.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, g: 0, c: sorteia(VERDE), t: 10, tam: 2 });
    const e = alvos().find(o => toca(p, o, 11, 12, 24));
    if (e) { p.fim = true; hackeia(e, p.dir, P); } else if (Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 10) { p.fim = true; gastaPendrive(50); }
  } else if (p.tipo === 'bug') {
    if (p.z > 0) { p.vz -= GRAV; p.z = Math.max(0, p.z + p.vz); return; }
    const e = alvos().filter(o => o.z < 40).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (e) { const dx = e.x - p.x, dy = e.y - p.y; p.dir = Math.sign(dx) || 1; if (Math.abs(dx) > 4) p.x += p.dir * 1.3; if (Math.abs(dy) > 2) p.y += Math.sign(dy) * .8; if (Math.abs(dx) < 14 + e.larg && Math.abs(dy) < 11 + (e.prof || 0)) p.t = 999; }
    if (p.t > 320) { p.fim = true; explosao(p.x, p.y, 8, .8); for (const o of alvos()) if (Math.abs(o.x - p.x) < 34 + o.larg && Math.abs(o.y - p.y) < 20 + (o.prof || 0) && o.z < 40) fere(o, { dano: danoMao(16), emp: 2, sobe: 3.4, cai: true, dir: Math.sign(o.x - p.x) || 1, peso: 34, forte: true, energia: .6 }, o.x, 14); quebraEm(p.x, p.y, 26, 18); }
  } else if (p.tipo === 'parede') {
    if (p.t > p.dura) p.fim = true;
    for (const s of J.proj) if (['bala', 'plasma', 'pena', 'tirinho', 'bico', 'bolha', 'flecha', 'teia', 'sonico'].includes(s.tipo) && Math.abs(s.x - p.x) < 9 && Math.abs(s.y - p.y) < 34) { s.fim = true; solta(8, s.x, s.y, s.z, VERDE, 2.4, 3); Som.toca('metal'); flutua('BLOQUEADO', s.x, s.y, s.z + 12, '#78ff96', 30); }
    for (const e of alvos()) if ((p.ultimo.get(e) || 0) < p.t && Math.abs(e.x - p.x) < 9 + e.larg && Math.abs(e.y - p.y) < 30 + (e.prof || 0) && e.z < 44) { p.ultimo.set(e, p.t + 45); fere(e, { dano: danoMao(8), emp: 3.4, sobe: 2.4, cai: true, dir: Math.sign(e.x - p.x) || p.dir, peso: 36, energia: .4 }, e.x, 28); solta(8, p.x, e.y, 28, VERDE, 2.4, 3); }
  } else if (p.tipo === 'clone') {
    p.x += p.dir * 5; if (p.t % 5 === 0) J.part.push({ eco: ['cassio', 'run', p.t / 4], x: p.x, y: p.y - .3, z: 0, dir: p.dir, vx: 0, vy: 0, vz: 0, g: 0, t: 9 });
    for (const e of alvos()) if (!p.bateu.has(e) && toca(p, e, 14, 9, 60)) { p.bateu.add(e); fere(e, { dano: 13, emp: 3, sobe: 3.2, cai: true, dir: p.dir, peso: 34, forte: true, energia: 0 }, e.x, 30); }
    quebraEm(p.x, p.y, 10, 9); if (p.t > 130) p.fim = true;
  }
}
function desenhaProjCassio(p, x, y) {
  if (p.tipo === 'energia') {
    const r = p.r + Math.sin(J.t * .8) * (p.r > 5 ? 1 : 0); g.globalAlpha = .3; elipse(x, y, r + 4, r + 4, '#2a6aff'); g.globalAlpha = 1; elipse(x, y, r, r, '#2a6aff'); elipse(x, y, r * .78, r * .78, '#78e2ff'); elipse(x + p.dir, y - 1, r * .45, r * .45, '#fff');
    for (let k = 0; k < 3; k++) { const a = J.t * .35 + k * 2.1; ret(x + Math.cos(a) * (r + 2) - 1, y + Math.sin(a) * (r + 2) - 1, 2, 2, '#fff'); }
  } else if (p.tipo === 'pendrive') sprite('obj', 'pendrive', p.t / 2, x, y + 20, p.dir);
  else if (p.tipo === 'bug') sprite('obj', 'bug', p.t / 5, x, y, p.dir);
  else if (p.tipo === 'clone') sprite('cassio', 'run', p.t / 4 + p.fase, x, y, p.dir, { alfa: .55 + .35 * (p.t % 4 < 2) });
  else if (p.tipo === 'parede') {      // colunas de codigo atravessando a rua
    if (p.dura - p.t < 50 && p.t % 6 < 3) return; const h = Math.min(50, p.t * 6);
    for (let k = -3; k <= 3; k++) {
      const by = p.y + k * 9, cx = x + k * 2; g.globalAlpha = .3; ret(cx - 4, by - h, 9, h, '#1e8c46'); g.globalAlpha = 1; ret(cx - 4, by - h, 9, 1, '#78ff96'); ret(cx - 4, by, 9, 1, '#78ff96');
      for (let j = 0; j < h / 6 - 1; j++) { const n = (j * 7 + k * 5 + (p.t / 5 | 0) * 3 + 90) % 11; if (n < 8) ret(cx - 3 + n % 3, by - 4 - j * 6, 3 + n % 4, 2, n % 3 ? '#3cdc6e' : '#d2ffdc'); }
    }
  }
}

// ---------- pendrive: robo hackeado luta por nos
function hackeia(e, dir, P) {
  Som.toca('hack'); solta(14, e.x, e.y, 34, VERDE, 2.6, 3); const pesado = e.f.poise > 20;
  if (e.chefe || (pesado && !P.pod.crocs && e.hp > e.hpMax * .6)) {
    fere(e, { dano: 20, emp: .6, dir, atordoa: 60, peso: 60, forte: true }, e.x, 40); flutua(e.chefe ? 'TEM ANTIVÍRUS!' : 'BATA MAIS NELE PRIMEIRO!', e.x, e.y, Math.min(90, e.alt + 14), '#ffd65a', 60); gastaPendrive(130); return;
  }
  J.inimigos = J.inimigos.filter(o => o !== e); const vida = P.pod.crocs ? 660 : 420;
  Object.assign(e, { aliado: true, vida, vidaMax: vida, vez: false, vx: 0, vz: 0, z: e.f.voa || 0, carga: 0, raio: 0, bola: null, espera: 10 }); muda(e, 'anda'); J.aliados.push(e); gastaPendrive(vida + 60);
  J.combo++; J.comboT = 100; J.placar += 300; flutua('HACKEADO!', e.x, e.y, e.alt + 14, '#78ff96', 60); J.aneis.push({ x: e.x, y: e.y, z: 26, r: 6, v: 3, t: 14, c: '#78ff96' });
}
function atualizaAliados() { com(donoDe('cassio'), andaAliados); }
function andaAliados() {
  for (const e of J.aliados) {
    e.t++; e.vida--; if (e.brilha > 0) e.brilha--; const f = e.f;
    if (e.vida <= 0) { destroi(e); const k = J.ph.pod.crocs ? 58 : 40; explosao(e.x, e.y, 20, J.ph.pod.crocs ? 1.6 : 1.1); for (const o of alvos()) if (Math.abs(o.x - e.x) < k + o.larg && Math.abs(o.y - e.y) < 26 + (o.prof || 0)) fere(o, { dano: J.ph.pod.crocs ? 34 : 22, emp: 3, sobe: 4, cai: true, dir: Math.sign(o.x - e.x) || 1, peso: 50, forte: true, energia: .5 }, o.x, 24); continue; }
    const longe = f.voa || f.atira, m = alvos().filter(o => o.est !== 'queda' && Math.abs(o.x - J.cam - VW / 2) < VW / 2 + 20).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
    const alc = longe ? 130 : 26 + e.larg + (m ? m.larg : 0);
    if (e.est === 'anda') {
      const ax = m ? m.x - Math.sign(m.x - e.x || 1) * alc * .8 : J.ph.x - J.ph.dir * 34, ay = m ? m.y : J.ph.y + 8, mx = ax - e.x, my = lim(ay, RUA_MIN, RUA_MAX) - e.y, v = Math.max(1.3, f.vel * 1.4);
      e.mov = Math.abs(mx) > 4 || Math.abs(my) > 3; if (Math.abs(mx) > 4) e.x += Math.sign(mx) * v; if (Math.abs(my) > 2) e.y += Math.sign(my) * v * .7; e.anda += e.mov ? v * .16 : .08;
      e.dir = Math.sign((m ? m.x : ax) - e.x) || e.dir; if (f.voa) { e.z = f.voa + Math.sin(e.t * .07) * 4; e.anda += .5; }
      if (m && --e.espera <= 0 && Math.abs(m.x - e.x) < alc + 4 && Math.abs(my) < 10 + (m.prof || 0)) muda(e, 'prepara');
    } else if (e.est === 'prepara') { if (e.t > 14) { muda(e, 'ataca'); e.acertou = false; if (longe) { Som.toca('tiro'); solta(6, e.x + e.dir * 30, e.y, 32, VERDE, 2); } } }
    else {
      if (!longe && e.t < 7) e.x += e.dir * 1.8;
      if (!e.acertou && e.t === 5) {
        e.acertou = true; const o = alvos().filter(q => (q.x - e.x) * e.dir > -12 && (q.x - e.x) * e.dir < (longe ? 190 : 38 + e.larg + q.larg) && Math.abs(q.y - e.y) < 15 + (q.prof || 0)).slice(0, longe ? 1 : 3);
        for (const q of o) { fere(q, { dano: f.dano * 1.3 + 3, emp: 2, sobe: 2.6, cai: f.derruba || f.atira, atordoa: 26, dir: e.dir, peso: 24, forte: f.derruba, energia: .4 }, q.x, Math.min(34, q.alt * .7)); if (longe) for (let x = e.x + e.dir * 30; (q.x - x) * e.dir > 0; x += e.dir * 7) J.part.push({ x, y: e.y, z: 30, vx: 0, vy: 0, vz: 0, g: 0, c: '#78ff96', t: 7, tam: 3 }); }
      }
      if (e.t > f.bate % 20 + 12) { muda(e, 'anda'); e.espera = 24; }
    }
    e.x = lim(e.x, J.cam + 8, J.cam + VW - 8); e.y = lim(e.y, RUA_MIN, RUA_MAX);
  }
  J.aliados = J.aliados.filter(e => !e.morto);
}
function desenhaAliado(e) {
  const x = e.x - J.cam, y = e.y - (e.f.voa ? 54 : e.alt + 13); elipse(x, e.y, e.larg + 8, 3, J.t % 20 < 10 ? 'rgba(80,255,130,.55)' : 'rgba(80,255,130,.3)');
  if (e.vida > 90 || e.vida % 10 < 6) desenhaInimigo(e);
  texto('</>', x - 8, y - 8, '#78ff96'); ret(x - 13, y + 2, 26, 3, '#140c16'); ret(x - 12, y + 3, 24 * e.vida / e.vidaMax, 1, '#78ff96');
}

// ---------- especial: programa no Mac e explode a tela
function programa() {
  const P = J.ph;
  if (P.en < custoLaser()) { flutua('SEM ENERGIA', P.x, P.y, 66, '#46ecff', 40); Som.toca('nega'); return; }
  P.en -= custoLaser(); muda(P, 'programa'); P.lista = null; Som.toca('oculos');
}
const digitaT = () => 84, CODIGO = ['// CARSIO.JS', 'FOR (ROBO OF CIDADE)', '  ROBO.EXPLODIR(999);'], CODIGO_N = CODIGO.join('').length;
function estadoCassio(P) {
  P.inv = 4;
  if (P.est === 'clona') {
    if (P.t < 14 && P.t % 3 === 0) Som.toca('tecla');
    if (P.t === 16) { Som.toca('hack'); treme(4); J.clarao = 6; for (let i = 0; i < 7; i++) { const d = i % 2 ? -P.dir : P.dir; J.proj.push({ tipo: 'clone', x: (d > 0 ? J.cam - 20 : J.cam + VW + 20) - d * (i * 13 % 40), y: RUA_MIN + 5 + i * 8.5, z: 0, dir: d, t: 0, fase: i * 1.7, bateu: new Set() }); } }
    if (P.t > 44) muda(P, 'livre'); return;
  }
  const n = digitaT(), k = P.t - n;
  if (k < 0) { if (P.t % 4 === 0) Som.toca('tecla'); return; }
  if (k === 0) {                                          // ENTER!
    Som.toca('hack'); Som.toca('grande'); J.clarao = 14; treme(9, 6); P.lista = alvos().filter(e => Math.abs(e.x - J.cam - VW / 2) < VW / 2 + 60).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x)); J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo));
    for (const q of J.quebra) if (Math.abs(q.x - J.cam - VW / 2) < VW / 2) quebraEm(q.x, q.y, 1, 2);
  }
  if (k > 60) { P.lista = null; muda(P, 'livre'); P.inv = 50; return; }
  if (k % 5 === 0 && k < 50) { explosao(J.cam + rnd(16, VW - 16), rnd(RUA_MIN, RUA_MAX), rnd(4, 50), rnd(.9, 1.7)); J.tremor = Math.max(J.tremor, 6); }
  if (k > 2 && k % 5 === 3) {
    const e = P.lista.find(o => o.hp > 0 && !o.chefe);
    if (e) { fere(e, { dano: 999, emp: 1.5, sobe: 4, cai: true, dir: Math.sign(e.x - P.x) || 1, peso: 99, forte: true, energia: 0, semPausa: true }, e.x, 26); explosao(e.x, e.y, 26, 1.3); }
  }
  if (k > 2 && k % 7 === 3) for (const c of alvos()) if (c.chefe) { fere(c, { dano: P.pod.lente ? 15 : 12, emp: 0, dir: 1, peso: 12, forte: true, energia: 0, semPausa: true }, c.x + rnd(-28, 28), rnd(30, 110)); J.part.push({ bola: rnd(8, 14), x: c.x + rnd(-30, 30), y: c.y + 1, z: rnd(20, 110), vx: 0, vy: 0, vz: .3, g: 0, t: 24, t0: 26 }); }
  if (k > 2) for (const e of alvos()) if (!e.chefe && !P.lista.includes(e) && Math.abs(e.x - J.cam - VW / 2) < VW / 2) P.lista.push(e);
}
function quadroCassio(P) {
  const t = P.t;
  if (P.est === 'programa') { const k = t - digitaT(); return k < -9 ? ['digita', t / 3] : k < 0 ? ['enter', 0] : k < 34 ? ['enter', 1] : ['levanta', 0]; }
  if (P.est === 'clona') return ['clona', t < 14 ? t / 3 % 2 : 2];
  if (P.est === 'pulo' && P.ar === 'cooler') return ['cooler', t / 3];
  return null;
}
function desenhaCodigo() {
  const P = J.ph; if (!P || P.est !== 'programa') return;
  const n = digitaT(), k = P.t - n, a = Math.min(1, P.t / 12) * (k > 44 ? Math.max(0, (60 - k) / 16) : 1);
  g.globalAlpha = .4 * a * (k > 0 ? .5 : 1); ret(0, 0, VW, VH, '#04140a'); g.globalAlpha = .55 * a;
  for (let c = 0; c < 32; c++) { const v = 1.4 + c * 37 % 5 * .5, y0 = (J.t * v + c * 71) % 260 - 40; for (let j = 0; j < 6; j++) ret(c * 12 + 3, y0 - j * 9, 5 - (c + j) % 3, 5, j ? j < 3 ? '#3cdc6e' : '#1e8c46' : '#d2ffdc'); }
  g.globalAlpha = a; const x = 104, y = 42, w = 176, h = 54; ret(x - 1, y - 1, w + 2, h + 2, '#78ff96'); ret(x, y, w, h, '#08160e'); ret(x, y, w, 8, '#28343c'); ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => ret(x + 4 + i * 7, y + 2, 4, 4, c));
  if (k < 0) {
    let r = Math.ceil(CODIGO_N * Math.min(1, P.t / (n - 14))), cx = x + 6, cy = y + 13;
    CODIGO.forEach((l, i) => { const s = l.slice(0, Math.max(0, r)); if (s) { texto(s, x + 6, y + 13 + i * 11, i ? '#d2ffdc' : '#5a9a6e'); cx = x + 6 + s.length * 6; cy = y + 13 + i * 11; } r -= l.length; });
    if (P.t % 10 < 6) ret(cx, cy, 5, 7, '#78ff96');
  } else { texto('> EXECUTANDO...', x + 6, y + 14, '#78ff96'); ret(x + 6, y + 28, w - 12, 7, '#143c24'); ret(x + 6, y + 28, (w - 12) * Math.min(1, k / 40), 7, '#78ff96'); if (k > 34) texto('ROBÔS: DELETADOS', x + 6, y + 41, '#ffd65a'); }
  g.globalAlpha = 1;
}
