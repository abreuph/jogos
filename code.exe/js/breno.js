// Breno: luta com uma equipe de mini agentes. Eles seguem, atacam sozinhos, obedecem os golpes, viram sentinela, se fundem e atacam em enxame.
'use strict';
const COR_AG = ['#34d078', '#ffac30', '#40befa'];
const novoAgente = (P, i) => ({ x: P.x - P.dir * (18 + i * 12), y: P.y, z: 0, vz: 0, dir: P.dir, est: 'segue', t: 0, n: i, cor: i % 3, espera: 60 + i * 40, anda: i, mov: false });
const equipe = () => 3 - J.proj.filter(p => p.tipo === 'sentinela').length;      // nunca mais de 3 agentes na luta, contando as sentinelas
const forcaAg = d => J.ph.pod.soco ? d * 1.4 : d;
const agLivre = P => P.ags.filter(a => a.est === 'segue').sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
function alvoPerto(P, dist, frente) {
  return alvosNaTela().filter(e => Math.abs(e.x - P.x) < dist + e.larg && (!frente || (e.x - P.x) * P.dir > -14)).sort((a, b) => Math.hypot(a.x - P.x, (a.y - P.y) * 2) - Math.hypot(b.x - P.x, (b.y - P.y) * 2))[0];
}
// manda um agente fazer algo: 'voa' (cabecada), 'gruda' (segura e da choque)
function manda(a, est, alvo, op = {}) { a.est = est; a.t = 0; a.alvo = alvo; a.bateu = false; Object.assign(a, { dano: 8, emp: 1.4, sobe: 0, cai: false, reto: 0 }, op); if (alvo) a.dir = Math.sign(alvo.x - a.x) || a.dir; Som.toca('agente'); }
function ocupados() { const P = J.ph; flutua('AGENTES OCUPADOS', P.x, P.y, 66, '#c8b8d0', 40); Som.toca('nega'); }

function atualizaBreno(P) {
  P.volta = (P.volta || []).map(t => t - 1); while (P.volta[0] <= 0) { P.volta.shift(); if (P.crocs < P.arma) { P.crocs++; Som.toca('pega'); } }
  P.ags = P.ags || []; while (P.ags.length < equipe()) { const a = novoAgente(P, P.ags.length); a.cor = [0, 1, 2].find(c => !P.ags.some(o => o.cor === c) && !J.proj.some(p => p.tipo === 'sentinela' && p.cor === c)) ?? a.cor; P.ags.push(a); }
  for (const a of P.ags) atualizaAgente(a, P);
}
function volta(a) { a.est = 'segue'; a.t = 0; a.alvo = null; a.espera = 70 + rnd(0, 50); }
function atualizaAgente(a, P) {
  a.t++; a.anda += a.mov ? .3 : .08; const parado = travado();
  if (a.est === 'segue') {
    a.z = Math.max(0, a.z + a.vz); a.vz = a.z > 0 ? a.vz - GRAV : 0;
    const gx = P.x - P.dir * (20 + a.n * 13), gy = lim(P.y + (a.n % 2 ? 7 : -6), RUA_MIN, RUA_MAX), dx = gx - a.x, dy = gy - a.y, d = Math.abs(dx), v = d > 60 ? 3.6 : d > 26 ? 2.4 : 1.4;
    a.mov = d > 5 || Math.abs(dy) > 3; if (d > 5) a.x += Math.sign(dx) * Math.min(v, d); if (Math.abs(dy) > 2) a.y += Math.sign(dy) * Math.min(1.5, Math.abs(dy)); a.dir = d > 5 ? Math.sign(dx) : P.dir;
    if (d > 260) { a.x = gx; a.y = gy; }
    // ajuda por conta propria
    if (!parado && --a.espera <= 0 && P.hp > 0) { const e = alvoPerto(a, 80); if (e && Math.abs(e.y - a.y) < 34) manda(a, 'voa', e, { dano: forcaAg(4), emp: .6 }); else a.espera = 20; }
  } else if (a.est === 'voa') {
    const e = a.alvo; if (!e && a.reto && a.t < 16) { a.x += a.reto * 6; J.part.push({ x: a.x, y: a.y, z: a.z + 8, vx: 0, vy: 0, vz: 0, g: 0, c: COR_AG[a.cor], t: 9, tam: 2 }); return; }
    if (!e || e.hp <= 0 || a.t > 50) return volta(a);
    const dx = e.x - a.x, dy = e.y - a.y, dz = e.z + Math.min(40, e.alt * .5) - a.z - 8; a.x += lim(dx, -7, 7); a.y += lim(dy, -3, 3); a.z = Math.max(0, a.z + lim(dz, -4.5, 4.5));
    if (a.t % 2) J.part.push({ x: a.x, y: a.y, z: a.z + 8, vx: 0, vy: 0, vz: 0, g: 0, c: COR_AG[a.cor], t: 9, tam: 2 });
    if (Math.abs(dx) < 10 + e.larg && Math.abs(dy) < 8 + (e.prof || 0)) {
      fere(e, { dano: a.dano, emp: a.emp, sobe: a.sobe, cai: a.cai, dir: a.dir, atordoa: 26, peso: a.cai ? 34 : 12, forte: a.cai, energia: .8 }, a.x + a.dir * 8, a.z + 10);
      quebraEm(a.x, a.y, 10, 10); volta(a); a.vz = 3.2; a.x -= a.dir * 8;
    }
  } else if (a.est === 'gruda') {
    const e = a.alvo; if (!e || e.hp <= 0 || !J.inimigos.includes(e) || a.t > 260) { volta(a); a.vz = 2.5; return; }
    if (!a.preso) {
      const dx = e.x - a.x, dy = e.y - a.y; a.x += lim(dx, -5.5, 5.5); a.y += lim(dy, -3, 3); a.z = 6 + Math.sin(Math.min(1, a.t / 14) * 3.1) * 16; a.dir = Math.sign(dx) || a.dir;
      if (Math.abs(dx) < 7 && Math.abs(dy) < 6) { a.preso = true; a.t = 0; Som.toca('agarra'); } return;
    }
    a.x = e.x - a.dir * e.larg * .5; a.y = e.y + .3; a.z = e.z + Math.min(70, e.alt * .55);
    if (a.t % 16 === 8) { fere(e, { dano: forcaAg(e.chefe ? 4 : 5), emp: 0, dir: a.dir, atordoa: 30, peso: 26, semPausa: true, energia: .3 }, a.x, a.z + 6); solta(5, a.x, a.y, a.z + 6, [COR_AG[a.cor], '#fff'], 2); Som.toca('lag'); }
    if (a.t > 84) { a.preso = false; fere(e, { dano: forcaAg(10), emp: 2.6, sobe: 3.6, cai: true, dir: a.dir, peso: 40, forte: true, energia: .6 }, e.x, a.z); explosao(e.x, e.y + 1, a.z, .7); volta(a); a.vz = 3.4; a.x -= a.dir * 16; }
  } else if (a.est === 'bomba') {
    a.vz -= .16; a.z = Math.max(0, a.z + a.vz); a.x += a.vx;
    const e = alvos().find(o => toca(a, o, 9, 13, 14)); if (!a.z || e) { explosao(a.x, a.y, a.z + 4, .7); for (const o of alvos()) if (Math.abs(o.x - a.x) < 26 + o.larg && Math.abs(o.y - a.y) < 18 + (o.prof || 0) && o.z < a.z + 40) fere(o, { dano: forcaAg(9), emp: 1.6, sobe: 3, cai: true, dir: Math.sign(o.x - a.x) || a.dir, peso: 26, forte: true, energia: .6 }, o.x, a.z + 8); quebraEm(a.x, a.y, 18, 16); volta(a); a.vz = 3; }
  } else if (a.est === 'carrega') { const trem = P.golpe === 'b_trem'; a.x = P.x + (trem ? P.dir * (20 + a.n * 12) : (a.n - 1) * 13); a.y = P.y + (trem ? .3 : a.n % 2 ? 1 : -1); a.z = 0; a.dir = P.dir; a.mov = true; a.anda += .4; if (P.est !== 'golpe' || !GOLPES[P.golpe].carrega) volta(a);
  } else if (a.est === 'funde' && P.est !== 'funde' && !J.proj.some(p => p.tipo === 'mega')) volta(a);      // o gigante sumiu antes da hora
  a.x = lim(a.x, J.cam - 40, J.cam + VW + 40); a.y = lim(a.y, RUA_MIN, RUA_MAX);
}

// ---------- golpes com regra propria
function golpeBreno(P, G, q) {
  if (G.carrega) { if (P.t === 1) { for (const a of P.ags) { a.est = 'carrega'; a.t = 0; a.preso = false; if (P.golpe === 'b_trem') { a.x = P.x + P.dir * (20 + a.n * 12); a.y = P.y + .3; } } Som.toca('agente'); } return; }
  if (!G.ordem || q !== 1 || P.soltou) return; P.soltou = true;
  const livres = P.ags.filter(a => a.est !== 'gruda' || !a.preso), e = alvoPerto(P, G.ordem === 'todos' ? 150 : 110, true);
  if (G.ordem === 'um') { const a = agLivre(P); if (e && a) manda(a, 'voa', e, { dano: forcaAg(9), emp: 1.2 }); else if (e) livres[0] && manda(livres[0], 'voa', e, { dano: forcaAg(7) }); }
  else if (G.ordem === 'punho') { const a = agLivre(P) || livres[0]; if (a) { a.x = P.x + P.dir * 24; a.y = P.y; a.z = 34; manda(a, 'voa', e || null, { dano: forcaAg(9), emp: 1, reto: P.dir }); a.dir = P.dir; Som.toca('foguete'); } }      // o agente sai do punho como foguete
  else if (G.ordem === 'lanca') { const a = agLivre(P) || livres[0]; if (e && a) manda(a, 'voa', e, { dano: forcaAg(12), emp: .8, sobe: 6, cai: true }); }
  else if (G.ordem === 'todos') { const l = alvosNaTela().filter(o => (o.x - P.x) * P.dir > -14 && Math.abs(o.x - P.x) < 150).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x)); if (l.length) livres.forEach((a, i) => manda(a, 'voa', l[i % l.length], { dano: forcaAg(9), emp: 3, sobe: 3.4, cai: true })); }
  else if (G.ordem === 'abraco') { if (e) livres.forEach(a => { a.preso = false; manda(a, 'gruda', e); }); }
}
function mandaGrudar() {
  const P = J.ph, a = agLivre(P), usados = P.ags.filter(o => o.est === 'gruda').map(o => o.alvo), e = alvosNaTela().filter(o => !usados.includes(o)).sort((m, n) => Math.hypot(m.x - P.x, (m.y - P.y) * 2) - Math.hypot(n.x - P.x, (n.y - P.y) * 2))[0];
  if (!a) return ocupados(); if (!e) { comeca('b_barriga', 'C'); return; }
  P.dir = Math.sign(e.x - P.x) || P.dir; comeca('b_aponta', 'C'); a.preso = false; manda(a, 'gruda', e);
}
function arBreno(P) {
  if (Entrada.quer('soco')) {
    const l = P.ags.filter(a => a.est !== 'gruda' || !a.preso); P.ar = 'chuva'; P.vz = Math.max(P.vz, 2.2); Som.toca('crocs');
    l.forEach((a, i) => { Object.assign(a, { est: 'bomba', t: 0, x: P.x + P.dir * 6, y: P.y, z: P.z + 26, vz: 1.4, vx: P.dir * (.8 + i * 1.3), dir: P.dir }); });
  } else if (Entrada.quer('chute')) { P.ar = 'pancada'; P.vz = -4.8; P.vx = P.dir * 1.6; Som.toca('vento'); }
}
function caiPancada(P) {      // todo o peso no chao: os agentes quicam junto e espalham a pancada
  treme(8, 4); Som.toca('tremor'); Som.toca('forte'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 8, v: 4.4, t: 15, c: '#34d078', chao: true }); solta(18, P.x, P.y, 0, ['#8a7a98', '#c8b8d0', '#34d078'], 3);
  for (const e of alvos()) if (Math.abs(e.x - P.x) < 58 + e.larg && Math.abs(e.y - P.y) < 26 + (e.prof || 0) && e.z < 40) fere(e, { dano: danoMao(14), emp: 2.4, sobe: 4, cai: true, dir: Math.sign(e.x - P.x) || P.dir, peso: 38, forte: true }, e.x, 14);
  quebraEm(P.x, P.y, 48, 22); for (const a of P.ags) if (a.est === 'segue') { a.x = P.x + (a.n - 1) * 26; a.y = lim(P.y + 4, RUA_MIN, RUA_MAX); a.vz = 4; }
}

// ---------- sentinela (L), agente gigante (U)
function lancaSentinela(P) {      // um dos tres vira sentinela; quando acaba, ele volta para a equipe
  const a = agLivre(P) || P.ags[P.ags.length - 1]; P.ags = P.ags.filter(o => o !== a); P.ags.forEach((o, i) => { o.n = i; });
  J.proj.push({ tipo: 'sentinela', x: P.x + P.dir * 26, y: P.y, z: 0, dir: P.dir, t: 0, vida: P.pod.crocs ? 540 : 360, cor: a ? a.cor : 0, tiro: 0, rapido: !!P.pod.crocs }); Som.toca('agente'); P.volta = [...(P.volta || []), P.pod.crocs ? 480 : 420].sort((m, n) => m - n);
}
function projBreno(p, P) {
  if (p.tipo === 'sentinela') {
    if (p.t > p.vida) { p.fim = true; explosao(p.x, p.y, 10, .7); return; }
    if (p.tiro > 0) p.tiro--; const e = alvosNaTela().filter(o => Math.abs(o.y - p.y) < 40).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (e) { p.dir = Math.sign(e.x - p.x) || p.dir; if (p.t > 16 && p.t % (p.rapido ? 22 : 34) === 0) { p.tiro = 8; p.mira = { x: e.x, y: e.y - e.z - Math.min(60, e.alt * .5) }; Som.toca('tiro'); fere(e, { dano: forcaAg(6), emp: .5, dir: p.dir, atordoa: 22, peso: 12, semPausa: true, energia: .3 }, e.x - p.dir * e.larg * .5, e.z + Math.min(60, e.alt * .5)); } }
  } else if (p.tipo === 'mega') {
    p.x += p.dir * (p.t < 12 ? 0 : 2.6);
    if (p.t % 13 === 0) { treme(5); Som.toca('tremor'); J.aneis.push({ x: p.x, y: p.y, z: 0, r: 8, v: 3.4, t: 12, c: '#aaffc8', chao: true }); for (const e of alvos()) if (Math.abs(e.x - p.x) < 40 + e.larg && Math.abs(e.y - p.y) < 30 + (e.prof || 0)) fere(e, { dano: 17, emp: 3.4, sobe: 3.8, cai: true, dir: p.dir, peso: 40, forte: true, energia: 0, semPausa: true }, e.x, 40); quebraEm(p.x, p.y, 38, 30); }
    if (p.t > 125 || Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 40) { p.fim = true; if (naTela(p, 0)) explosao(p.x, p.y, 40, 2); for (const a of P.ags || []) { volta(a); if (naTela(p, 0)) { a.x = p.x + (a.n - 1) * 14; a.y = p.y; a.vz = 4; a.z = 20; } } }
  }
}
function desenhaProjBreno(p, x, y) {
  if (p.tipo === 'mega') { g.save(); g.translate(Math.round(x), Math.round(y)); const k = Math.min(1, p.t / 12) * 4.4; g.scale(k, k); sprite('agente', p.t < 12 ? 'festa0' : 'run0', p.t / 6, 0, 0, p.dir); g.restore(); return; }
  if (p.vida - p.t < 60 && p.t % 8 < 3) return; sprite('agente', 'mira' + p.cor, p.tiro > 0 ? 1 : 0, x, y, p.dir); ret(x - 9, y + 2, 18, 2, '#140c16'); ret(x - 9, y + 2, 18 * (1 - p.t / p.vida), 2, COR_AG[p.cor]);
  if (p.tiro > 2 && p.mira) { const ox = x + p.dir * 7, oy = y - 9, tx = p.mira.x - J.cam, n = Math.max(1, Math.abs(tx - ox)); for (let i = 0; i < n; i += 2) ret(ox + p.dir * i, oy + (p.mira.y - oy) * i / n - 1, 2, 2, i % 6 ? COR_AG[p.cor] : '#fff'); }
}

// ---------- especial: enxame de agentes com a tela travada
const SOBE_T = 196, CACA = 92;      // CACA: quando comecam a eliminar, um inimigo por vez
function enxame() {
  const P = J.ph; if (P.en < custoLaser()) { flutua('SEM ENERGIA', P.x, P.y, 66, '#46ecff', 40); Som.toca('nega'); return; }
  P.en -= custoLaser(); muda(P, 'enxame'); P.bando = []; comecaTrava(); Som.toca('assobio');
}
function estadoBreno(P) {
  P.inv = 4;
  if (P.est === 'funde') {
    for (const a of P.ags) { a.est = 'funde'; a.x += (P.x + P.dir * 34 - a.x) * .25; a.y += (P.y - a.y) * .25; a.z = Math.sin(Math.min(1, P.t / 16) * 3.1) * 24; }
    if (P.t === 18) { J.clarao = 8; treme(6, 4); Som.toca('hack'); J.proj.push({ tipo: 'mega', x: P.x + P.dir * 34, y: P.y, z: 0, dir: P.dir, t: 0 }); } if (P.t > 36) muda(P, 'livre'); return;
  }
  const n = P.pod.lente ? 46 : 32, t = P.t;
  if (t >= 26 && P.bando.length < n && t % 2 === 0) for (let k = 0; k < (P.pod.lente ? 2 : 1); k++) {
    const i = P.bando.length, l = alvosNaTela(), e = l.length ? l[i % l.length] : null, s = i % 2 ? 1 : -1, ceu = i % 5 === 4;
    P.bando.push({ x: ceu ? J.cam + rnd(30, VW - 30) : J.cam + VW / 2 + s * (VW / 2 + 14), y: ceu && e ? e.y : rnd(RUA_MIN, RUA_MAX), z: ceu ? 200 : 0, dir: -s, cor: i % 3, alvo: e, ox: rnd(-1, 1), oz: rnd(.1, .95), v: rnd(4.6, 6.4), n: i }); if (i % 3 === 0) Som.toca('agente');
  }
  for (const a of P.bando) {
    if (a.alvo && a.alvo.hp <= 0) { a.alvo = null; a.preso = false; }
    if (!a.alvo && t > CACA && t < SOBE_T) { const l = alvosNaTela(); a.alvo = l.length ? l[a.n % l.length] : null; }      // acabou com um, corre para o proximo
    const e = a.alvo; if (!e) { if (t < SOBE_T) { a.z = Math.max(0, a.z - 5); a.x += a.dir * a.v * .8; if (a.x < J.cam + 10 || a.x > J.cam + VW - 10) a.dir = a.x < J.cam + 10 ? 1 : -1; } continue; }
    const tx = e.x + a.ox * e.larg, tz = e.z + a.oz * e.alt * .8;
    if (a.preso) { a.x = tx; a.y = e.y + .4; a.z = tz; continue; }
    const dx = tx - a.x, dy = e.y + .4 - a.y; a.dir = Math.sign(dx) || a.dir; a.x += lim(dx, -a.v, a.v); a.y += lim(dy, -2.6, 2.6); if (Math.abs(dx) < 46 || a.z > 0) a.z += lim(tz - a.z, -6, 5);
    if (Math.abs(dx) < 5 && Math.abs(dy) < 3 && Math.abs(tz - a.z) < 5) { a.preso = true; fere(e, { dano: 1, emp: 0, dir: a.dir, peso: 0, semPausa: true, energia: 0, segura: true }, a.x, a.z + 6); }
  }
  if (t >= CACA && t < SOBE_T - 20 && (t - CACA) % 16 === 0) {
    const cheio = e => P.bando.filter(a => a.preso && a.alvo === e).length, e = alvosNaTela().filter(e => cheio(e) > 2).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
    if (e) { const chefe = e.chefe; fere(e, { dano: chefe ? 7 : 999, emp: 2, sobe: 4.4, cai: true, dir: Math.sign(e.x - P.x) || 1, peso: chefe ? 4 : 60, forte: true, energia: 0, semPausa: true, segura: chefe }, e.x, e.z + 26); explosao(e.x, e.y + 1, 26, 1.3); treme(6, 3); }
  }
  if (t > SOBE_T - 34 && t < SOBE_T && t % 6 === 0) { Som.toca('tecla'); J.tremor = Math.max(J.tremor, 2 + (t - SOBE_T + 34) / 8); }
  if (t === SOBE_T) {
    J.clarao = 16; treme(12, 8); Som.toca('grande'); Som.toca('explode'); J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo));
    for (const e of alvosNaTela()) { fere(e, { dano: e.chefe ? (P.pod.lente ? 95 : 65) : 999, emp: 3, sobe: 5, cai: true, dir: Math.sign(e.x - P.x) || 1, peso: 60, forte: true, energia: 0, semPausa: true }, e.x, e.z + 26); explosao(e.x, e.y + 1, 26, 1.5); }
    for (const q of J.quebra) if (naTela(q, 0)) quebraEm(q.x, q.y, 1, 2);
    for (const a of P.bando) solta(3, a.x, a.y, a.z + 8, [COR_AG[a.cor], '#fff'], 3, 3); P.bando = P.bando.filter(a => !a.alvo).slice(0, 12); for (const a of P.bando) a.festa = true;
  }
  if (t > SOBE_T && t < SOBE_T + 36 && t % 6 === 0) explosao(J.cam + rnd(16, VW - 16), rnd(RUA_MIN, RUA_MAX), rnd(4, 50), rnd(.8, 1.4));
  if (t > SOBE_T + 48) { for (const a of P.bando) solta(3, a.x, a.y, a.z + 8, [COR_AG[a.cor], '#fff'], 2); P.bando = []; muda(P, 'livre'); P.inv = 50; Entrada.limpa(); }
}
function quadroBreno(P) {
  const t = P.t;
  if (P.est === 'enxame') return t < 26 ? ['chama', t / 8] : t < SOBE_T - 8 ? ['comando', t % 40 < 20 ? 1 : 2] : ['ergue', t / 8];
  if (P.est === 'funde') return ['ergue', t / 6];
  return null;
}
// agentes entram na mesma ordenacao de profundidade dos outros
function agentesNaCena() {
  const P = J.ph; if (!P || P.pers !== 'breno') return []; const l = [];
  for (const a of P.ags || []) if (!J.proj.some(p => p.tipo === 'mega')) l.push([a.y + (a.est === 'carrega' ? .2 : 0), () => {
    const x = a.x - J.cam; elipse(x, a.y, 5, 1, 'rgba(12,8,20,.5)'); const an = a.est === 'voa' || a.est === 'bomba' || a.est === 'funde' ? 'voa' : a.est === 'gruda' ? (a.preso ? 'gruda' : 'voa') : J.cena === 'vitoria' ? 'festa' : a.z > 0 ? 'festa' : a.mov ? 'run' : 'idle';
    sprite('agente', an + a.cor, an === 'run' || an === 'idle' ? a.anda : J.t / 5, x + (a.preso && J.t % 4 < 2 ? 1 : 0), a.y - a.z, a.dir); }]);
  for (const a of P.bando || []) l.push([a.y, () => { const pisca = P.t > SOBE_T - 34 && P.t < SOBE_T && P.t % 6 < 3; sprite('agente', (a.festa ? 'festa' : a.preso ? 'gruda' : a.z > 12 ? 'voa' : 'run') + a.cor, J.t / 4 + a.n, a.x - J.cam, a.y - a.z, a.dir, { branco: pisca }); }]);
  return l;
}
function desenhaEnxame() {      // contador de agentes
  const P = J.ph; if (!P || P.est !== 'enxame' || P.t < 20 || P.t > SOBE_T + 40) return; const x = 122, y = 44;
  ret(x - 1, y - 1, 142, 26, '#34d078'); ret(x, y, 140, 24, '#0a1614'); texto(P.t < SOBE_T ? (P.t < CACA ? '> CHAMANDO AGENTES' : '> ELIMINANDO ROBÔS') : '> TAREFA CONCLUÍDA', x + 6, y + 4, P.t < SOBE_T ? '#aaffc8' : '#ffd65a');
  const n = P.pod.lente ? 46 : 32; ret(x + 6, y + 15, 128, 4, '#143c24'); ret(x + 6, y + 15, 128 * (P.t < SOBE_T ? P.bando.length / n : 1), 4, '#34d078');
}
