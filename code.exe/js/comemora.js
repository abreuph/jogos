// A comemoracao de cada heroi quando o chefe cai. PH: gol com joelhinho. Gabriel: capacete e APROVADO. Carsio: gira o Mac. Breno: os agentes jogam ele para o alto. Dino: dancinha e selfie. Gustavo: rompe a fita de chegada e sobe no podio.
// Os desenhos estao nas folhas festa_<heroi> (ferramentas/comemora.py); aqui ficam o tempo, o caminho, os objetos soltos e os textos.
'use strict';
const FESTA_T = 235, COR_FESTA = { ph: ['#ff2a1a', '#fff', '#3a2a30'], gabriel: ['#ff8c1a', '#fff', '#5ab4ff'], cassio: ['#8cffa8', '#fff', '#46ecff'], breno: ['#5ae0b0', '#ffb03c', '#46b8ff'], dino: ['#a970ff', '#ff5aa8', '#ffd65a'], gustavo: ['#38b0ff', '#e8ff5a', '#fff'], marcelo: ['#a84ac8', '#fff', '#ff8a3c'], matheus: ['#ff304a', '#ff8ab0', '#fff'], carlao: ['#2ae8ff', '#ff4ad8', '#8cff5a'], valcinei: ['#fff', '#1a1420', '#c8c0d8'] };
function comecaFesta(P, onde = null, linha = 186) {
  muda(P, 'vitoria'); Object.assign(P, { z: 0, vx: 0, inv: 0, dir: 1, mov: null, ags: [], bando: [], festa: { n: 0, corre: 0, linha, meio: (onde ?? lim(J.cam + 192, J.cam + 90, J.cam + 294)) - (P.pers === 'ph' ? 62 : 0), q: NOVOS[P.pers] ? [P.pers, 'vitoria', 0] : ['festa_' + P.pers, 'loop', 0], obj: [] } });
}
function atualizaFesta(P) {
  const f = P.festa; if (!f) return; P.t++;
  if (!f.chegou) {      // corre ate o meio da tela
    const d = f.meio - P.x; P.y += lim(f.linha - P.y, -1.4, 1.4); if (Math.abs(d) < 4 || ++f.corre > 90) { f.chegou = true; P.dir = 1; } else { P.dir = Math.sign(d); P.x += lim(d, -3.4, 3.4); P.anda += .24; }
    f.q = [P.pers, 'run' + (P.pers === 'gabriel' && P.crocs < 1 ? '_s' : ''), P.anda]; return;
  }
  f.n++; f.obj = []; FESTAS[P.pers](P, f, f.n);
  if (f.n % 3 === 0 && f.n < 400) J.part.push({ x: J.cam + rnd(0, VW), y: P.y + rnd(-20, 14), z: 190, vx: rnd(-.4, .4), vy: 0, vz: rnd(-1.6, -1), g: 0, c: sorteia(COR_FESTA[P.pers]), t: 120, tam: sorteia([2, 3]) });      // papel picado nas cores dele
}
const parabola = (t, dura, alto) => { const u = lim(t / dura, 0, 1); return 4 * alto * u * (1 - u); };
const po = (P, n, dx = 0) => solta(n, P.x + dx, P.y + .5, 1, ['#8a7a98', '#5a4c68', '#c8b8d0'], 1.6, 2);
const FESTAS = {
  ph(P, f, n) {      // gol: escorrega de joelhos, vibra e sai pulando
    if (n === 1) { Som.toca('derrapa'); flutua('GOOOOL!', P.x + 40, P.y, 84, '#ffd65a', 80); }
    if (n < 40) { P.x += 4.6 * (1 - n / 40) ** 1.2; f.q = ['festa_ph', 'desliza', n / 4]; if (n < 30 && n % 2) { po(P, 2, -8); J.part.push({ x: P.x - 6, y: P.y + .5, z: 1, vx: -1, vy: 0, vz: .6, g: .05, c: '#ffd65a', t: 14, tam: 2 }); } return; }
    if (n < 100) { f.q = ['festa_ph', 'vibra', (n - 40) / 4]; if ((n - 40) % 24 === 10) { Som.toca('grito'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 6, v: 3, t: 14, c: '#ff2a1a', chao: true }); } return; }
    if (n < 108) { f.q = ['festa_ph', 'sobe', 0]; return; }
    const k = (n - 108) / 5; f.q = ['festa_ph', 'loop', k]; if ((n - 108) % 40 === 10 && n < 420) Som.toca('pulo'); if ((n - 108) % 40 === 33) po(P, 4);
  },
  gabriel(P, f, n) {      // QA: capacete para o alto, pega, veste e carimba
    if (n < 10) f.q = ['festa_gabriel', 'joga', 0]; else if (n < 16) f.q = ['festa_gabriel', 'joga', 1];
    else if (n < 76) { if (n === 16) Som.toca('vento'); f.q = n < 26 ? ['festa_gabriel', 'joga', 2] : ['festa_gabriel', 'espera', n / 6]; f.obj = [['festa_gabriel', 'capacete', n / 3, 8 * P.dir, 52 + parabola(n - 16, 60, 74)]]; }
    else if (n < 84) { if (n === 76) Som.toca('agarra'); f.q = ['festa_gabriel', 'pega', 0]; } else if (n < 92) f.q = ['festa_gabriel', 'pega', 1];
    else if (n < 100) f.q = ['festa_gabriel', 'veste', 0]; else if (n < 110) { if (n === 100) Som.toca('metal'); f.q = ['festa_gabriel', 'veste', 1]; }
    else if (n < 122) f.q = ['festa_gabriel', 'pisao', 0];
    else if (n < 134) { if (n === 122) { Som.toca('forte'); treme(7, 4); po(P, 14, 10); J.aneis.push({ x: P.x + 10, y: P.y, z: 0, r: 6, v: 4, t: 14, c: '#ff8c1a', chao: true }); f.carimbo = n; } f.q = ['festa_gabriel', 'pisao', 1]; }
    else f.q = ['festa_gabriel', 'loop', (n - 134) / 5];
  },
  cassio(P, f, n) {      // o Mac roda na ponta do dedo, sobe, ele da uma volta e pega de novo
    const c = n > 84 && n < 148 ? n - 84 : 0; if (n < 74 || n >= 156) { f.q = ['festa_cassio', 'loop', n / 4]; if (n % 16 === 1 && n < 74) Som.toca('vento'); return; }
    if (n < 80) f.q = ['festa_cassio', 'joga', 0]; else if (!c && n <= 84) { if (n === 80) Som.toca('foguete'); f.q = ['festa_cassio', 'joga', 1]; }
    else if (c) { const g4 = c / 5 | 0; f.q = c < 8 ? ['festa_cassio', 'joga', 1] : c < 48 ? ['festa_cassio', 'gira', g4 >> 1 & 1 ? 0 : 1, g4 & 2 ? -1 : 1] : ['festa_cassio', 'joga', 1]; }
    else { f.q = ['festa_cassio', 'pega', 0]; if (n === 148) { Som.toca('agarra'); Som.toca('hack'); treme(3, 2); flutua('BUILD OK!', P.x, P.y, 88, '#8cffa8', 70); solta(16, P.x + 15, P.y + 1, 66, ['#8cffa8', '#46ecff', '#fff'], 2.4, 2); } }
    if (n >= 80 && n < 148) f.obj = [['festa_cassio', 'mac', n / 3, 15 * P.dir, 52 + parabola(n - 80, 68, 64)]];
  },
  breno(P, f, n) {      // tres vezes para o alto, na mao dos agentes
    const lado = [-30, -11, 11, 30], chega = lim(n / 34, 0, 1), T = 42, ini = 46, t = n - ini, vez = Math.floor(t / T), u = t >= 0 && vez < 3 ? t % T : -1; let z = 0, mao = 0;
    if (n < 34) f.q = ['festa_breno', 'loop', n / 5]; else if (n < ini) { if (n === 34) Som.toca('pulo'); z = 24 * lim((n - 34) / 12, 0, 1); f.q = ['festa_breno', 'ar', 0]; }
    else if (u >= 0) { if (u === 0) { Som.toca('agente'); Som.toca('vento'); flutua(['UM!', 'DOIS!', 'TRÊS!'][vez], P.x, P.y, 104, '#ffd65a', 34); } mao = u < 6 || u > T - 5 ? 1 : 0; z = 24 + parabola(u, T, 40 + vez * 12); f.q = ['festa_breno', 'ar', n / 5]; if (u === T - 1) Som.toca('soco'); }
    else { const d = n - ini - 3 * T; z = Math.max(0, 24 * (1 - d / 12)); f.q = z > 3 ? ['festa_breno', 'ar', 0] : ['festa_breno', 'loop', n / 5]; if (d === 13) { po(P, 8); Som.toca('agente'); } f.fora = lim(d / 24, 0, 1); }
    P.z = z; lado.forEach((l, i) => { const s = Math.sign(l), x = l + s * (f.fora || 0) * 18 + s * (1 - chega) * 190, pula = f.fora ? Math.abs(Math.sin(n * .16 + i)) * 7 : 0; f.obj.push(['agente', (chega < 1 ? 'run' : 'festa') + i % 3, n / 4 + i, x, pula - mao * 2, chega < 1 ? -s : i % 2 ? 1 : -1, i % 2 ? 2 : -2]); });
  },
  dino(P, f, n) {      // dancinha com os seguidores e selfie
    const pose = n > 108 && n < 172; f.q = pose ? ['dino', 'live', n / 12] : n > 98 && n <= 108 ? ['festa_dino', 'gira', n / 5] : ['festa_dino', 'loop', n / 4.5];
    if (n % 18 === 1 && n < 100) Som.toca('batida'); if (n < 100 && n % 14 === 0) emote(sorteia(EMOTES), P.x + rnd(-26, 26), P.y - 1, 40, rnd(-.4, .4), rnd(.7, 1.3));
    if (n === 140) { J.clarao = 14; Som.toca('flash'); f.foto = n; } if (n === 156) { Som.toca('notifica'); flutua('+1M CURTIDAS', P.x - 26, P.y, 88, '#ff5aa8', 80); chuvaDeEmotes(8, P.x, P.y, 60); }
    const k = lim((n - 50) / 44, 0, 1); if (n > 50) [-52, -34, 34, 54].forEach((l, i) => { const s = Math.sign(l); f.obj.push(['live', EMOTES[i], n / 5 + i, l + s * (1 - k) * 170, k < 1 ? 0 : pose ? (n > 132 && n < 146 ? 6 : 0) : Math.abs(Math.sin(n * .14 + i)) * 6, -s, i % 2 ? 2 : -2]); });
  },
  gustavo(P, f, n) {      // cruza a linha de chegada, sobe no podio e morde a medalha
    if (n === 1) { f.fita = P.x + 34; Som.toca('apito'); }
    if (n < 40) { P.x += 3 * (1 - n / 40) ** .8; f.q = ['gustavo', 'fita', 0]; if (n % 6 === 1) po(P, 2, -8); if (!f.rompeu && P.x + 10 > f.fita) { f.rompeu = n; Som.toca('sino'); J.clarao = 6; flutua('NOVO RECORDE!', P.x, P.y, 92, '#e8ff5a', 80); solta(18, P.x + 10, P.y + 1, 40, COR_FESTA.gustavo, 3, 3); } return; }
    const k = lim((n - 40) / 16, 0, 1); f.obj = [['triatlo', 'podio', 0, 0, -34 * (1 - k), 1, 0]]; if (n === 40) Som.toca('rola'); if (n === 56) { Som.toca('pulo'); treme(3, 2); po(P, 8); }
    if (n < 58) { f.q = ['festa_gustavo', 'loop', 0]; P.z = 0; return; } const s = lim((n - 58) / 16, 0, 1); P.z = PODIO_Z * s + Math.sin(s * 3.14) * 16; if (s < 1) { f.q = ['gustavo', 'pulo', 0]; return; }
    if (n === 74) Som.toca('soco'); if (n < 88) f.q = ['gustavo', 'ergue', 0]; else if (n < 156) { f.q = ['gustavo', 'medalha', 0]; if (n === 92) { Som.toca('metal'); Som.toca('item'); } if (n % 14 === 0) solta(3, P.x + 8, P.y + 1, P.z + 40, ['#fff', '#ffd65a'], 1.4, 1); } else f.q = ['festa_gustavo', 'loop', (n - 156) / 5];
  },
  marcelo(P, f, n) {      // mexe a panela, prova e serve o prato do dia
    if (n < 96) { f.q = ['marcelo', 'caldo', n / 9]; if (n % 18 === 1) Som.toca('borbulha'); if (n % 5 === 0) J.part.push({ x: P.x - P.dir * 16 + rnd(-8, 8), y: P.y + 1, z: 26, vx: rnd(-.2, .2), vy: 0, vz: rnd(.5, 1), g: 0, c: sorteia(['#fff', '#d8e8f0', '#ffd65a']), t: 26, tam: 2 }); return; }
    if (n < 138) { f.q = ['marcelo', 'prova', 0]; if (n === 100) flutua('HUMMM...', P.x, P.y, 82, '#fff', 34); return; }
    if (n === 138) { Som.toca('sino'); Som.toca('poder'); J.clarao = 6; flutua('PRATO DO DIA: CARÁ ROXO!', P.x, P.y, 104, '#d88af0', 90); solta(20, P.x + 8, P.y + 1, 76, ['#ffd65a', '#fff', '#ff8a3c'], 3, 2); }
    f.q = ['marcelo', 'serve', n / 14]; if (n % 9 === 0) solta(1, P.x + P.dir * 22 + rnd(-8, 8), P.y + 1, 62, ['#fff', '#ffd65a'], 1, 1);
  },
  matheus(P, f, n) {      // um tango, um beijo para o publico e uma chuva de petalas
    if (n < 84) { const k = n / 7 | 0; f.q = ['matheus', 'tango', k, k >> 1 & 1 ? -1 : 1]; if (n % 21 === 1) Som.toca('notifica'); if (n % 4 === 0) petalas(1, P.x + rnd(-16, 16), P.y, rnd(20, 60), 1.4); return; }
    if (n < 130) { f.q = ['matheus', 'beijo', n < 96 ? 0 : 1]; if (n === 98) { Som.toca('beijo'); flutua('PARA VOCÊ, MANAUS!', P.x, P.y, 94, '#ff8ab0', 80); } if (n > 98 && n % 4 === 0) voaCoracao(P.x + P.dir * 14, P.y + 1, 50, P.dir * rnd(.4, 1.6)); return; }
    f.q = ['matheus', 'fala', 0]; if (n === 130) { Som.toca('like'); petalas(30, P.x, P.y, 60, 4.4); } if (n % 7 === 0) petalas(1, P.x + rnd(-60, 60), P.y, 110, .6); if (n % 26 === 0) voaCoracao(P.x + rnd(-20, 20), P.y + 1, 70);
  },
  carlao(P, f, n) {      // a cabine sobe do chao e a rua vira pista
    const k = lim(n / 22, 0, 1); f.q = n < 22 ? ['carlao', 'ergue', 0] : n < 120 ? ['carlao', 'toca', n / 14] : ['carlao', 'maos', n / 14]; P.z = 14 * k; f.obj = [['tralha', 'cabine', 0, 0, -50 * (1 - k), 1, 2], ['tralha', 'som', 0, -76, -70 * (1 - k) + (n % 28 < 5 ? 2 : 0), 1, 1], ['tralha', 'som', 0, 76, -70 * (1 - k) + (n % 28 < 5 ? 2 : 0), -1, 1]]; f.tapa = 1;
    if (n === 1) Som.toca('tremor'); if (n > 22 && n < 420) { if (n % 28 === 0) { Som.toca('surdo'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 20, v: 5, t: 14, c: COR_NEON[n / 28 % 3 | 0], chao: true }); } if (n % 28 === 14) Som.toca('caixa'); } if (n === 120) { Som.toca('grave'); J.clarao = 8; treme(6, 2); flutua('MÃO PRO ALTO, MANAUS!', P.x, P.y, 112, '#2ae8ff', 90); }
  },
  valcinei(P, f, n) {      // levanta a taca no meio da torcida
    const k = lim(n / 44, 0, 1); [-96, -70, -44, 44, 70, 96].forEach((l, i) => { const s = Math.sign(l), x = l + s * (1 - k) * 170, pula = k < 1 ? 0 : Math.abs(Math.sin(n * .14 + i)) * 9; f.obj.push(['torcida', FAS[i % 4] + (k < 1 ? '_corre' : '_festa'), 0, x, pula, -s, i % 2 ? 2 : -3]); if (i === 1 || i === 4) f.obj.push(['tralha', 'bandeira', 0, x - s * 5, pula + 12, -s, -4]); });
    if (n === 1) Som.toca('torcida'); if (n < 50) { f.q = ['valcinei', 'estica', 0]; return; } if (n === 50) { Som.toca('grito'); Som.toca('torcida'); J.clarao = 8; treme(5, 2); flutua('É CAMPEÃO!', P.x, P.y, 104, '#ffd65a', 100); solta(26, P.x, P.y + 1, 70, ['#ffd65a', '#fff'], 4, 2); } f.q = ['valcinei', 'campeao', n / 12]; if (n % 84 === 0 && n < 400) Som.toca('torcida');
  },
};
const PODIO_Z = 24;
function desenhaFita(f, x, P) {      // a faixa da chegada: esticada ate ele passar, depois vai presa no peito
  const y = Math.round(P.y - 36), c = i => i % 6 < 3 ? '#fff' : '#ff304a'; if (!f.rompeu) { const a = Math.round(f.fita - J.cam); for (const d of [-13, 13]) { ret(a - 1, P.y + d - 52, 3, 52, '#2a2238'); ret(a, P.y + d - 52, 1, 52, '#e8ff5a'); } for (let i = 0; i < 26; i++) ret(a, y - 13 + i, 3, 1, c(i)); return; }
  const t = f.n - f.rompeu; if (t > 46) return; g.globalAlpha = lim((46 - t) / 14, 0, 1); for (const s of [-1, 1]) for (let i = 0; i < 22; i++) ret(x + 8 - i * 1.6, y + s * i * .5 + Math.sin(i * .5 - f.n * .5) * 2 + t * .1, 2, 3, c(i)); g.globalAlpha = 1;
}
function desenhaFesta(P, x, y) {
  const f = P.festa, [folha, an, q, vira] = f.q, ob = frente => { for (const [fo, a, k, dx, z, d = 1, dy = 0] of f.obj) if (dy > 0 === frente) { if (dy) elipse(x + dx, P.y + dy, 8, 2, 'rgba(12,8,20,.4)'); sprite(fo, a, k, x + dx, P.y + dy - z, d); } };
  ob(false); if (P.pers === 'gustavo' && f.fita && !f.rompeu) desenhaFita(f, x, P); sprite(folha, an, q, x, y, vira || P.dir); if (f.rompeu) desenhaFita(f, x, P); ob(true);
  if (f.carimbo) carimbo(x, P.y - 104, f.n - f.carimbo);
  if (f.foto) polaroide(Math.min(x, VW - 112), P.y - 92, f.n - f.foto);
}
function carimbo(x, y, t) {      // cai grande e bate no lugar, meio torto
  const k = t < 6 ? 2.4 - t * .23 : 1; g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(-.12); g.scale(k, k); g.globalAlpha = lim(t / 4, .3, 1); const w = larg('APROVADO') * 2, c = '#5aff8c';
  ret(-w / 2 - 8, -13, w + 16, 34, 'rgba(10,30,18,.86)'); for (const [a, b, l, h] of [[-w / 2 - 8, -13, w + 16, 2], [-w / 2 - 8, 19, w + 16, 2], [-w / 2 - 8, -13, 2, 34], [w / 2 + 6, -13, 2, 34]]) ret(a, b, l, h, c);
  texto('APROVADO', -w / 2, -7, c, 2); const s = 'QA: 0 BUGS'; texto(s, -larg(s) / 2 | 0, 10, '#fff'); g.restore();
}
function polaroide(x, y, t) {      // a foto que ele tirou sai do celular
  if (t > 170) return; const s = lim(t / 14, 0, 1), px = Math.round(x + 66 * s + 10), py = Math.round(y + 30 - 24 * s); g.save(); g.translate(px, py); g.rotate(.08 * s); g.globalAlpha = s * lim((170 - t) / 16, 0, 1);
  ret(-31, -23, 62, 56, '#140c16'); ret(-30, -22, 60, 54, '#fff'); g.beginPath(); g.rect(-26, -18, 52, 36); g.clip(); ret(-26, -18, 52, 36, '#6a3ab0'); ret(-26, 6, 52, 12, '#43246e'); sprite('live', 'coracao', 0, -18, 20, 1); sprite('live', 'risada', 0, 18, 20, -1); sprite('dino', 'ergue', 0, 0, 46, 1); g.restore();
  g.save(); g.translate(px, py); g.rotate(.08 * s); g.globalAlpha = s * lim((170 - t) / 16, 0, 1); texto('VENCEMOS!', -(larg('VENCEMOS!') / 2 | 0), 21, '#5a2a8a', 1, 'rgba(0,0,0,0)'); g.restore();
}
