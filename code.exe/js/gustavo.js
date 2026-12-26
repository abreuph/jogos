// Gustavo: programador e triatleta. Nada, pedala e corre em cima dos robos; quanto mais ele se mexe, mais rapido fica. O especial e um ciclone.
'use strict';
const COR_AGUA = ['#fff', '#bdf0ff', '#6cd2ff', '#2a9cf0'], COR_VENTO = ['#fff', '#d8f4ff', '#9adcff', '#e8ff5a'];
const PROJ_GUSTAVO = ['garrafa', 'agua', 'mar', 'roda', 'ciclone'];
const espirra = (n, x, y, z = 0, f = 2.6) => solta(n, x, y, z, COR_AGUA, f, 3);
const riscoDeVento = (P, n = 1, c = COR_VENTO) => { for (let i = 0; i < n; i++) J.part.push({ x: P.x - P.dir * rnd(8, 26), y: P.y + rnd(-1, 1), z: P.z + rnd(4, 52), vx: -P.dir * rnd(.4, 1.6), vy: 0, vz: 0, g: 0, c: sorteia(c), t: rnd(6, 14) | 0, tam: 2 }); };
const rastroDele = (P, anim, q, t = 12) => J.part.push({ eco: ['gustavo', anim, q], dir: P.dir, x: P.x, y: P.y - .3, z: P.z, vx: 0, vy: 0, vz: 0, g: 0, t });
// ---------- ritmo: sobe correndo e acertando. Cheio, vem o segundo folego: mais rapido e recupera vida
const pernas = P => P.pers === 'gustavo' ? 1 + (P.ritmo || 0) * .0022 : 1;
function atualizaGustavo(P) {
  P.volta = (P.volta || []).map(t => t - 1); while (P.volta[0] <= 0) { P.volta.shift(); if (P.crocs < P.arma) { P.crocs++; Som.toca('pega'); } }
  const novos = Math.max(0, J.combo - (P.viu || 0)); P.viu = J.combo; let r = (P.ritmo || 0) + novos * 1.5 + (P.est === 'livre' && P.mov === 'run' ? .3 : P.est === 'livre' && P.mov === 'walk' ? .02 : -.05);
  if (['dor', 'voando'].includes(P.est) && P.t === 1) r -= 24;
  P.ritmo = lim(r, 0, 100); if (P.ritmo >= 100 && !P.folego) { P.folego = true; flutua('SEGUNDO FÔLEGO!', P.x, P.y, 78, '#e8ff5a', 70); Som.toca('poder'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 8, v: 3.4, t: 14, c: '#e8ff5a', chao: true }); } if (P.ritmo < 60) P.folego = false;
  if (P.folego && P.hp > 0) { P.hp = Math.min(P.hpMax, P.hp + .02); if (P.mov === 'run' && P.est === 'livre' && J.t % 4 === 0) rastroDele(P, 'run', P.anda, 9); }
}

// ---------- golpes com regra propria
function golpeGustavo(P, G, q) {
  if (G.nada && q > 0 && q < G.t.length) { P.x += P.dir * .9; if (P.t % 4 === 0) espirra(2, P.x + P.dir * 24, P.y + 1, rnd(16, 50), 1.8); }
  if (G.largada) { if (P.t === 1) Som.toca('apito'); if (q === 1) { P.x += P.dir * 6.4; P.inv = Math.max(P.inv, 2); if (P.t % 2) rastroDele(P, 'sprint', 0); riscoDeVento(P, 2); if (P.t === G.t[0] + 1) { Som.toca('foguete'); solta(12, P.x, P.y, 1, ['#8a7a98', '#c8b8d0'], 2.6, 3); } } }
  if (G.bike) { riscoDeVento(P, 1, ['#e8ff5a', '#fff']); if (P.t % 6 === 1) Som.toca('corrente'); }
  if (G.mergulha) { P.z = Math.sin(lim(P.t / G.t[0], 0, 1) * 3.14) * 9; if (P.t % 2) espirra(1, P.x - P.dir * 20, P.y, P.z + 16, 1.4); if (P.t === G.t[0]) { P.z = 0; espirra(16, P.x + P.dir * 14, P.y, 2); Som.toca('agua'); } }
  if (P.soltou || q < 1) return;
  if (G.onda) { P.soltou = true; treme(6, 3); Som.toca('agua'); Som.toca('tremor'); espirra(22, P.x + P.dir * 26, P.y, 2, 3.4); J.proj.push({ tipo: 'mar', x: P.x + P.dir * 24, y: P.y, z: 0, dir: P.dir, t: 0, k: P.pod.soco ? 1.35 : 1, bateu: new Set() }); }
  else if (G.pneu) { P.soltou = true; Som.toca('rola'); J.proj.push({ tipo: 'roda', x: P.x + P.dir * 22, y: P.y, z: 0, vx: P.dir * 5.6, dir: P.dir, t: 0, bateu: new Set() }); }
}
function arGustavo(P) {
  if (Entrada.quer('soco')) { P.ar = 'nado'; P.nadou = 0; P.vz = Math.max(P.vz, 1.6); Som.toca('agua'); }
  else if (Entrada.quer('chute')) { P.ar = 'bomba'; P.vz = Math.min(P.vz, -4.8); P.vx = P.dir * 1.4; Som.toca('vento'); }
  else if (P.crocs > 0 && Entrada.quer('crocs')) lancaArma();
}
function nadaNoAr(P, lr, ud) {      // nada por cima da rua: cada bracada bate em quem esta na frente
  P.vz = Math.max(P.vz, -.75); P.vx = P.dir * 2.1; P.y += ud * .8; const n = P.nadou = (P.nadou || 0) + 1; if (n % 2) espirra(1, P.x + rnd(-24, 24), P.y, P.z + 14, 1.4); if (n % 10 !== 5) return;
  Som.toca('vento'); for (const e of alvos()) if ((e.x - P.x) * P.dir > -22 && Math.abs(e.x - P.x) < 36 + e.larg && Math.abs(e.y - P.y) < 15 + (e.prof || 0) && P.z < e.z + e.alt + 6) fere(e, { dano: danoMao(7), emp: 1.6, dir: P.dir, atordoa: 24, peso: 14 }, P.x + P.dir * 26, P.z + 22);
  quebraEm(P.x + P.dir * 20, P.y, 20, 14);
}
function caiBomba(P) {      // salto bomba: a agua sobe e leva quem esta em volta
  treme(7, 4); Som.toca('agua'); Som.toca('tremor'); espirra(34, P.x, P.y, 2, 4); for (const [r, c] of [[6, '#fff'], [12, '#6cd2ff']]) J.aneis.push({ x: P.x, y: P.y, z: 0, r, v: 4.4, t: 14, c, chao: true });
  for (const e of alvos()) if (Math.abs(e.x - P.x) < 58 + e.larg && Math.abs(e.y - P.y) < 26 + (e.prof || 0) && e.z < 40) fere(e, { dano: danoMao(14), emp: 2.2, sobe: 4.6, cai: true, dir: Math.sign(e.x - P.x) || P.dir, peso: 38, forte: true }, e.x, 14);
  quebraEm(P.x, P.y, 48, 24);
}
function jogaGarrafa(P) {      // L: a garrafinha estoura e deixa uma poca: quem pisa escorrega e entra em curto
  P.volta = [...(P.volta || []), P.pod.crocs ? 230 : 330].sort((a, b) => a - b); Som.toca('crocs');
  J.proj.push({ tipo: 'garrafa', x: P.x + P.dir * 22, y: P.y, z: P.z + 40, vz: 1.8, vx: P.dir * 4.4, dir: P.dir, t: 0, grande: !!P.pod.crocs });
}
function projGustavo(p, P) {
  if (p.tipo === 'garrafa') {
    p.vz -= .16; p.z += p.vz; p.x += p.vx; if (p.t % 3 === 0) espirra(1, p.x, p.y, p.z, .8); const e = alvos().find(o => toca(p, o, 8, 13, 14)); if (p.z > 0 && !e) return;
    p.fim = true; Som.toca('agua'); Som.toca('metal'); treme(3, 3); espirra(20, p.x, p.y, Math.max(4, p.z), 3); const k = p.grande ? 1.4 : 1;
    for (const o of alvos()) if (Math.abs(o.x - p.x) < 24 * k + o.larg && Math.abs(o.y - p.y) < 15 * k + (o.prof || 0) && o.z < p.z + 40) fere(o, { dano: danoMao(13), emp: 1, dir: p.dir, atordoa: 34, peso: 16, forte: true }, o.x, 30);
    quebraEm(p.x, p.y, 20, 14); J.proj.push({ tipo: 'agua', x: p.x, y: lim(p.y, RUA_MIN + 4, RUA_MAX - 2), z: 0, dir: p.dir, t: 0, r: 30 * k, dura: p.grande ? 420 : 280, pisou: new Map() });
  } else if (p.tipo === 'agua') {
    if (p.t > p.dura) { p.fim = true; return; } if (p.t % 26 === 0) solta(1, p.x + rnd(-p.r, p.r) * .7, p.y + rnd(-4, 4), 1, ['#fff', '#e8ff5a'], 1, 1);
    for (const e of alvos()) if (e.z < 3 && !['caido', 'voando', 'levanta', 'queda', 'cai', 'chega', 'preso'].includes(e.est) && Math.abs(e.x - p.x) < p.r && Math.abs(e.y - p.y) < p.r * .34 && p.t - (p.pisou.get(e) ?? -999) > 70) {
      p.pisou.set(e, p.t); fere(e, { dano: danoMao(6), emp: 1.2, sobe: 2.4, cai: !e.chefe, dir: e.dir || 1, peso: e.chefe ? 4 : 40, semPausa: true, energia: .6 }, e.x, 8); espirra(8, e.x, e.y, 1, 2); solta(6, e.x, e.y + 1, 26, ['#fff', '#e8ff5a', '#6cd2ff'], 2, 1); Som.toca('energia'); if (!p.falou) { p.falou = true; flutua('ESCORREGOU!', e.x, e.y, 60, '#bdf0ff', 40); }
    }
  } else if (p.tipo === 'mar') {
    p.x += p.dir * 4.4; const h = alturaMar(p); if (p.t % 2) espirra(2, p.x + p.dir * 8, p.y, rnd(0, h), 1.6);
    for (const e of alvos()) if (!p.bateu.has(e) && toca(p, e, 18, 17, h)) { p.bateu.add(e); fere(e, { dano: danoMao(14) , emp: 3.2, sobe: 4, cai: true, dir: p.dir, peso: 36, forte: true, semPausa: true }, e.x, 24); } quebraEm(p.x, p.y, 14, 16); if (p.t > 40 * p.k) p.fim = true;
  } else if (p.tipo === 'roda') {      // vai girando ate a ponta da tela e volta batendo de novo
    p.x += p.vx; if (p.t % 3 === 0) solta(1, p.x - Math.sign(p.vx) * 9, p.y, 1, ['#8a7a98', '#e8ff5a'], 1); if (!p.voltou && (p.x < J.cam + 14 || p.x > J.cam + VW - 14 || p.t > 60)) { p.voltou = true; p.vx = -p.vx; p.dir = -p.dir; p.bateu.clear(); Som.toca('metal'); }
    for (const e of alvos()) if (!p.bateu.has(e) && toca(p, e, 14, 14, 28)) { p.bateu.add(e); fere(e, { dano: danoMao(11), emp: 2, sobe: 3, cai: true, dir: Math.sign(p.vx), peso: 30, forte: true }, e.x, 18); } quebraEm(p.x, p.y, 13, 12);
    if (p.voltou && (Math.abs(p.x - P.x) < 12 || p.t > 170 || p.x < J.cam - 30 || p.x > J.cam + VW + 30)) { p.fim = true; if (Math.abs(p.x - P.x) < 30) Som.toca('pega'); }
  } else if (p.tipo === 'ciclone') { if (P.est !== 'ciclone' && p.t > 20 && !p.some) p.some = p.t; if (p.some && p.t > p.some + 16) p.fim = true; }
}
const alturaMar = p => 40 * p.k * Math.sin(lim(p.t / (40 * p.k), .06, .94) * 3.14) ** .5;
function desenhaProjGustavo(p, x, y) {
  if (p.tipo === 'garrafa') sprite('triatlo', 'garrafa', p.t / 3, x, y + 2, p.dir);
  else if (p.tipo === 'roda') sprite('triatlo', 'roda', p.t / 2, x, y - 13, Math.sign(p.vx));
  else if (p.tipo === 'agua') { const k = lim(p.t / 8, 0, 1) * lim((p.dura - p.t) / 30, 0, 1), r = p.r * k; if (r < 2) return; g.globalAlpha = .75; elipse(x, y, r | 0, r * .3 | 0, '#1c6cc0'); elipse(x, y - 1, r * .9 | 0, r * .25 | 0, '#46b8ff'); g.globalAlpha = 1; for (let i = 0; i < 5; i++) { const a = i * 1.26 + 1, w = 5 + i % 3 * 3; if ((J.t + i * 17) % 60 < 44) ret(x + Math.cos(a) * r * .55 - w / 2, y + Math.sin(a) * r * .15, w, 1, '#d8f6ff'); } }
  else if (p.tipo === 'mar') { const h = alturaMar(p), d = p.dir; for (let i = -26; i <= 12; i++) { const k = (i + 26) / 38, a = h * k ** 1.6 + Math.sin(p.t * .5 + i * .5) * 1.5, b = x + d * i; ret(b, y - a, 1, a + 2, k > .8 ? '#6cd2ff' : k > .45 ? '#46b8ff' : '#2a9cf0'); ret(b, y - a, 1, 2 + k * 3, '#fff'); if ((i + p.t) % 7 === 0) ret(b, y - a * .55, 1, a * .3, '#bdf0ff'); } for (let i = 0; i < 8; i++) { const q = i / 7; ret(x + d * (12 + Math.sin(q * 3) * 9), y - h + q * 11, 3, 3, i < 6 ? '#fff' : '#bdf0ff'); } }      // a crista quebra para a frente
  else if (p.tipo === 'ciclone') desenhaCiclone(p, x, y);
}
function desenhaCiclone(p, x, y) {
  const P = donoDe('gustavo'), t = P.est === 'ciclone' ? P.t : CICLO.fim, some = p.some ? 1 - (p.t - p.some) / 16 : 1, k = lim((t - CICLO.corre - 20) / 70, 0, 1) * some; if (k <= 0) return; const H = 178 * k, v = J.t * .42;
  for (const [r, a] of [[92, .14], [66, .2], [40, .26]]) { g.globalAlpha = a * k; elipse(x, y, r * k | 0, r * .2 * k | 0, '#d8f4ff'); } g.globalAlpha = 1;
  for (let h = 0; h < H; h += 3) {
    const u = h / 178, w = (9 + 78 * u ** 1.25) * k, cx = x + Math.sin(v * .5 + u * 5) * (3 + u * 11), yy = Math.round(y - h), n = h / 3 | 0; g.globalAlpha = (.34 + .2 * (n % 2)) * (1 - u * .35); ret(cx - w, yy - 2, w * 2, 3, n % 4 < 2 ? '#7cc4ee' : '#4a94d0');
    g.globalAlpha = .95 * (1 - u * .3); for (let j = 0; j < 3; j++) { const a = v * (1.5 - u * .6) + n * .55 + j * 2.09, s = Math.sin(a), l = Math.max(3, w * .5 * Math.abs(Math.cos(a))); if (Math.cos(a) > -.1) ret(cx + s * w * .86 - l / 2, yy - 2, l, 2, COR_VENTO[(n + j) % 9 === 0 ? 3 : j]); }      // faixas claras so na frente: e isso que faz girar
  }
  g.globalAlpha = 1; for (let i = 0; i < 18; i++) { const u = (i * .137 + J.t * .012) % 1, a = v * .9 + i * 2.4; if (u * 178 > H) continue; const w = 16 + 84 * u ** 1.2; ret(x + Math.sin(a) * w, y - u * 178 + Math.cos(a) * 4, 2 + i % 3, 2 + i % 2, ['#fff', '#6a5c78', '#e8ff5a', '#c89058'][i % 4]); }
}

// ---------- especial (I): CICLONE. A tela trava, ele da voltas cada vez mais rapidas, o vento vira ciclone, engole todos e joga longe
const CICLO = { corre: 26, puxa: 96, solta: 226, fim: 262 };
function abreCiclone() {
  const P = J.ph; if (P.en < custoLaser()) { flutua('SEM ENERGIA', P.x, P.y, 66, '#46ecff', 40); Som.toca('nega'); return; }
  P.en -= custoLaser(); muda(P, 'ciclone'); comecaTrava(); P.volteia = Math.atan2((P.y - 180) / 24, (P.x - J.cam - 192) / 150); P.levados = []; P.dir = P.x < J.cam + 192 ? 1 : -1; Som.toca('apito');
}
function estadoGustavo(P) {
  const t = P.t; P.inv = 4; if (P.est === 'pelotao') return contraRelogio(P, t);
  const cx = J.cam + 192, cy = 184, gira = P.volteia;
  if (t === CICLO.corre) { Som.toca('foguete'); J.proj.push({ tipo: 'ciclone', x: cx, y: cy, z: 0, dir: 1, t: 0 }); solta(16, P.x, P.y, 1, ['#8a7a98', '#c8b8d0'], 3, 3); }
  if (t > CICLO.corre && t < CICLO.solta) {      // as voltas apertam ate ele virar o miolo do ciclone
    const k = lim((t - CICLO.corre) / 80, 0, 1), rx = 150 * (1 - k ** 1.6), ry = 22 * (1 - k ** 1.6); P.volteia += .1 + k * .36; const x = cx + Math.cos(P.volteia) * rx, y = 180 + Math.sin(P.volteia) * ry + k * 4.5; P.x += (x - P.x) * .6; P.y += (y - P.y) * .6; if (k < 1) P.dir = Math.sin(P.volteia) > 0 ? -1 : 1;
    if (k < 1) { rastroDele(P, 'sprint', t / 4, 14); riscoDeVento(P, 2); } if (t % 7 === 0) Som.toca('vento'); if (t % 24 === 0) { Som.toca('ventania'); treme(3); } J.tremor = Math.max(J.tremor, k * 2);
  }
  if (t >= CICLO.puxa && t < CICLO.solta) {
    J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo));
    for (const e of alvosNaTela()) if (!P.levados.some(l => l.e === e)) { P.levados.push({ e, a: Math.atan2(e.y - cy, e.x - cx), r: Math.abs(e.x - cx), n: P.levados.length, x: e.x, y: e.y }); e.foto = 0; e.danca = 0; if (!e.chefe) { e.raio = 0; e.vez = false; soltaDeQuemSegura(e); muda(e, 'anda'); } else Som.toca('metal'); }
    const u = lim((t - CICLO.puxa) / 100, 0, 1);
    for (const l of P.levados) { const e = l.e; if (e.hp <= 0) continue; if (e.chefe) { if (t % 20 === 0) { fere(e, { dano: 3, emp: 0, dir: 1, peso: 0, semPausa: true, energia: 0, segura: true }, e.x + rnd(-14, 14), e.z + rnd(20, 60)); } continue; }      // chefe e pesado: so apanha do vento
      l.a += .07 + u * .16; const alto = 24 + l.n * 29 % 86, r = l.r + (18 + alto * .55 - l.r) * Math.min(1, u * 1.8); e.x = cx + Math.cos(l.a) * r; e.y = lim(cy + Math.sin(l.a) * 9, RUA_MIN, RUA_MAX); e.z = alto * Math.min(1, u * 1.5) ** 1.4; e.dir = Math.sin(l.a) > 0 ? -1 : 1; e.vx = 0; if ((t + l.n * 5) % 16 === 0) { e.brilha = 3; solta(2, e.x, e.y + 1, e.z + 20, SUCATA, 2, 2); } }
    for (const q of J.quebra) if (t % 30 === 0 && naTela(q, 0)) quebraEm(q.x, q.y, 1, 2);
  }
  if (t === CICLO.solta - 14) flutua('CICLONE!', cx, cy, 120, '#fff', 60);
  if (t === CICLO.solta) {
    J.clarao = 14; treme(12, 8); Som.toca('grande'); Som.toca('explode'); Som.toca('ventania'); for (const [r, c] of [[10, '#fff'], [26, '#9adcff'], [44, '#e8ff5a']]) J.aneis.push({ x: cx, y: cy, z: 0, r, v: 9, t: 20, c, chao: true });
    for (const e of alvosNaTela()) { fere(e, { dano: e.chefe ? (P.pod.lente ? 90 : 60) : 999, emp: 4.6, sobe: 3.6, cai: true, dir: Math.sign(e.x - cx) || 1, peso: 60, forte: true, energia: 0, semPausa: true }, e.x, e.z + 26); explosao(e.x, e.y + 1, e.z + 24, 1.2); } P.levados = []; espirra(20, cx, cy, 60, 4);
  }
  if (t > CICLO.fim) { muda(P, 'livre'); P.inv = 50; P.ritmo = 100; P.levados = []; Entrada.limpa(); }
}
const soltaDeQuemSegura = e => { for (const Q of time()) if (Q.preso === e) { Q.preso = null; if (['agarra', 'embaixa'].includes(Q.est)) muda(Q, 'livre'); } };
// ---------- furia (U): contra-relogio. Tres tiros de bike, um em cada faixa da rua
const FAIXAS_BIKE = [160, 182, 204];
function contraRelogio(P, t) {
  if (t === 1) { P.dir = P.x < J.cam + 192 ? 1 : -1; P.lado = P.dir; Som.toca('apito'); } if (t < 14) return; const n = Math.min(2, (t - 14) / 42 | 0), u = (t - 14) % 42, d = n % 2 ? -P.lado : P.lado; if (t >= 14 + 126) { muda(P, 'livre'); P.inv = 40; P.ritmo = 100; Entrada.limpa(); return; }
  if (u === 0) { P.atropelou = new Set(); Som.toca('foguete'); } P.dir = d; P.y += (FAIXAS_BIKE[n] - P.y) * .3; P.x += d * 10.5; if (t % 2) rastroDele(P, 'bike', 0, 12); riscoDeVento(P, 2, ['#e8ff5a', '#fff', '#6cd2ff']); if (t % 6 === 0) Som.toca('corrente');
  for (const e of alvos()) if (!P.atropelou.has(e) && Math.abs(e.x - P.x) < 34 + e.larg && Math.abs(e.y - P.y) < 24 + (e.prof || 0) && e.z < 70) { P.atropelou.add(e); fere(e, { dano: 30, emp: 4, sobe: 4, cai: true, dir: d, peso: 50, forte: true, energia: 0, semPausa: true }, e.x, 24); } quebraEm(P.x, P.y, 26, 18);
}
function quadroGustavo(P) {
  const t = P.t;
  if (P.est === 'ciclone') return t < CICLO.corre ? ['largada', 0] : t < CICLO.puxa ? ['sprint', t / 3] : t < CICLO.solta ? ['giro', 0, t % 6 < 3 ? 1 : -1] : ['ergue', 0];
  if (P.est === 'pelotao') return t < 14 ? ['ergue', 0] : ['bike', t / 3];
  if (P.est === 'pulo' && P.ar === 'nado') return ['nado', (P.nadou || 0) / 5];
  return null;
}
function hudGustavo(P) {      // o batimento embaixo da vida: quanto mais cheio, mais rapido ele corre
  const x = 84, y = 38, r = P.ritmo || 0, c = P.folego ? '#e8ff5a' : '#6cd2ff', bpm = Math.round(62 + r * 1.18), bate = J.t % Math.max(14, 50 - r * .34 | 0) < 6 ? 1 : 0; ret(x, y, 58, 11, 'rgba(8,16,36,.82)'); ret(x, y + 10, 58 * r / 100, 1, c);
  for (const [a, b, w] of [[1, 0, 2], [4, 0, 2], [0, 1, 7], [0, 2, 7], [1, 3, 5], [2, 4, 3], [3, 5, 1]]) ret(x + 3 + a, y + 2 + b - bate, w, 1, bate ? '#ff8a9a' : '#ff304a'); texto(bpm + ' BPM', x + 14, y + 2, P.folego ? c : '#fff', 1, null);
}
