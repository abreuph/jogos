// A introducao: cinco desenvolvedores e um QA trabalhando, o CODE.EXE ataca Manaus e uma luz que eles nao conhecem da um poder para cada um. Depois vem o menu.
'use strict';
Som.TEMAS.noite = { bpm: 84, baixo: [45, 0, 0, 0, 52, 0, 0, 0, 48, 0, 0, 0, 52, 0, 0, 0], muda: [0, -4, 3, -2], solo: [69, 0, 0, 72, 0, 0, 76, 0, 0, 0, 74, 0, 72, 0, 0, 0, 67, 0, 0, 72, 0, 0, 74, 0, 0, 0, 72, 0, 69, 0, 0, 0] };
Som.TEMAS.ameaca = { bpm: 116, baixo: [33, 0, 33, 0, 0, 34, 0, 0, 33, 0, 33, 0, 0, 39, 0, 38], muda: [0, 1, 0, -2], solo: [57, 0, 0, 0, 58, 0, 0, 0, 57, 0, 0, 0, 63, 0, 62, 0, 57, 0, 0, 0, 58, 0, 0, 0, 64, 0, 0, 0, 63, 0, 0, 0] };
Som.TEMAS.poder = { bpm: 140, baixo: [40, 0, 40, 47, 0, 40, 0, 47, 43, 0, 43, 50, 0, 45, 0, 47], muda: [0, 0, 5, 7], solo: [64, 0, 67, 0, 71, 0, 76, 0, 0, 74, 0, 71, 67, 0, 0, 0, 69, 0, 71, 0, 74, 0, 79, 0, 0, 78, 0, 74, 76, 0, 0, 0] };
const LUZ = 'luz';      // so no final do jogo eles descobrem quem ela e
// os tres poderes de cada heroi: o quadro roda o golpe de verdade. botao que a demonstracao aperta, em quais tempos, e os monstros que apanham [tipo, distancia, linha]
const PODERES = {
  ph: { fase: 0, l: [
    { titulo: 'CROCS EXPLOSIVAS', sub: 'CADA CHUTE SOLTA UMA QUE EXPLODE', aperta: ['chute', 25, 95], dura: 175, alvos: [['auxiliar', 95, 180], ['soldado', 140, 176], ['auxiliar', 180, 184]] },
    { titulo: 'LASER PELO OLHO', sub: 'TIROU OS ÓCULOS, SAI DA FRENTE', aperta: ['crocs', 25, 75], dura: 150, alvos: [['auxiliar', 90, 180], ['soldado', 135, 180]] },
    { titulo: 'FARMAR AURA', sub: 'QUANDO A AURA ENCHE, A TELA TODA EXPLODE', aperta: ['laser', 12], dura: 385, alvos: [['auxiliar', 90, 176], ['soldado', 130, 184], ['serrador', 175, 180], ['auxiliar', 215, 178]] }] },
  gabriel: { fase: 1, l: [
    { titulo: 'CAÇADOR DE BUGS', sub: 'CADA SOCO ENCONTRA O BUG DO ANDROIDE', aperta: ['soco', 30, 85, 140], dura: 185, alvos: [['soldado', 40, 180], ['serrador', 84, 182]] },
    { titulo: 'CAPACETE EM CHAMAS', sub: 'ACHOU O BUG? AGORA ELE EXPLODE', aperta: ['soco', 25, 40, 55, 70, 85, 100], dura: 170, alvos: [['auxiliar', 36, 180], ['soldado', 50, 183], ['auxiliar', 66, 178]] },
    { titulo: 'CABEÇADA-FOGUETE', sub: 'NINGUÉM FICA DE PÉ NA FRENTE', aperta: ['crocs', 25, 110], dura: 175, alvos: [['auxiliar', 70, 180], ['soldado', 110, 180], ['auxiliar', 150, 182]] },
    { titulo: 'MOTO SEM FREIO', sub: 'ELE ASSOBIA E ELA VEM ATROPELANDO', aperta: ['laser', 20], dura: 345, alvos: [['auxiliar', 100, 180], ['soldado', 140, 176], ['serrador', 185, 182], ['auxiliar', 225, 180]] }] },
  cassio: { fase: 2, l: [
    { titulo: 'BOLA DE ENERGIA', sub: 'SAI DIRETO DA TELA DO MAC', aperta: ['chute', 25, 60, 95], dura: 175, alvos: [['auxiliar', 110, 180], ['soldado', 150, 180]] },
    { titulo: 'PENDRIVE HACKER', sub: 'O INIMIGO MUDA DE LADO NA HORA', aperta: ['crocs', 25], dura: 230, alvos: [['auxiliar', 80, 180], ['soldado', 150, 180]] },
    { titulo: 'PROGRAMA FINAL', sub: 'ELE APERTA ENTER E TUDO EXPLODE', aperta: ['laser', 20], dura: 215, alvos: [['auxiliar', 90, 176], ['soldado', 130, 184], ['serrador', 175, 180], ['auxiliar', 215, 178]] }] },
  breno: { fase: 3, l: [
    { titulo: 'AGENTE DE CHOQUE', sub: 'ELE APONTA, O AGENTE GRUDA E DÁ CHOQUE', aperta: ['chute', 25, 75, 125], dura: 200, alvos: [['auxiliar', 85, 180], ['soldado', 130, 180]] },
    { titulo: 'AGENTE SENTINELA', sub: 'FICA DE GUARDA E ATIRA SOZINHO', aperta: ['crocs', 25], dura: 220, alvos: [['auxiliar', 110, 180], ['soldado', 160, 182]] },
    { titulo: 'ENXAME', sub: 'TODOS OS AGENTES DE UMA VEZ', aperta: ['laser', 20], dura: 320, alvos: [['auxiliar', 90, 176], ['soldado', 130, 184], ['serrador', 175, 180], ['auxiliar', 215, 178]] }] },
  dino: { fase: 4, l: [
    { titulo: 'GRITO NO MICROFONE', sub: 'A VOZ DELE EMPURRA QUALQUER ROBÔ', aperta: ['chute', 25, 85, 100], dura: 175, alvos: [['auxiliar', 70, 180], ['soldado', 110, 180]] },
    { titulo: 'FLASH', sub: 'SAIU NA FOTO, FICOU PRESO NELA', aperta: ['crocs', 25], dura: 170, alvos: [['auxiliar', 70, 178], ['soldado', 110, 184], ['auxiliar', 140, 178]] },
    { titulo: 'MIC DROP', sub: 'QUANDO O MICROFONE CAI, TODO MUNDO CAI', aperta: ['soco', 25, 38, 52, 68, 84], dura: 175, alvos: [['soldado', 36, 180], ['auxiliar', 60, 184], ['serrador', 78, 178]] },
    { titulo: 'AO VIVO', sub: 'O CHAT MANDA PRESENTES ATÉ VIRALIZAR', aperta: ['laser', 20], dura: 300, alvos: [['auxiliar', 90, 176], ['soldado', 130, 184], ['serrador', 175, 180], ['auxiliar', 215, 178]] }] },
  gustavo: { fase: 2, l: [
    { titulo: 'NADO DE COMBATE', sub: 'BRAÇADA ATRÁS DE BRAÇADA, ATÉ A ONDA VIR', aperta: ['soco', 20, 32, 46, 60, 72, 84], dura: 175, alvos: [['soldado', 38, 180], ['auxiliar', 96, 184], ['serrador', 140, 178]] },
    { titulo: 'BIKE DE PROVA', sub: 'ELE NÃO FREIA PARA ROBÔ', aperta: ['soco', 25, 46], corre: [8, 48], dura: 140, alvos: [['auxiliar', 95, 180], ['soldado', 135, 178], ['auxiliar', 170, 182]] },
    { titulo: 'GARRAFINHA', sub: 'MOLHOU O CHÃO, ELES ESCORREGAM', aperta: ['crocs', 25], dura: 230, alvos: [['auxiliar', 85, 180], ['soldado', 125, 178], ['auxiliar', 160, 182]] },
    { titulo: 'CICLONE', sub: 'ELE CORRE TÃO RÁPIDO QUE VIRA VENTO', aperta: ['laser', 12], dura: 330, alvos: [['auxiliar', 90, 176], ['soldado', 130, 184], ['serrador', 175, 180], ['auxiliar', 215, 178]] }] },
};
const abrePoder = (quem, titulo, tema) => [{ cena: 'poder', quem, titulo, sub: ['TRÊS', 'QUATRO'][PODERES[quem].l.length - 3] + ' PODERES', dura: 95, ...(tema ? { tema } : {}) }, ...PODERES[quem].l.map((d, n) => ({ cena: 'quadro', quem, n, ...d }))];
// cada parte: cena desenhada, tempo minimo e o que acontece. fala = [quem, texto]; texto = faixa do narrador
const PARTES = [
  { cena: 'cidade', texto: ['MANAUS, 2064.', 'UMA CIDADE QUE NUNCA DESLIGA.'], dura: 230, tema: 'noite' },
  { cena: 'sala', texto: ['EM UM ESCRITÓRIO DO CENTRO, 23:47...', 'CINCO DEVS E O QA DO TIME AINDA ESTÃO TRABALHANDO.'], dura: 210 },
  { cena: 'sala', falas: [['ph', 'SÓ MAIS UM DEPLOY E EU VOU DORMIR.'], ['cassio', 'COMPILOU DE PRIMEIRA... ISSO NUNCA É BOM SINAL.'], ['gabriel', 'AQUI É O QA: TODOS OS MEUS TESTES FALHARAM. ISSO NÃO É UM BUG NORMAL.'], ['breno', 'GENTE... MEUS AGENTES PARARAM DE RESPONDER.'], ['dino', 'CAIU A MINHA LIVE! O CHAT ESTÁ TODO EM VERMELHO...'], ['gustavo', 'CORRI 21 KM HOJE E QUEM CAIU FOI O SERVIDOR?']] },
  { cena: 'invasao', dura: 200, tema: null },
  { cena: 'ataque', texto: ['NAQUELA NOITE, UM CÓDIGO CORROMPIDO ACORDOU.', 'ELE SE CHAMA OVERLORD.'], dura: 270, tema: 'ameaca' },
  { cena: 'ataque', texto: ['AS MÁQUINAS QUE CUIDAVAM DA CIDADE', 'VIRARAM O EXÉRCITO DELE.'], dura: 290, exercito: true },
  { cena: 'queda', texto: ['O ATAQUE TAMBÉM ATINGIU O ESCRITÓRIO.', 'O QUE SOBROU FOI ISTO.'], dura: 260, tema: null },
  { cena: 'chao', falas: [['ph', 'AI... ESTÁ TODO MUNDO INTEIRO?'], ['breno', 'ACHO QUE SIM... A CIDADE É QUE NÃO ESTÁ.'], ['gabriel', 'ACHEI UM BUG. ELE TEM O TAMANHO DE UM PRÉDIO.'], ['dino', 'E EU NÃO ESTAVA GRAVANDO!'], ['gustavo', 'ELE É GRANDE, MAS É LENTO. EU ALCANÇO.']] },
  { cena: 'chegada', dura: 300 },
  { cena: 'luz', falas: [['ph', 'QUE LUZ É ESSA? ELA DESCEU DO CÉU...'], [LUZ, 'NÃO TENHAM MEDO. EU PROCUREI EM CADA COMPUTADOR DESTA CIDADE ATÉ ACHAR VOCÊS.'], [LUZ, 'O OVERLORD ESTÁ DESTRUINDO MANAUS. QUANDO ELE TERMINAR, NÃO VAI SOBRAR NENHUM HUMANO.'], ['gabriel', 'E O QUE CINCO DEVS E UM QA PODEM FAZER CONTRA ISSO?'], [LUZ, 'ELE É FEITO DE CÓDIGO. QUEM CRIA CÓDIGO E QUEM ACHA OS ERROS PODE QUEBRAR ELE.'], [LUZ, 'EU PRECISO DA AJUDA DE VOCÊS. E VOCÊS VÃO PRECISAR DISTO...']], tema: 'noite' },
  ...abrePoder('ph', 'CROCS, LASER E AURA', 'poder'),
  ...abrePoder('gabriel', 'O QA DO TIME'),
  ...abrePoder('cassio', 'CÓDIGO VIVO'),
  ...abrePoder('breno', 'EXÉRCITO DE AGENTES'),
  ...abrePoder('dino', 'O DEV QUE FAZ LIVE'),
  ...abrePoder('gustavo', 'O DEV TRIATLETA'),
  { cena: 'juntos', falas: [['breno', 'ESPERA! QUEM É VOCÊ?'], [LUZ, 'NÃO DÁ TEMPO... ELE ME ESCUTOU. ACHEM O OVERLORD. QUEBREM O CÓDIGO!']], tema: 'noite' },
  { cena: 'some', dura: 120, tema: null },
  { cena: 'escuro', falas: [['cassio', 'ELA SUMIU. E AGORA?'], ['ph', 'AGORA A GENTE FAZ O QUE SABE FAZER: CORRIGIR ESSE BUG.']] },
  { cena: 'corre', texto: ['CINCO DEVS, UM QA E UMA CIDADE.', 'UM CÓDIGO PARA QUEBRAR.'], dura: 250, tema: 'poder' },
];
const POSTO = { ph: [33, 1], gabriel: [97, -1], cassio: [160, 1], breno: [224, -1], dino: [287, 1], gustavo: [351, -1] }, PISO = 186;
const ACAO = { ph: ['aura', 4], gabriel: ['moinho', 4], cassio: ['digita', 4], breno: ['ergue', 8], dino: ['live', 20], gustavo: ['bracada', 6] };

function comecaIntro() { limpaPartida(); Menu.pilha = []; J.cena = 'intro'; J.t = 0; J.intro = { i: -1, t: 0, fala: null, pers: J.pers }; Entrada.limpa(); proximaParte(); }
function proximaParte() {
  const I = J.intro, p = PARTES[++I.i]; J.part = []; J.aneis = []; J.tremor = 0; I.t = 0; I.fala = null; Entrada.limpa(); if (I.demo) fechaDemo(); if (!p) return vaiMenu(); if (p.cena === 'quadro') abreDemo(p); if (Som.tema === 'aura') Som.musica('poder');
  if (p.tema !== undefined) Som.musica(p.tema); if (p.falas) I.fala = { l: p.falas.map(f => f[1]), quem: p.falas.map(f => f[0]), i: 0, c: 0 };
}
function vaiMenu() { if (J.intro.demo) fechaDemo(); J.intro = null; vaiTitulo(); J.clarao = 20; Som.toca('grande'); }
// ---------- demonstracao: o combate do jogo rodando dentro do quadro, com botoes apertados sozinhos
const mundoVazio = () => Object.assign(J, { inimigos: [], aliados: [], motos: [], proj: [], part: [], aneis: [], itens: [], quebra: [], avisos: [], congela: 0, verde: 0, escuro: 0, travaA: 0, tremor: 0, luta: null, alvo: null, combo: 0, comboT: 0, vai: 0, onda: 0 });
function abreDemo(p) {
  J.pers = p.quem; escolheFase(PODERES[p.quem].fase); mundoVazio(); J.cam = 60; J.clarao = 8; J.ph = novoHeroi(p.quem, 150); J.ph.en = 100;
  J.luta = {}; J.inimigos = p.alvos.map(([tipo, d, y]) => { const e = novoInimigo(tipo, 150 + d, y); e.hp = Math.round(e.hp * .55); return e; }); J.intro.demo = { buf: {}, cam: 60 }; Som.toca('vai');
}
function fechaDemo() { mundoVazio(); J.ph = null; J.cam = 0; J.pers = J.intro.pers; J.intro.demo = null; }
function passoDemo(t, p) {
  const { teclado, pad, buf } = Entrada, D = J.intro.demo, P = J.ph; Entrada.teclado = p.corre && t >= p.corre[0] && t < p.corre[1] ? { dir: true, corre: true } : {}; Entrada.pad = {}; Entrada.buf = D.buf;      // os botoes do jogador nao mexem na demonstracao
  if (p.aperta.slice(1).includes(t)) Entrada.aperta(p.aperta[0]);
  if (J.congela > 0) { J.congela--; for (const e of J.inimigos) if (e.brilha > 0) e.brilha--; }
  else { P.hp = P.hpMax; P.en = 100; for (const e of J.inimigos) if (!e.aliado) e.espera = 200; if (J.verde > 0) J.verde = Math.max(0, J.verde - .025);
    if (P.est === 'moto') P.resta = Math.min(P.resta, 105);
    const antes = J.inimigos.map(e => [e, e.x, e.y]); atualizaPH(); atualizaInimigos();
    for (const [e, x, y] of antes) if (e.est === 'anda' && !e.aliado) { const d = P.x - x; e.x = Math.abs(d) > 44 ? x + Math.sign(d) * .35 : x; e.y = y; e.dir = Math.sign(d) || 1; }      // os robos so avancam devagar: ninguem foge do golpe
    atualizaTiros(); atualizaMotos(); atualizaAliados(); }
  Entrada.gasta(); D.buf = Entrada.buf; Object.assign(Entrada, { teclado, pad, buf }); J.cam = D.cam; J.itens = []; J.part = J.part.filter(q => !q.txt || q.txt[0] !== '+');      // sem placar na historia
}
function desenhaDemo(t, p) {
  const c = PERS[p.quem].cor, e = lim(t / 9, 0, 1), k = 1 + (1 - e) * .25; ret(0, 0, VW, VH, '#0e0a1e');
  for (let i = 0; i < 14; i++) { const y = i * 53 % VH, x = VW - (J.t * (5 + i % 4 * 2) + i * 91) % (VW + 90); g.globalAlpha = .35; ret(x, y, 70, 2, c); } g.globalAlpha = 1;
  g.save(); g.translate(192, 84); g.scale(k, k); g.translate(-192, -84); ret(5, 5, 374, 160, '#fff'); ret(7, 7, 370, 156, c); g.beginPath(); g.rect(9, 9, 366, 152); g.clip();
  g.translate(0, -30); desenhaMundo(); desenhaFeixe(); desenhaCodigo(); desenhaEnxame(); desenhaLive(); desenhaAura(); telaVerde(); g.restore(); g.globalAlpha = 1;
  const n = PERS[p.quem].nome, w = larg(n, 2) + 16; ret(5, 5, w + 2, 24, '#fff'); ret(5, 5, w, 22, c); texto(n, 13, 9, '#fff', 2);
  for (let i = 0, T = PODERES[p.quem].l.length; i < T; i++) { const x = 377 - (T - i) * 13; ret(x, 11, 10, 10, '#fff'); ret(x + 1, 12, 8, 8, i === p.n ? c : i < p.n ? '#6a5c78' : '#1a1226'); }
  ret(0, 168, VW * e, 38, 'rgba(10,6,20,.92)'); ret(0, 168, VW * e, 2, c); ret(VW - VW * e, 204, VW * e, 2, c); if (e === 1) { centro(p.titulo, 174, c, 2); centro(p.sub, 193, '#fff'); }
}
function atualizaIntro() {
  const I = J.intro, p = PARTES[I.i]; I.t++; atualizaEfeitos(); if (J.tremor > 0 && J.t % 3 === 0) J.tremor--;
  if (J.t > 10 && Entrada.quer('pausa')) return vaiMenu();
  (EVENTOS[p.cena] || (() => {}))(I.t, p); if (I.fala) { if (atualizaFala(I.fala)) proximaParte(); return; }
  if (I.t > p.dura || (I.t > 15 && (Entrada.quer('start') || Entrada.quer('soco') || Entrada.quer('pulo')))) proximaParte();
}
const chuvisco = (n, x0, x1, z0, z1, c, op = {}) => { for (let i = 0; i < n; i++) J.part.push({ x: rnd(x0, x1), y: 200, z: rnd(z0, z1), vx: 0, vy: 0, vz: 0, g: 0, c: sorteia(c), t: 24, tam: 2, ...op }); };
const EVENTOS = {
  sala(t) { if (!J.intro.fala && t % 9 === 0 && Math.random() < .7) Som.toca('tecla'); },
  invasao(t) { if (t === 1) Som.toca('alarme'); if (t < 130 && t % 8 === 0) Som.toca('hack'); if (t % 40 === 20) { J.tremor = 6; Som.toca('grande'); } if (t === 130) { Som.toca('nega'); J.tremor = 9; } },
  quadro(t, p) { passoDemo(t, p); },
  ataque(t, p) {
    if (!p.exercito) { if (t === 1) Som.toca('energia'); if (t === 92) Som.toca('laser'); if (t > 92 && t < 128 && t % 7 === 0) { explosao(ALVO_RAIO(t), 176, 4, 1.3); explosao(VW - ALVO_RAIO(t), 176, 4, 1.3); J.tremor = 7; } if (t === 128) { J.clarao = 20; J.tremor = 10; Som.toca('grande'); } if (t < 128) return; }
    else for (const [x, , a] of PREDIOS) { const q = t - a; if (q === 0) Som.toca('grande'); if (q >= 0 && q < 70) { J.tremor = 5; if (q % 6 === 0) { explosao(x + rnd(-14, 14), 200, rnd(46, 90), 1.1); solta(8, x + rnd(-14, 14), 160, 30, ['#5a3a48', '#8a5a5c', '#3a2838'], 3, 4); } } }
    if (t % 26 === 5) { explosao(rnd(20, 364), 200, rnd(4, 110), 1.2); J.tremor = 4; } if (t % 90 === 40) Som.toca('laser'); chuvisco(1, 0, VW, 0, 30, ['#ffb03c', '#ff6e4a'], { vz: 1.1, vx: .4, t: 60 }); },
  queda(t) { if (t === 1) { J.clarao = 20; J.tremor = 10; Som.toca('grande'); } if (t < 60 && t % 14 === 6) { J.tremor = 5; Som.toca('explode'); } poeira(t); },
  chao(t) { poeira(t); },
  chegada(t) { poeira(t); if (t === 20) Som.toca('energia'); if (t === 110) { Som.toca('poder'); J.tremor = 3; } if (t > 40) chuvisco(1, 150, 234, 60, 190, OURO_LUZ, { vz: -.4 }); HEROIS.forEach((h, i) => { if (t === SOBE[h]) { Som.toca('pega'); solta(6, LUGAR[h][0], LUGAR[h][1], 2, ['#8a7a98', '#c8b8d0'], 1.4, 2); } }); },
  luz(t) { if (t % 2) chuvisco(1, 130, 254, 60, 170, OURO_LUZ, { vz: -.5 }); }, juntos(t) { if (t % 2) chuvisco(1, 130, 254, 60, 170, OURO_LUZ, { vz: -.5 }); },
  poder(t, p) { if (t === 1) { J.clarao = 14; J.tremor = 6; Som.toca('grande'); Som.toca('poder'); } if (t > 1 && t % 2) chuvisco(2, 130, 254, 10, 130, [PERS[p.quem].cor, '#fff'], { vz: 2, t: 26 }); if (p.quem === 'ph' && t % 28 === 1) Som.toca('batida'); if (p.quem === 'gabriel' && t % 24 === 1) Som.toca('vento'); if (p.quem === 'cassio' && t % 6 === 1) Som.toca('tecla'); if (p.quem === 'breno' && t % 30 === 1) Som.toca('agente'); if (p.quem === 'dino' && t % 16 === 1) Som.toca('notifica'); if (p.quem === 'gustavo' && t % 12 === 1) Som.toca('agua'); },
  some(t) { if (t < 70 && t % 10 === 0) Som.toca('hack'); if (t === 70) { Som.toca('nega'); J.tremor = 6; solta(40, 192, 200, 150, VERDES, 4, 3); } },
};

// ---------- desenho
const ALVO_RAIO = t => 20 + (t - 84) * 3.2;
const PREDIOS = [[42, 28, 50, 120], [345, 34, 120, 132]];      // meio, largura, quando cai, altura
const TROPA = [['quadri', 70, 62, .42, 0], ['drone', 120, 40, .42, 0], ['drone', 268, 44, .42, 0], ['quadri', 312, 66, .42, 0], ['guerreiro', 60, 156, .4, 1], ['guardiao', 128, 157, .4, 0], ['ronin', 262, 156, .4, 0], ['serrador', 318, 157, .4, 1],
  ['soldado', 28, 163, .44, 1], ['auxiliar', 94, 164, .44, 0], ['metralhador', 156, 164, .42, 0], ['soldado', 230, 164, .44, 0], ['auxiliar', 290, 163, .44, 0], ['metralhador', 354, 164, .42, 1]];
const poeira = t => { if (t % 3 === 0) chuvisco(1, 90, 300, 0, 120, ['#6a5c78', '#8a7a98', '#5a3a48'], { vz: -.35, vx: rnd(-.2, .2), t: 70, tam: 1 }); if (t % 10 === 0) chuvisco(1, 100, 280, 40, 150, ['#ffb03c', '#ff6e4a'], { vz: .7, t: 50, tam: 1 }); };
const LUGAR = { ph: [84, 190], gabriel: [150, 206], cassio: [236, 190], breno: [306, 206], dino: [192, 176], gustavo: [344, 184] };      // onde cada um caiu
const SOBE = { ph: 150, gabriel: 170, dino: 190, cassio: 210, breno: 230, gustavo: 135 };
// o escritorio destruido, com Manaus em chamas do outro lado do rombo
function desenhaRuina({ escura = 0, luz = 0, ly = 62, verde = 0 }) {
  telaInteira('f8_ruina', 0, -30); if (J.t % 100 < 60) { const x = 260 - J.t % 100 * 2.4; ret(x, 40, 7, 3, '#1c1024'); ret(x + 2, 41, 2, 1, '#ff304a'); }
  telaInteira('f8_destruida');
  for (const [x, y] of [[340, 134], [36, 150]]) { const r = 15 + Math.random() * 3; g.globalAlpha = .1; elipse(x, y - 4, r * 1.8 | 0, r * 1.4 | 0, '#ff8a3c'); g.globalAlpha = 1; for (let i = 0; i < 5; i++) ret(x + rnd(-6, 6), y - rnd(2, 15), 1, 2, sorteia(['#ffd65a', '#ff6e4a'])); }      // o fogo mexe
  if (J.t % 47 < 4) for (let i = 0; i < 6; i++) ret(372 + rnd(-6, 6), 112 + rnd(-8, 10), 2, 1, sorteia(['#fff', '#78e2ff']));      // faisca do fio solto
  if (escura) ret(0, 0, VW, VH, `rgba(8,6,26,${escura})`); if (luz) desenhaLuz(192, ly, luz, verde);
}
function caidos(t = 0, luz = 0) {      // no chao ate a luz alcancar cada um
  for (const h of [...HEROIS].sort((a, b) => LUGAR[a][1] - LUGAR[b][1])) {
    const [x, y] = LUGAR[h], d = x < 192 ? 1 : -1, q = t - SOBE[h]; if (luz) { g.globalAlpha = .12 * luz; elipse(x, y - 4, 34, 9, '#ffd65a'); g.globalAlpha = 1; }
    chao8(x, y, q < 0 ? 26 : 13); q < 0 ? sprite(h, 'caido', 0, x, y, d) : q < 22 ? sprite(h, 'levanta', 0, x, y, d) : sprite(h, 'idle', J.t / 14, x, y, d);
  }
}
const chao8 = (x, y, r = 13) => elipse(x, y, r, 3, 'rgba(8,6,18,.55)');
function desenhaSala({ atacada = 0, escura = 0, sentados = true, luz = 0, verde = 0, tela: cor = '#7ab8ff', falando }) {
  telaInteira(atacada ? 'f8_ataque' : 'f8_noite', 0, -8); telaInteira('f8_sala');
  if (!escura) for (const x of [70, 192, 312]) for (const [w, a] of [[46, .05], [32, .07], [18, .08]]) { g.globalAlpha = a; for (let y = 16; y < 176; y += 2) ret(x - w * (y / 176), y, w * 2 * (y / 176), 2, '#ffe6a0'); g.globalAlpha = 1; }
  for (const h of HEROIS) {
    const [x, d] = POSTO[h], f = d > 0 ? 1 : -1; chao8(x, PISO, 34);
    g.globalAlpha = .1 + Math.random() * .04; elipse(x + f * 4, PISO - 44, 26, 20, cor); g.globalAlpha = 1;      // brilho do monitor
    sprite(sentados ? 'mesa_' + h : 'mesa_vazia', 'idle', 0, x, PISO + (sentados && h === falando && J.t % 16 < 8 ? 1 : 0), -d);
    if (sentados && J.t % 7 < 4) ret(x + f * (6 + J.t * 7 % 5), PISO - 33, 2, 1, '#fff');
  }
  if (escura) { ret(0, 0, VW, VH, `rgba(8,6,26,${escura})`); }
  if (luz) desenhaLuz(192, 62, luz, verde);
}
function desenhaLuz(x, y, k, verde = 0) {      // so uma luz: sem rosto, sem corpo
  const C = verde ? ['#1e8c46', '#3cdc6e', '#8cffa8'] : ['#ffb03c', '#ffd65a', '#fff2b0'], b = k * (1 + Math.sin(J.t * .09) * .07); y += Math.sin(J.t * .04) * 4;
  for (const [r, a] of [[150, .07], [105, .09], [66, .12], [40, .18]]) { g.globalAlpha = a; elipse(x, y, Math.round(r * b), Math.round(r * b * .9), C[1]); }
  for (let i = 0; i < 16; i++) { const a = i * .3927 + J.t * .008, l = (i % 2 ? 78 : 52) * b; g.globalAlpha = .3; for (let r = 14; r < l; r += 3) ret(x + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, 2, 2, C[i % 3]); } g.globalAlpha = 1;
  for (const [r, c] of [[15, C[0]], [12, C[1]], [9, C[2]], [6, '#fff']]) elipse(x, y, Math.max(1, Math.round(r * b)), Math.max(1, Math.round(r * b)), c);
}
function todosDePe(poderes, brilho = 1) {
  HEROIS.forEach((h, i) => { const [x, y] = LUGAR[h], d = x < 192 ? 1 : -1; chao8(x, y); if (poderes) { g.globalAlpha = .13 * brilho; elipse(x, y - 34, 24, 40, PERS[h].cor); elipse(x, y - 34, 16, 32, PERS[h].cor); g.globalAlpha = 1; } sprite(h, 'idle', (J.t + i * 13) / 14, x, y, d); });
}
const faixa = (l, t, dura) => { const q = lim(Math.min(t / 25, (dura - t) / 25), 0, 1); if (q <= 0) return; g.globalAlpha = q * .8; ret(40, 166, VW - 80, 34, '#120c22'); g.globalAlpha = q; ret(40, 166, VW - 80, 1, '#ffd65a'); ret(40, 199, VW - 80, 1, '#ffd65a'); centro(l[0], 172, '#fff'); centro(l[1], 185, '#ffd65a'); g.globalAlpha = 1; };
const QUADROS = {
  cidade(t) { telaInteira('f8_noite'); for (let i = 0; i < 3; i++) { const x = (J.t * (.5 + i * .2) + i * 150) % 440 - 30; ret(x, 60 + i * 13, 5, 2, '#8a94c0'); if (J.t % 40 < 20) ret(x + 5, 60 + i * 13, 1, 1, '#8cffa8'); } const k = lim(1 - t / 60, 0, 1); if (k) { g.globalAlpha = k; ret(0, 0, VW, VH, '#000'); g.globalAlpha = 1; } },
  sala() { const f = J.intro.fala; desenhaSala({ falando: f && f.quem[f.i] }); },
  invasao(t) {      // as telas ficam vermelhas, o CODE.EXE aparece e a energia cai
    desenhaSala({ atacada: 1, tela: '#ff304a', escura: t > 130 ? .72 : t % 20 < 6 ? .5 : .1 });
    if (t < 130) { for (let i = 0; i < 9; i++) ret(rnd(0, VW), rnd(0, VH), rnd(20, 120), rnd(1, 4), sorteia(['rgba(255,48,74,.6)', 'rgba(70,236,255,.4)', 'rgba(140,255,168,.4)'])); if (t > 30) { ret(82, 74, 220, 46, 'rgba(20,4,12,.88)'); ret(82, 74, 220, 1, '#ff304a'); ret(82, 119, 220, 1, '#ff304a'); const s = 'CODE.EXE'.slice(0, (t - 30) / 4 | 0); texto(s, 122 + (t % 9 < 2 ? 2 : 0), 81, '#ff304a', 3); if (t > 74 && t % 14 < 9) centro('INVASÃO EM ANDAMENTO', 107, '#fff'); } }
  },
  ataque(t, p) {
    const noite = !p.exercito && t < 128, chao = 162; g.save(); g.translate(0, -26); telaInteira(noite ? 'f8_noite' : p.exercito ? 'f8_ruina' : 'f8_ataque');
    if (p.exercito) for (const [x, w, a, h] of PREDIOS) { const q = lim((t - a) / 70, 0, 1), d = h * q * q; if (q < 1) cenario('f8_ataque', x - w / 2, 186 - h, w, h - d, x - w / 2 + (q ? t % 4 < 2 ? 1 : -1 : 0), 186 - h + d, w, h - d); }      // os predios afundam na propria poeira
    cenario(noite ? 'f8_noite' : 'f8_ataque', 0, 206, VW, 8, 0, 206, VW, 40); g.restore();
    const desce = p.exercito ? 0 : 150 * (1 - lim(t / 80, 0, 1)) ** 2, y = 138 - desce + Math.sin(J.t * .03) * 5; g.save(); g.translate(192, y); g.scale(1, 1); g.globalAlpha = .35; elipse(0, -66, 66, 56, '#a040ff'); elipse(0, -66, 46, 42, '#d06aff'); g.globalAlpha = 1; sprite('overlord', J.t % 120 < 40 ? 'especial' : 'idle', J.t / 22, 0, 0, 1); g.restore();
    if (!p.exercito && t >= 84 && t < 128) for (const s of [-1, 1]) { const x0 = 192 + s * 34, y0 = y - 74, x1 = s < 0 ? ALVO_RAIO(t) : VW - ALVO_RAIO(t), f = t < 92 ? 1 : 5 + t % 3; for (const [e, c, a] of [[f * 3, '#a040ff', .4], [f * 1.6, '#ff8aff', 1], [f * .7, '#fff', 1]]) { g.globalAlpha = a; for (let k = 0; k <= 60; k++) ret(x0 + (x1 - x0) * k / 60 - e / 2, y0 + (174 - y0) * k / 60 - 1, e, 4, c); } g.globalAlpha = 1; }
    if (p.exercito) TROPA.forEach(([n, x, z, k, a], i) => {      // as maquinas sao pequenas perto do chefao
      const d = x < 192 ? 1 : -1, q = x - d * Math.max(0, 210 - t * 1.5 + i % 3 * 14), voa = z < 130, yy = voa ? z + Math.sin(J.t * .08 + i) * 3 : z, ata = q === x && (J.t + i * 23) % 70 < 26; if (!voa) elipse(q, yy, 7, 1, 'rgba(8,6,18,.55)');
      if (ata && a) { const l = (J.t + i * 23) % 70 * 5; ret(q - d * (6 + l), yy - 18 - l * .5, 5, 2, '#ff6e4a'); ret(q - d * (6 + l) + 1, yy - 18 - l * .5, 2, 1, '#fff'); }
      g.save(); g.translate(Math.round(q), Math.round(yy)); g.scale(k, k); sprite(n, ata ? 'ataca' : 'walk', J.t / 9 + i, 0, 0, ata && a ? -d : d); g.restore(); });
    for (let i = 0; i < 6; i++) { const x = (J.t * (1 + i * .13) + i * 77) % 430 - 24, z = 26 + i * 37 % 60; ret(x, z, 7, 3, '#1c1024'); ret(x + 2, z + 1, 2, 1, J.t % 20 < 10 ? '#ff304a' : '#ffb0b0'); if (i % 3 === 0 && J.t % 50 < 10) for (let k = 0; k < 40; k += 3) ret(x + 3 - k * .4, z + 4 + k * 2.4, 2, 5, '#ff304a'); }
  },
  queda(t) { desenhaRuina({ escura: .3 }); caidos(-999); const k = lim(1 - (t - 30) / 60, 0, 1); if (k) { g.globalAlpha = k; ret(0, 0, VW, VH, '#1a1018'); g.globalAlpha = 1; } },
  chao() { desenhaRuina({ escura: .3 }); caidos(-999); },
  chegada(t) {      // ela desce do ceu, entra pelo rombo e acorda todos
    const k = lim((t - 20) / 100, 0, 1), s = 1 - (1 - k) ** 2; if (t < 20) desenhaRuina({ escura: .3 }); else desenhaRuina({ escura: .3 - s * .2, luz: .15 + s * .85, ly: -30 + s * 92 });
    if (k === 1) { g.globalAlpha = .1; for (let i = 0; i < HEROIS.length; i++) { g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(186, 70); g.lineTo(198, 70); g.lineTo(LUGAR[HEROIS[i]][0] + 24, LUGAR[HEROIS[i]][1]); g.lineTo(LUGAR[HEROIS[i]][0] - 24, LUGAR[HEROIS[i]][1]); g.fill(); } g.globalAlpha = 1; }
    caidos(t, s);
  },
  luz() { desenhaRuina({ escura: .08, luz: 1 }); todosDePe(); },
  juntos() { const f = J.intro.fala; desenhaRuina({ escura: .08, luz: 1, verde: f && f.i > 0 && J.t % 23 < 5 }); todosDePe(true); },
  some(t) { desenhaRuina({ escura: t > 70 ? .4 : .1, luz: t < 70 ? (1 - t / 90) * (t % 9 < 3 ? .5 : 1) : 0, verde: t % 12 < 7 }); todosDePe(true); },
  escuro() { desenhaRuina({ escura: .35 }); todosDePe(true, 1.6); },
  quadro(t, p) { desenhaDemo(t, p); },
  poder(t, p) {
    const c = PERS[p.quem].cor; ret(0, 0, VW, VH, '#0e0a1e'); for (let i = 0; i < 30; i++) { const y = i * 53 % VH, v = 5 + i % 4 * 2, x = VW - (J.t * v + i * 91) % (VW + 90); g.globalAlpha = .4; ret(x, y, 60 + i % 3 * 20, 1 + i % 3, i % 3 ? c : '#fff'); } g.globalAlpha = 1;
    for (const [r, a] of [[92, .1], [66, .14], [42, .2]]) { g.globalAlpha = a; elipse(192, 96, r, Math.round(r * .95), c); } g.globalAlpha = 1; const [an, v] = ACAO[p.quem], q = t / v;
    if (p.quem === 'gabriel') { g.save(); g.translate(292, 158); g.scale(1.5, 1.5); sprite('moto', 'vazia', 0, 0, 0, -1); g.restore(); }
    if (p.quem === 'cassio') for (let i = 0; i < 12; i++) texto(['IF', '( )', '=>', '0101', 'RUN', '</>'][i % 6], 40 + (i * 97 + J.t) % 300, 150 - (J.t * (1 + i % 3 * .4) + i * 31) % 140, i % 2 ? '#46ecff' : '#8cffa8');
    if (p.quem === 'breno') for (let i = 0; i < 10; i++) { const x = i < 5 ? 34 + i * 25 : 250 + (i - 5) * 25; g.save(); g.translate(x, 158 - Math.abs(Math.sin(J.t * .13 + i)) * 12); g.scale(1.5, 1.5); sprite('agente', 'festa' + i % 3, J.t / 5 + i, 0, 0, i < 5 ? 1 : -1); g.restore(); }
    if (p.quem === 'dino') for (let i = 0; i < 16; i++) { const x = 26 + (i * 61) % 336; if (Math.abs(x - 192) > 34) sprite('live', EMOTES[i % 4], J.t / 5 + i, x, 160 - (J.t * (1 + i % 3 * .4) + i * 37) % 150); }
    if (p.quem === 'gustavo') for (let i = 0; i < 34; i++) { const u = (i * .031 + J.t * .008) % 1, a = J.t * .16 + i * 2.4, w = 34 + 74 * u; if (Math.cos(a) < 0 || Math.abs(Math.sin(a)) > .5) ret(192 + Math.sin(a) * w - 5, 158 - u * 150, 10, 2, COR_VENTO[i % 9 ? i % 3 : 3]); }
    if (p.quem === 'ph') { for (let i = 0; i < 25; i++) { const d = (i - 12) * 6, u = (J.t * 2.6 + i * 31) % 130; g.globalAlpha = (1 - u / 130) * .8; ret(192 + d + Math.sin(J.t / 7 + i) * 2, 146 - u, 3, 34 - Math.abs(d) * .3, COR_AURA[i % 4]); } g.globalAlpha = 1; }
    chao8(192, 158, 22); g.save(); g.translate(192, 158); g.scale(1.75, 1.75); sprite(p.quem, an, q, 0, 0, 1); g.restore();
    const e = lim(t / 12, 0, 1), w = VW * e; ret(0, 168, w, 40, 'rgba(10,6,20,.88)'); ret(0, 168, w, 2, c); ret(VW - w, 206, w, 2, c); if (e === 1) { texto(PERS[p.quem].nome, 14, 14, c, 3); centro(p.titulo, 174, c, 2); centro(p.sub, 194, '#fff'); }
  },
  corre(t) {
    const h = Math.round(t * .5); cenario('f1_fundo', 300 + h, 0, VW, 146, 0, 0); const w = 600; for (let x = -(t * 3 % w); x < VW; x += w) cenario('f1_piso', 0, 0, w, 80, x, 136); ret(0, 0, VW, VH, 'rgba(40,8,30,.3)');
    const vem = x => x - Math.max(0, 300 - t * 5), risco = (x, y, c, n = 5) => { for (let i = 0; i < n; i++) ret(x - 14 - (J.t * 7 + i * 23) % 46, y - i * 9 - 3, 16 + i % 3 * 6, 1, c); };
    // Breno vai deitado nas maos dos agentes
    const b = vem(44), pulo = Math.abs(Math.sin(J.t * .22)) * 3; chao8(b, 163, 32); for (let i = 0; i < 6; i++) sprite('agente', (i % 2 ? 'festa' : 'run') + i % 3, J.t / 4 + i, b - 28 + i * 11, 160 + i % 2 * 3); sprite('breno', 'toboga', J.t / 10, b - 9, 150 - pulo);
    // PH desliza nas Crocs, soltando faisca do chao
    const f = vem(98), py = 160 + (J.t % 10 < 5 ? 0 : 1); chao8(f, py, 18); risco(f, py, '#ff8a6a'); sprite('ph', 'ombrada', 0, f, py); for (let i = 0; i < 9; i++) ret(f - 14 - rnd(0, 26), py - rnd(0, 9), rnd(1, 4), 1, sorteia(['#fff2b0', '#ffb03c', '#ff6e4a']));
    // Cassio surfa no Mac
    const m1 = vem(150), sy = 156 + Math.sin(J.t * .14) * 3; chao8(m1, 162, 18); risco(m1, sy, '#78e2ff', 3); sprite('cassio', 'skate', 0, m1, sy); for (let i = 0; i < 5; i++) ret(m1 - 16 - rnd(0, 30), sy + rnd(0, 4), rnd(2, 6), 1, sorteia(CIANO));
    // Gustavo vai a pe mesmo
    const gu = vem(200); chao8(gu, 163, 14); risco(gu, 163, '#e8ff5a', 5); sprite('gustavo', 'run', J.t / 3.4, gu, 163);
    // Dino vai na cadeira da live, puxado pela moto do Gabriel e filmando tudo
    const m = 338 - Math.max(0, 420 - t * 6), cd = m - 84; for (let i = 0; i <= 20; i++) ret(cd + 14 + i * 2.6, 146 + Math.sin(i / 20 * 3.14) * 5, 3, 1, '#e8d8b0'); chao8(cd, 162, 16); sprite('dino', 'cadeira', 0, cd, 162 + (J.t % 8 < 4 ? 0 : 1)); if (J.t % 40 < 26) { ret(cd - 20, 82, 42, 11, '#ff304a'); texto('AO VIVO', cd - 19, 84, '#fff', 1, null); }
    chao8(m, 162, 30); sprite('moto', 'anda', J.t / 3, m, 162 + (J.t % 6 < 2 ? 1 : 0));
    const k = lim((t - 215) / 35, 0, 1); if (k) { g.globalAlpha = k; ret(0, 0, VW, VH, '#fff'); g.globalAlpha = 1; }
  },
};
function desenhaIntro() {
  const I = J.intro, p = PARTES[I.i], tr = OPC.tremor ? J.tremor : 0; if (!I.demo) J.cam = 0; g.save(); if (tr && !I.demo) g.translate(Math.round(rnd(-tr, tr) * .5), Math.round(rnd(-tr, tr) * .5)); QUADROS[p.cena](I.t, p);
  if (p.cena !== 'quadro') for (const a of J.aneis) desenhaAnel(a); if (p.cena !== 'quadro') for (const q of J.part) desenhaParticula(q); g.restore();
  if (J.clarao > 0) { g.globalAlpha = J.clarao / 20; ret(0, 0, VW, VH, '#fff'); g.globalAlpha = 1; J.clarao--; }
  if (p.texto) faixa(p.texto, I.t, p.dura); if (I.fala) desenhaFala(I.fala); if (J.t > 60 && J.t % 80 < 56) { const s = I.fala ? 'ENTER: SEGUIR · ESC: MENU' : 'ESC: MENU'; texto(s, VW - 6 - larg(s), 207, '#c8b8d0'); }
}
function desenhaAbre() {      // a primeira tecla tambem libera o som no navegador
  ret(0, 0, VW, VH, '#0c0814'); for (let i = 0; i < 40; i++) { const v = 1 + i * 37 % 5 * .4, x = i * 53 % VW, y0 = (J.t * v + i * 61) % 300 - 60; for (let j = 0; j < 8; j++) ret(x, y0 - j * 7, 1 + (i + j) % 3, 4, j ? j < 3 ? '#1e6e46' : '#123a28' : '#3cdc6e'); }
  logo(58); centro('OS QUEBRADORES DE CÓDIGOS', 116, '#ffd65a', 2); if (J.t % 60 < 42) centro('APERTE ENTER OU CLIQUE PARA COMEÇAR', 156, '#fff');
}
function passoAbre() { if (['start', 'soco', 'pulo', 'chute', 'especial', 'pausa'].some(b => Entrada.quer(b))) { Som.acorda(); Som.toca('vai'); comecaIntro(); } }
tela.addEventListener('click', () => { if (J.cena === 'abre' || J.cena === 'intro') Entrada.aperta('start'); });
