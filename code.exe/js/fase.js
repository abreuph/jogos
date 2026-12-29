// As cinco fases de Manaus: ondas de androides, caixotes, itens e cenario.
'use strict';
const CHAO = 136;
/* larg: comprimento | ondas: [camera, grupos, premio, aviso]; os grupos entram em sequencia (tipo com ^ cai do ceu); o premio libera o caminho
   quebra: [x, tipo, y, item] | cena: [objeto, x, vira] fica atras da luta | carros: [x, qual, lado, fogo] | luz: cor que tinge o chao */
const FASES = [
  { nome: 'TEATRO AMAZONAS', sub: 'LARGO DE SÃO SEBASTIÃO', cor: '#ff9ab0', larg: 2700, chefe: 'gigas', musica: 'rua', ondas: [
    [60, [['auxiliar', 'auxiliar'], ['olho', 'auxiliar', 'auxiliar'], ['tanquinho', 'auxiliar']]],
    [470, [['tanquinho', 'auxiliar', 'olho'], ['esfera^', 'drone'], ['auxiliar', 'auxiliar', 'esfera']], 'soco'],
    [900, [['patas', 'cargueiro'], ['quadri', 'esfera', 'auxiliar'], ['drone', 'drone', 'auxiliar']]],
    [1360, [['blindado', 'drone'], ['tanquinho', 'patas', 'olho'], ['esfera^', 'esfera^', 'auxiliar']], 'crocs', ['LARGO EM RUÍNAS', 'CUIDADO COM O QUE CAI LÁ DE CIMA']],
    [1840, [['cargueiro', 'quadri', 'auxiliar'], ['blindado', 'patas'], ['drone', 'auxiliar', 'auxiliar', 'olho'], ['estivador', 'auxiliar']]]],
    quebra: [[200, 'caixa', 158, 'pilha'], [385, 'explosivo', 184, ''], [560, 'tambor', 154, 'coxinha'], [740, 'explosivo', 160, ''], [930, 'caixa', 188, 'coxinha'], [962, 'caixa', 192, ''], [1190, 'explosivo', 176, ''], [1300, 'tambor', 156, 'acai'], [1560, 'explosivo', 158, ''], [1590, 'explosivo', 164, ''], [1800, 'tambor', 200, 'coxinha'], [2050, 'caixa', 156, 'pilha'], [2230, 'tambor', 198, 'acai'], [2300, 'caixa', 160, 'pilha']] },
  { nome: 'PONTE RIO NEGRO', sub: 'O ÚNICO CAMINHO PARA O OUTRO LADO', cor: '#ffb07a', larg: 2700, chefe: 'juggernaut', musica: 'ponte', ondas: [
    [60, [['soldado', 'soldado'], ['sombria', 'astronauta'], ['soldado', 'soldado', 'astronauta']]],
    [480, [['boxeador', 'jato'], ['soldado', 'incendiario'], ['sombria', 'sombria', 'soldado']]],
    [920, [['metralhador', 'sombria'], ['atirador', 'boxeador', 'soldado'], ['jato', 'astronauta', 'astronauta']], 'lente', ['TRECHO PARTIDO', 'OS CABOS ESTÃO CEDENDO']],
    [1380, [['mercenario', 'astronauta', 'soldado'], ['jato', 'sombria^', 'incendiario'], ['boxeador', 'boxeador', 'atirador']]],
    [1850, [['comandante', 'soldado', 'soldado'], ['metralhador', 'mercenario'], ['sombria^', 'jato', 'astronauta'], ['comandante', 'boxeador', 'incendiario']]]],
    quebra: [[230, 'explosivo', 160, ''], [420, 'tambor', 200, 'pilha'], [610, 'caixa', 156, 'coxinha'], [790, 'explosivo', 186, ''], [820, 'explosivo', 192, ''], [1080, 'caixa', 200, 'pilha'], [1270, 'tambor', 158, 'acai'], [1500, 'explosivo', 178, ''], [1720, 'caixa', 190, 'coxinha'], [1960, 'explosivo', 160, ''], [2200, 'tambor', 196, 'acai'], [2290, 'caixa', 158, 'pilha']] },
  { nome: 'PONTA NEGRA', sub: 'O CALÇADÃO VIROU CAMPO DE BATALHA', cor: '#8ab4ff', larg: 2700, chefe: 'samurai', musica: 'praia', ondas: [
    [60, [['sintetico', 'batedor'], ['lebre^', 'lebre^'], ['sintetico', 'sintetico', 'batedor']]],
    [480, [['dancarina', 'arqueira'], ['pistoleiro', 'espreitador'], ['lebre^', 'sintetico', 'dancarina']]],
    [920, [['cavaleiro', 'sintetico'], ['feiticeira', 'lebre^', 'batedor'], ['pistoleiro', 'pistoleiro', 'arqueira']], 'reator', ['QUIOSQUES DA ORLA', 'ELES VIERAM PELO RIO']],
    [1380, [['orbital', 'dancarina', 'sintetico'], ['arqueira', 'pistoleiro', 'espreitador'], ['lebre^', 'lebre^', 'feiticeira']]],
    [1850, [['cavaleiro', 'feiticeira'], ['dancarina^', 'orbital', 'espreitador'], ['batedor', 'batedor', 'sintetico', 'lebre^'], ['cavaleiro', 'arqueira', 'dancarina']]]],
    quebra: [[210, 'caixa', 158, 'pilha'], [400, 'explosivo', 190, ''], [640, 'tambor', 156, 'coxinha'], [860, 'caixa', 200, 'pilha'], [1100, 'explosivo', 170, ''], [1130, 'explosivo', 178, ''], [1300, 'tambor', 198, 'acai'], [1620, 'caixa', 158, 'coxinha'], [1780, 'explosivo', 186, ''], [2060, 'caixa', 196, 'pilha'], [2220, 'tambor', 158, 'acai']] },
  { nome: 'IGAPÓ', sub: 'A FLORESTA ALAGADA', cor: '#8cf082', larg: 2700, chefe: 'aracne', musica: 'mata', ondas: [
    [60, [['piranha', 'piranha'], ['sapo^', 'sapo^'], ['piranha', 'piranha', 'tatu']]],
    [480, [['onca', 'tatu'], ['tarantula^', 'tarantula^', 'piranha'], ['sapo^', 'arara', 'piranha']]],
    [920, [['jacare', 'arara'], ['sucuri', 'harpia'], ['onca', 'tatu', 'sapo^']], null, ['CEMITÉRIO DE MÁQUINAS', 'ALGO SE MEXE NAS ÁRVORES']],
    [1380, [['tamandua', 'piranha', 'piranha'], ['onca', 'onca'], ['jacare', 'tarantula^', 'harpia']]],
    [1850, [['sucuri', 'sapo^', 'arara'], ['onca', 'piranha', 'piranha', 'piranha'], ['tamandua', 'harpia', 'tatu'], ['jacare', 'onca', 'tarantula^']]]],
    quebra: [[250, 'caixa', 160, 'pilha'], [430, 'tambor', 196, 'coxinha'], [700, 'explosivo', 170, ''], [860, 'caixa', 156, 'pilha'], [1120, 'tambor', 200, 'acai'], [1330, 'explosivo', 184, ''], [1600, 'caixa', 160, 'coxinha'], [1800, 'explosivo', 194, ''], [2040, 'caixa', 158, 'pilha'], [2240, 'tambor', 194, 'acai']] },
  { nome: 'ENCONTRO DAS ÁGUAS', sub: 'PORTO FLUTUANTE: O OVERLORD ESPERA', cor: '#d06aff', larg: 2700, chefe: 'overlord', musica: 'porto', ondas: [
    [60, [['ronin', 'caranguejo'], ['viuva^', 'ronin'], ['caranguejo', 'viuva^']]],
    [480, [['guerreiro', 'oraculo'], ['serrador', 'viuva'], ['ronin', 'ronin', 'caranguejo']]],
    [920, [['lancador', 'ronin^'], ['asura', 'caranguejo'], ['guerreiro', 'viuva^', 'ronin']], null, ['TERRITÓRIO DO OVERLORD', 'FALTA POUCO PARA SALVAR MANAUS']],
    [1380, [['guardiao', 'oraculo'], ['colosso', 'ronin'], ['asura', 'serrador', 'viuva']]],
    [1850, [['serrador', 'guerreiro'], ['guardiao', 'asura', 'lancador'], ['ronin^', 'ronin^', 'oraculo'], ['colosso', 'caranguejo', 'guerreiro']]]],
    quebra: [[220, 'explosivo', 160, ''], [250, 'explosivo', 168, ''], [420, 'caixa', 198, 'pilha'], [620, 'tambor', 156, 'coxinha'], [860, 'explosivo', 188, ''], [1090, 'caixa', 158, 'pilha'], [1310, 'tambor', 200, 'acai'], [1560, 'explosivo', 172, ''], [1760, 'caixa', 196, 'coxinha'], [2000, 'explosivo', 158, ''], [2200, 'tambor', 160, 'acai'], [2290, 'caixa', 200, 'acai']] },
];
let FASE_W = 2700, CAM_MAX = FASE_W - VW, ONDAS = [], F = FASES[0];
const PREMIOS = [['soco', 'crocs'], ['lente'], ['reator'], [], []];      // o que cada fase ja deu ao heroi quando a proxima comeca
function escolheFase(n) {
  F = FASES[n]; J.fase = n; FASE_W = F.larg; CAM_MAX = FASE_W - VW;
  ONDAS = [...F.ondas.map(([cam, grupos, premio, nome], i) => ({ cam, grupos, premio, nome, preso: i === ONDA_PRESO ? presoDaFase(n) : null })), { cam: CAM_MAX, chefe: F.chefe }];
}
const CACO = { caixa: ['#a0683a', '#683e24', '#d0965a'], tambor: ['#3474a8', '#6eb0d6', '#1e466e'], explosivo: ['#ce2c24', '#ff6e4a', '#821618'] };

function novoItem(tipo, x, y, z = 6) { return { tipo, x: lim(x, J.cam + 16, J.cam + VW - 16), y: lim(y, RUA_MIN + 2, RUA_MAX), z, vz: z > 20 ? 0 : 3, t: 0 }; }
/* n: fase; segue: vem da fase anterior e guarda vidas, melhorias e placar (J.leva guarda isso enquanto o time troca de heroi) */
function iniciaFase(n = J.fase || 0, segue = null) {
  esvaziaFila(); escolheFase(n); J.leva = null; const l = (J.mesa || [{ pers: J.pers }]).map((m, i) => Object.assign(novoHeroi(m.pers, 60 + i * 26), J.mesa ? { ctl: DISP[m.d], y: [180, 196, 166, 204][i] } : {})), P = l[0]; J.grupo = J.mesa ? l : null;
  l.forEach((q, i) => { for (const p of PREMIOS.slice(0, n).flat()) q.pod[p] = true; if (segue) Object.assign(q, { vidas: Math.max(3, segue.vidas[i] || 0), en: 100 }); });
  Object.assign(J, { cena: 'jogo', t: 0, cam: 0, inimigos: [], proj: [], part: [], aneis: [], itens: [], avisos: [], placar: segue ? segue.placar : 0, combo: 0, comboT: 0, comboMax: segue ? segue.comboMax : 0, abatidos: segue ? segue.abatidos : 0, tempo: segue ? segue.tempo : 0, onda: 0, luta: null, vai: 0, alvo: null, clarao: 0, verde: 0, escuro: 0, travaA: 0, tremor: 0, congela: 0, continues: segue ? segue.continues : 0, ph: P, motos: [], aliados: [] });
  J.quebra = F.quebra.map(([x, tipo, y, item]) => ({ x, y, tipo, item, z: 0, hp: tipo === 'tambor' ? 2 : 1, t: 0 }));
  montaJaula(); montaAurora(); avisa(F.extra ? F.nome : 'FASE ' + (n + 1) + ': ' + F.nome, F.sub, F.cor, 150); Som.musica(F.musica); Entrada.limpa(); if (!segue && !J.mesa) J.part.push({ txt: teclaDe('t1', 'pulo') + ': PULAR', x: 80, y: 190, z: 78, vx: 0, vy: 0, vz: 0, g: 0, c: '#ffd65a', t: 330 });
}
const oQueSegue = () => ({ vidas: time().map(P => P.vidas), placar: J.placar, comboMax: J.comboMax, abatidos: J.abatidos, tempo: J.tempo, continues: J.continues });      // o que o time leva para a proxima fase
function proximaFase() { iniciaFase(J.fase + 1, oQueSegue()); }
const musicaDoChefe = () => F.temaChefe || (J.fase >= 4 ? 'final' : 'chefe');
function quebraEm(x, y, dx, dy) {
  let ok = false; bateJaula(x, y, dx, dy);
  for (const q of J.quebra) if (!q.q && !(q.t > 0) && Math.abs(q.x - x) < dx + 11 && Math.abs(q.y - y) < dy) {
    ok = true; q.hp--; q.t = 12; Som.toca('soco'); solta(5, q.x, q.y, 14, CACO[q.tipo], 2, 3);
    if (q.hp <= 0) { q.q = true; Som.toca('forte'); solta(16, q.x, q.y, 14, CACO[q.tipo], 3, 4); if (q.tipo === 'explosivo') detona(q); if (q.item) J.itens.push(novoItem(q.item, q.x, q.y)); J.placar += 50; }
  }
  return ok;
}
function detona(q) {
  explosao(q.x, q.y, 16, 1.7); J.aneis.push({ x: q.x, y: q.y, z: 0, r: 8, v: 5, t: 13, c: '#ff6e4a', chao: true }); 
  for (const e of alvos()) if (Math.abs(e.x - q.x) < 62 + e.larg && Math.abs(e.y - q.y) < 30 + (e.prof || 0)) fere(e, { dano: 32, emp: 4, sobe: 4.4, cai: true, dir: Math.sign(e.x - q.x) || 1, peso: 50, forte: true }, e.x, 24);
  for (const P of emPe()) if (Math.abs(P.x - q.x) < 30 && Math.abs(P.y - q.y) < 15 && P.z < 30) com(P, () => machuca(8, Math.sign(P.x - q.x) || 1, true));
  quebraEm(q.x, q.y, 50, 26);
}
function entra(grupo) { grupo = engrossa(grupo); grupo.forEach((tipo, i) => { const s = i % 2 ? -1 : 1;
  if (tipo.endsWith('^')) { const e = novoInimigo(tipo.slice(0, -1), lim(sorteia(emPe()).x + (i - (grupo.length - 1) / 2) * 74 + rnd(-14, 14), J.cam + 30, J.cam + VW - 30), rnd(RUA_MIN + 8, RUA_MAX - 8)); e.est = 'queda'; e.z = 210 + i * 46; J.inimigos.push(e); return; }
  J.inimigos.push(novoInimigo(tipo, s > 0 ? J.cam + VW + 24 + i * 16 : J.cam - 24 - i * 16, rnd(RUA_MIN + 6, RUA_MAX - 6))); }); }

function reforco() {      // alguem entrou no meio da luta: chega mais um robo na hora
  const L = J.luta, o = ONDAS[J.onda]; if (!L || L.chefe || !o.grupos || !J.inimigos.length) return; const s = Math.random() < .5 ? -1 : 1; J.inimigos.push(novoInimigo(sorteia(o.grupos.flat()).replace('^', ''), s > 0 ? J.cam + VW + 24 : J.cam - 24, rnd(RUA_MIN + 6, RUA_MAX - 6)));
}

const CHEGADA = { gigas: 'ALGO ENORME ESTÁ CAINDO DO CÉU', juggernaut: 'A PONTE ESTÁ TREMENDO', samurai: 'UMA LÂMINA BRILHA NO ESCURO', aracne: 'TEM ALGUMA COISA NAS ÁRVORES', overlord: 'O CÉU SE ABRIU SOBRE O RIO' };
function atualizaFase() {
  const P = J.ph, o = ONDAS[J.onda];
  if (J.luta) {
    const L = J.luta;
    if (L.chefe) { L.t++; if (L.t === 1) { Som.musica(null); Som.toca('alarme'); avisa('ALERTA', CHEGADA[F.chefe], '#ff306e', 90); } if (L.t === 100) { J.inimigos.push(novoChefe(F.chefe, J.cam + 280)); Som.musica(musicaDoChefe()); } }
    else if (!J.inimigos.length) {
      if (L.g < o.grupos.length) { if (++L.t > 24) { entra(o.grupos[L.g++]); L.t = 0; } }
      else if (o.premio && !P.pod[o.premio]) { if (!L.premio) { L.premio = true; J.itens.push({ ...novoItem(o.premio, J.cam + 230, 180, 150), poder: true }); Som.toca('item'); } }
      else if (o.preso && jaulaFechada()) { if (!L.solta) { L.solta = true; J.vai = 0; Som.toca('item'); avisa('GUARDAS DERROTADOS', 'QUEBRE A JAULA E SOLTE ' + PERS[o.preso].nome, PERS[o.preso].cor, 90); } }
      else { J.luta = null; J.onda++; voltamOsCaidos(); J.vai = 200; Som.toca('vai'); }
    } else if (L.g < o.grupos.length && J.inimigos.length <= 1 + difAtual().juntos + (extras() / 2 | 0)) { if (++L.t > 50) { entra(o.grupos[L.g++]); L.t = 0; } }
  } else {
    if (J.vai > 0) J.vai--;
    if (o && J.cam >= o.cam - .5 && !(o.chefe && esperaAurora())) { J.luta = o.chefe ? { chefe: true, t: 0 } : { g: 0, t: 20 }; J.vai = 0; if (o.nome) avisa(...o.nome, '#8cf082', 120); if (o.preso) avisa(PERS[o.preso].nome + ' ESTÁ PRESO!', TITULO_PRESO[o.preso] + ' PRECISA DE VOCÊ', PERS[o.preso].cor, 120); }
    const trava = o ? o.cam : CAM_MAX, alvo = lim(emPe().reduce((s, q) => s + q.x, 0) / emPe().length - 165, J.cam, trava);
    J.cam += lim((alvo - J.cam) * .12, 0, 3.4); if (trava - J.cam < 1 && alvo === trava) J.cam = trava; if (emGrupo()) for (const q of emPe()) q.x = Math.max(q.x, J.cam + 14);      // quem ficou para tras e trazido pela borda da tela
  }
  atualizaMotos(); atualizaAliados();
  for (const q of J.quebra) if (q.t > 0) q.t--;
  for (const i of J.itens) {
    i.t++; if (i.z > 0 || i.vz > 0) { i.vz -= i.poder ? .06 : .2; i.z = Math.max(0, i.z + i.vz); if (i.z === 0) i.vz = 0; }
    if (emGrupo()) J.ph = perto(emPe(), i); const P = J.ph, dx = P.x - i.x, dy = P.y - i.y; if (i.poder && i.z < 2 && Math.hypot(dx, dy) < 60) { i.x += Math.sign(dx) * 1.6; i.y += Math.sign(dy) * .8; }
    if (i.z < 20 && i.t > 14 && Math.abs(dx) < 15 && Math.abs(dy) < 11 && P.z < 24 && P.hp > 0) pega(i);
  }
  J.itens = J.itens.filter(i => !i.fim); if (emGrupo()) J.ph = lider();
}
function pega(i) {
  const P = J.ph; i.fim = true;
  if (i.poder) { for (const q of time()) { q.pod[i.tipo] = true; q.en = 100; if (q.hp > 0) q.hp = Math.min(q.hpMax, q.hp + 25); }      // a melhoria vale para o time todo
     avisa(...ficha().poder[i.tipo]); Som.toca('poder'); treme(3); J.aneis.push({ x: P.x, y: P.y, z: 26, r: 6, v: 4, t: 18, c: '#ffd65a' }); solta(24, P.x, P.y, 26, ['#ffd65a', '#fff'], 3); J.placar += 1000; return; }
  Som.toca('item'); J.placar += 100;
  if (i.tipo === 'pilha') { P.en = Math.min(100, P.en + 45); flutua('+ESPECIAL', P.x, P.y, 62, '#46ecff'); }
  else if (i.tipo === 'marmita') { for (const q of comVida()) { q.hp = Math.min(q.hpMax, q.hp + 22); flutua('CARÁ DO MARCELO! +22', q.x, q.y, 62, '#8cf082'); } }      // o prato do cozinheiro serve o time todo
  else { const c = i.tipo === 'acai' ? 60 : 28; P.hp = Math.min(P.hpMax, P.hp + c); flutua(i.tipo === 'acai' ? 'AÇAÍ! +60' : 'COXINHA! +28', P.x, P.y, 62, '#8cf082'); }
}

const QUEBRA_PISO = [3, 9, 5, 14, 10, 4, 12, 7, 15, 8];
// fundo de Manaus ao longe (anda mais devagar), piso e ruinas do primeiro plano
function desenhaCenario(cam) {
  const n = J.fase || 0, C = CENAS[n], arte = FASES[n].arte || 'f' + (n + 1), wf = TAM_FASES[arte][0]; cam = Math.round(cam);
  const h = Math.round(cam / CAM_MAX * (wf - VW) * 2) / 2;
  cenario(arte + '_fundo', h, 0, VW, 146, 0, 0);
  const pisos = FASES[n].pisos || [[arte, 9999]];      // quase toda fase tem um piso so; a extra comeca na praca e entra no teatro
  for (let i = pisos.length - 1; i >= 0; i--) {
    const [p, ate] = pisos[i], w = TAM_FASES[p][1], a = Math.max(0, (i ? pisos[i - 1][1] : 0) - cam), b = Math.min(VW, ate - cam); if (b <= a - 20) continue;
    g.save(); g.beginPath(); g.rect(a, CHAO, b - a, 80); if (ate < 9999) QUEBRA_PISO.forEach((q, k) => g.rect(b - 1, CHAO + k * 8, q + 1, 8)); g.clip(); for (let x = -(cam % w); x < VW + 20; x += w) cenario(p + '_piso', 0, 0, w, 80, x, CHAO); g.restore();
    if (ate < 9999 && b < VW) QUEBRA_PISO.forEach((q, k) => { ret(b + q, CHAO + k * 8, 2, 8, '#171019'); ret(b + q + 2, CHAO + k * 8 + 7, 3, 1, '#171019'); ret(b + q - 3, CHAO + k * 8, 3, 1, '#8f889c'); if (k % 3 === 1) { ret(b + q + 6, CHAO + k * 8 + 2, 5, 4, '#171019'); ret(b + q + 7, CHAO + k * 8 + 2, 3, 3, '#6a6478'); } });      // a rua termina quebrada em cima do piso de dentro
  }
  for (const [nome, x, vira, dy = 0] of C.cena) {
    const o = OBJETOS[nome], s = x - cam; if (s > VW + o.w || s + o.w < -20) continue;
    g.save(); g.translate(s + (vira ? o.w : 0), CHAO + 6 + dy - o.h); if (vira) g.scale(-1, 1); cenario('o_' + nome, 0, 0, o.w, o.h, 0, 0); g.restore();
  }
  if (C.anima) C.anima(cam);
}
function desenhaCarros(cam) {
  for (const [x, n, d, fogo] of CENAS[J.fase || 0].carros || []) {
    const s = x - cam; if (s < -70 || s > VW + 70) continue;
    elipse(s, 146, 50, 3, 'rgba(16,10,24,.55)'); g.save(); g.translate(s, 147); g.scale(d, 1); cenario('carro' + n, 0, 0, 110, 52, -56, -46); g.restore();
    if (fogo) {      // o motor pega fogo: fumaca atras, chama alta no meio e uma menor do lado
      const fx0 = s - d * 27; for (let i = 0; i < 3; i++) { const u = (J.t * .008 + i / 3) % 1; fx('fx_fumacao', 'some', 1 + u * 3, fx0 + Math.sin(u * 5 + i * 2) * 5 + u * d * 8, 100 - u * 44, { k: .4 + u * .5, dir: i % 2 ? 1 : -1, alfa: .55 * (1 - u) }); }
      const b = .9 + Math.sin(J.t * .23 + x) * .1; g.globalAlpha = .1; elipse(fx0, 116, 30 * b | 0, 24 * b | 0, '#ff8a3c'); g.globalAlpha = 1; fogueira(fx0 - d * 9, 127, .42, x + 3); fogueira(fx0 + d * 8, 126, .5, x + 6); fogueira(fx0, 127, .72, x);
    }
  }
}
