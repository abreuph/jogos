// Niveis de dificuldade: quanto mais alto, mais vida, forca e rapidez os monstros e chefoes tem, e mais deles atacam ao mesmo tempo.
'use strict';
/* vida, chefe (vida dele), dano, vel: vezes o valor da ficha | prep: tempo de aviso antes do golpe | folga: descanso entre golpes
   juntos: quantos atacam ao mesmo tempo, a mais ou a menos | extra: monstros a mais em cada grupo */
const DIFICULDADES = [
  { nome: 'FÁCIL', cor: '#8cf082', dica: 'MONSTROS MAIS FRACOS E LENTOS', vida: .75, chefe: .75, dano: .6, vel: .9, prep: 1.25, folga: 1.4, juntos: 0, extra: 0 },
  { nome: 'NORMAL', cor: '#ffd65a', dica: 'O DESAFIO DE SEMPRE', vida: 1, chefe: 1, dano: 1, vel: 1, prep: 1, folga: 1, juntos: 0, extra: 0 },
  { nome: 'DIFÍCIL', cor: '#ff9a3c', dica: 'MAIS FORTES, RÁPIDOS E EM MAIOR NÚMERO', vida: 1.3, chefe: 1.25, dano: 1.35, vel: 1.12, prep: .88, folga: .7, juntos: 1, extra: 1 },
  { nome: 'INSANO', cor: '#ff5a3c', dica: 'SÓ PARA QUEM JÁ QUEBROU O CÓDIGO', vida: 1.5, chefe: 1.45, dano: 1.6, vel: 1.2, prep: .78, folga: .5, juntos: 2, extra: 2 },
];
const difAtual = () => DIFICULDADES[J.cena === 'intro' ? 1 : OPC.dificuldade];      // a historia sempre usa o normal
const FICHAS_DIF = new Map();
function fichaDe(tipo) {      // a ficha do monstro ja com a dificuldade aplicada
  const d = difAtual(), k = d.nome + tipo; if (d === DIFICULDADES[1]) return FICHA[tipo];
  if (!FICHAS_DIF.has(k)) { const f = FICHA[tipo]; FICHAS_DIF.set(k, { ...f, hp: Math.round(f.hp * d.vida), vel: f.vel * d.vel, prep: Math.round(f.prep * d.prep), folga: f.folga.map(v => Math.round(v * d.folga)) }); }
  return FICHAS_DIF.get(k);
}
// o golpe leve continua leve no facil, mas nunca vira zero
const danoDif = d => Math.max(1, Math.round(d * difAtual().dano * forcaGrupo()));
