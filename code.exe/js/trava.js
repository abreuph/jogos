// Travada de tela dos especiais: o tempo para, o cenario escurece e so o heroi age.
'use strict';
const TRAVA = ['aura', 'assobia', 'moto', 'motofim', 'enxame', 'live', 'ciclone'], HOSTIL = ['bala', 'plasma', 'missil', 'choque', 'traco', 'meia', 'pena', 'orbe', 'coluna'];
const travado = () => !!travador();
const naTela = (e, m = 10) => Math.abs(e.x - J.cam - VW / 2) < VW / 2 + m;
const alvosNaTela = () => alvos().filter(e => naTela(e));
// quem leva golpe ainda voa e cai; quem esta fora da tela ainda pode chegar
function congelado(e) {
  if (e.hp <= 0 || ['queda', 'cai', 'chega'].includes(e.est)) return false;
  return e.chefe || (!['voando', 'dor', 'caido', 'preso'].includes(e.est) && (e.amor > 0 || naTela(e, -10)));      // o apaixonado para onde estiver: o golpe dele nao e o da ficha
}
function atualizaInimigos() {
  const tr = travado(), lento = time().some(P => P.est === 'programa') && J.tempo % 4 !== 0;
  for (const e of [...J.inimigos]) { if (lento) continue; if (emGrupo()) J.ph = alvoDe(e); if (!tr && presoNaFoto(e)) continue; dancando(e); if (!tr && apaixonado(e)) continue; if (tr && congelado(e)) { if (e.brilha > 0) e.brilha--; } else atualizaInimigo(e); }
  J.inimigos = J.inimigos.filter(e => !e.morto); if (emGrupo()) J.ph = lider();
}
function atualizaTiros() {
  if (!travado()) return atualizaProj();
  const parados = J.proj.filter(p => HOSTIL.includes(p.tipo)); J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo)); atualizaProj(); J.proj.push(...parados);
}
function comecaTrava() { J.clarao = 8; treme(5, 14); Som.toca('forte'); }
function fundoTravado() {
  const quem = (travador() || J.ph || {}).pers, br = quem === 'breno', di = quem === 'dino', gu = quem === 'gustavo', k = J.travaA = lim((J.travaA || 0) + (travado() ? .12 : -.08), 0, 1); if (!k) return;
  const ph = quem === 'ph'; g.globalAlpha = .62 * k; ret(-8, -8, VW + 16, VH + 16, ph ? '#1a0410' : br ? '#04140e' : di ? '#0e0620' : gu ? '#04122a' : novo({ pers: quem }).trava ? novo({ pers: quem }).trava[0] : '#160a04');
  g.globalAlpha = .5 * k; for (let i = 0; i < 16; i++) { const v = 5 + i * 37 % 6, l = 26 + i * 53 % 60; ret(VW + 60 - (J.t * v + i * 97) % (VW + 160), 8 + i * 13, l, 1, i % 3 ? (ph ? '#ff421e' : br ? '#34d078' : di ? '#a970ff' : gu ? '#6cd2ff' : novo({ pers: quem }).trava ? novo({ pers: quem }).trava[1] : '#fe8310') : '#fff'); }
  g.globalAlpha = 1;
}
