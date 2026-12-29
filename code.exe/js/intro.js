// A introducao: o time inteiro trabalhando (seis em uma sala, quatro na outra), o CODE.EXE ataca Manaus, quatro sao levados em jaulas e uma luz que eles nao conhecem da um poder para cada um dos dez. Depois vem o menu.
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
  marcelo: { fase: 1, l: [
    { titulo: 'FRIGIDEIRA DE FERRO', sub: 'ELE CORTA, FRITA E VIRA ROBÔ COMO PANQUECA', aperta: ['soco', 20, 34, 52, 68, 84], dura: 175, alvos: [['soldado', 38, 180], ['auxiliar', 66, 184], ['serrador', 110, 178]] },
    { titulo: 'PANELA DE PRESSÃO', sub: 'APITOU? É CARÁ ROXO PARA TODO LADO', aperta: ['crocs', 25], dura: 170, alvos: [['auxiliar', 74, 180], ['soldado', 96, 176], ['auxiliar', 116, 184]] },
    { titulo: 'BANQUETE DE CARÁ', sub: 'O ROBÔ VIRA INGREDIENTE E O TIME RECUPERA A VIDA', aperta: ['laser', 12], dura: 335, alvos: [['auxiliar', 90, 176], ['soldado', 130, 184], ['serrador', 175, 180], ['auxiliar', 215, 178]] }] },
  matheus: { fase: 2, l: [
    { titulo: 'TANGO DA MEIA-NOITE', sub: 'ROSA, PISCADA, TANGO E A CANECA PARA FECHAR', aperta: ['soco', 20, 34, 50, 66, 82, 94, 104, 116, 128, 140], dura: 225, alvos: [['soldado', 38, 180], ['auxiliar', 66, 184], ['serrador', 110, 178]] },
    { titulo: 'CARTA DE AMOR', sub: 'O ROBÔ LÊ, SE APAIXONA E MUDA DE LADO', aperta: ['crocs', 25], dura: 230, alvos: [['auxiliar', 80, 180], ['soldado', 150, 180]] },
    { titulo: 'RODADA DE CHOPP', sub: 'ELE BRINDA, BEBE E A ONDA LEVA TODO MUNDO', aperta: ['laser', 12], dura: 305, alvos: [['auxiliar', 90, 176], ['soldado', 130, 184], ['serrador', 175, 180], ['auxiliar', 215, 178]] }] },
  carlao: { fase: 3, l: [
    { titulo: 'EQUALIZADOR', sub: 'A BATIDA SOBE DO CHÃO E LEVANTA OS ROBÔS', aperta: ['chute', 25, 95], dura: 165, alvos: [['auxiliar', 50, 180], ['soldado', 85, 182], ['auxiliar', 120, 178]] },
    { titulo: 'DISCO DE VINIL', sub: 'O DISCO PULA DE ROBÔ EM ROBÔ', aperta: ['crocs', 25, 100], dura: 180, alvos: [['auxiliar', 80, 180], ['soldado', 120, 174], ['auxiliar', 160, 186]] },
    { titulo: 'FESTIVAL', sub: '3... 2... 1... E O DROP ACABA COM TODOS', aperta: ['laser', 12], dura: 335, alvos: [['auxiliar', 90, 176], ['soldado', 130, 184], ['serrador', 175, 180], ['auxiliar', 215, 178]] }] },
  valcinei: { fase: 4, l: [
    { titulo: 'BANDEIRA E BUMBO', sub: 'O LÍDER LUTA NA RAÇA E EMPURRA O TIME TODO', aperta: ['soco', 20, 34, 52, 70, 88], dura: 180, alvos: [['soldado', 40, 180], ['auxiliar', 70, 184], ['serrador', 110, 178]] },
    { titulo: 'GAMBÁ', sub: 'PULA NA CARA DE UM ROBÔ, DEPOIS NA DO OUTRO', aperta: ['crocs', 25], dura: 235, alvos: [['auxiliar', 70, 180], ['soldado', 110, 178], ['auxiliar', 150, 182]] },
    { titulo: 'VAI CORINTHIANS!', sub: 'A TORCIDA INVADE A RUA E BATE EM TODO MUNDO', aperta: ['laser', 12], dura: 330, alvos: [['auxiliar', 90, 176], ['soldado', 130, 184], ['serrador', 175, 180], ['auxiliar', 215, 178]] }] },
};
const abrePoder = (quem, titulo, tema) => [{ cena: 'poder', quem, titulo, sub: ['TRÊS', 'QUATRO'][PODERES[quem].l.length - 3] + ' PODERES', dura: 150, ...(tema ? { tema } : {}) }, ...PODERES[quem].l.map((d, n) => ({ cena: 'quadro', quem, n, ...d }))];
// cada parte: cena desenhada, tempo minimo e o que acontece. fala = [quem, texto]; texto = faixa do narrador
const PARTES = [
  { cena: 'cidade', texto: ['MANAUS, 2064.', 'UMA CIDADE QUE NUNCA DESLIGA.'], dura: 230, tema: 'noite' },
  { cena: 'cidade', texto: ['LUZ, TRÂNSITO, PONTES: AS MÁQUINAS CUIDAM DE TUDO.', 'E TODAS ELAS OBEDECEM A UM CÓDIGO.'], dura: 270, segue: true },
  { cena: 'sala', texto: ['EM UM ESCRITÓRIO DO CENTRO, 23:47...', 'O TIME QUE CUIDA DELE AINDA ESTÁ TRABALHANDO.'], dura: 210 },
  { cena: 'lider', falas: [['valcinei', 'TIME, É HOJE! TEM QUE ENTREGAR TUDO HOJE. NA RAÇA, SEM DEIXAR NADA PARA AMANHÃ!'], ['ph', 'TUDO HOJE, VALCINEI? JÁ É QUASE MEIA-NOITE!'], ['valcinei', 'TUDO HOJE. E DEPOIS QUE ENTREGAR TUDO... VAMOS PARA A FESTA!']] },
  { cena: 'cozinha', texto: ['NA COZINHA, MARCELO FAZ O JANTAR DO TIME:', 'UMA PANELA CHEIA DE CARÁ ROXO.'], dura: 280, alto: true },
  { cena: 'cozinha', falas: [['marcelo', 'NINGUÉM PROGRAMA COM FOME. MAIS CINCO MINUTINHOS E O CARÁ ESTÁ NO PONTO!']] },
  { cena: 'codigo', texto: ['NA SALA DO TELÃO, MATHEUS TENTA CORRIGIR', 'UM ERRO QUE NÃO SAI DE JEITO NENHUM.'], dura: 280, alto: true },
  { cena: 'codigo', falas: [['matheus', 'OI, CÓDIGO... VOCÊ ESTÁ DIFÍCIL HOJE. ME CONTA, EM QUAL LINHA DÓI?'], ['matheus', 'VOCÊ É A FUNÇÃO MAIS LINDA QUE EU JÁ VI. COMPILA PARA MIM, VAI?'], ['matheus', 'NEM ASSIM? ESPERA... VOCÊ ESTÁ COM MEDO DE ALGUMA COISA?']] },
  { cena: 'festa', texto: ['E NO SALÃO, COMO SEMPRE,', 'CARLÃO JÁ ESTÁ ARRUMANDO A FESTA.'], dura: 280, alto: true },
  { cena: 'festa', falas: [['carlao', 'LUZ TESTADA, GRAVE TESTADO. SÓ FALTA O TIME ENTREGAR!'], ['valcinei', 'ENTREGOU TUDO, É FESTA ATÉ O SOL NASCER!'], ['carlao', 'ENTÃO CORRE, QUE O TECHNO JÁ ESTÁ NO PONTO.']] },
  { cena: 'sala', falas: [['ph', 'SÓ MAIS UM DEPLOY E EU VOU DORMIR.'], ['cassio', 'COMPILOU DE PRIMEIRA... ISSO NUNCA É BOM SINAL.'], ['gabriel', 'AQUI É O QA: TODOS OS MEUS TESTES FALHARAM. ISSO NÃO É UM BUG NORMAL.'], ['breno', 'GENTE... MEUS AGENTES PARARAM DE RESPONDER.'], ['dino', 'CAIU A MINHA LIVE! O CHAT ESTÁ TODO EM VERMELHO...'], ['gustavo', 'CORRI 21 KM HOJE E QUEM CAIU FOI O SERVIDOR?']] },
  { cena: 'invasao', dura: 200, tema: null },
  { cena: 'ataque', texto: ['NAQUELA NOITE, UM CÓDIGO CORROMPIDO ACORDOU.', 'ELE SE CHAMA OVERLORD.'], dura: 270, tema: 'ameaca' },
  { cena: 'ataque', texto: ['AS MÁQUINAS QUE CUIDAVAM DA CIDADE', 'VIRARAM O EXÉRCITO DELE.'], dura: 290, exercito: true },
  { cena: 'jaulas', texto: ['SÓ QUEM CRIA CÓDIGO PODE QUEBRAR O OVERLORD.', 'POR ISSO, ELE MANDOU PRENDER O TIME.'], dura: 300 },
  { cena: 'captura', texto: ['MARCELO, MATHEUS, CARLÃO E VALCINEI FORAM', 'LEVADOS PARA QUATRO CANTOS DA CIDADE.'], dura: 330 },
  { cena: 'queda', texto: ['O ATAQUE TAMBÉM ATINGIU O ESCRITÓRIO.', 'O QUE SOBROU FOI ISTO.'], dura: 260, tema: null },
  { cena: 'chao', falas: [['ph', 'AI... ESTÁ TODO MUNDO INTEIRO?'], ['breno', 'ACHO QUE SIM... A CIDADE É QUE NÃO ESTÁ.'], ['gabriel', 'ACHEI UM BUG. ELE TEM O TAMANHO DE UM PRÉDIO.'], ['dino', 'E EU NÃO ESTAVA GRAVANDO!'], ['gustavo', 'ELE É GRANDE, MAS É LENTO. EU ALCANÇO.'], ['breno', 'ESPERA... CADÊ O MARCELO, O MATHEUS, O CARLÃO E O VALCINEI?'], ['ph', 'OS ROBÔS LEVARAM OS QUATRO!']] },
  { cena: 'chegada', dura: 300 },
  { cena: 'luz', falas: [['ph', 'QUE LUZ É ESSA? ELA DESCEU DO CÉU...'], [LUZ, 'NÃO TENHAM MEDO. EU PROCUREI EM CADA COMPUTADOR DESTA CIDADE ATÉ ACHAR VOCÊS.'], [LUZ, 'O OVERLORD ESTÁ DESTRUINDO MANAUS. QUANDO ELE TERMINAR, NÃO VAI SOBRAR NENHUM HUMANO.'], ['gabriel', 'E O QUE CINCO DEVS E UM QA PODEM FAZER CONTRA ISSO?'], [LUZ, 'ELE É FEITO DE CÓDIGO. QUEM CRIA CÓDIGO E QUEM ACHA OS ERROS PODE QUEBRAR ELE.'], [LUZ, 'EU POSSO DAR UM PODER A CADA UM. ELE NASCE DAQUILO QUE VOCÊS JÁ SABEM FAZER.']], tema: 'noite' },
  ...abrePoder('ph', 'CROCS, LASER E AURA', 'poder'),
  ...abrePoder('gabriel', 'O QA DO TIME'),
  ...abrePoder('cassio', 'CÓDIGO VIVO'),
  ...abrePoder('breno', 'EXÉRCITO DE AGENTES'),
  ...abrePoder('dino', 'O DEV QUE FAZ LIVE'),
  ...abrePoder('gustavo', 'O DEV TRIATLETA'),
  { cena: 'juntos', falas: [['ph', 'E O MARCELO, O MATHEUS, O CARLÃO E O VALCINEI?'], [LUZ, 'ESTÃO VIVOS. CADA UM ESTÁ PRESO EM UM CANTO DA CIDADE. A MINHA LUZ TAMBÉM CHEGA ATÉ ELES. VEJAM.']], tema: 'noite' },
  { cena: 'celas', texto: ['MESMO PRESOS, OS QUATRO', 'TAMBÉM RECEBERAM UM PODER.'], dura: 290 },
  ...abrePoder('marcelo', 'O DEV COZINHEIRO', 'poder'),
  ...abrePoder('matheus', 'GALANTEADOR E BOM DE CHOPP'),
  ...abrePoder('carlao', 'O DEV DO TECHNO'),
  ...abrePoder('valcinei', 'O LÍDER DE TODO O TIME'),
  { cena: 'juntos', falas: [[LUZ, 'A JAULA PRENDE O PODER DELES. DERROTEM OS GUARDAS, QUEBREM AS JAULAS E O TIME FICA COMPLETO.'], ['breno', 'ESPERA! QUEM É VOCÊ?'], [LUZ, 'NÃO DÁ TEMPO... ELE ME ESCUTOU. ACHEM O OVERLORD. QUEBREM O CÓDIGO!']], tema: 'noite' },
  { cena: 'some', dura: 120, tema: null },
  { cena: 'escuro', falas: [['cassio', 'ELA SUMIU. E AGORA?'], ['gabriel', 'PRIMEIRO, SOLTAR OS QUATRO. DEPOIS, O OVERLORD.'], ['ph', 'ENTÃO A GENTE FAZ O QUE SABE FAZER: CORRIGIR ESSE BUG.']] },
  { cena: 'corre', texto: ['UM TIME, QUATRO AMIGOS PARA SALVAR', 'E UM CÓDIGO PARA QUEBRAR.'], dura: 250, tema: 'poder' },
];
const POSTO = { ph: [33, 1], gabriel: [97, -1], cassio: [160, 1], breno: [224, -1], dino: [287, 1], gustavo: [351, -1] }, PISO = 186;
const ACAO = { ph: ['aura', 4], gabriel: ['moinho', 4], cassio: ['digita', 4], breno: ['ergue', 8], dino: ['live', 20], gustavo: ['bracada', 6], marcelo: ['caldo', 10], matheus: ['fala', 20], carlao: ['toca', 14], valcinei: ['estica', 20] };
const ONDE_ESTAO = [['marcelo', 'f8_cozinha', 234], ['matheus', 'f8_codigo', 96], ['valcinei', 'f8_sala', 210], ['carlao', 'f8_festa', 192]], CAI_JAULA = { marcelo: 60, valcinei: 100, matheus: 140, carlao: 180 }, ACENDE = { marcelo: 40, matheus: 75, carlao: 110, valcinei: 145 };      // onde cada um estava (sala e ponto dela), quando a jaula cai e quando a luz chega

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
const LEITURA = 45, RITMO = 4;      // a demonstracao espera o titulo ser lido e anda tres quadros a cada quatro
const duraParte = p => p.cena === 'quadro' ? LEITURA + Math.ceil(p.dura * RITMO / (RITMO - 1)) + 20 : p.dura;
function passoDemo(tela, p) {
  if (tela <= LEITURA || (tela - LEITURA) % RITMO === 0) return; const t = tela - LEITURA - Math.floor((tela - LEITURA) / RITMO);
  const { teclado, pad, buf } = Entrada, D = J.intro.demo, P = J.ph; Entrada.teclado = p.corre && t >= p.corre[0] && t < p.corre[1] ? { dir: true, corre: true } : {}; Entrada.pad = {}; Entrada.buf = D.buf;      // os botoes do jogador nao mexem na demonstracao
  if (p.aperta.slice(1).includes(t)) Entrada.aperta(p.aperta[0]);
  if (J.congela > 0) { J.congela--; for (const e of J.inimigos) if (e.brilha > 0) e.brilha--; }
  else { P.hp = P.hpMax; P.en = 100; P.recF = 0; for (const e of J.inimigos) if (!e.aliado) e.espera = 200; if (J.verde > 0) J.verde = Math.max(0, J.verde - .025);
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
  g.translate(0, -30); desenhaMundo(); desenhaFeixe(); desenhaCodigo(); desenhaEnxame(); desenhaLive(); desenhaAura(); if (novo(J.ph).tela) novo(J.ph).tela(J.ph); telaVerde(); g.restore(); g.globalAlpha = 1;
  const n = PERS[p.quem].nome, w = larg(n, 2) + 16; ret(5, 5, w + 2, 24, '#fff'); ret(5, 5, w, 22, c); texto(n, 13, 9, '#fff', 2);
  for (let i = 0, T = PODERES[p.quem].l.length; i < T; i++) { const x = 377 - (T - i) * 13; ret(x, 11, 10, 10, '#fff'); ret(x + 1, 12, 8, 8, i === p.n ? c : i < p.n ? '#6a5c78' : '#1a1226'); }
  ret(0, 168, VW * e, 38, 'rgba(10,6,20,.92)'); ret(0, 168, VW * e, 2, c); ret(VW - VW * e, 204, VW * e, 2, c); if (e === 1) { centro(p.titulo, 174, c, 2); centro(p.sub, 193, '#fff'); }
}
function atualizaIntro() {
  const I = J.intro, p = PARTES[I.i]; I.t++; atualizaEfeitos(); if (J.tremor > 0 && J.t % 3 === 0) J.tremor--;
  if (J.t > 10 && Entrada.quer('pausa')) return vaiMenu();
  (EVENTOS[p.cena] || (() => {}))(I.t, p); if (I.fala) { if (atualizaFala(I.fala)) proximaParte(); return; }
  if (I.t > duraParte(p) || (I.t > 15 && (Entrada.quer('start') || Entrada.quer('soco') || Entrada.quer('pulo')))) proximaParte();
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
  lider(t) { if (t % 9 === 0 && Math.random() < .5) Som.toca('tecla'); },
  cozinha(t) { if (t % 30 === 1) Som.toca('borbulha'); },
  codigo(t) { if (t % 34 === 10) Som.toca('tecla'); if (t % 150 === 120) Som.toca('nega'); },
  festa(t) { if (t % 28 === 1) Som.toca('batida'); },
  jaulas(t) { if (t === 1) Som.toca('alarme'); if (t % 40 === 20) J.tremor = 3; ONDE_ESTAO.forEach(([h], i) => { if (t === CAI_JAULA[h]) { J.tremor = 9; Som.toca('grande'); Som.toca('metal'); solta(16, 48 + i * 96, PISO, 4, ['#8a94a8', '#c8d4e8', '#6a5c78'], 3, 3); } }); },
  celas(t) { for (const h of CATIVOS) if (t === ACENDE[h]) { Som.toca('poder'); J.clarao = 5; solta(18, 60 + CATIVOS.indexOf(h) * 88, 158, 40, [PERS[h].cor, '#fff', '#ffd65a'], 3, 2); } if (t > 40 && t % 2) chuvisco(1, 20, 364, 20, 150, OURO_LUZ, { vz: -.5 }); },
  captura(t) { if (t === 1) Som.toca('alarme'); if (t % 34 === 10) Som.toca('foguete'); if (t % 40 === 20) { explosao(rnd(20, 364), 200, rnd(4, 60), 1.1); J.tremor = 4; } CATIVOS.forEach((h, i) => { if (t === 40 + i * 44) Som.toca('metal'); }); chuvisco(1, 0, VW, 0, 30, ['#ffb03c', '#ff6e4a'], { vz: 1.1, vx: .4, t: 60 }); },
  queda(t) { if (t === 1) { J.clarao = 20; J.tremor = 10; Som.toca('grande'); } if (t < 60 && t % 14 === 6) { J.tremor = 5; Som.toca('explode'); } poeira(t); },
  chao(t) { poeira(t); },
  chegada(t) { poeira(t); if (t === 20) Som.toca('energia'); if (t === 110) { Som.toca('poder'); J.tremor = 3; } if (t > 40) chuvisco(1, 150, 234, 60, 190, OURO_LUZ, { vz: -.4 }); TURMA.forEach((h, i) => { if (t === SOBE[h]) { Som.toca('pega'); solta(6, LUGAR[h][0], LUGAR[h][1], 2, ['#8a7a98', '#c8b8d0'], 1.4, 2); } }); },
  luz(t) { if (t % 2) chuvisco(1, 130, 254, 60, 170, OURO_LUZ, { vz: -.5 }); }, juntos(t) { if (t % 2) chuvisco(1, 130, 254, 60, 170, OURO_LUZ, { vz: -.5 }); },
  poder(t, p) { if (t === 1) { J.clarao = 14; J.tremor = 6; Som.toca('grande'); Som.toca('poder'); } if (t > 1 && t % 2) chuvisco(2, 130, 254, 10, 130, [PERS[p.quem].cor, '#fff'], { vz: 2, t: 26 }); if (p.quem === 'ph' && t % 28 === 1) Som.toca('batida'); if (p.quem === 'gabriel' && t % 24 === 1) Som.toca('vento'); if (p.quem === 'cassio' && t % 6 === 1) Som.toca('tecla'); if (p.quem === 'breno' && t % 30 === 1) Som.toca('agente'); if (p.quem === 'dino' && t % 16 === 1) Som.toca('notifica'); if (p.quem === 'gustavo' && t % 12 === 1) Som.toca('agua'); if (p.quem === 'marcelo' && t % 20 === 1) Som.toca('borbulha'); if (p.quem === 'matheus' && t % 34 === 1) Som.toca('beijo'); if (p.quem === 'carlao' && t % 28 === 1) Som.toca('batida'); if (p.quem === 'valcinei' && t % 40 === 1) Som.toca('torcida'); },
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
  for (const [x, y] of [[340, 134], [36, 150]]) { const r = 15 + Math.random() * 3; g.globalAlpha = .1; elipse(x, y - 4, r * 1.8 | 0, r * 1.4 | 0, '#ff8a3c'); g.globalAlpha = 1; fogueira(x, y + 1, .4, x); for (let i = 0; i < 2; i++) ret(x + rnd(-6, 6), y - rnd(12, 24), 1, 1, sorteia(['#ffd65a', '#ff6e4a'])); }      // o fogo mexe
  if (J.t % 47 < 4) for (let i = 0; i < 6; i++) ret(372 + rnd(-6, 6), 112 + rnd(-8, 10), 2, 1, sorteia(['#fff', '#78e2ff']));      // faisca do fio solto
  if (escura) ret(0, 0, VW, VH, `rgba(8,6,26,${escura})`); if (luz) desenhaLuz(192, ly, luz, verde);
}
function caidos(t = 0, luz = 0) {      // no chao ate a luz alcancar cada um
  for (const h of [...TURMA].sort((a, b) => LUGAR[a][1] - LUGAR[b][1])) {
    const [x, y] = LUGAR[h], d = x < 192 ? 1 : -1, q = t - SOBE[h]; if (luz) { g.globalAlpha = .12 * luz; elipse(x, y - 4, 34, 9, '#ffd65a'); g.globalAlpha = 1; }
    chao8(x, y, q < 0 ? 26 : 13); q < 0 ? sprite(h, 'caido', 0, x, y, d) : q < 22 ? sprite(h, 'levanta', 0, x, y, d) : sprite(h, 'idle', J.t / 14, x, y, d);
  }
}
const chao8 = (x, y, r = 13) => elipse(x, y, r, 3, 'rgba(8,6,18,.55)');
function desenhaSala({ atacada = 0, escura = 0, sentados = true, luz = 0, verde = 0, tela: cor = '#7ab8ff', falando }) {
  telaInteira(atacada ? 'f8_ataque' : 'f8_noite', 0, -8); telaInteira('f8_sala');
  if (!escura) for (const x of [70, 192, 312]) for (const [w, a] of [[46, .05], [32, .07], [18, .08]]) { g.globalAlpha = a; for (let y = 16; y < 176; y += 2) ret(x - w * (y / 176), y, w * 2 * (y / 176), 2, '#ffe6a0'); g.globalAlpha = 1; }
  for (const h of TURMA) {
    const [x, d] = POSTO[h], f = d > 0 ? 1 : -1; chao8(x, PISO, 34);
    g.globalAlpha = .1 + Math.random() * .04; elipse(x + f * 4, PISO - 44, 26, 20, cor); g.globalAlpha = 1;      // brilho do monitor
    sprite(sentados ? 'mesa_' + h : 'mesa_vazia', 'idle', 0, x, PISO + (sentados && h === falando && J.t % 16 < 8 ? 1 : 0), -d);
    if (sentados && J.t % 7 < 4) ret(x + f * (6 + J.t * 7 % 5), PISO - 33, 2, 1, '#fff');
  }
  if (escura) { ret(0, 0, VW, VH, `rgba(8,6,26,${escura})`); }
  if (luz) desenhaLuz(192, 62, luz, verde);
}
const fala = (h, falando) => h === falando && J.t % 16 < 8 ? 1 : 0;
function desenhaCozinha(falando) {      // o cara cozinha no fogao e o Marcelo cuida da panela
  telaInteira('f8_cozinha'); const x = 192, y = 144; g.globalAlpha = .12 + Math.random() * .05; elipse(x, y - 12, 32, 24, '#d88af0'); g.globalAlpha = 1;
  g.save(); g.translate(x, y); g.scale(.46, .46); labareda(0, 3, 26, 8, 9); sprite('tralha', 'panelao', 0, J.t % 9 < 3 ? 1 : 0, 0, 1); g.restore();
  for (let i = 0; i < 9; i++) { const q = (J.t * .6 + i * 13) % 90; g.globalAlpha = .38 * (1 - q / 90); elipse(x + Math.sin((J.t + i * 40) / 16) * 5, y - 27 - q, 3 + q * .07, 2 + q * .04, i % 3 ? '#e0b8ff' : '#fff'); g.globalAlpha = 1; }
  chao8(226, 186); sprite('marcelo', falando ? 'prova' : 'mexe', J.t / 14, 226, 186 + fala('marcelo', falando), -1);
}
const CONVERSA = [['> COMPILAR', 'ERRO NA LINHA 42', '> COM CARINHO', 'ERRO NA LINHA 42'], ['> EM QUAL LINHA DÓI?', '', 'EM TODAS.'], ['> COMPILA PARA MIM?', '', 'ERRO: CORAÇÃO', 'NÃO ENCONTRADO'], ['> MEDO DE QUÊ?', '', 'ELE ESTÁ', 'CHEGANDO...']];
function desenhaCodigoRuim(falando, n) {      // o telao responde ao Matheus; n: a fala de agora
  telaInteira('f8_codigo'); const l = CONVERSA[falando ? n + 1 : 0], fim = falando && n === 2, c = fim ? '#ff5a5a' : '#8cffa8', k = falando ? 9 : J.intro.t / 26 | 0;
  g.globalAlpha = .1; elipse(192, 66, 96, 60, c); g.globalAlpha = 1; l.slice(0, k).forEach((q, i) => texto(q, 130, 53 + i * 11, q[0] === '>' ? '#fff' : c, 1, null)); if (J.t % 30 < 16) k < l.length && ret(130, 53 + k * 11, 5, 7, c); if (fim && J.t % 23 < 4) ret(122, rnd(26, 96), 142, 3, 'rgba(255,48,74,.6)');
  chao8(98, 192); sprite('matheus', falando && n === 1 ? 'pede' : 'fala', 0, 98, 192 + fala('matheus', falando), 1);
  if (!fim) for (let i = 0; i < 4; i++) { const q = (J.t * .7 + i * 24) % 96; g.globalAlpha = 1 - q / 96; coracao(120 + q * .8, 134 - q * .5 + Math.sin(J.t / 10 + i) * 4, 3 + i % 2, '#ff5a8a'); g.globalAlpha = 1; }
}
function desenhaSalao(falando) {      // o Carlão passa o som, e as luzes ja estao girando
  telaInteira('f8_festa'); for (let i = 0; i < 14; i++) { const a = J.t * .012 + i * .9, x = 192 + Math.cos(a) * (60 + i * 12), y = 70 + Math.sin(a * 1.3) * 60; g.globalAlpha = .22; elipse(x, y, 5, 3, ['#ff4ad8', '#46ecff', '#ffd65a'][i % 3]); g.globalAlpha = 1; }
  const x = 176, b = J.t % 28 < 4 ? 1 : 0; chao8(x, 196, 40); for (const d of [-46, 46]) sprite('tralha', 'som', 0, x + d, 194 + b, 1); sprite('carlao', 'toca', J.t / 14, x, 188 + fala('carlao', falando), 1); sprite('tralha', 'cabine', 0, x, 198, 1);
  if (falando) { chao8(290, 196); sprite('valcinei', falando === 'valcinei' ? 'aponta' : 'idle', J.t / 14, 290, 196 + fala('valcinei', falando), -1); }
}
function desenhaLuz(x, y, k, verde = 0) {      // so uma luz: sem rosto, sem corpo
  const C = verde ? ['#1e8c46', '#3cdc6e', '#8cffa8'] : ['#ffb03c', '#ffd65a', '#fff2b0'], b = k * (1 + Math.sin(J.t * .09) * .07); y += Math.sin(J.t * .04) * 4;
  for (const [r, a] of [[150, .07], [105, .09], [66, .12], [40, .18]]) { g.globalAlpha = a; elipse(x, y, Math.round(r * b), Math.round(r * b * .9), C[1]); }
  for (let i = 0; i < 16; i++) { const a = i * .3927 + J.t * .008, l = (i % 2 ? 78 : 52) * b; g.globalAlpha = .3; for (let r = 14; r < l; r += 3) ret(x + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, 2, 2, C[i % 3]); } g.globalAlpha = 1;
  for (const [r, c] of [[15, C[0]], [12, C[1]], [9, C[2]], [6, '#fff']]) elipse(x, y, Math.max(1, Math.round(r * b)), Math.max(1, Math.round(r * b)), c);
}
function todosDePe(poderes, brilho = 1) {
  TURMA.forEach((h, i) => { const [x, y] = LUGAR[h], d = x < 192 ? 1 : -1; chao8(x, y); if (poderes) { g.globalAlpha = .13 * brilho; elipse(x, y - 34, 24, 40, PERS[h].cor); elipse(x, y - 34, 16, 32, PERS[h].cor); g.globalAlpha = 1; } sprite(h, 'idle', (J.t + i * 13) / 14, x, y, d); });
}
const faixa = (l, t, dura, y = 166) => { const q = lim(Math.min(t / 25, (dura - t) / 25), 0, 1); if (q <= 0) return; g.globalAlpha = q * .8; ret(40, y, VW - 80, 34, '#120c22'); g.globalAlpha = q; ret(40, y, VW - 80, 1, '#ffd65a'); ret(40, y + 33, VW - 80, 1, '#ffd65a'); centro(l[0], y + 6, '#fff'); centro(l[1], y + 19, '#ffd65a'); g.globalAlpha = 1; };
// cada um corre do seu jeito, na introducao e na tela inicial: vem(x) diz onde a pessoa esta, m e a moto
function turmaCorre(vem, m, aoVivo = true) {
  const risco = (x, y, c, n = 5) => { for (let i = 0; i < n; i++) ret(x - 14 - (J.t * 7 + i * 23) % 46, y - i * 9 - 3, 16 + i % 3 * 6, 1, c); };
  // Breno vai deitado nas maos dos agentes
  const b = vem(44), pulo = Math.abs(Math.sin(J.t * .22)) * 3; chao8(b, 163, 32); for (let i = 0; i < 6; i++) sprite('agente', (i % 2 ? 'festa' : 'run') + i % 3, J.t / 4 + i, b - 28 + i * 11, 160 + i % 2 * 3); sprite('breno', 'toboga', J.t / 10, b - 9, 150 - pulo);
  // PH desliza nas Crocs, soltando faisca do chao
  const f = vem(98), py = 160 + (J.t % 10 < 5 ? 0 : 1); chao8(f, py, 18); risco(f, py, '#ff8a6a'); sprite('ph', 'ombrada', 0, f, py); for (let i = 0; i < 9; i++) ret(f - 14 - rnd(0, 26), py - rnd(0, 9), rnd(1, 4), 1, sorteia(['#fff2b0', '#ffb03c', '#ff6e4a']));
  // Cassio surfa no Mac
  const m1 = vem(150), sy = 156 + Math.sin(J.t * .14) * 3; chao8(m1, 162, 18); risco(m1, sy, '#78e2ff', 3); sprite('cassio', 'skate', 0, m1, sy); for (let i = 0; i < 5; i++) ret(m1 - 16 - rnd(0, 30), sy + rnd(0, 4), rnd(2, 6), 1, sorteia(CIANO));
  // Gustavo vai a pe mesmo
  const gu = vem(200); chao8(gu, 163, 14); risco(gu, 163, '#e8ff5a', 5); sprite('gustavo', 'run', J.t / 3.4, gu, 163);
  // Dino vai na cadeira da live, puxado pela moto do Gabriel e filmando tudo
  const cd = m - 84; for (let i = 0; i <= 20; i++) ret(cd + 14 + i * 2.6, 146 + Math.sin(i / 20 * 3.14) * 5, 3, 1, '#e8d8b0'); chao8(cd, 162, 16); sprite('dino', 'cadeira', 0, cd, 162 + (J.t % 8 < 4 ? 0 : 1)); if (aoVivo && cd > 24 && cd < VW - 26 && J.t % 40 < 26) { ret(cd - 20, 82, 42, 11, '#ff304a'); texto('AO VIVO', cd - 19, 84, '#fff', 1, null); }
  chao8(m, 162, 30); sprite('moto', 'anda', J.t / 3, m, 162 + (J.t % 6 < 2 ? 1 : 0));
}
const QUADROS = {
  cidade(t) { telaInteira('f8_noite'); for (let i = 0; i < 3; i++) { const x = (J.t * (.5 + i * .2) + i * 150) % 440 - 30; ret(x, 60 + i * 13, 5, 2, '#8a94c0'); if (J.t % 40 < 20) ret(x + 5, 60 + i * 13, 1, 1, '#8cffa8'); } const k = PARTES[J.intro.i].segue ? 0 : lim(1 - t / 60, 0, 1); if (k) { g.globalAlpha = k; ret(0, 0, VW, VH, '#000'); g.globalAlpha = 1; } },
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
  lider() { const f = J.intro.fala, h = f && f.quem[f.i]; desenhaSala({ falando: h }); chao8(192, 208, 17); g.save(); g.translate(192, 208 + fala('valcinei', h)); g.scale(4 / 3, 4 / 3); sprite('valcinei', h === 'valcinei' ? 'aponta' : 'idle', J.t / 14, 0, 0, -1); g.restore(); },      // o time sentado esta desenhado maior: em pe ao lado das mesas, ele acompanha
  cozinha() { const f = J.intro.fala; desenhaCozinha(f && f.quem[f.i]); },
  codigo() { const f = J.intro.fala; desenhaCodigoRuim(f && f.quem[f.i], f ? f.i : 0); },
  festa() { const f = J.intro.fala; desenhaSalao(f && f.quem[f.i]); },
  jaulas(t) {      // a mesma hora em quatro salas: uma jaula cai em cada um
    ONDE_ESTAO.forEach(([h, sala, meio], i) => {
      const x0 = i * 96, x = x0 + 48, q = t - CAI_JAULA[h], z = q < 0 ? -q * 12 : 0; g.save(); g.beginPath(); g.rect(x0, 0, 96, VH); g.clip(); if (sala === 'f8_sala') telaInteira('f8_ataque', x - meio, -8); telaInteira(sala, x - meio); ret(x0, 0, 96, VH, `rgba(60,4,20,${t % 20 < 6 ? .5 : .3})`);
      chao8(x, PISO, 30); g.save(); g.translate(x, PISO - (q >= 0 ? 3 : 0)); if (q >= 0) g.scale(.94, .94); sprite(h, q >= 0 ? 'preso' : t < 24 ? 'idle' : 'dor', J.t / 14, 0, 0, 1); g.restore(); if (z < 260) sprite('tralha', 'jaula', 0, x + (q >= 0 && q < 12 ? (q % 4 < 2 ? 1 : -1) : 0), PISO + 2 - z, 1); if (q > 8) { sprite('tralha', 'cadeado', 0, x, PISO - 30, 1); const n = PERS[h].nome; texto(n, x - larg(n) / 2, 60, PERS[h].cor); }
      g.restore(); if (i) ret(x0 - 1, 0, 2, VH, '#ffd65a');
    });
  },
  celas(t) {      // quatro jaulas no escuro, cada uma recebe a sua luz
    ret(0, 0, VW, VH, '#0a0716'); telaInteira('f8_ruina', 0, -20); ret(0, 0, VW, VH, 'rgba(8,5,20,.8)');
    CATIVOS.forEach((h, i) => { const x = 60 + i * 88, y = 158, k = lim((t - ACENDE[h]) / 24, 0, 1), c = PERS[h].cor; if (k) { for (let j = 0; j < y; j += 3) { g.globalAlpha = .2 * k; const w = 8 + j * .15; ret(x - w, j, w * 2, 3, '#ffe9a0'); } for (const [r, a] of [[44, .12], [30, .2]]) { g.globalAlpha = a * k; elipse(x, y - 42, r, r * 1.35 | 0, c); } g.globalAlpha = 1; }
      chao8(x, y, 34); g.save(); g.translate(x, y - 3); g.scale(.94, .94); sprite(h, 'preso', 0, 0, 0, 1); g.restore(); if (!k) { g.globalAlpha = .55; ret(x - 34, y - 96, 68, 98, '#080514'); g.globalAlpha = 1; } sprite('tralha', 'jaula', 0, x, y + 2, 1); sprite('tralha', 'cadeado', 0, x, y - 30, 1); const n = PERS[h].nome; if (k === 1) texto(n, x - larg(n) / 2, 46, c); });
  },
  captura(t) {      // drones passam pela cidade em chamas levando as jaulas
    g.save(); g.translate(0, -26); telaInteira('f8_ataque'); cenario('f8_ataque', 0, 206, VW, 8, 0, 206, VW, 40); g.restore(); ret(0, 0, VW, VH, 'rgba(20,4,24,.35)');
    CATIVOS.forEach((h, i) => { const x = -70 + (t - i * 44) * 2.3, y = 130 + i % 2 * 12 + Math.sin(J.t * .07 + i) * 4; if (x < -70 || x > VW + 70) return; for (const d of [-16, 16]) for (let k = 0; k < 14; k++) ret(x + d * (1 - k / 28), y - 92 - k, 1, 1, '#8a94a8'); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.sin(J.t * .06 + i) * .05); g.save(); g.scale(.94, .94); sprite(h, 'preso', 0, 0, -3, 1); g.restore(); sprite('tralha', 'jaula', 0, 0, 0, 1); g.restore(); sprite('drone', 'walk', J.t / 4, x, y - 78, 1);
      const n = PERS[h].nome, w = larg(n) + 8; if (x > 20 && x < VW - 20) { ret(x - w / 2, y + 4, w, 11, 'rgba(16,8,26,.8)'); texto(n, x - w / 2 + 4, y + 6, PERS[h].cor); } });
  },
  queda(t) { desenhaRuina({ escura: .3 }); caidos(-999); const k = lim(1 - (t - 30) / 60, 0, 1); if (k) { g.globalAlpha = k; ret(0, 0, VW, VH, '#1a1018'); g.globalAlpha = 1; } },
  chao() { desenhaRuina({ escura: .3 }); caidos(-999); },
  chegada(t) {      // ela desce do ceu, entra pelo rombo e acorda todos
    const k = lim((t - 20) / 100, 0, 1), s = 1 - (1 - k) ** 2; if (t < 20) desenhaRuina({ escura: .3 }); else desenhaRuina({ escura: .3 - s * .2, luz: .15 + s * .85, ly: -30 + s * 92 });
    if (k === 1) { g.globalAlpha = .1; for (let i = 0; i < TURMA.length; i++) { g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(186, 70); g.lineTo(198, 70); g.lineTo(LUGAR[TURMA[i]][0] + 24, LUGAR[TURMA[i]][1]); g.lineTo(LUGAR[TURMA[i]][0] - 24, LUGAR[TURMA[i]][1]); g.fill(); } g.globalAlpha = 1; }
    caidos(t, s);
  },
  luz() { desenhaRuina({ escura: .08, luz: 1 }); todosDePe(); },
  juntos() { const f = J.intro.fala; desenhaRuina({ escura: .08, luz: 1, verde: f && f.i > 1 && J.t % 23 < 5 }); todosDePe(true); },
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
    if (p.quem === 'marcelo') { for (let i = 0; i < 12; i++) { const x = 28 + (i * 67) % 330; if (Math.abs(x - 192) > 44) sprite('tralha', i % 3 ? 'cara' : 'prato', 0, x, 160 - (J.t * (.8 + i % 3 * .3) + i * 37) % 150); } }
    if (p.quem === 'matheus') for (let i = 0; i < 20; i++) { const x = 22 + (i * 61) % 340; if (Math.abs(x - 192) > 30) coracao(x + Math.sin(J.t / 14 + i) * 5, 160 - (J.t * (.8 + i % 3 * .4) + i * 37) % 150, 3 + i % 4, i % 3 ? '#ff5a8a' : '#fff'); }
    if (p.quem === 'carlao') { for (let i = 0; i < 24; i++) { const h = 14 + Math.abs(Math.sin(J.t * .11 + i * .9)) * 70; for (let j = 0; j < h; j += 6) { const x = i < 12 ? 12 + i * 10 : 256 + (i - 12) * 10; ret(x, 156 - j, 8, 4, j > 60 ? '#ff4ad8' : j > 40 ? '#ffd65a' : '#46ecff'); } } for (const x of [128, 256]) { g.save(); g.translate(x, 160); g.scale(1.4, 1.4); sprite('tralha', 'som', 0, 0, J.t % 28 < 4 ? 1 : 0, 1); g.restore(); } }
    if (p.quem === 'valcinei') for (let i = 0; i < 10; i++) { const x = i < 5 ? 14 + i * 28 : 258 + (i - 5) * 28; desenhaFa({ x, y: 158, dir: i < 5 ? 1 : -1, quem: 'abcd'[i % 4], est: 'festa', t: J.t + i * 5, bandeira: i % 3 === 1 }); }
    if (p.quem === 'ph') { for (let i = 0; i < 25; i++) { const d = (i - 12) * 6, u = (J.t * 2.6 + i * 31) % 130; g.globalAlpha = (1 - u / 130) * .8; ret(192 + d + Math.sin(J.t / 7 + i) * 2, 146 - u, 3, 34 - Math.abs(d) * .3, COR_AURA[i % 4]); } g.globalAlpha = 1; }
    chao8(192, 158, 22); g.save(); g.translate(192, 158); g.scale(1.75, 1.75); sprite(p.quem, an, q, 0, p.quem === 'carlao' ? -8 : 0, 1); if (p.quem === 'carlao') sprite('tralha', 'cabine', 0, 0, 2, 1); g.restore();
    const e = lim(t / 12, 0, 1), w = VW * e; ret(0, 168, w, 40, 'rgba(10,6,20,.88)'); ret(0, 168, w, 2, c); ret(VW - w, 206, w, 2, c); if (e === 1) { texto(PERS[p.quem].nome, 14, 14, c, 3); centro(p.titulo, 174, c, 2); centro(p.sub, 194, '#fff'); }
  },
  corre(t) {
    const h = Math.round(t * .5); cenario('f1_fundo', 300 + h, 0, VW, 146, 0, 0); const w = 600; for (let x = -(t * 3 % w); x < VW; x += w) cenario('f1_piso', 0, 0, w, 80, x, 136); ret(0, 0, VW, VH, 'rgba(40,8,30,.3)');
    turmaCorre(x => x - Math.max(0, 300 - t * 5), 338 - Math.max(0, 420 - t * 6));
    const k = lim((t - 215) / 35, 0, 1); if (k) { g.globalAlpha = k; ret(0, 0, VW, VH, '#fff'); g.globalAlpha = 1; }
  },
};
function desenhaIntro() {
  const I = J.intro, p = PARTES[I.i], tr = OPC.tremor ? J.tremor : 0; if (!I.demo) J.cam = 0; g.save(); if (tr && !I.demo) g.translate(Math.round(rnd(-tr, tr) * .5), Math.round(rnd(-tr, tr) * .5)); QUADROS[p.cena](I.t, p);
  if (p.cena !== 'quadro') for (const a of J.aneis) desenhaAnel(a); if (p.cena !== 'quadro') for (const q of J.part) desenhaParticula(q); g.restore();
  if (J.clarao > 0) { g.globalAlpha = J.clarao / 20; ret(0, 0, VW, VH, '#fff'); g.globalAlpha = 1; J.clarao--; }
  if (p.texto) faixa(p.texto, I.t, p.dura, p.alto ? 6 : 166); if (I.fala) desenhaFala(I.fala); if (J.t > 60 && J.t % 80 < 56) { const s = I.fala ? 'ENTER: SEGUIR · ESC: MENU' : 'ESC: MENU'; texto(s, VW - 6 - larg(s), 207, '#c8b8d0'); }
}
function desenhaAbre() {      // a primeira tecla tambem libera o som no navegador
  ret(0, 0, VW, VH, '#0c0814'); for (let i = 0; i < 40; i++) { const v = 1 + i * 37 % 5 * .4, x = i * 53 % VW, y0 = (J.t * v + i * 61) % 300 - 60; for (let j = 0; j < 8; j++) ret(x, y0 - j * 7, 1 + (i + j) % 3, 4, j ? j < 3 ? '#1e6e46' : '#123a28' : '#3cdc6e'); }
  logo(58); centro('OS QUEBRADORES DE CÓDIGOS', 116, '#ffd65a', 2); if (J.t % 60 < 42) centro('APERTE ENTER OU CLIQUE PARA COMEÇAR', 156, '#fff');
}
function passoAbre() { if (['start', 'soco', 'pulo', 'chute', 'especial', 'pausa'].some(b => Entrada.quer(b))) { Som.acorda(); Som.toca('vai'); comecaIntro(); } }
tela.addEventListener('click', () => { if (J.cena === 'abre' || J.cena === 'intro') Entrada.aperta('start'); });
