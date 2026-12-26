// Sala online: cada um joga do seu computador. O jogo roda so no computador de quem abriu a sala; os amigos recebem a imagem e o som e mandam os botoes, direto de navegador para navegador (WebRTC).
// Um servico publico e gratuito (PeerJS) apresenta os computadores: recebe so o codigo sorteado da sala e o endereco de rede, nada do jogador.
'use strict';
const REDE = { sinal: 'wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.4', nome: 'codeexe-', gelo: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], taxa: 4e6 };
const SALA = { aberta: false, codigo: '', ws: null, amigos: {}, aviso: '', ate: 0, copia: null, video: null, som: null };
const VISITA = { codigo: (/^#sala=([A-Z2-9]{8})$/.exec(location.hash) || [])[1] || '', fase: 'convite', texto: '', pc: null, canal: null, ws: null, video: null, audio: null, teclas: new Set(), pads: {}, ultimo: '', estado: {}, ms: 0, voce: 0 };
const ACAO_ONLINE = ['esq', 'dir', 'cima', 'baixo', 'soco', 'chute', 'crocs', 'laser', 'especial', 'pulo', 'corre', 'start'];
for (const d of ['r1', 'r2', 'r3']) DISP[d] = novoCtl();
const deLonge = d => d[0] === 'r', temAmigo = () => Object.keys(SALA.amigos).length > 0;
const teclaOnline = a => nomeTecla(TECLA_FABRICA[0][a], true);
const sorteiaCodigo = (n = 8) => [...crypto.getRandomValues(new Uint8Array(n))].map(v => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v & 31]).join('');
const linkDaSala = () => location.href.split('#')[0] + '#sala=' + SALA.codigo;
const soAqui = () => location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

// ---------- quem apresenta os computadores
const SENHA_SINAL = sorteiaCodigo(16);      // a mesma ate fechar a pagina: se a internet piscar, a sala volta com o mesmo codigo
function ligaSinal(id, aoReceber, aoAbrir, aoCair) {
  const ws = new WebSocket(REDE.sinal + '&id=' + id + '&token=' + SENHA_SINAL), bate = setInterval(() => { if (ws.readyState === 1) ws.send('{"type":"HEARTBEAT"}'); }, 5000);
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.type === 'OPEN') aoAbrir(); else aoReceber(m); };
  ws.onclose = () => { clearInterval(bate); aoCair(); }; return ws;
}
const recado = (tipo, pc, ligacao) => ({ sdp: { type: tipo, sdp: pc.localDescription.sdp }, type: 'data', connectionId: ligacao, label: ligacao, reliable: true, serialization: 'json' });      // o formato que o PeerJS espera; outro ele recusa
const sdpDe = m => m.payload && m.payload.sdp && typeof m.payload.sdp.sdp === 'string' ? m.payload.sdp.sdp : '';
// o navegador comeca mandando imagem fraca e melhora aos poucos: pede para ja comecar boa (se a internet nao aguentar, ele mesmo diminui)
function comecaBoa(sdp) {
  const v = [...sdp.matchAll(/a=rtpmap:(\d+) (?:VP8|VP9|H264|AV1)\/90000\r\n/g)]; for (const [linha, n] of v) { const x = 'x-google-start-bitrate=2500'; sdp = sdp.includes('a=fmtp:' + n + ' ') ? sdp.replace('a=fmtp:' + n + ' ', 'a=fmtp:' + n + ' ' + x + ';') : sdp.replace(linha, linha + 'a=fmtp:' + n + ' ' + x + '\r\n'); } return sdp;
}
const juntaGelo = pc => new Promise(ok => { const fim = () => { clearTimeout(t); ok(); }, t = setTimeout(fim, 1200); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') fim(); }); if (pc.iceGatheringState === 'complete') fim(); });

// ---------- dono da sala
function avisaSala(t, n = 240) { SALA.aviso = t; SALA.ate = n; }
function abreSala() {
  if (SALA.aberta) return copiaLink(); SALA.aberta = true; SALA.codigo = sorteiaCodigo(); Som.acorda(); Som.toca('poder'); avisaSala('ABRINDO A SALA...', 9999); ligaDono(true); setTimeout(() => new RTCPeerConnection().close(), 100);      // a primeira conexao prende a tela por uns segundos: que seja aqui, e nao no meio da luta
}
function ligaDono(nova) {
  const codigo = SALA.codigo; SALA.ws = ligaSinal(REDE.nome + codigo, m => { if (m.type === 'OFFER') recebeAmigo(m); }, () => { if (nova) { nova = false; copiaLink(); } }, () => {
    if (!SALA.aberta || SALA.codigo !== codigo) return; if (nova) avisaSala('SEM INTERNET? TENTANDO DE NOVO...', 9999); setTimeout(() => { if (SALA.aberta && SALA.codigo === codigo) ligaDono(nova); }, 3000); });      // quem ja entrou continua jogando
}
function fechaSala() { if (!SALA.aberta) return; SALA.aberta = false; if (SALA.ws) SALA.ws.close(); for (const d in SALA.amigos) perdeAmigo(d); avisaSala('SALA FECHADA'); Som.toca('vento'); }
function copiaLink() {
  const l = linkDaSala(), certo = () => avisaSala(soAqui() ? 'LINK COPIADO, MAS SÓ ABRE NESTE COMPUTADOR' : 'LINK COPIADO! MANDE PARA OS AMIGOS'), jeito = () => { const c = document.createElement('textarea'); c.value = l; document.body.append(c); c.select(); const ok = document.execCommand('copy'); c.remove(); ok ? certo() : mostraLink(l); };
  if (navigator.clipboard) navigator.clipboard.writeText(l).then(certo, jeito); else jeito();
}
function mostraLink(l) {      // o navegador nao deixou copiar: o link fica na tela, ja marcado
  const c = document.createElement('input'); c.readOnly = true; c.value = l; c.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);width:min(90vw,640px);font:16px monospace;padding:8px;text-align:center'; document.body.append(c); c.select(); const tira = () => setTimeout(() => c.remove()); c.addEventListener('blur', tira); setTimeout(tira, 30000); avisaSala('COPIE O LINK QUE APARECEU NO ALTO', 600);
}
function preparaImagem() {      // uma copia da tela, menor, so para mandar
  if (SALA.copia) return; const c = SALA.copia = document.createElement('canvas'); c.width = VW * 2; c.height = VH * 2; c.getContext('2d').drawImage(tela, 0, 0, c.width, c.height); SALA.video = c.captureStream(60).getVideoTracks()[0]; SALA.video.contentHint = 'motion';
  Som.acorda(); if (Som.ctx) { const s = Som.ctx.createMediaStreamDestination(); Som.vol.connect(s); SALA.som = s.stream.getAudioTracks()[0]; }
}
function mandaTela() { if (temAmigo()) SALA.copia.getContext('2d').drawImage(tela, 0, 0, SALA.copia.width, SALA.copia.height); }
const noJogo = d => aparelhos().includes(d) || (J.cena === 'sala' && J.sala.vagas.some(v => v.d === d));
async function recebeAmigo(m) {
  const volta = o => SALA.ws && SALA.ws.readyState === 1 && SALA.ws.send(JSON.stringify({ dst: m.src, ...o })), d = ['r1', 'r2', 'r3'].find(k => !SALA.amigos[k] && !noJogo(k));
  if (!sdpDe(m)) return; const repetido = Object.values(SALA.amigos).find(a => a.src === m.src); if (repetido) { if (repetido.resposta) volta(repetido.resposta); return; }      // ele insistiu: e a mesma pessoa
  if (!d) return volta({ type: 'ANSWER', payload: { ...m.payload, sdp: { type: 'answer', sdp: sdpDe(m) }, label: 'cheia' } });
  const pc = new RTCPeerConnection({ iceServers: REDE.gelo }), A = SALA.amigos[d] = { pc, src: m.src, resposta: null, canal: null, antes: {}, visto: performance.now(), chamado: false }; preparaImagem();
  pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) perdeAmigo(d, A); };
  pc.ondatachannel = e => { A.canal = e.channel; A.canal.onmessage = x => ouveAmigo(d, A, x.data); A.canal.onclose = () => perdeAmigo(d, A); Som.toca('notifica'); };
  try {
    await pc.setRemoteDescription({ type: 'offer', sdp: comecaBoa(sdpDe(m)) }); const v = pc.addTrack(SALA.video, new MediaStream()); if (SALA.som) pc.addTrack(SALA.som, new MediaStream());      // imagem e som separados: um nao espera o outro
    await pc.setLocalDescription(await pc.createAnswer()); const q = v.getParameters(); if (q.encodings && q.encodings[0]) { q.encodings[0].maxBitrate = REDE.taxa; q.encodings[0].maxFramerate = 60; q.degradationPreference = 'maintain-framerate'; await v.setParameters(q).catch(() => {}); }
    await juntaGelo(pc); A.resposta = { type: 'ANSWER', payload: recado('answer', pc, m.payload.connectionId) }; volta(A.resposta);
  } catch (e) { console.warn('sala:', e); perdeAmigo(d, A); }
}
function ouveAmigo(d, A, txt) {      // so aceita os botoes do jogo
  A.visto = performance.now(); let m; try { m = JSON.parse(String(txt).slice(0, 400)); } catch { return; } if (!m || typeof m !== 'object') return;
  if (typeof m.p === 'number') { dizAmigo(A, { p: m.p }); return; } if (Array.isArray(m.b)) botoesDeLonge(d, A, m.b);
}
function botoesDeLonge(d, A, l) {
  const novo = {}, c = DISP[d]; for (const a of ACAO_ONLINE) if (l.includes(a)) novo[a] = true;
  for (const a in novo) if (!A.antes[a]) { if (a !== 'start' || J.cena !== 'jogo' || !(J.mesa || []).some(v => v.d === d)) c.aperta(a); if ((a === 'soco' || a === 'start') && !noJogo(d)) A.quer = true; }      // quem pausa a partida e o dono da sala
  A.antes = novo; c.teclado = { ...novo };
}
function dizAmigo(A, o) { if (A.canal && A.canal.readyState === 'open') A.canal.send(JSON.stringify(o)); }
function perdeAmigo(d, A = SALA.amigos[d]) { if (!A || SALA.amigos[d] !== A) return; delete SALA.amigos[d]; DISP[d].teclado = {}; DISP[d].limpa(); try { A.pc.close(); } catch { /* ja fechou */ } }
function saiDoGrupo(P) {      // o amigo foi embora: o heroi dele sai da luta, e a luta volta ao tamanho de quem ficou
  const k = J.grupo.indexOf(P), antes = [vidaGrupo(false), vidaGrupo(true)], fora = P.est === 'fora'; muda(P, 'fora'); soltaPreso(P); recolheArma(P); P.ags = []; P.bando = []; P.z = 0; if (!fora) flutua(PERS[P.pers].nome + ' SAIU', P.x, P.y, 60, '#c8b8d0', 90);
  J.mesa.splice(k, 1); J.grupo.splice(k, 1); for (const e of J.inimigos) if (e.hp > 0) { const v = vidaGrupo(!!e.chefe) / antes[+!!e.chefe]; e.hp *= v; e.hpMax *= v; }
  const resta = J.grupo.some(q => q.est !== 'fora'); J.ph = J.grupo.find(q => q.est !== 'fora') || J.grupo[0]; if (!J.entrando.length) soUmDeNovo(); if (!resta) { J.cena = 'fim'; J.t = 0; Som.musica(null); }
}
function passoSalaOnline() {
  if (SALA.ate > 0 && --SALA.ate === 0) SALA.aviso = ''; const agora = performance.now(), l = J.cena === 'jogo';
  for (const d in SALA.amigos) {
    const A = SALA.amigos[d]; if (agora - A.visto > 12000) { perdeAmigo(d); continue; } if (!A.canal) continue;
    if (J.cena === 'sala' && !noJogo(d) && !A.chamado && J.sala.vagas.length < 4) DISP[d].aperta('soco'); if (l && !noJogo(d) && (!A.chamado || A.quer) && vagasLivres() > 0) entraNaFila(d, quemJoga(d) || 't0');
    if (J.cena === 'sala' || l) A.chamado = true; A.quer = false; if (J.t % 20 === 0) dizAmigo(A, { e: { cena: J.cena, lugar: (J.mesa || []).findIndex(m => m.d === d) + 1, fila: J.entrando.some(v => v.d === d), vagas: vagasLivres(), parado: false } });
  }
  if (J.cena === 'sala') J.sala.vagas = J.sala.vagas.filter(v => !deLonge(v.d) || SALA.amigos[v.d]);
  if (l) for (const v of [...J.entrando]) if (deLonge(v.d) && !SALA.amigos[v.d]) saiDaFila(v);
  if (l && J.mesa && J.grupo && !J.resgate && !J.pedido && podeNascer()) { const k = J.mesa.findIndex(m => deLonge(m.d) && !SALA.amigos[m.d]); if (k >= 0 && J.mesa.length > 1) saiDoGrupo(J.grupo[k]); else if (k === 0) { J.mesa = J.grupo = null; delete J.ph.ctl; Entrada.limpa(); } }
}
document.addEventListener('visibilitychange', () => { if (!temAmigo()) return; if (document.hidden && J.cena === 'jogo') pausa(); for (const d in SALA.amigos) dizAmigo(SALA.amigos[d], { e: { parado: document.hidden } }); });      // aba escondida nao desenha: avisa quem esta esperando
const LINHA_ONLINE = { y: 13, h: 10 };
function linhaOnline() {      // no alto da tela JOGAR EM GRUPO
  const t = SALA.aviso || (SALA.aberta ? 'SALA ' + SALA.codigo + ' · O: COPIAR O LINK · F: FECHAR' : 'O: CHAMAR AMIGOS PELA INTERNET'); centro(t, LINHA_ONLINE.y + 1, SALA.aberta || J.t % 60 < 44 ? '#46ecff' : '#2a8ea0');
}
addEventListener('keydown', e => { if (J.cena !== 'sala' || e.repeat || MAPAS.t1[e.code] || MAPAS.t2[e.code]) return; if (e.code === 'KeyO') abreSala(); if (e.code === 'KeyF') fechaSala(); });
tela.addEventListener('click', e => { if (J.cena !== 'sala') return; const r = tela.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * VH; if (y >= LINHA_ONLINE.y - 2 && y < LINHA_ONLINE.y + LINHA_ONLINE.h) abreSala(); });

// ---------- quem entra pelo link
function vaiVisita() { J.cena = 'visita'; J.t = 0; }
function acabaVisita(texto) { const V = VISITA; if (V.ws) V.ws.close(); if (V.pc) V.pc.close(); if (V.video) V.video.remove(); clearTimeout(V.prazo); clearInterval(V.bate); Object.assign(V, { ws: null, pc: null, canal: null, video: null, audio: null, fase: 'caiu', texto, ultimo: '', estado: {}, voce: 0 }); }
async function entraVisita() {
  const V = VISITA; Object.assign(V, { fase: 'ligando', texto: '' }); const pc = V.pc = new RTCPeerConnection({ iceServers: REDE.gelo }), meu = f => (...a) => { if (V.pc === pc) f(...a); };
  V.video = document.createElement('video'); Object.assign(V.video, { muted: true, autoplay: true, playsInline: true }); V.video.style.cssText = 'position:fixed;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(V.video); V.audio = new Audio(); V.audio.autoplay = true;
  for (const k of ['video', 'audio']) pc.addTransceiver(k, { direction: 'recvonly' });
  pc.ontrack = meu(e => { if ('jitterBufferTarget' in e.receiver) e.receiver.jitterBufferTarget = 0; const m = e.track.kind === 'video' ? V.video : V.audio; m.srcObject = new MediaStream([e.track]); m.play().catch(() => {}); });
  pc.onconnectionstatechange = meu(() => { if (pc.connectionState === 'failed') acabaVisita(V.fase === 'dentro' ? 'A CONEXÃO CAIU' : 'A REDE BLOQUEOU A CONEXÃO DIRETA'); });
  const c = V.canal = pc.createDataChannel('botoes'); c.onopen = meu(() => { clearTimeout(V.prazo); V.fase = 'dentro'; if (V.ws) V.ws.close(); V.bate = setInterval(() => { mandaBotoes(true); c.readyState === 'open' && c.send(JSON.stringify({ p: performance.now() })); }, 1000); });
  c.onclose = meu(() => acabaVisita('A SALA FOI FECHADA')); c.onmessage = meu(e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.p) V.ms = Math.round(performance.now() - m.p); if (m.e) { const era = V.estado.lugar; V.estado = { ...V.estado, ...m.e }; if (V.estado.lugar && V.estado.lugar !== era) V.voce = 260; } });
  V.prazo = setTimeout(meu(() => acabaVisita('NÃO ACHEI ESSA SALA')), 20000);
  try { await pc.setLocalDescription(await pc.createOffer()); await juntaGelo(pc); } catch (e) { console.warn('visita:', e); return acabaVisita('NÃO DEU PARA CONECTAR'); }
  if (V.pc !== pc) return; const pedido = recado('offer', pc, 'dc_' + sorteiaCodigo()), pede = () => { if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'OFFER', dst: REDE.nome + V.codigo, payload: pedido })); }; let vezes = 0;      // o dono pode demorar a responder: insiste antes de desistir
  const ws = V.ws = ligaSinal(REDE.nome + 'v-' + sorteiaCodigo(12), meu(m => { if (m.type === 'EXPIRE') { if (pc.signalingState !== 'have-local-offer') return; if (++vezes > 3) return acabaVisita('NÃO ACHEI ESSA SALA'); setTimeout(meu(() => { if (pc.signalingState === 'have-local-offer') pede(); }), 1500); return; } if (pc.signalingState !== 'have-local-offer') return; if (m.type !== 'ANSWER' || !sdpDe(m)) return; if (m.payload.label === 'cheia') return acabaVisita('A SALA ESTÁ CHEIA'); pc.setRemoteDescription({ type: 'answer', sdp: sdpDe(m) }).catch(() => acabaVisita('NÃO DEU PARA CONECTAR')); }),
    () => pede(), meu(() => { if (V.fase === 'ligando' && pc.signalingState === 'have-local-offer') acabaVisita('SEM INTERNET?'); }));
}
function mandaBotoes(sempre) {
  const V = VISITA, l = new Set([...V.teclas].map(t => MAPAS.t0[t]).filter(a => ACAO_ONLINE.includes(a))); for (const a in V.pads) l.add(a); const s = JSON.stringify({ b: [...l] });
  if ((sempre || s !== V.ultimo) && V.canal && V.canal.readyState === 'open') { V.canal.send(s); V.ultimo = s; }
}
addEventListener('keydown', e => {
  const V = VISITA; if (J.cena !== 'visita') return; if (MAPAS.t0[e.code]) e.preventDefault(); if (e.repeat) return;
  if (V.fase === 'convite' || V.fase === 'caiu') { if (['Enter', 'NumpadEnter', 'Space', 'KeyJ'].includes(e.code)) entraVisita(); return; } if (MAPAS.t0[e.code] === 'mudo' && V.audio) V.audio.muted = !V.audio.muted; V.teclas.add(e.code); mandaBotoes();
});
addEventListener('keyup', e => { if (VISITA.teclas.delete(e.code)) mandaBotoes(); });
addEventListener('blur', () => { VISITA.teclas.clear(); mandaBotoes(); });
addEventListener('pagehide', () => { if (VISITA.pc) VISITA.pc.close(); for (const d in SALA.amigos) SALA.amigos[d].pc.close(); });
tela.addEventListener('click', () => { if (J.cena === 'visita' && ['convite', 'caiu'].includes(VISITA.fase)) entraVisita(); });
function passoVisita() {
  const V = VISITA; Entrada.limpa(); V.pads = Object.assign({}, ...fotoPads().map(p => botoes(p, MAPAS_PAD[0]))); if (V.voce > 0) V.voce--; if (V.fase === 'dentro') return mandaBotoes();
  const aperta = Object.keys(V.pads).some(a => ['soco', 'pulo', 'start'].includes(a)); if (aperta && !V.apertava && V.fase !== 'ligando') entraVisita(); V.apertava = aperta;
}
function desenhaVisita() {
  const V = VISITA, E = V.estado, pronto = V.fase === 'dentro' && V.video && V.video.readyState >= 2;
  if (pronto) {
    g.drawImage(V.video, 0, 0, VW, VH); const ms = V.ms + ' MS'; texto(ms, VW - 4 - larg(ms), VH - 9, V.ms < 90 ? '#8cf082' : V.ms < 180 ? '#ffd65a' : '#ff5a3c');
    if (E.parado) { ret(0, 0, VW, VH, 'rgba(16,8,30,.7)'); centro('ESPERANDO O DONO DA SALA VOLTAR', 100, '#ffd65a'); } else if (V.voce > 0) { const t = 'VOCÊ É O ' + E.lugar + 'P'; painel(132, 88, 120, 24); centro(t, 97, COR_VAGA[E.lugar - 1]); } else if (E.cena === 'jogo' && !E.lugar && !E.fila && J.t % 60 < 44) centro(E.vagas > 0 ? teclaDe('t1', 'soco') + ' OU START: ENTRAR NA LUTA' : 'A PARTIDA ESTÁ CHEIA', VH - 20, '#ffd65a');
    return;
  }
  desenhaCenario(700); ret(0, 0, VW, VH, 'rgba(16,8,30,.7)'); centro('CODE.EXE', 26, '#ffd65a', 3); centro('OS QUEBRADORES DE CÓDIGOS', 54, '#fff'); painel(72, 78, 240, 62); centro('SALA ' + V.codigo, 88, '#46ecff');
  centro(V.fase === 'convite' ? 'VOCÊ FOI CHAMADO PARA JOGAR!' : V.fase === 'caiu' ? V.texto : 'ENTRANDO' + '.'.repeat(1 + (J.t / 20 | 0) % 3), 104, V.fase === 'caiu' ? '#ff8a7a' : '#fff'); if (['convite', 'caiu'].includes(V.fase) && J.t % 60 < 44) centro(V.fase === 'caiu' ? 'ENTER OU CLIQUE: TENTAR DE NOVO' : 'ENTER OU CLIQUE: ENTRAR', 122, '#ffd65a');
  ajudaDe('t1').forEach((t, i) => texto(t, i % 2 ? 206 : 92, 152 + (i / 2 | 0) * 11, '#c8b8d0')); centro('CONTROLE DE VIDEOGAME TAMBÉM FUNCIONA', 194, '#8cf082');
}
