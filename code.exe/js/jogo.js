// Cenas, placar, laco principal.
'use strict';
function sombra(o, r) { elipse(o.x - J.cam, o.y, Math.max(3, r - o.z * .05), Math.max(1, Math.round(r / 5)), 'rgba(12,8,20,.5)'); }
function barra(x, y, w, h, k, c, c2 = '#5a1420') { ret(x - 1, y - 1, w + 2, h + 2, '#fff'); ret(x, y, w, h, '#1c1424'); ret(x, y, w, h, c2); const n = Math.max(0, w * k); ret(x, y, n, h, c); ret(x, y, n, 1, 'rgba(255,255,255,.55)'); ret(x, y + h - 1, w, 1, 'rgba(0,0,0,.3)'); }

function desenhaMundo() {
  const cam = J.cam, tr = J.tremor; J.cam = Math.round(cam);
  g.save(); if (tr && OPC.tremor) g.translate(Math.round(rnd(-tr, tr) * .5), Math.round(rnd(-tr, tr) * .5));
  desenhaCenario(J.cam); desenhaCarros(J.cam); fundoTravado(); fundoChefe();
  for (const p of J.proj) if (p.tipo === 'missil') { const k = lim(1 - p.z / 210, 0, 1), r = p.grande ? 1.5 : 1; elipse(p.x - J.cam, p.y, (6 + 14 * k) * r, (2 + 3 * k) * r | 0, J.t % 6 < 3 ? 'rgba(255,48,60,.7)' : 'rgba(255,48,60,.35)'); } else if (!['choque', 'parede', 'coluna', 'som', 'like', 'botao', 'raid', 'placa', 'agua', 'mar', 'ciclone', ...SEM_SOMBRA].includes(p.tipo)) sombra(p, p.tipo === 'mega' ? 40 : p.tipo === 'clone' ? 13 : 5);
  const l = [];
  for (const q of J.quebra) if (Math.abs(q.x - J.cam - 192) < 230) l.push([q.q ? q.y - 60 : q.y, () => { if (!q.q) sombra(q, 13); const qx = q.x - J.cam + (q.t > 0 ? (q.t % 4 < 2 ? 1 : -1) : 0); J.fase === 5 ? desenhaDado(q, qx, q.y) : sprite('obj', q.tipo + (q.q ? '_q' : ''), 0, qx, q.y); }]);
  for (const i of J.itens) l.push([i.y, () => { sombra(i, 8); if (i.poder) { g.globalAlpha = .25 + .15 * Math.sin(J.t * .15); ret(i.x - J.cam - 9, 0, 18, i.y - i.z, '#ffd65a'); g.globalAlpha = 1; } sprite('obj', (i.poder && ficha().icone[i.tipo]) || i.tipo, 0, i.x - J.cam, i.y - i.z - (i.poder ? 3 + Math.sin(J.t * .1) * 2 : 0)); }]);
  for (const e of J.inimigos) l.push([e.y, () => { e.alfa !== undefined && e.alfa < .5 || sombra(e, e.chefe ? e.larg * 1.6 : e.larg + 6); e.chefe ? desenhaChefe(e) : desenhaInimigo(e); if (e.bug > 0) desenhaBug(e); if (e.foto > 0) desenhaFoto(e); marcasDosQuatro(e); }]);
  l.push(...jaulaNaCena(), ...auroraNaCena());
  for (const e of J.aliados) l.push([e.y, () => desenhaAliado(e)]);
  if (!(J.cena === 'final' && J.fin.dela)) for (const P of emPe()) { l.push([P.y + .1, () => com(P, () => { sombra(P, P.est === 'moto' ? 31 : 13); desenhaPH(); marcaJogador(P); })]); }
  for (const P of emPe()) { l.push(...com(P, agentesNaCena)); if (novo(P).cena) l.push(...novo(P).cena(P)); }
  for (const m of J.motos) l.push([m.y, () => desenhaMotoSo(m)]);
  for (const p of J.proj) l.push([p.y + (p.tipo === 'choque' ? -8 : .2), () => desenhaProj(p)]);
  l.sort((a, b) => a[0] - b[0]); for (const [, f] of l) f();
  for (const a of J.aneis) desenhaAnel(a); for (const p of J.part) desenhaParticula(p);
  g.restore(); J.cam = cam;
  if (J.clarao > 0) { g.globalAlpha = J.clarao / 20; ret(0, 0, VW, VH, '#fff'); g.globalAlpha = 1; J.clarao--; }
}
function painelSolo(P) {
  ret(5, 5, 26, 26, '#fff'); ret(6, 6, 24, 24, '#3a2450'); const s = SPRITES.obj, rf = SPRITES[P.pers].anims.rosto ? P.pers : 'obj'; quadro(rf, SPRITES[rf].anims[ficha().rosto][0], 6, 8, false, 24, 22);
  texto(ficha().nome, 36, 5, '#fff'); texto('x' + P.vidas, 43 + larg(ficha().nome), 5, '#ffd65a'); texto(String(J.placar).padStart(6, '0'), 104, 5, '#fff');
  barra(37, 15, 102, 6, P.hp / P.hpMax, P.hp > 30 ? '#ffd23c' : J.t % 16 < 8 ? '#ff5a3c' : '#ffd23c');
  barraEspecial(P, 37, 25, 70, 8); if (especialPronto(P)) texto('ESPECIAL', 49, 26, J.t % 24 < 12 ? '#fff' : '#8a3c0a', 1, J.t % 24 < 12 ? undefined : null); else { const s = faltaEspecial(P) + 'S'; texto(s, 106 - larg(s), 26, '#fff'); }
  barraFuria(P, 37, 38, 70, 8); if (!P.recF) texto('TOKENS', 37 + (70 - larg('TOKENS')) / 2 | 0, 39, '#fff'); else { const s = faltaFuria(P) + 'S'; texto(s, 106 - larg(s), 39, '#fff'); }
  ret(111, 23, 32, 12, '#8a7a98'); ret(112, 24, 30, 10, '#d8cce0');
  for (let i = 0; i < P.arma; i++) { g.globalAlpha = i < P.crocs ? 1 : .22; sprite('obj', ficha().sprArma, 0, (P.arma > 1 ? 120 : 127) + i * 15, 49); g.globalAlpha = 1; }
  let ix = 6; for (const k of ['soco', 'crocs', 'lente']) if (P.pod[k]) { const o = s.anims[ficha().icone[k] || k][0]; g.drawImage(IMG.obj, o % s.cols * 96 + 16, (o / s.cols | 0) * 96 + 28, 66, 66, ix, 49, 16, 16); ix += 18; }
  g.save(); g.translate(0, 12); if (P.pers === 'dino' && P.est !== 'live') hudDino(P); if (P.pers === 'gustavo' && P.est !== 'ciclone') hudGustavo(P); if (NOVOS[P.pers] && !EM_ESPECIAL.includes(P.est)) novo(P).hud(P); g.restore();
}
function desenhaHud() {
  const P = J.ph, so = !emGrupo() && !J.entrando.length, dy = so ? 0 : [35, 44, 52][lim(J.grupo.length + J.entrando.length - 2, 0, 2)]; if (so) { painelSolo(P); avisaVagas(1); } else painelGrupo();
  const boss = J.inimigos.find(e => e.chefe && !['entra', 'chega', 'ajoelha'].includes(e.est));
  if (boss) { texto(boss.f.nome, 60, 199, CHEFES[boss.qual].cor); barra(60, 209, 264, 4, boss.hp / boss.hpMax, CHEFES[boss.qual].cor); for (const k of [1, 2]) ret(60 + 88 * k, 208, 1, 6, '#fff'); }
  const a = J.alvo; if (J.alvoT > 0 && a && !a.chefe) { J.alvoT--; texto(a.f.nome, 276, 5 + dy, '#fff'); barra(277, 15 + dy, 100, 5, Math.max(0, a.hp) / a.hpMax, '#ff8a3c'); }
  if (J.combo > 1) { const n = String(J.combo), k = J.comboT > 92 ? 3 : 2; texto(n, 338 - larg(n, k), 34 + dy * .8, J.combo > 19 ? '#ff5a3c' : '#ffd65a', k); texto('GOLPES', 342, 42 + dy * .8, '#fff'); }
  if (J.vai > 0 && !J.resgate && J.t % 40 < 26 && !EM_ESPECIAL.includes(J.ph.est)) { texto('VAI!', 316, 74, '#ffd65a', 2); const x = 366 + (J.t % 20 < 10 ? 0 : 2); for (let i = 0; i < 7; i++) ret(x + i, 81 - (6 - i), 1, (6 - i) * 2 + 1, '#ffd65a'); }
  const v = J.avisos[0];
  if (v) { const k = Math.min(1, v.t / 10, (v.dur - v.t) / 10), h = Math.round(34 * k); ret(0, 84 - h / 2, VW, h, 'rgba(16,8,26,.86)'); ret(0, 84 - h / 2, VW, 1, v.c); ret(0, 84 + h / 2, VW, 1, v.c); if (k >= 1) { centro(v.titulo, 71, v.c, 2); centro(v.sub, 90, '#fff'); } }
}
function painel(x, y, w, h) { ret(x, y, w, h, 'rgba(16,8,26,.9)'); ret(x, y, w, 1, '#ffd65a'); ret(x, y + h - 1, w, 1, '#ffd65a'); }
function tabela(l, x, y, col) { l.forEach(([a, b], i) => { texto(a, x, y + i * 11, '#ffd65a'); texto(b, x + col, y + i * 11, '#fff'); }); }
function logo(y, k = 6) {
  // letreiro com falha digital
  const t = 'CODE.EXE', x = (VW - larg(t, k)) / 2, f = J.t % 97 < 7 || J.t % 61 < 3;
  if (f) { texto(t, x - 3, y, '#ff306e', k, null); texto(t, x + 3, y, '#46ecff', k, null); }
  texto(t, x, y, '#8cf082', k, '#0c2418');
  g.fillStyle = 'rgba(12,8,20,.3)'; for (let i = 0; i < 7 * k; i += 3) g.fillRect(x, y + i, larg(t, k), 1);
  if (f) ret(x, y + J.t * 5 % (7 * k), larg(t, k), 2, '#fff');
}
const CAPA = { dura: 600, v: 2.7, some: 16 };      // cada cenario passa na velocidade da corrida do jogo e troca no escuro
function titulo() {
  const n = J.t % CAPA.dura, nf = (J.t / CAPA.dura | 0) % 6; if (J.fase !== nf) escolheFase(nf); J.cam = 40 + n * CAPA.v; desenhaCenario(Math.round(J.cam)); desenhaCarros(Math.round(J.cam));
  ret(0, 0, VW, VH, `rgba(16,8,30,${Math.max(.36, 1 - Math.min(n, CAPA.dura - n) / CAPA.some)})`);
  g.save(); g.translate(0, 44); turmaCorre(x => x + Math.sin(J.t * .018 + x) * 4, 340 + Math.sin(J.t * .014) * 4, false); g.restore();
  logo(12); centro('OS QUEBRADORES DE CÓDIGOS', 64, '#ffd65a', 2);
}
const TURMA = ['ph', 'gabriel', 'cassio', 'breno', 'dino', 'gustavo'], HEROIS = [...TURMA, ...CATIVOS];      // a turma do comeco e quem ela resgata pelo caminho (resgate.js)
const DEMO = { ph: [['idle', 60, 10], ['jab', 15, 5], ['rajada', 32, 4], ['gancho', 24, 8], ['idle', 20, 10], ['chute', 35, 5], ['golaco', 36, 9], ['idle', 20, 10], ['laser', 30, 10], ['idle', 30, 10], ['aura', 144, 4], ['carga', 28, 3], ['solta', 50, 4]],
  gabriel: [['idle', 60, 10], ['soco1', 18, 6], ['soco2', 18, 6], ['moinho', 42, 4], ['marreta', 30, 10], ['idle', 30, 10], ['agarra', 18, 6], ['testada', 24, 12], ['testada', 24, 12], ['idle', 30, 10]],
  cassio: [['idle', 60, 10], ['tapa', 15, 5], ['quina', 18, 6], ['bola', 32, 8], ['tela', 30, 10], ['idle', 30, 10], ['digita', 60, 4], ['enter', 36, 18], ['idle', 30, 10]],
  breno: [['idle', 60, 10], ['barriga', 18, 6], ['soco', 18, 6], ['comando', 24, 8], ['todos', 30, 10], ['idle', 30, 10], ['chama', 40, 8], ['ergue', 50, 8], ['idle', 30, 10]],
  dino: [['idle', 60, 10], ['mic', 15, 5], ['selfie', 21, 7], ['giro', 18, 6], ['solta', 36, 12], ['idle', 30, 10], ['danca', 80, 10], ['grito', 30, 10], ['live', 60, 14], ['idle', 30, 10]],
  gustavo: [['idle', 60, 10], ['soco', 14, 5], ['crawl', 16, 5], ['bracada', 28, 4], ['borbo', 34, 11], ['idle', 20, 10], ['joelho', 16, 5], ['chute', 17, 6], ['tiro', 34, 12], ['idle', 20, 10], ['bike', 40, 4], ['ergue', 30, 10]],
  marcelo: [['idle', 50, 10], ['frigi', 15, 5], ['pica', 20, 4], ['vira', 20, 7], ['esmaga', 30, 10], ['idle', 24, 10], ['flamba', 27, 9], ['rolo', 24, 8], ['idle', 20, 10], ['caldo', 60, 9], ['prova', 40, 40], ['serve', 40, 14]],
  matheus: [['idle', 50, 10], ['rosa', 14, 5], ['pisca', 21, 7], ['tango', 40, 8], ['dip', 24, 8], ['racha', 30, 10], ['idle', 24, 10], ['ole', 27, 9], ['pede', 36, 12], ['idle', 20, 10], ['beijo', 30, 10], ['fala', 50, 50]],
  carlao: [['idle', 50, 10], ['soco', 14, 5], ['risca', 16, 5], ['shuffle', 45, 9], ['drop', 32, 11], ['idle', 24, 10], ['chute', 20, 7], ['toca', 84, 14], ['maos', 56, 14]],
  valcinei: [['idle', 50, 10], ['cachecol', 16, 5], ['bandeira', 18, 6], ['giro', 32, 6], ['bumbo', 30, 10], ['idle', 24, 10], ['cartao', 36, 12], ['taca', 27, 9], ['idle', 20, 10], ['estica', 50, 50], ['campeao', 50, 12]] };
const SOLTA = ['digita', 'chama', 'ergue', 'danca', 'live', 'caldo', 'toca', 'maos', 'campeao', 'serve'];      // na demonstracao, estes rodam sem parar no ultimo quadro
const FILA_HEROIS = { x: 3, y: 152, passo: 38 };      // onde fica a fila de escolha, tambem para o mouse
// dez lugares: o escolhido aparece grande e mostra os golpes; embaixo, a fila de todos, com quem ainda esta preso na sombra
function selecao() {
  desenhaCenario(700); ret(0, 0, VW, VH, 'rgba(16,8,30,.66)'); centro('ESCOLHA SEU QUEBRADOR', 4, '#ffd65a', 2); const h = J.pers, f = PERS[h], livre = liberado(h), cor = livre ? f.cor : '#8a7a98', chao = 141;
  ret(5, 21, 172, 128, livre ? cor : '#5a4c68'); ret(6, 22, 170, 126, '#1a1226'); g.globalAlpha = .1; for (const [r, k] of [[64, 1], [46, 1], [28, 1.4]]) { g.globalAlpha = .08 * k; elipse(91, 86, r, r * .86 | 0, cor); } g.globalAlpha = 1; for (let k = 0; k < 6; k++) ret(6, chao + 5 - k * 14, 170, 1, '#33224a');
  let a = 'idle', q = J.t / 10; if (livre) { const l = DEMO[h]; let r = J.selT % l.reduce((s, d) => s + d[1], 0); for (const d of l) { if (r < d[1]) { a = d[0]; q = r / d[2]; if (a !== 'idle' && !SOLTA.includes(a)) q = Math.min(q, SPRITES[h].anims[a].length - 1); break; } r -= d[1]; } }
  g.save(); g.beginPath(); g.rect(6, 22, 170, 126); g.clip(); g.translate(86, chao); g.scale(1.75, 1.75); if (h === 'breno') for (let i = 0; i < 3; i++) sprite('agente', (['todos', 'ergue'].includes(a) ? 'festa' : 'idle') + i, J.t / 9 + i, [-30, 25, 35][i], [1, -3, 3][i]); if (h === 'gabriel') sprite('moto', 'vazia', 0, -3, -1, 1);
  elipse(0, 0, 15, 2, 'rgba(12,8,20,.6)'); if (livre) sprite(h, a, q, 0, 0, 1); else { sprite(h, 'preso', 0, 0, -2, 1, { alfa: .5 }); sprite('tralha', 'jaula', 0, 0, 2, 1); sprite('tralha', 'cadeado', 0, J.preso && J.t - J.preso < 16 ? (J.t % 4 < 2 ? 2 : -2) : 0, -28, 1); } g.restore(); if (OPC.livres) { const s = CATIVOS.includes(h) ? 'OS OUTROS 3 ESTÃO PRESOS' : 'OS 4 AMIGOS ESTÃO PRESOS'; texto(s, 91 - larg(s) / 2, 25, '#c8b8d0'); }
  texto(f.nome, 186, 24, cor, 3); const nega = !livre && J.preso && J.t - J.preso < 40;
  if (livre) {
    f.resumo.forEach((l, i) => texto(l, 186, 49 + i * 11, '#fff')); ['FORÇA', 'RAPIDEZ', 'ALCANCE'].forEach((n, k) => { texto(n, 186, 87 + k * 11, '#c8b8d0'); for (let b = 0; b < 5; b++) ret(236 + b * 12, 88 + k * 11, 10, 5, b < f.barras[k] ? cor : '#2a1a3c'); });
    const e = f.cmd.find(c => c[0] === 'I'); ret(186, 122, 192, 1, '#5a4c68'); texto('ESPECIAL', 186, 126, '#ffd65a'); if (e) texto(e[1], 186, 138, '#fff');
  } else { texto(TITULO_PRESO[h], 186, 49, '#fff'); texto('CAPTURADO PELOS ROBÔS', 186, 66, nega && J.t % 8 < 4 ? '#fff' : '#ff5a5a'); texto('ELE ESTÁ PRESO NA FASE ' + (FASE_DO(h) + 1) + ':', 186, 84, '#c8b8d0'); texto(FASES[FASE_DO(h)].nome, 186, 96, '#ffd65a'); texto('DERROTE OS GUARDAS E QUEBRE', 186, 110, '#c8b8d0'); texto('A JAULA PARA LIBERAR.', 186, 121, '#c8b8d0'); texto('OU LIBERE EM EXTRAS, NO MENU.', 186, 137, '#8cf082'); }
  HEROIS.forEach((o, i) => {
    const on = o === h, ok = liberado(o), c = ok ? PERS[o].cor : '#5a4c68', x = FILA_HEROIS.x + i * FILA_HEROIS.passo, y = FILA_HEROIS.y + (on ? 0 : 3); ret(x, y, 36, 48, on ? '#fff' : c); ret(x + 1, y + 1, 34, 46, on ? '#3a2450' : '#1a1226'); g.save(); g.beginPath(); g.rect(x + 1, y + 1, 34, 46); g.clip(); g.translate(x + 17, y + 74); g.scale(1.15, 1.15);
    if (ok) sprite(o, 'idle', on ? J.t / 10 : 0, 0, 0, 1, { alfa: on ? 1 : .62 }); else { sprite(o, 'idle', 0, 0, 0, 1, { branco: true, alfa: .13 }); g.restore(); g.save(); sprite('tralha', 'cadeado', 0, x + 18, y + 34, 1); } g.restore(); if (!ok) { const s = 'FASE ' + (FASE_DO(o) + 1); texto(s, x + 18 - larg(s) / 2, y + 38, '#c8b8d0'); } if (on) { ret(x, y + 46, 36, 2, c); }
  });
  if (J.t % 60 < 44) centro('SETAS OU MOUSE · ENTER OU CLIQUE: ESCOLHER', 206, '#8cf082');
}
function comandos(rodape) {
  const f = PERS[J.pers], c = [...comandosBase(), ...comTeclas(f.cmd)];
  painel(14, 4, VW - 28, 208); centro('COMANDOS · ' + f.nome, 9, '#ff6a4a'); tabela(c, 30, 22, 126); centro('COMBOS', 100, '#ff6a4a'); tabela(comTeclas(f.combos), 30, 111, 126);
  if (J.t % 60 < 44) centro(rodape, 201, '#46ecff');
}
function venceu() { if (J.fase === FASE_EXTRA) return comecaVerdadeiro(); if (J.fase === FASE_EXTRA - 1) return comecaFinal(); avisa(CHEFES[F.chefe].queda, 'OS QUEBRADORES SEGUEM EM FRENTE', '#ffd65a', 60); J.cena = 'vitoria'; J.t = 0; for (const P of time()) P.x = lim(P.x, J.cam + 30, J.cam + 354); festaDoTime(); Som.toca('vitoria'); }

function passo() {
  J.t++; Entrada.quadro(); olhaAparelhos(); if (usaGrupo()) lePads();      // sempre, ate na pausa: senao o botao da pausa valeria como recem-apertado na volta
  if (Entrada.quer('mudo')) Som.alterna(); passoSalaOnline(); passoEntradas();
  const ok = () => Entrada.quer('start') || (J.cena !== 'jogo' && (Entrada.quer('soco') || Entrada.quer('pulo')));
  switch (J.cena) {
    case 'titulo': case 'pausa': passoMenu(); break;
    case 'sala': passoSala(); break;
    case 'selecao':
      J.selT++;
      const lado = Entrada.quer('dir') - Entrada.quer('esq');
      if (lado) { J.pers = vizinho(J.pers, lado, false); J.selT = 0; Entrada.limpa(); Som.toca('pega'); }
      else if (Entrada.quer('pausa')) vaiTitulo();
      else if (J.t > 12 && !liberado(J.pers) && ok()) { Entrada.limpa(); Som.toca('nega'); J.preso = J.t; }      // ok() gasta o botao: por ultimo, senao quem esta livre nao confirma
      else if (J.t > 12 && ok()) { J.cena = 'comandos'; J.t = 0; Entrada.limpa(); Som.toca('poder'); } break;
    case 'comandos': if (Entrada.quer('pausa')) { vaiSelecao(); Som.toca('vento'); } else if (J.t > 15 && ok()) iniciaFase(J.inicio || 0, J.leva); break;
    case 'jogo':
      passoJaula(); if (J.resgate) { passoResgate(); break; } if (J.pedido) { passoPedido(); break; }
      if (Entrada.quer('pausa') || Entrada.quer('start') || time().some(P => P.ctl && P.ctl.quer('start'))) { pausa(); break; }
      if (J.congela > 0) { J.congela--; for (const e of J.inimigos) if (e.brilha > 0) e.brilha--; atualizaEfeitos(); return; }
      J.tempo++; if (J.verde > 0 && !time().some(P => P.est === 'puxado')) J.verde = Math.max(0, J.verde - .025); emGrupo() ? passoGrupo() : como(J.ph, atualizaPH); if (J.cena !== 'jogo') break; atualizaInimigos();
      atualizaTiros(); atualizaFase(); atualizaEfeitos(); if (J.comboT > 0 && --J.comboT === 0) J.combo = 0; break;
    case 'fim': atualizaEfeitos(); if (J.t >= 40 && !Menu.topo()) Menu.raiz('fim'); if (J.t > 40) passoMenu(); break;
    case 'vitoria': J.congela = 0; passaFesta(); if (festaN() < FESTA_T) J.t = 1; if (festaN() > 20 && festaN() < FESTA_T && Entrada.quer('start')) { pulaFesta(FESTA_T - 1); Entrada.limpa(); } J.inimigos = J.inimigos.filter(e => e.hp > 0); atualizaEfeitos(); if (J.t >= 70 && !Menu.topo()) Menu.raiz('vitoria'); if (J.t > 70) passoMenu(); break;
    case 'final': atualizaFinal(); break;
    case 'abre': passoAbre(); break;
    case 'intro': atualizaIntro(); break;
    case 'visita': passoVisita(); break;
  }
  Entrada.gasta(); if (usaGrupo()) gastaGrupo();
}
function desenha() {
  g.setTransform(ESC, 0, 0, ESC, 0, 0); g.globalAlpha = 1;
  if (J.cena === 'titulo') { titulo(); return desenhaMenu(); }
  if (J.cena === 'selecao') return selecao(); if (J.cena === 'sala') return desenhaEspera();
  if (J.cena === 'comandos') { desenhaCenario(0); return comandos('ENTER OU CLIQUE: COMEÇAR · ESC: VOLTAR'); }
  if (J.cena === 'final') return desenhaFinal(); if (J.cena === 'intro') return desenhaIntro(); if (J.cena === 'abre') return desenhaAbre(); if (J.cena === 'visita') return desenhaVisita();
  desenhaMundo(); for (const P of time()) com(P, () => { desenhaFeixe(); desenhaCodigo(); desenhaEnxame(); }); desenhaHud(); for (const P of time()) com(P, () => { desenhaLive(); desenhaAura(); if (novo(P).tela) novo(P).tela(P); }); telaVerde(); telaResgate(); telaPedido();
  if (J.cena === 'pausa') desenhaMenu();
  if (J.cena === 'fim') { ret(0, 0, VW, VH, 'rgba(16,8,26,.7)'); centro('FIM DE JOGO', 62, '#ff5a3c', 3); centro('PLACAR ' + J.placar, 98, '#fff'); if (J.t > 40) desenhaMenu(); }
  if (J.cena === 'vitoria' && J.t > 5) { placarFinal(); if (J.t > 70) desenhaMenu(); }
}
function placarFinal() {
  painel(62, 34, 260, 98); centro(J.fase === FASE_EXTRA ? 'MANAUS ESTÁ SALVA!' : 'FASE ' + (J.fase + 1) + ' VENCIDA!', 42, '#ffd65a', 2);
  const s = J.tempo / 60 | 0; [['DIFICULDADE', difAtual().nome], ['PLACAR', J.placar], ['ANDROIDES DESTRUÍDOS', J.abatidos], ['MAIOR COMBO', J.comboMax], ['TEMPO', (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0')]].forEach(([a, b], i) => { texto(a, 78, 63 + i * 12, '#fff'); texto(String(b), 306 - larg(String(b)), 63 + i * 12, i ? '#ffd65a' : difAtual().cor); });
}
let antes = 0, sobra = 0;
function laco(agora) {
  requestAnimationFrame(laco); sobra += Math.min(100, agora - antes); antes = agora; let n = 0;
  while (sobra >= 1000 / 60 && n++ < 6) { passo(); sobra -= 1000 / 60; }
  Som.quadro(); if (n) { desenha(); mandaTela(); }
}
addEventListener('blur', () => { Entrada.teclado = {}; if (J.cena === 'jogo' && !temAmigo()) pausa(); });      // com amigos pela internet, so pausa se a aba sumir
carregar().then(() => { J.cena = 'abre'; J.t = 0; if (VISITA.codigo) vaiVisita(); antes = performance.now(); requestAnimationFrame(laco); }).catch(e => { texto('ERRO AO CARREGAR', 20, 20); console.error(e); });
