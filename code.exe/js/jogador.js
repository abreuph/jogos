// Os seis herois: movimento, golpes, combos, arremessos e especiais.
'use strict';
/* t: duracao de cada quadro | bate: quadros que acertam | alc: alcance | S/C/L: proximo golpe por botao */
const GOLPES = {
  // ---- PH (js/ph.js). serie: um acerto por quadro | corta: quadro a partir do qual o proximo golpe entra
  jab:       { anim: 'jab',       t: [3, 5, 5],       bate: [1], alc: 35, dano: 6,  emp: .6, atordoa: 22, peso: 8,  S: 'direto', C: 'joelho' },
  direto:    { anim: 'direto',    t: [4, 6, 7],       bate: [1], alc: 38, dano: 8,  emp: .8, atordoa: 26, peso: 10, av: 1, S: 'rajada', C: 'golaco', L: 'ciranda' },
  rajada:    { anim: 'rajada',    t: [2, 4, 4, 4, 4, 4, 4, 5], bate: [1, 2, 3, 4, 5, 6], alc: 38, dano: 4, emp: .35, atordoa: 26, peso: 5, serie: true, corta: 5, S: 'gancho', C: 'golaco', L: 'ciranda' },
  gancho:    { anim: 'gancho',    t: [5, 14, 16],     bate: [1], alc: 33, dano: 15, emp: 1.4, sobe: 5.4, cai: true, peso: 44, av: 1.2, alt: 70, forte: true, fogo: true, urubu: true },
  chute:     { anim: 'chute',     t: [6, 7, 7, 7, 7, 9, 6], corta: 2, bate: [1], alc: 42, dano: 9,  emp: .7, atordoa: 30, peso: 12, sola: true, S: 'gancho', C: 'embaixa', L: 'crocada' },
  embaixa:   { anim: 'joelho',    t: [4, 9],          bate: [1], alc: 28, dano: 10, emp: .6, atordoa: 26, peso: 16, av: 1.2, embaixa: true, urubu: true },
  joelho:    { anim: 'joelho',    t: [4, 8],          bate: [1], alc: 28, dano: 10, emp: .4, atordoa: 30, peso: 16, av: 1.4, S: 'gancho', C: 'giratorio', L: 'crocada' },
  giratorio: { anim: 'giratorio', t: [4, 5, 5, 6, 7], bate: [1, 2, 3], alc: 38, dano: 7, emp: 2.6, sobe: 2.6, cai: true, peso: 14, roda: true, forte: true, urubu: true },
  crocada:   { anim: 'crocs',     t: [4, 5, 8, 6],    bate: [2], alc: 38, dano: 18, emp: 4.4, sobe: 2.4, cai: true, peso: 34, av: 1.4, forte: true, urubu: true },
  golaco:    { anim: 'golaco',    t: [2, 9, 6, 10],   bate: [], corta: 9, gol: true, urubu: true },
  ciranda:   { anim: 'ciranda',   t: [4, 16],         bate: [], corta: 9, ciranda: true, urubu: true },
  ombrada:   { anim: 'ombrada',   t: [20],            bate: [0], alc: 24, dano: 14, emp: 4,  sobe: 2.4, cai: true, peso: 30, corre: 3.4, forte: true },
  // ---- Gabriel: gira o capacete pela alca e agarra. cap: usa o capacete (sem ele perde 30% do dano)
  g_soco1:    { anim: 'soco1',    t: [5, 6, 6],             bate: [1], alc: 40, dano: 9, emp: .8, atordoa: 26, peso: 12, av: .5, acha: true, S: 'g_soco2', C: 'g_agarra' },
  g_soco2:    { anim: 'soco2',    t: [5, 6, 7],             bate: [1], alc: 42, dano: 11, emp: .7, atordoa: 32, peso: 14, av: .9, alt: 62, acha: true, S: 'g_moinho', C: 'g_lariat', L: 'g_boliche' },
  g_moinho:   { anim: 'moinho',   t: [4, 4, 4, 4, 4, 4, 4], bate: [1, 2, 3, 4, 5, 6], alc: 40, dano: 4, emp: .5, atordoa: 24, peso: 6, roda: true, anda: .9, alt: 66, cap: true, S: 'g_marreta', C: 'g_agarra' },
  g_marreta:  { anim: 'marreta',  t: [8, 6, 13],            bate: [1], alc: 44, dano: 22, emp: 1.2, sobe: 4, cai: true, peso: 46, av: .8, cap: true, forte: true, chao: true, alt: 66 },
  g_lariat:   { anim: 'lariat',   t: [4, 7, 7, 8],          bate: [1, 2], alc: 36, dano: 13, emp: 2.4, sobe: 3.4, cai: true, peso: 26, av: 1.6, roda: true, forte: true },
  g_gravata:  { anim: 'lariat_c', t: [22],                  bate: [0], alc: 32, dano: 17, emp: 3.4, sobe: 4, cai: true, peso: 36, corre: 3.1, forte: true },
  g_carrinho: { anim: 'carrinho', t: [26],                  bate: [0], alc: 28, dano: 13, emp: 1.2, sobe: 3.4, cai: true, peso: 30, corre: 3.9, alt: 24, forte: true },
  g_agarra:   { anim: 'agarra',   t: [4, 8, 9],             bate: [1], alc: 26, dano: 8, emp: 1, atordoa: 20, peso: 14, av: 1.6, agarra: true },
  g_boliche:  { anim: 'boliche',  t: [5, 6, 9],             bate: [1], alc: 30, dano: 8, emp: 2, sobe: 2, cai: true, peso: 20, solta: true, forte: true },
  // ---- Cassio: luta com o Mac. bola: abre o Mac e solta uma bola de energia (o numero e o tamanho) | multi: varios acertos so para a frente
  c_tapa:    { anim: 'tapa',   t: [4, 5, 5],              bate: [1], alc: 43, dano: 8, emp: .7, atordoa: 22, peso: 9, S: 'c_quina', C: 'c_bola' },
  c_quina:   { anim: 'quina',  t: [3, 6, 6],              bate: [1], alc: 49, dano: 8, emp: .5, atordoa: 26, peso: 10, av: 1.4, S: 'c_morde', C: 'c_bolao', L: 'c_parede' },
  c_morde:   { anim: 'morde',  t: [5, 7, 6],              bate: [1], alc: 44, dano: 12, emp: .3, atordoa: 40, peso: 14, av: .8, S: 'c_tela', C: 'c_bolao', L: 'c_parede' },
  c_tela:    { anim: 'tela',   t: [6, 5, 5, 5, 5, 9],     bate: [1, 2, 3, 4], alc: 84, dano: 6, emp: .7, atordoa: 24, peso: 12, multi: true, forte: true, tela: true },
  c_bola:    { anim: 'bola',   t: [4, 10, 6, 5],          bate: [], bola: 7, S: 'c_quina', C: 'c_bola' },
  c_bolao:   { anim: 'bola',   t: [3, 13, 8, 9],          bate: [], bola: 13 },
  c_parede:  { anim: 'parede', t: [5, 8, 8],              bate: [1], alc: 34, dano: 9, emp: 3, sobe: 2.6, cai: true, peso: 34, parede: true, forte: true },
  // ---- Breno: soca pouco e manda os agentes. ordem: o que a equipe faz
  b_barriga: { anim: 'barriga', t: [5, 6, 5],  bate: [1], alc: 29, dano: 9, emp: .9, atordoa: 30, peso: 13, av: .5, S: 'b_punho', C: 'b_lanca' },
  b_punho:   { anim: 'soco',    t: [4, 8, 5],  bate: [1], alc: 34, dano: 5, emp: .4, atordoa: 34, peso: 11, ordem: 'punho', S: 'b_manda', C: 'b_lanca', L: 'b_abraco' },
  b_manda:   { anim: 'comando', t: [4, 8, 7],  bate: [1], alc: 30, dano: 5, emp: .3, atordoa: 38, peso: 10, ordem: 'um', S: 'b_todos', C: 'b_lanca', L: 'b_abraco' },
  b_todos:   { anim: 'todos',   t: [8, 9, 12], bate: [1], alc: 32, dano: 10, emp: 2.4, sobe: 3, cai: true, peso: 30, forte: true, ordem: 'todos' },
  b_lanca:   { anim: 'lanca',   t: [6, 8, 9],  bate: [1], alc: 30, dano: 8, emp: .4, sobe: 5, cai: true, peso: 36, alt: 66, forte: true, ordem: 'lanca' },
  b_abraco:  { anim: 'todos',   t: [6, 9, 9],  bate: [], alc: 0, dano: 0, ordem: 'abraco' },
  b_aponta:  { anim: 'comando', t: [3, 9, 6],  bate: [], alc: 0, dano: 0, S: 'b_punho' },
  b_trem:    { anim: 'ombrada', t: [28],       bate: [0], alc: 54, dano: 14, emp: 4.4, sobe: 2.8, cai: true, peso: 34, corre: 3.6, carrega: 'trem', forte: true },
  b_toboga:  { anim: 'toboga',  t: [5, 5, 5, 5, 5, 5, 5], bate: [0, 1, 2, 3, 4, 5, 6], alc: 34, dano: 7, emp: 2.4, sobe: 3.8, cai: true, peso: 26, corre: 4.4, carrega: 'toboga', multi: true, forte: true },
  // ---- Dino: streamer. grito: onda de som | joinha: like gigante | larga: mic drop | danca: contagia quem esta perto | cadeira: no fim ela segue sozinha
  d_mic:     { anim: 'mic',    t: [5, 6, 5],   bate: [1], alc: 37, dano: 8, emp: .7, atordoa: 24, peso: 10, av: .6, S: 'd_selfie', C: 'd_grito' },
  d_selfie:  { anim: 'selfie', t: [4, 7, 6],   bate: [1], alc: 58, dano: 8, emp: .8, atordoa: 28, peso: 11, av: .4, S: 'd_tripe', C: 'd_like', L: 'd_danca' },
  d_tripe:   { anim: 'giro',   t: [4, 9, 6],   bate: [1], alc: 40, dano: 11, emp: .5, atordoa: 36, peso: 14, av: 1, roda: true, S: 'd_drop', C: 'd_like', L: 'd_danca' },
  d_drop:    { anim: 'solta',  t: [6, 20, 12], bate: [], corta: 9, larga: true },
  d_grito:   { anim: 'grito',  t: [5, 13, 6],  bate: [], grito: 1, corta: 1, S: 'd_selfie', C: 'd_grito2' },
  d_grito2:  { anim: 'grito',  t: [6, 20, 9],  bate: [], grito: 2, corta: 9 },
  d_like:    { anim: 'like',   t: [5, 16, 7],  bate: [], joinha: true, corta: 9 },
  d_danca:   { anim: 'danca',  t: [10, 10, 10, 10, 10, 10], bate: [], danca: true, corta: 9 },
  d_cadeira: { anim: 'cadeira', t: [30],       bate: [0], alc: 30, dano: 14, emp: 3.4, sobe: 3, cai: true, peso: 32, corre: 4, cadeira: true, solta1: 0, forte: true },
  d_giro:    { anim: 'giro',   t: [4, 5, 5, 5, 5, 6], bate: [1, 2, 3, 4], alc: 40, dano: 6, emp: 1.4, atordoa: 26, peso: 16, corre: 2.2, roda: true, multi: true, forte: true },
  // ---- Gustavo: triatleta. nada: bracadas que avancam | onda: solta uma onda de agua | largada: agacha e dispara | pneu: solta a roda da bike
  t_soco:    { anim: 'soco',    t: [3, 5, 4],     bate: [1], alc: 36, dano: 7, emp: .6, atordoa: 24, peso: 9, av: .8, S: 't_crawl', C: 't_joelho' },
  t_crawl:   { anim: 'crawl',   t: [5, 6, 5],     bate: [1], alc: 39, dano: 9, emp: .7, atordoa: 28, peso: 12, av: 1.2, alt: 66, S: 't_nado', C: 't_tiro', L: 't_roda' },
  t_nado:    { anim: 'bracada', t: [4, 4, 4, 4, 4, 4, 5], bate: [1, 3, 5], alc: 40, dano: 6, emp: .7, atordoa: 28, peso: 8, serie: true, nada: true, corta: 4, alt: 66, S: 't_borbo', C: 't_tiro', L: 't_roda' },
  t_borbo:   { anim: 'borbo',   t: [9, 8, 13],    bate: [1], alc: 40, dano: 15, emp: 1.6, sobe: 4.4, cai: true, peso: 42, av: .6, alt: 66, forte: true, onda: true },
  t_joelho:  { anim: 'joelho',  t: [4, 7, 5],     bate: [1], alc: 29, dano: 10, emp: .5, atordoa: 30, peso: 15, av: 2, S: 't_crawl', C: 't_chute' },
  t_chute:   { anim: 'chute',   t: [4, 8, 5],     bate: [1], alc: 45, dano: 11, emp: .7, atordoa: 32, peso: 14, av: .8, S: 't_nado', C: 't_serra' },
  t_serra:   { anim: 'serra',   t: [4, 5, 4, 5, 4, 5, 4, 9], bate: [1, 3, 5, 7], alc: 45, dano: 6, emp: .5, atordoa: 26, peso: 12, multi: true, forte: true },
  t_tiro:    { anim: 'tiro',    t: [13, 17, 8],   bate: [1], alc: 26, dano: 17, emp: 3.4, sobe: 3.4, cai: true, peso: 38, forte: true, largada: true, corta: 9 },
  t_roda:    { anim: 'garrafa', t: [5, 9, 8],     bate: [], alc: 0, dano: 0, pneu: true, corta: 9 },
  t_bike:    { anim: 'bike',    t: [34],          bate: [0], alc: 35, dano: 15, emp: 3.8, sobe: 3.2, cai: true, peso: 34, corre: 4.7, bike: true, forte: true },
  t_merg:    { anim: 'mergulho', t: [22],         bate: [0], alc: 36, dano: 13, emp: 2.6, sobe: 3, cai: true, peso: 28, corre: 4.6, mergulha: true, forte: true },
  c_skate:   { anim: 'skate',  t: [30],                   bate: [0], alc: 25, dano: 13, emp: 2.6, sobe: 3.6, cai: true, peso: 28, corre: 4.1, forte: true },
};
const NOMES_PH = { 'SSSS': 'URUBU RUBRO-NEGRO', 'SCS': 'ELEVADOR', 'SCC': 'FURACÃO', 'SCL': 'CROCADA NA CARA', 'CS': 'LANÇADOR', 'CL': 'CROCADA NA CARA' };

const NOMES_G = { 'SSSS': 'TESTE REPROVADO', 'SSC': 'GRAVATA', 'SSL': 'BOLICHE' };
const NOMES_C = { 'SSSS': 'TELA AZUL', 'SSC': 'SUPERBOLA', 'SSSC': 'SUPERBOLA', 'SSL': 'FIREWALL', 'SSSL': 'FIREWALL' };
const NOMES_B = { 'SSSS': 'DEPLOY!', 'SSC': 'ELEVA-AGENTE', 'SC': 'ELEVA-AGENTE', 'SSSC': 'ELEVA-AGENTE' };
const NOMES_D = { 'SSSS': 'MIC DROP', 'SSC': 'SUPER LIKE', 'SSSC': 'SUPER LIKE', 'SSL': 'DANCINHA VIRAL', 'SSSL': 'DANCINHA VIRAL' };
const NOMES_T = { 'SSSS': 'TSUNAMI', 'SSC': 'TIRO DE LARGADA', 'SSSC': 'TIRO DE LARGADA', 'CCC': 'SUBIDA DA SERRA' };
const PERS = {
  ph: { nome: 'PH', vel: [1.45, 2.7], hp: 100, arma: 2, ini: { S: 'jab', C: 'chute', R: 'ombrada' }, nomes: NOMES_PH, icone: {}, rosto: 'rosto',
    cor: '#ff5a3c', sprArma: 'oculos', resumo: ['BOXE, FUTEBOL E CROCS:', 'FAZ GOLAÇO E FARMA', 'AURA'], barras: [3, 5, 4],
    semArma: 'O OLHO ESTÁ ESFRIANDO', furia: 'FÚRIA RUBRO-NEGRA!',
    cmd: [['J / K', 'SOCO / CHUTES DE CROCS QUE EXPLODEM'], ['L', 'LASER PELO OLHO'], ['I', 'FARMAR AURA ATÉ EXPLODIR TUDO'], ['U', 'FÚRIA']],
    combos: [['J J J J', 'RAJADA E ATAQUE DO URUBU'], ['J J K', 'GOLAÇO (A BOLA FAZ TABELA)'], ['J J L', 'CIRANDA DE CROCS'], ['J K J / J K K', 'ELEVADOR / FURACÃO'], ['K K', 'EMBAIXADINHA COM O ROBÔ'], ['K L', 'CROCADA NA CARA'], ['CORRER + J / K', 'OMBRADA / VOADORA'], ['PULO + J / K', 'MERGULHO / BICICLETA']],
    poder: { soco: ['SOQUEIRA DE TITÂNIO', 'MÃOS +40% · O GANCHO SOLTA ONDA DE CHOQUE'], crocs: ['CROCS TURBO', 'EM CHAMAS: AS CROCS EXPLODEM MAIS FORTE'], lente: ['LENTE DE RUBI', 'LASER DUPLO E AURA MAIS FORTE E CARREGA ANTES'] } },
  gabriel: { nome: 'GABRIEL', vel: [1.25, 2.45], hp: 125, arma: 1, ini: { S: 'g_soco1', C: 'g_agarra', R: 'g_carrinho' }, nomes: NOMES_G, icone: { crocs: 'carbono', lente: 'nitro' }, rosto: 'rosto_g',
    cor: '#fe8310', sprArma: 'capacete', resumo: ['TESTADOR QA: ACHA O BUG NO', 'SOCO, CAPACETE EM CHAMAS', 'E MOTO'], barras: [5, 3, 4],
    semArma: 'CADÊ MEU CAPACETE?', furia: 'BORRACHÃO!',
    cmd: [['J / K', 'SOCO QUE ACHA O BUG / AGARRAR'], ['L', 'CABEÇADA-FOGUETE'], ['I', 'MOTO: TRAVA E EXPLODE NO FIM'], ['NA MOTO: J / K', 'EMPINAR / CAVALO DE PAU'], ['U', 'BORRACHÃO']],
    combos: [['J J J J', 'CAPACETE EM CHAMAS: EXPLODE O BUG'], ['J J K / J J L', 'GRAVATA / BOLICHE'], ['AGARROU: J J J', 'TRÊS TESTADAS'], ['AGARROU: K', 'BALÃO PARA TRÁS'], ['AGARROU: FRENTE+K', 'ARREMESSAR O ROBÔ'], ['AGARROU: L', 'PILÃO GIRATÓRIO'], ['CORRER + J / K', 'CARRINHO / GRAVATA'], ['PULO + J / K', 'HÉLICE / PEIXINHO']],
    poder: { soco: ['LUVA DE AÇO', 'GOLPES +40% · A MARRETADA RACHA O CHÃO'], crocs: ['CAPACETE DE CARBONO', 'FOGUETE MAIS LONGO E BOLICHE EM CHAMAS'], lente: ['NITRO', 'MOTO MAIS RÁPIDA, DURA MAIS E DEIXA FOGO'] } },
  cassio: { nome: 'CARSIO', vel: [1.4, 2.7], hp: 90, arma: 2, ini: { S: 'c_tapa', C: 'c_bola', R: 'c_skate' }, nomes: NOMES_C, icone: { soco: 'capa', crocs: 'virus', lente: 'chip' }, rosto: 'rosto',
    cor: '#3cdc6e', sprArma: 'pendrive', resumo: ['HACKER: SOLTA ENERGIA', 'DO MAC, HACKEIA ROBÔS', 'E EXPLODE A TELA'], barras: [3, 4, 5],
    semArma: 'PENDRIVE CARREGANDO', furia: 'CTRL+C CTRL+V!',
    cmd: [['J / K', 'BATER COM O MAC / BOLA DE ENERGIA'], ['L', 'PENDRIVE: HACKEIA O ROBÔ'], ['I', 'PROGRAMAR: EXPLODE A TELA'], ['U', 'CTRL+C CTRL+V']],
    combos: [['J J J J', 'TELA AZUL'], ['J J K', 'SUPERBOLA (ATRAVESSA TODOS)'], ['J J L', 'FIREWALL (BARRA TIROS)'], ['K K K', 'RAJADA DE BOLAS'], ['CORRER + J / K', 'SURFE NO MAC / SUPERBOLA'], ['PULO + J', 'COOLER TURBO (FLUTUA)'], ['PULO + K', 'SOLTAR UM BUG']],
    poder: { soco: ['CAPA DE TITÂNIO', 'MAC +40% · O FIREWALL DURA MAIS'], crocs: ['VÍRUS', 'HACKEIA QUALQUER ROBÔ, POR MAIS TEMPO'], lente: ['CHIP M9', 'PROGRAMA MAIS FORTE E GASTA MENOS'] } },
  breno: { nome: 'BRENO', vel: [1.35, 2.55], hp: 115, arma: 2, ini: { S: 'b_barriga', C: 'b_aponta', R: 'b_trem' }, nomes: NOMES_B, icone: { soco: 'modelo', crocs: 'agente4', lente: 'contexto' }, rosto: 'rosto',
    cor: '#46d08a', sprArma: 'agentinho', resumo: ['CHEFE DE EQUIPE: LUTA COM', 'MINI AGENTES E CHAMA', 'UM ENXAME'], barras: [3, 3, 5],
    semArma: 'SENTINELA CARREGANDO', furia: 'AGENTES, UNIDOS!',
    cmd: [['J / K', 'BARRIGADA / AGENTE QUE DÁ CHOQUE'], ['L', 'AGENTE SENTINELA: ATIRA'], ['I', 'ENXAME: TRAVA E ELIMINA TODOS'], ['U', 'AGENTE GIGANTE']],
    combos: [['J J J J', 'BARRIGA, FOGUETE E DEPLOY'], ['J J K', 'AGENTES JOGAM PARA CIMA'], ['J J L', 'ABRAÇO COLETIVO'], ['CORRER + J', 'TREM DE AGENTES'], ['CORRER + K', 'TOBOGÃ DE BARRIGA'], ['PULO + J', 'CHUVA DE AGENTES'], ['PULO + K', 'BARRIGADA DO ALTO']],
    poder: { soco: ['MODELO TURBO', 'BARRIGADA E AGENTES +40%'], crocs: ['SENTINELA TURBO', 'ATIRA MAIS RÁPIDO E DURA MAIS'], lente: ['CONTEXTO GIGANTE', 'ENXAME MAIOR, MAIS FORTE E CARREGA ANTES'] } },
  dino: { nome: 'DINO', vel: [1.4, 2.65], hp: 105, arma: 2, ini: { S: 'd_mic', C: 'd_grito', R: 'd_cadeira' }, nomes: NOMES_D, icone: { soco: 'micouro', crocs: 'flashpro', lente: 'fibra' }, rosto: 'rosto',
    cor: '#a970ff', sprArma: 'celular', resumo: ['STREAMER: MAIS PÚBLICO, MAIS', 'FORÇA. ABRE A LIVE E', 'VIRALIZA'], barras: [3, 4, 4],
    semArma: 'BATERIA CARREGANDO', furia: 'RAID! VAI, CHAT!',
    cmd: [['J / K', 'MICROFONADA / GRITO NO MICROFONE'], ['L', 'FLASH: PRENDE O ROBÔ NA FOTO'], ['I', 'AO VIVO: O CHAT ACABA COM TODOS'], ['U', 'RAID DE EMOTES']],
    combos: [['J J J J', 'MIC DROP'], ['J J K', 'SUPER LIKE'], ['J J L', 'DANCINHA VIRAL (ELES DANÇAM)'], ['K K', 'GRITO FORTE (DERRUBA TIROS)'], ['CORRER + J', 'CORRIDA DE CADEIRA'], ['CORRER + K', 'GIRO DO PAU DE SELFIE'], ['PULO + J', 'UNBOXING'], ['PULO + K', 'PISÃO NO INSCREVA-SE']],
    poder: { soco: ['MICROFONE DE OURO', 'GOLPES +40% · O MIC DROP SOLTA UMA ONDA'], crocs: ['FLASH PROFISSIONAL', 'PEGA MAIS LONGE E A FOTO DURA MAIS'], lente: ['FIBRA ÓTICA', 'LIVE MAIS FORTE E CARREGA ANTES'] } },
  gustavo: { nome: 'GUSTAVO', vel: [1.5, 2.85], hp: 100, arma: 2, ini: { S: 't_soco', C: 't_joelho', R: 't_bike' }, nomes: NOMES_T, icone: { soco: 'palmar', crocs: 'isotonico', lente: 'tenis' }, rosto: 'rosto',
    cor: '#38b0ff', sprArma: 'garrafinha', resumo: ['TRIATLETA: NADA, PEDALA,', 'CORRE E VIRA UM', 'CICLONE'], barras: [3, 5, 4],
    semArma: 'ENCHENDO A GARRAFINHA', furia: 'CONTRA-RELÓGIO!',
    cmd: [['J / K', 'BRAÇADAS DE NADO / JOELHO E CHUTES'], ['L', 'GARRAFINHA: A POÇA FAZ ESCORREGAR'], ['I', 'CICLONE: CORRE ATÉ VIRAR VENTO'], ['U', 'CONTRA-RELÓGIO']],
    combos: [['J J J J', 'BRAÇADAS E TSUNAMI'], ['J J K', 'TIRO DE LARGADA'], ['J J L', 'RODA DA BIKE (VAI E VOLTA)'], ['K K K', 'SUBIDA DA SERRA'], ['CORRER + J', 'ATROPELAR DE BIKE'], ['CORRER + K', 'MERGULHO DE LARGADA'], ['PULO + J', 'NADAR NO AR'], ['PULO + K', 'SALTO BOMBA']],
    poder: { soco: ['PALMAR DE NATAÇÃO', 'GOLPES +40% · A ONDA FICA MAIOR'], crocs: ['ISOTÔNICO TURBO', 'POÇA MAIOR E A GARRAFA ENCHE MAIS RÁPIDO'], lente: ['TÊNIS DE CARBONO', 'CICLONE MAIS FORTE E CARREGA ANTES'] } },
};
// o que cada heroi faz nos botoes de especial (I) e de arma (L)
const ACOES = { ph: { laser: () => farmaAura(), crocs: () => jogaCrocs() }, gabriel: { laser: () => chamaMoto(), crocs: () => foguete() }, cassio: { laser: () => programa(), crocs: () => jogaCrocs() }, breno: { laser: () => enxame(), crocs: () => jogaCrocs() }, dino: { laser: () => abreLive(), crocs: () => jogaCrocs() }, gustavo: { laser: () => abreCiclone(), crocs: () => jogaCrocs() } };
// quem chegou depois (Marcelo, Matheus, Carlao, Valcinei) se apresenta aqui, cada um no seu arquivo: { proj, atualiza, golpe, ar, noAr, cai, arma, projeta, desenhaProj, estados, corrida, furia, especial, hud, quadro, tela, trava, festa }
const NOVOS = {}, novo = P => NOVOS[P.pers] || {}, donoNovo = tipo => Object.keys(NOVOS).find(h => NOVOS[h].proj.includes(tipo));
const EM_ESPECIAL = ['furia', 'moto', 'assobia', 'balao', 'pilao', 'foguete', 'programa', 'clona', 'aura', 'motofim', 'enxame', 'funde', 'embaixa', 'live', 'raid', 'ciclone', 'pelotao'];      // nada acerta quem esta num destes
function chegaHeroi(h, ficha, golpes, n) { PERS[h] = ficha; Object.assign(GOLPES, golpes); ACOES[h] = { laser: n.especial, crocs: () => jogaCrocs() }; NOVOS[h] = n; EM_ESPECIAL.push(...Object.keys(n.estados)); }
const ficha = () => PERS[J.ph.pers];
function novoHeroi(pers, x) {
  const f = PERS[pers];
  return { pers, x, y: 180, z: 0, vx: 0, vz: 0, dir: 1, hp: f.hp, hpMax: f.hp, en: 100, recF: 0, vidas: 3, crocs: f.arma, arma: f.arma, est: 'livre', t: 0, anda: 0, inv: 0, dores: 0, pod: { reator: true }, seq: '', corre: false, larg: 9, alt: 58 };
}
const muda = (o, e) => { o.est = e; o.t = 0; };
function toca(a, b, dx, dy, dz) { return Math.abs(a.x - b.x) < dx + (b.larg || 8) && Math.abs(a.y - b.y) < dy + (b.prof || 0) && (a.z || 0) < (b.z || 0) + (b.alt || 50) && (a.z || 0) + dz > (b.z || 0); }
const alvos = () => J.inimigos.filter(e => e.hp > 0 && !e.intocavel);
const danoMao = d => (J.ph.pod.soco ? d * 1.4 : d) * forcaLive(J.ph) * (novo(J.ph).forca ? novo(J.ph).forca(J.ph) : 1) * forcaDaFiel();

function comeca(n, tecla) {
  const P = J.ph; muda(P, 'golpe'); P.golpe = n; P.soltou = false; P.bateu = new Map(); P.prox = null; P.seq = tecla.length > 1 ? tecla : P.seq + tecla;
  const lr = Entrada.tem('dir') - Entrada.tem('esq'); if (lr) P.dir = lr;
  Som.toca('vento');
}
function acerta(P, G, q) {
  let algum = false;
  if (G.agarra && tentaAgarrar(P)) return true;
  if (G.embaixa && tentaEmbaixar(P)) return true;
  for (const e of alvos()) {
    const dx = (e.x - P.x) * P.dir;
    if (P.bateu.get(e) === q || Math.abs(e.y - P.y) > 13 + (e.prof || 0)) continue;
    if (!(dx < G.alc + e.larg && dx > (G.roda ? -G.alc - e.larg : -8 - e.larg))) continue;
    if (e.z > P.z + (G.alt || 52) || e.z + e.alt < P.z) continue;
    P.bateu.set(e, q); algum = true; const fr = G.cap && !P.crocs ? .7 : 1; if (G.acha) achaBug(e); else if (G.cap && P.crocs) queima(e, G.forte);
    fere(e, { dano: danoMao(G.dano) * fr, emp: G.emp, dir: G.roda ? Math.sign(e.x - P.x) || P.dir : P.dir, atordoa: G.atordoa, sobe: G.sobe, cai: G.cai, peso: G.peso, forte: G.forte }, P.x + P.dir * Math.min(Math.max(dx, 10), G.alc), P.z + (G.alt ? 44 : 34));
    if (ficha().nomes[P.seq] && G.forte && !P.falou) { P.falou = true; flutua(ficha().nomes[P.seq] + '!', P.x, P.y, P.z + 70, '#ffd65a', 60); J.placar += 200; }
  }
  if (quebraEm(P.x + P.dir * G.alc * .6, P.y, G.alc * .6 + (G.roda ? 20 : 0), 15) && !algum) { Som.toca('forte'); treme(2, 3); }
  return algum;
}

function pula(P, lr, corre) {
  muda(P, 'pulo'); P.z = 0; P.vz = 5.8; P.vx = lr * (corre ? 2.9 : 1.6); P.ar = null; P.bateu = new Map(); Som.toca('pulo');
  solta(8, P.x, P.y, 0, ['#8a7a98', '#c8b8d0'], 1.8, 2); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 4, v: 1.6, t: 9, c: '#c8b8d0', chao: true });
}
function atualizaPH() {
  const P = J.ph; P.t++; if (P.inv > 0) P.inv--; if (P.dores > 0) P.dores -= .012;
  if (P.est !== 'programa' && !travado()) recarrega(P);
  if (P.pers === 'cassio') atualizaCassio(P); else if (P.pers === 'breno') atualizaBreno(P); else if (P.pers === 'dino') atualizaDino(P); else if (P.pers === 'gustavo') atualizaGustavo(P); else if (P.pers === 'ph') atualizaPHolho(P); else if (P.pers === 'gabriel') atualizaBugs(); else if (novo(P).atualiza) novo(P).atualiza(P);
  const V = ficha().vel.map(v => v * pernas(P)), INI = ficha().ini;
  const lr = Entrada.tem('dir') - Entrada.tem('esq'), ud = Entrada.tem('baixo') - Entrada.tem('cima');
  if (!lr || !Entrada.tem('corre')) P.correu = false;
  switch (P.est) {
    case 'livre': {
      if (Entrada.duplo) { P.corre = true; Entrada.duplo = 0; }
      if (!lr) P.corre = false;
      const corre = lr && !P.correu && (P.corre || Entrada.tem('corre'));
      if (lr) P.dir = lr;
      P.vx = lr * (corre ? V[1] : V[0]); P.x += P.vx; P.y += ud * (corre ? 1.2 : 1);
      P.mov = corre ? 'run' : lr || ud ? 'walk' : 'idle'; P.anda += (['cassio', 'breno', 'dino', 'gustavo'].includes(P.pers) || NOVOS[P.pers]) && (lr || ud) ? (corre ? .3 : .26) : corre ? .24 : .17; if (P.mov === 'idle') P.anda += -.07;
      if (P.t > 20) P.seq = '';
      if (Entrada.quer('pulo')) pula(P, lr, corre);
      else if (Entrada.quer('laser')) ACOES[P.pers].laser();
      else if (Entrada.quer('crocs')) ACOES[P.pers].crocs();
      else if (Entrada.quer('especial')) furia();
      else if (Entrada.quer('soco')) { P.seq = ''; P.falou = false; corre ? comeca(INI.R, 'OMB') : comeca(INI.S, 'S'); }
      else if (Entrada.quer('chute')) {
        P.seq = ''; P.falou = false;
        if (corre && P.pers === 'gabriel') comeca('g_gravata', 'GRA');
        else if (corre && P.pers === 'cassio') gastaFuria(P, CUSTO.chute) ? comeca('c_bolao', 'C') : comeca(INI.R, 'OMB');
        else if (!corre && poderK(INI.C) && !gastaFuria(P, CUSTO.chute)) comeca(INI.S, 'S');      // sem furia, sai o golpe simples
        else if (P.pers === 'breno') corre ? comeca('b_toboga', 'TOB') : mandaGrudar();
        else if (corre && P.pers === 'dino') comeca('d_giro', 'GIR');
        else if (corre && P.pers === 'gustavo') comeca('t_merg', 'MER');
        else if (corre && NOVOS[P.pers]) comeca(...novo(P).corrida);
        else if (corre) { muda(P, 'pulo'); P.vz = 3.1; P.vx = P.dir * 3.6; P.ar = 'voadora'; P.solou = 0; P.bateu = new Map(); Som.toca('vento'); } else comeca(INI.C, 'C');
      }
      if (corre && P.est !== 'livre' && !(P.est === 'pulo' && !P.ar)) { P.corre = false; P.correu = true; }      // um golpe por corrida: para outro, soltar e correr de novo
      break;
    }
    case 'golpe': {
      const G = GOLPES[P.golpe]; let q = 0, s = 0; while (q < G.t.length && P.t > (s += G.t[q])) q++;
      if (G.corre) { P.x += P.dir * G.corre; if (P.t % 3 === 0) solta(2, P.x - P.dir * 8, P.y, 1, ['#8a7a98', '#6a5c78'], 1); }
      else if (G.av && q <= G.bate[0]) P.x += P.dir * G.av;
      if (G.anda) { P.x += lr * G.anda; P.y += ud * G.anda * .7; if (P.t % 8 === 1) Som.toca('vento'); }
      P.quadroG = q; if (P.pers === 'ph') golpePH(P, G, q); else if (P.pers === 'cassio') golpeCassio(P, G, q); else if (P.pers === 'breno') golpeBreno(P, G, q); else if (P.pers === 'dino') golpeDino(P, G, q); else if (P.pers === 'gustavo') golpeGustavo(P, G, q); else if (NOVOS[P.pers]) novo(P).golpe(P, G, q);
      if (G.bate.includes(q)) {
        const ult = G.multi && q === G.bate[G.bate.length - 1];
        acerta(P, ult ? { ...G, dano: G.dano * 1.6, cai: true, sobe: 3.2, emp: 4 } : G, G.roda || G.multi || G.serie ? q : 0); if (P.est !== 'golpe') return;
        if (G.solta && !P.soltou && P.crocs > 0) { P.soltou = true; lancaArma(); }
        if (G.chao && !P.soltou) { treme(5); Som.toca('tremor'); solta(10, P.x + P.dir * 28, P.y, 0, ['#8a7a98', '#c8b8d0'], 2.4); if (!P.pod.soco) P.soltou = true; }
        if ((P.golpe === 'gancho' || G.chao) && P.pod.soco && !P.soltou) { P.soltou = true; J.proj.push({ tipo: 'onda', x: P.x + P.dir * 18, y: P.y, z: 0, dir: P.dir, t: 0, bateu: new Set() }); Som.toca('crocs'); }
      }
      P.q = Math.min(q, G.t.length - 1);
      if ((G.anda || G.serie) && Entrada.buf.soco > 0) Entrada.buf.soco = 9;      // J apertado cedo no moinho nao se perde
      if (G.segue && q >= G.t.length) { P.soltou = false; comeca(G.segue, ''); return; }
      if (q > (G.corta ?? (G.bola ? 2 : G.bate[G.anda ? 2 : 0] ?? 1))) for (const [a, k] of [['soco', 'S'], ['chute', 'C'], ['crocs', 'L']]) if (G[k] && Entrada.quer(a)) { if (k === 'C' && /^C+$/.test(P.seq) && poderK(G[k]) && !gastaFuria(P, CUSTO.chute)) continue; P.soltou = false; comeca(G[k], k); return; }
      if (P.golpe === 'gancho' && q >= 1 && P.bateu.size && Entrada.quer('pulo')) { muda(P, 'pulo'); P.vz = 5.4; P.vx = P.dir * 1.4; P.ar = null; P.bateu = new Map(); }
      else if (q > (G.bate[0] ?? 0) && Entrada.quer('pulo')) { P.soltou = false; P.seq = ''; pula(P, lr, P.corre); }      // sai do combo pulando
      else if (q >= G.t.length) { muda(P, 'livre'); P.soltou = false; P.z = 0; }
      break;
    }
    case 'pulo': {
      P.vz -= P.ar === 'mergulho' ? .1 : P.ar === 'helice' ? .13 : P.ar === 'cooler' || P.ar === 'nado' ? .1 : GRAV; if (P.ar === 'cooler') P.vz = Math.max(P.vz, -1.1); if (P.ar === 'helice') P.vz = Math.max(P.vz, -1.7); P.z += P.vz; P.x += P.vx;
      if (!P.ar) {
        P.vx = lim(P.vx + lr * .08, -2.9, 2.9); P.y += ud * .5; if (lr) P.dir = lr;
        if (P.pers === 'gabriel') {
          if (Entrada.quer('soco')) { P.ar = 'helice'; P.vz = Math.max(P.vz, 1.2); }
          else if (Entrada.quer('chute')) { P.ar = 'peixinho'; P.vz = 1.6; P.vx = P.dir * 2.6; Som.toca('vento'); }
        } else if (P.pers === 'cassio' && (Entrada.buf.soco > 0 || Entrada.buf.chute > 0)) arCassio(P, lr, ud);
        else if (P.pers === 'breno') arBreno(P);
        else if (P.pers === 'dino') arDino(P);
        else if (P.pers === 'gustavo') arGustavo(P);
        else if (NOVOS[P.pers]) novo(P).ar(P);
        else if (Entrada.quer('chute')) bicicleta(P);
        else if (Entrada.quer('soco')) { P.ar = 'mergulho'; P.vz = -4.6; P.vx = P.dir * 2; Som.toca('vento'); }
        else if (P.crocs > 0 && Entrada.quer('crocs')) lancaArma();
      } else if (P.ar === 'helice') { P.x += lr * .5; P.y += ud * .8; heliceNoAr(P);
      } else if (P.ar === 'cooler') arCassio(P, lr, ud);
      else if (P.ar === 'nado') nadaNoAr(P, lr, ud);
      else if (P.ar === 'bicicleta') arPH(P);
      else if (novo(P).noAr) novo(P).noAr(P, lr, ud);
      else if (P.ar === 'voadora') {
        if (P.solou || P.bateu.size > 0 || P.vz < 0) { if (P.solou < 9 && P.solou % 3 === 0) chutaCroc(P, 26, P.z + 24, P.solou / 3, P.solou === 6); P.solou++; }
        for (const e of alvos()) if (!P.bateu.has(e) && (e.x - P.x) * P.dir > -12 && toca(P, e, 24, 13, 40)) { P.bateu.set(e, 1); fere(e, { dano: danoMao(13), emp: 3.4, sobe: 2.4, cai: true, dir: P.dir, peso: 24, forte: true }, P.x + P.dir * 20, P.z + 22); }
        quebraEm(P.x + P.dir * 14, P.y, 18, 13);
      }
      if (P.z <= 0) {
        P.z = 0;
        if (P.ar === 'peixinho') { caiPeixinho(P); return; }
        if (P.ar === 'pancada') caiPancada(P); if (P.ar === 'pisa') pisaNoBotao(P); if (P.ar === 'bomba') caiBomba(P); if (P.ar === 'nado') espirra(8, P.x, P.y, 1); if (P.ar && novo(P).cai) novo(P).cai(P);
        if (P.ar === 'mergulho') {
          treme(5, 3); Som.toca('tremor'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 6, v: 3.4, t: 12, c: '#ffd65a', chao: true }); solta(14, P.x, P.y, 0, ['#8a7a98', '#c8b8d0'], 2.6);
          for (const e of alvos()) if (Math.abs(e.x - P.x) < 40 + e.larg && Math.abs(e.y - P.y) < 20 && e.z < 40) fere(e, { dano: danoMao(12), emp: 2, sobe: 3.6, cai: true, dir: Math.sign(e.x - P.x) || P.dir, peso: 30, forte: true }, e.x, 12);
          quebraEm(P.x, P.y, 34, 18);
        }
        if (P.est !== 'voando') muda(P, 'livre');      // o proprio golpe pode ter estourado um explosivo e derrubado ele
      }
      break;
    }
    case 'assobia': case 'moto': estadoMoto(P, lr, ud); break;
    case 'motofim': fimDaMoto(P); break;
    case 'agarra': case 'balao': case 'pilao': case 'foguete': case 'joga': case 'agacha': estadoGabriel(P, lr); break;
    case 'programa': case 'clona': estadoCassio(P); break;
    case 'enxame': case 'funde': estadoBreno(P); break;
    case 'live': case 'raid': estadoDino(P); break;
    case 'ciclone': case 'pelotao': estadoGustavo(P); break;
    case 'crocs': if (P.t === 11) lancaArma(); if (P.t > 22) muda(P, 'livre'); break;
    case 'aura': estadoAura(P); break;
    case 'embaixa': estadoEmbaixa(P); break;
    case 'furia': {
      P.inv = 6;
      if (P.t % 9 === 1) { J.aneis.push({ x: P.x, y: P.y, z: 24, r: 10, v: 4.4, t: 14, c: P.t % 18 === 1 ? '#ff421e' : '#fff' }); Som.toca('forte'); treme(4);
        for (const e of alvos()) if (Math.abs(e.x - P.x) < 78 + e.larg && Math.abs(e.y - P.y) < 34 + (e.prof || 0)) fere(e, { dano: 12, emp: P.t > 28 ? 4 : .4, dir: Math.sign(e.x - P.x) || 1, sobe: P.t > 28 ? 4 : 0, cai: P.t > 28, atordoa: 24, peso: 26, forte: true }, e.x, e.z + 26);
        quebraEm(P.x, P.y, 70, 34); }
      if (P.pers === 'ph') solta(2, P.x + rnd(-24, 24), P.y, rnd(0, 50), ['#ff421e', '#e6160e', '#2a2228'], 2, 3);
      else { const a = P.t * .5; for (let i = 0; i < 3; i++) J.part.push({ bola: rnd(5, 9), x: P.x + Math.cos(a + i * 2.1) * 52, y: P.y + Math.sin(a + i * 2.1) * 14, z: 3, vx: 0, vy: 0, vz: rnd(.4, 1.1), g: 0, t: 22, t0: 26 }); if (P.t % 4 === 0) Som.toca('motor'); }
      if (P.t > 38) muda(P, 'livre'); break;
    }
    default: if (novo(P).estados && novo(P).estados[P.est]) novo(P).estados[P.est](P, P.t, lr, ud); break;
    case 'dor': P.x += P.vx; P.vx *= .85; if (P.t > 15) muda(P, 'livre'); break;
    case 'voando': P.vz -= GRAV; P.z += P.vz; P.x += P.vx; if (P.z <= 0 && P.vz < 0) { P.z = 0; treme(3); Som.toca('tremor'); muda(P, 'caido'); } break;
    case 'caido': if (P.hp <= 0) { if (P.t > 70) perdeVida(); } else if (P.t > 26) { muda(P, 'levanta'); } break;
    case 'levanta': if (P.t > 12) { muda(P, 'livre'); P.inv = Math.max(P.inv, 60); } break;
  }
  P.x = lim(P.x, J.cam + 14, Math.min(J.cam + VW - 14, FASE_W - 14)); P.y = lim(P.y, RUA_MIN, RUA_MAX);
}
function jogaCrocs() {
  const P = J.ph;
  if (P.crocs <= 0) { flutua(ficha().semArma, P.x, P.y, 66, '#c8b8d0', 40); Som.toca('nega'); return; }
  if (gastaFuria(P, CUSTO.arma)) muda(P, 'crocs');
}
function lancaArma() {
  const P = J.ph; P.crocs--;
  if (P.pers === 'breno') return lancaSentinela(P); if (P.pers === 'dino') return tiraFoto(P); if (P.pers === 'gustavo') return jogaGarrafa(P); if (NOVOS[P.pers]) return novo(P).arma(P);
  if (P.pers === 'cassio') { J.proj.push({ tipo: 'pendrive', x: P.x + P.dir * 20, y: P.y, z: P.z + 34, dir: P.dir, t: 0 }); Som.toca('crocs'); return; }
  if (P.pers === 'gabriel') { J.proj.push({ tipo: 'boliche', x: P.x + P.dir * 24, y: P.y, z: 6, vx: P.dir * (P.pod.crocs ? 6.6 : 5.4), giro: 0, pinos: 0, t: 0, bateu: new Set() }); Som.toca('rola'); return; }
  laserSimples(P);
}
// a barra do especial (P.en, de 0 a 100) comeca cheia, esvazia quando ele usa o especial (I) e volta a encher aos poucos; a furia (U) tem o seu proprio tempo
const RECARGA = { especial: 20 * 60, comLente: 15 * 60, furia: 15 * 60 };      // em quadros: 60 por segundo
const tempoEspecial = P => P.pod.lente ? RECARGA.comLente : RECARGA.especial;
const especialPronto = P => P.en >= 100;
const faltaEspecial = P => Math.ceil((1 - P.en / 100) * tempoEspecial(P) / 60);      // segundos
function recarrega(P) {
  if (P.recF > 0 && !--P.recF && P.zerou) { P.zerou = false; if (J.cena === 'jogo') { flutua('FÚRIA PRONTA!', P.x, P.y, 82, '#ff6a4a', 60); Som.toca('item'); } }
  if (!especialPronto(P)) { P.falta = true; P.en = Math.min(100, P.en + 100 / tempoEspecial(P)); if (P.en > 99.99) P.en = 100; }
  if (P.falta && especialPronto(P)) { P.falta = false; if (J.cena === 'jogo') { flutua('ESPECIAL PRONTO!', P.x, P.y, 72, '#ffd65a', 60); Som.toca('item'); } }
}
function avisaCarga(P, segundos, nome = 'ESPECIAL', c = '#46ecff') { J.part = J.part.filter(p => p.aviso !== P); flutua(nome + ': ' + segundos + 'S', P.x, P.y, 66, c, 40); J.part[J.part.length - 1].aviso = P; Som.toca('nega'); }      // um aviso por vez: apertar de novo troca o anterior
function podeEspecial(P) { if (!especialPronto(P)) avisaCarga(P, faltaEspecial(P)); return especialPronto(P); }
function gastaEspecial(P) { P.en = 0; }
const faltaFuria = P => Math.ceil(P.recF / 60), DOURADA = ['#ffb81c', '#fff0a0', '#ffd65a', '#c8781e'], RUBRA = ['#f0301e', '#ff8a5a', '#ff7a4a', '#a01a1a'];
const barraEspecial = (P, x, y, w, h) => barraPoder(especialPronto(P), P.en / 100, x, y, w, h, '#2f9cf0', '#14284a', DOURADA);      // azul enquanto enche; cheia, fica dourada e pisca
const barraFuria = (P, x, y, w, h) => barraPoder(!P.recF, 1 - P.recF / RECARGA.furia, x, y, w, h, temFuria(P, CUSTO.arma) ? '#ee6c1e' : '#a8407a', '#35102e', RUBRA);      // laranja: da para os ataques de poder; roxa: quase vazia; cheia, fica vermelha e pisca
function barraPoder(pronta, k, x, y, w, h, cor, fundo, brilha) {
  if (!pronta) return barra(x, y, w, h, k, cor, fundo);
  const on = J.t % 24 < 12; barra(x, y, w, h, 1, brilha[on ? 0 : 1]); for (const [a, b, c, d] of [[-2, -2, w + 4, 1], [-2, h + 1, w + 4, 1], [-2, -1, 1, h + 2], [w + 1, -1, 1, h + 2]]) ret(x + a, y + b, c, d, brilha[on ? 2 : 3]);
  const b = (J.t * 1.5) % (w + 30); if (b < w - 3) ret(x + b, y, 3, h, '#fff');      // brilho que corre pela barra
}
// os ataques de poder gastam a furia aos poucos: L (arma) e K (chute) no chao. Combo que comeca no J, golpe no ar e golpe na corrida nao gastam (so a superbola do Carsio, que e poder)
const CUSTO = { arma: 20, chute: 8 }, PODER_K = ['chute', 'c_bola', 'd_grito', 'd_grito2', 'm_flamba', 'm_sopra', 'r_beijo', 'k_eq', 'v_sinal'], poderK = n => PODER_K.includes(n);      // em % da barra
const temFuria = (P, c) => P.recF + c * RECARGA.furia / 100 <= RECARGA.furia;
function gastaFuria(P, c) {
  if (temFuria(P, c)) { P.recF += c * RECARGA.furia / 100; return true; }
  J.part = J.part.filter(p => p.aviso !== P); flutua('SEM FÚRIA', P.x, P.y, 66, '#ff8a5a', 40); J.part[J.part.length - 1].aviso = P; Som.toca('nega'); return false;
}
function furia() {
  const P = J.ph;
  if (P.recF > 0) return avisaCarga(P, faltaFuria(P), 'FÚRIA', '#ff8a5a');
  P.recF = RECARGA.furia; P.zerou = true; muda(P, P.pers === 'cassio' ? 'clona' : P.pers === 'breno' ? 'funde' : P.pers === 'dino' ? 'raid' : P.pers === 'gustavo' ? 'pelotao' : novo(P).furia || 'furia'); flutua(ficha().furia, P.x, P.y, 72, '#ff5a3c', 60);
}
function machuca(dano, dir, derruba) {
  const P = J.ph; if (P.inv > 0 || P.hp <= 0 || J.cena !== 'jogo' || ['puxado', 'voando', 'caido', 'levanta'].includes(P.est) || EM_ESPECIAL.includes(P.est)) return false;
  dano = danoDif(dano); soltaPreso(P); P.hp -= dano; P.dores++; Som.toca('dor'); treme(4, 4); solta(7, P.x, P.y, P.z + 36, ['#fff', '#ff5a5a', '#ffb03c'], 2.4); J.combo = 0; P.seq = '';
  if (derruba || P.hp <= 0 || P.z > 0 || P.dores > 3) { P.dores = 0; muda(P, 'voando'); P.vz = 3.4; P.vx = dir * 2; P.dir = -dir; } else { muda(P, 'dor'); P.vx = dir * 1.6; }
  if (P.hp < 0) P.hp = 0;
  return true;
}
// a arma volta para a mao dele, e so a dele: a que um amigo jogou continua no chao
function recolheArma(P) { J.proj = J.proj.filter(p => !['ciranda', 'boliche', 'pendrive'].includes(p.tipo) || alvoDoTiro(p) !== P); P.crocs = P.arma; P.volta = []; }
function perdeVida() {
  const P = J.ph; P.vidas--; if (P.vidas <= 0 && J.inimigos.some(e => e.chefe && e.hp <= 0)) P.vidas = 1;      // caiu junto com o chefe: levanta para comemorar
  if (P.vidas <= 0) { if (emGrupo() && caiDoGrupo(P)) return; J.cena = 'fim'; J.t = 0; Som.musica(null); return; }
  P.hp = P.hpMax; P.en = Math.max(P.en, 60); recolheArma(P); muda(P, 'levanta'); P.inv = 150;
  J.aneis.push({ x: P.x, y: P.y, z: 10, r: 8, v: 5, t: 20, c: '#ff421e' }); treme(5); Som.toca('poder');
  for (const e of alvos()) if (Math.abs(e.x - P.x) < 110) fere(e, { dano: 6, emp: 4, sobe: 3, cai: true, dir: Math.sign(e.x - P.x) || 1, peso: 20 }, e.x, 20);
}

function desenhaPH() {
  const P = J.ph; if (P.est === 'fora') return; if (P.est === 'puxado') return desenhaPuxado(P); if (P.est === 'moto' || (P.est === 'furia' && P.pers === 'gabriel')) return desenhaNaMoto(P);
  const x = P.x - J.cam, y = P.y - P.z; if (P.est === 'vitoria' && P.festa) return desenhaFesta(P, x, y); let a = P.mov || 'idle', q = P.anda;
  if (P.inv > 0 && !EM_ESPECIAL.includes(P.est) && P.inv % 6 < 3) return;
  switch (P.est) {
    case 'golpe': a = GOLPES[P.golpe].anim; q = P.q || 0; break;
    case 'pulo': a = P.ar || 'pulo'; q = P.ar ? 0 : P.vz > 0 ? 0 : 1; break;
    case 'crocs': q = P.t < 5 ? 0 : P.t < 11 ? 1 : P.t < 17 ? 2 : 3; a = 'crocs'; if (P.pers === 'ph') { a = 'laser'; q = P.t < 5 ? 0 : P.t < 9 ? 1 : 2; } break;
    case 'furia': a = 'giratorio'; q = 1 + (P.t / 4 | 0) % 2; break;
    case 'dor': case 'voando': case 'caido': case 'levanta': case 'vitoria': case 'assobia': a = P.est; q = P.est === 'vitoria' ? P.t / 14 : P.est === 'assobia' ? P.t / 9 : 0; break;
  }
  const quadroG = P.pers === 'gabriel' ? quadroGabriel(P) : P.pers === 'cassio' ? quadroCassio(P) : P.pers === 'breno' ? quadroBreno(P) : P.pers === 'dino' ? quadroDino(P) : P.pers === 'gustavo' ? quadroGustavo(P) : NOVOS[P.pers] ? novo(P).quadro(P) : quadroPH(P); let dir = P.dir;
  if (quadroG) { [a, q] = quadroG; dir = quadroG[2] || dir; }
  if (P.pers === 'gabriel' && P.crocs < 1) a += '_s';
  if (P.pod.reator && !P.recF && J.t % 7 === 0) J.part.push({ x: P.x + rnd(-8, 8), y: P.y - 1, z: rnd(0, 40), vx: 0, vy: 0, vz: .7, g: 0, c: '#ff421e', t: 14, tam: 1 });
  if (P.est === 'aura') auraAtras(P, x, y, a, q);
  sprite(P.pers, a, q, x, y, dir);
}
