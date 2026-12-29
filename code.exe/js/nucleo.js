// Tela, imagens, fonte e controles.
'use strict';
const VERSAO = (document.currentScript.src.match(/\?v=\d+/) || [''])[0];      // muda a cada atualizacao: o navegador nao reaproveita desenho antigo
const VW = 384, VH = 216, RUA_MIN = 148, RUA_MAX = 210, GRAV = 0.28;
const tela = document.getElementById('tela');
const g = tela.getContext('2d');
g.imageSmoothingEnabled = false;

let ESC = 2;
function ajustarTela() {
  const d = window.devicePixelRatio || 1;
  const livre = Math.min(innerWidth * d / VW, innerHeight * d / VH);
  const k = (livre >= 1 ? Math.floor(livre) : livre) / d;   // escala inteira: pixel sempre quadrado
  const f = Math.floor(livre); ESC = f <= 2 ? 2 : f <= 6 ? f : f / Math.ceil(f / 6) % 1 ? 6 : f / Math.ceil(f / 6);   // pontos reais por ponto do jogo
  tela.width = VW * ESC; tela.height = VH * ESC; g.imageSmoothingEnabled = false;
  tela.style.width = VW * k + 'px'; tela.style.height = VH * k + 'px';
}
addEventListener('resize', ajustarTela); ajustarTela();

const rnd = (a, b) => a + Math.random() * (b - a);
const sorteia = l => l[Math.random() * l.length | 0];
const lim = (v, a, b) => v < a ? a : v > b ? b : v;

// ---------- imagens
const IMG = {}, BRANCO = {};
const CENARIO = ['carro0', 'carro1', 'carro2', ...IMAGENS_FASES];
function carregar() {
  return Promise.all([...Object.keys(SPRITES), ...CENARIO].map(n => new Promise((ok, erro) => {
    const im = new Image();
    im.onload = () => {
      IMG[n] = im;
      ok();
    };
    const busca = () => { im.src = 'assets/' + n + '.png' + VERSAO; };
    let falhas = 0;      // servidor ocupado pode recusar uma imagem: espera um pouco e pede de novo
    im.onerror = () => { if (++falhas < 4) setTimeout(busca, falhas * 300); else erro(new Error('Imagem não encontrada: ' + n)); };
    busca();
  })));
}
// silhueta branca para o clarao do golpe: feita na primeira vez que alguem apanha
function silhueta(n) {
  if (BRANCO[n]) return BRANCO[n];
  const im = IMG[n], c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  return BRANCO[n] = c;
}
// folhas com s.e = 2 tem o dobro de detalhe (Gabriel e Cassio)
function quadro(folha, q, x, y, branco, w, h) {
  const s = SPRITES[folha], e = s.e || 1; w = w || s.w; h = h || s.h;
  g.imageSmoothingEnabled = e > 1 && ESC % e > 0;
  g.drawImage(branco ? silhueta(folha) : IMG[folha], q % s.cols * s.w * e, Math.floor(q / s.cols) * s.h * e, w * e, h * e, x, y, w, h);
  g.imageSmoothingEnabled = false;
}
// cenario com o dobro de pontos (2 por ponto do jogo): as medidas aqui sao sempre as do jogo
function cenario(nome, sx, sy, w, h, x, y, lw = w, lh = h) {
  const e = 2; g.imageSmoothingEnabled = ESC % e > 0; g.drawImage(IMG[nome], Math.round(sx * e), Math.round(sy * e), Math.round(w * e), Math.round(h * e), x, y, lw, lh); g.imageSmoothingEnabled = false;
}
const telaInteira = (nome, x = 0, y = 0) => cenario(nome, 0, 0, VW, VH, x, y);
function sprite(folha, anim, i, x, y, dir = 1, op = {}) {
  const s = SPRITES[folha], l = s.anims[anim], q = l[Math.floor(i) % l.length];
  g.save();
  g.translate(Math.round(x), Math.round(y));
  if (dir < 0) g.scale(-1, 1);
  if (op.alfa !== undefined) g.globalAlpha = op.alfa;
  quadro(folha, q, -s.ox, -s.oy, op.branco);
  g.restore();
}
function ret(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function elipse(x, y, rx, ry, c) {
  g.fillStyle = c; x = Math.round(x); y = Math.round(y);
  for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2)); g.fillRect(x - w, y + j, w * 2, 1); }
}

// ---------- fonte 5x7 com acentos
FONTE['·'] = [0, 0, 24, 24, 0];
const ACENTOS = { '\u0301': [[3, -2], [2, -1]], '\u0300': [[1, -2], [2, -1]], '\u0302': [[2, -3], [1, -2], [3, -2]],
  '\u0303': [[1, -2], [2, -3], [3, -2], [4, -3]], '\u0327': [[2, 7], [3, 8], [2, 9]] };
const larg = (t, k = 1) => t.length * 6 * k - k;
function texto(t, x, y, c = '#fff', k = 1, sombra = '#140c16') {
  t = t.toUpperCase();
  x = Math.round(x); y = Math.round(y);
  const pinta = (ox, oy, cor) => {
    g.fillStyle = cor; let px = x + ox;
    for (const ch of t) {
      const [b, ...marcas] = ch.normalize('NFD');
      (FONTE[b] || FONTE['?']).forEach((col, i) => { for (let r = 0; r < 7; r++) if (col >> r & 1) g.fillRect(px + i * k, y + oy + r * k, k, k); });
      for (const m of marcas) for (const [a, r] of ACENTOS[m] || []) g.fillRect(px + a * k, y + oy + r * k, k, k);
      px += 6 * k;
    }
  };
  if (sombra) { pinta(k, k, sombra); pinta(0, k, sombra); pinta(k, 0, sombra); pinta(-1, 0, sombra); pinta(0, -1, sombra); }
  pinta(0, 0, c);
}
const centro = (t, y, c, k = 1, s) => texto(t, (VW - larg(t, k)) / 2, y, c, k, s);

// ---------- controles
const TECLAS = {
  ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo',
  KeyJ: 'soco', KeyZ: 'soco', KeyK: 'chute', KeyX: 'chute', KeyL: 'crocs', KeyC: 'crocs', KeyI: 'laser', KeyV: 'especial',
  KeyU: 'especial', KeyB: 'laser', Space: 'pulo', KeyH: 'pulo', KeyN: 'pulo', ShiftLeft: 'corre', ShiftRight: 'corre', Enter: 'start', NumpadEnter: 'start', KeyP: 'pausa', Escape: 'pausa', KeyM: 'mudo' };
const PAD = { 0: 'pulo', 1: 'chute', 2: 'soco', 3: 'crocs', 4: 'especial', 5: 'laser', 7: 'corre', 9: 'start', 12: 'cima', 13: 'baixo', 14: 'esq', 15: 'dir' };
const controles = () => navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
function botoes(p, mapa = PAD) {      // o que esta apertado neste controle
  const l = {}; if (!p) return l;
  for (const i in mapa) if (p.buttons[i] && p.buttons[i].pressed) l[mapa[i]] = true;
  if (p.axes[0] < -.4) l.esq = true; if (p.axes[0] > .4) l.dir = true; if (p.axes[1] < -.4) l.cima = true; if (p.axes[1] > .4) l.baixo = true;
  return l;
}
const Entrada = {
  teclado: {}, pad: {}, buf: {}, toque: {}, duplo: 0, usouPad: false, foto: [], deTecla: {},
  tem(a) { return !!(this.teclado[a] || this.pad[a]); },
  aperta(a) {
    this.buf[a] = a === 'pulo' ? 16 : 9;      // o pulo espera um pouco mais: vale ate no meio de um golpe
    if (a === 'cima') { if (this.toque.cima > 0 && J.cena === 'jogo') { this.buf.pulo = 16; this.toque = {}; } else this.toque = { cima: 14 }; }      // cima duas vezes tambem pula
    if (a === 'esq' || a === 'dir') { this.duplo = this.toque[a] > 0 ? (a === 'dir' ? 1 : -1) : 0; this.toque = { [a]: 14 }; }
  },
  quer(a) { if (this.buf[a] > 0) { this.buf[a] = 0; return true; } return false; },
  quadro() {
    const agora = fotoPads(), le = l => Object.assign({}, ...l.map(p => botoes(p, mapaPad(p.index)))), novo = le(agora), antes = le(this.foto); this.foto = agora;      // qualquer controle mexe nos menus e no jogo de um so; o de antes e lido no mesmo mapa, senao voltar da pausa viraria golpe
    for (const a in novo) if (!antes[a]) { this.aperta(a); this.usouPad = true; }
    this.pad = novo;
  },
  gasta() { for (const a in this.buf) if (this.buf[a] > 0) this.buf[a]--; for (const a in this.toque) if (this.toque[a] > 0) this.toque[a]--; },
  limpa() { this.buf = {}; this.duplo = 0; },
};
addEventListener('keydown', e => {
  const m = mapaTeclas(), a = m[e.code] || m[e.key]; if (!a) return;
  e.preventDefault(); Som.acorda();
  if (!e.repeat) { Entrada.teclado[a] = true; Entrada.deTecla[e.code] = a; Entrada.aperta(a); }
});
addEventListener('keyup', e => { const a = Entrada.deTecla[e.code]; if (a) Entrada.teclado[a] = false; delete Entrada.deTecla[e.code]; });      // solta o que ela apertou, mesmo que o mapa tenha mudado
