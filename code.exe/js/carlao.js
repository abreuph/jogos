// Carlão: desenvolvedor e DJ de trance e techno. Tudo dele anda a 128 batidas por minuto: golpe dado na batida bate mais forte. O especial e o drop de um festival inteiro.
'use strict';
const COR_NEON = ['#2ae8ff', '#ff4ad8', '#8cff5a', '#fff'];      // BATIDA (aura.js) = 28 quadros = 128 bpm
const fase128 = () => J.t % BATIDA, naBatida = () => { const f = fase128(); return f <= 6 || f >= BATIDA - 4; };
const grave = (x, y, r = 8, v = 4, c = '#2ae8ff') => { J.aneis.push({ x, y, z: 0, r, v, t: 14, c, chao: true }); J.aneis.push({ x, y, z: 0, r: r * .5, v: v * .8, t: 14, c: '#fff', chao: true }); };
function ondaDeGrave(x, y, dx, dy, d, dir = 0) { for (const e of alvos()) if (perto2(e, x, y, dx, dy) && e.z < 50) fere(e, { atordoa: 26, peso: 20, semPausa: true, ...d, dir: dir || Math.sign(e.x - x) || 1 }, e.x, 24); quebraEm(x, y, dx * .8, dy); }

function atualizaCarlao(P) {
  recarregaArma(P); if (P.est !== 'golpe') P.noTempo = false; P.grave = lim((P.grave || 0) - .015, 0, 100);
}
function golpeCarlao(P, G, q) {
  if (P.t === 1) { P.noTempo = naBatida(); if (P.noTempo) { P.grave = lim((P.grave || 0) + 14, 0, 100); flutua('NO TEMPO!', P.x, P.y, 78, '#2ae8ff', 22); Som.toca('surdo'); solta(5, P.x, P.y, 30, COR_NEON, 2.2, 2); if (P.grave >= 100 && !P.cheio) { P.cheio = true; flutua('GRAVE NO TALO!', P.x, P.y, 90, '#ff4ad8', 60); Som.toca('poder'); } } }
  if (G.passo && P.t % 4 === 0) J.part.push({ x: P.x - P.dir * rnd(0, 20), y: P.y, z: 1, vx: -P.dir * .4, vy: 0, vz: 0, g: 0, c: sorteia(COR_NEON), t: 16, tam: 3 });
  if (G.parede) { if (P.t % 5 === 1) { Som.toca('surdo'); J.aneis.push({ x: P.x + P.dir * 26, y: P.y, z: 28, r: 5, v: 2.4, t: 11, c: P.t % 10 === 1 ? '#2ae8ff' : '#ff4ad8' }); } J.proj = J.proj.filter(p => !(HOSTIL.includes(p.tipo) && p.tipo !== 'choque' && Math.abs(p.x - P.x) < 46 && Math.abs(p.y - P.y) < 18)); }
  if (P.soltou || q < 1) return;
  if (G.drop) { P.soltou = true; const k = P.cheio ? 1.7 : 1; treme(8 * k, 5); Som.toca('grave'); grave(P.x + P.dir * 22, P.y, 10, 5 * k); if (P.cheio) { grave(P.x + P.dir * 22, P.y, 22, 7, '#ff4ad8'); P.cheio = false; P.grave = 0; J.clarao = 6; flutua('DROP!', P.x + P.dir * 22, P.y, 70, '#ff4ad8', 40); } ondaDeGrave(P.x + P.dir * 22, P.y, 50 * k, 24 * k, { dano: danoMao(k > 1 ? 24 : 13), emp: 2.6, sobe: 4.2, cai: true, peso: 44, forte: true }); }
  if (G.eq) { P.soltou = true; Som.toca('sinte'); J.proj.push({ tipo: 'k_eq', x: P.x + P.dir * 28, y: P.y, z: 0, dir: P.dir, t: 0, n: P.noTempo ? 6 : 5, forca: P.noTempo ? 1.35 : 1, bateu: new Set() }); }
  if (G.caixa) { P.soltou = true; Som.toca('tremor'); J.proj = J.proj.filter(p => p.tipo !== 'k_caixa'); J.proj.push({ tipo: 'k_caixa', x: lim(P.x + P.dir * 30, J.cam + 20, J.cam + VW - 20), y: P.y - .4, z: 0, dir: P.dir, t: 0, dura: P.pod.soco ? 480 : 336 }); po(P, 6, P.dir * 30); }
}
function arCarlao(P) {
  if (Entrada.quer('soco')) { P.ar = 'mosh'; P.vz = Math.max(P.vz, 2.4); P.vx = P.dir * 3; Som.toca('grito'); }
  else if (Entrada.quer('chute')) { P.ar = 'bumbo'; P.vz = Math.min(P.vz, -5); P.vx = P.dir * 1.2; Som.toca('vento'); }
  else if (P.crocs > 0 && Entrada.quer('crocs')) lancaArma();
}
function noArCarlao(P) { if (P.ar !== 'mosh') return; for (const e of alvos()) if (!P.bateu.has(e) && P.vz < 1 && toca(P, e, 26, 15, 44)) { P.bateu.set(e, 1); fere(e, { dano: danoMao(11), emp: 2.2, sobe: 2.6, cai: true, dir: P.dir, peso: 30, forte: true }, e.x, P.z + 12); P.vz = Math.max(P.vz, 2.2); } }      // o publico segura: quica em cima de cada um
function caiCarlao(P) {
  if (P.ar === 'mosh') { treme(4, 2); Som.toca('tremor'); po(P, 12); ondaDeGrave(P.x, P.y, 28, 16, { dano: danoMao(8), emp: 1.6, sobe: 2.4, cai: true, peso: 26 }); }
  if (P.ar === 'bumbo') { const n = naBatida(), k = n ? 1.35 : 1; treme(7, 4); Som.toca('grave'); grave(P.x, P.y, 8, 5 * k); po(P, 10); if (n) { flutua('NO TEMPO!', P.x, P.y, 78, '#2ae8ff', 30); P.grave = lim((P.grave || 0) + 14, 0, 100); } ondaDeGrave(P.x, P.y, 46 * k, 22 * k, { dano: danoMao(13 * k), emp: 2, sobe: 4.2, cai: true, peso: 38, forte: true }); }
}
function jogaVinil(P) { gastaArma(P, 260); Som.toca('risca'); J.proj.push({ tipo: 'k_vinil', x: P.x + P.dir * 22, y: P.y, z: P.z + 30, vx: P.dir * 6, vy: 0, dir: P.dir, t: 0, quica: P.pod.crocs ? 7 : 4, bateu: new Set() }); }      // L: o disco pula de robo em robo
function projCarlao(p, P) {
  if (p.tipo === 'k_vinil') {
    p.x += p.vx; p.y += p.vy; if (p.t % 2) J.part.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, g: 0, c: sorteia(COR_NEON), t: 9, tam: 2 }); if (p.t > 170 || p.x < J.cam - 24 || p.x > J.cam + VW + 24) { p.fim = true; return; }
    const e = alvos().find(o => !p.bateu.has(o) && toca(p, o, 10, 11, 18)); if (!e) return quebraEm(p.x, p.y, 8, 8); p.bateu.add(e); Som.toca('risca'); fere(e, { dano: danoMao(12), emp: 1.2, dir: Math.sign(p.vx) || 1, atordoa: 34, peso: 18, forte: true, semPausa: true }, p.x, p.z); if (--p.quica <= 0) { p.fim = true; solta(8, p.x, p.y, p.z, ['#1a1a24', '#2ae8ff'], 2.4, 2); return; }
    let l = alvos().filter(o => !p.bateu.has(o) && naTela(o, 0)); if (!l.length && e.chefe) { p.bateu.clear(); p.bateu.add(e); p.vx = -p.vx; p.volta = true; return; } if (l.length) { const a = perto(l, p), d = Math.max(1, Math.hypot(a.x - p.x, a.y - p.y)); p.vx = (a.x - p.x) / d * 6.4; p.vy = (a.y - p.y) / d * 6.4; }
  } else if (p.tipo === 'k_eq') {      // barras do equalizador sobem do chao, uma depois da outra
    for (let i = 0; i < p.n; i++) if (p.t === i * 4 + 1) { const x = p.x + p.dir * i * 21; Som.toca('surdo'); solta(4, x, p.y, 2, COR_NEON, 2, 2); for (const e of alvos()) if (!p.bateu.has(e) && perto2(e, x, p.y, 12, 16) && e.z < 60) { p.bateu.add(e); fere(e, { dano: danoMao(12) * p.forca, emp: .8, sobe: 3.6, cai: i > 2, dir: p.dir, atordoa: 38, peso: 22, semPausa: true }, x, 26); } quebraEm(x, p.y, 10, 12); } if (p.t > p.n * 4 + 22) p.fim = true;
  } else if (p.tipo === 'k_caixa') {      // empurra e machuca a cada batida
    if (p.t > p.dura) { p.fim = true; explosao(p.x, p.y, 18, .8); return; } if (p.t < 12 || fase128() !== 0) return; Som.toca('surdo'); grave(p.x, p.y, 6, 3.6, J.t / BATIDA % 2 < 1 ? '#2ae8ff' : '#ff4ad8'); ondaDeGrave(p.x, p.y, 50, 24, { dano: danoMao(6), emp: 1.7, atordoa: 22, peso: 10 });
  } else if (['k_cabine', 'k_globo'].includes(p.tipo) && !['festival', 'globo'].includes(P.est) && (p.sai = (p.sai || 0) + 1) > 20) p.fim = true;
}
function caixaDeSom(x, y, k = 1, alfa = 1) { const b = fase128() < 6; g.globalAlpha = alfa; elipse(x, y, 17, 3, 'rgba(12,8,20,.5)'); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k * (b ? 1.06 : 1), k * (b ? .96 : 1)); sprite('tralha', 'som', 0, 0, 0, 1, { alfa }); g.restore(); g.globalAlpha = 1; }
function feixes(x, y, n, k, a0 = J.t * .02) { for (let i = 0; i < n; i++) { const a = Math.sin(a0 + i * 1.7) * 1.15 - 1.57, c = COR_NEON[i % 3]; for (let r = 8; r < 230; r += 3) { g.globalAlpha = k * .5 * (1 - r / 260); ret(x + Math.cos(a) * r, y + Math.sin(a) * r * -1, 2, 3, c); } } g.globalAlpha = 1; }
function desenhaProjCarlao(p, x, y) {
  if (p.tipo === 'k_vinil') { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(1, .55); g.rotate(p.t * .5); sprite('tralha', 'vinil', 0, 0, 0, 1); g.restore(); }
  else if (p.tipo === 'k_eq') for (let i = 0; i < p.n; i++) { const u = p.t - i * 4; if (u < 0 || u > 22) continue; const h = (30 + (i * 37 % 24)) * Math.sin(Math.min(1, u / 22) * 3.14) ** .6, bx = x + p.dir * i * 21; for (let z = 0; z < h; z += 5) { ret(bx - 8, p.y - z - 5, 16, 4, z > 38 ? '#ff4ad8' : z > 22 ? '#ffd65a' : '#2ae8ff'); ret(bx - 8, p.y - z - 5, 16, 1, '#fff'); } }
  else if (p.tipo === 'k_caixa') { const s = p.dura - p.t < 60 && J.t % 8 < 4; if (!s) caixaDeSom(x, y - Math.max(0, 40 - p.t * p.t * .7), .8); }
  else if (p.tipo === 'k_cabine') { const k = p.sai ? 1 - p.sai / 20 : lim(p.t / 24, 0, 1), dy = (1 - k) * 60; g.save(); g.beginPath(); g.rect(0, 0, VW, p.y + 2); g.clip(); for (const s of [-1, 1]) { caixaDeSom(x + s * 82, y + dy, 1.15); caixaDeSom(x + s * 122, y + dy + 4, 1.15); } sprite('tralha', 'cabine', 0, x, y + dy - (fase128() < 5 ? 1 : 0), 1); g.restore(); }
  else if (p.tipo === 'k_globo') { const d = p.sai ? p.sai * 8 : 0, gy = Math.min(46, p.t * 3) - d; ret(x, 0, 1, Math.max(0, gy - 14), '#c8d4e8'); g.save(); g.translate(Math.round(x), Math.round(gy)); sprite('tralha', 'globo', 0, 0, 0, J.t % 16 < 8 ? 1 : -1); g.restore(); for (let i = 0; i < 5; i++) if ((J.t + i * 7) % 20 < 8) ret(x - 9 + i * 41 % 19, gy - 8 + i * 29 % 17, 2, 2, '#fff'); if (p.raio && p.raio.t > 0) { const e = p.raio, x1 = e.x - J.cam, y1 = e.y - 20; for (let i = 0; i <= 50; i++) { const u = i / 50, w = 2 + u * 9; g.globalAlpha = .6; ret(x + (x1 - x) * u - w / 2, gy + (y1 - gy) * u, w, 5, e.c); g.globalAlpha = 1; ret(x + (x1 - x) * u - 1, gy + (y1 - gy) * u, 2, 5, '#fff'); } e.t--; } }
}
SEM_SOMBRA.push('k_eq', 'k_caixa', 'k_cabine', 'k_globo');

// ---------- especial (I): FESTIVAL. A cabine sobe do chao, a musica cresce, fica tudo em silencio... e o drop acaba com todos
const FEST = { sobe: 28, cala: 176, drop: 204, fim: 296 };
function abreFestival() { const P = J.ph; if (!podeEspecial(P)) return; gastaEspecial(P); muda(P, 'festival'); comecaTrava(); J.proj = J.proj.filter(p => p.tipo !== 'k_caixa'); J.proj.push({ tipo: 'k_cabine', x: J.cam + 192, y: 176, z: 0, t: 0, dir: 1 }); }
function estadoFestival(P, t) {
  P.inv = 4; const cx = J.cam + 192; P.x += (cx - P.x) * .2; P.y += (170 - P.y) * .2; P.dir = 1; P.z = lim(t / FEST.sobe, 0, 1) * 22; J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo));
  if (t === 8) { Som.toca('tremor'); treme(5); } if (t === FEST.sobe) flutua('MÃO PRO ALTO!', cx, 176, 116, '#2ae8ff', 70);
  if (t > FEST.sobe && t < FEST.cala) {      // a caixa acelera ate virar um rufo
    const k = (t - FEST.sobe) / (FEST.cala - FEST.sobe), passo = k < .35 ? 28 : k < .6 ? 14 : k < .8 ? 7 : 4; if (t % passo === 0) { Som.toca(k < .35 ? 'surdo' : 'caixa'); J.tremor = Math.max(J.tremor, k * 4); } if (t % 28 === 0) Som.toca('surdo'); if (t % 24 === 0) Som.toca('sobe');
    for (const e of alvosNaTela()) { if (e.chefe) continue; e.raio = 0; e.vez = false; if (!['voando', 'caido', 'queda'].includes(e.est)) { muda(e, 'anda'); e.z = (e.f.voa || 0) + Math.abs(Math.sin((t + e.x) * (.1 + k * .14))) * 9; e.dir = (t / 14 | 0) % 2 ? 1 : -1; e.mov = true; e.anda += .22; } }
  }
  if (t === FEST.cala) { J.escuro = 1; flutua('3... 2... 1...', cx, 176, 100, '#fff', 26); }
  if (t === FEST.drop) {
    J.clarao = 18; treme(14, 10); Som.toca('grande'); Som.toca('grave'); for (const [r, c] of [[8, '#fff'], [24, '#2ae8ff'], [42, '#ff4ad8'], [60, '#8cff5a']]) J.aneis.push({ x: cx, y: 184, z: 0, r, v: 10, t: 20, c, chao: true }); solta(60, cx, 180, 40, COR_NEON, 6, 3);
    for (const e of alvosNaTela()) { e.z = Math.max(1, e.z); fere(e, { dano: e.chefe ? (P.pod.lente ? 94 : 64) : 999, emp: 4.6, sobe: 5, cai: true, dir: Math.sign(e.x - cx) || 1, peso: 60, forte: true, semPausa: true }, e.x, e.z + 26); }
  }
  if (t > FEST.drop && t < FEST.fim) { if (t % 14 === 0) { Som.toca('surdo'); J.tremor = Math.max(J.tremor, 3); } if (t % 14 === 7) Som.toca('sinte'); if (t % 5 === 0) solta(3, cx + rnd(-150, 150), 190, 0, COR_NEON, 4, 3); }
  if (t > FEST.fim) { muda(P, 'livre'); P.z = 0; P.y = 184; P.inv = 50; P.grave = 60; Entrada.limpa(); }
}
function telaCarlao(P) {
  if (P.est !== 'festival') return; const t = P.t, k = lim((t - 20) / 60, 0, 1) * lim((FEST.fim - t) / 20, 0, 1);
  if (t >= FEST.cala && t < FEST.drop) { ret(0, 0, VW, VH, `rgba(4,2,10,${lim((t - FEST.cala) / 6, 0, .8)})`); const n = 3 - ((t - FEST.cala) / 9.4 | 0); if (n > 0) centro(String(n), 78, '#fff', 6); return; }
  if (t < FEST.cala || t > FEST.drop) for (const x of [60, 192, 324]) feixes(x, 0, 3, k * (t > FEST.drop ? 1.3 : .4 + .6 * (t / FEST.cala)), t * (t > FEST.drop ? .09 : .03) + x);
  if (t > FEST.drop && t < FEST.drop + 60) { if (t % 8 < 3) { g.globalAlpha = .16; ret(0, 0, VW, VH, COR_NEON[(t / 8 | 0) % 3]); g.globalAlpha = 1; } const a = t - FEST.drop, z = a < 6 ? 9 - a * .6 | 0 : 5; centro('DROP!', 84 + (t % 4 < 2 ? 1 : 0), COR_NEON[(t / 6 | 0) % 3], z); }
}
// ---------- furia (U): o globo de espelhos desce e procura robo por robo
function estadoGlobo(P, t) {
  P.inv = 6; if (t === 1) { J.proj.push({ tipo: 'k_globo', x: J.cam + 192, y: 160, z: 0, t: 0, dir: 1 }); Som.toca('poder'); } const b = J.proj.find(p => p.tipo === 'k_globo'); if (t % 14 === 0) Som.toca('surdo');
  if (b && t > 20 && t < 124 && t % 8 === 0) { const l = alvosNaTela(), e = l[(t / 8 | 0) % Math.max(1, l.length)]; if (e) { b.raio = { x: e.x, y: e.y - e.z, t: 6, c: COR_NEON[(t / 8 | 0) % 3] }; Som.toca('energia'); fere(e, { dano: 24, emp: 1.6, sobe: 3, cai: !e.chefe, dir: Math.sign(e.x - P.x) || 1, peso: 36, forte: true, semPausa: true }, e.x, e.z + 28); solta(8, e.x, e.y + 1, e.z + 28, COR_NEON, 3, 2); } }
  if (t > 136) { muda(P, 'livre'); P.inv = 40; Entrada.limpa(); }
}
function quadroCarlao(P) {
  const t = P.t; if (P.est === 'festival') return t < FEST.sobe ? ['ergue', 0] : t < FEST.cala ? ['toca', t / 14] : t < FEST.drop ? ['sobe', 0] : ['maos', t / 7]; if (P.est === 'globo') return ['shuffle', t / 7]; if (P.est === 'crocs') return ['lanca', P.t < 7 ? 0 : 1]; return null;
}
function hudCarlao(P) {      // o equalizador pulsa a 128: a bolinha acende na hora certa de bater
  const x = 84, y = 38, k = (P.grave || 0) / 100, f = fase128(), on = naBatida(); ret(x, y, 58, 11, 'rgba(10,8,34,.82)'); for (let i = 0; i < 9; i++) { const h = Math.max(1, Math.round((2 + 6 * k) * Math.abs(Math.sin(i * 1.9 + J.t * .13)) * (1 - f / BATIDA * .5) + 1)); ret(x + 14 + i * 4, y + 9 - h, 3, h, i > 6 ? '#ff4ad8' : '#2ae8ff'); }
  elipse(x + 6, y + 5, on ? 4 : 2, on ? 4 : 2, on ? '#fff' : '#5a4c78'); if (P.cheio) texto('!', x + 51, y + 2, J.t % 12 < 6 ? '#ff4ad8' : '#fff', 1, null); ret(x, y + 10, 58, 1, '#241a4a'); ret(x, y + 10, 58 * k, 1, '#ff4ad8');
}
chegaHeroi('carlao', { nome: 'CARLÃO', vel: [1.45, 2.7], hp: 105, arma: 2, ini: { S: 'k_soco', C: 'k_eq', R: 'k_desliza' }, nomes: { SSSS: 'DROP', SSC: 'CHUTE NO CONTRATEMPO', SSL: 'CAIXA DE SOM' }, icone: { soco: 'ic_sinte', crocs: 'ic_vinil', lente: 'ic_fone' }, rosto: 'rosto',
  cor: '#2ae8ff', sprArma: 'ic_disco', resumo: ['DJ DE TRANCE E TECHNO: BATEU', 'NO TEMPO, BATEU MAIS FORTE.', 'CHAMA O DROP'], barras: [4, 4, 4], semArma: 'TROCANDO O DISCO', furia: 'GLOBO DE ESPELHOS!',
  cmd: [['J / K', 'SOCO, VINIL E SHUFFLE / EQUALIZADOR'], ['L', 'VINIL: PULA DE ROBÔ EM ROBÔ'], ['I', 'FESTIVAL: ESPERE PELO DROP'], ['U', 'GLOBO DE ESPELHOS (COM O REATOR)']],
  combos: [['J J J J', 'SHUFFLE E DROP NO CHÃO'], ['J J K', 'CHUTE NO CONTRATEMPO'], ['J J L', 'CAIXA DE SOM (PULSA A 128 BPM)'], ['CORRER + J', 'DESLIZE NEON'], ['CORRER + K', 'PAREDE DE GRAVE (APAGA TIROS)'], ['PULO + J', 'MOSH: QUICA EM TODOS'], ['PULO + K', 'BUMBO NO CHÃO']],
  poder: { soco: ['SINTETIZADOR ANALÓGICO', 'GOLPES +40% E A CAIXA DURA MAIS'], crocs: ['VINIL DE OURO', 'PULA EM ATÉ 7 ROBÔS'], lente: ['FONE DE ESTÚDIO', 'DROP MAIS FORTE E CARREGA ANTES'], reator: ['REATOR DE ANDROIDE', 'APERTE U: GLOBO DE ESPELHOS!'] } }, {
  k_soco: { anim: 'soco', t: [4, 5, 4], bate: [1], alc: 38, dano: 9, emp: .7, atordoa: 25, peso: 11, av: 1, S: 'k_risca', C: 'k_eq' },
  k_risca: { anim: 'risca', t: [4, 6, 5], bate: [1], alc: 46, dano: 10, emp: .8, atordoa: 30, peso: 13, av: 1, S: 'k_shuffle', C: 'k_chute', L: 'k_caixa' },
  k_shuffle: { anim: 'shuffle', t: [5, 5, 5, 5, 5], bate: [0, 2, 4], alc: 38, dano: 6, emp: .5, atordoa: 28, peso: 8, serie: true, passo: true, av: 1.1, corta: 3, S: 'k_drop', C: 'k_chute', L: 'k_caixa' },
  k_drop: { anim: 'drop', t: [9, 8, 13], bate: [1], alc: 40, dano: 14, emp: 1.6, sobe: 4, cai: true, peso: 42, av: .8, forte: true, drop: true },
  k_chute: { anim: 'chute', t: [5, 9, 6], bate: [1], alc: 47, dano: 16, emp: 3, sobe: 3.2, cai: true, peso: 34, av: 1.2, alt: 66, forte: true },
  k_eq: { anim: 'eq', t: [6, 12, 6], bate: [], alc: 0, dano: 0, eq: true, corta: 1, S: 'k_risca', C: 'k_chute' },
  k_caixa: { anim: 'mixa', t: [6, 16, 6], bate: [], alc: 0, dano: 0, caixa: true, corta: 9 },
  k_desliza: { anim: 'desliza', t: [28], bate: [0], alc: 32, dano: 13, emp: 1.8, sobe: 3.8, cai: true, peso: 30, corre: 4.6, alt: 40, forte: true, passo: true },
  k_parede: { anim: 'palmas', t: [30], bate: [0], alc: 36, dano: 15, emp: 4, sobe: 2.8, cai: true, peso: 36, corre: 3.6, forte: true, parede: true } },
  { proj: ['k_vinil', 'k_eq', 'k_caixa', 'k_cabine', 'k_globo'], atualiza: atualizaCarlao, golpe: golpeCarlao, ar: arCarlao, noAr: noArCarlao, cai: caiCarlao, arma: jogaVinil, projeta: projCarlao, desenhaProj: desenhaProjCarlao, estados: { festival: estadoFestival, globo: estadoGlobo }, corrida: ['k_parede', 'GRV'], furia: 'globo', especial: () => abreFestival(), hud: hudCarlao, quadro: quadroCarlao, tela: telaCarlao, forca: P => P.noTempo && P.est === 'golpe' ? 1.35 : 1, trava: ['#08041e', '#2ae8ff'] });
TRAVA.push('festival');
