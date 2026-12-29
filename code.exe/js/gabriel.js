// Estilo do Gabriel, o testador QA: o soco acha o bug do robo, o capacete em chamas explode o bug; agarroes, quedas, cabecada-foguete e boliche.
'use strict';
const COR_BUG = '#8cff6a';
const umaVez = (t, e, c) => { if (!J.part.some(q => q.txt === t && q.t > 15)) flutua(t, e.x, e.y, Math.min(100, e.alt + 28), c, 55); };      // varios robos juntos: um aviso so
function achaBug(e) {
  if (e.hp <= 0) return;
  if (!(e.bug > 0)) { umaVez('BUG ENCONTRADO!', e, COR_BUG); Som.toca('hack'); solta(10, e.x, e.y, e.alt * .6, [COR_BUG, '#fff', '#ff306e'], 2.4, 2); }
  e.bug = e.chefe ? 260 : 360;
}
function queima(e, forte) {      // capacete em chamas: o robo pega fogo e o golpe final explode o bug
  e.fogo = 80; for (let i = 0; i < 4; i++) J.part.push({ bola: rnd(3, 7), x: e.x + rnd(-8, 8), y: e.y + .3, z: rnd(16, e.alt * .8), vx: 0, vy: 0, vz: rnd(.3, .9), g: 0, t: 16, t0: 22 });
  if (forte && e.bug > 0) { e.bug = 0; explosao(e.x, e.y + 1, e.alt * .5, 1.3); solta(14, e.x, e.y, e.alt * .5, [COR_BUG, '#fff'], 3, 3); umaVez('BUG EXPLODIU!', e, '#ffb03c'); e.hp = Math.max(1, e.hp - (e.chefe ? 8 : 12)); }
}
function atualizaBugs() {
  for (const e of J.inimigos) {
    if (e.hp <= 0) { e.bug = e.fogo = 0; continue; }
    if (e.bug > 0) e.bug--;
    if (e.fogo > 0) { e.fogo--; if (e.fogo % 5 === 0) J.part.push({ bola: rnd(2, 5), x: e.x + rnd(-e.larg, e.larg), y: e.y + .3, z: e.z + rnd(8, e.alt * .8), vx: 0, vy: 0, vz: .8, g: 0, t: 14, t0: 20 }); if (e.fogo % 20 === 0 && e.hp > 1) e.hp--; }
  }
}
function desenhaBug(e) {      // o robo falha e o bug aparece andando em cima dele
  if (e.bug < 50 && e.bug % 8 < 4) return; const x = Math.round(e.x - J.cam), y = Math.round(e.y - e.z), b = y - Math.min(e.alt, 112);
  if (J.t % 9 < 5) for (let i = 0; i < 4; i++) ret(x - e.larg - 3 + rnd(-3, 3), b + e.alt * (.15 + i * .2) + rnd(-3, 3), e.larg * 2 + 6, 1, i % 2 ? '#ff306e' : COR_BUG);
  if (x < 14 || x > VW - 14) return;      // o robo ainda esta entrando na tela
  const w = 25, px = x - 13, py = Math.max(14, b - 14); ret(px - 1, py - 3, w + 2, 13, '#0c2418'); ret(px, py - 2, w, 11, e.bug % 30 < 15 ? '#c81e46' : '#8a1434'); texto('BUG', px + 4, py, '#fff', 1, null); sprite('obj', 'bug', J.t / 6, x + Math.sin(J.t * .1) * 9, py - 2, Math.cos(J.t * .1) > 0 ? 1 : -1);
}
function soltaPreso(P) { const e = P.preso; P.preso = null; if (e && e.est === 'preso') { e.z = 0; muda(e, 'dor'); e.atordoa = 16; e.vx = 0; } }
function tentaAgarrar(P) {
  const e = alvos().filter(o => !o.chefe && !['voando', 'preso', 'queda'].includes(o.est) && Math.abs(o.y - P.y) < 14 && (o.x - P.x) * P.dir > -6 && (o.x - P.x) * P.dir < 36 + o.larg)
    .sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
  if (!e) return false;
  P.preso = e; muda(e, 'preso'); e.vez = false; e.carga = e.raio = 0; e.vx = e.vz = 0; e.pousou = true; P.testas = 0; P.cab = 0; P.inv = Math.max(P.inv, 24);
  muda(P, 'agarra'); Som.toca('agarra'); treme(1, 3); Entrada.limpa(); return true;
}
function pancadaNoChao(x, y, raio, dano, fora) {
  treme(8, 5); Som.toca('grande'); solta(18, x, y, 0, ['#8a7a98', '#c8b8d0', '#5a4c68'], 3, 3); J.aneis.push({ x, y, z: 0, r: 6, v: 3.6, t: 13, c: '#ffd65a', chao: true });
  for (const o of alvos()) if (o !== fora && Math.abs(o.x - x) < raio + o.larg && Math.abs(o.y - y) < 20 + (o.prof || 0) && o.z < 40) fere(o, { dano: danoMao(dano), emp: 2.4, sobe: 3, cai: true, dir: Math.sign(o.x - x) || 1, peso: 26, forte: true }, o.x, 14);
  quebraEm(x, y, raio, 18);
}
function foguete() {
  const P = J.ph; if (P.crocs <= 0) { flutua(ficha().semArma, P.x, P.y, 66, '#c8b8d0', 40); Som.toca('nega'); return; }
  if (!gastaFuria(P, CUSTO.arma)) return;
  muda(P, 'foguete'); P.bateu = new Map(); Som.toca('oculos');
}
function heliceNoAr(P) {
  if (P.t % 9 === 0) { P.bateu = new Map(); Som.toca('vento'); }
  for (const e of alvos()) if (!P.bateu.has(e) && Math.abs(e.x - P.x) < 36 + e.larg && Math.abs(e.y - P.y) < 15 + (e.prof || 0) && e.z + e.alt > P.z && e.z < P.z + 74) { P.bateu.set(e, 1); fere(e, { dano: danoMao(6) * (P.crocs ? 1 : .7), emp: 1.2, dir: Math.sign(e.x - P.x) || P.dir, atordoa: 24, peso: 12 }, e.x, Math.min(e.z + e.alt, P.z + 40)); }
  quebraEm(P.x, P.y, 26, 13);
}
function caiPeixinho(P) { pancadaNoChao(P.x + P.dir * 12, P.y, 42, 15); if (P.est === 'voando') return; muda(P, 'agacha'); P.desliza = P.dir * 2.4; P.deitado = 12; }
function estadoGabriel(P, lr) {
  const e = P.preso;
  switch (P.est) {
    case 'agarra': {
      if (!e || e.hp <= 0 || e.est !== 'preso' || P.t > 150) { soltaPreso(P); muda(P, 'livre'); return; }
      e.x = P.x + P.dir * (17 + e.larg * .5); e.y = P.y - .2; e.z = 3; e.dir = -P.dir;
      if (P.cab > 0) {
        if (--P.cab === 8) {
          P.testas++; const fim = P.testas >= 3;
          fere(e, { dano: danoMao(fim ? 15 : 9), segura: !fim, emp: 3.4, sobe: 3.4, cai: true, dir: P.dir, forte: true }, P.x + P.dir * 15, 42);
          if (fim) { P.preso = null; flutua('TRÊS TESTADAS!', P.x, P.y, 70, '#ffd65a', 60); J.placar += 200; }
        }
        if (P.cab === 0 && !P.preso) muda(P, 'livre');
        return;
      }
      if (Entrada.quer('soco')) { P.cab = 15; Som.toca('vento'); }
      else if (Entrada.quer('chute')) {
        if (lr === P.dir) {                              // arremessa o robo em cima dos outros
          P.preso = null; e.z = 26; fere(e, { dano: danoMao(12), emp: 8, sobe: 2.6, cai: true, dir: P.dir, forte: true }, e.x, 34); e.bola = new Set([e]); muda(P, 'joga'); flutua('ARREMESSO!', P.x, P.y, 70, '#ffd65a', 50); J.placar += 200;
        } else { muda(P, 'balao'); Som.toca('vento'); }
      } else if (Entrada.quer('crocs')) { muda(P, 'pilao'); P.vz = 6.2; Som.toca('pulo'); }
      else if (Entrada.quer('pulo')) { soltaPreso(P); muda(P, 'livre'); }
      break;
    }
    case 'balao':
      P.inv = 4;
      if (P.t <= 16 && e) {
        const a = P.t / 16 * Math.PI; e.x = P.x + P.dir * Math.cos(a) * 26; e.z = 4 + Math.sin(a) * 52; e.y = P.y + .2;
        if (P.t === 16) { P.preso = null; e.z = 1; const x = e.x; fere(e, { dano: danoMao(27), emp: 1.4, sobe: 2.8, cai: true, dir: -P.dir, forte: true }, x, 10); pancadaNoChao(x, P.y, 34, 11, e); flutua('BALÃO!', P.x, P.y, 70, '#ffd65a', 50); J.placar += 300; }
      }
      if (P.t > 34) { soltaPreso(P); muda(P, 'agacha'); } break;
    case 'pilao':
      P.inv = 4; P.vz -= GRAV; P.z = Math.max(0, P.z + P.vz);
      if (e) { e.x = P.x + ((P.t / 4 | 0) % 2 ? -1 : 1) * 8; e.y = P.y + .2; e.z = P.z + 6; }
      if (P.t % 5 === 0) Som.toca('vento');
      if (P.z === 0 && P.vz < 0) { P.preso = null; if (e) { e.z = 1; fere(e, { dano: danoMao(36), emp: .8, sobe: 4, cai: true, dir: P.dir, forte: true }, P.x, 12); } pancadaNoChao(P.x, P.y, 54, 16, e); flutua('PILÃO GIRATÓRIO!', P.x, P.y, 70, '#ffd65a', 60); J.placar += 400; muda(P, 'agacha'); }
      break;
    case 'foguete': {
      const fim = P.pod.crocs ? 40 : 30; P.inv = 3;
      if (P.t === 11) { Som.toca('foguete'); treme(3); }
      if (P.t > 10 && P.t <= fim) {
        P.x += P.dir * 6; P.z = 10;
        J.part.push({ bola: rnd(3, 7), x: P.x - P.dir * 30, y: P.y - .5, z: 20, vx: -P.dir, vy: 0, vz: rnd(-.2, .4), g: 0, t: 18, t0: 26 });
        for (const o of alvos()) if (!P.bateu.has(o) && Math.abs(o.x - P.x - P.dir * 18) < 20 + o.larg && Math.abs(o.y - P.y) < 14 + (o.prof || 0) && o.z < 44) { P.bateu.set(o, 1); fere(o, { dano: danoMao(P.pod.crocs ? 22 : 16), emp: 4.6, sobe: 3, cai: true, dir: P.dir, peso: 36, forte: true }, P.x + P.dir * 30, 26); }
        quebraEm(P.x + P.dir * 18, P.y, 22, 14);
      } else P.z = 0;
      if (P.t > fim + 14) { muda(P, 'livre'); P.inv = 0; } break;
    }
    case 'joga': if (P.t > 16) muda(P, 'livre'); break;
    case 'agacha': if (P.deitado > 0) P.deitado--; P.x += P.desliza || 0; P.desliza = (P.desliza || 0) * .86; if (P.t > (P.deitado > 0 ? 24 : 13) + (P.desliza > .1 || P.desliza < -.1 ? 8 : 0)) { P.desliza = 0; muda(P, 'livre'); } break;
  }
}
function quadroGabriel(P) {
  const t = P.t;
  switch (P.est) {
    case 'agarra': return P.cab > 0 ? ['testada', P.cab > 9 ? 0 : 1] : ['segura', 0];
    case 'balao': return [t < 11 ? 'ergue' : 'ponte', 0];
    case 'pilao': return ['ergue', 0, (t / 4 | 0) % 2 ? -1 : 1];
    case 'joga': return ['joga', 0];
    case 'foguete': return ['foguete', t <= 10 ? 0 : t <= (P.pod.crocs ? 40 : 30) ? 1 : 2];
    case 'agacha': return P.deitado > 0 ? ['peixinho', 0] : ['levanta', 0];
    case 'motofim': return P.z > 0 ? ['pulo', P.vz > 0 ? 0 : 1] : P.boom ? ['vitoria', t / 14] : ['assobia', t / 9];
    case 'pulo': return P.ar === 'helice' ? ['helice', t / 3] : null;
  }
  return null;
}
// o capacete rola no chao derrubando todo mundo, para, e ele precisa ir buscar
function rolaCapacete(p, P) {
  p.x += p.vx; p.vx *= .984; p.giro += Math.abs(p.vx) * .12;
  if ((p.x < J.cam + 8 && p.vx < 0) || (p.x > J.cam + VW - 8 && p.vx > 0)) { p.vx *= -.8; p.bateu.clear(); Som.toca('metal'); }
  if (Math.abs(p.vx) > 1) {
    for (const e of alvos()) if (!p.bateu.has(e) && toca(p, e, 11, 12, 16) && e.z < 16) {
      p.bateu.add(e); p.pinos++; queima(e, true); fere(e, { dano: danoMao(P.pod.crocs ? 20 : 14), emp: 1.4, dir: Math.sign(p.vx), sobe: 4, cai: true, peso: 34, forte: true }, p.x, 10);
      if (p.pinos === 3) { flutua('STRIKE!', P.x, P.y, 74, '#ffd65a', 80); J.placar += 500; Som.toca('poder'); }
    }
    quebraEm(p.x, p.y, 12, 12);
    if (P.pod.crocs ? p.t % 2 : p.t % 3 === 0) J.part.push(p.t ? { bola: P.pod.crocs ? 6 : 4, x: p.x, y: p.y, z: 4, vx: 0, vy: 0, vz: .4, g: 0, t: 18, t0: 26 } : { x: p.x, y: p.y, z: 1, vx: 0, vy: 0, vz: .4, g: 0, c: '#8a7a98', t: 12, tam: 2 });
  } else p.vx *= .8;
  if (p.t > 280) { const d = Math.hypot(P.x - p.x, P.y - p.y) || 1; p.x += (P.x - p.x) / d * 5; p.y += (P.y - p.y) / d * 5; }      // esqueceu? ele volta
  if (p.t > 24 && Math.abs(P.x - p.x) < 16 && Math.abs(P.y - p.y) < 13 && P.z < 20 && P.hp > 0) { p.fim = true; P.crocs++; Som.toca('pega'); }
}
