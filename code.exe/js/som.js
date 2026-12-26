// Efeitos e musica sintetizados na hora (nenhum arquivo de audio).
'use strict';
const Som = {
  ctx: null, vol: null, saida: null, volM: null, volE: null, mudo: false, ruido: null, tema: null, passo: 0, prox: 0,
  acorda() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ctx = new C(); this.vol = this.ctx.createGain(); this.vol.gain.value = this.mudo ? 0 : .5;
      this.volM = this.ctx.createGain(); this.volE = this.ctx.createGain(); this.volM.connect(this.vol); this.volE.connect(this.vol); this.saida = this.volE; this.volumes();
      const comp = this.ctx.createDynamicsCompressor(); this.vol.connect(comp); comp.connect(this.ctx.destination);
      const b = this.ruido = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  volumes() { if (this.volM) { this.volM.gain.value = (OPC.musica / 5) ** 1.6; this.volE.gain.value = (OPC.efeitos / 5) ** 1.6; } },
  alterna() { this.mudo = !this.mudo; if (this.vol) this.vol.gain.value = this.mudo ? 0 : .5; },
  tom(tipo, f0, f1, dur, v = .2, t = 0) {
    if (!this.ctx) return; const c = this.ctx, i = t || c.currentTime, o = c.createOscillator(), a = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, i); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), i + dur);
    a.gain.setValueAtTime(v, i); a.gain.exponentialRampToValueAtTime(.001, i + dur);
    o.connect(a); a.connect(this.saida); o.start(i); o.stop(i + dur + .02);
  },
  chiado(dur, v = .2, corte = 2000, tipo = 'lowpass', t = 0, fim = 0) {
    if (!this.ctx) return; const c = this.ctx, i = t || c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain();
    s.buffer = this.ruido; f.type = tipo; f.frequency.setValueAtTime(corte, i); if (fim) f.frequency.exponentialRampToValueAtTime(fim, i + dur);
    a.gain.setValueAtTime(v, i); a.gain.exponentialRampToValueAtTime(.001, i + dur);
    s.connect(f); f.connect(a); a.connect(this.saida); s.start(i, Math.random() * .4); s.stop(i + dur + .02);
  },
  toca(n) {
    if (!this.ctx) return;
    const s = this;
    ({
      vento() { s.chiado(.1, .12, 1400, 'bandpass', 0, 500); },
      soco() { s.chiado(.07, .4, 1800); s.tom('square', 190, 60, .09, .22); },
      forte() { s.chiado(.16, .5, 1100); s.tom('square', 150, 34, .2, .3); s.tom('triangle', 900, 200, .1, .15); },
      metal() { s.tom('square', 720, 540, .07, .1); s.tom('triangle', 1310, 900, .12, .1); },
      pulo() { s.tom('square', 200, 420, .12, .09); },
      crocs() { s.chiado(.2, .15, 900, 'bandpass', 0, 2600); s.tom('triangle', 300, 620, .16, .12); },
      pega() { s.tom('triangle', 500, 760, .07, .14); },
      oculos() { s.tom('triangle', 1500, 2400, .09, .12); s.tom('sawtooth', 120, 900, .3, .07); },
      laser() { s.tom('sawtooth', 1500, 160, .5, .2); s.tom('square', 760, 90, .5, .12); s.chiado(.45, .12, 5000, 'highpass'); },
      assobio() { s.tom('sine', 1500, 2600, .16, .2); s.tom('sine', 2600, 1700, .22, .2, s.ctx.currentTime + .18); },
      motor() { s.tom('sawtooth', 86, 64, .1, .13); s.tom('square', 43, 36, .1, .1); },
      derrapa() { s.chiado(.3, .22, 2600, 'bandpass', 0, 1300); },
      agarra() { s.chiado(.09, .4, 700); s.tom('square', 120, 80, .1, .2); },
      rola() { s.chiado(.5, .3, 320); s.tom('triangle', 90, 60, .4, .3); },
      foguete() { s.chiado(.5, .4, 900, 'bandpass', 0, 3200); s.tom('sawtooth', 110, 420, .4, .16); },
      tecla() { s.tom('square', 1700 + Math.random() * 900, 1200, .025, .07); s.chiado(.02, .12, 5000, 'highpass'); },
      carrega() { s.tom('sine', 220, 980, .26, .1); s.tom('triangle', 440, 1500, .24, .05); },
      energia() { s.tom('sawtooth', 900, 160, .22, .1); s.tom('sine', 1400, 300, .26, .1); },
      agente() { const f = 700 + Math.random() * 500; s.tom('square', f, f * 1.5, .05, .06); s.tom('triangle', f * 1.5, f * 1.2, .07, .08, s.ctx.currentTime + .05); },
      lag() { s.tom('square', 1400, 90, .12, .14); s.tom('sawtooth', 200, 1800, .1, .08); s.chiado(.1, .2, 3000, 'bandpass'); },
      hack() { const t = s.ctx.currentTime; [330, 660, 495, 990, 1320].forEach((f, i) => s.tom('square', f, f * 1.02, .06, .11, t + i * .045)); },
      tiro() { s.tom('square', 900, 220, .16, .1); },
      explode() { s.chiado(.45, .6, 1500, 'lowpass', 0, 90); s.tom('triangle', 120, 28, .4, .4); },
      grande() { s.chiado(1.1, .8, 1200, 'lowpass', 0, 50); s.tom('triangle', 90, 22, .9, .6); },
      tremor() { s.tom('triangle', 80, 26, .4, .7); s.chiado(.3, .35, 400); },
      dor() { s.tom('sawtooth', 260, 110, .16, .16); s.chiado(.08, .3, 900); },
      item() { const t = s.ctx.currentTime; [523, 659, 784].forEach((f, i) => s.tom('square', f, f, .1, .1, t + i * .06)); },
      poder() { const t = s.ctx.currentTime; [392, 523, 659, 784, 1047].forEach((f, i) => s.tom('square', f, f, .22, .12, t + i * .09)); },
      alarme() { const t = s.ctx.currentTime; for (let i = 0; i < 4; i++) s.tom('sawtooth', 440, 330, .34, .13, t + i * .4); },
      vai() { const t = s.ctx.currentTime; s.tom('square', 880, 880, .08, .1, t); s.tom('square', 1175, 1175, .14, .1, t + .1); },
      like() { const t = s.ctx.currentTime; s.tom('sine', 880, 900, .08, .16, t); s.tom('sine', 1320, 1340, .16, .16, t + .07); },
      notifica() { s.tom('sine', 1100 + Math.random() * 500, 1500, .06, .09); },
      agua() { s.chiado(.34, .42, 700, 'bandpass', 0, 2400); s.chiado(.22, .3, 3200, 'lowpass', s.ctx.currentTime + .06, 500); s.tom('sine', 260, 90, .16, .2); },
      apito() { const t = s.ctx.currentTime; for (const k of [0, .13]) { s.tom('square', 2350, 2300, .09, .05, t + k); s.tom('sine', 2480, 2420, .09, .09, t + k); } },
      corrente() { const t = s.ctx.currentTime; for (let i = 0; i < 3; i++) s.chiado(.02, .12, 5200, 'highpass', t + i * .03); },
      ventania() { s.chiado(.8, .4, 500, 'bandpass', 0, 1500); s.chiado(.6, .2, 1800, 'bandpass', 0, 600); },
      sino() { const t = s.ctx.currentTime; for (const [f, k] of [[1568, 0], [2093, .1], [1568, .2]]) { s.tom('triangle', f, f * .99, .3, .14, t + k); s.tom('sine', f * 2.4, f * 2.3, .2, .05, t + k); } },
      flash() { s.chiado(.05, .4, 6000, 'highpass'); s.tom('square', 2200, 300, .05, .12); s.tom('sine', 2600, 4200, .5, .04, s.ctx.currentTime + .08); },
      grito() { s.tom('sawtooth', 320, 520, .22, .18); s.tom('square', 480, 300, .26, .1); s.chiado(.24, .3, 1500, 'bandpass', 0, 2600); },
      batida() { s.tom('triangle', 130, 46, .14, .4); s.chiado(.05, .14, 7000, 'highpass', s.ctx.currentTime + .11); },
      nega() { s.tom('square', 150, 120, .12, .12); },
      panela() { s.chiado(.22, .16, 4200, 'bandpass', 0, 6200); s.tom('sine', 2100, 2500, .2, .07); },
      borbulha() { const t = s.ctx.currentTime; for (let i = 0; i < 3; i++) s.tom('sine', 160 + Math.random() * 160, 420, .07, .14, t + i * .06); },
      chama() { s.chiado(.26, .28, 700, 'bandpass', 0, 2200); s.chiado(.12, .1, 4200, 'highpass'); },
      chuvinha() { const t = s.ctx.currentTime; for (let i = 0; i < 6; i++) s.chiado(.03, .12, 6000, 'highpass', t + i * .05); },
      beijo() { s.tom('sine', 500, 1500, .09, .2); s.chiado(.03, .16, 3200, 'bandpass', s.ctx.currentTime + .07); },
      caneca() { const t = s.ctx.currentTime; s.tom('sine', 2300, 2100, .22, .12, t); s.tom('triangle', 3400, 3200, .12, .07, t + .01); s.chiado(.05, .12, 4200, 'bandpass', t); },
      grasna() { const t = s.ctx.currentTime; for (const [q, a, b] of [[0, 620, 380], [.13, 700, 330]]) { s.tom('sawtooth', a, b, .1, .16, t + q); s.chiado(.09, .14, 1500, 'bandpass', t + q); } },
      ole() { const t = s.ctx.currentTime; [392, 494, 587].forEach((f, i) => s.tom('sawtooth', f, f * 1.01, .16, .06, t + i * .06)); },
      surdo() { s.tom('sine', 150, 42, .16, .5); s.chiado(.02, .12, 3000); },
      caixa() { s.chiado(.07, .26, 2600, 'highpass'); s.tom('triangle', 260, 140, .05, .12); },
      sinte() { const t = s.ctx.currentTime; [440, 554, 659, 880].forEach((f, i) => s.tom('sawtooth', f, f, .07, .06, t + i * .04)); },
      sobe() { s.tom('sawtooth', 220, 1320, .4, .04); s.chiado(.4, .07, 800, 'bandpass', 0, 5000); },
      risca() { s.chiado(.06, .3, 900, 'bandpass', 0, 3600); s.chiado(.08, .3, 3600, 'bandpass', s.ctx.currentTime + .06, 700); },
      grave() { s.tom('sine', 110, 26, .5, .7); s.tom('sawtooth', 55, 30, .3, .16); s.chiado(.1, .2, 700); },
      gamba() { const t = s.ctx.currentTime; for (let i = 0; i < 3; i++) s.tom('sawtooth', 900 + i * 160, 1500, .05, .08, t + i * .06); },
      torcida() { s.chiado(1.1, .34, 700, 'bandpass', 0, 1300); s.chiado(.9, .16, 1500, 'bandpass', 0, 900); const t = s.ctx.currentTime; [196, 247, 294].forEach(f => s.tom('sawtooth', f, f * 1.06, .8, .03, t)); },
      vitoria() { const t = s.ctx.currentTime; [392, 392, 392, 523, 659, 587, 659, 784].forEach((f, i) => { s.tom('square', f, f, .24, .12, t + i * .16); s.tom('triangle', f / 2, f / 2, .24, .16, t + i * .16); }); },
    })[n]?.();
  },
  // ---- musica
  TEMAS: {
    rua: { bpm: 128, baixo: [40, 0, 40, 40, 0, 43, 0, 45, 40, 0, 40, 40, 0, 47, 45, 43], muda: [0, 0, 5, 3],
      solo: [64, 0, 0, 67, 0, 69, 0, 0, 71, 0, 69, 67, 0, 64, 0, 62, 64, 0, 0, 0, 0, 0, 62, 64, 67, 0, 0, 64, 0, 0, 0, 0] },
    ponte: { bpm: 138, baixo: [36, 0, 36, 0, 39, 0, 36, 36, 0, 36, 0, 43, 0, 41, 39, 0], muda: [0, 3, 5, -2],
      solo: [60, 0, 63, 0, 0, 67, 0, 0, 70, 0, 67, 0, 63, 0, 0, 0, 72, 0, 0, 70, 0, 67, 0, 65, 63, 0, 65, 0, 60, 0, 0, 0] },
    praia: { bpm: 118, baixo: [45, 0, 0, 45, 0, 45, 52, 0, 45, 0, 0, 45, 0, 48, 50, 0], muda: [0, 5, 3, -2],
      solo: [69, 0, 72, 0, 76, 0, 0, 74, 72, 0, 0, 69, 0, 0, 67, 0, 69, 0, 0, 0, 76, 0, 79, 0, 76, 0, 74, 72, 0, 0, 0, 0] },
    mata: { bpm: 108, baixo: [38, 0, 0, 38, 0, 0, 41, 0, 38, 0, 0, 45, 0, 44, 0, 0], muda: [0, 0, 1, 3],
      solo: [62, 0, 0, 0, 65, 0, 0, 0, 68, 0, 0, 67, 0, 0, 0, 0, 74, 0, 0, 72, 0, 0, 68, 0, 65, 0, 0, 0, 0, 0, 0, 0] },
    porto: { bpm: 146, baixo: [40, 40, 0, 40, 0, 40, 46, 0, 40, 40, 0, 40, 47, 0, 46, 43], muda: [0, 3, 5, 6],
      solo: [64, 0, 67, 0, 70, 0, 71, 0, 0, 0, 70, 0, 67, 0, 0, 0, 76, 0, 74, 0, 71, 0, 70, 0, 67, 0, 64, 0, 0, 0, 0, 0] },
    final: { bpm: 168, baixo: [33, 33, 45, 33, 33, 44, 33, 33, 36, 36, 48, 36, 35, 35, 47, 35], muda: [0, 0, 3, 1],
      solo: [69, 0, 0, 72, 0, 0, 76, 0, 75, 0, 72, 0, 69, 0, 68, 0, 81, 0, 0, 80, 0, 0, 76, 0, 77, 0, 76, 0, 72, 0, 0, 0] },
    chefe: { bpm: 156, baixo: [38, 38, 0, 38, 41, 0, 38, 0, 38, 38, 0, 38, 44, 43, 41, 0], muda: [0, 0, 1, -2],
      solo: [62, 0, 65, 0, 68, 0, 65, 0, 62, 0, 61, 0, 62, 0, 0, 0, 74, 0, 73, 0, 70, 0, 68, 0, 65, 0, 68, 0, 62, 0, 0, 0] },
  },
  musica(n) { if (this.tema !== n) { this.tema = n; this.passo = 0; this.prox = 0; } },
  quadro() {
    if (!this.ctx || !this.tema || this.ctx.state !== 'running') return;
    const m = this.TEMAS[this.tema], dur = 60 / m.bpm / 4, agora = this.ctx.currentTime;
    if (this.prox < agora - .3) this.prox = agora + .05;
    this.saida = this.volM;
    while (this.prox < agora + .12) {
      const p = this.passo, i = p % 16, comp = p / 16 | 0, tr = m.muda[(comp >> 1) % 4], t = this.prox, hz = n => 440 * 2 ** ((n - 69) / 12);
      if (m.baixo[i]) this.tom('sawtooth', hz(m.baixo[i] + tr), hz(m.baixo[i] + tr), dur * 1.5, .1, t);
      if (m.bumbo ? m.bumbo.includes(i) : i % 8 === 0 || (i === 10 && comp % 2)) this.tom('triangle', 130, 36, .14, .34, t);
      if (m.sino && m.sino.includes(i)) { this.tom('square', 1180, 1120, .05, .05, t); this.tom('triangle', 1770, 1700, .08, .08, t); }      // batida de lata do brega funk
      if (m.caixa ? m.caixa.includes(i) : i % 8 === 4) { this.chiado(.12, .16, 1700, 'highpass', t); this.tom('triangle', 220, 120, .07, .12, t); }
      if (i % 2 === 0) this.chiado(.03, .05, 7000, 'highpass', t);
      const sl = m.solo[p % 32];
      if (sl && (m.direto || comp % 8 >= 2)) this.tom('square', hz(sl + tr), hz(sl + tr), dur * 2.2, .045, t);
      if (i % 4 === 2 && comp % 8 >= 4) [0, 7, 12].forEach(k => this.tom('square', hz(m.baixo[0] + 12 + tr + k), hz(m.baixo[0] + 12 + tr + k), dur, .022, t));
      this.passo++; this.prox += dur;
    }
    this.saida = this.volE;
  },
};
