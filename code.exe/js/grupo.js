// Jogar em grupo: de 2 a 4 jogadores na mesma tela, cada um com um heroi. Teclado (dois jogadores) e controles.
// O jogo inteiro pergunta por J.ph, "o heroi da vez": aqui cada jogador ocupa essa vaga na sua hora, com os botoes dele. Com um jogador so, nada disso entra em acao.
'use strict';
const COR_VAGA = ['#ffd65a', '#46ecff', '#ff8ac0', '#8cf082'], CAMPOS = ['teclado', 'pad', 'buf', 'toque', 'duplo'];
const novoCtl = () => Object.assign(Object.create(Entrada), { teclado: {}, pad: {}, buf: {}, toque: {}, duplo: 0, foto: null });
const DISP = { t1: novoCtl(), t2: novoCtl(), p0: novoCtl(), p1: novoCtl(), p2: novoCtl(), p3: novoCtl() };
const TECLAS_GRUPO = {
  t1: { KeyA: 'esq', KeyD: 'dir', KeyW: 'cima', KeyS: 'baixo', KeyJ: 'soco', KeyK: 'chute', KeyL: 'crocs', KeyI: 'laser', KeyU: 'especial', Space: 'pulo', KeyH: 'pulo', ShiftLeft: 'corre' },
  t2: { ArrowLeft: 'esq', ArrowRight: 'dir', ArrowUp: 'cima', ArrowDown: 'baixo', Numpad1: 'soco', Numpad2: 'chute', Numpad3: 'crocs', Numpad4: 'laser', Numpad5: 'especial', Numpad0: 'pulo', Digit1: 'soco', Digit2: 'chute', Digit3: 'crocs', Digit4: 'laser', Digit5: 'especial', Digit6: 'corre', Numpad6: 'corre', Digit0: 'pulo', Comma: 'soco', Period: 'chute', Slash: 'crocs', Semicolon: 'laser', Quote: 'especial', ShiftRight: 'pulo' } };
const nomeDisp = d => d === 't1' ? 'TECLADO 1' : d === 't2' ? 'TECLADO 2' : deLonge(d) ? 'PELA INTERNET' : 'CONTROLE ' + (+d[1] + 1);
const usaGrupo = () => J.cena === 'sala' || !!J.mesa;
addEventListener('keydown', e => { for (const d of ['t1', 't2']) { const a = MAPAS[d][e.code]; if (!a || !usaGrupo()) continue; e.preventDefault(); if (!e.repeat) { DISP[d].teclado[a] = true; DISP[d].aperta(a); } } });
addEventListener('keyup', e => { for (const d of ['t1', 't2']) { const a = MAPAS[d][e.code]; if (a) DISP[d].teclado[a] = false; } });
addEventListener('blur', () => { for (const d in DISP) { DISP[d].teclado = {}; DISP[d].pad = {}; } });
function lePads() { const l = fotoPads(); for (let k = 0; k < 4; k++) { const c = DISP['p' + k], p = l.find(p => p.index === k), m = mapaPad(k), novo = botoes(p, m), antes = botoes(c.foto, m); for (const a in novo) if (!antes[a]) c.aperta(a); c.pad = novo; c.foto = p; } }
const limpaGrupo = () => { for (const d in DISP) DISP[d].limpa(); };
const gastaGrupo = () => { for (const d in DISP) DISP[d].gasta(); };

// ---------- quem esta jogando
const emGrupo = () => !!J.grupo && J.grupo.length > 1;
const time = () => emGrupo() ? J.grupo : J.ph ? [J.ph] : [];
const emPe = () => time().filter(P => P.est !== 'fora');
const comVida = () => emPe().filter(P => P.hp > 0);      // quem ainda pode ser curado
const lider = () => emPe()[0] || J.ph;
const travador = () => time().find(P => TRAVA.includes(P.est));
const donoDe = pers => time().find(P => P.pers === pers) || J.ph;
const perto = (l, o) => l.reduce((m, P) => Math.hypot(P.x - o.x, (P.y - o.y) * 2) < Math.hypot(m.x - o.x, (m.y - o.y) * 2) ? P : m, l[0]);
function com(P, f) { const antes = J.ph; J.ph = P; try { return f(P); } finally { J.ph = antes; } }      // so troca o heroi da vez
function como(P, f) {      // troca o heroi e os botoes
  const E = P.ctl; if (!E) return com(P, f); const meus = {}; for (const c of CAMPOS) { meus[c] = Entrada[c]; Entrada[c] = E[c]; }
  try { return com(P, f); } finally { for (const c of CAMPOS) { E[c] = Entrada[c]; Entrada[c] = meus[c]; } }
}
function alvoDe(e) {      // cada robo escolhe o heroi mais perto e fica com ele por um tempo; no meio do golpe nao troca
  const dono = time().find(P => P.preso === e || P.est === 'puxado'); if (dono) return dono;
  const vivos = comVida(), l = vivos.length ? vivos : time(); e.trocaAlvo = (e.trocaAlvo || 0) - 1;
  if (!l.includes(e.quem) || (e.trocaAlvo <= 0 && !e.vez && ['anda', 'chega', 'ajoelha'].includes(e.est))) { e.quem = perto(l, e); e.trocaAlvo = rnd(50, 110); } return e.quem;
}
const DONO_TIRO = { sola: 'ph', gol: 'ph', ciranda: 'ph', urubu: 'ph', boliche: 'gabriel', pendrive: 'cassio', bug: 'cassio', parede: 'cassio', clone: 'cassio', energia: 'cassio', sentinela: 'breno', mega: 'breno' };
const alvoDoTiro = p => { const h = DONO_TIRO[p.tipo] || (PROJ_DINO.includes(p.tipo) ? 'dino' : PROJ_GUSTAVO.includes(p.tipo) ? 'gustavo' : donoNovo(p.tipo)); if (h) return donoDe(h); const l = comVida(); return l.length ? perto(l, p) : lider(); };
// cada jogador que entra traz mais robos, com mais vida e batendo mais forte; quem sai leva isso embora
const extras = () => emGrupo() ? J.grupo.length - 1 : 0;
const forcaGrupo = () => 1 + extras() * .35;
const vidaGrupo = chefe => 1 + extras() * (chefe ? .7 : .35);
const engrossa = l => { const a = l.map(t => t.replace('^', '')), n = (extras() ? extras() + 1 : 0) + difAtual().extra; return [...l, ...Array.from({ length: n }, (_, i) => a[i % a.length])]; };

function passoGrupo() {
  for (const P of J.grupo) { if (P.est === 'fora') continue; const tr = travador(); if (tr && tr !== P) continue; como(P, atualizaPH); if (J.cena !== 'jogo') return; }
  J.ph = lider();
}
function caiDoGrupo(P) {      // acabou a vida dele: volta quando os amigos limparem a area
  muda(P, 'fora'); soltaPreso(P); P.ags = []; P.bando = []; P.z = 0; if (emPe().length) { flutua(PERS[P.pers].nome + ' CAIU!', P.x, P.y, 60, '#ff8a7a', 90); return true; } return false;
}
function voltamOsCaidos(vidas = 1) {
  if (!emGrupo()) return; const L = lider();
  for (const P of J.grupo) if (P.est === 'fora') { Object.assign(P, { vidas, hp: P.hpMax, en: 60, inv: 150, x: lim(L.x - 24, J.cam + 20, J.cam + VW - 20), y: L.y, z: 0 }); recolheArma(P); muda(P, 'levanta'); flutua(PERS[P.pers].nome + ' VOLTOU!', P.x, P.y, 70, '#8cf082', 80); Som.toca('poder'); J.aneis.push({ x: P.x, y: P.y, z: 10, r: 8, v: 5, t: 20, c: '#8cf082' }); }
}
function festaDoTime() {      // todos comemoram ao mesmo tempo, espalhados pela tela
  const l = time(); if (emGrupo()) voltamOsCaidos(); l.forEach((P, i) => com(P, () => comecaFesta(P, l.length > 1 ? J.cam + VW * (i + .5) / l.length : null, l.length > 1 ? [184, 200, 176, 194][i] : 186)));
}
const passaFesta = () => { for (const P of time()) com(P, () => atualizaFesta(P)); };
const festaN = () => Math.min(...time().map(P => P.festa ? P.festa.n : 0));
const pulaFesta = n => { for (const P of time()) if (P.festa) { P.festa.chegou = true; P.festa.n = Math.max(P.festa.n, n); } };

// ---------- placar de cada um
function painelGrupo() {
  const n = J.grupo.length + J.entrando.length, w = 92, passo = n > 3 ? 95 : n > 2 ? 110 : 130, x0 = n > 3 ? 4 : 5;
  J.grupo.forEach((P, i) => com(P, () => {
    const x = x0 + i * passo, c = COR_VAGA[i], f = ficha(), fora = P.est === 'fora', rf = SPRITES[P.pers].anims.rosto ? P.pers : 'obj'; if (fora) g.globalAlpha = .45;
    ret(x, 4, 22, 24, c); ret(x + 1, 5, 20, 22, '#3a2450'); quadro(rf, SPRITES[rf].anims[f.rosto][0], x + 1, 7, false, 20, 19);
    texto(f.nome, x + 25, 4, '#fff'); texto('x' + P.vidas, x + 28 + larg(f.nome), 4, '#ffd65a');
    barra(x + 26, 13, w - 29, 4, P.hp / P.hpMax, P.hp > 30 || J.t % 16 < 8 ? '#ffd23c' : '#ff5a3c'); barraEspecial(P, x + 26, 20, 44, 4); barraFuria(P, x + 26, 27, 44, 4);
    for (let k = 0; k < P.arma; k++) { ret(x + 75 + k * 7, 20, 5, 5, '#140c16'); ret(x + 76 + k * 7, 21, 3, 3, k < P.crocs ? f.cor : '#4a3a5a'); }
    g.globalAlpha = 1; if (fora) texto('CAIU', x + 34, 13, '#ff8a7a'); if (P.pers === 'dino' && P.est !== 'live' && !fora) { g.save(); g.translate(x - 58, -4); hudDino(P); g.restore(); }
    if (P.pers === 'gustavo' && P.est !== 'ciclone' && !fora) { g.save(); g.translate(x - 58, -4); hudGustavo(P); g.restore(); }
    if (NOVOS[P.pers] && !EM_ESPECIAL.includes(P.est) && !fora) { g.save(); g.translate(x - 58, -4); novo(P).hud(P); g.restore(); }
  }));
  desenhaFila(x0, passo, w); avisaVagas(n); const s = String(J.placar).padStart(6, '0'); if (n < 4) texto(s, VW - 6 - larg(s), 5, '#fff'); else texto(s, VW - 6 - larg(s), 47, '#fff');
}
function marcaJogador(P) {      // 1P, 2P... em cima da cabeca
  if (!emGrupo() || J.cena !== 'jogo' || travado() || P.est === 'puxado') return; const i = J.grupo.indexOf(P), x = Math.round(P.x - J.cam), y = Math.round(P.y - P.z - 76); texto(i + 1 + 'P', x - 5, y, COR_VAGA[i]); for (let k = 0; k < 3; k++) ret(x - 2 + k, y + 9 + k, 5 - k * 2, 1, COR_VAGA[i]);
}

// ---------- sala: cada um entra com o seu teclado ou controle e escolhe um heroi
function vaiSala() { const antes = J.mesa; limpaPartida(); J.cena = 'sala'; J.t = 0; Menu.pilha = []; limpaGrupo(); Entrada.limpa(); J.sala = { vagas: antes ? antes.map(m => ({ d: m.d === 't0' ? 't1' : m.d, i: HEROIS.indexOf(m.pers), ok: false })) : [], fase: J.inicio || 0 }; J.mesa = null; }
function passoSala() {
  const S = J.sala; if (Entrada.quer('pausa')) return vaiTitulo();
  const livre = (i, v) => liberado(HEROIS[i]) && !S.vagas.some(o => o !== v && o.i === i), anda = (v, s) => { do v.i = (v.i + s + HEROIS.length) % HEROIS.length; while (!livre(v.i, v)); };
  const pronto = () => S.vagas.length > 1 && S.vagas.every(v => v.ok); let vai = Entrada.quer('start');
  for (const d in DISP) {
    const c = DISP[d], v = S.vagas.find(o => o.d === d), conf = c.quer('soco') || c.quer('pulo') || c.quer('start');
    if (!v) { if (conf && S.vagas.length < 4) { const n = { d, i: 0, ok: false }; if (!livre(0, n)) anda(n, 1); S.vagas.push(n); Som.toca('poder'); } c.limpa(); continue; }
    const lado = c.quer('dir') - c.quer('esq'), sobe = c.quer('cima') - c.quer('baixo');
    if (!v.ok) { if (lado) { anda(v, lado); Som.toca('pega'); } if (conf) { v.ok = true; Som.toca('item'); } else if (c.quer('chute')) { S.vagas = S.vagas.filter(o => o !== v); Som.toca('vento'); } }
    else if (c.quer('chute')) { v.ok = false; Som.toca('vento'); } else { if (sobe) { S.fase = (S.fase + sobe + FASES.length) % FASES.length; Som.toca('tecla'); } if (conf && pronto()) vai = true; }
  }
  if (vai && pronto() && J.t > 15) { J.mesa = S.vagas.map(v => ({ d: v.d, pers: HEROIS[v.i] })); J.pers = J.mesa[0].pers; Som.toca('vai'); limpaGrupo(); iniciaFase(S.fase, J.leva); }
}
function desenhaEspera() {
  const S = J.sala; desenhaCenario(700); ret(0, 0, VW, VH, 'rgba(16,8,30,.7)'); centro('JOGAR EM GRUPO', 3, '#ffd65a'); linhaOnline();
  for (let i = 0; i < 4; i++) {
    const v = S.vagas[i], x = 5 + i * 94, L = 92, c = COR_VAGA[i]; ret(x, 25, L, 152, v ? c : '#5a4c68'); ret(x + 1, 26, L - 2, 150, v ? '#2a1a3c' : '#1a1226'); const meio = (t, y, cor, k = 1) => texto(t, x + (L - larg(t, k)) / 2, y, cor, k);
    meio('JOGADOR ' + (i + 1), 30, v ? c : '#8a7a98');
    if (!v) { if (i === S.vagas.length && J.t % 50 < 36) { meio('APERTE', 70, '#fff'); meio('PARA ENTRAR', 81, '#fff'); } const u = d => S.vagas.some(o => o.d === d); meio(u('t1') ? '' : teclaDe('t1', 'soco', true) + ' (TECLADO 1)', 104, '#c8b8d0'); meio(u('t2') ? '' : teclaDe('t2', 'soco', true) + ' (TECLADO 2)', 116, '#c8b8d0'); meio('A (CONTROLE)', 128, '#c8b8d0'); continue; }
    const h = HEROIS[v.i], f = PERS[h], s = SPRITES[h], a = v.ok ? 'vitoria' : 'idle', q = s.anims[a][Math.floor(J.t / 12) % s.anims[a].length]; meio(nomeDisp(v.d), 40, '#c8b8d0');
    g.save(); g.beginPath(); g.rect(x + 1, 48, L - 2, 65); g.clip(); g.translate(x + L / 2 - 2, 111); elipse(0, 0, 14, 2, 'rgba(12,8,20,.6)'); quadro(h, q, -s.ox, -s.oy); g.restore(); if (!v.ok) { const b = J.t % 30 < 15 ? 0 : 1; texto('<', x + 5 - b, 84, c); texto('>', x + L - 10 + b, 84, c); }
    ret(x + 1, 114, L - 2, 11, v.ok ? '#1e6a3c' : '#4a2e60'); meio(v.ok ? 'PRONTO!' : f.nome, 116, v.ok ? '#fff' : f.cor); ajudaDe(v.d, i).forEach((t, k) => texto(t, x + 6, 128 + k * 8, '#c8b8d0', 1, null));
  }
  const n = S.vagas.length, todos = n > 1 && S.vagas.every(v => v.ok); centro('FASE ' + (S.fase + 1) + ': ' + FASES[S.fase].nome, 181, FASES[S.fase].cor);
  centro(todos ? 'ENTER OU SOCO: COMEÇAR · CIMA E BAIXO: MUDAR A FASE' : n < 2 ? 'PRECISA DE 2 A 4 JOGADORES' : 'ESPERANDO TODOS FICAREM PRONTOS', 192, todos && J.t % 40 < 28 ? '#ffd65a' : '#fff');
  centro('LADOS: HERÓI · SOCO: CONFIRMA · CHUTE: VOLTA · ESC: SAIR', 205, '#8cf082');
}
