// Entrar no meio da partida: quem aperta 2 no teclado, ou START em um controle livre, escolhe o heroi no alto da tela e cai na luta. Ate 4 jogadores; o jogo nao para.
'use strict';
J.entrando = [];      // quem ainda esta escolhendo: { d: aparelho, i: heroi, t, ok }
const VISTO = { t: 0, uso: {}, start: {}, apertou: [], pediu: false }, SEGURANDO = new Set();
DISP.t0 = novoCtl();      // teclado inteiro: vale enquanto so uma pessoa usa o teclado
const doTeclado = d => d[0] === 't', mapaDe = d => MAPAS[d];
addEventListener('keydown', e => {
  SEGURANDO.add(e.code); const a = MAPAS.t0[e.code]; if (e.repeat) return;
  if (a && aparelhos().includes('t0')) { DISP.t0.teclado[a] = true; DISP.t0.aperta(a); }
  if (J.cena === 'jogo' && (e.code === teclaEntrar() || (teclaEntrar() === 'Digit2' && e.code === 'Numpad2' && !MAPAS.t0.Numpad2))) VISTO.pediu = true;
});
addEventListener('keyup', e => { SEGURANDO.delete(e.code); const a = MAPAS.t0[e.code]; if (a) DISP.t0.teclado[a] = false; });
addEventListener('blur', () => SEGURANDO.clear());
const aparelhos = () => [...(J.mesa || []), ...J.entrando].map(m => m.d);
const vagasLivres = () => 4 - Math.max(1, (J.mesa || []).length) - J.entrando.length;
const teclaEntrar = () => aparelhos().includes('t2') ? CTRL.t[0].soco : codigoEntrar();      // o 2 ja e golpe de quem usa as setas
const cabeTeclado = () => !J.mesa || aparelhos().filter(doTeclado).length < 2;

function olhaAparelhos() {      // guarda quem mexeu por ultimo: e assim que se sabe se o START e de quem ja joga (pausa) ou de alguem novo (entra)
  VISTO.t++; VISTO.apertou = [];
  for (const p of controles()) { const b = botoes(p, mapaPad(p.index)), s = !!b.start, k = p.index; if (k > 3) continue; if (s && !VISTO.start[k]) VISTO.apertou.push('p' + k); VISTO.start[k] = s; delete b.start; if (Object.keys(b).length) VISTO.uso['p' + k] = VISTO.t; }
  for (const a in Entrada.teclado) if (Entrada.teclado[a] && !['start', 'pausa', 'mudo'].includes(a)) VISTO.uso.t0 = VISTO.t;
}
const quemJoga = menos => Object.keys(VISTO.uso).filter(d => d !== menos && VISTO.t - VISTO.uso[d] < 600).sort((a, b) => VISTO.uso[b] - VISTO.uso[a])[0];
function poeAparelho(o, d) {      // o: lugar na mesa ou na fila; quem ja esta com a tecla apertada continua andando
  const c = DISP[d], k = J.mesa.indexOf(o); o.d = d; c.limpa(); c.toque = {};
  if (deLonge(d)) { /* os botoes chegam pela internet: ver js/online.js */ } else if (doTeclado(d)) { c.teclado = {}; for (const t of SEGURANDO) if (mapaDe(d)[t]) c.teclado[mapaDe(d)[t]] = true; } else { c.foto = fotoPads().find(p => p.index === +d[1]); c.pad = botoes(c.foto, mapaPad(+d[1])); }
  if (k >= 0 && J.grupo) J.grupo[k].ctl = c;
}
const lembra = (P, txt, z) => J.part.push({ txt, x: P.x, y: P.y, z, vx: 0, vy: 0, vz: 0, g: 0, c: '#fff', t: 170 });      // as teclas de cada um, paradas em cima dele
function entraNaFila(d, dono = 't0') {
  if (!J.mesa) { J.mesa = [{ d: dono, pers: J.ph.pers }]; J.grupo = [J.ph]; poeAparelho(J.mesa[0], dono); }
  if (doTeclado(d)) {      // o segundo do teclado divide as teclas com o primeiro
    const l = [...J.mesa, ...J.entrando], t = l.filter(m => doTeclado(m.d)); if (t.length > 1) return;
    if (!t.length) d = 't0'; else if (t[0].d === 't2') d = 't1'; else { d = 't2'; if (t[0].d === 't0') { poeAparelho(t[0], 't1'); const P = J.grupo[J.mesa.indexOf(t[0])]; if (P) lembra(P, 'AGORA: ' + nomeAndar('t1') + ' + ' + nomeAtaques('t1'), 100); } }
  }
  const v = { d, i: 0, t: 0, ok: false }; J.entrando.push(v); poeAparelho(v, d); if (!heroiLivre(v)) outroHeroi(v, 1); Som.toca('poder');
}
const heroiLivre = v => liberado(HEROIS[v.i]) && !naJaula(HEROIS[v.i]) && !J.mesa.some(m => m.pers === HEROIS[v.i]) && !J.entrando.some(o => o !== v && o.i === v.i);
function outroHeroi(v, s) { do v.i = (v.i + s + HEROIS.length) % HEROIS.length; while (!heroiLivre(v)); }
function saiDaFila(v) {
  J.entrando = J.entrando.filter(o => o !== v); const t = [...J.mesa, ...J.entrando].filter(m => doTeclado(m.d)); if (t.length === 1 && t[0].d === 't1') poeAparelho(t[0], 't0');      // sobrou um: o teclado volta a ser todo dele
  if (!J.entrando.length) soUmDeNovo();
}
function soUmDeNovo() { if (!J.mesa || J.mesa.length > 1 || deLonge(J.mesa[0].d)) return; J.mesa = null; J.grupo = null; if (J.ph) delete J.ph.ctl; Entrada.limpa(); }
function esvaziaFila() { if (!J.entrando.length) return; J.entrando = []; soUmDeNovo(); }
const podeNascer = () => !travado() && !time().some(P => P.est === 'puxado') && !J.inimigos.some(e => e.est === 'ajoelha');
function nasce(v) {
  const L = lider(), antes = [vidaGrupo(false), vidaGrupo(true)], P = Object.assign(novoHeroi(HEROIS[v.i], lim(L.x - 30, J.cam + 20, J.cam + VW - 20)), { ctl: DISP[v.d], y: lim(L.y + (L.y > 180 ? -14 : 14), RUA_MIN, RUA_MAX), pod: { ...L.pod }, inv: 150 });
  J.entrando = J.entrando.filter(o => o !== v); J.mesa.push({ d: v.d, pers: P.pers }); J.grupo.push(P); P.ctl.limpa(); muda(P, 'levanta');
  for (const e of J.inimigos) if (e.hp > 0) { const k = vidaGrupo(!!e.chefe) / antes[+!!e.chefe]; e.hp *= k; e.hpMax *= k; } reforco();      // quem ja estava na tela tambem ganha a vida do grupo maior
  const c = COR_VAGA[J.grupo.length - 1]; flutua(PERS[P.pers].nome + ' ENTROU!', P.x, P.y, 74, c, 90); if (v.d === 't2') lembra(P, nomeAndar('t2') + ' + ' + nomeAtaques('t2'), 88); Som.toca('poder'); J.aneis.push({ x: P.x, y: P.y, z: 10, r: 8, v: 5, t: 20, c }); solta(20, P.x, P.y, 26, [c, '#fff'], 3);
}
function passoEntradas() {
  if (J.cena !== 'jogo') { VISTO.pediu = false; if (J.cena !== 'pausa') esvaziaFila(); return; }
  if (VISTO.pediu && vagasLivres() > 0 && cabeTeclado()) entraNaFila('t2', quemJoga() || 't0'); VISTO.pediu = false;
  for (const d of VISTO.apertou) {
    if (aparelhos().includes(d)) { if (J.entrando.some(v => v.d === d)) Entrada.buf.start = 0; continue; }
    const dono = J.mesa ? null : quemJoga(d); if (!J.mesa && (!dono || VISTO.apertou.length > 1)) continue;      // sozinho, com o proprio controle (ou um controle que aparece duas vezes): e pausa
    Entrada.buf.start = 0; if (vagasLivres() > 0) entraNaFila(d, dono);
  }
  for (const v of [...J.entrando]) {
    const c = DISP[v.d], lado = c.quer('dir') - c.quer('esq'); v.t++;
    if (v.ok) { if (podeNascer()) nasce(v); continue; }
    if (lado) { outroHeroi(v, lado); v.t = 0; Som.toca('pega'); }
    if (c.quer('soco') || c.quer('pulo') || c.quer('start')) { v.ok = true; Som.toca('item'); if (podeNascer()) nasce(v); } else if (c.quer('chute') || v.t > 900) { saiDaFila(v); Som.toca('vento'); }
  }
}

// ---------- no alto da tela
function desenhaFila(x0, passo, w) {      // no lugar onde vai ficar o placar do jogador novo
  J.entrando.forEach((v, k) => {
    const i = J.grupo.length + k, x = x0 + i * passo, c = COR_VAGA[i], h = HEROIS[v.i], f = PERS[h], rf = SPRITES[h].anims.rosto ? h : 'obj', b = J.t % 30 < 15 ? 0 : 1;
    ret(x, 4, w, 24, 'rgba(16,8,30,.6)'); ret(x, 4, 22, 24, c); ret(x + 1, 5, 20, 22, '#3a2450'); quadro(rf, SPRITES[rf].anims[f.rosto][0], x + 1, 7, false, 20, 19);
    texto('<', x + 25 - b, 5, c); texto(f.nome, x + 33, 5, '#fff'); texto('>', x + 35 + larg(f.nome) + b, 5, c); texto(v.ok ? 'JÁ VAI...' : (doTeclado(v.d) ? teclaDe(v.d, 'soco', true) : deLonge(v.d) ? teclaOnline('soco') : botaoDe(i, 'soco')) + ': ENTRAR', x + 25, 17, v.ok || J.t % 40 < 28 ? '#ffd65a' : '#8a7a98');
  });
}
function avisaVagas(n) {      // n: lugares ocupados no alto. Bem apagado, e a frase so aparece de vez em quando
  if (n > 3 || J.cena !== 'jogo' || travado() || time().some(P => P.est === 'puxado')) return;
  const x = n < 2 ? 152 : n < 3 ? 238 : 325, y = n < 3 ? 5 : 16, frase = J.t % 900 < 260; g.globalAlpha = frase ? .7 : .38;
  for (let i = n; i < 4; i++) texto(i + 1 + 'P', x + (i - n) * 17, y, COR_VAGA[i], 1, null);
  if (frase) { if (n < 3) texto((cabeTeclado() ? nomeTecla(teclaEntrar(), true) + ' OU ' : '') + 'START: ENTRAR', x, y + 10, '#fff', 1, null); else texto(cabeTeclado() ? 'TECLA ' + nomeTecla(teclaEntrar(), true) : 'START', x, y + 9, '#fff', 1, null); }
  g.globalAlpha = 1;
}
