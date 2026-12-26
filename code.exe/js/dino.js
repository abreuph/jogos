// Dino: programador e streamer. Luta com microfone, celular e a cadeira da live; quanto mais ele acerta, mais publico assiste e mais forte ele bate.
'use strict';
const COR_LIVE = ['#a970ff', '#ff5aa8', '#ffd65a', '#5ad0ff'], EMOTES = ['coracao', 'joinha', 'estrela', 'risada'];
const PROJ_DINO = ['som', 'like', 'caixa', 'botao', 'cadeira', 'raid', 'mimo', 'placa', 'mic'];
const forcaLive = P => P.pers === 'dino' ? 1 + (P.publico || 0) * .003 : 1;      // casa cheia: +30%
const espectadores = P => Math.round(12 + (P.publico || 0) ** 2 * 1.8);
const milhar = n => n >= 1e6 ? '1 MILHÃO' : n >= 1000 ? (n / 1000 | 0) + '.' + String(n % 1000 | 0).padStart(3, '0') : String(n | 0);
const emote = (nome, x, y, z, vx = 0, vz = 1) => J.part.push({ emote: nome, x, y, z, vx, vy: 0, vz, g: 0, t: 34 });
function chuvaDeEmotes(n, x, y, z) { for (let i = 0; i < n; i++) emote(sorteia(EMOTES), x + rnd(-14, 14), y + 1, z + rnd(-6, 8), rnd(-.9, .9), rnd(.6, 1.9)); }

function atualizaDino(P) {
  P.volta = (P.volta || []).map(t => t - 1); while (P.volta[0] <= 0) { P.volta.shift(); if (P.crocs < P.arma) { P.crocs++; Som.toca('pega'); } }
  const antes = P.publico || 0, novos = Math.max(0, J.combo - (P.viu || 0)); P.viu = J.combo; let p = Math.max(0, antes - .012) + novos * 1.6;
  if (['dor', 'voando'].includes(P.est) && P.t === 1) { p -= 22; if (antes > 30) flutua('PERDEU PÚBLICO', P.x, P.y, 70, '#c8b8d0', 40); }
  P.publico = lim(p, 0, 100); if (P.publico >= 100 && !P.emAlta) { P.emAlta = true; flutua('EM ALTA! GOLPES +30%', P.x, P.y, 78, COR_LIVE[2], 70); Som.toca('like'); chuvaDeEmotes(10, P.x, P.y, 50); } if (P.publico < 70) P.emAlta = false;
}
// efeitos que ficam no robo: 'foto' (parado dentro da foto) e 'danca' (dancando sem parar)
function presoNaFoto(e) {
  if (!(e.foto > 0)) return false; e.foto--; if (e.brilha > 0) e.brilha--;
  if (e.hp > 0 && (e.chefe ? e.foto > 0 : e.foto > 0 && !['dor', 'voando', 'preso', 'caido'].includes(e.est))) return true;
  e.foto = 0; if (naTela(e)) { solta(12, e.x, e.y + 1, e.z + e.alt * .5, ['#fff', '#d8ecff'], 2.6, 3); Som.toca('metal'); } return false;
}
function dancando(e) {
  if (!(e.danca > 0)) return; if (e.est !== 'dor' || e.hp <= 0) { e.danca = 0; return; }
  e.danca--; e.vx = 0; e.z = Math.max(e.f.voa || 0, Math.abs(Math.sin(e.danca * .26)) * 7); if (e.danca % 12 === 0) e.dir = -e.dir; if (e.danca % 22 === 0) emote('nota', e.x, e.y + 1, e.z + e.alt * .8, rnd(-.4, .4), .9);
  if (!e.danca) { e.z = e.f.voa || 0; fere(e, { dano: danoMao(12), emp: 1.6, sobe: 4, cai: true, dir: e.dir, peso: 50, forte: true, energia: .5 }, e.x, 26); }
}

// ---------- golpes com regra propria
function golpeDino(P, G, q) {
  if (G.danca) {
    if (P.t % 14 === 1) { Som.toca('batida'); emote('nota', P.x + rnd(-10, 10), P.y + 1, 60, rnd(-.5, .5), 1); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 8, v: 5, t: 16, c: COR_LIVE[P.t / 14 & 3], chao: true }); }
    if (P.t === 16) for (const e of alvosNaTela()) if (Math.abs(e.x - P.x) < 130 + e.larg && Math.abs(e.y - P.y) < 46) { if (e.chefe || e.est === 'preso' || e.est === 'queda') fere(e, { dano: danoMao(10), emp: .3, dir: P.dir, atordoa: 20, peso: 20 }, e.x, 30); else { fere(e, { dano: danoMao(4), emp: 0, dir: P.dir, atordoa: 150, peso: 99, semPausa: true }, e.x, 30); if (e.est === 'dor' && e.hp > 0) e.danca = 120; } }
    return;
  }
  if (P.soltou || q < (G.solta1 ?? 1)) return;
  if (G.grito) { P.soltou = true; Som.toca('grito'); treme(G.grito > 1 ? 5 : 2); J.proj.push({ tipo: 'som', x: P.x + P.dir * 14, y: P.y, z: 34, dir: P.dir, t: 0, k: G.grito, bateu: new Set() }); if (G.grito > 1) flutua('ALÔ, CHAT!', P.x, P.y, 72, COR_LIVE[0], 40); }
  else if (G.joinha) { P.soltou = true; const e = alvosNaTela().filter(o => (o.x - P.x) * P.dir > -10 && Math.abs(o.x - P.x) < 84 + o.larg && Math.abs(o.y - P.y) < 26 + (o.prof || 0)).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; J.proj.push({ tipo: 'like', x: e ? e.x : P.x + P.dir * 40, y: e ? e.y + .5 : P.y, z: 0, dir: P.dir, t: 0 }); Som.toca('like'); }
  else if (G.larga) { P.soltou = true; J.proj.push({ tipo: 'mic', x: P.x + P.dir * 26, y: P.y, z: 32, vz: 0, dir: P.dir, t: 0 }); }
  else if (G.larga === undefined && G.cadeira && P.t >= G.t[0] - 1) { P.soltou = true; J.proj.push({ tipo: 'cadeira', x: P.x + P.dir * 16, y: P.y, z: 0, vx: P.dir * 5, dir: P.dir, t: 0, bateu: new Set() }); Som.toca('rola'); P.x -= P.dir * 6; }
}
function arDino(P) {
  if (Entrada.quer('soco')) { P.ar = 'caixa'; P.vz = Math.max(P.vz, 2.4); Som.toca('crocs'); J.proj.push({ tipo: 'caixa', x: P.x + P.dir * 12, y: P.y, z: P.z + 26, vz: 1, vx: P.dir * 2.1, dir: P.dir, t: 0 }); }
  else if (Entrada.quer('chute')) { P.ar = 'pisa'; P.vz = -5; P.vx = P.dir * 1.8; Som.toca('vento'); }
}
function pisaNoBotao(P) {      // cai em cima do INSCREVA-SE: o sino toca e todo mundo em volta voa
  treme(7, 4); Som.toca('tremor'); Som.toca('sino'); J.proj.push({ tipo: 'botao', x: P.x, y: P.y - .5, z: 0, dir: 1, t: 0 }); for (const [r, c] of [[8, '#ff304a'], [2, '#fff']]) J.aneis.push({ x: P.x, y: P.y, z: 0, r, v: 4.6, t: 14, c, chao: true });
  for (const e of alvos()) if (Math.abs(e.x - P.x) < 62 + e.larg && Math.abs(e.y - P.y) < 28 + (e.prof || 0) && e.z < 40) fere(e, { dano: danoMao(14), emp: 2.4, sobe: 4.2, cai: true, dir: Math.sign(e.x - P.x) || P.dir, peso: 38, forte: true }, e.x, 14);
  quebraEm(P.x, P.y, 50, 24); P.publico = Math.min(100, (P.publico || 0) + 6); emote('coracao', P.x, P.y + 1, 40);
}
function tiraFoto(P) {      // L: quem esta na frente fica preso na foto; bater quebra a foto e doi mais
  const n = P.pod.crocs ? 260 : 170, l = alvosNaTela().filter(e => (e.x - P.x) * P.dir > -12 && Math.abs(e.x - P.x) < (P.pod.crocs ? 230 : 160) + e.larg && Math.abs(e.y - P.y) < 38 + (e.prof || 0) && e.est !== 'preso');
  J.clarao = 14; Som.toca('flash'); P.volta = [...(P.volta || []), P.pod.crocs ? 300 : 380].sort((a, b) => a - b);
  for (const e of l) { fere(e, { dano: danoMao(e.chefe ? 14 : 5), emp: 0, dir: P.dir, peso: 0, semPausa: true, segura: true, energia: .5 }, e.x, e.z + e.alt * .5); if (e.hp > 0) { e.foto = e.chefe ? n * .3 | 0 : n; e.danca = 0; if (e.est === 'dor') muda(e, 'anda'); } }
  if (l.length) flutua(l.length > 1 ? 'FOTO DO GRUPO!' : 'SAIU NA FOTO!', P.x + P.dir * 40, P.y, 76, '#fff', 44);
}
function projDino(p, P) {
  if (p.tipo === 'som') {
    p.x += p.dir * 5.4; const r = 12 + p.t * (p.k > 1 ? 1.5 : 1);
    for (const e of alvos()) if (!p.bateu.has(e) && Math.abs(e.x - p.x) < 12 + e.larg && Math.abs(e.y - p.y) < r * .7 + (e.prof || 0) && e.z < 70) { p.bateu.add(e); const g2 = p.k > 1; fere(e, { dano: danoMao(g2 ? 13 : 8), emp: g2 ? 4 : 2.2, sobe: g2 ? 2.8 : 0, cai: g2, dir: p.dir, atordoa: 34, peso: g2 ? 30 : 14, forte: g2 }, e.x - p.dir * e.larg * .5, 34); }
    J.proj = J.proj.filter(o => !(HOSTIL.includes(o.tipo) && p.k > 1 && !['choque', 'coluna', 'poca'].includes(o.tipo) && Math.abs(o.x - p.x) < 14 && Math.abs(o.y - p.y) < r) || o === p);      // o grito forte derruba tiro
    quebraEm(p.x, p.y, 10, 14); if (p.t > (p.k > 1 ? 30 : 20)) p.fim = true;
  } else if (p.tipo === 'like') {
    if (p.t === 5) { treme(4, 3); for (const e of alvos()) if (Math.abs(e.x - p.x) < 20 + e.larg && Math.abs(e.y - p.y) < 16 + (e.prof || 0) && e.z < 60) fere(e, { dano: danoMao(15), emp: .5, sobe: 6.4, cai: true, dir: p.dir, peso: 40, forte: true }, e.x, 30); quebraEm(p.x, p.y, 20, 16); chuvaDeEmotes(3, p.x, p.y, 30); } if (p.t > 26) p.fim = true;
  } else if (p.tipo === 'mic') {
    p.vz -= .35; p.z += p.vz; if (p.z > 0 || p.caiu) { if (p.caiu && p.t > p.caiu + 26) p.fim = true; p.z = Math.max(0, p.z); return; }
    p.z = 0; p.caiu = p.t; p.vz = 0; treme(8, 5); Som.toca('grande'); Som.toca('grito'); for (const [r, c] of [[4, '#fff'], [10, COR_LIVE[0]], [18, COR_LIVE[1]]]) J.aneis.push({ x: p.x, y: p.y, z: 0, r, v: 5, t: 14, c, chao: true });
    for (const e of alvos()) if (Math.abs(e.x - p.x) < 66 + e.larg && Math.abs(e.y - p.y) < 28 + (e.prof || 0) && e.z < 66) fere(e, { dano: danoMao(20), emp: 3, sobe: 4.4, cai: true, dir: Math.sign(e.x - P.x) || p.dir, peso: 46, forte: true }, e.x, 24); quebraEm(p.x, p.y, 56, 26);
    if (P.pod.soco) J.proj.push({ tipo: 'onda', x: p.x + p.dir * 18, y: p.y, z: 0, dir: p.dir, t: 0, bateu: new Set() });
  } else if (p.tipo === 'caixa') {
    p.vz -= .3; p.z += p.vz; p.x += p.vx; const e = alvos().find(o => toca(p, o, 10, 13, 16)); if (p.z > 0 && !e) return; p.fim = true; p.z = Math.max(0, p.z);
    explosao(p.x, p.y, p.z + 6, .9); chuvaDeEmotes(7, p.x, p.y, p.z + 10); flutua('UNBOXING!', p.x, p.y, p.z + 40, COR_LIVE[2], 40); solta(12, p.x, p.y, p.z + 8, ['#c89058', '#8a5a30', ...COR_LIVE], 3, 3);
    for (const o of alvos()) if (Math.abs(o.x - p.x) < 38 + o.larg && Math.abs(o.y - p.y) < 22 + (o.prof || 0) && o.z < p.z + 50) fere(o, { dano: danoMao(16), emp: 2, sobe: 3.6, cai: true, dir: Math.sign(o.x - p.x) || p.dir, peso: 32, forte: true }, o.x, p.z + 10); quebraEm(p.x, p.y, 28, 18);
  } else if (p.tipo === 'botao') { if (p.t > 34) p.fim = true;
  } else if (p.tipo === 'cadeira') {      // sem ele, a cadeira segue girando
    p.x += p.vx; p.vx *= .985; if (p.t % 4 === 0) solta(1, p.x - p.dir * 8, p.y, 1, ['#8a7a98', '#c8b8d0'], 1); for (const e of alvos()) if (!p.bateu.has(e) && toca(p, e, 14, 12, 30)) { p.bateu.add(e); fere(e, { dano: danoMao(12), emp: 3.2, sobe: 3.4, cai: true, dir: p.dir, peso: 28, forte: true }, e.x, 18); }
    quebraEm(p.x, p.y, 14, 12); if (p.t > 46) { p.fim = true; explosao(p.x, p.y, 10, .6); }
  } else if (p.tipo === 'raid') {
    const n = p.t; if (n % 12 === 0) { treme(4); Som.toca(n % 24 ? 'agente' : 'tremor'); for (const e of alvos()) { const f = frenteDaRaid(p); if ((e.x - f) * p.dir < 20 + e.larg && (e.x - f) * p.dir > -170 && naTela(e, 40)) fere(e, { dano: 16, emp: 3, sobe: 3.4, cai: true, dir: p.dir, peso: 40, forte: true, energia: 0, semPausa: true }, e.x, 26); } for (const y of [160, 182, 204]) quebraEm(frenteDaRaid(p), y, 40, 14); } if (n > 150) p.fim = true;
  } else if (p.tipo === 'mimo') {      // presente do chat cai na cabeca de um robo
    if (p.alvo && p.alvo.hp > 0) { p.x += (p.alvo.x - p.x) * .3; p.y = p.alvo.y + .6; } p.z -= 8; if (p.t % 2) solta(1, p.x, p.y, p.z + 10, COR_LIVE, 1); if (p.z > (p.alvo ? p.alvo.z + 20 : 4)) return; p.fim = true; const e = p.alvo;
    explosao(p.x, p.y + 1, Math.max(6, p.z), 1.1); chuvaDeEmotes(4, p.x, p.y, 24); if (e && e.hp > 0) fere(e, { dano: e.chefe ? 8 : 999, emp: 2, sobe: 4.4, cai: true, dir: Math.sign(e.x - P.x) || 1, peso: e.chefe ? 4 : 60, forte: true, energia: 0, semPausa: true, segura: e.chefe }, e.x, e.z + 26);
  } else if (p.tipo === 'placa') { if (p.t > 74) p.fim = true; }
}
const frenteDaRaid = p => J.cam + VW / 2 + p.dir * (-VW / 2 - 20 + p.t * 5);
const BATE_PLACA = 16;
function desenhaProjDino(p, x, y) {
  const c = COR_LIVE;
  if (p.tipo === 'som') { const r = 12 + p.t * (p.k > 1 ? 1.5 : 1); for (let k = 0; k < (p.k > 1 ? 4 : 3); k++) { const q = r - k * 4, cx = x - p.dir * k * 9; if (q < 4) continue; for (let i = -10; i <= 10; i++) { const a = i / 10 * 1.15; ret(cx + p.dir * (Math.cos(a) - 1) * q, y + Math.sin(a) * q, 2, 3, k ? c[k - 1] : '#fff'); } } }
  else if (p.tipo === 'like') { const k = lim(p.t / 6, 0, 1), s = p.t > 20 ? 1 - (p.t - 20) / 7 : 1; elipse(x, y, 18, 4, 'rgba(90,208,255,.5)'); g.save(); g.beginPath(); g.rect(x - 40, 0, 80, y + 2); g.clip(); g.translate(Math.round(x), Math.round(y + 46 * (1 - k * s))); sprite('live', 'jointao', 0, 0, 0, p.dir); g.restore(); }
  else if (p.tipo === 'mic') sprite('live', 'mic', p.caiu ? 0 : p.t / 3, x, y - 4, p.dir);
  else if (p.tipo === 'caixa') sprite('live', 'caixa', 0, x, y + (p.t % 4 < 2 ? 0 : 1), p.dir);
  else if (p.tipo === 'cadeira') sprite('live', 'cadeira', 0, x, y, p.t % 12 < 6 ? p.dir : -p.dir);
  else if (p.tipo === 'botao') { const k = p.t < 5 ? 2 : 0; if (p.t > 26 && p.t % 4 < 2) return; ret(x - 37, y - 5 + k, 74, 15 - k, '#7a0c1e'); ret(x - 36, y - 6 + k, 72, 13, '#ff304a'); ret(x - 36, y - 6 + k, 72, 1, '#ff8a9a'); texto('INSCREVA-SE', x - larg('INSCREVA-SE') / 2, y - 3 + k, '#fff', 1, null); }
  else if (p.tipo === 'raid') { const f = frenteDaRaid(p) - J.cam; for (let i = 0; i < 26; i++) { const ex = f - p.dir * (i * 7 + i * 37 % 11), ey = RUA_MIN + 4 + i * 23 % (RUA_MAX - RUA_MIN - 6); if (ex < -20 || ex > VW + 20) continue; elipse(ex, ey, 6, 1, 'rgba(12,8,20,.5)'); sprite('live', EMOTES[i % 4], J.t / 4 + i, ex, ey - Math.abs(Math.sin(J.t * .25 + i)) * 5, p.dir); } }
  else if (p.tipo === 'mimo') { sprite('live', 'presente', 0, x, y, 1); }
  else if (p.tipo === 'placa') { const k = lim(p.t / BATE_PLACA, 0, 1) ** 2, yy = 186 - 260 * (1 - k); if (p.t > 62 && p.t % 4 < 2) return; g.save(); g.translate(192, yy); g.scale(2, 2); sprite('live', 'placa', 0, 0, 0, 1); g.restore(); if (p.t > BATE_PLACA) for (let i = 0; i < 5; i++) ret(192 + rnd(-84, 84), yy - rnd(8, 130), 2, 2, '#fff'); }
}

// ---------- especial (I): AO VIVO. A tela trava, o chat entra e manda presentes ate a live viralizar
const CHAT = [['ANA', 'CHEGUEI!'], ['LEO', 'BORA DINO'], ['BIA', 'KKKKKK'], ['DEV42', 'QUE GOLPE!'], ['MANAUS', 'SOCORRO!'], ['TICO', 'ESSE GORRO!'], ['JU', 'CLIPA ISSO'], ['NANDO', 'AMASSOU'], ['RAFA', 'DEPLOY NELE'], ['GIL', 'GG'], ['CAROL', 'MANDEI UM MIMO'], ['ZECA', 'SOBE O HYPE'], ['IARA', 'VAI, DINO!'], ['BETO', 'DE PRIMEIRA']];
const LIVE = { liga: 26, mimos: 44, viral: 168, fim: 252 };
function abreLive() {
  const P = J.ph; if (P.en < custoLaser()) { flutua('SEM ENERGIA', P.x, P.y, 66, '#46ecff', 40); Som.toca('nega'); return; }
  P.en -= custoLaser(); muda(P, 'live'); comecaTrava(); Som.toca('oculos');
}
function estadoDino(P) {
  P.inv = 4; const t = P.t;
  if (P.est === 'raid') { if (t === 14) { Som.toca('vai'); treme(5); J.proj.push({ tipo: 'raid', x: P.x, y: P.y, z: 0, dir: P.dir, t: 0 }); } if (t > 40) muda(P, 'livre'); return; }
  if (t === LIVE.liga) { Som.toca('like'); J.clarao = 6; } if (t > LIVE.liga && t < LIVE.viral && t % 12 === 0) Som.toca('notifica'); if (t > LIVE.liga && t % 5 === 0 && t < LIVE.fim - 20) emote(sorteia(EMOTES), P.x + rnd(-16, 16), P.y + 1, 50, rnd(-.6, .6), 1.4);
  if (t >= LIVE.mimos && t < LIVE.viral - 20 && (t - LIVE.mimos) % 13 === 0) { const jaVai = J.proj.filter(p => p.tipo === 'mimo').map(p => p.alvo), l = alvosNaTela().filter(e => e.chefe || !jaVai.includes(e)).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x)), e = l[0]; J.proj.push({ tipo: 'mimo', x: e ? e.x : J.cam + rnd(30, VW - 30), y: e ? e.y : rnd(RUA_MIN, RUA_MAX), z: 190, alvo: e, t: 0, dir: 1 }); }
  if (t === LIVE.viral) { Som.toca('poder'); J.proj.push({ tipo: 'placa', x: J.cam + VW / 2, y: RUA_MAX + 1, z: 0, t: 0, dir: 1 }); }
  if (t === LIVE.viral + BATE_PLACA) {
    J.clarao = 16; treme(12, 8); Som.toca('grande'); Som.toca('explode'); Som.toca('sino'); J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo));
    for (const e of alvosNaTela()) { e.foto = 0; fere(e, { dano: e.chefe ? (P.pod.lente ? 95 : 65) : 999, emp: 3, sobe: 5, cai: true, dir: Math.sign(e.x - P.x) || 1, peso: 60, forte: true, energia: 0, semPausa: true }, e.x, e.z + 26); explosao(e.x, e.y + 1, 26, 1.4); }
    for (const q of J.quebra) if (naTela(q, 0)) quebraEm(q.x, q.y, 1, 2); chuvaDeEmotes(24, J.cam + VW / 2, 200, 60); J.aneis.push({ x: J.cam + VW / 2, y: 190, z: 0, r: 20, v: 9, t: 20, c: '#ffd65a', chao: true });
  }
  if (t > LIVE.fim) { muda(P, 'livre'); P.inv = 50; P.publico = 100; Entrada.limpa(); }
}
function desenhaLive() {      // a tela vira uma transmissao: moldura, contador e chat
  const P = J.ph; if (!P || P.est !== 'live' || P.t < LIVE.liga) return; const t = P.t, u = lim((t - LIVE.liga) / 10, 0, 1) * lim((LIVE.fim - t) / 10, 0, 1), viral = t >= LIVE.viral + BATE_PLACA, k = lim((t - LIVE.liga) / (LIVE.viral - LIVE.liga), 0, 1);
  for (const [x, y, dx, dy] of [[4, 54, 1, 1], [VW - 5, 54, -1, 1], [4, VH - 5, 1, -1], [VW - 5, VH - 5, -1, -1]]) { ret(dx > 0 ? x : x - 13, y, 14, 2, '#fff'); ret(dx > 0 ? x : x - 1, dy > 0 ? y : y - 12, 2, 14, '#fff'); }
  const n = viral ? 1e6 : 12 + k ** 3 * 9.6e5, s = milhar(n), w = 58 + larg(s) + 12, x0 = Math.round(192 - w / 2), y0 = 38; g.globalAlpha = u; ret(x0, y0, w, 13, '#160c24'); ret(x0, y0, 56, 13, t % 30 < 20 ? '#ff304a' : '#b01c34'); elipse(x0 + 7, y0 + 6, 2, 2, '#fff'); texto('AO VIVO', x0 + 12, y0 + 3, '#fff', 1, null); texto(s, x0 + 63, y0 + 3, viral ? '#ffd65a' : '#fff', 1, null);
  if (viral) { centro('VIRALIZOU!', 60, t % 8 < 4 ? '#fff' : '#ff9ac8', 3); g.globalAlpha = 1; return; }
  const cx = VW - 126 * u, linhas = Math.max(0, (t - LIVE.liga) / 9 | 0); ret(cx, 58, 122, 74, 'rgba(16,8,30,.82)'); ret(cx, 58, 122, 1, COR_LIVE[0]); ret(cx, 131, 122, 1, COR_LIVE[0]); ret(cx, 58, 122, 11, '#2c1a4a'); texto('CHAT DA LIVE', cx + 5, 60, '#fff', 1, null);
  for (let i = 0; i < 6; i++) { const j = linhas - 5 + i; if (j < 0) continue; const [a, b] = CHAT[(j + (P.sorteChat || 0)) % CHAT.length]; texto(a, cx + 5, 71 + i * 10, COR_LIVE[j % 4], 1, null); texto(b, cx + 9 + larg(a), 71 + i * 10, '#fff', 1, null); }
  g.globalAlpha = 1;
}
function hudDino(P) {      // publico da live embaixo da vida
  const x = 84, y = 38, n = milhar(espectadores(P)), alta = P.publico >= 100; ret(x, y, 58, 11, 'rgba(16,8,30,.8)'); ret(x, y + 10, 58 * (P.publico || 0) / 100, 1, alta ? '#ffd65a' : COR_LIVE[0]); elipse(x + 5, y + 5, 2, 2, J.t % 40 < 26 ? '#ff304a' : '#7a1c2c'); texto(n, x + 11, y + 2, alta ? '#ffd65a' : '#fff', 1, null);
}
function desenhaFoto(e) {      // moldura de foto em volta do robo parado
  const x = Math.round(e.x - J.cam), y = Math.round(e.y - e.z), w = Math.max(20, e.larg + 13), h = e.alt + 10, k = e.foto < 40 && e.foto % 8 < 4 ? '#ff8a9a' : '#fff'; g.globalAlpha = .28; ret(x - w, y - h, w * 2, h + 2, '#d8ecff'); g.globalAlpha = 1;
  ret(x - w - 2, y - h - 2, w * 2 + 4, 2, k); ret(x - w - 2, y - h, 2, h + 2, k); ret(x + w, y - h, 2, h + 2, k); ret(x - w - 2, y + 2, w * 2 + 4, 6, k); ret(x + w - 5, y + 4, 3, 2, '#ff304a');
}
function quadroDino(P) {
  const t = P.t;
  if (P.est === 'live') return t < LIVE.liga ? ['foto', 0] : t < LIVE.viral - 6 ? [t % 60 < 40 ? 'live' : 'fala', t / 12] : ['ergue', t / 8];
  if (P.est === 'raid') return ['aponta', 0];
  if (P.est === 'golpe' && P.golpe === 'd_giro') return ['selfie', 1, (P.q || 0) % 2 ? -P.dir : P.dir];      // gira com o pau de selfie esticado
  return null;
}
