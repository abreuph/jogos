// Valcinei: lider dos desenvolvedores e corintiano. Cachecol, bandeira, bumbo e um gamba de estimacao; a torcida empurra o time inteiro. No especial a Fiel entra em campo.
'use strict';
const COR_FIEL = ['#fff', '#1a1420', '#e8e0f0', '#5a5468'], FAS = ['a', 'b', 'c', 'd'];
// a torcida: cada golpe dele anima a Fiel, e a Fiel deixa os golpes do time todo mais fortes (ate +25%)
const liderDaFiel = () => time().find(P => P.pers === 'valcinei' && P.est !== 'fora');
function forcaDaFiel() { const P = liderDaFiel(); return P ? 1 + (P.fiel || 0) * .0025 : 1; }
function atualizaValcinei(P) {
  recarregaArma(P); const novos = Math.max(0, J.combo - (P.viu || 0)); P.viu = J.combo; P.fiel = lim((P.fiel || 0) + novos * 1.8 - .022, 0, 100);
  if (P.fiel >= 100 && !P.cantou) { P.cantou = true; flutua('A FIEL ESTÁ CANTANDO!', P.x, P.y, 80, '#fff', 70); Som.toca('torcida'); } if (P.fiel < 60) P.cantou = false;
  if (P.cantou && emGrupo() && J.tempo % 6 === 0) for (const Q of emPe()) if (Q !== P && !especialPronto(Q)) Q.en = Math.min(100, Q.en + .03);      // o lider ajuda os amigos a carregar o especial
}
function golpeValcinei(P, G, q) {
  if (G.fas) { if (P.t % 3 === 0) po(P, 2, -14); if (P.t === 1) Som.toca('torcida'); }
  if (G.gira && P.t % 6 === 1) Som.toca('vento');
  if (P.soltou || q < 1) return;
  if (G.bumbo) { P.soltou = true; treme(6, 3); Som.toca('grave'); Som.toca('surdo'); J.proj.push({ tipo: 'v_bumbo', x: P.x + P.dir * 22, y: P.y, z: 0, dir: P.dir, t: 0, bateu: new Set() }); }
  if (G.fumaca) { P.soltou = true; Som.toca('chama'); J.proj.push({ tipo: 'v_fumaca', x: P.x + P.dir * 50, y: P.y, z: 0, dir: P.dir, t: 0, dura: 200 }); solta(12, P.x + P.dir * 24, P.y, 56, ['#ff304a', '#ffb03c', '#fff'], 2.6, 2); }
  if (G.incentiva) { P.soltou = true; Som.toca('grito'); Som.toca('torcida'); flutua('VAI PRA CIMA!', P.x, P.y, 82, '#fff', 50); P.fiel = lim((P.fiel || 0) + 22, 0, 100); J.aneis.push({ x: P.x + P.dir * 16, y: P.y, z: 44, r: 6, v: 5, t: 14, c: '#fff' }); for (const e of alvos()) if ((e.x - P.x) * P.dir > -8 && perto2(e, P.x + P.dir * 44, P.y, 48, 20)) fere(e, { dano: danoMao(9), emp: 3.2, dir: P.dir, atordoa: 44, peso: 26, forte: true }, e.x, 36); }
  if (G.expulsa) {      // cartao vermelho: o mais proximo sai de campo voando
    P.soltou = true; Som.toca('apito'); const l = alvos().filter(e => (e.x - P.x) * P.dir > -10 && perto2(e, P.x + P.dir * 60, P.y, 64, 24)), e = l.length ? perto(l, P) : null; flutua(e ? 'EXPULSO!' : 'CADÊ ELE?', e ? e.x : P.x, P.y, e ? e.alt + 16 : 82, '#ff304a', 50); if (!e) return;
    fere(e, { dano: danoMao(e.chefe ? 26 : 34), emp: 8, sobe: 4.6, cai: true, dir: P.dir, peso: 60, forte: true }, e.x, 34); if (!e.chefe) { e.bola = new Set([e]); for (const o of l) if (o !== e) fere(o, { dano: danoMao(8), emp: 1.4, dir: P.dir, atordoa: 50, peso: 20 }, o.x, 30); }
  }
}
function arValcinei(P) {
  if (Entrada.quer('soco')) { P.ar = 'mastro'; P.vz = Math.max(P.vz, 1.4); P.vx = P.dir * 2; Som.toca('vento'); }
  else if (Entrada.quer('chute')) { P.ar = 'raca'; P.vz = Math.min(P.vz, -5); P.vx = P.dir * 1.4; Som.toca('vento'); }
  else if (P.crocs > 0 && Entrada.quer('crocs')) lancaArma();
}
function noArValcinei(P) { if (P.ar !== 'mastro') return; for (const e of alvos()) if (!P.bateu.has(e) && (e.x - P.x) * P.dir > -14 && Math.abs(e.x - P.x) < 48 + e.larg && Math.abs(e.y - P.y) < 15 + (e.prof || 0) && P.z < e.z + e.alt) { P.bateu.set(e, 1); fere(e, { dano: danoMao(14), emp: 2, sobe: -.1, cai: true, dir: P.dir, peso: 32, forte: true }, e.x, 40); } quebraEm(P.x + P.dir * 28, P.y, 24, 12); }
function caiValcinei(P) {
  if (P.ar === 'mastro') { treme(3); po(P, 6); } if (P.ar !== 'raca') return; treme(7, 4); Som.toca('tremor'); Som.toca('grito'); J.aneis.push({ x: P.x, y: P.y, z: 0, r: 6, v: 4, t: 14, c: '#fff', chao: true }); solta(20, P.x, P.y, 2, ['#fff', '#8a7a98', '#1a1420'], 3.4, 3); flutua('RAÇA!', P.x, P.y, 74, '#fff', 34); P.fiel = lim((P.fiel || 0) + 6, 0, 100);
  for (const e of alvos()) if (perto2(e, P.x, P.y, 46, 22) && e.z < 40) fere(e, { dano: danoMao(15), emp: 2, sobe: 4.2, cai: true, dir: Math.sign(e.x - P.x) || P.dir, peso: 40, forte: true }, e.x, 14); quebraEm(P.x, P.y, 38, 20);
}
// ---------- L: o gamba. Voa, gruda no robo, arranha, solta o cheiro e pula no proximo
function jogaGamba(P) { gastaArma(P, 460); Som.toca('gamba'); J.proj.push({ tipo: 'v_gamba', x: P.x + P.dir * 22, y: P.y, z: P.z + 46, vx: P.dir * 4.4, vz: 1.8, dir: P.dir, t: 0, est: 'voa', falta: P.pod.crocs ? 5 : 3, ja: new Set() }); }
function cheiro(x, y, z, n = 1) { for (let i = 0; i < n; i++) J.part.push({ x: x + rnd(-14, 14), y: y + .4, z: z + rnd(-8, 14), vx: rnd(-.3, .3), vy: 0, vz: rnd(.2, .7), g: 0, c: sorteia(['#8cd84a', '#c8f06a', '#5a9a2a']), t: rnd(18, 36) | 0, tam: 3 }); }
function projValcinei(p, P) {
  if (p.tipo === 'v_gamba') {
    const proximo = () => { const l = alvos().filter(o => !p.ja.has(o) && Math.abs(o.x - p.x) < 170 && naTela(o, 0)); return l.length ? perto(l, p) : null; };
    if (p.est === 'voa') {
      p.vz -= .15; p.z += p.vz; p.x += p.vx; if (p.alvo) p.y += lim(p.alvo.y - p.y, -2, 2); const e = alvos().find(o => !p.ja.has(o) && toca(p, o, 9, 13, 22)); if (e) { p.est = 'gruda'; p.alvo = e; p.ja.add(e); p.n = 0; p.falta--; Som.toca('gamba'); flutua(sorteia(['GAMBÁ NA CARA!', 'QUE CHEIRO!', 'SAI, GAMBÁ!']), e.x, e.y, e.alt + 14, '#c8f06a', 44); return; }
      if (p.z <= 0) { p.z = 0; const a = p.falta > 0 ? proximo() : null; if (a) salta(p, a); else p.est = 'foge'; } return;
    }
    if (p.est === 'gruda') {
      const e = p.alvo; p.n++; p.x = e.x + Math.sin(p.n * .9) * 3; p.y = e.y + .6; p.z = e.z + e.alt * .66; if (p.n % 5 === 0) cheiro(p.x + rnd(-14, 14), p.y - 1, p.z + 12); if (p.n % 11 === 1 && e.hp > 0) { Som.toca('metal'); fere(e, { dano: danoMao(7), emp: .1, dir: p.dir, atordoa: 26, peso: 60, semPausa: true }, e.x + rnd(-6, 6), p.z); }
      if (p.n > 54 || e.hp <= 0 || e.morto) { const a = p.falta > 0 ? proximo() : null; if (a) salta(p, a); else { p.est = 'voa'; p.falta = 0; p.alvo = null; p.vz = 3; p.vx = -p.dir * 1.6; } } return;
    }
    p.x += p.dir * -3.4; p.z = Math.abs(Math.sin(p.t * .3)) * 5; if (p.t % 8 === 0) cheiro(p.x, p.y, 8); if (p.x < J.cam - 30 || p.x > J.cam + VW + 30) p.fim = true;
  } else if (p.tipo === 'v_bumbo') {      // o som do bumbo anda pela rua
    p.x += p.dir * 4.6; if (p.t % 9 === 1) Som.toca('surdo'); for (const e of alvos()) if (!p.bateu.has(e) && toca(p, e, 15, 17, 56)) { p.bateu.add(e); fere(e, { dano: danoMao(14), emp: 3, sobe: 3.6, cai: true, dir: p.dir, peso: 36, forte: true, semPausa: true }, e.x, 26); } quebraEm(p.x, p.y, 14, 15); if (p.t > (P.pod.soco ? 46 : 32)) p.fim = true;
  } else if (p.tipo === 'v_fumaca') {      // quem fica na fumaca nao enxerga para bater
    if (p.t > p.dura) { p.fim = true; return; } if (p.t % 4 === 0) J.part.push({ nuvem: rnd(.45, .8), vira: Math.random() < .5 ? -1 : 1, x: p.x + rnd(-30, 30), y: p.y + rnd(-9, 9), z: rnd(8, 26), vx: rnd(-.2, .2), vy: 0, vz: rnd(.2, .6), g: 0, c: sorteia(['#6a6478', '#f0e8f8', '#a8a2b8', '#ff7a88']), t: 40, t0: 40 });
    for (const e of alvos()) if (perto2(e, p.x, p.y, 34, 17)) { if (e.est === 'anda' && !e.chefe) { e.vez = false; e.espera = Math.max(e.espera, 30); } if (p.t % 34 === 6) fere(e, { dano: danoMao(5), emp: .1, dir: e.x < p.x ? -1 : 1, atordoa: 24, peso: 14, semPausa: true }, e.x, 30); }
  }
}
function salta(p, a) { p.est = 'voa'; p.alvo = a; p.dir = Math.sign(a.x - p.x) || 1; const d = Math.abs(a.x - p.x); p.vz = 3.2; p.vx = p.dir * Math.max(2.4, d / 30); p.z = Math.max(p.z, 1); Som.toca('gamba'); }
function desenhaProjValcinei(p, x, y) {
  if (p.tipo === 'v_gamba') {      // contorno claro: preto em cima de robo escuro sumia
    const a = p.est === 'gruda' || p.est === 'voa' ? 'gamba2' : 'gamba', d = p.est === 'foge' ? -p.dir : p.dir; g.save(); g.translate(Math.round(x), Math.round(y + (p.est === 'gruda' ? 14 : 0))); g.scale(1.25, 1.25); if (p.est === 'gruda') g.rotate(Math.sin(p.n * .9) * .22 - d * .25);
    for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) sprite('tralha', a, 0, i, j, d, { branco: true }); sprite('tralha', a, 0, 0, 0, d); g.restore();
  }
  else if (p.tipo === 'v_bumbo') for (let i = 0; i < 3; i++) { const h = 40 - i * 8, bx = x - p.dir * i * 9; for (let j = 0; j < h; j += 2) { const w = Math.sin(j / h * 3.14) * 11; ret(bx + p.dir * w - 1, p.y - j - 4, 3, 2, i === 1 ? '#1a1420' : '#fff'); } }
}
SEM_SOMBRA.push('v_bumbo', 'v_fumaca');

// ---------- um torcedor correndo, batendo ou festejando
const novoFa = (x, y, dir, i) => ({ x, y, dir, z: 0, v: rnd(3.4, 4.8), quem: FAS[i % 4], est: 'corre', t: rnd(0, 20) | 0, bandeira: i % 5 === 2, i });
function desenhaFa(f) {
  const x = f.x - J.cam, pula = f.est === 'corre' ? Math.abs(Math.sin(f.t * .34)) * 4 : f.est === 'festa' ? Math.abs(Math.sin(f.t * .2)) * 9 : f.t % 12 < 6 ? 2 : 0; if (x < -50 || x > VW + 50) return; elipse(x, f.y, 11, 2, 'rgba(12,8,20,.45)');
  if (f.bandeira) sprite('tralha', 'bandeira', 0, x - f.dir * 6, f.y - pula - 36 + (f.t % 14 < 7 ? 1 : 0), f.dir); sprite('torcida', f.quem + '_' + (f.est === 'bate' && f.t % 14 < 6 ? 'corre' : f.est), 0, x + (f.est === 'bate' && f.t % 14 >= 6 ? f.dir * 4 : 0), f.y - pula, f.dir);
}
// ---------- especial (I): VAI CORINTHIANS! A tela trava e a torcida invade a rua pelos dois lados
const FIEL = { grito: 46, entra: 54, bate: 210, sai: 262, fim: 312 };
function abreCorinthians() { const P = J.ph; if (!podeEspecial(P)) return; gastaEspecial(P); muda(P, 'corinthians'); comecaTrava(); P.fas = []; Som.toca('apito'); }
function estadoCorinthians(P, t) {
  P.inv = 4; const cx = J.cam + 192; P.x += (cx - P.x) * .1; P.y += (182 - P.y) * .1; P.dir = 1; J.proj = J.proj.filter(p => !HOSTIL.includes(p.tipo));
  if (t === FIEL.grito) { J.clarao = 10; treme(9, 6); Som.toca('grito'); Som.toca('torcida'); for (const [r, c] of [[8, '#fff'], [22, '#8a8498']]) J.aneis.push({ x: P.x, y: P.y, z: 40, r, v: 7, t: 18, c }); }
  const total = P.pod.lente ? 40 : 30; if (t >= FIEL.entra && t < FIEL.sai - 60 && t % 3 === 0 && P.fas.length < total) { const i = P.fas.length, d = i % 2 ? -1 : 1; P.fas.push(novoFa(d > 0 ? J.cam - 30 : J.cam + VW + 30, RUA_MIN + 4 + (i * 23) % 56, d, i)); }
  if (t > FIEL.entra && t % 40 === 0 && t < FIEL.sai) Som.toca('torcida'); if (t > FIEL.entra && t % 20 === 0 && t < FIEL.sai) Som.toca('surdo'); if (t > FIEL.entra && t < FIEL.sai) { J.tremor = Math.max(J.tremor, 2); if (t % 2) J.part.push({ x: J.cam + rnd(0, VW), y: 200, z: 190, vx: rnd(-.6, .6), vy: 0, vz: rnd(-1.8, -1), g: 0, c: sorteia(['#fff', '#fff', '#1a1420', '#c8c0d8']), t: 100, tam: sorteia([2, 3]) }); }
  const l = alvosNaTela(); P.fas.forEach(f => {
    f.t++; if (t >= FIEL.sai) { f.est = 'corre'; f.x += f.dir * f.v; return; } if (t >= FIEL.bate) { f.est = 'festa'; return; }
    const a = l.length ? l[f.i % l.length] : null, lado = f.i % 2 ? 1 : -1; if (!a) { const para = J.cam + 30 + (f.i * 71) % 324, d = para - f.x; f.est = Math.abs(d) > 5 ? 'corre' : 'festa'; if (Math.abs(d) > 5) { f.dir = Math.sign(d); f.x += f.dir * f.v; } return; }
    const px = a.x + lado * (16 + a.larg + f.i % 3 * 7), dx = px - f.x, dy = lim(a.y + (f.i % 5 - 2) * 4, RUA_MIN, RUA_MAX) - f.y; if (Math.abs(dx) > 6) { f.est = 'corre'; f.dir = Math.sign(dx); f.x += f.dir * Math.min(Math.abs(dx), f.v); f.y += lim(dy, -1.6, 1.6); return; }
    f.est = 'bate'; f.dir = -lado; if ((f.t + f.i * 3) % 14 === 6) { solta(3, a.x + rnd(-8, 8), a.y + 1, a.z + rnd(14, a.alt), FAISCA, 2.2, 2); a.brilha = 4; if (f.i % 3 === 0) Som.toca('soco'); if (a.chefe) { if ((f.t + f.i) % 28 < 14 && f.i % 4 === 0) fere(a, { dano: 2, emp: 0, dir: f.dir, peso: 0, semPausa: true, segura: true }, a.x, a.z + 30); } else a.apanhou = (a.apanhou || 0) + 1; }
    if (!a.chefe && a.apanhou > 7 && a.hp > 0) { fere(a, { dano: 999, emp: 2.6, sobe: 4.8, cai: true, dir: f.dir, peso: 60, forte: true, semPausa: true }, a.x, a.z + 26); Som.toca('forte'); }
  });
  if (t === FIEL.bate) { J.clarao = 12; treme(12, 7); Som.toca('grande'); Som.toca('torcida'); solta(50, cx, 184, 30, ['#fff', '#1a1420', '#8a8498'], 6, 3); for (const e of alvosNaTela()) fere(e, { dano: e.chefe ? (P.pod.lente ? 78 : 50) : 999, emp: 4, sobe: 4.6, cai: true, dir: Math.sign(e.x - cx) || 1, peso: 60, forte: true, semPausa: true }, e.x, e.z + 26); }
  if (t > FIEL.fim) { muda(P, 'livre'); P.inv = 50; P.fas = []; P.fiel = 100; Entrada.limpa(); }
}
function telaValcinei(P) {      // as letras pulam como arquibancada
  if (P.est !== 'corinthians') return; const t = P.t, k = lim(t / 14, 0, 1) * lim((FIEL.fim - t) / 24, 0, 1); if (k <= 0) return; const faixa = (y, h) => { for (let i = 0; i < 16; i++) { g.globalAlpha = .9 * k; ret(i * 24, y, 12, h, '#fff'); ret(i * 24 + 12, y, 12, h, '#0c0810'); } g.globalAlpha = 1; }; faixa(0, 3); faixa(VH - 5, 5);
  if (t < FIEL.grito) { const n = lim(Math.floor(t / 9), 0, 5); return centro('VAI...'.slice(0, n + 1), 70, '#fff', 4); }
  if (t > FIEL.sai + 20) return; const s = 'VAI CORINTHIANS!', z = t < FIEL.grito + 6 ? 4 : 3, w = larg(s, z); [...s].forEach((c, i) => texto(c, (VW - w) / 2 + i * 6 * z, (z > 3 ? 60 : 66) - Math.abs(Math.sin(t * .14 + i * .5)) * 7, i % 2 ? '#fff' : '#e8e0f0', z, '#0c0810'));
}
function cenaValcinei(P) {
  const l = (P.fas && P.est === 'corinthians' ? P.fas : []).map(f => [f.y, () => desenhaFa(f)]); if (P.est === 'golpe' && GOLPES[P.golpe].fas) for (const [d, y, q] of [[-26, -5, 'a'], [-40, 5, 'b'], [-54, -2, 'd']]) l.push([P.y + y, () => desenhaFa({ x: P.x + P.dir * d, y: P.y + y, dir: P.dir, quem: q, est: 'corre', t: P.t + d, bandeira: d === -40 })]);
  if (P.est === 'poropopo') for (let i = 0; i < 8; i++) l.push([RUA_MIN + 1, () => desenhaFa({ x: J.cam + 26 + i * 48, y: RUA_MIN + 1, dir: i < 4 ? 1 : -1, quem: FAS[i % 4], est: 'festa', t: P.t * 1.1 + i * 3, bandeira: i % 3 === 1 })]); return l;
}
// ---------- furia (U): poropopo. Quatro batidas de bumbo, cada uma sacode a rua inteira
function estadoPoropopo(P, t) {
  P.inv = 6; const n = [16, 40, 64, 96].indexOf(t); if (t === 1) Som.toca('torcida'); if (n >= 0) {
    const fim = n === 3; Som.toca('grave'); Som.toca('surdo'); treme(fim ? 12 : 7, fim ? 7 : 3); flutua(['PO', 'RO', 'PO', 'PÓ!'][n], P.x + (n - 1.5) * 30, P.y, 92, fim ? '#ffd65a' : '#fff', 50); for (let k = 0; k < (fim ? 3 : 1); k++) J.aneis.push({ x: P.x, y: P.y, z: 0, r: 8 + k * 14, v: 8, t: 24, c: k % 2 ? '#8a8498' : '#fff', chao: true });
    for (const e of alvosNaTela()) fere(e, { dano: fim ? 44 : 14, emp: fim ? 4 : .3, sobe: fim ? 5 : 2.4, cai: !e.chefe, dir: Math.sign(e.x - P.x) || 1, peso: fim ? 60 : 24, forte: fim, semPausa: true }, e.x, e.z + 20); for (const q of J.quebra) if (naTela(q, 0)) quebraEm(q.x, q.y, 1, 2);
  }
  if (t > 126) { muda(P, 'livre'); P.inv = 40; P.fiel = 100; Entrada.limpa(); }
}
function quadroValcinei(P) {
  const t = P.t; if (P.est === 'corinthians') return t < FIEL.grito ? ['estica', 0] : t < FIEL.grito + 22 ? ['grito', 1] : t < FIEL.bate ? ['aponta', 0] : ['estica', 0]; if (P.est === 'poropopo') return ['bumbo', [16, 40, 64, 96].some(k => t >= k && t < k + 8) ? 1 : 0]; if (P.est === 'crocs') return ['joga', 0]; return null;
}
function hudValcinei(P) { const x = 84, y = 38, k = (P.fiel || 0) / 100; ret(x, y, 58, 11, 'rgba(10,8,14,.86)'); for (let i = 0; i < 4; i++) ret(x + 2 + i * 3, y + 2, 2, 7, i % 2 ? '#4a4458' : '#fff'); texto(k >= 1 || P.cantou ? 'CANTA!' : 'FIEL', x + 17, y + 1, P.cantou && J.t % 16 < 8 ? '#ffd65a' : '#fff', 1, null); ret(x, y + 10, 58, 1, '#3a3448'); ret(x, y + 10, 58 * k, 1, '#fff'); }
chegaHeroi('valcinei', { nome: 'VALCINEI', vel: [1.4, 2.6], hp: 120, arma: 2, ini: { S: 'v_cachecol', C: 'v_sinal', R: 'v_corre' }, nomes: { SSSS: 'BUMBO DA FIEL', SSC: 'LEVANTA A TAÇA', SSL: 'CARTÃO VERMELHO' }, icone: { soco: 'ic_bumbo', crocs: 'ic_apito', lente: 'ic_cachecol' }, rosto: 'rosto',
  cor: '#e8e0f0', sprArma: 'ic_gamba', resumo: ['O LÍDER: A TORCIDA DEIXA O TIME', 'MAIS FORTE. E ELE TEM', 'UM GAMBÁ'], barras: [4, 3, 5], semArma: 'O GAMBÁ ESTÁ VOLTANDO', furia: 'POROPOPÓ!',
  cmd: [['J / K', 'CACHECOL E BANDEIRA / SINALIZADOR'], ['L', 'GAMBÁ: PULA NA CARA DO ROBÔ'], ['I', 'VAI CORINTHIANS! A TORCIDA ENTRA'], ['U', 'POROPOPÓ (COM O REATOR)']],
  combos: [['J J J J', 'BANDEIRÃO E BUMBO DA FIEL'], ['J J K', 'LEVANTA A TAÇA'], ['J J L', 'CARTÃO VERMELHO (EXPULSA UM)'], ['K K', 'VAI PRA CIMA! (ANIMA A FIEL)'], ['CORRER + J', 'ARRASTÃO COM A TORCIDA'], ['CORRER + K', 'PEITADA'], ['PULO + J / K', 'MASTRO DO ALTO / PISADA NA RAÇA']],
  poder: { soco: ['BUMBO NOVO', 'GOLPES +40% E O SOM VAI MAIS LONGE'], crocs: ['APITO DO ADESTRADOR', 'O GAMBÁ PULA EM ATÉ 5 ROBÔS'], lente: ['CACHECOL DA SORTE', 'TORCIDA MAIOR E CARREGA ANTES'], reator: ['REATOR DE ANDROIDE', 'APERTE U: POROPOPÓ!'] } }, {
  v_cachecol: { anim: 'cachecol', t: [4, 6, 5], bate: [1], alc: 52, dano: 9, emp: .6, atordoa: 26, peso: 10, av: .7, S: 'v_bandeira', C: 'v_sinal' },
  v_bandeira: { anim: 'bandeira', t: [5, 7, 5], bate: [1], alc: 58, dano: 11, emp: 1, atordoa: 30, peso: 14, av: .8, S: 'v_giro', C: 'v_taca', L: 'v_cartao' },
  v_giro: { anim: 'giro', t: [6, 6, 6, 6, 6], bate: [0, 1, 2, 3], alc: 50, dano: 5, emp: .5, atordoa: 26, peso: 8, serie: true, roda: true, alt: 70, gira: true, corta: 2, S: 'v_bumbo', C: 'v_taca', L: 'v_cartao' },
  v_bumbo: { anim: 'bumbo', t: [9, 8, 13], bate: [1], alc: 36, dano: 14, emp: 1.8, sobe: 3.8, cai: true, peso: 42, forte: true, bumbo: true },
  v_taca: { anim: 'taca', t: [6, 10, 8], bate: [1], alc: 34, dano: 17, emp: .8, sobe: 5.6, cai: true, peso: 40, av: 1.4, alt: 76, forte: true },
  v_cartao: { anim: 'cartao', t: [8, 26, 6], bate: [], alc: 0, dano: 0, expulsa: true, corta: 9 },
  v_sinal: { anim: 'sinal', t: [6, 12, 6], bate: [1], alc: 36, dano: 8, emp: .5, atordoa: 32, peso: 14, fumaca: true, corta: 1, S: 'v_bandeira', C: 'v_grito' },
  v_grito: { anim: 'grito', t: [6, 24, 6], bate: [], alc: 0, dano: 0, incentiva: true, corta: 9 },
  v_corre: { anim: 'corre', t: [34], bate: [0], alc: 38, dano: 16, emp: 3.8, sobe: 3.2, cai: true, peso: 36, corre: 4.3, forte: true, fas: true },
  v_peitada: { anim: 'peitada', t: [24], bate: [0], alc: 30, dano: 18, emp: 5, sobe: 2.8, cai: true, peso: 44, corre: 4.7, forte: true } },
  { proj: ['v_gamba', 'v_bumbo', 'v_fumaca'], atualiza: atualizaValcinei, golpe: golpeValcinei, ar: arValcinei, noAr: noArValcinei, cai: caiValcinei, arma: jogaGamba, projeta: projValcinei, desenhaProj: desenhaProjValcinei, estados: { corinthians: estadoCorinthians, poropopo: estadoPoropopo }, corrida: ['v_peitada', 'PEI'], furia: 'poropopo', especial: () => abreCorinthians(), hud: hudValcinei, quadro: quadroValcinei, tela: telaValcinei, cena: cenaValcinei, trava: ['#0a080e', '#c8c0d8'] });
TRAVA.push('corinthians');
