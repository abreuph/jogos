// Os chefoes de Manaus (o ultimo, dentro do codigo, fica em digital.js): ficha, entrada, golpes, especial e desenho. e.qual = nome da folha; e.etapa = 1 a 3 (muda com 2/3 e 1/3 da vida).
'use strict';
const POEIRA = ['#8a7a98', '#c8b8d0', '#5a4c68'];
const CHEFES = {
  gigas: { nome: 'GIGAS-MECH', sub: 'O GIGANTE DE AÇO DO TEATRO', hp: 820, larg: 26, alt: 108, vel: .62, dist: 66, cor: '#ff4a3c', entra: 'cai', perto: ['soco', 'soco', 'salto'], longe: ['canhao', 'misseis', 'salto'], especial: 'bombardeio', poder: 'BOMBARDEIO TOTAL', dica: 'FUJA DAS MARCAS NO CHÃO', queda: 'O TEATRO ESTÁ LIVRE!' },
  juggernaut: { nome: 'TREAD-JUGGERNAUT', sub: 'O TANQUE QUE FECHOU A PONTE', hp: 900, larg: 40, alt: 96, vel: .5, dist: 120, cor: '#ff9a3c', entra: 'esteira', perto: ['atropela', 'metralha'], longe: ['metralha', 'canhoes', 'atropela'], especial: 'barragem', poder: 'BARRAGEM DE AÇO', dica: 'PASSE ENTRE OS TIROS', queda: 'A PONTE ESTÁ LIVRE!' },
  samurai: { nome: 'CYBER-SAMURAI TITAN', sub: 'A LÂMINA DA PONTA NEGRA', hp: 800, larg: 20, alt: 98, vel: 1.15, dist: 70, cor: '#46ecff', entra: 'lamina', perto: ['corte', 'corte', 'estocada'], longe: ['estocada', 'onda', 'corte'], especial: 'milcortes', poder: 'MIL CORTES', dica: 'SAIA DAS LINHAS DE LUZ', queda: 'A PRAIA ESTÁ LIVRE!' },
  aracne: { nome: 'ARACHNE-CORE', sub: 'A RAINHA DO IGAPÓ', hp: 880, larg: 34, alt: 82, vel: .9, dist: 78, cor: '#5ad8ff', entra: 'fio', perto: ['garra', 'garra', 'broca'], longe: ['varre', 'bote', 'broca'], especial: 'teia', poder: 'TEIA DE LASER', dica: 'ELA VAI CAIR EM CIMA DE VOCÊ', queda: 'A FLORESTA ESTÁ LIVRE!' },
  overlord: { nome: 'OVERLORD-PHANTOM', sub: 'O SENHOR DO CODE.EXE', hp: 1250, larg: 20, alt: 104, vel: 1, dist: 96, voa: 12, cor: '#d06aff', entra: 'desce', perto: ['raio', 'mergulho', 'laminas'], longe: ['laminas', 'orbe', 'raio', 'mergulho'], especial: 'julgamento', poder: 'JULGAMENTO FINAL', dica: 'FIQUE LONGE DAS COLUNAS DE LUZ', queda: 'MANAUS ESTÁ LIVRE!' },
};
function novoChefe(qual, x) {
  const f = CHEFES[qual], e = { chefe: true, tipo: qual, qual, f: { nome: f.nome, pontos: 5000 }, x, y: 178, z: 0, vx: 0, vz: 0, dir: -1, hp: f.hp * vidaGrupo(true) * difAtual().chefe, hpMax: f.hp * vidaGrupo(true) * difAtual().chefe, larg: f.larg, alt: f.alt, prof: 8, est: 'entra', t: 0, anda: 0, carga: 0, etapa: 1, intocavel: true, espera: 60, ultimo: '', brilha: 0, alfa: 1 };
  if (['cai', 'fio'].includes(f.entra)) e.z = 250; if (f.entra === 'desce') e.z = 200; if (['esteira', 'lamina'].includes(f.entra)) e.x = J.cam + VW + 90; return e;
}
const lento = e => ATAQUES[e.est] && e.ritmo ? e.ritmo : (e.etapa === 1 ? 1 : e.etapa === 2 ? .86 : .72) * (1 + (difAtual().prep - 1) * .7);      // etapas finais preparam mais rapido
const bocaC = (e, a) => (CHEFES[e.qual].boca || {})[a] || SPRITES[e.qual].boca[a];      // ponta da arma no desenho
const noChefe = (e, dx, dz) => [e.x + e.dir * dx, e.z + dz];
// acerta o heroi se ele estiver na frente, entre a e b
function atinge(e, dano, a, b, dy = 15, alto = 66) { return emPe().filter(P => { const d = (P.x - e.x) * e.dir; return d > a && d < b && Math.abs(P.y - e.y) < dy && P.z < e.z + alto && com(P, () => machuca(dano, e.dir, true)); }).length > 0; }
function choque(x, y, v = 2.7, dano = 12) { J.proj.push({ tipo: 'choque', x, y, z: 0, r: 6, v, max: 330, dano, t: 0 }); treme(10); Som.toca('grande'); solta(16, x, y, 0, POEIRA, 3, 3); }
function coluna(x, y, cor, aviso = 40, dano = 14, r = 15) { J.proj.push({ tipo: 'coluna', x: lim(x, J.cam + 8, J.cam + VW - 8), y: lim(y, RUA_MIN, RUA_MAX), z: 0, cor, aviso, dano, r, t: 0 }); }
function missil(x, y, grande, z = 210) { J.proj.push({ tipo: 'missil', x: lim(x, J.cam + 12, J.cam + VW - 12), y: lim(y, RUA_MIN, RUA_MAX), z, z0: z, vz: grande ? .4 : 1, t: 0, grande }); }
function pena(e, x, z, vx, vy, cor = '#ff8aff') { J.proj.push({ tipo: 'pena', x, y: e.y, z, vx, vy, cor, dano: 9, t: 0 }); }
function junta(e, dx, dz, cor, r = 30) { const a = rnd(0, 6.28), [x, z] = noChefe(e, dx, dz); J.part.push({ x: x + Math.cos(a) * r, y: e.y + 1, z: z + Math.sin(a) * r, vx: -Math.cos(a) * r / 14, vy: 0, vz: -Math.sin(a) * r / 14, g: 0, c: Math.random() < .3 ? '#fff' : cor, t: 14, tam: 2 }); }
// raio reto: sai da arma, passa no peito de quem estava na frente na hora do tiro e termina no chao. Devolve onde ele toca o chao
function raioReto(e, a, t, k) {
  const [m, z0] = bocaC(e, a), z = z0 + e.z; if (t === 0 || !e.fim) { const d = Math.max(m + 26, Math.abs(J.ph.x - e.x)); e.fim = Math.min(420, m + (d - m) * z / Math.max(8, z - 30)); }
  e.feixe = { dx: m - 3, dz: z0, fim: e.fim, ...k }; solta(2, e.x + e.dir * e.fim, e.y, 1, [k.cor, '#fff', '#ffd65a'], 3, 3); return e.fim;
}
const mira = (e, dx, dy, v = .7) => { e.dir = dx > 0 ? 1 : -1; e.y += lim(dy, -v, v); };

/* golpes: p = quadros de preparo; dur = quadros depois do preparo; age(e, P, dx, dy, t, L) com t = 0 na hora do golpe (negativo no preparo) */
const ATAQUES = {
  // ---- Gigas-Mech
  soco: { p: 38, dur: 48, anim: t => t < 0 ? 'soco_a' : t < 26 ? 'soco_b' : 'idle', age(e, P, dx, dy, t) {
    if (t < -12) mira(e, dx, dy, .5); if (t === 0) { Som.toca('forte'); Som.toca('vento'); treme(5); }
    if (t >= 0 && t < 9) { e.x += e.dir * 4; if (!e.acertou) e.acertou = atinge(e, 18, -6, 84, 17); if (t % 3 === 0) solta(3, e.x + e.dir * 60, e.y, 0, POEIRA, 2); } } },
  salto: { p: 30, dur: 96, anim: t => t < 0 || t > 46 ? 'misseis' : 'idle', age(e, P, dx, dy, t) {      // jatos: pula e cai em cima
    if (t === 0) { Som.toca('foguete'); e.vz = 6.4; e.ax = lim(P.x, J.cam + 50, J.cam + VW - 50); e.ay = P.y; solta(20, e.x, e.y, 2, FOGO, 3, 3); }
    if (t > 0 && !e.acertou) { e.vz -= .27; e.z = Math.max(0, e.z + e.vz); e.x += (e.ax - e.x) * .07; e.y += (e.ay - e.y) * .07; if (e.vz > 0) solta(2, e.x + rnd(-14, 14), e.y, e.z, FOGO, 1.5, 3); if (e.z <= 0) { e.acertou = true; if (Math.abs(dx) < 36 && Math.abs(dy) < 16) machuca(17, Math.sign(dx) || 1, true); choque(e.x, e.y); if (e.etapa === 3) choque(e.x, e.y, 1.7); } } } },
  canhao: { p: 58, dur: 76, anim: t => t > 52 ? 'idle' : 'canhao', age(e, P, dx, dy, t) {
    if (t < -20) mira(e, dx, dy); if (t < 0) { e.linha = t > -20; junta(e, ...bocaC(e, 'canhao'), '#ff306e'); }
    if (t === 0) { e.linha = false; Som.toca('laser'); treme(6); } if (t >= 0 && t < 46) { const b = raioReto(e, 'canhao', t, { h: 8, cor: '#ff306e', k: (46 - t) / 8 }); J.tremor = Math.max(J.tremor, 3); atinge(e, 16, bocaC(e, 'canhao')[0] - 34, b + 16, 15, 99); solta(2, e.x + e.dir * rnd(80, 280), e.y, 0, FOGO, 2, 3); } } },
  misseis: { p: 26, dur: 110, anim: () => 'misseis', age(e, P, dx, dy, t) {
    const n = 3 + e.etapa * 2; if (t >= 0 && t % 9 === 0 && t / 9 < n) { Som.toca('tiro'); missil(P.x + (Math.random() < .4 ? 0 : rnd(-90, 90)), P.y + rnd(-18, 18)); solta(6, e.x + rnd(-24, 24), e.y, e.alt, FOGO, 2.4, 3); } } },
  bombardeio: { esp: true, p: 70, dur: 260, anim: t => t < 190 ? 'especial' : t < 220 ? 'misseis' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { junta(e, 4, 72, '#ff4a3c', 46); junta(e, 4, 72, '#ffb03c', 60); }
    if (t === 0) { J.clarao = 12; treme(12); Som.toca('grande'); choque(e.x, e.y, 3); }
    if (t >= 0 && t < 180 && t % 30 === 0) { const livre = Math.floor(rnd(0, 5)); Som.toca('tiro'); for (let i = 0; i < 6; i++) if (i !== livre) for (const y of [158, 182, 206]) missil(J.cam + 24 + i * 67 + rnd(-8, 8), y + rnd(-6, 6), false, 210 + rnd(0, 26)); }
    if (t === 200 || (t === 224 && e.etapa === 3)) choque(e.x, e.y, 3); } },
  // ---- Tread-Juggernaut
  metralha: { p: 40, dur: 100, anim: t => t > 80 ? 'idle' : 'metralha', age(e, P, dx, dy, t) {
    if (t < -16) mira(e, dx, dy, .8); if (t < 0) e.linha = t > -26; if (t === 0) e.linha = false;
    if (t >= 0 && t < 76) { e.y += lim(dy, -.34, .34); if (t % 4 === 0) { const [x, z] = noChefe(e, ...bocaC(e, 'metralha')); J.proj.push({ tipo: 'traco', x: e.x + e.dir * Math.min(bocaC(e, 'metralha')[0], Math.max(24, Math.abs(dx) - 14)), y: e.y + rnd(-3, 3), z: Math.min(44, z) + rnd(-3, 3), vx: e.dir * 6, vy: 0, dano: 6, t: 0 }); Som.toca('tiro'); solta(3, x, e.y, z, FAISCA, 2); J.tremor = Math.max(J.tremor, 1.5); } } } },
  canhoes: { p: 34, dur: 96, anim: t => t > 60 ? 'idle' : 'canhoes', age(e, P, dx, dy, t) {
    if (t < 0) mira(e, dx, dy, .3); const n = 2 + e.etapa; if (t >= 0 && t % 14 === 0 && t / 14 < n) { Som.toca('explode'); treme(5); const [x, z] = noChefe(e, ...bocaC(e, 'canhoes')); solta(12, x, e.y, z, FOGO, 3, 3); missil(P.x + (t ? rnd(-60, 60) : 0), P.y + (t ? rnd(-20, 20) : 0), true); } } },
  atropela: { p: 46, dur: 130, anim: t => t < 0 ? 'atropela' : e_corre(t) ? 'atropela' : 'idle', age(e, P, dx, dy, t) {
    if (t < -14) { mira(e, dx, dy, .9); if (t % 6 === 0) Som.toca('motor'); } if (t < 0) { e.x -= e.dir * .5; e.linha = t > -30; solta(1, e.x - e.dir * 40, e.y, 2, POEIRA, 2, 3); }
    if (t === 0) { e.linha = false; Som.toca('foguete'); } if (t >= 0 && t < 90 && !e.parou) { e.x += e.dir * 5.4; J.tremor = Math.max(J.tremor, 3); if (t % 5 === 0) Som.toca('motor'); solta(2, e.x - e.dir * 40, e.y, 2, POEIRA, 2.4, 3); if (!e.acertou) e.acertou = atinge(e, 20, -40, 58, 16, 60); quebraEm(e.x + e.dir * 40, e.y, 20, 16);
      const b = e.dir > 0 ? J.cam + VW - 52 : J.cam + 52; if ((b - e.x) * e.dir < 3) { e.parou = true; e.dir = -e.dir; e.t = Math.max(e.t, 46 * lento(e) + 92); treme(8); Som.toca('tremor'); } } } },
  barragem: { esp: true, p: 70, dur: 230, anim: t => t < 200 ? 'especial' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { mira(e, dx, 178 - e.y, .6); junta(e, 6, 58, '#ff9a3c', 44); junta(e, 6, 58, '#ffe89a', 60); }
    if (t === 0) { J.clarao = 12; treme(12); Som.toca('grande'); e.dir = e.x > J.cam + VW / 2 ? -1 : 1; }
    if (t >= 0 && t < 190) { J.tremor = Math.max(J.tremor, 2); if (t % 6 === 0) { const a = Math.sin(t * .045) * .95; for (const k of [-.42, 0, .42]) J.proj.push({ tipo: 'traco', brasa: true, x: e.x + e.dir * 22, y: e.y, z: 26, vx: e.dir * 3.1, vy: (a + k) * .9, dano: 9, t: 0 }); Som.toca('tiro'); } if (t % 48 === 24) { missil(P.x, P.y, true); Som.toca('explode'); } } } },
  // ---- Cyber-Samurai Titan
  corte: { p: 30, dur: 44, anim: t => t < 0 ? 'corte_a' : t < 22 ? 'corte_b' : 'idle', age(e, P, dx, dy, t) {
    if (t < -6) { mira(e, dx, dy, 1.4); if (Math.abs(dx) > 60) e.x += e.dir * 3.4; if (e.t % 4 === 0) eco(e, 'corte_a'); }
    if (t === 0) { Som.toca('crocs'); Som.toca('forte'); e.arco = 9; } if (t >= 0 && t < 8) { e.x += e.dir * 2.4; if (!e.acertou) e.acertou = atinge(e, 15, -8, 88, 15); }
    if (t === 20 && e.etapa > 1 && !e.dobrou) { e.dobrou = true; e.acertou = false; e.t = Math.ceil(30 * lento(e)) - 13; } } },
  estocada: { p: 40, dur: 52, anim: t => t < 0 ? 'especial_a' : t < 30 ? 'estocada' : 'idle', age(e, P, dx, dy, t) {
    if (t < -14) mira(e, dx, dy, 1.4); if (t < 0) { e.linha = t > -24; junta(e, 0, 40, '#46ecff', 26); }
    if (t === 0) { e.linha = false; Som.toca('laser'); Som.toca('vento'); } if (t >= 0 && t < 26 && !e.parou) { e.x += e.dir * 11; eco(e, 'estocada'); if (!e.acertou) e.acertou = atinge(e, 16, -30, 70, 12, 50); const b = e.dir > 0 ? J.cam + VW - 34 : J.cam + 34; if ((b - e.x) * e.dir < 6) e.parou = true; } } },
  onda: { p: 34, dur: 66, anim: t => t < 0 ? 'onda' : t < 40 ? 'corte_b' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { mira(e, dx, dy, .8); junta(e, 16, 50, '#46ecff'); }
    if (t >= 0 && t % 12 === 0 && t / 12 < e.etapa + 1) { Som.toca('crocs'); Som.toca('laser'); e.arco = 7; J.proj.push({ tipo: 'meia', x: e.x + e.dir * 40, y: lim(e.y + [0, -20, 20, 0][t / 12], RUA_MIN, RUA_MAX), z: 0, vx: e.dir * 4.2, dano: 12, t: 0 }); } } },
  milcortes: { esp: true, p: 66, dur: 250, anim: t => t < 0 || (t > 160 && t < 236) ? 'especial_a' : t < 160 ? 'especial_b' : 'idle', age(e, P, dx, dy, t) {
    const N = 3 + (e.forca || e.etapa), S = 26;
    if (t < 0) { e.dir = dx > 0 ? 1 : -1; junta(e, 0, 44, '#46ecff', 40); if (t >= -40) { if (!e.cortes) { const l = [152, 165, 178, 191, 204].sort(() => Math.random() - .5); e.cortes = l.concat(l).slice(0, N).map((y, i) => ({ y: i % 2 ? y : lim(P.y + rnd(-6, 6), RUA_MIN, RUA_MAX), t: 0 })); } } return; }
    const i = Math.floor(t / S), c = e.cortes && e.cortes[i], q = t % S;
    if (c) { if (q === 0) { c.y = i % 2 ? c.y : lim(P.y, RUA_MIN, RUA_MAX); c.on = true; e.alfa = .25; Som.toca('carrega'); }
      if (q === 18) { e.alfa = 1; e.y = c.y; e.dir = i % 2 ? -1 : 1; e.x = e.dir > 0 ? J.cam + VW - 60 : J.cam + 60; c.f = 10; Som.toca('laser'); Som.toca('forte'); J.clarao = 5; treme(7); if (Math.abs(P.y - c.y) < 9 && P.z < 40) machuca(15, e.dir, true); quebraEm(J.cam + VW / 2, c.y, 190, 10); for (let k = 0; k < 7; k++) J.part.push({ eco: [e.qual, 'especial_b', 0], dir: e.dir, x: J.cam + 50 + k * 46, y: c.y, z: 0, vx: 0, vy: 0, vz: 0, g: 0, t: 6 + k * 2 }); } }
    if (t === N * S + 12) { e.alfa = 1; Som.toca('metal'); for (const l of e.cortes || []) for (let k = 0; k < 4; k++) solta(4, J.cam + rnd(20, VW - 20), l.y, 10, ['#46ecff', '#fff'], 3, 3); J.clarao = 8; e.cortes = null; } } },
  // ---- Arachne-Core
  garra: { p: 32, dur: 44, anim: t => t < -2 ? 'especial' : t < 24 ? 'garra' : 'idle', age(e, P, dx, dy, t) {
    if (t < -8) mira(e, dx, dy, .7); if (t < 0) { e.x -= e.dir * .4; junta(e, 40, 60, '#5ad8ff', 18); }
    if (t === 0) { Som.toca('metal'); Som.toca('forte'); } if (t >= 0 && t < 8) { e.x += e.dir * 3; if (!e.acertou) { e.acertou = atinge(e, 14, -10, 100, 15); if (e.acertou) { J.ph.vx = -e.dir * 1.2; } } } } },
  varre: { p: 44, dur: 100, anim: t => t > 76 ? 'idle' : 'laser', age(e, P, dx, dy, t) {      // o laser varre a rua de um lado ao outro: pule
    if (t < 0) { e.dir = dx > 0 ? 1 : -1; e.vy = P.y > 178 ? 1 : -1; const alvo = e.vy > 0 ? RUA_MIN + 4 : RUA_MAX - 4; e.y += lim(alvo - e.y, -1.6, 1.6); junta(e, ...bocaC(e, 'laser'), '#5ad8ff', 24); e.linha = t > -20; }
    if (t === 0) { e.linha = false; Som.toca('laser'); } if (t >= 0 && t < 72) { e.y = lim(e.y + e.vy * .82, RUA_MIN, RUA_MAX); const b = raioReto(e, 'laser', t, { h: 5, cor: '#2ab8ff', k: (72 - t) / 8 }); if ((P.x - e.x) * e.dir > 30 && (P.x - e.x) * e.dir < b + 18 && Math.abs(dy) < 8 && P.z < 22) machuca(14, e.dir, true); solta(1, e.x + e.dir * rnd(80, 280), e.y, 0, ['#5ad8ff', '#fff'], 2, 2); } } },
  broca: { p: 34, dur: 74, anim: t => t < 0 ? 'especial' : t < 52 ? 'broca' : 'idle', age(e, P, dx, dy, t) {
    if (t < -8) mira(e, dx, dy, 1); if (t === -20) Som.toca('motor'); if (t < 0) e.linha = t > -20;
    if (t === 0) { e.linha = false; Som.toca('foguete'); } if (t >= 0 && t < 26) { e.x += e.dir * 5; eco(e, 'broca'); if (!e.acertou) e.acertou = atinge(e, 16, -20, 84, 14, 50); solta(2, e.x + e.dir * 60, e.y, 4, FAISCA, 3, 2); }
    if (t === 28) { choque(e.x + e.dir * 50, e.y, 2.6); } } },
  bote: { p: 26, dur: 116, anim: t => t < 0 ? 'anda_b' : e_ar(t) ? 'salto' : 'idle', age(e, P, dx, dy, t) {
    if (t === 0) { Som.toca('pulo'); solta(12, e.x, e.y, 0, POEIRA, 2.4, 3); } if (t >= 0 && t < 66) { e.z = Math.min(170, e.z + 9); if (t < 54) { e.x += (P.x - e.x) * .09; e.y += (P.y - e.y) * .09; } e.sombraAlvo = true; }
    if (t >= 66 && !e.acertou) { e.z = Math.max(0, e.z - 13); if (e.z === 0) { e.acertou = true; e.sombraAlvo = false; if (Math.abs(dx) < 42 && Math.abs(dy) < 17) machuca(18, Math.sign(dx) || 1, true); choque(e.x, e.y); } } } },
  teia: { esp: true, p: 70, dur: 330, anim: t => t < 0 ? 'especial' : t < 290 ? 'salto' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { junta(e, 0, 50, '#5ad8ff', 50); junta(e, 0, 50, '#fff', 70); return; }
    if (t === 0) { J.clarao = 10; Som.toca('grande'); treme(10); if (e.etapa > 1) J.inimigos.push(novoInimigo('tarantula', J.cam - 20, 165), novoInimigo('tarantula', J.cam + VW + 20, 195)); }
    if (t < 40) { e.z += 7; e.intocavel = true; } const n = e.etapa === 3 ? 26 : 32;
    if (t >= 30 && t < 230 && (t - 30) % n === 0) { const o = ((t - 30) / n) % 2 * 30; Som.toca('carrega'); for (let x = 14 + o; x < VW; x += 60) coluna(J.cam + x, RUA_MIN + 8 + ((x * 7 + t) % 52), '#2ab8ff', 36, 12, 13); coluna(P.x, P.y, '#5ad8ff', 36, 12, 13); }
    if (t > 230 && t < 274) { e.x += (P.x - e.x) * .12; e.y += (P.y - e.y) * .12; e.sombraAlvo = true; e.z = 200; }
    if (t >= 274 && !e.acertou) { e.z = Math.max(0, e.z - 16); if (e.z === 0) { e.acertou = true; e.intocavel = false; e.sombraAlvo = false; if (Math.abs(dx) < 44 && Math.abs(dy) < 18) machuca(20, Math.sign(dx) || 1, true); choque(e.x, e.y, 3); } } } },
  // ---- Overlord-Phantom
  raio: { p: 46, dur: 70, anim: t => t > 44 ? 'idle' : 'raio', age(e, P, dx, dy, t) {
    if (t < -16) mira(e, dx, dy, 1.1); if (t < 0) { e.linha = t > -18; junta(e, ...bocaC(e, 'raio'), '#d06aff', 28); }
    if (t === 0) { e.linha = false; Som.toca('laser'); treme(5); } if (t >= 0 && t < 38) { const b = raioReto(e, 'raio', t, { h: 7, cor: '#b03cff', k: (38 - t) / 7 }); J.tremor = Math.max(J.tremor, 2); atinge(e, 16, bocaC(e, 'raio')[0] - 34, b + 16, 14, 99); } } },
  laminas: { p: 32, dur: 64, anim: t => t > 40 ? 'idle' : 'laminas', age(e, P, dx, dy, t) {
    if (t < 0) { mira(e, dx, dy, .8); junta(e, -20, 90, '#ff8aff', 34); }
    if (t >= 0 && t % 13 === 0 && t / 13 < e.etapa) { Som.toca('crocs'); Som.toca('energia'); const n = 5, d = Math.max(60, Math.abs(dx)) / 4.4; for (let i = 0; i < n; i++) pena(e, e.x + e.dir * 30, 70 + e.z, e.dir * 4.4, lim(dy / d, -1.3, 1.3) + (i - 2) * (t % 26 ? .5 : .7)); } } },
  mergulho: { p: 40, dur: 76, anim: t => t < 0 ? 'voa' : t < 26 ? 'mergulho' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { e.dir = dx > 0 ? 1 : -1; e.z += (74 - e.z) * .12; e.ax = lim(P.x, J.cam + 30, J.cam + VW - 30); e.ay = P.y; if (t < -10) { e.x += (P.x - e.dir * 110 - e.x) * .05; e.alvo = [e.ax, e.ay]; } }
    if (t === 0) { [e.ax, e.ay] = e.alvo || [e.ax, e.ay]; Som.toca('foguete'); }
    if (t >= 0 && !e.acertou) { const k = 1 / Math.max(1, 16 - t); e.x += (e.ax - e.dir * 14 - e.x) * k; e.y += (e.ay - e.y) * k; e.z = Math.max(0, e.z - 5.4); eco(e, 'mergulho'); if (e.z === 0) { e.acertou = true; e.alvo = null; if (Math.abs(P.x - e.ax) < 34 && Math.abs(P.y - e.ay) < 15 && P.z < 40) machuca(18, e.dir, true); explosaoRoxa(e.ax, e.ay); choque(e.ax, e.ay, 2.6, 10); } }
    if (t > 34) e.z += (12 - e.z) * .1; } },
  orbe: { p: 50, dur: 40, anim: t => t < 10 ? 'orbe' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { mira(e, dx, dy, .4); junta(e, 3, 130, '#d06aff', 34); e.bola = (50 * lento(e) + t) / 4; }
    if (t === 0) { e.bola = 0; Som.toca('energia'); Som.toca('foguete'); J.proj.push({ tipo: 'orbe', x: e.x, y: e.y, z: 118 + e.z, dano: 17, t: 0 }); } } },
  julgamento: { esp: true, p: 84, dur: 340, anim: t => t < 306 ? 'especial' : 'idle', age(e, P, dx, dy, t) {
    if (t < 0) { e.x += (J.cam + VW / 2 - e.x) * .06; e.y += (158 - e.y) * .06; e.z += (44 - e.z) * .06; junta(e, 0, 64, '#d06aff', 60); junta(e, 0, 64, '#ffd65a', 80); return; }
    if (t === 0) { J.clarao = 16; treme(12, 6); Som.toca('grande'); }
    if (t < 300) e.z = 44 + Math.sin(t * .08) * 3;
    if (t < 100 && t % 11 === 0) { const x = t / 11 * 42, s = e.etapa === 2 ? VW - x : x; for (const y of [154, 178, 204]) coluna(J.cam + s, y, '#b03cff', 34, 14, 15); Som.toca('energia'); }                     // cortina que atravessa a tela: pule para o lado ja queimado
    if (t >= 120 && t < 210 && t % 30 === 0) { Som.toca('crocs'); const n = 12; for (let i = 0; i < n; i++) { const a = (i + (t / 30 % 2) / 2) / n * 6.283; J.proj.push({ tipo: 'pena', x: e.x + Math.cos(a) * 14, y: 178 + Math.sin(a) * 6, z: 40, vx: Math.cos(a) * 2.9, vy: Math.sin(a) * 1.3, cor: '#ff8aff', dano: 10, t: 0 }); } }
    if (t >= 215 && t < 300 && t % 17 === 0) { coluna(P.x, P.y, '#ffd65a', 30, 16, 20); Som.toca('carrega'); if (e.etapa === 3) coluna(P.x + rnd(-80, 80), P.y + rnd(-24, 24), '#b03cff', 30, 14, 15); }
    if (t > 300) e.z += (12 - e.z) * .08; } },
};
function e_corre(t) { return t < 91; }
function e_ar(t) { return t < 74; }
function eco(e, a) { if (e.t % 2 === 0) J.part.push({ eco: [e.qual, a, 0], dir: e.dir, x: e.x, y: e.y - .2, z: e.z, vx: 0, vy: 0, vz: 0, g: 0, t: 9 }); }
function explosaoRoxa(x, y, k = 1) { solta(26 * k, x, y, 6, ['#fff', '#ff8aff', '#b03cff', '#5a1aa0'], 3.4, 3); J.aneis.push({ x, y, z: 0, r: 6, v: 4, t: 14, c: '#ff8aff', chao: true }); Som.toca('explode'); treme(6); }

function atualizaChefe(e) {
  const P = J.ph, f = CHEFES[e.qual], dx = P.x - e.x, dy = P.y - e.y, L = lento(e), base = f.voa ? f.voa + Math.sin(e.t0 * .06) * 3 : 0; e.t++; e.t0 = (e.t0 || 0) + 1; e.feixe = null;
  if (e.brilha > 0) e.brilha--; if (e.arco > 0) e.arco--; if (e.carga > 0) e.carga -= .12;
  const A = ATAQUES[e.est];
  if (A) {
    const p = Math.round(A.p * L), t = e.t - p; A.age(e, P, dx, dy, t);
    if (t > A.dur) { e.linha = e.sombraAlvo = false; e.alvo = null; e.bola = 0; e.alfa = 1; e.intocavel = false; e.cortes = null; descansa(e, A.esp ? 90 : 42); }
  } else switch (e.est) {
    case 'entra': entraChefe(e, f); break;
    case 'chega': if (e.t === 20) avisa(f.nome, f.sub, f.cor, 130); if (f.voa) e.z += (base - e.z) * .1; if (e.t > 120) { e.intocavel = false; muda(e, 'anda'); } break;
    case 'some': e.alfa = e.t < 12 ? 1 - e.t / 12 : lim((e.t - 14) / 10, 0, 1); if (e.t === 13) { e.x = lim(P.x - P.dir * 84, J.cam + 40, J.cam + VW - 40); e.y = P.y; e.dir = P.x > e.x ? 1 : -1; explosaoRoxa(e.x, e.y, .5); } if (e.t > 24) { e.alfa = 1; escolhe_golpe(e, f, P, 84); } break;
    case 'anda': {
      e.dir = dx > 0 ? 1 : -1; e.espera--; const d = Math.abs(dx), v = f.vel / L; e.mov = false;
      if (d > f.dist) { e.x += e.dir * v; e.mov = true; } else if (d < f.dist * .55) { e.x -= e.dir * v * .7; e.mov = true; }
      if (Math.abs(dy) > 4) { e.y += Math.sign(dy) * v * .62; e.mov = true; } if (e.mov) e.anda += v * .11;
      if (f.voa) e.z += (base - e.z) * .1;
      const passo = Math.floor(e.anda) % 2; if (e.mov && passo !== e.passo) { if (e.qual === 'gigas') { treme(3); Som.toca('tremor'); } else if (e.qual === 'juggernaut') Som.toca('motor'); else if (e.qual === 'aracne') Som.toca('tecla'); } e.passo = passo;
      if (e.espera <= 0 && P.hp > 0 && P.est !== 'caido') { if (e.qual === 'overlord' && !e.prox && e.ultimo !== 'some' && Math.random() < .2 + e.etapa * .08) { e.ultimo = 'some'; muda(e, 'some'); Som.toca('lag'); } else escolhe_golpe(e, f, P, d); }
      break;
    }
    case 'dor': e.z += lim((f.voa ? 6 : 0) - e.z, -5, 5); if (e.t % 8 === 0) solta(4, e.x + rnd(-24, 24), e.y, rnd(20, e.alt), FAISCA, 2); if (e.t > 100) descansa(e, 20); break;
    case 'ajoelha': ajoelha(e, P); break;
    case 'destruido': if (e.qual === 'cranio') despedaca(e);
      e.alfa = 1; e.z = Math.max(0, e.z - 2.4); if (e.t < 150 && e.t % 11 === 0) explosao(e.x + rnd(-40, 40), e.y + 2, rnd(10, 100), 1);
      if (e.t === 165) { explosao(e.x, e.y, 60, 2.6); treme(20, 12); J.clarao = 20; e.morto = true; venceu(); } break;
  }
  if (!['entra', 'chega'].includes(e.est)) e.x = lim(e.x, J.cam + 34, J.cam + VW - 34); if (e.est !== 'entra') e.y = lim(e.y, 152, 206);
}
function escolhe_golpe(e, f, P, d) {
  let n; e.golpes = (e.golpes || 0) + 1;
  if (e.prox || (e.etapa === 3 && e.golpes >= 6) || (e.etapa === 2 && e.golpes >= 9)) { n = f.especial; e.prox = false; e.golpes = 0; avisa(f.poder, f.dica, f.cor, 70); Som.toca('alarme'); }
  else n = sorteia((d < f.dist + 34 ? f.perto : f.longe).filter(o => o !== e.ultimo || f.perto.length < 2));
  e.ultimo = n; e.ritmo = lento(e); e.forca = e.etapa; muda(e, n);      // ritmo e forca valem o golpe inteiro, mesmo que ele mude de etapa no meio
  Object.assign(e, { acertou: false, parou: false, dobrou: false, cortes: null, sombraAlvo: false }); if (ATAQUES[n].esp) Som.toca('oculos');
}
function entraChefe(e, f) {
  if (f.entra === 'cai') { e.vz -= .22; e.z += e.vz; if (e.z <= 0) { e.z = 0; choque(e.x, e.y, 6, 0); solta(50, e.x, e.y, 0, POEIRA, 5, 4); treme(16); muda(e, 'chega'); } }
  else if (f.entra === 'esteira') { e.x -= 1.5; if (e.t % 8 === 0) { Som.toca('motor'); treme(3); } solta(1, e.x + 40, e.y, 2, POEIRA, 2, 3); if (e.x < J.cam + 292) muda(e, 'chega'); }
  else if (f.entra === 'lamina') { if (e.t > 30) { if (e.t === 31) { Som.toca('laser'); J.clarao = 8; } e.x -= 13; eco(e, 'estocada'); if (e.x < J.cam + 70) { e.dir = 1; treme(6); Som.toca('metal'); muda(e, 'chega'); } } }
  else if (f.entra === 'fio') { e.z = Math.max(0, e.z - 1.9); if (e.z === 0) { treme(8); Som.toca('tremor'); solta(20, e.x, e.y, 0, POEIRA, 3, 3); muda(e, 'chega'); } }
  else if (f.entra === 'forma') { e.alfa = lim(e.t / 100, 0, 1); if (e.t === 1) { J.clarao = 10; Som.toca('hack'); } if (e.t % 9 === 0) Som.toca('tecla'); J.tremor = Math.max(J.tremor, 2); solta(2, e.x + rnd(-70, 70), e.y, rnd(0, 120), ['#8cffa8', '#3cdc6e', '#ffd65a'], 1.4, 3); if (e.t > 110) { e.alfa = 1; J.clarao = 12; treme(10); Som.toca('grande'); muda(e, 'chega'); } }
  else { e.z += (f.voa - e.z) * .022; junta(e, 0, 60, '#d06aff', 60); if (e.t === 1) J.clarao = 16; if (e.t > 150) muda(e, 'chega'); }
}
function descansa(e, n) { muda(e, 'anda'); e.espera = n * lento(e) * difAtual().folga + rnd(0, 26); }
function fereChefe(e, d) {
  const f = CHEFES[e.qual], A = ATAQUES[e.est];
  if (e.hp <= 0) {
    e.hp = 0; muda(e, e.qual === 'overlord' ? 'ajoelha' : 'destruido'); Object.assign(e, { intocavel: true, linha: false, feixe: null, cortes: null, alvo: null, bola: 0, sombraAlvo: false, alfa: 1 }); J.placar += 5000; J.abatidos++; J.proj = J.proj.filter(p => p.tipo === 'ciranda');
    for (const o of J.inimigos) if (o !== e && o.hp > 0) { o.hp = 0; muda(o, 'voando'); o.vz = 3; o.z = Math.max(1, o.z); }
    Som.musica(null); return;
  }
  const k = e.hp / e.hpMax, etapa = k > .66 ? 1 : k > .33 ? 2 : 3;
  if (etapa > e.etapa) {
    e.etapa = etapa; e.carga = 0; e.prox = true; explosao(e.x, e.y + 1, 70, 1.6); J.itens.push(novoItem(etapa === 2 ? 'coxinha' : 'acai', J.cam + VW / 2, 190, 160));
    if (!(A && A.esp)) { soltaGolpe(e); muda(e, 'dor'); avisa(etapa === 2 ? 'BLINDAGEM RACHADA' : 'NÚCLEO INSTÁVEL', etapa === 2 ? 'ELE VAI USAR O ESPECIAL!' : 'MAIS RÁPIDO E MAIS PERIGOSO', f.cor, 90); } return;
  }
  if (A && A.esp) return;                                  // no especial ele nao fica tonto
  if (e.est !== 'dor') e.carga += d.peso || 10;
  if (e.carga > 190) { e.carga = 0; soltaGolpe(e); muda(e, 'dor'); flutua('ATORDOADO!', e.x, e.y, e.alt + 20, '#ffd65a', 70); Som.toca('forte'); }
}
function soltaGolpe(e) { Object.assign(e, { linha: false, feixe: null, alvo: null, bola: 0, sombraAlvo: false, cortes: null, alfa: 1, intocavel: false }); }

// ---------- projeteis dos chefoes
const PROJ_CHEFE = ['traco', 'meia', 'pena', 'orbe', 'coluna'];
function projChefe(p, P) {
  if (p.tipo === 'feixe6' || p.tipo === 'meteoro') return projDigital(p, P);
  if (p.tipo === 'coluna') {
    if (p.t === p.aviso) { Som.toca('energia'); J.tremor = Math.max(J.tremor, 3); solta(6, p.x, p.y, 2, ['#fff', p.cor], 2.6, 3); if (Math.abs(P.x - p.x) < p.r + 4 && Math.abs(P.y - p.y) < 11) machuca(p.dano, P.x < p.x ? -1 : 1, true); quebraEm(p.x, p.y, p.r, 11); }
    if (p.t > p.aviso + 14) p.fim = true; return;
  }
  if (p.tipo === 'orbe') {
    const d = Math.hypot(P.x - p.x, P.y - p.y) || 1, v = 1.35; p.x += (P.x - p.x) / d * v; p.y += (P.y - p.y) / d * v * .7; p.z += (26 - p.z) * .04;
    if (p.t % 2) J.part.push({ x: p.x + rnd(-10, 10), y: p.y, z: p.z + rnd(-10, 10), vx: 0, vy: 0, vz: .3, g: 0, c: sorteia(['#ff8aff', '#b03cff', '#fff']), t: 12, tam: 2 });
    if (toca(p, P, 13, 11, 30) || p.t > 210) { p.fim = true; if (Math.abs(P.x - p.x) < 34 && Math.abs(P.y - p.y) < 16 && P.z < 60) machuca(p.dano, P.x < p.x ? -1 : 1, true); explosaoRoxa(p.x, p.y, 1.4); } return;
  }
  p.x += p.vx; p.y += p.vy || 0;
  if (p.tipo === 'pena') { p.z += (26 - p.z) * .1; if (p.t % 3 === 0) J.part.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, g: 0, c: p.cor, t: 9, tam: 2 }); }
  if (p.tipo === 'meia') { if (p.t % 2) solta(1, p.x, p.y, rnd(2, 40), ['#46ecff', '#fff'], 1); if (Math.abs(P.x - p.x) < 15 && Math.abs(P.y - p.y) < 9 && P.z < 24 && machuca(p.dano, Math.sign(p.vx), true)) p.fim = true; }
  else if (Math.abs(P.x - p.x) < 13 && Math.abs(P.y - p.y) < 8 && P.z < p.z + 8 && machuca(p.dano, Math.sign(p.vx) || 1, p.brasa || p.tipo === 'pena')) { p.fim = true; solta(6, p.x, p.y, p.z, FAISCA, 2); }
  if (p.t > 170 || Math.abs(p.x - J.cam - VW / 2) > VW / 2 + 40 || p.y < RUA_MIN - 14 || p.y > RUA_MAX + 14) p.fim = true;
}
function desenhaProjChefe(p, x, y) {
  if (p.tipo === 'feixe6' || p.tipo === 'meteoro') return desenhaProjDigital(p);
  if (p.tipo === 'coluna') {
    if (p.t < p.aviso) { const k = p.t / p.aviso; g.globalAlpha = .28 + k * .4; elipse(x, p.y, p.r, Math.round(p.r * .34), p.cor); g.globalAlpha = 1; desenhaAnel({ x: p.x, y: p.y, z: 0, r: Math.max(2, p.r * (1.7 - k * .7)), c: p.t % 6 < 3 ? '#fff' : p.cor, chao: true }); if (k > .5) ret(x, 0, 1, p.y, p.cor); return; }
    const f = 1 - (p.t - p.aviso) / 14, w = p.r * f; for (const [k, c, a] of [[2.2, p.cor, .35], [1.5, p.cor, 1], [.8, '#fff', 1]]) { g.globalAlpha = a; ret(x - w * k / 2, 0, Math.max(1, w * k), p.y, c); elipse(x, p.y, Math.max(1, Math.round(w * k * .62)), Math.max(1, Math.round(w * k * .2)), c); } g.globalAlpha = 1; return;
  }
  if (p.tipo === 'orbe') { const r = 13 + (p.t % 6 < 3 ? 1 : 0); g.globalAlpha = .35; elipse(x, y, r + 6, r + 6, '#b03cff'); g.globalAlpha = 1; elipse(x, y, r, r, '#7a1ad0'); elipse(x, y, r - 3, r - 3, '#d06aff'); elipse(x - 2, y - 2, r - 8, r - 8, '#fff'); for (let i = 0; i < 3; i++) { const a = p.t * .3 + i * 2.1; ret(x + Math.cos(a) * r, y + Math.sin(a) * r, 4, 1, '#fff'); } return; }
  if (p.tipo === 'meia') { for (let i = -20; i <= 20; i++) { const u = i / 20, b = 13 * (1 - u * u), s = Math.sign(p.vx); for (const [w, c] of [[8, p.cor ? '#140c16' : '#1a7ab0'], [5, p.cor || '#46ecff'], [2, '#fff']]) { const l = w * Math.sqrt(1 - u * u) + .5; ret(x + s * b - (s > 0 ? l : 0), p.y - 22 + i, l, 1, c); } } return; }
  if (p.tipo === 'traco') { const s = Math.sign(p.vx); if (p.brasa) { elipse(x, y, 5, 4, '#d84a14'); elipse(x, y, 4, 3, '#ffb03c'); elipse(x, y, 2, 1, '#fff'); } else { ret(x - (s > 0 ? 12 : 0), y - 1, 12, 3, '#d86a1c'); ret(x - (s > 0 ? 9 : 0), y, 9, 1, '#fff2b0'); } return; }
  const a = Math.atan2(p.vy * .8, p.vx); for (let i = -8; i <= 8; i++) { const h = (8 - Math.abs(i)) * .42 + 1; ret(x + Math.cos(a) * i - 1, y + Math.sin(a) * i - h / 2, 2, h, Math.abs(i) < 4 ? '#fff' : p.cor); }
}

// ---------- desenho
function fundoChefe() {      // o cenario escurece no especial
  const e = J.inimigos.find(e => e.chefe), A = e && ATAQUES[e.est], on = A && A.esp && e.t < A.p * lento(e) + A.dur - 40, k = J.escuro = lim((J.escuro || 0) + (on ? .06 : -.06), 0, 1);
  if (k) { g.globalAlpha = .55 * k; ret(-8, -8, VW + 16, VH + 16, '#0a0616'); if (e) { g.globalAlpha = .4 * k; for (let i = 0; i < 12; i++) ret((i * 97 + J.t * (3 + i % 3)) % (VW + 60) - 50, 6 + i * 11, 40, 1, CHEFES[e.qual].cor); } g.globalAlpha = 1; }
  if (e && e.est === 'tempestade') ceuDeCodigo(e);
  if (e && e.cortes) for (const c of e.cortes) if (c.on && !c.f && c.f !== 0) { g.globalAlpha = .35; ret(0, c.y - 8, VW, 16, '#46ecff'); g.globalAlpha = 1; ret(0, c.y - 1, VW, 2, J.t % 4 < 2 ? '#fff' : '#46ecff'); }
}
function animChefe(e) {
  const A = ATAQUES[e.est], t = e.t - (A ? Math.round(A.p * lento(e)) : 0);
  if (A) { const a = A.anim(t); return [a, ['garra', 'laminas', 'onda'].includes(a) ? (t < 0 ? 0 : 1) : J.t / 4]; } const f = CHEFES[e.qual];
  if (e.est === 'ajoelha') return [e.t < 70 ? 'dor' : 'joelho', 0]; if (e.est === 'dor' || e.est === 'destruido') return ['dor', 0]; if (e.est === 'entra') return [{ cai: 'misseis', esteira: 'idle', lamina: 'estocada', fio: 'salto', desce: 'especial', forma: 'idle' }[f.entra], J.t / 4];
  if (e.est === 'chega' && e.t > 24 && e.t < 100) return ['especial', J.t / 5];
  return e.est === 'anda' && e.mov ? ['anda', e.anda * 2] : ['idle', e.t0 / 22];
}
function desenhaChefe(e) {
  const f = CHEFES[e.qual], A = ATAQUES[e.est], pre = A && e.t < A.p * lento(e), [a, q] = animChefe(e); let x = e.x - J.cam, y = e.y - e.z;
  if (e.est === 'dor') x += e.t % 6 < 3 ? 1 : -1; if (e.est === 'destruido') x += e.t % 4 < 2 ? 2 : -2; if (e.qual === 'juggernaut' && (e.mov || e.est === 'metralha') && e.est !== 'dor') y -= J.t % 6 < 3 ? 1 : 0;
  if (e.sombraAlvo) { const r = 24 + (J.t % 8 < 4 ? 2 : 0); g.globalAlpha = .5; elipse(x, e.y, r, 7, '#ff304a'); g.globalAlpha = 1; desenhaAnel({ x: e.x, y: e.y, z: 0, r: r + 4, c: '#fff', chao: true }); }
  if (e.alvo) { g.globalAlpha = .5; elipse(e.alvo[0] - J.cam, e.alvo[1], 20, 6, '#b03cff'); g.globalAlpha = 1; }
  if (e.linha) { const n = e.dir > 0 ? VW - x : x; for (let i = 30; i < n; i += 8) ret(x + e.dir * i, e.y - 1, 4, 2, J.t % 4 < 2 ? f.cor : '#fff'); }
  if ((e.qual === 'aracne') && (e.est === 'entra' || (e.est === 'teia' && !pre)) && e.z > 0) ret(x, 0, 1, Math.max(0, y - 50), '#c8f0ff');
  if (e.est === 'julgamento' && !pre && e.t < A.p * lento(e) + 300) { const r = 40 + Math.sin(J.t * .1) * 3; for (let i = 0; i < 24; i++) { const u = i / 24 * 6.283 + J.t * .02, l = i % 2 ? 6 : 12; for (let k = 0; k < l; k += 2) ret(x + Math.cos(u) * (r + k), y - 74 + Math.sin(u) * (r + k), 2, 2, i % 2 ? '#d06aff' : '#ffd65a'); } }
  sprite(e.qual, a, q, x + (pre && e.t % 4 < 2 ? 1 : 0), y, e.dir, { alfa: e.alfa, branco: e.brilha > 3 || (pre && e.t > A.p * lento(e) - 10 && e.t % 6 < 2) });
  if (e.est === 'ajoelha') luzDoPeito(e, x, y); if (e.qual === 'cranio') raiosDoCranio(e, x, y);
  if (e.etapa > 1 && J.t % 5 === 0) J.part.push({ bola: 5, x: e.x - e.dir * rnd(6, 26), y: e.y - 1, z: e.z + e.alt * .9, vx: -e.dir * .3, vy: 0, vz: .8, g: 0, t: 10, t0: 40 });
  if (e.bola > 1) { const r = Math.round(e.bola) + (J.t % 4 < 2 ? 1 : 0); g.globalAlpha = .4; elipse(x, y - 130, r + 5, r + 5, '#b03cff'); g.globalAlpha = 1; elipse(x, y - 130, r, r, '#d06aff'); elipse(x, y - 130, r >> 1, r >> 1, '#fff'); }
  if (e.arco > 0) { const k = e.arco / 9; for (let i = 0; i < 40; i++) { const u = -1.5 + i / 40 * 2.6, r = 62; for (const [d, c] of [[0, '#46ecff'], [4, '#fff'], [8, '#46ecff']]) if (i / 40 < 1.3 - k) ret(x + e.dir * Math.cos(u) * (r + d), y - 44 + Math.sin(u) * (r + d) * .8, 4, 4, c); } }
  if (e.feixe) {
    const b = e.feixe, ox = x + e.dir * b.dx, oy = y - b.dz, n = Math.max(8, b.fim - b.dx), h = (b.h + (J.t % 4 < 2 ? 2 : 0)) * Math.min(1, b.k), incl = b.dz + e.z;
    for (const [k, c, al] of [[3.2, b.cor, .35], [2, b.cor, 1], [1, '#fff', 1]]) { g.globalAlpha = al; for (let i = 0; i < n; i += 2) ret(ox + e.dir * i - (e.dir < 0 ? 2 : 0), oy + i / n * incl - h * k / 2, 2, h * k, c); } g.globalAlpha = 1; elipse(ox, oy, Math.round(h * .8 + 2), Math.round(h * .8 + 2), '#fff'); elipse(ox + e.dir * n, e.y, Math.round(h * 2 + 4), Math.round(h * .7 + 2), b.cor); elipse(ox + e.dir * n, e.y, Math.round(h * 1.3 + 2), Math.round(h * .4 + 1), '#fff');
  }
  if (e.cortes) for (const c of e.cortes) if (c.f > 0) { c.f--; for (const [k, cor] of [[1.6, '#1a7ab0'], [1, '#46ecff'], [.4, '#fff']]) ret(0, c.y - 24 - c.f * k / 2, VW, Math.max(1, c.f * k), cor); }
}
