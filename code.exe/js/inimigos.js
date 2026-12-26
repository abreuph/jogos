// Os 50 monstros (10 por fase): ficha, inteligencia, dano e desenho.
'use strict';
const FICHA = {
  // fase 1
  olho: { nome: 'OLHO-VIGIA', hp: 24, vel: 1, larg: 11, alt: 34, alc: 130, prep: 38, bate: 16, dano: 8, folga: [90, 160], pontos: 150, g: 'laser', longe: 118, voa: 26, cor: '#ff3c4a' },
  tanquinho: { nome: 'TANQUINHO', hp: 48, vel: 0.55, larg: 16, alt: 42, alc: 130, prep: 36, bate: 30, dano: 5, folga: [90, 150], pontos: 200, g: 'rajada', longe: 125, n: 4, poise: 16 },
  auxiliar: { nome: 'AUXILIAR', hp: 34, vel: 0.9, larg: 9, alt: 54, alc: 30, prep: 24, bate: 12, dano: 7, folga: [50, 110], pontos: 100, g: 'soco' },
  esfera: { nome: 'ESFERA', hp: 40, vel: 0.8, larg: 14, alt: 42, alc: 120, prep: 32, bate: 56, dano: 9, folga: [80, 140], pontos: 200, g: 'rola' },
  quadri: { nome: 'QUADRI-FOGUETE', hp: 28, vel: 1, larg: 14, alt: 34, alc: 130, prep: 38, bate: 30, dano: 10, folga: [110, 180], pontos: 200, g: 'foguete', longe: 130, voa: 26, n: 2 },
  blindado: { nome: 'BLINDADO', hp: 95, vel: 0.55, larg: 15, alt: 74, alc: 42, prep: 34, bate: 14, dano: 13, folga: [70, 120], pontos: 400, g: 'soco', derruba: true, poise: 26, escudo: 3 },
  patas: { nome: 'QUATRO-PATAS', hp: 40, vel: 0.8, larg: 15, alt: 50, alc: 130, prep: 40, bate: 18, dano: 10, folga: [90, 150], pontos: 200, g: 'laser', longe: 120, cor: '#ff3c4a' },
  cargueiro: { nome: 'CARGUEIRO', hp: 50, vel: 1, larg: 15, alt: 42, alc: 130, prep: 24, bate: 14, dano: 12, folga: [80, 130], pontos: 200, g: 'mina', longe: 70 },
  drone: { nome: 'DRONE RASANTE', hp: 22, vel: 1.3, larg: 12, alt: 30, alc: 130, prep: 30, bate: 30, dano: 8, folga: [80, 140], pontos: 150, g: 'mergulha', longe: 90, voa: 30 },
  estivador: { nome: 'ESTIVADOR', hp: 125, vel: 0.5, larg: 18, alt: 84, alc: 46, prep: 40, bate: 18, dano: 16, folga: [80, 130], pontos: 500, g: 'tremor', derruba: true, poise: 34 },
  // fase 2
  soldado: { nome: 'SOLDADO', hp: 44, vel: 0.9, larg: 10, alt: 63, alc: 130, prep: 34, bate: 24, dano: 5, folga: [80, 140], pontos: 200, g: 'rajada', longe: 128, n: 3 },
  metralhador: { nome: 'METRALHADOR', hp: 100, vel: 0.5, larg: 16, alt: 72, alc: 130, prep: 42, bate: 52, dano: 5, folga: [100, 160], pontos: 400, g: 'rajada', longe: 130, n: 8, poise: 30 },
  sombria: { nome: 'SOMBRIA', hp: 40, vel: 1.45, larg: 10, alt: 60, alc: 92, prep: 26, bate: 17, dano: 10, folga: [70, 130], pontos: 250, g: 'corre', corre: 5.4 },
  jato: { nome: 'JATO', hp: 38, vel: 1.1, larg: 11, alt: 60, alc: 130, prep: 32, bate: 20, dano: 8, folga: [80, 140], pontos: 250, g: 'duplo', longe: 120, voa: 22, cor: '#ffb03c' },
  mercenario: { nome: 'MERCENÁRIO', hp: 60, vel: 0.8, larg: 11, alt: 64, alc: 130, prep: 44, bate: 16, dano: 13, folga: [110, 170], pontos: 300, g: 'foguete', longe: 140 },
  atirador: { nome: 'ATIRADOR', hp: 38, vel: 0.8, larg: 10, alt: 63, alc: 130, prep: 56, bate: 18, dano: 14, folga: [120, 180], pontos: 300, g: 'laser', longe: 160, cor: '#46ecff' },
  astronauta: { nome: 'ASTRONAUTA', hp: 50, vel: 0.85, larg: 11, alt: 62, alc: 130, prep: 32, bate: 20, dano: 9, folga: [80, 140], pontos: 200, g: 'tiro', longe: 120, cor: '#46ecff' },
  incendiario: { nome: 'INCENDIÁRIO', hp: 64, vel: 0.8, larg: 12, alt: 64, alc: 78, prep: 30, bate: 44, dano: 11, folga: [80, 130], pontos: 300, g: 'chama', derruba: true },
  boxeador: { nome: 'BOXEADOR', hp: 74, vel: 1.05, larg: 12, alt: 64, alc: 38, prep: 26, bate: 13, dano: 13, folga: [50, 100], pontos: 300, g: 'soco', derruba: true, poise: 18 },
  comandante: { nome: 'COMANDANTE', hp: 80, vel: 1, larg: 11, alt: 66, alc: 64, prep: 32, bate: 18, dano: 11, folga: [70, 130], pontos: 400, g: 'onda', cor: '#46ecff', poise: 18 },
  // fase 3
  sintetico: { nome: 'SINTÉTICO', hp: 42, vel: 1, larg: 9, alt: 63, alc: 130, prep: 28, bate: 18, dano: 8, folga: [70, 130], pontos: 200, g: 'tiro', longe: 115, cor: '#46ecff' },
  batedor: { nome: 'BATEDOR', hp: 46, vel: 1.05, larg: 10, alt: 62, alc: 130, prep: 32, bate: 30, dano: 5, folga: [80, 140], pontos: 200, g: 'rajada', longe: 135, n: 4, passo: 5 },
  feiticeira: { nome: 'FEITICEIRA', hp: 44, vel: 0.9, larg: 10, alt: 63, alc: 130, prep: 40, bate: 20, dano: 10, folga: [100, 160], pontos: 300, g: 'orbe', longe: 125, voa: 10, cor: '#c060ff' },
  arqueira: { nome: 'ARQUEIRA', hp: 40, vel: 1, larg: 10, alt: 63, alc: 130, prep: 38, bate: 16, dano: 11, folga: [80, 140], pontos: 250, g: 'flecha', longe: 145, cor: '#46ecff' },
  pistoleiro: { nome: 'PISTOLEIRO', hp: 48, vel: 1.1, larg: 10, alt: 63, alc: 130, prep: 28, bate: 24, dano: 7, folga: [70, 120], pontos: 250, g: 'duplo', longe: 110, cor: '#ffb03c' },
  cavaleiro: { nome: 'CAVALEIRO', hp: 115, vel: 0.6, larg: 15, alt: 74, alc: 60, prep: 38, bate: 16, dano: 17, folga: [70, 120], pontos: 500, g: 'soco', derruba: true, poise: 34 },
  espreitador: { nome: 'ESPREITADOR', hp: 44, vel: 1.35, larg: 10, alt: 58, alc: 34, prep: 24, bate: 14, dano: 11, folga: [80, 140], pontos: 300, g: 'soco', some: true },
  dancarina: { nome: 'DANÇARINA', hp: 48, vel: 1.45, larg: 10, alt: 62, alc: 96, prep: 24, bate: 17, dano: 11, folga: [60, 120], pontos: 300, g: 'corre', corre: 5.8 },
  orbital: { nome: 'ORBITAL', hp: 48, vel: 0.9, larg: 12, alt: 64, alc: 130, prep: 40, bate: 18, dano: 9, folga: [110, 170], pontos: 300, g: 'leque', longe: 125, voa: 10, cor: '#b07aff' },
  lebre: { nome: 'LEBRE', hp: 46, vel: 1.3, larg: 10, alt: 68, alc: 120, prep: 24, bate: 40, dano: 12, folga: [70, 130], pontos: 250, g: 'salta', derruba: true },
  // fase 4
  onca: { nome: 'ONÇA', hp: 52, vel: 1.4, larg: 17, alt: 42, alc: 120, prep: 26, bate: 40, dano: 12, folga: [70, 130], pontos: 300, g: 'salta', derruba: true },
  sucuri: { nome: 'SUCURI', hp: 78, vel: 0.7, larg: 18, alt: 58, alc: 56, prep: 30, bate: 16, dano: 12, folga: [60, 110], pontos: 300, g: 'soco', derruba: true, poise: 20 },
  harpia: { nome: 'HARPIA', hp: 36, vel: 1.4, larg: 14, alt: 50, alc: 130, prep: 28, bate: 30, dano: 11, folga: [80, 140], pontos: 250, g: 'mergulha', longe: 95, voa: 34, derruba: true },
  jacare: { nome: 'JACARÉ', hp: 80, vel: 0.75, larg: 24, alt: 38, alc: 84, prep: 36, bate: 44, dano: 12, folga: [80, 130], pontos: 300, g: 'chama', derruba: true, poise: 22 },
  piranha: { nome: 'PIRANHA', hp: 24, vel: 1.5, larg: 12, alt: 36, alc: 80, prep: 22, bate: 17, dano: 8, folga: [50, 110], pontos: 150, g: 'corre', corre: 5, voa: 16 },
  sapo: { nome: 'SAPO-CURARE', hp: 38, vel: 1.1, larg: 13, alt: 40, alc: 130, prep: 28, bate: 16, dano: 8, folga: [80, 130], pontos: 200, g: 'cospe', longe: 105, cor: '#8cf04a' },
  tarantula: { nome: 'TARÂNTULA', hp: 34, vel: 1.2, larg: 16, alt: 38, alc: 130, prep: 30, bate: 16, dano: 7, folga: [70, 130], pontos: 200, g: 'teia', longe: 90 },
  tamandua: { nome: 'TAMANDUÁ', hp: 96, vel: 0.75, larg: 20, alt: 46, alc: 48, prep: 32, bate: 14, dano: 14, folga: [60, 110], pontos: 400, g: 'soco', derruba: true, poise: 26 },
  tatu: { nome: 'TATU-BOLA', hp: 48, vel: 1, larg: 13, alt: 34, alc: 120, prep: 28, bate: 56, dano: 10, folga: [80, 140], pontos: 200, g: 'rola', poise: 14 },
  arara: { nome: 'ARARA', hp: 32, vel: 1.2, larg: 13, alt: 46, alc: 130, prep: 30, bate: 26, dano: 8, folga: [90, 150], pontos: 250, g: 'sonico', longe: 115, voa: 32, cor: '#ffd65a' },
  // fase 5
  guerreiro: { nome: 'GUERREIRO', hp: 100, vel: 1, larg: 13, alt: 74, alc: 60, prep: 32, bate: 38, dano: 14, folga: [80, 130], pontos: 500, g: 'gira', derruba: true, poise: 24, cor: '#ff4a3c' },
  caranguejo: { nome: 'CARANGUEJO', hp: 70, vel: 0.8, larg: 19, alt: 50, alc: 130, prep: 38, bate: 24, dano: 10, folga: [80, 140], pontos: 300, g: 'duplo', longe: 125, cor: '#c060ff', poise: 18 },
  asura: { nome: 'ASURA', hp: 92, vel: 0.9, larg: 13, alt: 76, alc: 84, prep: 34, bate: 15, dano: 15, folga: [70, 120], pontos: 500, g: 'soco', derruba: true, poise: 22 },
  colosso: { nome: 'COLOSSO', hp: 135, vel: 0.45, larg: 20, alt: 84, alc: 130, prep: 44, bate: 64, dano: 5, folga: [100, 160], pontos: 600, g: 'rajada', longe: 130, n: 10, poise: 38 },
  oraculo: { nome: 'ORÁCULO', hp: 64, vel: 0.8, larg: 12, alt: 74, alc: 130, prep: 44, bate: 40, dano: 11, folga: [110, 170], pontos: 400, g: 'orbe', longe: 125, voa: 12, n: 2, cor: '#46ecff' },
  serrador: { nome: 'SERRADOR', hp: 105, vel: 0.95, larg: 16, alt: 78, alc: 96, prep: 32, bate: 17, dano: 15, folga: [60, 110], pontos: 500, g: 'corre', corre: 5.2, derruba: true, poise: 26 },
  lancador: { nome: 'LANÇADOR', hp: 85, vel: 0.45, larg: 22, alt: 42, alc: 130, prep: 36, bate: 40, dano: 13, folga: [120, 180], pontos: 400, g: 'missil', longe: 140, n: 4, poise: 26 },
  viuva: { nome: 'VIÚVA', hp: 60, vel: 1, larg: 18, alt: 54, alc: 130, prep: 40, bate: 18, dano: 13, folga: [90, 150], pontos: 300, g: 'laser', longe: 120, cor: '#c060ff' },
  ronin: { nome: 'RONIN', hp: 78, vel: 1.35, larg: 11, alt: 68, alc: 100, prep: 28, bate: 17, dano: 14, folga: [60, 120], pontos: 400, g: 'corre', corre: 6, derruba: true, poise: 14 },
  guardiao: { nome: 'GUARDIÃO', hp: 125, vel: 0.6, larg: 16, alt: 84, alc: 50, prep: 38, bate: 18, dano: 16, folga: [70, 120], pontos: 600, g: 'tremor', derruba: true, poise: 30, escudo: 4 },
};
for (const f of Object.values(FICHA)) f.atira = !!f.longe;
function novoInimigo(tipo, x, y) {
  const f = FICHA[tipo];
  return { tipo, f, x, y, z: f.voa || 0, vx: 0, vz: 0, dir: -1, hp: f.hp * vidaGrupo(false), hpMax: f.hp * vidaGrupo(false), larg: f.larg, alt: f.alt, est: 'anda', t: 0, anda: rnd(0, 8), espera: rnd(30, 90), lado: Math.random() < .5 ? -1 : 1, dist: rnd(60, 110), alvoY: rnd(-24, 24), carga: 0, pulos: 0 };
}
const ATACANTES = 2;
function atualizaInimigo(e) {
  if (e.chefe) return atualizaChefe(e);
  const P = J.ph, f = e.f; e.t++; if (e.brilha > 0) e.brilha--; if (e.carga > 0) e.carga -= .15; if (e.guardaT > 0 && --e.guardaT === 0) e.guarda = 0;
  const dx = P.x - e.x, dy = P.y - e.y, vivo = P.hp > 0 && P.est !== 'caido';
  switch (e.est) {
    case 'preso': if (P.preso !== e) { e.z = 0; muda(e, 'dor'); e.atordoa = 16; e.vx = 0; } return;
    case 'queda': e.vz -= .2; e.z += e.vz; if (e.z <= 0) { e.z = 0; e.vz = 0; muda(e, 'anda'); e.espera = rnd(25, 60); treme(4); Som.toca('tremor'); solta(10, e.x, e.y, 0, ['#8a7a98', '#c8b8d0'], 2.4); if (Math.abs(P.x - e.x) < 18 && Math.abs(P.y - e.y) < 11 && P.z < 24) machuca(6, Math.sign(P.x - e.x) || 1, true); } return;
    case 'anda': {
      e.dir = dx > 0 ? 1 : -1; e.espera--;
      const ocupados = J.inimigos.filter(o => o !== e && (o.vez || o.est === 'prepara' || o.est === 'ataca')).length;
      if (!e.vez && e.espera <= 0 && vivo && ocupados < ATACANTES + extras()) e.vez = true;
      if (!vivo) e.vez = false;
      let ax, ay;
      if (f.longe) { ax = P.x - Math.sign(dx || 1) * (e.vez ? f.longe : f.longe + e.dist * .4); ay = e.vez ? P.y : P.y + e.alvoY; if (e.t % 150 === 0) e.alvoY = rnd(-30, 30); }
      else if (e.vez) { ax = P.x - Math.sign(dx || 1) * (f.alc * .8); ay = P.y; }
      else { ax = P.x + e.lado * e.dist; ay = P.y + e.alvoY; if (e.t % 150 === 0) { e.lado = Math.random() < .3 ? -e.lado : e.lado; e.alvoY = rnd(-30, 30); e.dist = rnd(60, 110); } }
      ax = lim(ax, J.cam + 16, J.cam + VW - 16);
      const mx = ax - e.x, my = lim(ay, RUA_MIN, RUA_MAX) - e.y, v = f.vel * (e.vez ? 1.15 : .8);
      e.mov = Math.abs(mx) > 3 || Math.abs(my) > 3;
      if (Math.abs(mx) > 3) e.x += Math.sign(mx) * v; if (Math.abs(my) > 2) e.y += Math.sign(my) * v * .65;
      for (const o of J.inimigos) if (o !== e && o.hp > 0 && Math.abs(o.x - e.x) < 18 && Math.abs(o.y - e.y) < 8) { e.x += Math.sign(e.x - o.x || rnd(-1, 1)) * .4; e.y += Math.sign(e.y - o.y || rnd(-1, 1)) * .4; }
      if (e.mov) e.anda += Math.max(.1, v * .13); else e.anda += .06;
      if (e.mov && ['tanquinho', 'lancador'].includes(e.tipo) && e.t % 5 === 0) solta(1, e.x - e.dir * e.larg, e.y, 1, ['#8a7a98', '#5a4c68'], 1.2, 3);
      if (f.voa) { e.z = f.voa + Math.sin(e.t * .07) * 4; e.anda += .5; }
      const naTela = e.x > J.cam + 8 && e.x < J.cam + VW - 8;
      if (e.vez && naTela && Math.abs(dy) < 8 && (f.longe ? Math.abs(mx) < 44 : Math.abs(dx) < f.alc + 6)) { muda(e, 'prepara'); if (f.some) { solta(14, e.x, e.y, 26, ['#46ecff', '#1a3a4a'], 2.4, 3); Som.toca('lag'); e.x = lim(P.x - P.dir * 34, J.cam + 14, J.cam + VW - 14); e.y = P.y; e.dir = P.x > e.x ? 1 : -1; solta(10, e.x, e.y, 26, ['#46ecff', '#fff'], 2, 2); } if (f.dano > 12 || f.corre || f.g === 'laser') flutua('!', e.x, e.y, e.alt + 10, '#ff5a5a', 22); }
      break;
    }
    case 'prepara': if (f.voa) e.z = f.voa; if (f.longe && e.t < f.prep * .6) e.y += lim(dy, -.5, .5); if (e.t > f.prep) { muda(e, 'ataca'); e.acertou = false; if (!f.longe) Som.toca('vento'); } break;
    case 'ataca':
      GOLPE[f.g](e, P, e.t);
      if (e.t > f.bate + 14) { e.raio = 0; if (f.voa) e.z = Math.max(e.z, 4); muda(e, 'anda'); e.vez = false; e.espera = rnd(...f.folga); e.lado = -e.dir; }
      break;
    case 'dor': e.x += e.vx; e.vx *= .82; if (e.t > e.atordoa) { muda(e, 'anda'); e.espera = Math.min(e.espera, 30); } break;
    case 'voando':
      e.vz -= GRAV; e.z += e.vz; e.x += e.vx;
      if (e.bola) for (const o of alvos()) if (!e.bola.has(o) && Math.abs(o.x - e.x) < 20 + o.larg && Math.abs(o.y - e.y) < 15 + (o.prof || 0) && o.z < 50) { e.bola.add(o); fere(o, { dano: 15, emp: 3.4, sobe: 3, cai: true, dir: Math.sign(e.vx) || 1, peso: 34, forte: true }, o.x, 26); }
      if (e.z <= 0 && e.vz < 0) e.bola = null;
      if (e.z <= 0 && e.vz < 0) { e.z = 0; if (e.hp <= 0) return destroi(e); if (e.vz < -2.6 && !e.quicou) { e.quicou = true; e.vz = 1.8; e.vx *= .6; } else { muda(e, 'caido'); e.vx = 0; } Som.toca('metal'); solta(5, e.x, e.y, 0, ['#8a7a98', '#c8b8d0'], 1.6); }
      break;
    case 'caido': if (e.t > 40) { e.quicou = false; e.pulos = 0; if (f.voa) { e.z = 0; } muda(e, 'anda'); e.espera = rnd(20, 60); } break;
  }
  e.y = lim(e.y, RUA_MIN, RUA_MAX);
  if (['dor', 'voando'].includes(e.est)) e.x = lim(e.x, J.cam + 6, J.cam + VW - 6);
}
/* d: dano, emp(urrao), dir, atordoa, sobe, cai, peso (quebra postura), forte */
function fere(e, d, x, z) {
  if (e.hp <= 0) return;
  if (e.est === 'caido') { d = { ...d, dano: d.dano * .5, sobe: 1.6, cai: true }; }
  if (e.f.escudo && !d.forte && !d.cai && !d.segura && d.dir === -e.dir && ['anda', 'prepara'].includes(e.est) && (e.guarda = (e.guarda || 0) + 1) <= e.f.escudo) {      // o escudo segura golpe leve pela frente
    e.brilha = 3; J.alvo = e; J.alvoT = 150; Som.toca('metal'); solta(8, x, e.y, z, ['#fff', '#8ae8ff'], 2.4); e.x -= e.dir * 1.5; if (e.guarda === e.f.escudo) { flutua('GUARDA ABERTA!', e.x, e.y, e.alt + 12, '#ffd65a', 50); e.guardaT = 200; } else flutua('DEFENDEU', e.x, e.y, e.alt + 8, '#8ae8ff', 26); return;
  }
  const dano = Math.round(d.dano * (e.bug > 0 ? e.chefe ? 1.15 : 1.3 : 1) * (e.foto > 0 && !e.chefe ? 1.5 : 1)); e.hp -= dano;      // robo com o bug achado pelo Gabriel apanha mais
  e.brilha = 5; J.alvo = e; J.alvoT = 150;
  J.combo++; J.comboT = 100; J.comboMax = Math.max(J.comboMax, J.combo); J.placar += dano * 5;
  J.ph.en = Math.min(100, J.ph.en + (d.energia ?? 1.8));
  impacto(x, e.y, z, d.forte); Som.toca(d.forte ? 'forte' : 'soco'); if (J.combo % 3 === 0 || d.nome) Som.toca('metal');
  if (!d.semPausa) treme(d.forte ? 4 : 1, d.forte ? 6 : 3); else treme(1, 1);
  if (e.chefe) return fereChefe(e, d);
  if (d.segura && e.hp > 0) return;
  e.carga += d.peso || 10;
  if (e.hp > 0 && e.f.poise && e.carga < e.f.poise && e.est !== 'voando') return;      // Bruto aguenta golpes leves
  e.carga = 0; e.vez = false; e.raio = 0; for (const p of time()) if (p.preso === e) p.preso = null;
  if (d.cai || e.hp <= 0 || e.est === 'voando') {
    if (e.est === 'voando') e.pulos++;
    muda(e, 'voando'); e.vz = Math.max(.8, (d.sobe || 2.4) - e.pulos * .5) * (e.f.poise > 25 ? .75 : 1); e.vx = d.dir * (d.emp || 1) * .7; e.dir = -d.dir; e.z = Math.max(e.z, 1);
  } else { muda(e, 'dor'); e.atordoa = d.atordoa || 20; e.vx = d.dir * (d.emp || 1) * 1.4; e.dir = -d.dir; }
}
function destroi(e) {
  e.morto = true; explosao(e.x, e.y, 12, e.f.poise > 25 ? 1.4 : 1); J.placar += e.f.pontos; flutua('+' + e.f.pontos, e.x, e.y, 30, '#fff', 34);
  J.abatidos = (J.abatidos || 0) + 1;
  const r = Math.random(); if (r < .1) J.itens.push(novoItem('coxinha', e.x, e.y)); else if (r < .24) J.itens.push(novoItem('pilha', e.x, e.y));
}
// rastro do golpe de quem bate de perto (cor da lamina, do punho ou da garra)
const CORTA = { auxiliar: '#e8f4ff', blindado: '#8ae8ff', estivador: '#ffd65a', sombria: '#d06aff', boxeador: '#ff8a7a', comandante: '#46ecff', cavaleiro: '#46ecff', espreitador: '#46ecff', dancarina: '#d06aff', lebre: '#e8f4ff', onca: '#46ecff', sucuri: '#c8f0a0', tamandua: '#e8e0d0', guerreiro: '#ff6a5a', asura: '#46ecff', serrador: '#ff5a4a', ronin: '#fff2e0', guardiao: '#8ae8ff', piranha: '#8ae8ff' };
// linha reta da arma ate o peito do heroi, travada no fim do preparo; termina no chao ou na borda da tela: [x, z, descida por ponto, comprimento]
function miraDoRaio(e) {
  const [x, z] = boca(e); if (e.est === 'prepara' && e.t < e.f.prep * .8 || !e.mira) e.mira = Math.max(36, (J.ph.x - x) * e.dir);
  const desce = (z - 26) / e.mira, borda = e.dir > 0 ? J.cam + VW - x : x - J.cam; return [x, z, desce, desce > 0 ? Math.min(borda, z / desce) : borda];
}
function arcoDoGolpe(e, x, cor) {
  const k = e.t / 11, r = lim(SPRITES[e.tipo].boca.ataca[0] * .92, 24, 62), y = e.y - e.z - e.alt * .52, a0 = -1.25 + k * 1.1, n = 70;
  for (let i = 0; i < n; i++) { const u = i / n, a = a0 + u * 1.5, w = Math.sin(u * 3.14) * 6 * (1 - k); if (w < .8) continue; const c = Math.cos(a), s = Math.sin(a) * .85; for (let j = 0; j < w; j++) ret(x + e.dir * c * (r + j), y + s * (r + j), 2, 2, j > w - 2 ? '#fff' : cor); }
}
function desenhaInimigo(e) {
  const x = e.x - J.cam, y = e.y - e.z; let a = e.est, q = 0;
  if (a === 'anda') { a = e.mov || e.f.voa ? 'walk' : 'idle'; q = e.anda; }
  if (a === 'preso') a = 'dor';
  if (a === 'queda') { a = 'prepara'; elipse(x, e.y, 14, 3, J.t % 6 < 3 ? 'rgba(255,48,60,.6)' : 'rgba(255,48,60,.3)'); }
  if (a === 'prepara' || a === 'ataca') q = e.t / 3;
  if (e.est === 'ataca' && e.t > e.f.bate + 4) a = 'idle';
  if (e.est === 'prepara' && e.f.g === 'laser' && e.t > e.f.prep * .4) { const [bx, bz, desce, n] = miraDoRaio(e); for (let i = 4; i < n; i += 7) ret(bx - J.cam + e.dir * i, e.y - bz + i * desce, 3, 1, J.t % 4 < 2 ? e.f.cor : '#fff'); }
  sprite(e.tipo, a, q, x + (e.est === 'prepara' && e.t % 4 < 2 ? 1 : 0), y, e.dir, { branco: e.brilha > 2 || (e.est === 'prepara' && e.t > e.f.prep - 8 && e.t % 4 < 2) });
  if (e.est === 'ataca' && CORTA[e.tipo] && e.t < 11) arcoDoGolpe(e, x, CORTA[e.tipo]);
  if (e.raio > 0) { const [bx, bz, desce, n] = miraDoRaio(e), h = 5 * e.raio + 1; for (const [k, c] of [[2.2, e.f.cor], [.9, '#fff']]) for (let i = 0; i < n; i += 2) ret(bx - J.cam + e.dir * i - (e.dir < 0 ? 2 : 0), e.y - bz + i * desce - h * k / 2, 2, Math.max(1, h * k), c); elipse(bx - J.cam, e.y - bz, 4, 4, '#fff'); }
}
