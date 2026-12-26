// Matheus: desenvolvedor e galanteador. Rosa, tango, saideira, beijo e carta de amor: robo apaixonado muda de lado e luta por ele. No especial ele paga uma rodada de chopp.
'use strict';
const COR_AMOR = ['#ff5a8a', '#ff304a', '#ffb0c8', '#fff'], COR_PETALA = ['#e02a4a', '#ff5a6a', '#a01a34'];
const petalas = (n, x, y, z, f = 2.4) => { for (let i = 0; i < n; i++) J.part.push({ x: x + rnd(-6, 6), y: y + .3, z: z + rnd(-6, 6), vx: rnd(-f, f) * .6, vy: rnd(-.2, .2), vz: rnd(0, f), g: .05, c: sorteia(COR_PETALA), t: rnd(24, 44) | 0, tam: 2 }); };
function coracao(x, y, r, c) { x = Math.round(x); y = Math.round(y); r = Math.max(1, Math.round(r)); const h = r / 2 | 0; for (let j = -r; j <= r; j++) { const w = j < 0 ? r : r - j; if (j < -h) { const k = Math.round(Math.sqrt(Math.max(0, h * h - (j + h) ** 2))); ret(x - h - k, y + j, k * 2, 1, c); ret(x + h - k + 1, y + j, k * 2, 1, c); } else if (j < 0) ret(x - r, y + j, r * 2 + 1, 1, c); else ret(x - w, y + j, w * 2 + 1, 1, c); } }
const voaCoracao = (x, y, z, vx = rnd(-.4, .4)) => J.part.push({ cor: 1, x, y, z, vx, vy: 0, vz: rnd(.5, 1), g: 0, t: 34, r: rnd(2, 4) | 0, c: sorteia(COR_AMOR) });

// ---------- robo apaixonado: bate nos outros por ele; quando passa, fica de coracao partido
function apaixona(e, dura) {
  if (e.chefe || e.hp <= 0) return false; e.amor = dura; e.vez = false; e.raio = 0; e.guarda = 0; e.namoro = 0; if (!['voando', 'caido', 'queda'].includes(e.est)) { muda(e, 'anda'); e.z = e.f.voa || 0; } flutua('APAIXONADO!', e.x, e.y, e.alt + 14, '#ff8ab0', 50); Som.toca('like'); for (let i = 0; i < 8; i++) voaCoracao(e.x + rnd(-14, 14), e.y + 1, rnd(20, e.alt)); return true;
}
function apaixonado(e) {
  if (!(e.amor > 0)) return false; if (e.hp <= 0) { e.amor = 0; return false; } e.amor--; if (J.t % 16 === 0) voaCoracao(e.x + rnd(-10, 10), e.y + 1, e.alt); if (['voando', 'caido', 'queda', 'dor', 'preso'].includes(e.est)) return false;
  if (e.brilha > 0) e.brilha--; const l = alvos().filter(o => o !== e && !(o.amor > 0) && naTela(o, 20)); if (!l.length) e.amor = Math.min(e.amor, 34);
  if (e.amor <= 0) { e.amor = 0; muda(e, 'anda'); e.espera = 60; flutua('CORAÇÃO PARTIDO', e.x, e.y, e.alt + 14, '#c8b8d0', 50); Som.toca('nega'); fere(e, { dano: 26, emp: 1, sobe: 2.4, cai: true, dir: -e.dir, peso: 60, forte: true }, e.x, e.alt * .6); return true; }
  if (e.est === 'ataca') { if (++e.t > 18) { muda(e, 'anda'); e.namoro = 26; } return true; }
  if (e.est !== 'anda') muda(e, 'anda'); const o = l.length ? perto(l, e) : donoDe('matheus'), dx = o.x - e.x, dy = o.y - e.y, d = 22 + e.larg + (o.larg || 8); e.dir = dx > 0 ? 1 : -1; e.mov = false; if (e.namoro > 0) e.namoro--;
  if (Math.abs(dx) > d) { e.x += Math.sign(dx) * 1.7; e.mov = true; } if (Math.abs(dy) > 5) { e.y = lim(e.y + Math.sign(dy) * 1.1, RUA_MIN, RUA_MAX); e.mov = true; } e.anda += .2; if (e.f.voa) e.z = e.f.voa + Math.sin(J.t * .07) * 3;
  if (l.length && !e.mov && !e.namoro) { muda(e, 'ataca'); Som.toca('vento'); fere(o, { dano: 12 + e.f.dano * .5, emp: 1.8, sobe: 2.4, cai: !o.chefe, dir: e.dir, peso: 30, forte: true, semPausa: true }, o.x, 30); } return true;
}
function desenhaAmor(e) { if (e.amor > 0) { const b = J.t % 30 < 15 ? 0 : 1; coracao(e.x - J.cam, e.y - e.z - e.alt - 9, 5 + b, '#a01a34'); coracao(e.x - J.cam, e.y - e.z - e.alt - 9, 4 + b, '#ff5a8a'); ret(e.x - J.cam - 3, e.y - e.z - e.alt - 12, 2, 1, '#fff'); } }

function atualizaMatheus(P) {
  recarregaArma(P); const novos = Math.max(0, J.combo - (P.viu || 0)); P.viu = J.combo; P.charme = lim((P.charme || 0) + novos * 3.2 - .01, 0, 100);
  if (P.charme >= 100 && P.est === 'golpe' && P.bateu && P.bateu.size) { const e = [...P.bateu.keys()].find(o => o.hp > 0 && !o.chefe && !(o.amor > 0)); if (e) { P.charme = 0; apaixona(e, 480); flutua('IRRESISTÍVEL!', P.x, P.y, 80, '#ffd65a', 60); } }
}
function espirraChopp(P, d, z, n) { for (let i = 0; i < n; i++) J.part.push({ x: P.x + P.dir * d + rnd(-5, 5), y: P.y + .3, z: z + rnd(-4, 8), vx: P.dir * rnd(.2, 3), vy: rnd(-.2, .2), vz: rnd(.6, 3.2), g: .16, c: sorteia(COR_CHOPP), t: rnd(16, 32) | 0, tam: 2 }); for (let i = 0; i < 2; i++) voaCoracao(P.x + P.dir * (d + i * 7), P.y, z + 4, P.dir * .8); }
function golpeMatheus(P, G, q) {
  if (G.danca && P.t % 5 === 0) petalas(1, P.x + rnd(-20, 20), P.y, rnd(20, 50), 1.4); if (G.voa) { P.z = Math.sin(lim(P.t / G.t[0], 0, 1) * 3.14) * 16; if (P.t % 3 === 0) voaCoracao(P.x - P.dir * 18, P.y, P.z + 24, -P.dir * .6); if (P.t >= G.t[0]) P.z = 0; } if (G.joelhos && P.t % 3 === 0) petalas(1, P.x - P.dir * 14, P.y, 4, 1.4);
  if (P.soltou || q < 1) return;
  if (G.beija) { P.soltou = true; Som.toca('beijo'); J.proj.push({ tipo: 'r_beijo', x: P.x + P.dir * 18, y: P.y, z: 42, vx: P.dir * 3.2, dir: P.dir, t: 0 }); }
  if (G.pisca) { P.soltou = true; for (let i = 0; i < 4; i++) voaCoracao(P.x + P.dir * (24 + i * 7), P.y, 36, P.dir * .9); Som.toca('notifica'); }
  if (G.petala) { P.soltou = true; petalas(26, P.x + P.dir * 28, P.y, 26, 4); J.aneis.push({ x: P.x + P.dir * 22, y: P.y, z: 0, r: 8, v: 3.6, t: 13, c: '#ff5a8a', chao: true }); }
  if (G.saideira) { P.soltou = true; P.falou = false; J.part = J.part.filter(p => !p.txt || !p.txt.startsWith('TANGO')); espirraChopp(P, 34, 14, 26); Som.toca('caneca'); Som.toca('agua'); treme(5, 5); for (const [r, c] of [[5, '#fff'], [12, '#ffd65a']]) J.aneis.push({ x: P.x + P.dir * 30, y: P.y, z: 0, r, v: 3.8, t: 13, c, chao: true }); }
  if (G.ole) {      // o touro passa: quem vem pela frente vai parar atras, de cabeca para baixo
    P.soltou = true; Som.toca('ole'); flutua('OLÉ!', P.x, P.y, 82, '#ffd65a', 44); P.inv = Math.max(P.inv, 24); for (const e of alvos()) if ((e.x - P.x) * P.dir > -14 && perto2(e, P.x + P.dir * 34, P.y, 34, 16)) { fere(e, { dano: danoMao(18), emp: 5, sobe: 3.8, cai: true, dir: -P.dir, peso: 44, forte: true }, e.x, 30); if (!e.chefe) e.x = P.x - P.dir * 6; } quebraEm(P.x + P.dir * 34, P.y, 30, 14);
  }
  if (G.pede) {      // o anel brilha: ninguem sabe o que responder
    P.soltou = true; Som.toca('sino'); J.clarao = 5; flutua('CASA COMIGO?', P.x, P.y, 66, '#ffd65a', 60); J.aneis.push({ x: P.x + P.dir * 24, y: P.y, z: 36, r: 4, v: 6, t: 18, c: '#e8f4ff' }); let n = 0;
    for (const e of alvos()) if ((e.x - P.x) * P.dir > -10 && perto2(e, P.x + P.dir * 80, P.y, 84, 26)) { fere(e, { dano: danoMao(11), emp: 0, dir: P.dir, atordoa: 100, peso: 60, semPausa: true }, e.x, e.alt * .7); if (n < 3) flutua(['SIM!', 'JÁ?!', 'ERRO 404', 'É CILADA', 'SIM! SIM!'][(J.t + n++ * 3) % 5], e.x, e.y, e.alt + 12, '#fff', 60); for (let i = 0; i < 3; i++) voaCoracao(e.x, e.y + 1, e.alt); }
  }
}
function arMatheus(P) {
  if (Entrada.quer('soco')) { P.ar = 'arco'; P.vz = Math.max(P.vz, 1.8); P.vx = -P.dir * .5; Som.toca('vento'); for (let i = 0; i < 2; i++) J.proj.push({ tipo: 'r_flecha', x: P.x + P.dir * 18, y: P.y, z: P.z + 36, vx: P.dir * (5 - i * 1.4), vz: -2.8 - i * .7, dir: P.dir, t: 0, dano: 11 }); }
  else if (Entrada.quer('chute')) { P.ar = 'buque'; P.vz = Math.min(P.vz, -4.6); P.vx = P.dir * 1.8; Som.toca('vento'); }
  else if (P.crocs > 0 && Entrada.quer('crocs')) lancaArma();
}
function caiBuque(P) {
  if (P.ar !== 'buque') return; treme(5, 3); Som.toca('tremor'); Som.toca('like'); petalas(40, P.x, P.y, 6, 4.4); for (const [r, c] of [[6, '#fff'], [13, '#ff5a8a']]) J.aneis.push({ x: P.x, y: P.y, z: 0, r, v: 3.8, t: 14, c, chao: true });
  for (const e of alvos()) if (perto2(e, P.x, P.y, 48, 23) && e.z < 40) fere(e, { dano: danoMao(13), emp: 2, sobe: 4, cai: true, dir: Math.sign(e.x - P.x) || P.dir, peso: 34, forte: true }, e.x, 16); quebraEm(P.x, P.y, 42, 20);
}
function mandaCarta(P) { gastaArma(P, 420); Som.toca('crocs'); J.proj.push({ tipo: 'r_carta', x: P.x + P.dir * 20, y: P.y, z: P.z + 38, vx: P.dir * 3.4, dir: P.dir, t: 0, forte: !!P.pod.crocs }); }      // L: a carta procura alguem; quem le muda de lado
function projMatheus(p, P) {
  if (p.tipo === 'r_beijo' || p.tipo === 'r_carta') {
    const l = alvos().filter(o => (o.x - p.x) * p.dir > -8 && !(o.amor > 0) && naTela(o, 0)), a = l.length ? perto(l, p) : null; if (a) { p.y += lim(a.y - p.y, -1.3, 1.3); p.z += lim((a.z || 0) + a.alt * .55 - p.z, -.8, .8); } p.x += p.vx; if (p.t % 6 === 0) voaCoracao(p.x, p.y, p.z, 0); if (p.t > 130 || p.x < J.cam - 20 || p.x > J.cam + VW + 20) p.fim = true;
    const e = alvos().find(o => !(o.amor > 0) && toca(p, o, 9, 11, 16)); if (!e) return; p.fim = true; for (let i = 0; i < 7; i++) voaCoracao(p.x, p.y + 1, p.z, rnd(-1.4, 1.4));
    if (p.tipo === 'r_beijo') { Som.toca('beijo'); fere(e, { dano: danoMao(12), emp: .3, dir: p.dir, atordoa: 60, peso: 22 }, p.x, p.z); } else if (!apaixona(e, p.forte ? 640 : 440)) { fere(e, { dano: danoMao(24), emp: 0, dir: p.dir, peso: 20, forte: true }, p.x, p.z); flutua('NÃO ESTOU PRONTO', e.x, e.y, 100, '#ffb0c8', 50); }
  } else if (p.tipo === 'r_flecha') {
    if (p.presa) { if (p.t - p.presa > 30) p.fim = true; return; } p.x += p.vx; p.z += p.vz; const e = alvos().find(o => toca(p, o, 8, 14, 18)); if (e) { p.fim = true; Som.toca('like'); for (let i = 0; i < 4; i++) voaCoracao(p.x, p.y + 1, p.z); return fere(e, { dano: danoMao(p.dano), emp: 1, dir: p.dir, atordoa: 32, peso: 18, cai: !!p.ceu, sobe: 2.6, forte: !!p.ceu, semPausa: !!p.ceu }, p.x, p.z); }
    if (p.z <= 4) { p.z = 4; p.presa = p.t; if (p.ceu) { solta(5, p.x, p.y, 2, COR_AMOR, 2, 2); quebraEm(p.x, p.y, 10, 10); } }
  }
}
function desenhaProjMatheus(p, x, y) {
  if (p.tipo === 'r_beijo') { const b = J.t % 10 < 5 ? 0 : 1; coracao(x, y, 7 + b, '#a01a34'); coracao(x, y, 6 + b, '#ff5a8a'); ret(x - 4, y - 4, 3, 2, '#fff'); }
  else if (p.tipo === 'r_carta') sprite('tralha', 'carta', 0, x, y + Math.sin(p.t * .3) * 2, p.dir);
  else if (p.tipo === 'r_flecha') { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(Math.sign(p.vx) || 1, 1); g.rotate(Math.atan2(-p.vz, Math.abs(p.vx))); sprite('tralha', 'flecha', 0, 0, 0, 1); g.restore(); }
}
SEM_SOMBRA.push('r_flecha');

// ---------- especial (I): RODADA DE CHOPP. A tela trava, ele brinda, bebe, e uma caneca gigante vira: a onda de chopp leva todos os robos
const CHOPP = { bebe: 74, conta: 122, vira: 152, onda: 166, seca: 216, fim: 274, x0: 112, v: 5.4 }, COR_CHOPP = ['#f0a81c', '#ffd65a', '#fff6e0', '#fff'];
const FALA_CHOPP = [[10, CHOPP.bebe, 'UM BRINDE AO CÓDIGO MAIS BONITO DESTA CIDADE!'], [CHOPP.conta, CHOPP.onda + 8, 'ESTA RODADA É POR MINHA CONTA!'], [CHOPP.seca + 14, CHOPP.fim, 'SAÚDE, MEU AMOR!']];
const frenteChopp = t => t < CHOPP.onda ? -99 : CHOPP.x0 + (t - CHOPP.onda) * CHOPP.v, fundoChopp = t => t < CHOPP.seca ? -20 : -20 + (t - CHOPP.seca) * 9;      // onde a onda comeca e termina, na tela
function abreRodada() { const P = J.ph; if (!podeEspecial(P)) return; gastaEspecial(P); muda(P, 'rodada'); P.molhou = new Set(); P.plateia = alvosNaTela(); comecaTrava(); Som.toca('sino'); }
function estadoRodada(P, t) {
  P.inv = 4; J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo)); P.dir = 1; const px = P.x - J.cam, f = frenteChopp(t), b = fundoChopp(t);
  if (t === 30) { Som.toca('like'); flutua('SAÚDE!', P.x, P.y, 92, '#ffd65a', 40); for (const e of alvosNaTela()) { e.raio = 0; for (let i = 0; i < 3; i++) voaCoracao(e.x + rnd(-12, 12), e.y + 1, e.alt * rnd(.5, 1)); } }
  if (t >= CHOPP.bebe && t < CHOPP.conta - 6 && (t - CHOPP.bebe) % 14 === 4) { Som.toca('borbulha'); flutua('GLUB', P.x + 16, P.y, 70 + rnd(0, 8), '#ffd65a', 26); }
  if (t === CHOPP.conta) Som.toca('notifica'); if (t === CHOPP.vira) Som.toca('vento');
  if (t === CHOPP.onda) { J.clarao = 8; treme(10, 16); Som.toca('grande'); Som.toca('agua'); } if (t > CHOPP.onda && t < CHOPP.seca && t % 12 === 0) { Som.toca('agua'); treme(4, 5); }
  const nada = f > px + 16 && b < px - 50; P.z += ((nada ? 15 + Math.sin(t * .22) * 4 : 0) - P.z) * .22; if (!nada && P.z < .5) P.z = 0;      // ele boia na espuma
  if (f > 0) for (const e of new Set([...P.plateia, ...alvosNaTela()])) if (e.hp > 0 && !P.molhou.has(e) && e.x - J.cam < f + 4) {
    P.molhou.add(e); solta(12, e.x, e.y, e.z + 24, COR_CHOPP, 3.4, 4); for (let i = 0; i < 5; i++) voaCoracao(e.x + rnd(-14, 14), e.y + 1, rnd(16, e.alt), rnd(-1, 1.6)); fere(e, { dano: e.chefe ? (P.pod.lente ? 92 : 62) : 999, emp: 4, sobe: 4.4, cai: true, dir: 1, peso: 60, forte: true, semPausa: true }, e.x, e.z + 26);
  }
  if (t > CHOPP.fim) { muda(P, 'livre'); P.z = 0; P.inv = 50; P.charme = 100; Entrada.limpa(); }
}
function ondaDeChopp(t) {
  const f = Math.min(VW + 60, frenteChopp(t)), b = fundoChopp(t); if (f <= b || f < 0) return; const topo = x => { const n = f - x, r = x - b; return 184 - (40 + 24 * Math.exp(-n / 30) + Math.sin(x * .05 + J.t * .16) * 5) * Math.sqrt(lim(n / 26, 0, 1)) * lim(r / 70, 0, 1); };
  for (let x = Math.max(0, Math.floor(b / 4) * 4); x < Math.min(VW, f); x += 4) { const y = Math.round(topo(x)); g.globalAlpha = .8; ret(x, y, 4, VH - y, '#e8960c'); g.globalAlpha = .5; ret(x, y + 5, 4, 9, '#ffd65a'); } g.globalAlpha = 1;
  for (let i = 0; i < 60; i++) { const x = (i * 67 + J.t * 2) % VW, y = VH - (J.t * (.8 + i % 3 * .4) + i * 23) % 70; if (x > b + 12 && x < f - 6 && y > topo(x) + 8) ret(x, y, 2, 2, '#ffe89a'); }
  for (const [d, c] of [[2, '#d8a850'], [0, '#fff']]) for (let x = Math.max(-8, Math.ceil(b / 8) * 8); x < Math.min(VW + 8, f + 4); x += 6) { const r = 5 + (x * 7 % 5 + 5) % 5 * .6 + (f - x < 40 ? 3 : 0); elipse(x, topo(Math.min(x, f - 2)) + d, r + d / 2, r * .75 + d / 2, c); }
  if (f < VW + 10) for (const [d, c] of [[2, '#d8a850'], [0, '#fff']]) for (let i = 0; i < 9; i++) { const y = topo(f - 6) + i * 9, r = 6 + (i * 5 % 4) + Math.sin(J.t * .4 + i) * 1.5; if (y < VH + 6) elipse(f - 4 + Math.sin(i * 1.7) * 3, y + d, r + d / 2, r * .8 + d / 2, c); }      // a frente quebra em espuma
}
function canecaGigante(t) {      // desce, vira e despeja; quando esvazia, sobe de novo
  if (t < CHOPP.conta || t > CHOPP.seca + 24) return; const k = lim((t - CHOPP.conta) / 22, 0, 1), s = lim((t - CHOPP.seca) / 22, 0, 1), y = 92 - (1 - k) ** 2 * 170 - s * s * 180, a = lim((t - CHOPP.vira) / 14, 0, 1) * 1.75;
  if (t >= CHOPP.onda - 6 && t < CHOPP.seca) { const h = lim((t - CHOPP.onda + 6) / 6, 0, 1) * (192 - 102), w = 22 + Math.sin(J.t * .5) * 2; ret(98, 102, w + 4, h, '#a8640c'); ret(100, 102, w, h, '#f0a81c'); ret(103, 102, 5, h, '#ffd65a'); for (let i = 0; i < 7; i++) elipse(100 + i * 4, 102 + h - (J.t * 3 + i * 5) % 9, 6, 5, '#fff'); }
  g.save(); g.translate(58, Math.round(y)); g.rotate(a); sprite('tralha', 'caneca', 0, 0, 40, 1); g.restore();
  if (t >= CHOPP.onda - 6 && t < CHOPP.seca) for (let i = 0; i < 5; i++) elipse(101 + i * 5, 101 + Math.sin(J.t * .5 + i * 2) * 2, 6, 5, '#fff');
}
function telaMatheus(P) {
  if (P.est !== 'rodada') return; const t = P.t; ondaDeChopp(t); canecaGigante(t); if (P.z > 2) { sprite('matheus', 'derrama', J.t / 10, P.x - J.cam, P.y - P.z, 1); for (let i = 0; i < 5; i++) elipse(P.x - J.cam - 18 + i * 9, P.y - P.z + 1 + i % 2, 7, 5, '#fff'); }
  for (const [a, b, s] of FALA_CHOPP) if (t >= a && t < b) { const w = larg(s) + 14; ret(192 - w / 2, 44, w, 15, '#ffd65a'); ret(192 - w / 2 + 1, 45, w - 2, 13, '#3a1a06'); texto(s.slice(0, (t - a) * 2), 192 - w / 2 + 7, 48, '#fff'); }
}
// ---------- furia (U): serenata. Chovem flechas do cupido em cima de cada um
function estadoSerenata(P, t) {
  P.inv = 6; if (t === 1) Som.toca('poder'); if (t % 10 === 0) Som.toca('notifica'); if (t > 12 && t < 110 && t % 6 === 0) { const l = alvosNaTela(), e = l[(t / 6 | 0) % Math.max(1, l.length)], x = e ? e.x + rnd(-8, 8) : J.cam + rnd(30, VW - 30), y = e ? e.y : rnd(RUA_MIN + 4, RUA_MAX - 4); J.proj.push({ tipo: 'r_flecha', x: x - 46, y, z: 190, vx: 1.7, vz: -6.6, dir: 1, t: 0, dano: 24, ceu: true }); }
  if (t > 128) { muda(P, 'livre'); P.inv = 40; P.charme = 100; Entrada.limpa(); }
}
function quadroMatheus(P) {
  const t = P.t; if (P.est === 'rodada') return t < CHOPP.bebe ? ['brinda', t / 12 | 0] : t < CHOPP.conta ? ['bebe', t / 7 | 0] : t < CHOPP.vira - 6 ? ['espuma', 0] : t < CHOPP.seca + 14 ? ['derrama', t / 10 | 0] : ['espuma', 0]; if (P.est === 'serenata') return ['fala', 0]; if (P.est === 'crocs') return ['carta', P.t < 7 ? 0 : 1]; return null;
}
function hudMatheus(P) { const x = 84, y = 38, k = (P.charme || 0) / 100, c = k >= 1 && J.t % 16 < 8 ? '#ffd65a' : '#ff5a8a'; ret(x, y, 58, 11, 'rgba(36,8,22,.82)'); coracao(x + 6, y + 5, 3 + (J.t % 40 < 8 ? 1 : 0), c); texto(k >= 1 ? 'AMOR!' : 'CHARME', x + 14, y + 1, k >= 1 ? c : '#fff', 1, null); ret(x, y + 10, 58, 1, '#5a1430'); ret(x, y + 10, 58 * k, 1, c); }
chegaHeroi('matheus', { nome: 'MATHEUS', vel: [1.5, 2.75], hp: 95, arma: 2, ini: { S: 'r_rosa', C: 'r_beijo', R: 'r_desliza' }, nomes: { SSSS: 'TANGO DA MEIA-NOITE', SSSSS: 'SAIDEIRA', SSC: 'OLÉ', SSSC: 'OLÉ' }, icone: { soco: 'ic_buque', crocs: 'ic_perfume', lente: 'ic_anel' }, rosto: 'rosto',
  cor: '#ff5a8a', sprArma: 'ic_carta', resumo: ['GALANTEADOR: ROBÔ APAIXONADO', 'LUTA POR ELE. E PAGA', 'A RODADA DE CHOPP'], barras: [3, 4, 4], semArma: 'ESCREVENDO OUTRA CARTA', furia: 'SERENATA!',
  cmd: [['J / K', 'ROSA E TANGO / BEIJO QUE PROCURA'], ['L', 'CARTA DE AMOR: ROBÔ MUDA DE LADO'], ['I', 'RODADA DE CHOPP PARA TODOS'], ['U', 'SERENATA DO CUPIDO (COM O REATOR)']],
  combos: [['J J J J J', 'TANGO DA MEIA-NOITE E SAIDEIRA'], ['J J K', 'OLÉ! JOGA PARA TRÁS'], ['J J L', 'PEDIDO DE CASAMENTO (TODOS PARAM)'], ['CORRER + J', 'DE JOELHOS COM A ROSA'], ['CORRER + K', 'CHUTE DO GALÃ'], ['PULO + J', 'FLECHAS DO CUPIDO'], ['PULO + K', 'BUQUÊ NO CHÃO']],
  poder: { soco: ['BUQUÊ COMPLETO', 'GOLPES +40%'], crocs: ['CARTA PERFUMADA', 'O AMOR DURA MAIS E ELE ESCREVE ANTES'], lente: ['ANEL DE NOIVADO', 'RODADA MAIS FORTE E CARREGA ANTES'], reator: ['REATOR DE ANDROIDE', 'APERTE U: SERENATA!'] } }, {
  r_rosa: { anim: 'rosa', t: [3, 6, 4], bate: [1], alc: 47, dano: 8, emp: .6, atordoa: 24, peso: 9, av: .9, S: 'r_pisca', C: 'r_beijo' },
  r_pisca: { anim: 'pisca', t: [4, 7, 5], bate: [1], alc: 50, dano: 9, emp: .6, atordoa: 32, peso: 11, av: .4, pisca: true, S: 'r_tango', C: 'r_ole', L: 'r_pede' },
  r_tango: { anim: 'tango', t: [5, 5, 5, 5, 5], bate: [0, 1, 2, 3], alc: 37, dano: 5, emp: .4, atordoa: 26, peso: 8, serie: true, roda: true, anda: .8, danca: true, corta: 2, S: 'r_dip', C: 'r_ole', L: 'r_pede' },
  r_dip: { anim: 'dip', t: [8, 8, 14], bate: [1], alc: 46, dano: 20, emp: 1.8, sobe: 4.2, cai: true, peso: 44, av: 1, alt: 66, forte: true, petala: true, S: 'r_racha' },
  r_racha: { anim: 'racha', t: [7, 9, 14], bate: [1], alc: 58, dano: 16, emp: 3.4, sobe: 4, cai: true, peso: 44, av: 2, alt: 96, forte: true, saideira: true },      // a caneca fecha o combo
  r_ole: { anim: 'ole', t: [6, 14, 6], bate: [], alc: 0, dano: 0, ole: true, corta: 9 },
  r_pede: { anim: 'pede', t: [7, 30, 6], bate: [], alc: 0, dano: 0, pede: true, corta: 9 },
  r_beijo: { anim: 'beijo', t: [6, 12, 5], bate: [], alc: 0, dano: 0, beija: true, corta: 1, S: 'r_pisca', C: 'r_beijo' },
  r_desliza: { anim: 'desliza', t: [28], bate: [0], alc: 32, dano: 14, emp: 2.8, sobe: 3.4, cai: true, peso: 30, corre: 4.4, forte: true, joelhos: true },
  r_voa: { anim: 'voa', t: [24], bate: [0], alc: 42, dano: 15, emp: 3.6, sobe: 3, cai: true, peso: 32, corre: 4.6, forte: true, voa: true } },
  { proj: ['r_beijo', 'r_carta', 'r_flecha'], atualiza: atualizaMatheus, golpe: golpeMatheus, ar: arMatheus, cai: caiBuque, arma: mandaCarta, projeta: projMatheus, desenhaProj: desenhaProjMatheus, estados: { rodada: estadoRodada, serenata: estadoSerenata }, corrida: ['r_voa', 'GAL'], furia: 'serenata', especial: () => abreRodada(), hud: hudMatheus, quadro: quadroMatheus, tela: telaMatheus, trava: ['#241204', '#ffb42c'] });
TRAVA.push('rodada');
