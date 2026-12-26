// Menus: inicio, opcoes, pausa (ESC), fim de jogo e vitoria. Setas escolhem, ENTER confirma, ESC volta; o mouse tambem funciona.
'use strict';
const OPC = Object.assign({ musica: 5, efeitos: 5, tremor: true, dificuldade: 1, livres: false }, (() => { try { return JSON.parse(localStorage.getItem('code-exe-opcoes')) || {}; } catch { return {}; } })());
for (const k of ['musica', 'efeitos']) if (!Number.isInteger(OPC[k]) || OPC[k] < 0 || OPC[k] > 5) OPC[k] = 5;      // valor salvo estragado nao pode calar nem travar o jogo
if (![0, 1, 2, 3].includes(OPC.dificuldade)) OPC.dificuldade = 1; OPC.livres = OPC.livres === true;
function guardaOpcoes() { Som.volumes(); try { localStorage.setItem('code-exe-opcoes', JSON.stringify(OPC)); } catch { /* sem armazenamento: vale so para esta partida */ } }
const cheia = () => !!document.fullscreenElement;
function telaCheia() { const p = cheia() ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (p) p.catch(() => {}); }

const Menu = {
  pilha: [], area: null,
  abre(id, dados = {}) { this.pilha.push({ id, i: 0, ...dados }); Entrada.limpa(); },
  raiz(id) { this.pilha = []; this.abre(id); },
  volta() { if (this.pilha.length > 1) this.pilha.pop(); else if (J.cena === 'pausa') continua(); Entrada.limpa(); Som.toca('vento'); },
  topo() { return this.pilha[this.pilha.length - 1]; },
};
function limpaPartida() { esvaziaFila(); J.ph = J.grupo = null; Som.musica(null); Object.assign(J, { inimigos: [], aliados: [], motos: [], proj: [], part: [], aneis: [], itens: [], quebra: [], avisos: [], congela: 0, verde: 0, tremor: 0, clarao: 0, luta: null }); }
function vaiTitulo() { limpaPartida(); J.mesa = J.leva = null; J.cena = 'titulo'; J.t = 0; Menu.raiz('titulo'); }
function vaiSelecao() { esvaziaFila(); if (J.mesa) return vaiSala(); limpaPartida(); J.cena = 'selecao'; J.t = J.selT = 0; Menu.pilha = []; Entrada.limpa(); }
function pausa() { J.cena = 'pausa'; Menu.raiz('pausa'); Som.toca('pega'); }
function continua() { limpaGrupo(); J.cena = 'jogo'; Menu.pilha = []; Entrada.limpa(); }
function continuaDaqui() {
  J.cena = 'jogo'; J.continues++; J.placar = 0; J.proj = []; for (const q of time()) { Object.assign(q, { vidas: 3, hp: q.hpMax, en: 100, recF: 0, crocs: q.arma, inv: 180, z: 0 }); muda(q, 'levanta'); } Som.musica(J.luta && J.luta.chefe ? musicaDoChefe() : F.musica); Menu.pilha = []; Entrada.limpa();
}
const pergunta = (texto, sim) => () => Menu.abre('confirma', { texto, sim });
const nivel = k => ({ valor: () => OPC[k], muda: d => { OPC[k] = lim(OPC[k] + d, 0, 5); guardaOpcoes(); } });
const comDificuldade = depois => { Menu.abre('dificuldade', { i: OPC.dificuldade, depois }); };      // pergunta o nivel antes de comecar
const MENUS = {
  titulo: { itens: [['INICIAR JOGO', () => { J.inicio = 0; comDificuldade(vaiSelecao); }], ['JOGAR EM GRUPO', () => { J.inicio = 0; comDificuldade(vaiSala); }], ['EXTRAS', () => Menu.abre('extras')], ['OPÇÕES', () => Menu.abre('opcoes')]] },
  extras: { nome: 'EXTRAS', itens: [['ESCOLHER FASE', () => Menu.abre('fases')], ['LIBERAR OS CAPTURADOS', { valor: () => OPC.livres ? 'SIM' : 'NÃO', muda: () => { OPC.livres = !OPC.livres; if (!liberado(J.pers)) J.pers = 'ph'; guardaOpcoes(); } }],
    ['GOLPES DOS HERÓIS', () => Menu.abre('golpes')], ['VER A HISTÓRIA', () => comecaIntro()], ['VOLTAR', () => Menu.volta()]] },
  fases: { nome: 'ESCOLHER FASE', itens: [...FASES.map((f, i) => [(f.extra ? 'EXTRA' : i + 1) + '. ' + f.nome, () => { J.inicio = i; comDificuldade(vaiSelecao); }]), ['VOLTAR', () => Menu.volta()]] },
  dificuldade: { nome: 'DIFICULDADE', itens: [...DIFICULDADES.map((d, i) => [d.nome, () => { OPC.dificuldade = i; guardaOpcoes(); Som.toca('vai'); Menu.topo().depois(); }]), ['VOLTAR', () => Menu.volta()]] },
  opcoes: { nome: 'OPÇÕES', itens: [['MÚSICA', nivel('musica')], ['EFEITOS', nivel('efeitos')],
    ['TREMOR DA TELA', { valor: () => OPC.tremor ? 'SIM' : 'NÃO', muda: () => { OPC.tremor = !OPC.tremor; guardaOpcoes(); } }],
    ['TELA CHEIA', { valor: () => cheia() ? 'SIM' : 'NÃO', muda: telaCheia }], ['CONTROLES', () => abreControles()], ['VOLTAR', () => Menu.volta()]] },
  pausa: { nome: 'JOGO PAUSADO', itens: [['CONTINUAR', continua], ['GOLPES', () => Menu.abre('golpes')], ['OPÇÕES', () => Menu.abre('opcoes')],
    ['ESCOLHER OUTRO PERSONAGEM', pergunta('A FASE VAI RECOMEÇAR DO INÍCIO', () => { J.inicio = J.fase; vaiSelecao(); })], ['RECOMEÇAR A FASE', pergunta('A FASE VAI RECOMEÇAR DO INÍCIO', () => { Menu.pilha = []; iniciaFase(J.fase); })], ['MENU INICIAL', pergunta('VOCÊ VAI SAIR DESTA PARTIDA', vaiTitulo)]] },
  controles: { nome: 'CONTROLES', itens: [] },      // tela propria, em js/controles.js
  confirma: { nome: 'TEM CERTEZA?', itens: [['NÃO, VOLTAR', () => Menu.volta()], ['SIM', () => Menu.topo().sim()]] },
  fim: { itens: [['CONTINUAR DAQUI', continuaDaqui], ['ESCOLHER OUTRO PERSONAGEM', () => { J.inicio = J.fase; vaiSelecao(); }], ['MENU INICIAL', vaiTitulo]] },
  vitoria: { itens: [['PRÓXIMA FASE', () => { Menu.pilha = []; proximaFase(); }], ['TROCAR DE PERSONAGEM E SEGUIR', () => { J.inicio = J.fase + 1; J.leva = oQueSegue(); vaiSelecao(); }], ['MENU INICIAL', vaiTitulo]] },
  zerou: { itens: [['JOGAR DE NOVO', () => { J.inicio = 0; comDificuldade(vaiSelecao); }], ['ESCOLHER FASE', () => { vaiTitulo(); Menu.abre('fases'); }], ['MENU INICIAL', vaiTitulo]] },
};
function escolhe(m, d = 0) {      // d: -1 ou 1 quando veio das setas para os lados
  const a = MENUS[m.id].itens[m.i][1];
  if (typeof a === 'function') { if (!d) { Som.toca('poder'); Entrada.limpa(); a(); } return; }
  a.muda(d || (typeof a.valor() === 'number' && a.valor() >= 5 ? -5 : 1)); Som.toca('pega'); Entrada.limpa();
}
function passoMenu() {
  const m = Menu.topo(); if (!m) return; if (m.id === 'controles') return passoControles(m);
  const lado = Entrada.quer('dir') - Entrada.quer('esq'), sobe = Entrada.quer('baixo') - Entrada.quer('cima');
  if (m.id === 'golpes') {
    if (lado && J.cena === 'titulo') { J.pers = vizinho(J.pers, lado); Som.toca('pega'); }
    if (Entrada.quer('pausa') || Entrada.quer('start') || Entrada.quer('chute') || Entrada.quer('soco')) Menu.volta(); return;
  }
  const n = MENUS[m.id].itens.length;
  if (sobe) { m.i = (m.i + sobe + n) % n; Som.toca('tecla'); }
  if (Entrada.quer('pausa') || Entrada.quer('chute')) { if (Menu.pilha.length > 1 || J.cena === 'pausa') Menu.volta(); return; }
  if (lado) escolhe(m, lado); else if (Entrada.quer('start') || Entrada.quer('soco') || Entrada.quer('pulo')) escolhe(m);
}

// ---------- desenho
function linhas(m, y, passo = 13, w = 190) {
  const x = (VW - w) / 2; Menu.area = { m, x, y: y - 3, w, passo, n: MENUS[m.id].itens.length };
  MENUS[m.id].itens.forEach(([t, a], i) => {
    const on = m.i === i, yy = y + i * passo; if (on) { ret(x, yy - 3, w, 13, 'rgba(255,90,60,.32)'); ret(x, yy - 3, 2, 13, '#ff6a4a'); const s = J.t % 30 < 15 ? 0 : 1; for (let k = 0; k < 4; k++) ret(x + 7 + s + k, yy + k, 1, 7 - k * 2, '#ffd65a'); }
    const c = on ? '#ffd65a' : '#fff'; if (typeof a === 'function') return centro(t, yy, c);
    texto(t, x + 18, yy, c); const v = a.valor();
    if (typeof v === 'number') for (let b = 0; b < 5; b++) ret(x + w - 56 + b * 10, yy, 8, 7, b < v ? (on ? '#ffd65a' : '#8cf082') : '#3a2c4a'); else texto(v, x + w - 8 - larg(v), yy, on ? '#ffd65a' : '#8cf082');
  });
}
function desenhaMenu() {
  Menu.area = null; const m = Menu.topo(); if (!m) return; if (m.id === 'controles') return desenhaControles(m);
  if (m.id === 'golpes') { ret(0, 0, VW, VH, 'rgba(16,8,30,.6)'); return comandos(J.cena === 'titulo' ? 'SETAS: OUTRO HERÓI · ESC: VOLTAR' : 'ESC: VOLTAR'); }
  if (m.id === 'titulo') { painel(112, 86, 160, 54); return linhas(m, 92, 12, 150); }
  if (m.id === 'fim') return linhas(m, 128);
  if (m.id === 'vitoria' || m.id === 'zerou') { painel(92, 140, 200, 45); return linhas(m, 146); }
  const nv = m.id === 'dificuldade' ? DIFICULDADES[m.i] : m.id === 'pausa' ? difAtual() : null, tx = m.id === 'pausa' ? 'DIFICULDADE: ' + nv.nome : m.id === 'dificuldade' ? (nv ? nv.dica : ' ') : m.id === 'extras' ? (MENUS.extras.itens[m.i][0] === 'LIBERAR OS CAPTURADOS' ? 'QUEM NÃO FOR ESCOLHIDO CONTINUA PRESO' : ' ') : m.texto;
  const M = MENUS[m.id], n = M.itens.length, h = 38 + n * 13 + (tx ? 14 : 0), y = Math.round((VH - h) / 2);
  ret(0, 0, VW, VH, 'rgba(16,8,30,.6)'); painel(72, y, 240, h); centro(M.nome, y + 9, '#ff6a4a', 2); if (tx) centro(tx, y + 29, nv ? nv.cor : '#fff'); linhas(m, y + (tx ? 46 : 32), 13, 216);
  centro(m.id === 'opcoes' ? 'SETAS: MUDAR · ESC: VOLTAR' : m.id === 'pausa' ? 'SETAS E ENTER · ESC: CONTINUAR' : 'ENTER: CONFIRMAR · ESC: VOLTAR', Math.min(VH - 10, y + h + 5), '#46ecff');
}

// ---------- mouse
function itemDoMouse(e) {
  const a = Menu.area && Menu.area.m === Menu.topo() ? Menu.area : null, r = tela.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH;
  if (!a || x < a.x || x > a.x + a.w || y < a.y) return -1; const i = Math.floor((y - a.y) / a.passo); return i < a.n ? i : -1;
}
// a escolha do heroi tambem aceita o mouse: passar por cima mostra, clicar confirma; na tela dos golpes, clicar comeca
function heroiDoMouse(e) {
  if (J.cena !== 'selecao') return ''; const r = tela.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH; return y >= FILA_HEROIS.y && y < FILA_HEROIS.y + 51 ? HEROIS[Math.floor((x - FILA_HEROIS.x) / FILA_HEROIS.passo)] || '' : '';
}
function mostraHeroi(h) { if (!h || h === J.pers) return; J.pers = h; J.selT = 0; Som.toca('pega'); }
tela.addEventListener('mousemove', e => { if (J.cena === 'selecao') { const h = heroiDoMouse(e); tela.style.cursor = h ? 'pointer' : ''; return mostraHeroi(h); } const m = Menu.topo(), i = itemDoMouse(e); tela.style.cursor = i >= 0 ? 'pointer' : ''; if (i >= 0 && m && m.i !== i) { m.i = i; Som.toca('tecla'); } });
tela.addEventListener('click', e => { Som.acorda(); if (J.cena === 'selecao' || J.cena === 'comandos') { mostraHeroi(heroiDoMouse(e)); if (J.t > 15) Entrada.aperta('start'); return; } const i = itemDoMouse(e), m = Menu.topo(); if (i >= 0 && m) { m.i = i; escolhe(m); } else if (m && m.id === 'golpes') Menu.volta(); });
// em tela cheia o navegador usa o ESC para sair dela: aproveita e pausa
document.addEventListener('fullscreenchange', () => { if (!cheia() && J.cena === 'jogo') pausa(); });
