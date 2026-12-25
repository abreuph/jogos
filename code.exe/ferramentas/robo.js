// Robo de teste: joga as fases sozinho. No console: await testaFase('ph', 0). Nao faz parte do jogo (nao e carregado pelo index.html).
function poeBotao(a) { Entrada.teclado[a] = true; Entrada.aperta(a); }
function testaFase(quem, fase, limite = 60000) {
  J.pers = quem; Menu.pilha = []; iniciaFase(fase); let t = 0, dano = 0, hp = J.ph.hp, parado = 0, ondaAnt = -1; const vistos = new Set(), golpes = new Set();
  while (t++ < limite && J.cena === 'jogo') {
    const P = J.ph, vivos = J.inimigos.filter(e => e.hp > 0); for (const a in Entrada.teclado) Entrada.teclado[a] = false;
    if (P.hp < hp) dano += hp - P.hp; hp = P.hp; for (const e of vivos) { vistos.add(e.qual || e.tipo); if (e.chefe) golpes.add(e.est); }
    if (J.onda !== ondaAnt) { ondaAnt = J.onda; parado = 0; } else parado++;
    const caixa = J.itens.filter(i => i.x > J.cam + 8 && i.x < J.cam + VW - 8).sort((x, y) => (y.poder ? 1 : 0) - (x.poder ? 1 : 0))[0], a = vivos.sort((x, y) => Math.abs(x.x - P.x) + Math.abs(x.y - P.y) * 2 - Math.abs(y.x - P.x) - Math.abs(y.y - P.y) * 2)[0];
    const alvo = a || (caixa || null);
    if (!alvo) { Entrada.teclado.dir = true; if (t % 90 === 0) poeBotao('soco'); }
    else {
      const dx = alvo.x - P.x, dy = alvo.y - P.y, perto = a ? 24 + (a.larg || 8) : 4;
      if (Math.abs(dy) > 5) Entrada.teclado[dy > 0 ? 'baixo' : 'cima'] = true;
      if (Math.abs(dx) > perto) Entrada.teclado[dx > 0 ? 'dir' : 'esq'] = true;
      else if (a && Math.abs(dy) < 10) { if ((dx > 0 ? 1 : -1) !== P.dir) Entrada.teclado[dx > 0 ? 'dir' : 'esq'] = true; if (t % 7 === 0) poeBotao(t % 63 < 42 ? 'soco' : 'chute'); }
      if (a && Math.abs(dy) < 8 && t % 170 === 0) poeBotao('laser'); if (a && a.chefe && t % 240 === 0) poeBotao('especial'); if (t % 211 === 0) poeBotao('pulo');
    }
    passo(); if (t % 40 === 0) desenha(); if (parado > 15000) break;
  }
  return { quem, fase: fase + 1, cena: J.cena, seg: Math.round(t / 60), vidas: J.ph.vidas ?? J.vidas, dano: Math.round(dano), onda: J.onda + '/' + ONDAS.length, vistos: [...vistos].join(' '), chefe: [...golpes].join(' ') };
}
// Poe cada monstro sozinho com o heroi parado: ele anda, ataca, apanha, voa, cai e morre. No console: testaMonstros()
function testaMonstros(quais = Object.keys(FICHA)) {
  return quais.map(tipo => {
    J.pers = 'ph'; Menu.pilha = []; iniciaFase(0); J.onda = 0; J.luta = { g: 99, t: 0 }; const P = J.ph; P.x = 190; P.y = 178; const e = novoInimigo(tipo, 320, 170); e.espera = 5; J.inimigos = [e]; let dano = 0, ataques = 0, ant = '', t = 0; const est = new Set();
    for (; t < 1500 && ataques < 3; t++) { P.hp = 100; if (e.est === 'ataca' && ant !== 'ataca') ataques++; ant = e.est; est.add(e.est); for (const a in Entrada.teclado) Entrada.teclado[a] = false; passo(); dano += 100 - P.hp; if (t % 3 === 0) desenha(); J.congela = 0; if (!J.inimigos.includes(e)) J.inimigos = [e]; }
    for (let k = 0; k < 90; k++) { P.hp = 100; passo(); dano += 100 - P.hp; J.congela = 0; } const nan = [e.x, e.y, e.z].some(Number.isNaN);
    fere(e, { dano: 1, dir: 1, emp: 2, peso: 90, sobe: 3, cai: true, forte: true }, e.x, 20); for (let k = 0; k < 120; k++) { est.add(e.est); passo(); desenha(); J.congela = 0; } e.hp = 1; fere(e, { dano: 50, dir: -1, forte: true, cai: true, sobe: 2 }, e.x, 20); for (let k = 0; k < 120; k++) { passo(); J.congela = 0; }
    return { tipo, ataques, dano: Math.round(dano), t, morreu: !!e.morto, est: [...est].join(' '), nan };
  });
}
// Fotografa cada golpe de um chefao: preparo, hora do golpe, meio e fim. Mostra a folha por cima da tela. No console: fotoChefe('gigas')
function fotoChefe(qual, cols = 4) {
  const f = CHEFES[qual], l = [...new Set([...f.perto, ...f.longe, f.especial])], c = document.createElement('canvas'), w = VW, h = VH; c.width = w * cols; c.height = h * l.length; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; const info = {};
  l.forEach((n, j) => {
    J.pers = 'ph'; Menu.pilha = []; iniciaFase(Object.keys(CHEFES).indexOf(qual)); J.onda = 0; J.luta = { g: 99, t: 0 }; J.avisos = []; J.part = []; const e = novoChefe(qual, 300), P = J.ph; e.z = f.voa || 0; e.x = 270; e.intocavel = false; P.x = f.perto.includes(n) ? 190 : 110; P.y = 182; J.inimigos = [e]; e.est = n; e.t = 0; let dano = 0; const A = ATAQUES[n], poses = new Set(), ts = [A.p * .7, A.p + 5, A.p + A.dur * .3, A.p + A.dur * .6].map(Math.round);
    for (let t = 1; t < A.p + A.dur + (n === 'orbe' ? 300 : 60); t++) { P.hp = 100; for (const a in Entrada.teclado) Entrada.teclado[a] = false; passo(); J.congela = 0; dano += 100 - P.hp; if (e.est === n) poses.add(A.anim(e.t - Math.ceil(A.p * lento(e)))); const i = ts.indexOf(t); if (i >= 0) { desenha(); q.drawImage(document.querySelector('canvas'), i * w, j * h, w, h); q.fillStyle = '#fff'; q.font = '16px monospace'; q.fillText(n + ' ' + t, i * w + 6, j * h + h - 6); } }
    info[n] = Math.round(dano) + ' ' + [...poses].join(',');
  });
  c.id = 'folha'; document.getElementById('folha')?.remove(); c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;z-index:9;background:#000'; document.body.append(c); return info;
}
// Aperta botoes ao acaso (com semente, para repetir) e vigia as regras do jogo. No console: testaCaos('ph', 0, 6000, 1)
function testaCaos(quem, fase, passos = 6000, semente = 1) {
  let s = semente * 7919 + 13; const sorte = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, B = ['soco', 'chute', 'crocs', 'laser', 'especial', 'pulo', 'soco', 'chute', 'pulo'], D = ['esq', 'dir', 'cima', 'baixo', 'corre'], falhas = {}, ruim = (k, d) => { falhas[k] = falhas[k] || { n: 0, t: J.tempo, d }; falhas[k].n++; };
  J.pers = quem; Menu.pilha = []; iniciaFase(fase); let est = '', desde = 0; const preso = new Map();
  for (let t = 0; t < passos; t++) {
    const P = J.ph; if (t % 11 === 0) for (const d of D) Entrada.teclado[d] = sorte() < (d === 'dir' ? .5 : .28); if (t % 4 === 0) { const b = B[Math.floor(sorte() * B.length)]; Entrada.teclado[b] = true; Entrada.aperta(b); if (t % 8 === 0) for (const k of B) Entrada.teclado[k] = false; }
    if (J.cena === 'fim') { Menu.pilha = []; continuaDaqui(); } if (['vitoria', 'final'].includes(J.cena)) break; if (P.hp < 30 && t % 3 === 0) P.hp = 100; if (t % 900 === 899) for (const e of J.inimigos) if (!e.chefe) fere(e, { dano: 999, dir: 1, cai: true, sobe: 2, forte: true }, e.x, 20);
    try { passo(); if (t % 5 === 0) desenha(); } catch (e) { ruim('erro', e.stack.split('\n').slice(0, 3).join(' | ')); break; }
    if (![P.x, P.y, P.z, P.hp, P.en].every(Number.isFinite)) ruim('heroi NaN', P.est); if (P.x < J.cam - 2 || P.x > J.cam + VW + 2) ruim('heroi fora da tela', [P.est, P.x - J.cam | 0]); if (P.y < RUA_MIN - 1 || P.y > RUA_MAX + 1) ruim('heroi fora da rua', [P.est, P.y | 0]); if (P.z < 0) ruim('heroi no chao de baixo', [P.est, P.z]);
    if (P.est !== est) { est = P.est; desde = t; } else if (est !== 'livre' && est !== 'moto' && t - desde > 420) ruim('heroi preso em ' + est, t - desde);
    for (const e of J.inimigos) { if (![e.x, e.y, e.z, e.hp].every(Number.isFinite)) ruim('inimigo NaN', [e.tipo, e.est]); if (e.y < RUA_MIN - 6 || e.y > RUA_MAX + 6) ruim('inimigo fora da rua', [e.tipo, e.est, e.y | 0]); const fora = e.x < J.cam - 30 || e.x > J.cam + VW + 30; const n = fora ? (preso.get(e) || 0) + 1 : 0; preso.set(e, n); if (n > 400) ruim('inimigo preso fora da tela', [e.tipo, e.est, e.x - J.cam | 0]); }
    if (J.proj.length > 160 || J.part.length > 1500) ruim('objetos demais', [J.proj.length, J.part.length]);
  }
  return Object.keys(falhas).length ? { quem, fase: fase + 1, semente, onda: J.onda, falhas } : 'ok ' + J.onda;
}
// O mesmo caos, mas direto no chefe, da vida cheia ate cair. No console: testaCaosChefe('ph', 0, 1)
function testaCaosChefe(quem, fase, semente = 1) {
  const passaFase = iniciaFase, real = Object.getOwnPropertyDescriptor(window, 'iniciaFase'); let r;
  try { iniciaFase = n => { passaFase(n); J.onda = ONDAS.length - 1; J.cam = CAM_MAX; J.ph.x = CAM_MAX + 80; J.quebra = []; }; r = testaCaos(quem, fase, 9000, semente); } finally { iniciaFase = passaFase; }
  const c = J.inimigos.find(e => e.chefe); return { quem, fase: fase + 1, cena: J.cena, vida: c ? Math.round(c.hp) + '/' + c.hpMax + ' etapa ' + c.etapa : 'caiu', r };
}
// Fotografa os 10 monstros da fase no preparo e no golpe, recortados em volta deles. No console: fotoMonstros(0)
function fotoMonstros(fase) {
  const l = Object.keys(FICHA).slice(fase * 10, fase * 10 + 10), w = 240, h = 130, c = document.createElement('canvas'); c.width = w * 6; c.height = h * 4; const q = c.getContext('2d'), info = {}; q.imageSmoothingEnabled = false; const tela = document.querySelector('canvas'), k = tela.width / VW; let casa = 0;
  for (const tipo of l) {
    J.pers = 'ph'; Menu.pilha = []; iniciaFase(fase); J.onda = 0; J.luta = { g: 99, t: 0 }; J.avisos = []; J.part = []; J.quebra = []; const P = J.ph, e = novoInimigo(tipo, 300, 182); P.x = 300 - Math.min(e.f.alc * .8, 130); P.y = 182; e.espera = 5; J.inimigos = [e]; let quando = 0, dano = 0;
    const foto = n => { desenha(); const x = lim((P.x + e.x) / 2 - w / 2, 0, VW - w); q.drawImage(tela, x * k, 86 * k, w * k, h * k, casa % 6 * w, (casa / 6 | 0) * h, w, h); q.fillStyle = '#ff0'; q.font = '10px monospace'; q.fillText(n, casa % 6 * w + 4, (casa / 6 | 0) * h + 10); casa++; };
    let fez = 0; for (let t = 0; t < 900 && fez < 2; t++) { P.hp = 100; for (const a in Entrada.teclado) Entrada.teclado[a] = false; passo(); J.congela = 0; dano += 100 - P.hp; if (!fez && e.est === 'prepara' && e.t > e.f.prep * .6) { foto(tipo + ' prepara'); fez = 1; } if (fez === 1 && e.est === 'ataca' && e.t >= 5) { foto(tipo + ' ataca'); fez = 2; } }
    if (fez < 2) info[tipo] = 'so ' + fez;
  }
  c.id = 'folha'; document.getElementById('folha')?.remove(); c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;z-index:9;background:#000'; document.body.append(c); return info;
}
// Cada botao de cada heroi (no chao, correndo e pulando) contra um inimigo parado: tem de tirar vida. No console: testaGolpes('ph')
function testaGolpes(quem) {
  const jeitos = { soco: ['soco'], combo: ['soco', 'soco', 'soco', 'soco'], chute: ['chute'], chutes: ['chute', 'chute', 'chute'], arma: ['crocs'], laser: ['laser'], especial: ['especial'], 'correndo soco': ['*', 'soco'], 'correndo chute': ['*', 'chute'], 'pulo soco': ['pulo', 'soco'], 'pulo chute': ['pulo', 'chute'], 'agarra e joga': ['chute', 'chute'] }, r = {};
  for (const n in jeitos) {
    J.pers = quem; Menu.pilha = []; iniciaFase(0); J.onda = 0; J.luta = { g: 99, t: 0 }; J.quebra = []; const P = J.ph, e = novoInimigo('estivador', 0, 178), corre = jeitos[n][0] === '*'; P.y = 178; P.en = 100; P.pod.reator = true; P.x = corre ? 90 : quem === 'gabriel' && n === 'pulo chute' ? 96 : 150; e.x = corre ? 190 : 184; e.hp = e.hpMax = 5000; e.espera = 9999; e.vel = 0; J.inimigos = [e]; for (const a in Entrada.teclado) Entrada.teclado[a] = false;
    const l = jeitos[n].filter(b => b !== '*'); let i = 0, travou = 0;
    for (let t = 0; t < 700; t++) { e.espera = 9999; P.hp = 100; if (corre) { Entrada.teclado.dir = Entrada.teclado.corre = t < 22; } if (i < l.length && t >= (corre ? 20 : 2) + i * 14) { Entrada.aperta(l[i++]); } passo(); if (J.congela > 0) travou++; if (t % 9 === 0) desenha(); }
    r[n] = Math.round(5000 - e.hp) + (n === 'especial' ? ' escuro/trava ' + travou : '') + (P.est !== 'livre' ? ' FICOU ' + P.est : '');
  }
  return r;
}
// Cada golpe de cada chefe com a troca de etapa caindo em cada instante dele: nao pode dar erro nem ficar preso. No console: testaEtapas('samurai')
function testaEtapas(qual) {
  const ruins = [], f = Object.keys(CHEFES).indexOf(qual); let n = 0;
  for (const golpe of [...new Set([...CHEFES[qual].perto, ...CHEFES[qual].longe, CHEFES[qual].especial])]) for (let q = 1; q < 150; q += 7) for (const et of [1, 2]) {
    J.pers = 'ph'; Menu.pilha = []; iniciaFase(f); J.onda = 0; J.luta = { g: 99, t: 0 }; J.quebra = []; J.avisos = []; const P = J.ph, e = novoChefe(qual, 300); e.z = CHEFES[qual].voa || 0; P.x = J.cam + 160; P.y = 178; e.x = J.cam + 260; e.y = 178; e.est = 'anda'; e.intocavel = false; e.etapa = et; J.inimigos = [e]; n++;
    try { const F2 = { ...CHEFES[qual], perto: [golpe], longe: [golpe], especial: golpe }; escolhe_golpe(e, F2, P, 100); for (let t = 0; t < 700; t++) { P.hp = 100; if (t === q) e.etapa++; passo(); J.congela = 0; if (e.est !== golpe) break; } if (e.est === golpe) ruins.push(golpe + ' preso ' + q); } catch (x) { ruins.push(golpe + ' ' + q + ' ' + x.message); }
  }
  return { qual, n, ruins: ruins.slice(0, 6), total: ruins.length };
}
