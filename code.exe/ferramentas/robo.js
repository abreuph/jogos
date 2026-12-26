// Robo de teste: joga as fases sozinho. No console: await testaFase('ph', 0). Nao faz parte do jogo (nao e carregado pelo index.html).
function poeBotao(a) { Entrada.teclado[a] = true; Entrada.aperta(a); }
const jaulaLivre = () => jaulaFechada() && !guardada() ? J.jaula : null;
function testaFase(quem, fase, limite = 60000) {
  J.pers = quem; Menu.pilha = []; iniciaFase(fase); let t = 0, dano = 0, hp = J.ph.hp, parado = 0, ondaAnt = -1; const vistos = new Set(), golpes = new Set();
  while (t++ < limite && J.cena === 'jogo') {
    const P = J.ph, vivos = J.inimigos.filter(e => e.hp > 0); for (const a in Entrada.teclado) Entrada.teclado[a] = false;
    if (P.hp < hp) dano += hp - P.hp; hp = P.hp; for (const e of vivos) { vistos.add(e.qual || e.tipo); if (e.chefe) golpes.add(e.est); }
    if (J.onda !== ondaAnt) { ondaAnt = J.onda; parado = 0; } else parado++;
    const caixa = J.itens.filter(i => i.x > J.cam + 8 && i.x < J.cam + VW - 8).sort((x, y) => (y.poder ? 1 : 0) - (x.poder ? 1 : 0))[0], a = vivos.sort((x, y) => Math.abs(x.x - P.x) + Math.abs(x.y - P.y) * 2 - Math.abs(y.x - P.x) - Math.abs(y.y - P.y) * 2)[0];
    const alvo = a || caixa || jaulaLivre();
    if (!alvo) { Entrada.teclado.dir = true; if (t % 90 === 0) poeBotao('soco'); }
    else {
      const dx = alvo.x - P.x, dy = alvo.y - P.y, perto = a ? 24 + (a.larg || 8) : alvo === J.jaula ? 34 : 4;
      if (Math.abs(dy) > 5) Entrada.teclado[dy > 0 ? 'baixo' : 'cima'] = true;
      if (Math.abs(dx) > perto) Entrada.teclado[dx > 0 ? 'dir' : 'esq'] = true;
      else if ((a || alvo === J.jaula) && Math.abs(dy) < 10) { if ((dx > 0 ? 1 : -1) !== P.dir) Entrada.teclado[dx > 0 ? 'dir' : 'esq'] = true; if (t % 7 === 0) poeBotao(t % 63 < 42 ? 'soco' : 'chute'); }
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
    J.pers = 'ph'; Menu.pilha = []; iniciaFase(Object.keys(CHEFES).indexOf(qual)); J.onda = 0; J.luta = { g: 99, t: 0 }; J.avisos = []; J.part = []; const e = novoChefe(qual, 300), P = J.ph; e.z = f.voa || 0; e.x = 270; e.intocavel = false; P.x = f.perto.includes(n) ? 190 : 110; P.y = 182; J.inimigos = [e]; e.est = n; e.t = 0; e.forca = 2; let dano = 0; const A = ATAQUES[n], poses = new Set(), ts = [A.p * .7, A.p + 5, A.p + A.dur * .3, A.p + A.dur * .6].map(Math.round);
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
    if (P.est !== est) { est = P.est; desde = t; } else if (est !== 'livre' && est !== 'moto' && t - desde > (est === 'aura' ? 520 : 420)) ruim('heroi preso em ' + est, t - desde);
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
  const l = Object.keys(FICHA).slice(fase < 6 ? fase * 10 : 56, fase < 6 ? fase * 10 + 10 : 62), w = 240, h = 130, c = document.createElement('canvas'); c.width = w * 6; c.height = h * 4; const q = c.getContext('2d'), info = {}; q.imageSmoothingEnabled = false; const tela = document.querySelector('canvas'), k = tela.width / VW; let casa = 0;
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
// Regras que valem em qualquer instante da luta; devolve o nome da regra quebrada
function regraQuebrada() {
  const P = J.ph; if (!P || J.cena !== 'jogo') return '';
  const solto = [...J.inimigos, ...J.aliados].find(e => e.raio > 0 && e.est !== 'ataca'); if (solto) return 'raio aceso em ' + solto.est;
  if ((P.ags || []).some(a => a.est === 'funde') && P.est !== 'funde' && !J.proj.some(p => p.tipo === 'mega')) return 'agente preso na fusao';
  if (Som.tema === 'aura' && P.est !== 'aura') return 'musica da aura continuou';
  if (J.inimigos.some(e => e.foto > 0 && e.hp <= 0 && !e.chefe && e.foto > 200)) return 'robo morto preso na foto';
  if (P.crocs < 0 || P.crocs > P.arma) return 'arma a mais ou a menos: ' + P.crocs;
  return '';
}
// O que sobra quando algo e interrompido no meio: raio de robo agarrado ou hackeado, fusao dos agentes e contagem de chefes. No console: testaRestos()
function testaRestos() {
  const r = {}, monta = (quem, tipo) => { J.fin = null; J.pers = quem; Menu.pilha = []; iniciaFase(0); J.onda = 0; J.luta = { g: 99, t: 0 }; J.quebra = []; for (const a in Entrada.teclado) Entrada.teclado[a] = false; const P = J.ph, e = novoInimigo(tipo, 190, 178); Object.assign(P, { x: 150, y: 178, en: 100 }); P.pod.reator = true; J.inimigos = [e]; return [P, e]; };
  const anda = (n, cada = () => {}) => { for (let k = 0; k < n; k++) { passo(); J.congela = 0; cada(); } };
  for (const [quem, pega] of [['gabriel', P => tentaAgarrar(P)], ['ph', P => tentaEmbaixar(P)], ['cassio', (P, e) => hackeia(e, 1, P)]]) {
    const [P, e] = monta(quem, 'viuva'); muda(e, 'ataca'); anda(3, () => { P.inv = 9; }); P.x = e.x - 30; P.y = e.y; P.dir = 1; pega(P, e); let quebrou = ''; anda(30, () => { P.inv = 9; quebrou = quebrou || regraQuebrada(); }); r['raio ' + quem] = quebrou || 'ok';
  }
  { const [P, e] = monta('breno', 'estivador'); e.hp = e.hpMax = 5000; e.espera = 9999; anda(5); furia(); anda(30); P.vidas = 1; P.hp = 0; muda(P, 'caido'); anda(80); continuaDaqui(); anda(60, () => { P.hp = 100; }); r['fusao interrompida'] = regraQuebrada() || 'ok'; }
  { monta('ph', 'auxiliar'); J.abatidos = 10; const c = novoChefe('gigas', 300); c.intocavel = false; J.inimigos = [c]; fere(c, { dano: 9999, dir: 1 }, 300, 40); proximaFase(); r['chefe contado'] = J.abatidos === 11 ? 'ok' : 'fase 2 comeca com ' + J.abatidos; }
  Menu.pilha = []; vaiTitulo(); return r;
}
// Passeia ao acaso por tudo: menus, selecao, luta, pausa, fim de jogo e troca de fase. No console: testaPasseio(6000, 1)
function testaPasseio(passos = 6000, semente = 1) {
  let s = semente * 7919 + 13; const sorte = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, B = ['soco', 'chute', 'crocs', 'laser', 'especial', 'pulo', 'start', 'pausa'], D = ['esq', 'dir', 'cima', 'baixo'], falhas = {}, cenas = {}, seguidas = {}, opcoes = JSON.stringify(OPC);
  J.fin = null; vaiTitulo();
  for (let t = 0; t < passos; t++) {
    const menu = J.cena !== 'jogo', b = B[Math.floor(sorte() * (menu ? 8 : sorte() < .02 ? 8 : 6))]; if (t % 5 === 0) Entrada.aperta(b); if (menu && t % 7 === 0) Entrada.aperta(D[Math.floor(sorte() * 4)]); if (t % 13 === 0) for (const d of D) Entrada.teclado[d] = sorte() < .3;
    if (J.cena === 'jogo' && t % 1500 === 1499) J.ph.vidas = 1; if (J.cena === 'jogo' && t % 1500 > 1400) J.ph.hp = Math.min(J.ph.hp, 4);
    if (J.cena === 'jogo' && t % 700 === 699) for (const e of J.inimigos) if (e.chefe || sorte() < .6) fere(e, { dano: 999, dir: 1, cai: true, sobe: 2, forte: true }, e.x, 20);
    try { passo(); if (t % 6 === 0) desenha(); } catch (e) { falhas['erro em ' + J.cena + ': ' + e.stack.split('\n').slice(0, 3).join(' | ')] = t; break; }
    const q = regraQuebrada(); if (!q) for (const n in seguidas) delete seguidas[n]; else if ((seguidas[q] = (seguidas[q] || 0) + 1) > 2 && !(q in falhas)) falhas[q] = t;      // um ou dois quadros o jogo tem para se arrumar
    const id = Menu.topo() ? J.cena + '/' + Menu.topo().id : J.cena; cenas[id] = (cenas[id] || 0) + 1;
    if (!['jogo', 'final', 'intro', 'comandos', 'selecao', 'sala', 'abre'].includes(J.cena) && !Menu.topo() && J.t > 200) { falhas['tela sem saida: ' + J.cena] = t; break; }
  }
  Object.assign(OPC, JSON.parse(opcoes)); guardaOpcoes(); J.fin = null; if (J.intro) vaiMenu(); vaiTitulo(); return { semente, falhas, cenas };
}
// Abre o jogo com opcoes salvas estragadas: tem de passar da primeira tela. Os passos sao dados aqui porque o navegador quase para a animacao de um iframe escondido. No console: await testaOpcoes()
async function testaOpcoes() {
  const chave = 'code-exe-opcoes', antes = localStorage.getItem(chave), r = {}, espera = ms => new Promise(ok => setTimeout(ok, ms));
  for (const v of ['lixo', 'null', '{"musica":"abc"}', '{"musica":null,"efeitos":-3}', '{"efeitos":99}']) {
    localStorage.setItem(chave, v); const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-2000px;width:800px;height:500px'; f.src = location.pathname; document.body.append(f); await new Promise(ok => { f.onload = ok; });
    const w = f.contentWindow; for (let k = 0; k < 80 && w.eval('J.cena') !== 'abre'; k++) await espera(100); await espera(300); w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'Enter', key: 'Enter' })); for (let k = 0; k < 4 && w.eval('J.cena') === 'abre'; k++) w.eval('passo()'); r[v] = w.eval('J.cena') === 'intro' ? 'ok' : 'parou em ' + w.eval('J.cena'); f.remove();
  }
  if (antes === null) localStorage.removeItem(chave); else localStorage.setItem(chave, antes); return r;
}
// Uma imagem falha nas primeiras vezes (servidor ocupado): o jogo tem de tentar de novo; se ela nao existe, tem de avisar. No console: await testaCarga()
async function testaCarga() {
  const Real = window.Image, r = {};
  for (const [nome, falhas] of [['falha uma vez', 1], ['falha duas vezes', 2], ['nunca abre', 99]]) {
    let n = 0; window.Image = function () { const im = new Real(), src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(im, 'src', { set(v) { src.set.call(im, v.includes('assets/ph.png') && n++ < falhas ? 'data:image/png;base64,AAAA' : v); }, get() { return src.get.call(im); } }); return im; };
    r[nome] = await carregar().then(() => 'abriu', e => e.message); window.Image = Real;
  }
  return r;
}
// Jogo em grupo: um robo para cada jogador, com os controles separados. jeito 'joga' luta de verdade; 'caos' aperta tudo ao acaso. No console: testaGrupo(4, 0)
function testaGrupo(n, fase, jeito = 'joga', limite = 40000, semente = 1, soChefe = false, time0 = HEROIS) {
  let s = semente * 7919 + 13; const sorte = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, B = ['soco', 'chute', 'crocs', 'laser', 'especial', 'pulo', 'soco', 'chute'], falhas = {}, ruim = (k, d) => { falhas[k] = falhas[k] || { n: 0, t: J.tempo, d }; falhas[k].n++; }, est = new Map();
  Menu.pilha = []; J.mesa = time0.slice(0, n).map((pers, i) => ({ d: ['t1', 't2', 'p0', 'p1'][i], pers })); iniciaFase(fase); if (soChefe) { J.onda = ONDAS.length - 1; J.cam = CAM_MAX; J.grupo.forEach((P, i) => { P.x = CAM_MAX + 60 + i * 40; }); J.quebra = []; }
  let t = 0, quedas = 0, conts = 0; for (; t < limite; t++) {
    if (J.cena === 'fim') { conts++; continuaDaqui(); } if (J.cena !== 'jogo') break;
    J.grupo.forEach((P, i) => {
      const c = P.ctl, poe = a => { c.teclado[a] = true; c.aperta(a); };
      if (jeito === 'caos') { if ((t + i * 3) % 11 === 0) for (const d of ['esq', 'dir', 'cima', 'baixo', 'corre']) c.teclado[d] = sorte() < (d === 'dir' ? .5 : .28); if ((t + i) % 4 === 0) poe(B[Math.floor(sorte() * B.length)]); if ((t + i) % 8 === 3) for (const k of B) c.teclado[k] = false; return; }
      for (const a in c.teclado) c.teclado[a] = false; const a = J.inimigos.filter(e => e.hp > 0).sort((x, y) => Math.abs(x.x - P.x) + Math.abs(x.y - P.y) * 2 - Math.abs(y.x - P.x) - Math.abs(y.y - P.y) * 2)[0], alvo = a || J.itens.find(i => i.x > J.cam + 16 && i.x < J.cam + VW - 16) || jaulaLivre();
      if (!alvo) { c.teclado.dir = true; return; } const dx = alvo.x - P.x, dy = alvo.y - P.y; if (Math.abs(dy) > 5) c.teclado[dy > 0 ? 'baixo' : 'cima'] = true; if (Math.abs(dx) > (a ? 24 + (a.larg || 8) : alvo === J.jaula ? 34 : 4)) c.teclado[dx > 0 ? 'dir' : 'esq'] = true;
      else if ((a || alvo === J.jaula) && Math.abs(dy) < 10) { if ((dx > 0 ? 1 : -1) !== P.dir) c.teclado[dx > 0 ? 'dir' : 'esq'] = true; if ((t + i * 2) % 7 === 0) poe(t % 63 < 42 ? 'soco' : 'chute'); } if (a && (t + i * 90) % 400 === 0) poe('laser'); if (a && (t + i * 50) % 310 === 0) poe('especial'); if (a && (t + i * 30) % 230 === 0) poe('crocs');
    });
    if (jeito === 'caos' && t % 700 === 699) for (const e of J.inimigos) if (!e.chefe || soChefe && t % 1400 === 1399) fere(e, { dano: e.chefe ? e.hpMax * .3 : 999, dir: 1, cai: true, sobe: 2, forte: true }, e.x, 20);
    const antes = J.grupo.map(P => P.est); try { passo(); if (t % 9 === 0) desenha(); } catch (e) { ruim('erro', e.stack.split('\n').slice(0, 4).join(' | ')); break; }
    if (!J.grupo) break; J.grupo.forEach((P, i) => {
      if (P.est === 'fora' && antes[i] !== 'fora') quedas++; if (![P.x, P.y, P.z, P.hp, P.en].every(Number.isFinite)) ruim('heroi NaN', [P.pers, P.est]); if (P.est !== 'fora' && J.cena === 'jogo' && (P.x < J.cam - 6 || P.x > J.cam + VW + 6)) ruim('fora da tela', [P.pers, P.est, P.x - J.cam | 0]);
      const m = est.get(P) || { e: '', t: 0 }; if (m.e !== P.est || travado()) est.set(P, { e: P.est, t }); else if (!['livre', 'moto', 'fora'].includes(P.est) && t - m.t > 420 && J.cena === 'jogo') ruim('preso em ' + P.est, [P.pers, t - m.t]);
    });
    for (const e of J.inimigos) { e.solto = e.est === 'preso' && !travado() && !J.grupo.some(P => P.preso === e) ? (e.solto || 0) + 1 : 0; if (e.solto > 200) ruim('robo preso sem dono', [e.tipo]); if (![e.x, e.y, e.z, e.hp].every(Number.isFinite)) ruim('robo NaN', [e.tipo, e.est]); }
    if (J.grupo.some((P, i) => P.preso && J.grupo.some((Q, k) => k > i && Q.preso === P.preso))) ruim('dois seguram o mesmo robo', J.grupo.map(P => P.est)); if (J.cena === 'jogo' && J.ph !== lider()) ruim('heroi da vez trocado', J.ph.pers);
    if (Entrada.buf === (J.grupo[0].ctl || {}).buf) ruim('botoes misturados', t); if (J.proj.length > 260 || J.part.length > 2600) ruim('objetos demais', [J.proj.length, J.part.length]);
  }
  const r = { n, fase: fase + 1, jeito, cena: J.cena, seg: Math.round(t / 60), onda: J.onda, quedas, conts, vidas: time().map(P => P.vidas).join(','), falhas }; J.mesa = null; for (const d in DISP) { DISP[d].teclado = {}; DISP[d].limpa(); } return r;
}
// Jogo em grupo com controles de mentira: entrar na sala, pausar, voltar, trocar de heroi e perder a janela. No console: testaControles()
function testaControles() {
  const real = Object.getOwnPropertyDescriptor(navigator, 'getGamepads'), pads = [0, 1].map(index => ({ index, mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }));
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => pads }); const o = {}, B = Object.fromEntries(Object.entries(PAD).map(([k, v]) => [v, +k])), b = (i, a, v) => { pads[i].buttons[B[a]].pressed = v; }, anda = n => { for (let i = 0; i < n; i++) passo(); }, toque = (i, a) => { b(i, a, true); anda(3); b(i, a, false); anda(3); }, ok = (k, v, d) => { o[k] = v ? 'ok' : ['FALHA', d]; };
  const tecla = (code, tipo = 'keydown') => dispatchEvent(new KeyboardEvent(tipo, { code, key: code, bubbles: true }));
  try {
    J.mesa = null; vaiTitulo(); vaiSala(); anda(20); toque(0, 'pulo'); toque(1, 'pulo'); ok('dois entram', J.sala.vagas.length === 2, J.sala.vagas.length); ok('herois diferentes', new Set(J.sala.vagas.map(v => v.i)).size === 2);
    b(0, 'dir', true); anda(40); b(0, 'dir', false); anda(3); ok('nunca repete heroi', new Set(J.sala.vagas.map(v => v.i)).size === 2); toque(0, 'pulo'); ok('espera o outro', J.cena === 'sala'); toque(1, 'pulo'); toque(1, 'start'); ok('comeca', J.cena === 'jogo' && J.grupo.length === 2, J.cena); if (J.cena !== 'jogo') return o;
    anda(90); const G = J.grupo, x = G.map(P => P.x); pads[1].axes[0] = 1; anda(30); pads[1].axes[0] = 0; anda(2); ok('cada um anda sozinho', G[1].x > x[1] + 10 && Math.abs(G[0].x - x[0]) < 1, [G[0].x - x[0], G[1].x - x[1]]);
    toque(0, 'start'); ok('start pausa', J.cena === 'pausa', J.cena); toque(0, 'start'); anda(5); ok('start volta e nao pausa de novo', J.cena === 'jogo', J.cena); if (J.cena !== 'jogo') { Menu.pilha = []; J.cena = 'jogo'; }
    anda(20); toque(1, 'start'); anda(20); b(1, 'pulo', true); anda(4); b(1, 'pulo', false); anda(4); ok('confirmar no menu nao vira pulo', J.cena === 'jogo' && G[1].est === 'livre', [J.cena, G[1].est]); if (J.cena !== 'jogo') { Menu.pilha = []; J.cena = 'jogo'; }
    anda(40); b(0, 'dir', true); pads[0].axes[0] = 1; anda(5); dispatchEvent(new Event('blur')); pads[0].axes[0] = 0; b(0, 'dir', false); if (J.cena === 'pausa') { Menu.pilha = []; J.cena = 'jogo'; } anda(5); const x0 = G[0].x; anda(30); ok('janela perdida solta os botoes', Math.abs(G[0].x - x0) < 2, G[0].x - x0);
    Entrada.aperta('pausa'); anda(2); Menu.topo().itens; vaiSelecao(); ok('trocar heroi volta a sala com todos', J.cena === 'sala' && J.sala.vagas.length === 2, J.cena); Entrada.aperta('pausa'); anda(2); ok('esc sai da sala', J.cena === 'titulo' && !J.mesa, J.cena); J.pers = 'ph'; iniciaFase(0); anda(30); ok('depois o jogo de um so funciona', !J.grupo && J.cena === 'jogo' && J.ph.pers === 'ph');
    vaiTitulo(); vaiSala(); anda(20); for (const c of ['KeyJ', 'Numpad1']) { tecla(c); passo(); tecla(c, 'keyup'); passo(); } const a = J.sala.vagas.map(v => v.i); tecla('ArrowRight'); passo(); tecla('ArrowRight', 'keyup'); passo(); ok('dois no teclado, sem misturar', J.sala.vagas.length === 2 && J.sala.vagas[0].i === a[0] && J.sala.vagas[1].i !== a[1], J.sala.vagas);
  } catch (e) { o.erro = e.stack.slice(0, 400); } finally { if (real) Object.defineProperty(navigator, 'getGamepads', real); else delete navigator.getGamepads; J.mesa = null; for (const d in DISP) { DISP[d].teclado = {}; DISP[d].pad = {}; DISP[d].limpa(); } vaiTitulo(); } return o;
}
// Entrar no meio da partida, por teclado e por controles de mentira. No console: testaEntradas()
function testaEntradas() {
  const real = Object.getOwnPropertyDescriptor(navigator, 'getGamepads'), pads = [0, 1, 2].map(index => ({ index, mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }));
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => pads }); const o = {}, B = Object.fromEntries(Object.entries(PAD).map(([k, v]) => [v, +k])), anda = n => { for (let i = 0; i < n; i++) { for (const P of time()) P.hp = P.hpMax; passo(); if (i % 4 === 0) desenha(); } }, b = (i, a, v) => { pads[i].buttons[B[a]].pressed = v; }, toque = (i, a) => { b(i, a, true); anda(2); b(i, a, false); anda(2); }, ok = (k, v, d) => { o[k] = v ? 'ok' : ['FALHA', d]; };
  const tecla = (code, tipo = 'keydown') => dispatchEvent(new KeyboardEvent(tipo, { code, key: code, bubbles: true })), bate = c => { tecla(c); anda(2); tecla(c, 'keyup'); anda(2); };
  const zera = (quem = 'ph', fase = 0) => { J.mesa = null; vaiTitulo(); VISTO.uso = {}; Menu.pilha = []; J.pers = quem; iniciaFase(fase); anda(30); }, est = () => [J.cena, (J.mesa || []).map(m => m.d + ':' + m.pers).join(), J.entrando.map(v => v.d).join()];
  try {
    zera(); bate('KeyD'); bate('Digit2'); ok('2 abre a escolha sem parar o jogo', J.cena === 'jogo' && J.entrando.length === 1, est()); let P1 = J.ph, x = P1.x; const h = J.entrando[0].i; tecla('ArrowRight'); anda(20); tecla('ArrowRight', 'keyup'); anda(2); ok('setas so escolhem', J.entrando[0].i !== h && Math.abs(P1.x - x) < 1, [P1.x - x]); x = P1.x; tecla('KeyD'); anda(20); tecla('KeyD', 'keyup'); ok('o primeiro continua andando', P1.x > x + 10, P1.x - x);
    ok('nao oferece heroi repetido', HEROIS[J.entrando[0].i] !== 'ph'); bate('Digit1'); ok('entra na luta', emGrupo() && J.grupo.length === 2 && !J.entrando.length, est()); anda(30); const P2 = J.grupo[1]; x = P2.x; tecla('ArrowRight'); anda(20); tecla('ArrowRight', 'keyup'); ok('o segundo anda com as setas', P2.x > x + 10, P2.x - x); ok('especial cheio e tres vidas', P2.vidas === 3 && P2.en === 100, [P2.vidas, P2.en]);
    toque(0, 'start'); ok('controle entra com start, sem pausar', J.cena === 'jogo' && J.entrando.length === 1, est()); toque(0, 'pulo'); toque(1, 'start'); toque(1, 'start'); anda(5); ok('quatro jogadores', J.grupo.length === 4 && new Set(J.grupo.map(P => P.pers)).size === 4, est()); toque(2, 'start'); ok('o quinto nao entra', J.cena === 'jogo' && J.grupo.length === 4, est());
    anda(20); toque(0, 'start'); ok('start de quem joga pausa', J.cena === 'pausa', est()); toque(0, 'start'); anda(3); ok('e volta', J.cena === 'jogo', est()); J.inimigos = []; J.fase = 0; proximaFase(); anda(20); ok('os quatro passam de fase', J.grupo.length === 4 && J.fase === 1, est());
    zera(); bate('KeyD'); bate('Digit2'); bate('Numpad2'); ok('desistir volta ao jogo de um', !J.mesa && !J.grupo && !J.ph.ctl, est()); x = J.ph.x; tecla('ArrowRight'); anda(20); tecla('ArrowRight', 'keyup'); ok('as setas voltam para o primeiro', J.ph.x > x + 10, J.ph.x - x); bate('Digit2'); anda(920); ok('sem escolher, a vaga fecha sozinha', !J.mesa && !J.entrando.length, est());
    bate('KeyD'); bate('Digit2'); pausa(); anda(2); vaiSelecao(); ok('trocar de heroi com a escolha aberta', J.cena === 'selecao' && !J.mesa, est()); 
    zera(); anda(700); toque(0, 'dir'); toque(0, 'start'); ok('sozinho no controle, start pausa', J.cena === 'pausa' && !J.mesa, est()); toque(0, 'start'); anda(3); toque(0, 'soco'); b(0, 'start', true); b(1, 'start', true); anda(2); b(0, 'start', false); b(1, 'start', false); anda(2); ok('controle duplicado pausa', J.cena === 'pausa' && !J.mesa, est()); toque(0, 'start'); anda(3); toque(0, 'dir'); bate('Digit2'); ok('dono no controle, amigo no teclado inteiro', J.mesa && J.mesa[0].d === 'p0' && J.entrando[0].d === 't0', est()); bate('KeyJ'); ok('entra pelo teclado', emGrupo(), est()); bate('Digit2'); bate('Digit1'); ok('e o teclado se divide', J.grupo.length === 3 && J.mesa.map(m => m.d).join() === 'p0,t1,t2', est());
    zera(); bate('KeyD'); J.ph.en = 100; J.ph.pod = { soco: true }; Entrada.aperta('laser'); anda(4); const trava = travado(); bate('Digit2'); bate('Digit1'); ok('espera o especial acabar', trava && J.entrando.length === 1 && J.entrando[0].ok, est()); for (let k = 0; k < 900 && J.entrando.length; k++) anda(1); ok('e entra depois, com as melhorias', J.grupo && J.grupo.length === 2 && J.grupo[1].pod.soco, est());
    zera(); bate('KeyD'); J.onda = ONDAS.length - 1; J.cam = CAM_MAX; J.ph.x = CAM_MAX + 80; anda(300); const c = J.inimigos.find(e => e.chefe), v0 = c && c.hpMax; bate('Digit2'); bate('Digit1'); ok('chefao ganha vida quando alguem entra', c && c.hpMax > v0 * 1.5, [v0, c && c.hpMax]); bate('KeyD'); vaiSelecao(); ok('trocar de heroi leva os dois para a sala', J.cena === 'sala' && J.sala.vagas.length === 2, J.cena);
  } catch (e) { o.erro = e.stack.slice(0, 500); } finally { if (real) Object.defineProperty(navigator, 'getGamepads', real); else delete navigator.getGamepads; J.mesa = null; for (const d in DISP) { DISP[d].teclado = {}; DISP[d].pad = {}; DISP[d].limpa(); } VISTO.uso = {}; vaiTitulo(); } return o;
}
// Configurar os controles: trocar tecla e botao, repetir tecla, cancelar, voltar ao de fabrica, e jogar com o que foi escolhido. No console: testaConfig()
function testaConfig() {
  const chave = 'code-exe-controles', salvo = localStorage.getItem(chave), copia = JSON.stringify(CTRL), real = Object.getOwnPropertyDescriptor(navigator, 'getGamepads'), pads = [0, 1].map(index => ({ index, mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }));
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => pads }); const o = {}, ok = (k, v, d) => { o[k] = v ? 'ok' : ['FALHA', d]; }, anda = n => { for (let i = 0; i < n; i++) { for (const P of time()) { P.hp = P.hpMax; } passo(); desenha(); } }, tecla = (code, tipo = 'keydown', key = code) => dispatchEvent(new KeyboardEvent(tipo, { code, key, bubbles: true, cancelable: true })), bate = (c, k) => { tecla(c, 'keydown', k); anda(1); tecla(c, 'keyup', k); anda(1); }, bota = (i, n) => { pads[i].buttons[n].pressed = true; anda(2); pads[i].buttons[n].pressed = false; anda(2); };
  const zera = () => { J.mesa = null; vaiTitulo(); VISTO.uso = {}; Menu.pilha = []; J.pers = 'ph'; iniciaFase(0); anda(40); J.ph.inv = 9999; }, tela0 = (j, i, c = 0) => { J.mesa = null; vaiTitulo(); Menu.abre('opcoes'); abreControles(); Object.assign(Menu.topo(), { j, i, c }); anda(1); }, golpeou = c => { muda(J.ph, 'livre'); Entrada.limpa(); tecla(c); anda(2); tecla(c, 'keyup'); const r = J.ph.est === 'golpe'; anda(60); return r; };
  try {
    CTRL.t = TECLA_FABRICA.map(x => ({ ...x })); CTRL.p = [0, 1, 2, 3].map(() => ({ ...BOTAO_FABRICA })); montaMapas();
    ok('de fabrica, igual a antes', Object.entries(TECLAS).every(([c, a]) => MAPAS.t0[c] === a) && Object.entries(PAD).every(([b, a]) => MAPAS_PAD.every(m => m[b] === a)) && ['t1', 't2'].every(d => Object.entries(TECLAS_GRUPO[d]).every(([c, a]) => MAPAS[d][c] === a)), MAPAS);
    vaiTitulo(); Menu.abre('opcoes'); Menu.topo().i = MENUS.opcoes.itens.findIndex(l => l[0] === 'CONTROLES'); bate('Enter'); ok('abre pelas opcoes', Menu.topo().id === 'controles', Menu.topo().id); bate('ArrowRight'); ok('muda de jogador', Menu.topo().j === 1); bate('ArrowLeft'); for (let k = 0; k < 5; k++) bate('ArrowDown'); bate('Enter'); ok('espera a tecla', Menu.topo().espera > 0 && Menu.topo().i === 5, Menu.topo()); bate('KeyF'); ok('troca a tecla e continua na tela', CTRL.t[0].soco === 'KeyF' && Menu.topo().id === 'controles' && !Menu.topo().espera, CTRL.t[0]);
    ok('fica salvo', JSON.parse(localStorage.getItem(chave)).t[0].soco === 'KeyF'); bate('Enter'); bate('Escape'); ok('esc cancela sem sair', CTRL.t[0].soco === 'KeyF' && Menu.topo().id === 'controles' && !Menu.topo().espera); bate('Enter'); bate('Enter'); bate('ControlLeft'); ok('tecla proibida nao entra', CTRL.t[0].soco === 'KeyF' && Menu.topo().espera > 0); bate('KeyK'); ok('tecla repetida troca de lugar', CTRL.t[0].soco === 'KeyK' && CTRL.t[0].chute === 'KeyF', CTRL.t[0]); bate('Enter'); bate('Digit1'); ok('troca com o outro jogador', CTRL.t[0].soco === 'Digit1' && CTRL.t[1].soco === 'KeyK', CTRL.t); bate('Enter'); bate('KeyG');
    zera(); ok('tecla nova bate', golpeou('KeyG')); ok('tecla antiga nao bate mais', !golpeou('KeyJ') && !golpeou('KeyZ')); bate('Escape'); ok('esc ainda pausa', J.cena === 'pausa', J.cena); bate('KeyJ'); anda(2); ok('no menu, as teclas de fabrica valem', J.cena === 'jogo', J.cena);
    tela0(0, 1); bate('Enter'); bate('KeyQ'); zera(); let x = J.ph.x; J.ph.x = x = J.cam + 200; tecla('KeyQ'); anda(20); tecla('KeyQ', 'keyup'); ok('anda com a tecla nova', J.ph.x < x - 10, J.ph.x - x); x = J.ph.x; tecla('KeyA'); anda(20); tecla('KeyA', 'keyup'); ok('e nao com a antiga', Math.abs(J.ph.x - x) < 1, J.ph.x - x); tecla('ArrowLeft'); anda(20); tecla('ArrowLeft', 'keyup'); ok('sozinho, as setas sempre andam', J.ph.x < x - 10);
    tecla('KeyQ'); anda(2); pausa(); anda(2); tecla('KeyQ', 'keyup'); continua(); x = J.ph.x; anda(20); ok('soltar durante a pausa solta mesmo', Math.abs(J.ph.x - x) < 3, J.ph.x - x);
    bate('Digit2'); ok('2 chama o segundo', J.entrando.length === 1); bate('KeyK'); anda(40); ok('o segundo confirma com a tecla dele', emGrupo(), J.entrando); if (emGrupo()) { const G = J.grupo; anda(40); for (const P of G) muda(P, 'livre'); tecla('KeyG'); anda(2); tecla('KeyG', 'keyup'); ok('cada um com a sua tecla', G[0].est === 'golpe' && G[1].est !== 'golpe', G.map(P => P.est)); }
    tela0(0, 5); bate('Enter'); bate('Digit2'); ok('se o 2 virou golpe, outra tecla chama', codigoEntrar() !== 'Digit2' && MAPAS.t0.Digit2 === 'soco' && !MAPAS.t0[codigoEntrar()], codigoEntrar()); zera(); bate('Digit2'); ok('e o 2 bate, sem chamar', !J.entrando.length); bate(codigoEntrar()); ok('a outra chama', J.entrando.length === 1);
    tela0(0, 12); bate('Enter'); tela0(1, 12); bate('Enter'); ok('volta ao de fabrica', JSON.stringify(CTRL.t) === JSON.stringify(TECLA_FABRICA), CTRL.t);
    tela0(2, 5, 1); bota(0, 0); ok('A abre a troca do controle', Menu.topo().espera > 0); bota(0, 6); ok('botao novo do jogador 3', CTRL.p[2].soco === 6 && CTRL.p[0].soco === 2 && Menu.topo().id === 'controles', CTRL.p); bota(0, 0); bota(0, 1); ok('botao repetido troca de lugar', CTRL.p[2].soco === 1 && CTRL.p[2].chute === 6, CTRL.p[2]); bota(0, 0); bota(0, 9); ok('start cancela', CTRL.p[2].soco === 1 && !Menu.topo().espera); Object.assign(Menu.topo(), { i: 2 }); bota(0, 0); ok('direcional e fixo', !Menu.topo().espera);
    CTRL.p = [0, 1, 2, 3].map(() => ({ ...BOTAO_FABRICA })); trocaBotao(1, 'soco', 3); trocaBotao(0, 'soco', 0); zera(); bota(0, 14); muda(J.ph, 'livre'); pads[0].buttons[0].pressed = true; anda(2); pads[0].buttons[0].pressed = false; ok('sozinho, o controle usa o do jogador 1', J.ph.est === 'golpe', J.ph.est); anda(60);
    bota(0, 9); ok('start pausa', J.cena === 'pausa'); pads[0].buttons[0].pressed = true; anda(6); const e1 = J.ph.est; pads[0].buttons[0].pressed = false; anda(2); ok('confirmar na pausa nao vira soco', J.cena === 'jogo' && e1 !== 'golpe', [J.cena, e1]);
    zera(); bate('KeyD'); bota(0, 9); ok('controle 1 entra como jogador 2', J.entrando.length === 1); bota(0, 3); anda(40); ok('e usa os botoes do jogador 2', emGrupo() && mapaPad(0)[3] === 'soco', J.entrando);
    ok('nomes na tela', comTeclas([['J J K', 'JÁ']])[0].join() === 'J J K,JÁ' && ajudaDe('p0', 1)[0] === 'Y B: GOLPES' && ajudaDe('t2', 1)[0] === 'SETAS: ANDAR', [ajudaDe('p0', 1), ajudaDe('t2', 1)]);
  } catch (e) { o.erro = e.stack.slice(0, 500); } finally { if (real) Object.defineProperty(navigator, 'getGamepads', real); else delete navigator.getGamepads; Object.assign(CTRL, JSON.parse(copia)); montaMapas(); if (salvo === null) localStorage.removeItem(chave); else localStorage.setItem(chave, salvo); J.mesa = null; for (const d in DISP) { DISP[d].pad = {}; DISP[d].limpa(); } VISTO.uso = {}; vaiTitulo(); } return o;
}

// O resgate: a jaula aguenta enquanto ha guarda, abre depois, solta o amigo, da o premio e libera a escolha. Guarda e devolve o que ja estava salvo. No console: testaResgate()
function testaResgate() {
  const antes = [...SALVOS], livres = OPC.livres, disco = localStorage.getItem(CHAVE_SALVOS), r = []; OPC.livres = false; let n = 0; const ok = (k, v) => { n++; if (!v) r.push(k); };
  try {
    for (const h of CATIVOS) {
      SALVOS = SALVOS.filter(o => o !== h); const f = FASE_DO(h); J.mesa = null; J.pers = 'ph'; Menu.pilha = []; iniciaFase(f); ok(h + ': jaula na fase ' + (f + 1), jaulaFechada() && J.jaula.quem === h); ok(h + ': comeca preso', !liberado(h));
      const o = ONDAS[ONDA_PRESO]; J.onda = ONDA_PRESO; J.cam = o.cam; J.quebra = []; J.ph.x = J.jaula.x - 30; J.ph.y = J.jaula.y + 4; for (let i = 0; i < 60; i++) { J.ph.inv = 99; passo(); } J.jaula.espera = 0; quebraEm(J.jaula.x, J.jaula.y, 10, 10); ok(h + ': com guarda nao quebra', J.jaula.hp === 4);
      let t = 0; while (t++ < 4000 && guardada()) { J.ph.inv = 99; for (const e of J.inimigos) e.hp > 0 && fere(e, { dano: 999, dir: 1, cai: true, sobe: 2, forte: true }, e.x, 20); passo(); } ok(h + ': guardas caem', !guardada()); for (let i = 0; i < 200; i++) passo(); ok(h + ': a onda espera o resgate', J.onda === ONDA_PRESO && J.luta);
      J.ph.hp = 10; J.ph.en = 5; J.ph.x = J.jaula.x - 34; J.ph.y = J.jaula.y + 4; J.ph.dir = 1; muda(J.ph, 'livre'); for (t = 0; t < 1200 && !J.resgate; t++) { if (t % 20 === 0) Entrada.aperta('soco'); passo(); if (t % 7 === 0) desenha(); } ok(h + ': o soco abre a jaula', !!J.resgate); const falou = new Set();
      for (t = 0; t < 3000 && J.resgate; t++) { if (J.resgate.fala) falou.add(J.resgate.fala.quem[J.resgate.fala.i]); passo(); if (t % 3 === 0) desenha(); } ok(h + ': os dois falam', falou.has(h) && falou.has('ph')); ok(h + ': liberado e salvo', liberado(h) && localStorage.getItem(CHAVE_SALVOS).includes(h)); ok(h + ': premio', J.ph.hp >= 55 && J.ph.en === 100);
      for (let i = 0; i < 90; i++) passo(); ok(h + ': a fase segue', J.onda === ONDA_PRESO + 1 && J.ph.est === 'livre'); iniciaFase(f); ok(h + ': jaula nao volta', !J.jaula);
    }
    // liberar os capturados: quem joga esta solto, os outros continuam presos, sozinho e em grupo
    SALVOS = []; OPC.livres = true; for (const h of HEROIS) { J.mesa = null; J.pers = h; ok(h + ': pode escolher', liberado(h)); for (const c of CATIVOS) { iniciaFase(FASE_DO(c)); ok(h + ' na fase de ' + c, c === h ? !J.jaula : jaulaFechada() && J.jaula.quem === c); } }
    J.pers = 'marcelo'; J.mesa = [{ d: 't1', pers: 'marcelo' }, { d: 't2', pers: 'carlao' }]; for (const c of CATIVOS) { iniciaFase(FASE_DO(c)); ok('grupo na fase de ' + c, ['marcelo', 'carlao'].includes(c) ? !J.jaula : J.jaula.quem === c); if (J.jaula) ok(c + ' na jaula nao entra no meio', !heroiLivre({ i: HEROIS.indexOf(c) })); }
    J.mesa = null; J.pers = 'matheus'; ok('final com quem jogou', turmaAgora().join() === [...TURMA, 'matheus'].join()); SALVOS = [...CATIVOS]; J.pers = 'ph'; iniciaFase(1); ok('ligado, prende de novo quem ja foi salvo', jaulaFechada()); OPC.livres = false; iniciaFase(1); ok('desligado, quem foi salvo fica solto', !J.jaula);
  } finally { OPC.livres = livres; J.mesa = null; SALVOS = antes; disco === null ? localStorage.removeItem(CHAVE_SALVOS) : localStorage.setItem(CHAVE_SALVOS, disco); }
  return { ok: n - r.length, falhas: r };
}
// O golpe com a arma (L) tem de acertar um robo parado na frente, perto ou longe. Devolve onde passou direto. No console: testaArma()
function testaArma(quais = HEROIS) {
  const errou = []; for (const h of quais) for (const d of [24, 34, 44, 60, 80, 100]) {
    J.mesa = null; J.pers = h; Menu.pilha = []; iniciaFase(0); J.luta = { g: 99, t: 0 }; J.quebra = []; const P = J.ph, e = novoInimigo('estivador', P.x + d, 178); P.y = 178; P.dir = 1; e.hp = e.hpMax = 5000; J.inimigos = [e]; Entrada.limpa();
    for (let t = 0; t < 170; t++) { e.espera = 9999; e.vel = 0; if (e.hp === 5000) { e.x = 60 + d; e.y = 178; } P.hp = 100; if (t === 3) Entrada.aperta('crocs'); passo(); } if (e.hp === 5000) errou.push(h + ' a ' + d);
  }
  return errou;
}
// A capa tem de mostrar os seis da turma (o Gabriel vai na moto). Devolve quem falta. No console: testaCapa()
function testaCapa() { const vistos = new Set(), real = sprite; vaiTitulo(); try { sprite = (h, ...a) => { vistos.add(h); real(h, ...a); }; for (let f = 0; f < 6; f++) { J.t = f * CAPA.dura + 60; titulo(); } } finally { sprite = real; vaiTitulo(); } return [...TURMA.filter(h => !vistos.has(h === 'gabriel' ? 'moto' : h)), ...Object.keys(CHEFES).filter(c => vistos.has(c)).map(c => 'chefe na capa: ' + c)]; }
// Desenha todos os menus, com cada linha escolhida, na cena em que eles aparecem. Devolve os que dao erro. No console: testaMenus()
function testaMenus() {
  const CENA = { pausa: 'pausa', fim: 'fim', vitoria: 'vitoria' }, ruins = [];
  for (const id in MENUS) for (let i = 0; i < Math.max(1, MENUS[id].itens.length); i++) {
    J.mesa = null; J.pers = 'ph'; if (CENA[id]) { iniciaFase(0); J.cena = CENA[id]; } else vaiTitulo(); J.t = 100;
    try { id === 'controles' ? abreControles() : Menu.raiz(id); if (id !== 'controles') Menu.topo().i = i; if (id === 'confirma') Menu.topo().texto = 'TESTE'; desenha(); } catch (e) { ruins.push(id + ' linha ' + i + ': ' + e.message); }
  }
  vaiTitulo(); return ruins;
}
// So com o mouse, do menu ate a luta, com cada heroi; quem esta preso nao pode ser escolhido. Devolve o que nao funcionou. No console: testaMouse()
function testaMouse() {
  const ruins = [], livres = OPC.livres, antes = [...SALVOS], anda = n => { for (let i = 0; i < n; i++) passo(); desenha(); };
  const rato = (x, y) => { const r = tela.getBoundingClientRect(), p = { clientX: r.left + x / VW * r.width, clientY: r.top + y / VH * r.height, bubbles: true }; tela.dispatchEvent(new MouseEvent('mousemove', p)); tela.dispatchEvent(new MouseEvent('click', p)); anda(3); }, linha = i => { const a = Menu.area; rato(a.x + a.w / 2, a.y + a.passo * (i + .5)); };
  try {
    for (const solto of [true, false]) for (const h of HEROIS) {
      OPC.livres = solto; SALVOS = []; J.pers = 'ph'; J.mesa = null; vaiTitulo(); anda(20); linha(0); linha(1); anda(20); if (J.cena !== 'selecao') { ruins.push(h + ': nao chegou na escolha, ' + J.cena); continue; }
      rato(3 + HEROIS.indexOf(h) * 38 + 18, 175); anda(20); const foi = J.cena === 'comandos' && J.pers === h; if (foi !== liberado(h)) { ruins.push(h + (solto ? '' : ' preso') + ': ' + J.cena + ' com ' + J.pers); continue; }
      if (foi) { rato(192, 100); if (J.cena !== 'jogo' || J.ph.pers !== h) ruins.push(h + ': nao comecou, ' + J.cena); }
    }
  } finally { OPC.livres = livres; SALVOS = antes; J.pers = 'ph'; vaiTitulo(); }
  return ruins;
}
// So com um toque de cada tecla (Enter, J ou espaco), do menu ate a luta, com cada heroi. Devolve o que nao funcionou. No console: testaEscolha()
function testaEscolha() {
  const ruins = [], livres = OPC.livres, antes = [...SALVOS], toque = c => { dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })); for (let i = 0; i < 3; i++) passo(); dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })); for (let i = 0; i < 20; i++) passo(); desenha(); };
  try {
    for (const solto of [true, false]) for (const tecla of ['Enter', 'KeyJ', 'Space']) for (const h of HEROIS) {
      OPC.livres = solto; SALVOS = []; J.pers = 'ph'; J.mesa = null; vaiTitulo(); for (let i = 0; i < 20; i++) passo(); toque(tecla); toque(tecla); for (let i = 0; i < HEROIS.indexOf(h); i++) toque('ArrowRight'); toque(tecla);
      const foi = J.cena === 'comandos' && J.pers === h; if (foi !== liberado(h)) { ruins.push(h + (solto ? '' : ' preso') + ' com ' + tecla + ': ' + J.cena); continue; } if (foi) { toque(tecla); if (J.cena !== 'jogo' || J.ph.pers !== h) ruins.push(h + ' com ' + tecla + ' nao comecou: ' + J.cena); }
    }
  } finally { OPC.livres = livres; SALVOS = antes; J.pers = 'ph'; vaiTitulo(); }
  return ruins;
}
// Todo golpe, combo, especial e furia de cada heroi, em teclas. '>' = correndo, '^' = no pulo
const SEQUENCIAS = ['S', 'SSSSS', 'SSC', 'SSL', 'CS', 'CC', 'CCC', 'CL', 'SCS', 'SCC', 'SCL', 'L', 'I', 'U', '>S', '>C', '^S', '^C', '^L'], BOTAO = { S: 'soco', C: 'chute', L: 'crocs', I: 'laser', U: 'especial' };
function comecaSequencia(P, seq) {      // devolve o que apertar a cada passo
  let i = 0, ultimo = ''; const teclas = seq.replace(/[>^]/, ''); P.dir = 1; if (seq[0] === '>') P.corre = Entrada.teclado.dir = Entrada.teclado.corre = true; if (seq[0] === '^') Entrada.aperta('pulo');
  return t => {      // insiste no botao ate o golpe trocar: apertado cedo demais, ele se perde
    if (t < (seq[0] === '^' ? 9 : 2) || i >= teclas.length) return; const agora = P.est === 'golpe' ? P.golpe : P.est === 'pulo' ? P.ar || '' : P.est === 'livre' ? '' : P.est;
    if (agora && agora !== ultimo) { ultimo = agora; Entrada.teclado.dir = Entrada.teclado.corre = false; if (++i >= teclas.length) return; } else if (i && !agora) { i = teclas.length; return; }
    if (t % 5 === 0) Entrada.aperta(BOTAO[teclas[i]]);
  };
}
function montaGolpe(quem, fase) {
  OPC.livres = true; J.mesa = null; J.pers = quem; J.fin = null; Menu.pilha = []; iniciaFase(fase); for (const a in Entrada.teclado) Entrada.teclado[a] = false; Entrada.limpa(); J.quebra = []; const P = J.ph; P.pod.reator = P.pod.soco = true; P.en = 100; P.crocs = 2; P.y = 180; P.x = J.cam + 150; return P;
}
// A jaula abre, ou o chefe cai, no meio de cada golpe: ninguem pode ficar preso, no ar ou sem controle. No console: testaInterrompe('ph')
function testaInterrompe(quem, seqs = SEQUENCIAS) {
  const ruins = [], livres = OPC.livres, confere = (nome, P) => { const q = P.est !== 'livre' ? 'ficou ' + P.est : P.z > 0 ? 'no ar' : travado() ? 'tela travada' : P.preso ? 'segurando robo' : J.escuro > .5 ? 'tela escura' : ''; if (q) ruins.push(nome + ': ' + q); };
  try {
    for (const seq of seqs) for (const quando of [6, 16, 32, 60, 100, 160]) {
      const f = CATIVOS.findIndex(c => c !== quem) + 1; let P = montaGolpe(quem, f); J.onda = ONDA_PRESO; J.cam = ONDAS[ONDA_PRESO].cam; P.x = J.jaula.x - 40; P.y = J.jaula.y + 4; J.luta = { g: 99, t: 0, solta: true }; J.jaula.hp = 99; let toca = comecaSequencia(P, seq);
      for (let t = 0; t < quando; t++) { toca(t); passo(); } if (J.resgate || J.jaula.est !== 'fechada') continue; abreJaula(J.jaula); let t = 0; for (; t < 2500 && J.resgate; t++) { passo(); if (t === 60 && (P.z > 0 || P.est !== 'livre')) ruins.push(seq + ' resgate em ' + quando + ': parado em ' + P.est + ' z ' + Math.round(P.z)); }
      if (J.resgate) { ruins.push(seq + ' resgate em ' + quando + ': nao acaba'); continue; } for (t = 0; t < 40; t++) passo(); confere(seq + ' resgate em ' + quando, P);
      P = montaGolpe(quem, 0); J.onda = ONDAS.length - 1; J.cam = CAM_MAX; P.x = CAM_MAX + 150; J.luta = { chefe: true, t: 200 }; const c = novoChefe('gigas', CAM_MAX + 200); c.intocavel = false; c.hp = c.hpMax = 9e5; J.inimigos = [c]; toca = comecaSequencia(P, seq);
      for (t = 0; t < quando; t++) { P.inv = 9; toca(t); passo(); } c.hp = 1; c.intocavel = false; fere(c, { dano: 9, dir: 1, forte: true }, c.x, 40); for (t = 0; t < 1500 && J.cena === 'jogo'; t++) { P.inv = 9; passo(); if (t % 15 === 0) desenha(); }
      if (J.cena !== 'vitoria') { ruins.push(seq + ' chefe em ' + quando + ': ' + J.cena + ' ' + P.est); continue; } const z = P.z; for (t = 0; t < 90; t++) { passo(); if (t % 15 === 0) desenha(); } if (P.est !== 'vitoria' || z !== 0 || travado()) ruins.push(seq + ' festa em ' + quando + ': ' + P.est + ' z ' + z);
    }
  } finally { OPC.livres = livres; for (const a in Entrada.teclado) Entrada.teclado[a] = false; J.inimigos = []; Menu.pilha = []; vaiTitulo(); } return ruins;
}
// No jogo em grupo, todo objeto que um heroi solta tem de continuar sendo dele, mesmo com um amigo mais perto. No console: testaDonos()
function testaDonos() {
  const ruins = new Set(), livres = OPC.livres; try {
    OPC.livres = true; for (const quem of HEROIS) for (const seq of SEQUENCIAS) {
      const outro = quem === 'breno' ? 'dino' : 'breno'; Menu.pilha = []; J.mesa = [{ d: 't1', pers: quem }, { d: 't2', pers: outro }]; iniciaFase(0); J.luta = { g: 99, t: 0 }; J.quebra = []; const [P, Q] = J.grupo; Object.assign(P, { x: 120, y: 180, en: 100, crocs: 2 }); P.pod.reator = true; const e = novoInimigo('estivador', 190, 180); e.hp = e.hpMax = 9e5; J.inimigos = [e];
      como(P, () => comecaSequencia(P, seq)(-1)); const toca = como(P, () => comecaSequencia(P, seq));
      for (let t = 0; t < 200; t++) { como(P, () => toca(t)); Object.assign(Q, { x: e.x - 6, y: 180, inv: 9 }); P.inv = Math.max(P.inv, 9); e.espera = 9999; passo(); for (const p of J.proj) if (!HOSTIL.includes(p.tipo) && alvoDoTiro(p) !== P && alvoDoTiro(p).pers !== quem) ruins.add(quem + ': ' + p.tipo); }
    }
  } finally { J.mesa = null; OPC.livres = livres; Menu.pilha = []; for (const d in DISP) { DISP[d].teclado = {}; DISP[d].limpa(); } vaiTitulo(); } return [...ruins];
}
const DESLIZA = ['CHAT DA LIVE', ...CHAT.flat()];      // paineis que entram pela borda de proposito
const vigiaTexto = (real, passou) => (s, x, y, c, k = 1, ...r) => { const m = g.getTransform(), k0 = tela.width / VW, ini = (m.a * x + m.e) / k0, fim = ini + larg(String(s), k) * m.a / k0; if (ini < 0 && fim > 0 || ini < VW && fim > VW) { if (!DESLIZA.includes(s)) passou(s); } return real(s, x, y, c, k, ...r); };
// Nenhum texto pode passar da borda da tela: menus, escolha, golpes, melhorias, avisos, resgates e lutas. No console: testaTextos(['ph'])
function testaTextos(quais = HEROIS, seqs = SEQUENCIAS) {
  const fora = new Set(), real = texto, livres = OPC.livres; let onde = ''; texto = vigiaTexto(real, s => fora.add(onde + ': ' + s));
  try {
    OPC.livres = true; onde = 'menus'; testaMenus(); for (const h of quais) {
      onde = 'escolha ' + h; J.mesa = null; Menu.pilha = []; vaiSelecao(); J.pers = h; J.selT = 0; for (let i = 0; i < 40; i++) { passo(); desenha(); } onde = 'golpes ' + h; J.cena = 'comandos'; J.t = 0; for (let i = 0; i < 40; i++) { J.t++; desenha(); }
      for (const tipo of ['soco', 'crocs', 'lente', 'reator']) { const P = montaGolpe(h, 0); J.luta = { g: 99, t: 0 }; onde = 'melhoria ' + h; J.itens = [{ ...novoItem(tipo, P.x, P.y, 0), poder: true, t: 20 }]; for (let i = 0; i < 60; i++) { passo(); desenha(); } }
      for (const seq of seqs) for (const x of [20, 360]) { const P = montaGolpe(h, 0); J.luta = { g: 99, t: 0 }; P.x = x; onde = 'luta ' + h + ' ' + seq; const e = novoInimigo('estivador', x === 20 ? 60 : 330, 180); e.hp = 5000; e.espera = 9999; J.inimigos = [e]; const toca = comecaSequencia(P, seq); for (let t = 0; t < 150; t++) { P.inv = 9; toca(t); passo(); if (t % 10 === 0) desenha(); } }
    }
  } finally { texto = real; OPC.livres = livres; J.inimigos = []; Menu.pilha = []; vaiTitulo(); } return [...fora];
}
// A introducao e o final de um heroi, do comeco ao fim: acabam sozinhos e sem texto fora da tela. No console: testaHistoria('ph')
function testaHistoria(quem, soFinal = false) {
  const ruins = new Set(), real = texto, livres = OPC.livres; texto = vigiaTexto(real, s => ruins.add(J.cena + ': ' + s)); const falas = desenhaFala; desenhaFala = f => { f.l.forEach(s => { if (linhasDaFala(s).length > 2) ruins.add('fala nao cabe: ' + s); }); falas(f); }; let t = 0; try {
    OPC.livres = true; J.mesa = null; J.pers = quem; if (!soFinal) { comecaIntro(); for (; t < 60000 && J.cena === 'intro'; t++) { passo(); if (t % 12 === 0) desenha(); } if (J.cena === 'intro') ruins.add('a introducao nao acaba'); }
    const vistos = [], roda = (nome, fim) => { for (t = 0; t < 30000 && !fim(); t++) { if (J.cena === 'final' && vistos[vistos.length - 1] !== J.fin.ato) vistos.push(J.fin.ato); if (t % 90 === 0) Entrada.aperta('soco'); passo(); if (t % 8 === 0) desenha(); } if (t === 30000) ruins.add(nome + ' nao acaba'); };
    J.pers = quem; Menu.pilha = []; iniciaFase(FASE_EXTRA - 1); comecaFinal(); roda('o primeiro final', () => J.cena !== 'final'); if (J.cena !== 'jogo' || J.fase !== FASE_EXTRA) ruins.add('o primeiro final nao leva para a fase extra: ' + J.cena + ' ' + J.fase);
    iniciaFase(FASE_EXTRA); comecaVerdadeiro(); roda('o final verdadeiro', () => J.cena !== 'final' || Menu.topo()); if (!Menu.topo() || Menu.topo().id !== 'zerou') ruins.add('sem menu no fim'); if (vistos.join() !== 'codigo,rio,sol,luz,cinzas,gala,manha') ruins.add('atos: ' + vistos.join());
  } finally { texto = real; desenhaFala = falas; OPC.livres = livres; Menu.pilha = []; vaiTitulo(); } return [...ruins];
}
// Da virada ate o fim verdadeiro, sem apertar nada: o time, as vidas e o placar passam para a fase extra, a Aurora fala antes do chefao e ele morre de verdade. n: jogadores. No console: testaExtra(1), testaExtra(4)
function testaExtra(n = 1, pula = false) {
  const ruins = [], livres = OPC.livres; const falas = desenhaFala; desenhaFala = f => { f.l.forEach(s => { if (linhasDaFala(s).length > 2) ruins.push('fala nao cabe: ' + s); }); falas(f); }; 
  const ok = (v, m) => { if (!v) ruins.push(m); }, roda = (nome, fim, max = 9000, cada) => { let t = 0; for (; t < max && !fim(); t++) { if (cada) cada(t); passo(); if (t % 9 === 0) desenha(); } if (t === max) ruins.push(nome + ': nao chega'); return t; };
  try {
    OPC.livres = true; Menu.pilha = []; J.pers = 'ph'; J.mesa = n > 1 ? ['t1', 't2', 'p0', 'p1'].slice(0, n).map((d, i) => ({ d, pers: HEROIS[i] })) : null; iniciaFase(FASE_EXTRA - 1); J.placar = 4321; time().forEach((P, i) => { P.vidas = 5 - i; }); comecaFinal();
    roda('fase extra', () => J.cena !== 'final', 9000, t => { if (pula && t % 60 === 30) Entrada.aperta('pausa'); }); ok(J.cena === 'jogo' && J.fase === FASE_EXTRA, 'foi parar em ' + J.cena + ' ' + J.fase); ok(time().length === n, 'time com ' + time().length); ok(J.placar === 4321, 'placar ' + J.placar); ok(time().every((P, i) => P.vidas === Math.max(3, 5 - i)), 'vidas ' + time().map(P => P.vidas));
    J.onda = ONDAS.length - 1; J.cam = CAM_MAX; time().forEach((P, i) => { P.x = CAM_MAX + 40 + i * 20; }); let poses = new Set(); roda('pedido da Aurora', () => J.caida.falou, 4000, t => { if (J.pedido) poses.add(J.caida.pose); if (pula && t === 90) Entrada.aperta('pausa'); }); ok(pula || (poses.has('caida') && poses.has('fraca')), 'poses ' + [...poses]); ok(!J.inimigos.length, 'chefao antes da conversa');
    roda('chefao', () => J.inimigos.some(e => e.chefe && e.est === 'anda'), 1500); const e = J.inimigos.find(o => o.chefe); ok(e && e.qual === 'cranio', 'chefao errado'); e.hp = 1; fere(e, { dano: 50, dir: 1, forte: true }, e.x, 30); roda('morte', () => J.cena === 'final', 900, () => { for (const P of time()) P.hp = P.hpMax; });
    roda('menu do fim', () => Menu.topo(), 12000, t => { if (pula && t % 60 === 30) Entrada.aperta('pausa'); }); ok(Menu.topo() && Menu.topo().id === 'zerou', 'sem menu');
  } catch (e) { ruins.push(e.stack.slice(0, 400)); } finally { desenhaFala = falas; OPC.livres = livres; J.mesa = null; Menu.pilha = []; vaiTitulo(); } return [...new Set(ruins)];
}
// Na fase extra, a Aurora chama, ou a cabeca cai, no meio de cada golpe: ninguem fica preso, no ar ou sem a arma. No console: testaInterrompeExtra('gabriel')
function testaInterrompeExtra(quem, seqs = SEQUENCIAS) {
  const ruins = [], livres = OPC.livres, solto = () => { for (const a in Entrada.teclado) Entrada.teclado[a] = false; };
  const confere = (nome, P) => { const q = P.est !== 'livre' ? 'ficou ' + P.est : P.z > 0 ? 'no ar' : travado() ? 'tela travada' : P.preso ? 'segurando robo' : J.escuro > .5 ? 'tela escura' : P.crocs < P.arma ? 'sem a arma ' + P.crocs + '/' + P.arma : ''; if (q) ruins.push(nome + ': ' + q); };
  try {
    for (const seq of seqs) for (const quando of [6, 16, 32, 60, 100, 160]) {
      let P = montaGolpe(quem, FASE_EXTRA), t; P.crocs = P.arma; J.onda = ONDAS.length - 1; J.cam = CAM_MAX - 1; P.x = J.cam + 150; let toca = comecaSequencia(P, seq); for (t = 0; t < quando; t++) { toca(t); J.cam = CAM_MAX - 2; passo(); } J.cam = CAM_MAX;
      for (t = 0; t < 4000 && !J.caida.falou; t++) { passo(); if (t % 20 === 0) desenha(); } if (!J.caida.falou) { ruins.push(seq + ' Aurora em ' + quando + ': nao fala, ' + P.est); continue; } solto(); J.onda = 0; J.luta = { g: 99, t: 0 }; for (t = 0; t < 700; t++) { P.inv = 9; passo(); } confere(seq + ' Aurora em ' + quando, P);
      P = montaGolpe(quem, FASE_EXTRA); J.caida.falou = true; J.onda = ONDAS.length - 1; J.cam = CAM_MAX; P.x = CAM_MAX + 150; J.luta = { chefe: true, t: 200 }; const c = novoChefe('cranio', CAM_MAX + 200); c.z = 14; c.est = 'anda'; c.intocavel = false; c.hp = c.hpMax = 9e5; J.inimigos = [c]; toca = comecaSequencia(P, seq);
      for (t = 0; t < quando; t++) { P.inv = 9; toca(t); passo(); } c.hp = 1; c.intocavel = false; fere(c, { dano: 9, dir: 1, forte: true }, c.x, 40); for (t = 0; t < 1500 && J.cena === 'jogo'; t++) { P.inv = 9; passo(); if (t % 20 === 0) desenha(); }
      if (J.cena !== 'final') { ruins.push(seq + ' cabeca em ' + quando + ': ' + J.cena + ' ' + P.est); continue; } solto(); for (t = 0; t < 3000 && J.fin.ato === 'cinzas'; t++) { passo(); if (t % 20 === 0) desenha(); if (J.fin.t > 60 && (P.z > 0 || P.est !== 'livre' || travado())) { ruins.push(seq + ' cinzas em ' + quando + ': ' + P.est + ' z ' + P.z); break; } } if (t === 3000) ruins.push(seq + ' cinzas em ' + quando + ': nao acaba');
    }
  } finally { OPC.livres = livres; solto(); J.inimigos = []; Menu.pilha = []; vaiTitulo(); } return [...new Set(ruins)];
}
// Casos soltos da fase extra. Devolve so o que falhou. No console: testaCasosExtra()
function testaCasosExtra() {
  const ruins = [], livres = OPC.livres, tema = Som.musica, ok = (v, m) => { if (!v) ruins.push(m); }, anda = n => { for (let i = 0; i < n; i++) passo(); }, nova = () => { Menu.pilha = []; J.mesa = null; J.resgate = null; J.pers = 'ph'; iniciaFase(FASE_EXTRA); };
  const aperta = (b, n = 2) => { Entrada.aperta(b); anda(n); };
  try {
    OPC.livres = true;
    // ESC no menu do fim nao recomeca a musica
    nova(); comecaVerdadeiro(); ato('manha'); J.fin.t = VERDADE_T; anda(80); ok(Menu.topo() && Menu.topo().id === 'zerou', 'sem menu do fim'); let vezes = 0; Som.musica = n => { vezes++; return tema.call(Som, n); }; aperta('pausa', 5); Som.musica = tema; ok(!vezes, 'ESC no menu do fim recomeca a musica'); ok(J.cena === 'final' && Menu.topo(), 'ESC no menu do fim estraga a tela');
    // onde a tela diz ENTER: SEGUIR, ENTER tem de seguir
    const real = texto, convida = () => { const l = []; texto = (...a) => { l.push(String(a[0])); return real(...a); }; try { for (J.t = 81; J.t < 90; J.t++) desenha(); } finally { texto = real; } return l.some(s => s.includes('ENTER: SEGUIR')); };
    for (const [a, de, n] of [['luz', 80, 3], ['luz', 300, 3], ['cinzas', 20, 2]]) { nova(); if (a === 'luz') { J.fase = FASE_EXTRA - 1; J.cena = 'final'; J.t = 100; J.fin = { luz: 0 }; ato('luz'); } else { comecaVerdadeiro(); pulaFesta(FESTA_T); anda(3); J.t = 100; } J.fin.t = de; if (!convida()) continue; for (let i = 0; i < n; i++) aperta('start', 3); ok(J.fin.fala || J.fin.ato !== a, a + ' em ' + de + ': ENTER nao segue (parou em ' + J.fin.t + ')'); }
    // monstro que sobe para o teto nunca fica intocavel para sempre
    for (const h of HEROIS) for (const q of [14, 20, 30, 36]) { Menu.pilha = []; J.pers = h; iniciaFase(FASE_EXTRA); J.onda = 0; J.luta = { g: 99, t: 0 }; J.quebra = []; const P = J.ph, e = novoInimigo('lustre', 150, 180); P.x = 130; P.y = 180; P.en = 100; e.hp = e.hpMax = 9e5; e.est = 'ataca'; e.t = 0; J.inimigos = [e]; for (let t = 0; t < 900; t++) { if (t === q) Entrada.aperta('laser'); P.inv = 9; e.espera = 9999; e.vez = t < 60; passo(); } ok(!e.intocavel, `lustre intocavel depois do especial de ${h} em ${q}: ${e.est}`); ok(e.z < 30, `lustre no teto depois do especial de ${h} em ${q}: ${e.est} z ${e.z | 0}`); }
    // o primeiro jogador sem vidas: o time continua ate o fim
    Menu.pilha = []; J.mesa = [{ d: 't1', pers: 'ph' }, { d: 't2', pers: 'breno' }]; iniciaFase(FASE_EXTRA); J.onda = ONDAS.length - 1; J.cam = CAM_MAX; J.grupo.forEach((P, i) => { P.x = CAM_MAX + 100 + i * 40; }); const [A, B] = J.grupo; A.vidas = 0; caiDoGrupo(A); let t = 0; for (; t < 4000 && !J.caida.falou; t++) passo(); ok(J.caida.falou, 'com o primeiro caido a Aurora nao fala');
    for (t = 0; t < 900 && !J.inimigos.some(e => e.chefe && e.est === 'anda'); t++) passo(); const c = J.inimigos.find(e => e.chefe); c.hp = 1; fere(c, { dano: 50, dir: 1, forte: true }, c.x, 30); for (t = 0; t < 900 && J.cena === 'jogo'; t++) { B.hp = B.hpMax; passo(); } ok(J.cena === 'final', 'com o primeiro caido nao chega ao fim'); for (t = 0; t < 12000 && !Menu.topo(); t++) { passo(); if (t % 20 === 0) desenha(); } ok(Menu.topo(), 'com o primeiro caido o final nao acaba');
    nova(); J.onda = ONDAS.length - 1; J.cam = CAM_MAX; J.ph.x = CAM_MAX + 350; anda(12); ok(J.pedido && !J.pedido.fala && !convida(), 'a Aurora ainda nao falou e a tela ja diz ENTER: SEGUIR'); for (t = 0; t < 400 && !J.pedido.fala; t++) passo(); ok(convida(), 'na fala da Aurora falta o ENTER: SEGUIR');
    // o capacete e o pendrive que estao no ar voltam para o dono quando a jaula abre
    for (const [h, seq, tiro] of [['gabriel', 'SSL', 'boliche'], ['cassio', 'L', 'pendrive']]) { const P = montaGolpe(h, 1); J.onda = ONDA_PRESO; J.cam = ONDAS[ONDA_PRESO].cam; P.x = J.jaula.x - 60; P.y = J.jaula.y + 4; J.luta = { g: 99, t: 0, solta: true }; J.jaula.hp = 99; P.crocs = P.arma; const toca = comecaSequencia(P, seq); for (t = 0; t < 200 && !J.proj.some(p => p.tipo === tiro); t++) { toca(t); passo(); } ok(P.crocs < P.arma, tiro + ' nao saiu'); abreJaula(J.jaula); for (t = 0; t < 2500 && J.resgate; t++) passo(); ok(P.crocs === P.arma, 'o resgate some com o ' + tiro); }
    // alguem entra na partida no meio da conversa
    nova(); J.onda = ONDAS.length - 1; J.cam = CAM_MAX; J.ph.x = CAM_MAX + 120; for (t = 0; t < 900 && !(J.pedido && J.pedido.fala); t++) passo(); VISTO.pediu = true; anda(3); ok(J.entrando.length, 'ninguem entra durante a conversa'); DISP.t2.aperta('soco'); for (t = 0; t < 5000 && !J.caida.falou; t++) { passo(); if (t % 20 === 0) desenha(); } ok(J.caida.falou, 'com alguem entrando, a conversa nao acaba'); anda(120); ok(time().length === 2, 'quem entrou na conversa nao esta no time: ' + time().length); ok(time().every(P => ['livre', 'levanta', 'dor', 'golpe'].includes(P.est) && P.z === 0), 'quem entrou ficou ' + time().map(P => P.est + P.z));
  } catch (e) { ruins.push(e.stack.slice(0, 500)); } finally { Som.musica = tema; OPC.livres = livres; J.mesa = null; Menu.pilha = []; vaiTitulo(); } return ruins;
}
// Sala online de verdade: abre a sala e convida n amigos em quadros dentro desta pagina (precisa de internet e da aba na frente). No console: await testaSala(3)
async function testaSala(n = 3) {
  const o = {}, ok = (k, v, d) => { o[k] = v ? 'ok' : ['FALHA', d]; }, espera = async (f, ms = 15000) => { const t = performance.now(); while (performance.now() - t < ms) { if (f()) return true; await new Promise(r => setTimeout(r, 50)); } return !!f(); }, pausaT = ms => new Promise(r => setTimeout(r, ms)), quadros = [];
  const chama = async () => { const f = document.createElement('iframe'); f.style.cssText = `position:fixed;right:${4 + quadros.length * 250}px;bottom:4px;width:240px;height:135px;border:0;z-index:9`; f.src = linkDaSala(); document.body.append(f); quadros.push(f); const w = f.contentWindow; await espera(() => { try { return f.contentWindow.eval('typeof J !== "undefined" && J.cena === "visita"'); } catch { return false; } }); f.contentWindow.eval('entraVisita(); 1'); return f.contentWindow; };
  const tecla = (w, code, tipo) => w.eval(`dispatchEvent(new KeyboardEvent('${tipo}', { code: '${code}', key: '${code}' })); 1`), toque = async (w, code) => { tecla(w, code, 'keydown'); await pausaT(60); tecla(w, code, 'keyup'); await pausaT(120); }, V = (w, x) => w.eval('VISITA.' + x);
  try {
    OPC.livres = true; Menu.pilha = []; J.mesa = null; vaiSala(); J.sala.vagas.push({ d: 't1', i: 0, ok: false }); abreSala(); ok('a sala abre', await espera(() => SALA.ws && SALA.ws.readyState === 1 && !SALA.aviso.startsWith('ABRINDO')), SALA.aviso);
    const A = await chama(); ok('o amigo entra pelo link', await espera(() => V(A, 'fase') === 'dentro' && J.sala.vagas.length === 2, 25000), [V(A, 'fase'), V(A, 'texto')]); ok('o amigo recebe a imagem', await espera(() => A.eval('!!VISITA.video && VISITA.video.videoWidth > 0'))); o.atraso = V(A, 'ms');
    const v = J.sala.vagas[1], h = v.i; await toque(A, 'KeyD'); ok('o amigo troca de heroi', await espera(() => v.i !== h, 3000), [h, v.i]); await toque(A, 'KeyJ'); ok('o amigo confirma', await espera(() => v.ok, 3000)); J.sala.vagas[0].ok = true; J.sala.fase = 1; await espera(() => J.t > 20); DISP.t1.aperta('soco'); ok('a partida comeca com os dois', await espera(() => J.cena === 'jogo' && J.grupo && J.grupo.length === 2), J.cena);
    const vigia = setInterval(() => { for (const P of time()) { P.hp = P.hpMax; P.inv = 99; } }, 30); try {
      const P = J.grupo[1]; await pausaT(300); const x = P.x; tecla(A, 'KeyD', 'keydown'); await pausaT(700); tecla(A, 'KeyD', 'keyup'); await pausaT(500); const x2 = P.x; await pausaT(300); ok('o amigo anda', x2 > x + 15, [x, x2]); ok('e para quando solta', Math.abs(P.x - x2) < 6, [x2, P.x]); await toque(A, 'Enter'); await toque(A, 'Escape'); ok('o amigo nao pausa a partida', J.cena === 'jogo', J.cena);
      const outros = []; for (let k = 2; k <= n; k++) { const w = await chama(); outros.push(w); ok('amigo ' + k + ' chega no meio da luta', await espera(() => V(w, 'fase') === 'dentro' && J.entrando.length, 25000), [V(w, 'fase'), V(w, 'texto')]); await toque(w, 'KeyJ'); ok('amigo ' + k + ' entra', await espera(() => J.grupo.length === k + 1), J.grupo.length); }
      ok('cada um com um heroi', new Set(J.grupo.map(q => q.pers)).size === n + 1); ok('cada um sabe quem e', await espera(() => outros.every((w, k) => w.eval('VISITA.estado.lugar') === k + 3)), outros.map(w => w.eval('VISITA.estado.lugar'))); if (n === 3) { const w = await chama(); ok('o quinto nao entra', await espera(() => V(w, 'fase') === 'caiu', 25000) && V(w, 'texto').includes('CHEIA'), V(w, 'texto')); }
      const cheio = engrossa(['a', 'a']).length; quadros[0].remove(); ok('quem sai deixa a luta', await espera(() => J.grupo.length === n), J.grupo.length); ok('e a luta diminui', engrossa(['a', 'a']).length < cheio); ok('os outros continuam', outros.every(w => V(w, 'fase') === 'dentro') && J.cena === 'jogo', J.cena);
      let q = 0; const conta = () => { q++; if (q > 0) requestAnimationFrame(conta); }; requestAnimationFrame(conta); await pausaT(3000); o.quadrosPorSegundo = Math.round(q / 3); q = -1e9;
      fechaSala(); ok('fechar a sala avisa os amigos', await espera(() => outros.every(w => V(w, 'fase') === 'caiu'))); ok('o dono continua sozinho', await espera(() => !emGrupo() && J.cena === 'jogo' && !J.mesa), [J.cena, J.mesa]);
    } finally { clearInterval(vigia); }
  } catch (e) { o.erro = ['FALHA', e.stack.slice(0, 500)]; } finally { quadros.forEach(f => f.remove()); fechaSala(); OPC.livres = false; J.mesa = null; Menu.pilha = []; vaiTitulo(); } return o;
}
// Morrer, cair e voltar: quem fica sem vida tem que cair, e a queda de um nao mexe na arma do outro. No console: testaQuedas()
function testaQuedas() {
  const f = {}, livres = OPC.livres; OPC.livres = true; const anda = (n, fn) => { for (let i = 0; i < n && J.cena === 'jogo'; i++) { if (fn) fn(i); passo(); } }, limpo = () => { J.inimigos = []; J.itens = []; J.proj = []; J.quebra = []; J.luta = { g: 99, t: 0 }; for (const d in DISP) DISP[d].limpa(); Entrada.teclado = {}; };
  const dupla = (a, b) => { J.mesa = [{ d: 't1', pers: a }, { d: 't2', pers: b }]; iniciaFase(0); limpo(); J.grupo.forEach((P, i) => { P.x = 90 + i * 200; P.y = 180; P.inv = 0; }); return J.grupo; }, solta1 = (P, tipo) => { como(P, () => lancaArma()); return J.proj.some(p => p.tipo === tipo); }, morre = P => { P.hp = 0; muda(P, 'caido'); P.t = 60; };
  for (const q of HEROIS) for (const b of ['soco', 'chute']) for (const quando of [10, 16, 22]) for (const dx of [10, 25, 40]) {      // golpe no ar que estoura um explosivo na queda
    J.mesa = null; J.grupo = null; J.pers = q; iniciaFase(0); limpo(); const P = J.ph; J.cam = 250; P.x = 385 - dx; P.y = 184; P.dir = 1; P.hp = 5; P.inv = 0; J.quebra = [{ x: 385, y: 184, tipo: 'explosivo', item: '', z: 0, hp: 1, t: 0 }]; Entrada.aperta('pulo'); let morto = 0;
    anda(260, i => { if (i === quando) Entrada.aperta(b); if (P.hp <= 0 && ['livre', 'pulo', 'golpe'].includes(P.est)) morto++; }); if (morto > 60) f['de pe sem vida: ' + q + ' ' + b] = (f['de pe sem vida: ' + q + ' ' + b] || 0) + 1;
  }
  for (const [q, arma] of [['gabriel', 'boliche'], ['cassio', 'pendrive']]) { const [A, B] = dupla(q, 'ph'), ini = A.crocs; if (!solta1(A, arma)) f['nao soltou ' + arma] = 1; morre(B); anda(25); if (B.vidas !== 2) f['amigo nao perdeu a vida'] = 1; if (A.crocs + J.proj.filter(p => p.tipo === arma).length < ini) f['queda do amigo some com ' + arma] = 1;
    const [C] = dupla(q, 'ph'), n = C.crocs; solta1(C, arma); morre(C); anda(25); if (C.crocs !== n || J.proj.some(p => p.tipo === arma)) f['quem caiu nao recuperou ' + arma] = 1; }
  { const [A] = dupla('gabriel', 'ph'); solta1(A, 'boliche'); A.vidas = 1; morre(A); anda(20); if (A.est !== 'fora') f['nao saiu da luta'] = 1; voltamOsCaidos(); if (A.est === 'fora') f['nao voltou'] = 1; let max = 0; anda(500, () => { max = Math.max(max, A.crocs); }); if (max > A.arma) f['voltou com arma a mais'] = max; }
  { const [A, B] = dupla('gabriel', 'ph'), n = B.crocs; solta1(A, 'boliche'); saiDoGrupo(A); anda(500); if (B.crocs > n) f['herdou a arma de quem saiu'] = B.crocs; }
  for (const como1 of ['melhoria', 'marmita', 'banquete']) { const [A, B] = dupla('marcelo', 'ph'); B.vidas = 1; morre(B); B.t = 0; A.hp = 50; if (como1 === 'banquete') { A.en = 100; B.t = -400; como(A, () => abreBanquete()); } else { const i = novoItem(como1 === 'melhoria' ? 'soco' : 'marmita', A.x, A.y, 0); i.t = 20; if (como1 === 'melhoria') i.poder = true; J.itens.push(i); }
    anda(420, () => { if (B.hp > 0) f[como1 + ' levanta quem ja morreu'] = 1; }); if (A.hp <= 50) f[como1 + ' nao curou quem esta de pe'] = A.hp; }
  J.mesa = null; J.grupo = null; OPC.livres = livres; limpo(); vaiTitulo(); return Object.keys(f).length ? f : 'ok';
}
// O fim da fase: trocar de heroi leva o placar, cair junto com o chefe ainda e vitoria, quem levanta fica protegido e o grupo apanha mais. No console: testaFimDeFase()
function testaFimDeFase() {
  const f = {}, livres = OPC.livres, dif = OPC.dificuldade; OPC.livres = true; OPC.dificuldade = 1; const anda = (n, fn) => { for (let i = 0; i < n; i++) { if (fn && fn(i)) return i; passo(); } return -1; }, monta = (l, fase = 0) => { Menu.pilha = []; J.fin = null; J.mesa = l.length > 1 ? l.map((pers, i) => ({ d: ['t1', 't2', 'p0', 'p1'][i], pers })) : null; J.pers = l[0]; iniciaFase(fase); J.inimigos = []; J.quebra = []; for (const P of time()) P.inv = 0; return time(); };
  const conta = { placar: 5000, abatidos: 40, tempo: 900, comboMax: 12, continues: 1 }, igual = () => Object.keys(conta).every(k => J[k] === conta[k]), troca = l => { monta(l); Object.assign(J, conta); J.cena = 'vitoria'; Menu.raiz('vitoria'); MENUS.vitoria.itens.find(i => i[0].startsWith('TROCAR'))[1](); };
  troca(['ph']); J.pers = 'dino'; J.cena = 'comandos'; J.t = 20; Entrada.aperta('pausa'); passo(); if (J.cena !== 'selecao') f['esc nao voltou para a escolha'] = J.cena; J.cena = 'comandos'; J.t = 20; Entrada.aperta('soco'); passo(); if (J.cena !== 'jogo' || J.fase !== 1 || J.ph.pers !== 'dino') f['nao seguiu'] = J.cena; if (!igual()) f['trocar de heroi apaga o placar'] = J.placar;
  iniciaFase(1); if (J.placar) f['recomecar a fase ficou com o placar'] = J.placar;
  troca(['ph']); vaiTitulo(); J.inicio = 0; vaiSelecao(); J.cena = 'comandos'; J.t = 20; Entrada.aperta('soco'); passo(); if (J.placar) f['partida nova com o placar da outra'] = J.placar;
  troca(['ph', 'breno']); if (J.cena !== 'sala') f['grupo nao foi para a sala'] = J.cena; else { J.sala.vagas.forEach(v => { v.ok = true; }); J.t = 20; DISP.t1.aperta('soco'); Entrada.aperta('soco'); anda(3, () => J.cena === 'jogo'); if (J.cena !== 'jogo' || J.fase !== 1) f['grupo nao seguiu'] = J.cena; else if (!igual()) f['grupo perde o placar'] = J.placar; }
  for (const l of [['ph'], ['ph', 'dino'], ['gabriel', 'cassio', 'breno', 'gustavo']]) for (const fase of [0, 4]) for (const antes of [0, 30, 60]) {      // o heroi cai na ultima vida e o chefe cai logo depois
    const T = monta(l, fase), c = novoChefe(F.chefe, CAM_MAX + 260); J.onda = ONDAS.length - 1; J.cam = CAM_MAX; J.luta = { chefe: true, t: 200 }; c.est = 'anda'; c.intocavel = false; J.inimigos = [c]; T.forEach((P, i) => { P.x = CAM_MAX + 60 + i * 20; P.vidas = 1; P.hp = 1; com(P, () => machuca(9, -1, true)); }); anda(antes); c.hp = 1; fere(c, { dano: 9, dir: 1 }, c.x, 40); anda(400, () => J.cena === 'fim' || J.cena === 'vitoria'); const n = l.length + ' na fase ' + (fase + 1); if (J.cena === 'fim') f['caiu com o chefe e perdeu: ' + n] = 1; else if (time().some(P => P.est !== 'puxado' && (P.hp <= 0 || P.est === 'fora' || P.vidas < 1))) f['venceu sem levantar: ' + n] = time().map(P => [P.hp, P.est, P.vidas]).join(' ');
  }
  { const [P] = monta(['ph']); J.luta = { g: 99, t: 0 }; P.vidas = 1; P.hp = 0; muda(P, 'caido'); anda(200, () => J.cena === 'fim'); if (J.cena !== 'fim') f['sem chefe caido devia perder'] = J.cena; }
  for (const [nome, min] of [['perder a vida', 140], ['continuar', 165]]) { const [P] = monta(['ph']); J.luta = { g: 99, t: 0 }; if (nome === 'continuar') { J.cena = 'fim'; continuaDaqui(); } else { P.hp = 0; muda(P, 'caido'); P.t = 70; anda(9, () => P.vidas === 2); } let n = 0; anda(400, () => { if (!P.inv && P.est === 'livre') return true; n++; }); if (n < min) f['protecao curta ao ' + nome] = n; }
  const forca = [1, 2, 3, 4].map(n => { monta(HEROIS.slice(0, n)); return forcaGrupo(); }); if (forca.some((v, i) => Math.abs(v - 1 - i * .35) > 1e-9)) f['forca do grupo'] = forca.join(' ');
  J.mesa = null; J.grupo = null; OPC.livres = livres; OPC.dificuldade = dif; for (const d in DISP) DISP[d].limpa(); Entrada.limpa(); Menu.pilha = []; vaiTitulo(); return Object.keys(f).length ? f : 'ok';
}
// Robo apaixonado na beira da tela quando alguem usa o especial: ele fica parado como os outros e nunca some do mapa. No console: testaApaixonado()
function testaApaixonado(tipos = Object.keys(FICHA)) {
  const f = {}, livres = OPC.livres; OPC.livres = true; const some = e => [e.x, e.y, e.z].some(v => !Number.isFinite(v)); let atacou = 0;
  for (const t of tipos) for (const lado of [0, 1]) for (const quando of [1, 5, 9, 13]) for (const quem of ['matheus', 'ph']) {
    Menu.pilha = []; J.mesa = [{ d: 't1', pers: 'matheus' }, { d: 't2', pers: quem === 'matheus' ? 'dino' : quem }]; iniciaFase(0); J.luta = { g: 99, t: 0 }; J.quebra = []; const Q = J.grupo.find(P => P.pers === quem), x = J.cam + (lado ? VW - 4 : 4); J.grupo.forEach(P => { P.x = 190; P.y = 180; P.inv = 999; });
    const e = novoInimigo(t, x, 180), a = novoInimigo('estivador', x + (lado ? -40 : 40), 180); a.hp = a.hpMax = 9e4; J.inimigos = [e, a]; apaixona(e, 440); for (let i = 0; i < 90 && e.est !== 'ataca'; i++) { a.espera = 9999; passo(); } if (e.est !== 'ataca') continue; for (let i = 0; i < quando; i++) passo(); atacou++; e.x = x; Q.en = 100; Q.ctl.aperta('laser');
    for (let i = 0; i < 260 && J.inimigos.includes(e); i++) { a.espera = 9999; passo(); if (some(e) || J.proj.some(p => ['x', 'y', 'z'].some(k => p[k] !== undefined && !Number.isFinite(p[k])))) { f[t] = (f[t] || 0) + 1; break; } }
  }
  J.mesa = null; J.grupo = null; OPC.livres = livres; for (const d in DISP) DISP[d].limpa(); vaiTitulo(); if (atacou < tipos.length * 8) f['poucos casos valeram'] = atacou; return Object.keys(f).length ? f : 'ok ' + atacou;
}
// A luz da introducao tem de aparecer na tela: conta os pontos claros no meio dela, com e sem a luz. No console: testaLuz()
function testaLuz() {
  const f = {}, conta = () => { const k = tela.width / VW, d = g.getImageData(Math.round(177 * k), Math.round(47 * k), Math.round(30 * k), Math.round(30 * k)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 235 && d[i + 1] > 190) n++; return n / (d.length / 4); };
  J.t = 0; g.save(); desenhaRuina({ luz: 0 }); const sem = conta(); desenhaRuina({ luz: 1 }); const com1 = conta(); g.restore(); if (com1 < sem + .3) f['a luz nao aparece'] = [sem, com1];
  return Object.keys(f).length ? f : 'ok';
}
