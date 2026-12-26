// Os quatro amigos capturados. Marcelo, Matheus, Carlão e Valcinei estao em jaulas nas fases 2 a 5: caem os guardas, o heroi quebra a jaula, e quem saiu dela passa a poder ser escolhido.
'use strict';
const CATIVOS = ['marcelo', 'matheus', 'carlao', 'valcinei'], ONDA_PRESO = 3, CHAVE_SALVOS = 'code-exe-resgates', FASE_DO = h => CATIVOS.indexOf(h) + 1;      // fase contada do zero
let SALVOS = []; try { SALVOS = (JSON.parse(localStorage.getItem(CHAVE_SALVOS)) || []).filter(h => CATIVOS.includes(h)); } catch (e) { /* sem memoria: comeca com a turma de seis */ }
// "liberar os capturados" (menu inicial): os quatro podem ser escolhidos sem resgate, mas quem nao estiver jogando continua preso na sua fase
const liberado = h => !CATIVOS.includes(h) || SALVOS.includes(h) || OPC.livres, jogando = h => J.mesa ? J.mesa.some(m => m.pers === h) : J.pers === h;
const presoDaFase = n => { const h = CATIVOS[n - 1]; return h && !jogando(h) && (OPC.livres || !SALVOS.includes(h)) ? h : null; };
const naTurma = h => !CATIVOS.includes(h) || SALVOS.includes(h) || jogando(h), cativosNaTurma = () => CATIVOS.filter(naTurma), naJaula = h => !!J.jaula && J.jaula.est !== 'vazia' && J.jaula.quem === h;
function libera(h) { if (!SALVOS.includes(h)) { SALVOS.push(h); try { localStorage.setItem(CHAVE_SALVOS, JSON.stringify(SALVOS)); } catch (e) { /* vale so ate fechar */ } } }
function vizinho(h, lado, soLivres = true) { let i = HEROIS.indexOf(h); do i = (i + lado + HEROIS.length) % HEROIS.length; while (soLivres && !liberado(HEROIS[i])); return HEROIS[i]; }
// heroi = quem esta jogando
const FALAS_PRESO = {
  marcelo: [['marcelo', 'ATÉ QUE ENFIM! ELES QUERIAM QUE EU COZINHASSE COM ÓLEO DE MOTOR.'], ['heroi', 'MARCELO! VOCÊ ESTÁ BEM?'], ['marcelo', 'ESTOU COM FOME. MANDA VIR O CARÁ, QUE HOJE O PRATO DO DIA É ROBÔ!']],
  matheus: [['matheus', 'POXA, EU JÁ ESTAVA QUASE CONVENCENDO A FECHADURA A SE ABRIR PARA MIM.'], ['heroi', 'MATHEUS... VOCÊ DEU EM CIMA DA JAULA?'], ['matheus', 'EU SÓ CONVERSEI COM O CÓDIGO DELA. TODO CÓDIGO TEM UM CORAÇÃO. VAMOS NESSA!']],
  carlao: [['carlao', 'DIAS OUVINDO SÓ BARULHO DE VENTOINHA... E SEM NENHUM GRAVE!'], ['heroi', 'CARLÃO! PRONTO PARA A BRIGA?'], ['carlao', 'SOLTA UM TECHNO A 128 BPM QUE EU DERRUBO ESSE EXÉRCITO NO TEMPO CERTO.']],
  valcinei: [['valcinei', 'EU SABIA QUE VOCÊS VINHAM. TIME MEU NÃO ABANDONA NINGUÉM.'], ['heroi', 'VALCINEI! O OVERLORD ESTÁ LOGO ALI NA FRENTE.'], ['valcinei', 'ENTÃO CHAMA A FIEL, QUE AQUI TEM RAÇA. VAI, CORINTHIANS!']],
};
const TITULO_PRESO = { marcelo: 'O DEV COZINHEIRO', matheus: 'O DEV GALANTEADOR', carlao: 'O DEV DO TECHNO', valcinei: 'O LÍDER DE TODO O TIME' };

function montaJaula() { const o = ONDAS[ONDA_PRESO]; J.resgate = null; J.jaula = o && o.preso ? { quem: o.preso, x: o.cam + 282, y: RUA_MIN + 9, hp: 4, t: 0, est: 'fechada', espera: 0 } : null; }
const jaulaFechada = () => J.jaula && J.jaula.est === 'fechada';
const guardada = () => !J.luta || J.luta.chefe || J.inimigos.some(e => e.hp > 0) || J.luta.g < ONDAS[J.onda].grupos.length || J.onda !== ONDA_PRESO;
function bateJaula(x, y, dx, dy) {      // chamada por quebraEm: todo golpe que quebra caixote tambem bate na jaula
  const j = J.jaula; if (!jaulaFechada() || j.espera > 0 || Math.abs(j.x - x) > dx + 24 || Math.abs(j.y - y) > dy + 8) return; j.t = 10; j.espera = 14; Som.toca('metal');
  if (guardada()) { solta(4, j.x, j.y + 1, 36, ['#46ecff', '#fff'], 2, 2); if (J.tempo - (j.disse || -99) > 80) { j.disse = J.tempo; flutua('PRIMEIRO OS GUARDAS!', j.x, j.y, 96, '#46ecff', 50); } return; }
  j.hp--; treme(5, 4); Som.toca('forte'); solta(12, j.x, j.y + 1, 36, ['#fff', '#ffd65a', '#8a94a8'], 3, 2); if (j.hp <= 0) abreJaula(j);
}
function recolheTiros() { for (const p of J.proj) if (['boliche', 'pendrive'].includes(p.tipo) && !p.fim) alvoDoTiro(p).crocs++; J.proj = []; }      // o capacete e o pendrive que estao no ar voltam para a mao de quem jogou
function abreJaula(j) {
  j.est = 'aberta'; J.resgate = { quem: j.quem, t: 0, fase: 'sai', x: j.x, y: j.y + 1, dir: J.ph.x < j.x ? -1 : 1, fala: null, anda: 0 }; J.clarao = 12; treme(9, 8); explosao(j.x, j.y + 1, 40, 1.4); Som.toca('grande'); solta(26, j.x, j.y + 1, 40, ['#8a94a8', '#c8d4e8', '#5a6478'], 4.4, 4); recolheTiros(); Entrada.limpa();
}
function aquieta() {      // nas conversas, quem estava no ar desce e quem estava no meio de um golpe para
  for (const q of emPe()) { q.t++; if (q.z > 0 && q.est === 'pulo') { q.vz -= .2; q.z = Math.max(0, q.z + q.vz); } else if (q.z > 0) q.z = Math.max(0, q.z - 2.6);      // quem abriu a jaula com um golpe no ar tambem desce
    if (q.z === 0 && !['caido', 'voando'].includes(q.est)) { q.est = 'livre'; q.mov = 'idle'; q.anda += .07; } }
}
// a luta para enquanto os dois conversam
function passoResgate() {
  const R = J.resgate, P = J.ph; R.t++; atualizaEfeitos(); aquieta();
  if (R.fase === 'sai') {
    if (R.t > 26) { const px = lim(J.jaula.x + R.dir * 34, J.cam + 60, J.cam + 330), py = J.jaula.y + 16; for (const q of emPe()) if (Math.abs(q.x - px) < 42) { const ax = lim(q.x + R.dir * 1.8, J.cam + 16, J.cam + 368); if (ax !== q.x) { q.x = ax; q.dir = R.dir; q.mov = 'walk'; q.anda += .1; } } R.x += lim(px - R.x, -1.5, 1.5); R.y += lim(py - R.y, -.8, .8); R.anda += .2; if (Math.abs(px - R.x) < 1 && Math.abs(py - R.y) < 1 && R.t > 60) { R.fase = 'fala'; R.t = 0; R.dir = P.x < R.x ? -1 : 1; P.dir = -R.dir; const l = FALAS_PRESO[R.quem]; R.fala = { l: l.map(f => f[1]), quem: l.map(f => f[0] === 'heroi' ? P.pers : f[0]), i: 0, c: 0 }; Entrada.limpa(); } }
  } else if (R.fase === 'fala') {
    if (atualizaFala(R.fala)) {
      R.fase = 'festa'; R.t = 0; R.fala = null; const novo = !liberado(R.quem); libera(R.quem); const c = PERS[R.quem].cor; Som.toca('vitoria'); J.clarao = 10; J.placar += 5000; avisa((novo ? 'NOVO HERÓI: ' : 'RESGATADO: ') + PERS[R.quem].nome, novo ? 'AGORA VOCÊ PODE ESCOLHER ELE NO MENU' : 'ELE ESTÁ DE VOLTA AO TIME', c, 170); J.aneis.push({ x: R.x, y: R.y, z: 0, r: 8, v: 5, t: 20, c, chao: true }); solta(40, R.x, R.y, 40, [c, '#fff', '#ffd65a'], 5, 3);
      for (const q of emPe()) { q.hp = Math.min(q.hpMax, q.hp + 50); q.en = 100; flutua('+50 E ESPECIAL CHEIO', q.x, q.y, 72, '#8cf082', 90); }
    }
  } else if (R.t > 130) {      // corre na frente, procurando os outros
    R.x += 3.4; R.anda += .24; R.dir = 1; if (R.x > J.cam + VW + 40 || R.t > 300) { J.resgate = null; J.jaula.est = 'vazia'; Entrada.limpa(); }
  }
}
function passoJaula() { const j = J.jaula; if (!j) return; if (j.espera > 0) j.espera--; if (j.t > 0) j.t--; }
function jaulaNaCena() {
  const j = J.jaula, l = []; if (!j || J.cena === 'intro' || J.cena === 'final') return l; const x = j.x - J.cam + (j.t > 0 ? (j.t % 4 < 2 ? 1 : -1) : 0); if (x > -60 && x < VW + 60) l.push([j.y, () => desenhaJaula(j, x)]);
  const R = J.resgate; if (R) l.push([R.y, () => { const a = R.fase === 'sai' ? (R.t > 26 ? 'walk' : 'idle') : R.fase === 'fala' ? 'idle' : R.t > 130 ? 'run' : 'vitoria', q = R.fase === 'fala' ? J.t / 14 : a === 'vitoria' ? J.t / 12 : R.anda; elipse(R.x - J.cam, R.y, 13, 2, 'rgba(12,8,20,.5)'); sprite(R.quem, a, q, R.x - J.cam, R.y, R.dir); }]); return l;
}
function desenhaJaula(j, x) {
  const fecha = j.est === 'fechada', presa = fecha && guardada(); elipse(x, j.y, 34, 5, 'rgba(12,8,20,.55)');
  if (fecha) { if (presa) { g.globalAlpha = .12 + .05 * Math.sin(J.t * .1); elipse(x, j.y - 42, 40, 48, '#46ecff'); g.globalAlpha = 1; } g.save(); g.translate(Math.round(x), j.y - 3); g.scale(.94, .94); sprite(j.quem, 'preso', 0, 0, 0, 1); g.restore(); }
  sprite('tralha', fecha ? 'jaula' : 'jaula_q', 0, x, j.y + 2, 1); if (!fecha) return; sprite('tralha', 'cadeado', 0, x, j.y - 30, 1);
  if (presa) { if (J.t % 160 < 80 && x < VW) { const s = 'SOCORRO!', w = larg(s) + 8; ret(x - w / 2, j.y - 112, w, 12, '#fff'); texto(s, x - w / 2 + 4, j.y - 110, '#1a1420', 1, null); ret(x - 2, j.y - 100, 4, 3, '#fff'); } return; }
  const y = j.y - 108 + (J.t % 30 < 15 ? 0 : 3); for (let i = 0; i < 7; i++) ret(x - (6 - i), y + i, (6 - i) * 2 + 1, 1, '#ffd65a'); if (J.t % 40 < 28) texto('QUEBRE A JAULA!', x - larg('QUEBRE A JAULA!') / 2, y - 12, '#ffd65a');
}
function telaResgate() { const R = J.resgate; if (R && R.fala) desenhaFala(R.fala); }
// efeitos dos quatro que ficam em cima dos robos: coracao de quem se apaixonou e a tampa do Marcelo
function marcasDosQuatro(e) { desenhaAmor(e); if (e.tampado > 0 && e.hp > 0) { e.tampado--; sprite('tralha', 'tampa', 0, e.x - J.cam + (J.t % 6 < 3 ? 1 : -1), e.y - e.z - e.alt + 14, e.dir); } }

// ---------- a turma de agora: quem ja foi resgatado entra no final e nas falas
const turmaAgora = () => HEROIS.filter(naTurma), NUMERO = ['ZERO', 'UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO', 'SEIS', 'SETE', 'OITO', 'NOVE', 'DEZ'];
function listaNomes(l) { const n = l.map(h => PERS[h].nome); return n.length > 1 ? n.slice(0, -1).join(', ') + ' E ' + n[n.length - 1] : n[0]; }
const alegre = (h, q) => NOVOS[h] ? [h, 'vitoria', q / 2] : ['festa_' + h, 'loop', q];
