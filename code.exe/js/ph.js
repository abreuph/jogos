// Golpes com regra propria do PH: rajada, gancho em chamas com o urubu, golaco, embaixadinha, ciranda de Crocs e bicicleta.
'use strict';
const BRASA = ['#fff2b0', '#ffb03c', '#ff421e', '#c8101c'];
function golpePH(P, G, q) {
  if (G.serie && G.bate.includes(q) && P.quadroR !== q) { P.quadroR = q; Som.toca('vento'); for (let i = 0; i < 4; i++) { const z = 38 + rnd(-9, 9); J.part.push({ x: P.x + P.dir * rnd(14, 24), y: P.y + .3, z, vx: P.dir * rnd(2, 4), vy: 0, vz: 0, g: 0, c: sorteia(['#fff', '#ffe89a', '#ff5a3c']), t: 6, tam: 2 }); } }
  if (G.fogo) {      // sobe girando fogo no punho
    const k = lim((P.t - 5) / 30, 0, 1); P.z = Math.sin(k * Math.PI) * 26;
    if (q === 1) { if (!P.acendeu) { P.acendeu = true; Som.toca('foguete'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 5, v: 3, t: 11, c: '#ff8a3c', chao: true }); } for (let i = 0; i < 3; i++) J.part.push({ bola: rnd(2, 5), x: P.x + P.dir * rnd(12, 24), y: P.y + .2, z: P.z + rnd(30, 70), vx: rnd(-.4, .4), vy: 0, vz: rnd(.2, .9), g: 0, t: rnd(9, 18), t0: 20 }); }
  } else P.acendeu = false;
  if (G.urubu) { if (q === 0) P.chamou = false; if (q === (G.embaixa ? 2 : 1) && !P.chamou) { P.chamou = true; chamaUrubu(P); } }      // vem em todo golpe que fecha combo, mesmo se o golpe errar
  if (G.sola) {      // cinco chutes: a perna recolhe e estica, e uma Crocs sai do pe em cada um
    if (P.quadroL !== q) { P.quadroL = q; P.tChute = 0; if (q > 0 && q < 6) chutaCroc(P, 28, [34, 27, 40, 23, 32][q - 1], q - 1, q === 5); }
    P.tChute++;
  }
  if (G.roda) for (const l of [-1, 1]) if (P.t % 2) pesEnergia(P.x + l * 28, P.y, 28, 1);
  if (G.gol && !P.soltou) { P.soltou = true; J.proj.push({ tipo: 'gol', x: P.x + P.dir * 15, y: P.y, z: 5, dir: P.dir, t: 0, preso: true, dono: P.golpe, bateu: new Set() }); }
  if (G.ciranda && q === 1 && !P.soltou) {
    P.soltou = true; J.proj = J.proj.filter(p => p.tipo !== 'ciranda'); const n = 2;
    for (let i = 0; i < n; i++) J.proj.push({ tipo: 'ciranda', x: P.x, y: P.y, z: 26, dir: P.dir, t: 0, fase: i / n * 6.283, dura: P.pod.crocs ? 330 : 230, ultimo: new Map() });
    Som.toca('crocs'); flutua('CIRANDA DE CROCS!', P.x, P.y, 72, '#ffd65a', 60);
  }
}
// o urubu: todo combo termina com ele. Vem de tras, mergulha com as garras no robo que apanhou (ou no mais perto) e vai embora voando
const PENAS = ['#1c1a22', '#34303e', '#5a5466', '#c8101c'];
function chamaUrubu(P, alvo) {
  const l = alvosNaTela().filter(e => (e.x - P.x) * P.dir > -20); alvo = alvo || (P.bateu && [...P.bateu.keys()][0]) || (l.length ? perto(l, P) : { x: P.x + P.dir * 90, y: P.y, z: 0, alt: 50 }); J.proj.push({ tipo: 'urubu', x: P.x - P.dir * 130, y: P.y + .4, z: 128, dir: P.dir, t: 0, alvo, bateu: new Set() }); Som.toca('grasna'); Som.toca('vento'); }
function projUrubu(p) {
  if (p.guia || p.junto) return projRevoada(p);
  const a = p.alvo; if (p.t % 2) J.part.push({ bola: rnd(2, 5), x: p.x - p.dir * rnd(12, 24), y: p.y - .2, z: p.z + rnd(-6, 6), vx: 0, vy: 0, vz: .3, g: 0, t: 14, t0: 20 }); if (p.t % 4 === 0) J.part.push({ x: p.x - p.dir * 14, y: p.y - .1, z: p.z + rnd(-6, 8), vx: -p.dir * .4, vy: 0, vz: -.3, g: 0, c: sorteia(PENAS), t: 18, tam: 2 });
  if (!p.foi) {      // mergulha atras do robo, mesmo no ar
    const dx = a.x - p.dir * 8 - p.x, dz = Math.max(16, (a.z || 0) + a.alt * .5) - p.z, d = Math.hypot(dx, dz) || 1, v = Math.min(d, 6 + p.t * .25); p.x += dx / d * v; p.z += dz / d * v; p.y += (a.y + .4 - p.y) * .2;
    if (d < 14 || p.t > 60) { p.foi = p.t; Som.toca('forte'); treme(5, 5); J.aneis.push({ x: a.x, y: a.y, z: p.z, r: 6, v: 4, t: 10, c: '#ff421e' }); solta(14, a.x, a.y, p.z, PENAS, 3, 3); }
  } else { p.x += p.dir * 6.4; p.z += Math.min(4.6, (p.t - p.foi) * .3); if (Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 50 || p.z > 240) p.fim = true; }
  if (p.foi && p.t - p.foi < 16) for (const e of alvos()) if (!p.bateu.has(e) && p.bateu.size < 4 && (e === a && p.t === p.foi || toca(p, e, 22, 16, 34))) { p.bateu.add(e); fere(e, { dano: danoMao(e === a ? 14 : 9), emp: 3.4, sobe: 3.6, cai: true, dir: p.dir, peso: 30, forte: true, semPausa: e !== a }, e.x, p.z); }
}
function desenhaUrubu(p, x, y) { if (p.guia || p.junto) return desenhaRevoada(p, x, y); const n = p.foi ? (p.t - p.foi < 8 ? 'urubu3' : p.t / 6 & 1 ? 'urubu1' : 'urubu2') : p.t < 9 ? (p.t / 5 & 1 ? 'urubu2' : 'urubu1') : 'urubu3'; g.save(); g.translate(Math.round(x), Math.round(y)); if (!p.foi && p.t >= 9) g.rotate(p.dir * .35); sprite('tralha', n, 0, 0, 0, p.dir); g.restore(); }

// ---------- furia (U): ele chama o urubu, que se divide em um para cada robo da tela. Todos acertam no mesmo instante
const REVOADA = { solta: 34, bate: 58, fim: 78 };
function estadoUrubus(P) {
  const t = P.t; P.inv = 6; if (t < REVOADA.solta) P.dir = P.x < J.cam + VW / 2 ? 1 : -1;
  if (t === 4) { Som.toca('grasna'); Som.toca('vento'); J.proj.push({ tipo: 'urubu', guia: true, x: P.x - P.dir * 150, y: P.y + .4, z: 150, dir: P.dir, t: 0, bateu: new Set() }); }
  if (t === REVOADA.solta) {
    const g0 = J.proj.find(p => p.guia), x = g0 ? g0.x : P.x, z = g0 ? g0.z : 118; J.proj = J.proj.filter(p => !p.guia); solta(26, x, P.y, z, PENAS, 4, 3); J.aneis.push({ x, y: P.y, z, r: 8, v: 6, t: 14, c: '#ff421e' }); Som.toca('grasna'); Som.toca('foguete'); treme(4);
    const l = alvosNaTela(); if (!l.length) l.push({ x: P.x + P.dir * 90, y: P.y, z: 0, alt: 50 });
    l.forEach((a, i) => J.proj.push({ tipo: 'urubu', junto: REVOADA.bate - REVOADA.solta, x, y: P.y, z, x0: x, y0: P.y, z0: z, arco: 26 + i % 3 * 12, dir: Math.sign(a.x - x) || P.dir, t: 0, alvo: a, bateu: new Set() }));
  }
  if (t === REVOADA.bate) {      // a pancada e uma so: quem entrou na tela agora tambem leva
    J.clarao = 6; treme(9, 7); Som.toca('grande'); Som.toca('forte');
    for (const e of alvosNaTela()) { const z = e.z + e.alt * .5; J.aneis.push({ x: e.x, y: e.y, z, r: 6, v: 4, t: 11, c: '#ff421e' }); solta(10, e.x, e.y, z, PENAS, 3, 3); fere(e, { dano: 60, emp: 4, sobe: 4, cai: true, dir: Math.sign(e.x - P.x) || P.dir, peso: 50, forte: true, semPausa: true }, e.x, z); quebraEm(e.x, e.y, 20, 14); }
  }
  if (t > REVOADA.fim) { muda(P, 'livre'); P.inv = 30; }
}
function projRevoada(p) {
  if (p.t % 2) J.part.push({ bola: rnd(3, 6) * (p.guia ? 1.4 : 1), x: p.x - p.dir * rnd(12, 24), y: p.y - .2, z: p.z + rnd(-6, 6), vx: 0, vy: 0, vz: .3, g: 0, t: 14, t0: 20 }); if (p.t % 4 === 0) J.part.push({ x: p.x - p.dir * 14, y: p.y - .1, z: p.z + rnd(-6, 8), vx: -p.dir * .4, vy: 0, vz: -.3, g: 0, c: sorteia(PENAS), t: 18, tam: 2 });
  if (p.guia) { const P = J.ph; p.x += (P.x - p.x) * .14; p.z += (118 + Math.sin(p.t * .3) * 3 - p.z) * .12; if (p.t > 60) p.fim = true; return; }
  if (p.t <= p.junto) { const a = p.alvo, u = p.t / p.junto, k = u * u; p.x = p.x0 + (a.x - p.x0) * k; p.y = p.y0 + (a.y + .4 - p.y0) * k; p.z = p.z0 + (Math.max(16, (a.z || 0) + a.alt * .5) - p.z0) * k + Math.sin(u * Math.PI) * p.arco; if (p.t === p.junto) p.foi = p.t; return; }
  p.x += p.dir * 6.4; p.z += Math.min(4.6, (p.t - p.foi) * .3); if (Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 50 || p.z > 240) p.fim = true;
}
function desenhaRevoada(p, x, y) {
  const bate = p.t / 5 & 1 ? 'urubu1' : 'urubu2', desce = p.junto && !p.foi && p.t > p.junto * .4, k = p.guia ? 1.7 : 1.15; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k, k); if (desce) g.rotate(p.dir * .35); sprite('tralha', desce || (p.foi && p.t - p.foi < 8) ? 'urubu3' : bate, 0, 0, 0, p.dir); g.restore();
}
// Crocs chutadas: cada chute solta uma, que voa girando e explode no primeiro robo que pegar
const ENERGIA = ['#fff', '#ffe89a', '#ff8a3c', '#ff421e'];
function pesEnergia(x, y, z, n = 2) { for (let i = 0; i < n; i++) J.part.push({ x: x + rnd(-4, 4), y: y + .2, z: z + rnd(-4, 4), vx: rnd(-.5, .5), vy: 0, vz: rnd(-.2, .8), g: 0, c: sorteia(ENERGIA), t: rnd(6, 13), tam: 2 }); }
function chutaCroc(P, x, z, i, ultimo) {
  const px = P.x + P.dir * x; J.proj.push({ tipo: 'sola', x: px, y: P.y, z, dir: P.dir, vy: [0, -.35, .35, -.6, .6][i], ultimo, t: 0 });
  Som.toca('crocs'); Som.toca(ultimo ? 'forte' : 'vento'); treme(ultimo ? 3 : 1); J.aneis.push({ x: px, y: P.y, z, r: 2, v: 1.6, t: 6, c: '#fff' });
  for (let k = 0; k < 6; k++) J.part.push({ x: px - P.dir * k * 3, y: P.y + .3, z: z - k * k * .55, vx: P.dir * .5, vy: 0, vz: 0, g: 0, c: k < 3 ? '#fff' : '#c8b8d0', t: 6 - (k >> 1), tam: 2 });      // risco do chute
}
function estouraCroc(p, alvo) {
  const k = p.ultimo ? 1.15 : .6, r = p.ultimo ? 36 : 20; p.fim = true; explosao(p.x, p.y, p.z, k);
  for (const e of alvos()) if (e === alvo || Math.abs(e.x - p.x) < r + e.larg && Math.abs(e.y - p.y) < r * .55 + (e.prof || 0) && (e.z || 0) < p.z + 26) {
    const dano = (p.ultimo ? 9 : 4) * (J.ph.pod.crocs ? 1.4 : 1) * (e === alvo ? 1 : .7);
    fere(e, { dano, emp: p.ultimo ? 3 : .4, sobe: p.ultimo ? 3.2 : 0, cai: p.ultimo, dir: p.dir, atordoa: 30, peso: p.ultimo ? 30 : 7, forte: p.ultimo, semPausa: !p.ultimo, nome: 'crocs' }, e.x - p.dir * e.larg * .5, p.z);
  }
  quebraEm(p.x, p.y, r * .6, 13);
}
function bicicleta(P) { P.ar = 'bicicleta'; P.t = 0; P.vz = Math.max(P.vz, 2.4); P.vx = P.dir * .8; P.chutou = false; P.bateu = new Map(); Som.toca('vento'); }
function arPH(P) {
  if (P.t === 8 && !P.chutou) { P.chutou = true; Som.toca('forte'); treme(3, 3); J.proj.push({ tipo: 'gol', x: P.x + P.dir * 12, y: P.y, z: P.z + 40, dir: P.dir, t: 0, desce: true, vz: -.6, bateu: new Set() }); }
  if (P.t < 16) for (const e of alvos()) if (!P.bateu.has(e) && toca(P, e, 26, 13, 62)) { P.bateu.set(e, 1); fere(e, { dano: danoMao(10), emp: 2.4, sobe: 2, cai: true, dir: P.dir, peso: 24, forte: true }, e.x, P.z + 34); }
  if (P.t < 14) J.part.push({ bola: rnd(2, 5), x: P.x + P.dir * rnd(4, 16), y: P.y + .1, z: P.z + rnd(34, 58), vx: 0, vy: 0, vz: .2, g: 0, t: 12, t0: 18 });
}

// ---------- embaixadinha: o robo vira bola, tres joelhadas e um voleio em cima dos outros
const JOELHADA = [5, 23, 41], VOLEIO = 60;
function tentaEmbaixar(P) {
  const e = alvos().filter(o => !o.chefe && !['preso', 'queda'].includes(o.est) && Math.abs(o.y - P.y) < 14 && (o.x - P.x) * P.dir > -6 && (o.x - P.x) * P.dir < 30 + o.larg && o.z < 46).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
  if (!e) return false;
  P.preso = e; e.vx = e.vz = 0; e.vez = false; e.carga = e.raio = 0; e.pousou = true; e.quicou = false; muda(e, 'preso'); P.x0 = e.x; muda(P, 'embaixa'); Entrada.limpa(); return true;
}
function estadoEmbaixa(P) {
  P.inv = 4; const e = P.preso;
  if (e && (e.hp <= 0 || e.est !== 'preso')) { if (e.est === 'preso') soltaPreso(P); P.preso = null; }
  if (P.preso && P.t <= VOLEIO) {
    const i = JOELHADA.filter(t => P.t >= t).length, t0 = i ? JOELHADA[i - 1] : 0, t1 = i < 3 ? JOELHADA[i] : VOLEIO, u = (P.t - t0) / (t1 - t0);
    e.x += (P.x + P.dir * (20 + e.larg * .4) - e.x) * .35; e.y = P.y - .1; e.z = i ? 16 + 4 * u * (1 - u) * 34 : 16 * u; e.dir = (P.t / 5 | 0) % 2 ? 1 : -1;
    if (JOELHADA.includes(P.t)) { fere(e, { dano: danoMao(6), segura: true, dir: P.dir }, e.x, 24); J.aneis.push({ x: e.x, y: P.y, z: 20, r: 4, v: 2, t: 8, c: '#fff' }); flutua(String(i), e.x, P.y, 74, '#ffd65a', 26); if (e.hp <= 0) P.preso = null; }
    if (P.t === VOLEIO && P.preso) {
      P.preso = null; e.z = 22; fere(e, { dano: danoMao(14), emp: 8.4, sobe: 2.4, cai: true, dir: P.dir, forte: true }, e.x, 28); e.bola = new Set([e]); chamaUrubu(P, e); flutua('EMBAIXADINHA!', P.x, P.y, 72, '#ffd65a', 60); J.placar += 300; Som.toca('grande'); solta(12, e.x, P.y, 26, BRASA, 3, 3);
    }
  } else if (!P.preso && P.t < VOLEIO) P.t = VOLEIO + 1;
  if (P.t > VOLEIO + 16) { muda(P, 'livre'); P.inv = 14; }
}
function quadroPH(P) {
  if (P.est === 'aura') return quadroAura(P);
  if (P.est === 'urubus') return P.t < REVOADA.solta ? ['vitoria', P.t / 8] : ['direto', 1];      // bracos para o alto e, na hora, aponta para eles
  if (P.est === 'golpe' && P.golpe === 'chute' && P.quadroL > 0 && P.quadroL < 5 && P.tChute > 5) return ['chute', 0];      // recolhe a perna entre um chute e outro
  if (P.est === 'embaixa') return P.t >= VOLEIO - 2 ? ['embaixa', 2] : ['embaixa', JOELHADA.some(t => P.t > t - 5 && P.t < t + 7) ? 1 : 0];
  if (P.est === 'pulo' && P.ar === 'bicicleta') return ['bicicleta', P.t < 7 ? 0 : 1];
  return null;
}

// ---------- bola de futebol em chamas e Crocs que giram em volta
function projPH(p, P) {
  if (p.tipo === 'urubu') return projUrubu(p);
  if (p.tipo === 'sola') {
    const turbo = P.pod.crocs, m = alvos().filter(e => (e.x - p.x) * p.dir > -4 && Math.abs(e.y - p.y) < 30 && Math.abs(e.x - p.x) < 150).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    p.x += p.dir * 6.8; p.y = lim(p.y + (m ? lim(m.y - p.y, -.9, .9) : p.vy), RUA_MIN, RUA_MAX); if (m) p.z += lim(m.z + Math.min(34, m.alt * .55) - p.z, -1.2, 1.2); else if (p.t > 18) p.z -= (p.t - 18) * .16;
    J.part.push({ x: p.x - p.dir * 7, y: p.y - .1, z: p.z + rnd(-3, 3), vx: 0, vy: 0, vz: 0, g: 0, c: turbo || p.ultimo ? sorteia(FOGO) : sorteia(['#fff', '#c8b8d0']), t: 9, tam: 2 });
    const e = alvos().find(o => toca(p, o, 9, 11, 18)); if (e) return estouraCroc(p, e);
    if (quebraEm(p.x, p.y, 8, 11)) return estouraCroc(p);
    if (p.z <= 2 || p.t > 60) { p.fim = true; solta(4, p.x, p.y, 2, ['#c8b8d0', '#8a7a98'], 1.4, 2); } else if (Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 16) p.fim = true;
  } else if (p.tipo === 'gol') {
    if (p.preso) {      // parada no pe ate o chute
      if (P.est !== 'golpe' || P.golpe !== p.dono) { p.fim = true; return; }
      p.x = P.x + P.dir * 15; p.y = P.y; p.dir = P.dir;
      if (P.quadroG >= 2) { p.preso = false; p.t = 0; p.x += p.dir * 14; p.z = 16; p.vy = 0; Som.toca('foguete'); Som.toca('forte'); treme(4, 4); solta(10, p.x, p.y, 10, BRASA, 2.6, 3); } return;
    }
    for (let i = 0; i < 2; i++) J.part.push({ bola: rnd(3, 6), x: p.x - p.dir * rnd(2, 8), y: p.y - .2, z: p.z + rnd(-3, 3), vx: -p.dir * .4, vy: 0, vz: rnd(0, .5), g: 0, t: rnd(8, 14), t0: 18 });
    if (p.desce) {      // bicicleta: cai na diagonal e explode
      p.x += p.dir * 4.4; p.vz -= .22; p.z += p.vz;
      if (p.z <= 3 || alvos().some(e => toca(p, e, 8, 13, 12))) { p.fim = true; p.z = Math.max(2, p.z); explosao(p.x, p.y, p.z, .9); for (const e of alvos()) if (Math.abs(e.x - p.x) < 34 + e.larg && Math.abs(e.y - p.y) < 20 + (e.prof || 0) && e.z < 50) fere(e, { dano: danoMao(15), emp: 2.4, sobe: 3.6, cai: true, dir: Math.sign(e.x - p.x) || p.dir, peso: 32, forte: true }, e.x, 20); quebraEm(p.x, p.y, 28, 18); }
      return;
    }
    const m = p.bateu.size < 5 && alvosNaTela().filter(o => !p.bateu.has(o) && (p.bateu.size || (o.x - p.x) * p.dir > -8 && Math.abs(o.y - p.y) < 34)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (m) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1, v = 6; if (p.bateu.size) { p.x += dx / d * v; p.y += dy / d * v; if (Math.abs(dx) > 4) p.dir = Math.sign(dx); } else { p.x += p.dir * v; p.y += lim(dy, -1.6, 1.6); } p.z += lim(m.z + Math.min(30, m.alt * .5) - p.z, -2.4, 2.4); }
    else { p.x += p.dir * 6; if (p.bateu.size) p.z += 1.6; }
    for (const e of alvos()) if (!p.bateu.has(e) && p.bateu.size < 5 && toca(p, e, 8, 12, 24)) {
      p.bateu.add(e); fere(e, { dano: danoMao(13), emp: 2.6, sobe: 3, cai: true, dir: p.dir, peso: 30, forte: true }, e.x, p.z); J.aneis.push({ x: p.x, y: p.y, z: p.z, r: 5, v: 3, t: 10, c: '#ffb03c' });
      if (p.bateu.size === 2) { flutua('TABELA!', p.x, p.y, 66, '#ffd65a', 40); J.placar += 200; } if (p.bateu.size === 4) { flutua('GOLAÇO!', p.x, p.y, 72, '#ff5a3c', 70); J.placar += 800; }
      break;
    }
    if (!p.bateu.size) quebraEm(p.x, p.y, 9, 12);
    if (p.t > 170 || Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 16) p.fim = true;
  } else if (p.tipo === 'ciranda') {
    const a = p.fase + p.t * .15, r = Math.min(1, p.t / 14, (p.dura - p.t) / 14); p.x = P.x + Math.cos(a) * 34 * r; p.y = P.y + Math.sin(a) * 13 * r; p.z = P.z + 26; p.dir = Math.sin(a) > 0 ? -1 : 1;
    if (p.t % 3 === 0) J.part.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, g: 0, c: P.pod.crocs ? sorteia(FOGO) : '#c8b8d0', t: 9, tam: 2 });
    for (const e of alvos()) if ((p.ultimo.get(e) || 0) < p.t && toca(p, e, 9, 10, 20)) { p.ultimo.set(e, p.t + 26); fere(e, { dano: P.pod.crocs ? 10 : 6, emp: 1.5, dir: Math.sign(e.x - P.x) || 1, atordoa: 22, peso: 12, cai: P.pod.crocs }, p.x, p.z); }
    if (p.t % 12 === 0) quebraEm(p.x, p.y, 8, 10);
    if (p.t >= p.dura || P.hp <= 0) { p.fim = true; solta(4, p.x, p.y, p.z, ['#fff', '#c8b8d0'], 1.6); }
  }
}
function desenhaProjPH(p, x, y) {
  if (p.tipo === 'urubu') return desenhaUrubu(p, x, y);
if (p.tipo === 'sola') {      // a Crocs girando, com rastro
    for (let i = 3; i > 0; i--) { g.globalAlpha = .34 - i * .08; sprite('obj', 'croc', p.t / 2 - i, x - p.dir * i * 7, y + 20, p.dir); }
    g.globalAlpha = 1; if (p.ultimo) { g.globalAlpha = .4; elipse(x, y, 11, 9, '#ff8a3c'); g.globalAlpha = 1; } sprite('obj', 'croc', p.t / 2, x, y + 20, p.dir);
  } else if (p.tipo === 'gol') {
    if (!p.preso) { g.globalAlpha = .35; elipse(x, y, 9, 9, '#ff421e'); g.globalAlpha = 1; elipse(x, y, 7, 7, '#ffb03c'); }
    elipse(x, y, 5, 5, '#140c16'); elipse(x, y, 4, 4, '#fff'); const a = p.preso ? 0 : p.t * .7 * p.dir;
    ret(x - 1, y - 1, 2, 2, '#1c1424'); for (let k = 0; k < 3; k++) ret(x + Math.cos(a + k * 2.1) * 3 - .5, y + Math.sin(a + k * 2.1) * 3 - .5, 1, 1, '#1c1424');
  } else if (p.tipo === 'ciranda') sprite('obj', 'croc', p.t / 2, x, y + 20, p.dir);
}
