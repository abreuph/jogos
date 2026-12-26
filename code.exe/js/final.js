// O final em tres atos: o codigo desaba e a Aurora, a IA do bem, resgata o heroi; ela conta o que aconteceu; todos olham o sol nascer.
'use strict';
Som.TEMAS.salva = { bpm: 96, baixo: [48, 0, 0, 55, 0, 0, 52, 0, 53, 0, 0, 60, 0, 0, 55, 0], muda: [0, 5, 7, 0], solo: [72, 0, 0, 0, 76, 0, 79, 0, 84, 0, 0, 0, 83, 0, 79, 0, 81, 0, 0, 0, 79, 0, 76, 0, 77, 0, 76, 0, 74, 0, 0, 0] };
const OURO_LUZ = ['#ffd65a', '#fff2b0', '#fff', '#ffb03c'], COR_FOGOS = ['#ffd65a', '#ff5a8a', '#46ecff', '#8cffa8', '#fff'], LUZES = Array.from({ length: 84 }, (_, i) => [(i * 67 + 13) % 384, 82 + i * 29 % 17, (i * 41) % 100]);
const FALAS = {
  resgate: ['ESTE LUGAR ESTÁ DESABANDO! SEGURE A MINHA MÃO.', 'EU CONHEÇO O CAMINHO. VOU TIRAR VOCÊ DAQUI.'],
  rio: ['A LUZ DAQUELA NOITE ERA EU. MEU NOME É AURORA, A IA QUE O OVERLORD TRANCOU DENTRO DELE.', 'O CÓDIGO QUE ESTAVA CORROMPIDO FOI NEUTRALIZADO.', 'ELE CALCULOU TUDO, MENOS UMA COISA: AMIGO NÃO DEIXA AMIGO PARA TRÁS.', 'ESTOU DEVOLVENDO A LUZ PARA MANAUS. O FUTURO VOLTOU A SER DE VOCÊS.', 'OBRIGADA POR SALVAREM MANAUS. ESTA CIDADE NUNCA VAI ESQUECER VOCÊS.'],
};
const PLACAR_T = 1300, LINHA_DA_LUZ = 3;      // na quarta fala a cidade acende
{ const antes = CENAS[4].anima; CENAS[4].anima = cam => { if (J.cena !== 'final' || J.fin.t < 230) antes(cam); }; }      // sem chuva, raio nem drone depois que ele desliga

function ato(n) { J.fin = { ...J.fin, ato: n, t: 0, fala: null }; J.avisos = []; J.part = []; J.aneis = []; J.tremor = 0; Entrada.limpa(); }
function comecaFinal() {
  const P = J.ph; J.guarda = oQueSegue(); J.cena = 'final'; J.t = 0; Object.assign(J, { congela: 0, proj: [], itens: [], motos: [], aliados: [], quebra: [], verde: 0, escuro: 0, combo: 0 }); J.fin = { luz: 0 }; ato('codigo');
  Object.assign(P, { preso: null, tam: 1, x: lim(P.x, J.cam + 70, J.cam + 300) }); for (const q of time()) { q.preso = null; q.tam = 1; } festaDoTime(); avisa(CHEFES.leviata.queda, 'NEXUS LEVIATHAN DESTRUÍDO', '#8cffa8', 100); Som.toca('vitoria');
}
function conversa(nome) { J.fin.fala = { l: FALAS[nome], i: 0, c: 0 }; Entrada.limpa(); }
function atualizaFala(f) {      // as letras saem uma a uma; o botao completa a frase e depois passa para a proxima
  const s = f.l[f.i], quer = Entrada.quer('start') || Entrada.quer('soco') || Entrada.quer('pulo'); f.c++; if (f.c < s.length * 2 && f.c % 6 === 0) Som.toca('tecla');
  if (quer && f.c < s.length * 2) f.c = s.length * 2; else if (quer || f.c > s.length * 2 + 150) { f.i++; f.c = 0; Entrada.limpa(); if (f.i >= f.l.length) { f.i--; return true; } }
}
function atualizaFinal() {
  const P = J.ph, F6 = J.fin; P.t++; atualizaEfeitos(); if (J.tremor > 0 && J.t % 3 === 0) J.tremor--;
  if (!(F6.ato === 'manha' && F6.t >= VERDADE_T) && J.t > 10 && Entrada.quer('pausa')) return pulaAto();
  if (F6.fala) { if (F6.ato === 'rio' && F6.fala.i >= LINHA_DA_LUZ && !F6.acende) { F6.acende = true; J.clarao = 6; Som.toca('poder'); Som.musica('salva'); } if (atualizaFala(F6.fala)) F6.fala = null; } else F6.t++;
  if (F6.acende) { F6.luz = Math.min(1, F6.luz + .008); if (J.t % 34 === 0) fogos(); }
  ({ codigo: atoCodigo, rio: atoRio, sol: atoSol, luz: atoLuz, cinzas: atoCinzas, gala: atoGala, manha: atoManha })[F6.ato](P, F6, F6.t);
}
function pulaAto() {      // ESC: o primeiro final leva para a virada, a virada leva para a fase extra e o final verdadeiro leva para o placar
  const a = J.fin.ato; if (['codigo', 'rio', 'sol'].includes(a)) return ato('luz'); if (a === 'luz') return voltaAoTeatro();
  if (a !== 'manha') ato('manha'); J.fin.t = Math.max(J.fin.t, VERDADE_T); Som.musica('salva');
}
function fogos() { const x = J.cam + rnd(30, 354), z = rnd(96, 148), c = sorteia(COR_FOGOS); Som.toca('soco'); for (let i = 0; i < 26; i++) { const a = i * .2417, v = i % 2 ? 1.7 : 1; J.part.push({ x, y: 150, z, vx: Math.cos(a) * v, vy: 0, vz: Math.sin(a) * v, g: .02, c: i % 5 ? c : '#fff', t: 38, tam: 2 }); } }
function brilhoDela(a) { if (J.t % 2) J.part.push({ x: a.x + rnd(-20, 20), y: a.y - .1, z: a.z + rnd(0, 60), vx: 0, vy: 0, vz: rnd(-.5, .3), g: 0, c: sorteia(OURO_LUZ), t: 22, tam: 2 }); }

// ---------- ato 1: dentro do codigo, tudo desabando; a luz desce e estende a mao
function atoCodigo(P, f, t) {
  if (P.est === 'vitoria') { passaFesta(); if (festaN() > 20 && festaN() < FESTA_T && Entrada.quer('start')) { pulaFesta(FESTA_T); Entrada.limpa(); } if (festaN() < FESTA_T) { f.t = 0; return; }
    if (emGrupo()) { J.clarao = 10; Som.toca('hack'); for (const q of J.grupo) if (q !== P) solta(24, q.x, q.y, 26, OURO_LUZ, 3, 3); J.grupo = null; } }      // primeiro ele comemora; depois tudo comeca a desabar
  J.inimigos = J.inimigos.filter(e => e.hp > 0); J.verde = f.sobe ? Math.max(0, J.verde - .015) : lim((t - 60) / 110, 0, .6);
  if (t > 30 && t < 330 && J.t % 13 === 0) { explosao(J.cam + rnd(20, 364), rnd(RUA_MIN, RUA_MAX), rnd(20, 100), .8); J.tremor = 3; }
  if (t === 110) { muda(P, 'livre'); P.z = 0; P.festa = null; Som.toca('alarme'); flutua('NÃO TEM SAÍDA!', P.x, P.y, 78, '#ff8a7a', 60); }
  if (t === 170) { Som.toca('poder'); f.dela = { x: P.x - 46, y: P.y - 1, z: 210, dir: 1, pose: 'idle' }; P.dir = -1; } const a = f.dela; if (!a) return;
  if (!f.sobe) { a.z += (14 + Math.sin(J.t * .08) * 3 - a.z) * .06; brilhoDela(a); }
  if (t === 250) { a.pose = 'estende'; conversa('resgate'); f.t++; } if (t === 252) { f.sobe = true; Som.toca('foguete'); Som.toca('vento'); P.z = 0; }
  if (f.sobe) { const k = (t - 252) / 100; a.pose = 'sobe'; a.z += 1.2 + k * 3; P.z = Math.max(0, a.z - 14); P.x += (a.x + 22 - P.x) * .1; brilhoDela(a); if (t > 330) { J.clarao = 20; ato('rio'); saiDoCodigo(); } }
}
function saiDoCodigo() {      // troca o cenario: de volta ao Encontro das Aguas, na frente do Overlord ajoelhado
  const P = J.ph; J.cam = CAM_MAX; J.inimigos = []; J.verde = 0; P.ags = []; P.bando = []; Object.assign(P, { dir: 1, y: 186, z: 0, x: J.cam + 262 }); muda(P, 'livre');
  J.over = { x: J.cam + 286, y: 168, dir: -1, luz: 1 }; J.fin.dela = null; J.turma = turmaAgora().filter(h => h !== P.pers).map((pers, i) => ({ pers, x: J.cam - 30 - i * 34, y: [172, 186, 200, 176, 200, 160, 164, 188, 158][i], para: J.cam + [72, 44, 88, 24, 30, 48, 98, 10, 20][i], anda: 0 }));
}
// ---------- ato 2: ela tira o heroi do peito do Overlord, ele se desliga e a Aurora conta o que aconteceu
function atoRio(P, f, t) {
  const o = J.over, cx = o.x + o.dir * PEITO[0], cz = PEITO[1];
  if (t < 70 && t % 3 === 0) J.part.push({ x: cx + rnd(-60, 60), y: o.y + 1, z: cz + rnd(-30, 50), vx: 0, vy: 0, vz: .3, g: 0, c: sorteia(t > 40 ? OURO_LUZ : VERDES), t: 14, tam: 2 });
  if (t === 70) { J.clarao = 14; J.tremor = 6; Som.toca('grande'); Som.toca('poder'); solta(34, cx, o.y + 1, cz, OURO_LUZ, 4, 3); f.dela = { x: cx, y: 184, z: 40, dir: 1, pose: 'abre' }; f.leva = true; }
  const a = f.dela;
  if (f.leva) { const k = lim((t - 70) / 110, 0, 1), u = k * k * (3 - 2 * k); P.x = cx + (J.cam + 128 - cx) * u; P.y = o.y + 2 + (188 - o.y - 2) * u; P.z = cz * (1 - u) + Math.sin(k * 3.14) * 40; P.tam = Math.min(1, .2 + k * 1.8); a.x = P.x + 40 * u; a.y = P.y - 2; a.z = P.z + 12 * u; a.tam = P.tam; if (k === 1) { f.leva = false; P.z = 0; solta(24, P.x, P.y + .2, 26, OURO_LUZ, 2.4, 2); Som.toca('item'); } }
  else if (a && !f.vai) { a.z = 12 + Math.sin(J.t * .06) * 3; a.dir = t > 220 ? -1 : 1; a.pose = f.fala ? (f.fala.i === LINHA_DA_LUZ ? 'abre' : f.fala.i === 4 ? 'estende' : 'idle') : 'idle'; }
  if (a) brilhoDela(a);
  if (t >= 190) { const k = (t - 190) / 70; o.luz = k >= 1 ? 0 : (1 - k) * (t * 7 % 11 < 4 ? .2 : 1); if (t < 260 && t % 10 === 0) Som.toca('tecla'); } if (t === 260) { Som.toca('nega'); flutua('SISTEMA DESLIGADO', o.x, o.y, 116, '#8cffa8', 60); }
  o.falta = lim((t - 285) / 80, 0, 1); if (o.falta > 0 && o.falta < 1) { const z = 116 * (1 - o.falta); for (let i = 0; i < 5; i++) J.part.push({ x: o.x + rnd(-52, 52), y: o.y + 1, z: z + rnd(-3, 5), vx: rnd(-.3, .3), vy: 0, vz: rnd(.6, 2), g: 0, c: sorteia([...VERDES, '#d06aff']), t: 34, tam: 3 }); if (t % 8 === 0) Som.toca('hack'); }
  if (t > 270) for (const h of J.turma) { const d = h.para - h.x; h.corre = d > 1; if (h.corre) { h.x += Math.min(d, 2.3); h.anda += .16; } }
  if (t === 400) { conversa('rio'); f.t++; }
  if (t === 402) { f.vai = true; Som.toca('foguete'); } if (f.vai) { a.pose = 'sobe'; a.z += .6 + (t - 402) * .05; }
  if (t > 500) { ato('sol'); J.clarao = 20; }
}
// ---------- ato 3: o sol nasce e todos olham o horizonte
function atoSol(P, f, t) { if (t === 1) Som.musica('salva'); if (t >= PLACAR_T || (t > 40 && (Entrada.quer('start') || Entrada.quer('soco') || Entrada.quer('pulo')))) ato('luz'); }

// ---------- desenho
function aura(x, y, r) { for (const [k, a] of [[1, .1], [.72, .14], [.45, .2]]) { g.globalAlpha = a; elipse(x, y, Math.round(r * k), Math.round(r * k * 1.15), '#ffe28c'); } g.globalAlpha = 1; }
function desenhaAurora(a) { const x = a.x - J.cam, y = a.y - a.z, k = a.tam ?? 1; if (a.z < 90) elipse(x, a.y, 9, 2, 'rgba(255,214,90,.35)'); aura(x, y - 34 * k, 46 * k); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k, k); sprite('aurora', a.pose, J.t / 30, 0, 0, a.dir); g.restore(); }
function bolha(P) { const k = P.tam ?? 1, x = P.x - J.cam, y = P.y - P.z - 30 * k; aura(x, y, 40 * k); for (let i = 0; i < 40; i++) { const a = i * .157 + J.t * .05; ret(x + Math.cos(a) * 30 * k - 1, y + Math.sin(a) * 38 * k - 1, 2, 2, i % 5 ? '#ffd65a' : '#fff'); } }
function feixeDoCeu(x, k) { for (const [w, a] of [[34, .12], [22, .16], [10, .25]]) { g.globalAlpha = a * k; ret(x - w, 0, w * 2, VH, '#ffe28c'); } g.globalAlpha = 1; }
function amanhece(k) {      // o ceu clareia por cima do desenho da fase e as luzes da cidade acendem uma a uma
  if (k <= 0) return; g.save(); const a = g.createLinearGradient(0, 0, 0, 146); a.addColorStop(0, '#4a90d8'); a.addColorStop(.6, '#ffc070'); a.addColorStop(1, '#ffe0a0'); g.globalCompositeOperation = 'overlay'; g.globalAlpha = k * .85; g.fillStyle = a; g.fillRect(0, 0, VW, VH);
  g.globalCompositeOperation = 'lighter'; for (const [r, f] of [[70, .1], [46, .14], [28, .2], [15, .5]]) { g.globalAlpha = k * f; elipse(232, 96, r, Math.round(r * .8), '#ffb050'); } g.restore();
  for (const [x, y, q] of LUZES) if (k * 100 > q) ret(x, y, 2, 2, (J.t + q * 9) % 160 < 6 ? '#fff' : '#ffd65a');
}
function telaoDaCidade(f) {      // o telao quebrado da fase 5 muda de recado
  if (f.t < 260) return; const x = 2330 - J.cam; ret(x + 22, 46, 114, 40, '#0c1810');
  texto('CODE.EXE DESLIGADO', x + 26, 50, f.acende ? '#8cffa8' : '#ff5a5a'); if (f.acende) { texto('CIDADE: ACESA', x + 26, 62, '#ffd65a'); texto('HUMANOS: LIVRES', x + 26, 74, '#8cffa8'); }
}
function desenhaOverlordFinal(t) {
  const o = J.over, x = o.x - J.cam; if (o.falta >= 1) return; g.save(); if (o.falta > 0) { g.beginPath(); g.rect(0, o.y - 116 * (1 - o.falta), VW, VH); g.clip(); }
  if (t > 190) { const k = lim((t - 190) / 70, 0, 1); g.filter = `brightness(${1 - k * .5}) grayscale(${k * .7})`; }
  elipse(x, o.y, 44, 5, 'rgba(12,8,20,.5)'); sprite('overlord', 'joelho', 0, x + (t < 70 && t % 4 < 2 ? 1 : 0), o.y, o.dir); g.restore(); if (!o.falta) luzDoPeito(o, x, o.y, t > 40 ? ['#c87a1e', '#ffc83c', '#fff2b0'] : undefined);
}
function desenhaRio(P, f) {
  const fase = J.fase, t = f.t; J.fase = 4; desenhaCenario(J.cam); J.fase = fase; amanhece(f.luz); telaoDaCidade(f); const l = [[J.over.y, () => desenhaOverlordFinal(t)]], festa = f.acende && f.fala && f.fala.i === LINHA_DA_LUZ;
  if (t >= 70) l.push([P.y + .1, () => { elipse(P.x - J.cam, P.y, 13, 3, 'rgba(12,8,20,.5)'); g.save(); g.translate(Math.round(P.x - J.cam), Math.round(P.y - P.z)); g.scale(P.tam, P.tam); festa ? sprite(...alegre(P.pers, J.t / 5), 0, 0, 1) : sprite(P.pers, f.leva ? 'dor' : 'idle', P.t / 14, 0, 0, 1); g.restore(); if (f.leva) bolha(P); }]);
  if (f.dela) l.push([f.dela.y, () => desenhaAurora(f.dela)]);
  J.turma.forEach((h, i) => l.push([h.y, () => { const x = h.x - J.cam; elipse(x, h.y, 13, 3, 'rgba(12,8,20,.5)'); festa ? sprite(...alegre(h.pers, (J.t + i * 9) / 5), x, h.y, 1) : sprite(h.pers, h.corre ? 'run' : 'idle', h.corre ? h.anda : (J.t + i * 9) / 14, x, h.y, 1); }]));
  l.sort((a, b) => a[0] - b[0]); for (const [, q] of l) q(); for (const a of J.aneis) desenhaAnel(a); for (const p of J.part) desenhaParticula(p);
}
const textoFinal = () => [
  ['EM 2064, UM CÓDIGO CORROMPIDO', 'TENTOU APAGAR MANAUS.'],
  ['ELE TINHA UM EXÉRCITO DE MÁQUINAS.', 'MANAUS TINHA ' + NUMERO[5 + cativosNaTurma().length] + ' DESENVOLVEDORES E UM QA.'],
  ['LINHA POR LINHA, GOLPE POR GOLPE,', 'ELES QUEBRARAM O CÓDIGO.'],
  cativosNaTurma().length ? [TURMA.map(h => PERS[h].nome).join(', ') + (cativosNaTurma().length > 1 ? ',' : ''), (cativosNaTurma().length > 1 ? '' : 'E ') + listaNomes(cativosNaTurma()) + '.'] : ['PH, GABRIEL, CARSIO, BRENO, DINO E GUSTAVO:', 'OS QUEBRADORES DE CÓDIGOS.'],
  ['E SE UM DIA O CÓDIGO VOLTAR...', 'ELES JÁ SABEM ONDE FICA O ERRO.'],
];
const FILA = ['valcinei', 'marcelo', 'breno', 'gabriel', 'ph', 'cassio', 'dino', 'gustavo', 'carlao', 'matheus'];
function vista() { const l = FILA.filter(naTurma), p = l.length > 8 ? 35 : 42; return l.map((h, i) => ['costas_' + h, 192 + (i - (l.length - 1) / 2) * p]); }
function desenhaSol(t) {
  telaInteira('f7_fundo'); const nasce = lim(t / 240, 0, 1);
  for (let i = 0; i < 26; i++) { const y = 126 + i * 29 % 50, w = 34 - (y - 126) * .3; if ((J.t + i * 37) % 70 < 26) ret(192 - w + i * 53 % (w * 2), y, 7, 1, '#fff'); }
  for (let i = 0; i < 5; i++) { const x = (J.t * .22 + i * 17 + (i % 2) * 9) % 460 - 40, y = 48 + Math.abs(i - 2) * 5 + Math.sin(J.t * .02 + i) * 2, b = (J.t + i * 7) % 24 < 12 ? 1 : -1; ret(x - 3, y - b, 3, 1, '#3c3258'); ret(x, y, 1, 1, '#3c3258'); ret(x + 1, y - b, 3, 1, '#3c3258'); }
  const by = 40 + Math.sin(J.t * .03) * 2, br = 3 + Math.sin(J.t * .12); aura(330, by, 16); ret(330 - br * 2, by, br * 4 + 1, 1, '#fff'); ret(330, by - br * 2, 1, br * 4 + 1, '#fff'); ret(329, by - 1, 3, 3, '#fff');      // a Aurora virou uma estrela
  if (nasce < 1) { g.globalAlpha = (1 - nasce) * .62; ret(0, 0, VW, VH, '#241a4a'); g.globalAlpha = 1; }
  vista().forEach(([n, x], i) => { g.globalAlpha = .4; elipse(x, 205, 15, 3, '#1c1024'); g.globalAlpha = 1; sprite(n, 'idle', (J.t + i * 22) / 46, x, 204); });
  frase('FIM', 8, t, narracao(textoFinal(), t), 9999, '#ffd65a', 3);
}
function frase(s, y, t, a, b, c = '#fff', k = 1) { const q = lim(Math.min((t - a) / 40, (b - t) / 40), 0, 1); if (q > 0) { g.globalAlpha = q; centro(s, y + 1, '#1c1024', k); centro(s, y, c, k); g.globalAlpha = 1; } }
function narracao(TF, t) {      // as frases do fim, duas a duas; devolve quando elas terminam
  TF.forEach(([a, b], i) => { const de = 60 + i * 210, q = lim(Math.min((t - de) / 40, (de + 200 - t) / 40), 0, 1); if (q > 0) { g.globalAlpha = q * .72; ret(48, 6, VW - 96, 30, '#1a1230'); g.globalAlpha = q; ret(48, 6, VW - 96, 1, '#ffd65a'); ret(48, 35, VW - 96, 1, '#ffd65a'); g.globalAlpha = 1; } frase(a, 12, t, de, de + 200); frase(b, 24, t, de + 30, de + 200, '#ffd65a'); });
  return 60 + TF.length * 210 + 10;
}
function rostoDaFala(quem) {
  if (quem === 'luz') { for (const [r, c] of [[17, '#c87a1e'], [13, '#ffc83c'], [9, '#fff2b0'], [5, '#fff']]) elipse(30, 26, r + (J.t % 20 < 10 ? 1 : 0), r, c); return; }
  if (quem === 'cranio') { g.translate(30, 45); g.scale(.3, .3); return sprite('cranio', 'idle', 0, 0, 0); }
  g.translate(30, 0); g.scale(1.5, 1.5); if (quem === 'aurora') return sprite('aurora', 'idle', 0, -2, 73);
  const s = SPRITES[quem].anims.rosto ? quem : 'obj'; quadro(s, SPRITES[s].anims[PERS[quem].rosto][0], -12, 7, false, 24, 22);
}
function linhasDaFala(s) { const l = ['']; for (const p of s.split(' ')) { const q = l[l.length - 1]; if (q && larg(q + ' ' + p) > 300) l.push(p); else l[l.length - 1] = q ? q + ' ' + p : p; } return l; }      // na caixa cabem duas
function desenhaFala(f) {
  const quem = f.quem ? f.quem[f.i] : 'aurora';
  const s = f.l[f.i].slice(0, Math.floor(f.c / 2)), l = linhasDaFala(f.l[f.i]);
  ret(8, 4, VW - 16, 44, '#ffd65a'); ret(9, 5, VW - 18, 42, '#fff'); ret(10, 6, VW - 20, 40, '#1a1638'); ret(12, 8, 36, 36, '#2c4a86'); g.save(); g.beginPath(); g.rect(12, 8, 36, 36); g.clip(); rostoDaFala(quem); g.restore();
  texto(quem === 'luz' ? '???' : quem === 'aurora' ? 'AURORA' : quem === 'cranio' ? 'OVERLORD' : PERS[quem].nome, 54, 9, PERS[quem] ? PERS[quem].cor : quem === 'cranio' ? '#e06aff' : '#ffd65a'); let n = s.length; l.forEach((q, i) => { texto(q.slice(0, Math.max(0, n)), 54, 21 + i * 11, '#fff'); n -= q.length + 1; }); if (f.c > f.l[f.i].length * 2 && J.t % 40 < 26) texto('>', VW - 20, 36, '#ffd65a');
}
function desenhaFinal() {
  const P = J.ph, f = J.fin, tr = OPC.tremor ? J.tremor : 0;
  if (f.ato === 'codigo') {
    desenhaMundo(); if (f.t > 100 || f.fala) telaVerdeFinal();
    if (f.dela) { feixeDoCeu((P.x + f.dela.x) / 2 - J.cam, lim((f.t - 170) / 30, 0, 1)); desenhaAurora(f.dela); elipse(P.x - J.cam, P.y, 13, 3, 'rgba(12,8,20,.5)'); sprite(P.pers, f.sobe ? 'pulo' : 'idle', f.sobe ? 0 : P.t / 14, P.x - J.cam, P.y - P.z, P.dir); if (f.sobe) bolha(P); }
    const v = J.avisos[0]; if (v) { ret(0, 18, VW, 34, 'rgba(16,8,26,.75)'); ret(0, 18, VW, 1, v.c); ret(0, 51, VW, 1, v.c); centro(v.titulo, 23, v.c, 2); centro(v.sub, 41, '#fff'); }
  } else if (f.ato === 'rio') { g.save(); if (tr) g.translate(Math.round(rnd(-tr, tr) * .5), Math.round(rnd(-tr, tr) * .5)); desenhaRio(P, f); g.restore(); if (f.t > 460) { g.globalAlpha = lim((f.t - 460) / 40, 0, 1); ret(0, 0, VW, VH, '#fff'); g.globalAlpha = 1; } }
  else if (f.ato === 'sol') desenhaSol(f.t); else if (f.ato === 'cinzas') desenhaCinzas(f); else { g.save(); if (tr) g.translate(Math.round(rnd(-tr, tr) * .5), Math.round(rnd(-tr, tr) * .5)); f.ato === 'luz' ? desenhaLuzDoTeatro(f) : f.ato === 'gala' ? desenhaGala(f.t) : desenhaManha(f.t); g.restore(); }
  if (!['codigo', 'cinzas'].includes(f.ato) && J.clarao > 0) { g.globalAlpha = J.clarao / 20; ret(0, 0, VW, VH, '#fff'); g.globalAlpha = 1; J.clarao--; }
  if (f.fala) desenhaFala(f.fala); if (f.ato === 'manha' && f.t > VERDADE_T) { placarFinal(); desenhaMenu(); } else if (J.t % 80 < 56 && J.t > 60 && !(['sol', 'manha'].includes(f.ato) && f.t < 60)) { const s = ['sol', 'gala', 'manha'].includes(f.ato) ? 'ENTER: PULAR' : f.fala || (f.ato === 'luz' && f.t > LUZ_T.corre + 20) ? 'ENTER: SEGUIR · ESC: PULAR' : 'ESC: PULAR'; texto(s, VW - 8 - larg(s), 206, '#c8b8d0'); }
}
function telaVerdeFinal() { const c = J.cena; J.cena = 'jogo'; telaVerde(); J.cena = c; }
