// Configurar os controles de cada jogador: Opcoes > Controles. Teclado para os jogadores 1 e 2, controle de videogame para os quatro.
// Vale so durante a luta: nos menus as teclas sao sempre as de fabrica, para ninguem ficar sem conseguir voltar.
'use strict';
const LISTA_ACOES = [['esq', 'ESQUERDA'], ['dir', 'DIREITA'], ['cima', 'CIMA'], ['baixo', 'BAIXO'], ['soco', 'SOCO'], ['chute', 'CHUTE'], ['crocs', 'ARMA'], ['laser', 'ESPECIAL'], ['especial', 'FÚRIA'], ['pulo', 'PULAR'], ['corre', 'CORRER']];
const DIRECOES = ['esq', 'dir', 'cima', 'baixo'];
const TECLA_FABRICA = [
  { esq: 'KeyA', dir: 'KeyD', cima: 'KeyW', baixo: 'KeyS', soco: 'KeyJ', chute: 'KeyK', crocs: 'KeyL', laser: 'KeyI', especial: 'KeyU', pulo: 'Space', corre: 'ShiftLeft' },
  { esq: 'ArrowLeft', dir: 'ArrowRight', cima: 'ArrowUp', baixo: 'ArrowDown', soco: 'Digit1', chute: 'Digit2', crocs: 'Digit3', laser: 'Digit4', especial: 'Digit5', pulo: 'Digit0', corre: 'Digit6' }];
const BOTAO_FABRICA = { soco: 2, chute: 1, crocs: 3, laser: 5, especial: 4, pulo: 0, corre: 7 };
const NOME_BOTAO = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'SELECT', 10: 'L3', 11: 'R3' };
const NOME_TECLA = { Space: ['ESPAÇO', 'ESP'], ArrowLeft: ['SETA ESQ.', 'ESQ'], ArrowRight: ['SETA DIR.', 'DIR'], ArrowUp: ['SETA CIMA', 'CIM'], ArrowDown: ['SETA BAIXO', 'BAI'], ShiftLeft: ['SHIFT ESQ.', 'SHF'], ShiftRight: ['SHIFT DIR.', 'SHD'], Backspace: ['APAGAR', 'APG'],
  Comma: [','], Period: ['.'], NumpadAdd: ['NUM +', 'N+'], NumpadSubtract: ['NUM -', 'N-'], NumpadMultiply: ['NUM X', 'NX'], NumpadDivide: ['NUM /', 'N/'], NumpadDecimal: ['NUM ,', 'N,'], PageUp: ['PAGE UP', 'PGU'], PageDown: ['PAGE DOWN', 'PGD'], Home: ['HOME', 'HOM'], End: ['END'], Insert: ['INSERT', 'INS'], Delete: ['DELETE', 'DEL'] };
const teclaServe = c => typeof c === 'string' && (/^(Key[A-Z]|Digit\d|Numpad\d)$/.test(c) || c in NOME_TECLA || ['Semicolon', 'Quote', 'Slash', 'Backslash', 'Backquote', 'BracketLeft', 'BracketRight', 'Minus', 'Equal', 'IntlBackslash', 'IntlRo'].includes(c));

// ---------- o que esta salvo; qualquer coisa estranha volta para o de fabrica
const CTRL = { t: TECLA_FABRICA.map(o => ({ ...o })), p: [0, 1, 2, 3].map(() => ({ ...BOTAO_FABRICA })), nomes: {} };
try {
  const s = JSON.parse(localStorage.getItem('code-exe-controles')) || {}, inteiro = (o, base, serve) => o && Object.keys(base).every(a => serve(o[a])) && new Set(Object.keys(base).map(a => o[a])).size === Object.keys(base).length, copia = (o, base) => Object.fromEntries(Object.keys(base).map(a => [a, o[a]]));
  if (Array.isArray(s.t) && s.t.length === 2 && s.t.every((o, j) => inteiro(o, TECLA_FABRICA[j], teclaServe)) && new Set(s.t.flatMap((o, j) => Object.keys(TECLA_FABRICA[j]).map(a => o[a]))).size === 22) CTRL.t = s.t.map((o, j) => copia(o, TECLA_FABRICA[j]));
  if (Array.isArray(s.p)) CTRL.p = CTRL.p.map((o, j) => inteiro(s.p[j], BOTAO_FABRICA, b => b in NOME_BOTAO) ? copia(s.p[j], BOTAO_FABRICA) : o);
  for (const c in s.nomes || {}) if (teclaServe(c) && typeof s.nomes[c] === 'string' && s.nomes[c].length === 1) CTRL.nomes[c] = s.nomes[c];
} catch { /* nada salvo */ }

// ---------- mapas prontos: tecla ou botao -> acao
const MAPAS = {};      // t0: teclado inteiro (uma pessoa so); t1 e t2: teclado dividido
let MAPAS_PAD = [];
function montaMapas() {
  const inverte = o => Object.fromEntries(Object.entries(o).map(([a, c]) => [c, a])), donas = new Set(CTRL.t.flatMap(o => Object.values(o)));
  // as teclas extras de fabrica (Z, H, teclado numerico...) continuam valendo enquanto a acao nao foi mudada e ninguem escolheu aquela tecla
  const extras = (base, j, livre) => Object.fromEntries(Object.entries(base).filter(([c, a]) => livre(c, a) && (!(a in TECLA_FABRICA[j]) || CTRL.t[j][a] === TECLA_FABRICA[j][a])));
  MAPAS.t1 = { ...extras(TECLAS_GRUPO.t1, 0, c => !donas.has(c)), ...inverte(CTRL.t[0]) }; MAPAS.t2 = { ...extras(TECLAS_GRUPO.t2, 1, c => !donas.has(c)), ...inverte(CTRL.t[1]) };
  const setas = Object.fromEntries(DIRECOES.map(a => [TECLA_FABRICA[1][a], a]));
  MAPAS.t0 = { ...extras(TECLAS, 0, c => c !== codigoEntrar()), ...setas, ...inverte(CTRL.t[0]) }; for (const c of ['Enter', 'NumpadEnter']) MAPAS.t0[c] = 'start'; MAPAS.t0.Escape = 'pausa';
  MAPAS_PAD = CTRL.p.map(o => ({ 9: 'start', 12: 'cima', 13: 'baixo', 14: 'esq', 15: 'dir', ...inverte(o) }));
  Entrada.teclado = {}; for (const d in DISP) DISP[d].teclado = {};
}
function guardaControles() { montaMapas(); try { localStorage.setItem('code-exe-controles', JSON.stringify(CTRL)); } catch { /* vale so para esta partida */ } }
const mapaTeclas = () => J.cena === 'jogo' ? MAPAS.t0 : TECLAS;
function mapaPad(k) {      // cada controle usa a configuracao do jogador que esta com ele
  if (J.cena !== 'jogo') return PAD; if (!J.mesa) return MAPAS_PAD[0]; const i = [...J.mesa, ...J.entrando].findIndex(m => m.d === 'p' + k); return i < 0 ? PAD : MAPAS_PAD[i];
}
const codigoEntrar = () => Object.values(CTRL.t[0]).includes('Digit2') ? CTRL.t[1].soco : 'Digit2';      // tecla que chama o segundo jogador

// ---------- nomes na tela
function nomeTecla(c, curto) {
  if (CTRL.nomes[c]) return CTRL.nomes[c]; const n = NOME_TECLA[c]; if (n) return curto ? n[1] || n[0] : n[0];
  return /^(Key|Digit)/.test(c) ? c.slice(-1) : /^Numpad\d/.test(c) ? (curto ? 'N' : 'NUM ') + c.slice(-1) : { Slash: '/', Minus: '-', Equal: '=' }[c] || 'TECLA';
}
const teclaDe = (d, a, curto) => nomeTecla(CTRL.t[d === 't2' ? 1 : 0][a], curto), botaoDe = (i, a) => NOME_BOTAO[CTRL.p[i][a]];
function nomeAndar(d) { const l = ['cima', 'esq', 'baixo', 'dir'].map(a => CTRL.t[d === 't2' ? 1 : 0][a]); return l.every(c => c.startsWith('Arrow')) ? 'SETAS' : l.every(c => nomeTecla(c).length === 1) ? l.map(c => nomeTecla(c)).join('') : 'TECLAS'; }
const nomeAtaques = d => ['soco', 'chute', 'crocs', 'laser'].map(a => teclaDe(d, a, true)).reduce((s, n) => s + (s && (n.length > 1 || s.includes(' ')) ? ' ' : '') + n, '');
function ajudaDe(d, i = 0) {      // i: numero do jogador
  if (deLonge(d)) d = 't0'; if (!doTeclado(d)) { const b = a => botaoDe(i, a); return [b('soco') + ' ' + b('chute') + ': GOLPES', b('crocs') + ': ARMA', b('laser') + ': ESPECIAL', b('especial') + ': FÚRIA', b('corre') + ': CORRER', b('pulo') + ': PULO']; }
  const t = a => teclaDe(d, a, true); return [nomeAndar(d) + ': ANDAR', t('soco') + ' ' + t('chute') + ': GOLPES', t('crocs') + ': ARMA', t('laser') + ': ESPECIAL', t('especial') + ': FÚRIA', teclaDe(d, 'pulo') + ': PULO'];
}
const LETRA = { J: 'soco', K: 'chute', L: 'crocs', I: 'laser', U: 'especial' };
const comTeclas = l => l.map(([a, b]) => [a.replace(/\b[JKLIU]\b/g, c => teclaDe('t1', LETRA[c], true)), b]);      // a lista de golpes mostra as teclas escolhidas
const comandosBase = () => { const a = nomeAndar('t1'), p = CTRL.t[0].pulo; return [[a === 'SETAS' ? a : 'SETAS OU ' + a, 'ANDAR (2X CORRE)'], [nomeTecla(p) + (p === 'Space' && MAPAS.t0.KeyH === 'pulo' ? ' OU H' : ''), 'PULAR (OU CIMA 2X)']]; };

// ---------- trocar: se a tecla ja era de outra acao, as duas trocam de lugar. Nenhuma acao fica sem tecla
function trocaTecla(j, a, c) {
  const velha = CTRL.t[j][a]; let aviso = 'PRONTO!'; if (velha === c) return aviso;
  CTRL.t.forEach((o, k) => { for (const b in o) if (o[b] === c) { o[b] = velha; aviso = 'TROCOU COM ' + nomeAcao(b) + (k !== j ? ' DO JOGADOR ' + (k + 1) : ''); } }); CTRL.t[j][a] = c; guardaControles(); return aviso;
}
function trocaBotao(j, a, n) {
  const o = CTRL.p[j], velho = o[a]; let aviso = 'PRONTO!'; for (const b in o) if (b !== a && o[b] === n) { o[b] = velho; aviso = 'TROCOU COM ' + nomeAcao(b); } o[a] = n; guardaControles(); return aviso;
}
const nomeAcao = a => LISTA_ACOES.find(l => l[0] === a)[1];
function deFabrica(j) {      // devolve so o deste jogador; tecla que estava com o outro volta trocada
  if (j < 2) for (const [a] of LISTA_ACOES) trocaTecla(j, a, TECLA_FABRICA[j][a]); CTRL.p[j] = { ...BOTAO_FABRICA }; guardaControles();
}

// ---------- a tela. Linha 0: jogador; 1 a 11: acoes; 12: de fabrica; 13: voltar. Coluna 0: teclado; 1: controle
const LIN = { y: 47, passo: 11, n: 14 }, COL = [[158, 92], [256, 92]], ABA = i => [30 + i * 82, 78];
const temTeclado = m => m.j < 2, colunaDe = m => temTeclado(m) ? m.c : 1;
const mudaJogador = (m, j) => { m.j = (j + 4) % 4; m.aviso = null; Som.toca('pega'); };
const fixo = m => colunaDe(m) === 1 && m.i <= 4;      // no controle, andar e sempre no direcional ou no analogico
function abreControles() { Menu.abre('controles', { j: 0, c: 0, espera: 0, aviso: null }); }
function entraNaLinha(m) {
  if (m.i === 0) return mudaJogador(m, m.j + 1); if (m.i === 13) return Menu.volta(); if (m.i === 12) { deFabrica(m.j); m.aviso = 'JOGADOR ' + (m.j + 1) + ' COMO VEIO DE FÁBRICA'; Som.toca('item'); return; }
  if (fixo(m)) { m.aviso = 'ANDAR É NO DIRECIONAL OU NO ANALÓGICO'; Som.toca('vento'); return; } m.espera = 600; m.aviso = null; m.antes = fotoPads(); Som.toca('poder');
}
const fotoPads = () => controles().map(p => ({ index: p.index, axes: [...p.axes], buttons: [...p.buttons].map(b => ({ pressed: !!(b && b.pressed) })) }));
function terminaEspera(m, aviso, som = 'item') { m.espera = 0; m.aviso = aviso; Entrada.limpa(); Som.toca(som); }
function passoControles(m) {
  if (m.espera > 0) {
    Entrada.limpa(); const agora = fotoPads(); let b = -1; for (const p of agora) { const a = (m.antes || []).find(o => o.index === p.index); p.buttons.forEach((x, i) => { if (x.pressed && !(a && a.buttons[i] && a.buttons[i].pressed)) b = i; }); } m.antes = agora;
    if (b === 9 || (b >= 0 && colunaDe(m) === 0) || --m.espera === 0) return terminaEspera(m, 'NADA MUDOU', 'vento'); if (b in NOME_BOTAO) terminaEspera(m, trocaBotao(m.j, LISTA_ACOES[m.i - 1][0], b)); return;
  }
  const lado = Entrada.quer('dir') - Entrada.quer('esq'), sobe = Entrada.quer('baixo') - Entrada.quer('cima');
  if (sobe) { m.i = (m.i + sobe + LIN.n) % LIN.n; m.aviso = null; Som.toca('tecla'); }
  if (Entrada.quer('pausa') || Entrada.quer('chute')) return Menu.volta();
  if (lado) { if (m.i === 0) mudaJogador(m, m.j + lado); else if (temTeclado(m) && m.i < 12) { m.c = 1 - m.c; m.aviso = null; Som.toca('tecla'); } }
  else if (Entrada.quer('start') || Entrada.quer('soco') || Entrada.quer('pulo')) { Entrada.limpa(); entraNaLinha(m); }
}
addEventListener('keydown', e => {      // esperando a tecla nova: ela nao pode chegar ao resto do jogo
  const m = Menu.topo(); if (!m || m.id !== 'controles' || !m.espera) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
  if (e.code === 'Escape') return terminaEspera(m, 'NADA MUDOU', 'vento'); if (colunaDe(m) === 1) return;
  if (!teclaServe(e.code)) { m.aviso = 'ESSA TECLA NÃO PODE. TENTE OUTRA'; Som.toca('vento'); return; }
  const k = (e.key || '').toUpperCase(); if (!NOME_TECLA[e.code] && !/^(Key|Digit|Numpad)/.test(e.code) && k.length === 1 && FONTE[k.normalize('NFD')[0]]) CTRL.nomes[e.code] = k;      // o nome certo em qualquer teclado (ABNT2 tambem)
  terminaEspera(m, trocaTecla(m.j, LISTA_ACOES[m.i - 1][0], e.code));
}, true);
function desenhaControles(m) {
  ret(0, 0, VW, VH, 'rgba(16,8,30,.72)'); painel(20, 3, 344, 198); centro('CONTROLES', 8, '#ff6a4a', 2); const cor = COR_VAGA[m.j], pisca = J.t % 30 < 20;
  for (let i = 0; i < 4; i++) { const [x, w] = ABA(i), on = m.j === i, t = 'JOGADOR ' + (i + 1); ret(x, 26, w, 13, on ? COR_VAGA[i] : '#2a1a3c'); if (on && m.i === 0) { ret(x, 24, w, 1, '#fff'); ret(x, 40, w, 1, '#fff'); } texto(t, x + (w - larg(t)) / 2, 29, on ? '#1a1226' : COR_VAGA[i], 1, null); }
  if (temTeclado(m)) texto('TECLADO', COL[0][0] + 25, LIN.y, '#c8b8d0'); texto('CONTROLE', COL[1][0] + 22, LIN.y, '#c8b8d0');
  LISTA_ACOES.forEach(([a, n], k) => {
    const i = k + 1, y = LIN.y + i * LIN.passo, on = m.i === i; if (on) ret(26, y - 2, 332, 11, 'rgba(255,90,60,.22)'); texto(n, 40, y, on ? '#ffd65a' : '#fff');
    for (const c of temTeclado(m) ? [0, 1] : [1]) {
      const [x, w] = COL[c], aqui = on && colunaDe(m) === c, t = aqui && m.espera ? (pisca ? c ? 'APERTE...' : 'TECLA NOVA?' : '') : c ? (k < 4 ? 'DIRECIONAL' : botaoDe(m.j, a)) : nomeTecla(CTRL.t[m.j][a]), mudou = c ? k > 3 && CTRL.p[m.j][a] !== BOTAO_FABRICA[a] : CTRL.t[m.j][a] !== TECLA_FABRICA[m.j][a];
      ret(x, y - 2, w, 10, aqui ? cor : '#1a1226'); texto(t, x + (w - larg(t)) / 2, y - 1, aqui ? '#1a1226' : c && k < 4 ? '#7a6a8a' : mudou ? cor : '#fff', 1, null);
    }
  });
  if (!temTeclado(m)) { texto('SÓ COM CONTROLE', COL[0][0], LIN.y + 5 * LIN.passo, '#7a6a8a', 1, null); }
  ['VOLTAR AO DE FÁBRICA', 'PRONTO'].forEach((t, k) => { const y = LIN.y + (12 + k) * LIN.passo, on = m.i === 12 + k; if (on) ret(97, y - 2, 190, 11, 'rgba(255,90,60,.32)'); centro(t, y, on ? '#ffd65a' : '#fff'); });
  const semPad = m.espera && colunaDe(m) === 1 && !controles().length;
  centro(semPad ? 'LIGUE O CONTROLE E APERTE UM BOTÃO · ESC: CANCELAR' : m.aviso || (m.espera ? (colunaDe(m) ? 'APERTE O BOTÃO NOVO NO CONTROLE' : 'APERTE A TECLA NOVA') + ' · ESC: CANCELAR' : m.i ? 'SETAS: ANDAR · ENTER: MUDAR · ESC: VOLTAR' : 'LADOS: OUTRO JOGADOR · BAIXO: ESCOLHER A AÇÃO'), 205, m.aviso ? '#ffd65a' : '#46ecff');
}

// ---------- mouse
function alvoControles(e) {
  const r = tela.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH;
  if (y >= 24 && y < 41) { for (let i = 0; i < 4; i++) { const [a, w] = ABA(i); if (x >= a && x < a + w) return { i: 0, j: i }; } return null; }
  const i = Math.floor((y - LIN.y + 2) / LIN.passo); if (i < 1 || i >= LIN.n || x < 26 || x > 358) return null; return { i, c: x >= COL[1][0] ? 1 : x >= COL[0][0] ? 0 : undefined };
}
const telaControles = () => { const m = Menu.topo(); return m && m.id === 'controles' ? m : null; };
tela.addEventListener('mousemove', e => { const m = telaControles(); if (!m) return; const a = m.espera ? null : alvoControles(e); tela.style.cursor = a ? 'pointer' : ''; if (!a || a.i === 0) return; if (a.i !== m.i || (a.c !== undefined && a.c !== m.c)) { m.i = a.i; if (a.c !== undefined && a.i < 12) m.c = a.c; m.aviso = null; } });
tela.addEventListener('click', e => { const m = telaControles(); if (!m) return; if (m.espera) return terminaEspera(m, 'NADA MUDOU', 'vento'); const a = alvoControles(e); if (!a) return; m.i = a.i; if (a.i === 0) return mudaJogador(m, a.j); if (a.c !== undefined && a.i < 12) m.c = a.c; entraNaLinha(m); }, true);      // antes do clique do menu: o clique que abre esta tela nao pode valer nela
montaMapas();
