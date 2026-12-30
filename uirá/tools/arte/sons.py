"""Trilha e efeitos originais, sintetizados aqui mesmo (numpy). python sons.py"""
import numpy as np, wave
from scipy.signal import butter, sosfilt, fftconvolve
from pathlib import Path
SR = 32000; D = Path(__file__).resolve().parents[2] / 'assets/audio'; R = np.random.default_rng(7)
T = lambda s: np.arange(int(s * SR)) / SR
def filt(x, f, tipo='low', o=2): return sosfilt(butter(o, f, tipo, fs=SR, output='sos'), x, axis=0)
def ru(s): return R.standard_normal(int(s * SR))
def env(n, a, d, c=4.): t = np.arange(n) / SR; return np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) * c / d)
def chirp(f0, f1, s, k=1.): t = T(s); f = f0 * (f1 / f0) ** ((t / s) ** k); return np.sin(2 * np.pi * np.cumsum(f) / SR)
_ir = {}
def sala(x, s=1.6, m=.3):
    if s not in _ir: n = int(s * SR); e = np.exp(-np.arange(n) / SR * 6.9 / s)[:, None]; _ir[s] = filt(R.standard_normal((n, 2)) * e, 3800) ; _ir[s] /= np.sqrt((_ir[s] ** 2).sum(0))
    x = x if x.ndim == 2 else np.stack([x, x], 1); w = np.stack([fftconvolve(x[:, c], _ir[s][:, c]) for c in (0, 1)], 1); o = np.zeros_like(w); o[:len(x)] = x; return o + w * m
def grava(n, x, pico=.8):
    x = np.asarray(x); x = x / (np.abs(x).max() + 1e-9) * pico; w = wave.open(str(D / f'{n}.wav'), 'wb'); w.setnchannels(1 if x.ndim == 1 else 2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
def soma(*xs): n = max(map(len, xs)); o = np.zeros(n); [o.__setitem__(slice(0, len(x)), o[:len(x)] + x) for x in xs]; return o
def atraso(x, s): return np.concatenate([np.zeros(int(s * SR)), x])
def sopro(s, f0, f1, a=.03): x = ru(s); n = len(x); o = np.zeros(n); k = 12; b = n // k + 1
def whoosh(s, f, a): x = filt(filt(ru(s), f * 2.2), f * .6, 'high'); n = len(x); t = np.linspace(0, 1, n); return x * np.sin(np.pi * t ** a) ** 2
def metal(fs, s, d): t = T(s); return sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (4 + i * 1.6) / d) / (1 + i * .5) for i, f in enumerate(fs))
def baque(f, s, d): return chirp(f * 2.6, f, s, .3) * env(int(s * SR), .002, d)
def efeitos():
    g = grava
    g('lanca', soma(whoosh(.22, 2600, .6), whoosh(.16, 900, .5) * .7)); g('corte', soma(whoosh(.3, 1700, .8), whoosh(.24, 700, .7) * .8))
    g('acerto', soma(baque(95, .22, .12), filt(ru(.12), 2600) * env(int(.12 * SR), .001, .05) * .8, filt(ru(.05), 3000, 'high') * env(int(.05 * SR), .001, .02) * .4))
    g('critico', sala(soma(baque(62, .5, .3) * 1.3, filt(ru(.3), 1800) * env(int(.3 * SR), .001, .12), metal([740, 1130, 1790], .6, .5) * .35), .9, .25))
    g('aparo', sala(soma(metal([1230, 1870, 2710, 3650, 5100], .9, .9), filt(ru(.05), 4000, 'high') * env(int(.05 * SR), .001, .02) * 1.5, baque(140, .2, .1) * .7), 1.2, .3))
    g('defesa', soma(baque(150, .2, .1), metal([410, 655, 980], .3, .3) * .5, filt(ru(.08), 1800) * env(int(.08 * SR), .001, .04)))
    g('quebra', sala(soma(baque(50, .6, .4) * 1.4, *[atraso(filt(ru(.09), 2400) * env(int(.09 * SR), .001, .04), i * .035) * .7 for i in range(5)], metal([520, 830, 1310], .7, .6) * .4), 1., .3))
    g('dor', soma(baque(80, .25, .14) * 1.2, filt(ru(.18), 1100) * env(int(.18 * SR), .003, .08), np.sign(chirp(190, 105, .22)) * env(int(.22 * SR), .01, .12) * .14)); g('morte', sala(soma(chirp(220, 48, 1.6, .6) * env(int(1.6 * SR), .01, 1.) , baque(42, 1., .7)), 2.4, .6))
    g('esquiva', whoosh(.26, 1000, .7)); g('passo', sala(soma(whoosh(.4, 2200, .5), chirp(300, 1500, .3) * env(int(.3 * SR), .05, .2) * .4, metal([880, 1320, 1980], .6, .5) * .25), 1.2, .5))
    g('pulo', soma(whoosh(.16, 800, .5), chirp(150, 280, .1) * env(int(.1 * SR), .005, .06) * .2)); g('aterrissa', soma(baque(70, .16, .08), filt(ru(.14), 900) * env(int(.14 * SR), .002, .06))); g('passos', soma(filt(ru(.09), 1300) * env(int(.09 * SR), .002, .035), baque(95, .07, .04) * .5), .5)
    g('cura', sala(soma(*[atraso(metal([f, f * 2.01], .8, .9), i * .09) * .5 for i, f in enumerate((392, 494, 587, 784))]), 1.6, .5), .6); g('nega', soma(np.sign(chirp(150, 120, .14)) * env(int(.14 * SR), .003, .08) * .4), .3)
    g('carregado', sala(metal([1046, 1568, 2093], .6, .5), 1., .4), .5); g('perfura', sala(soma(whoosh(.5, 2800, .4), chirp(900, 240, .45) * env(int(.45 * SR), .005, .3) * .5), 1.2, .4))
    g('alerta', soma(chirp(520, 760, .12) * env(int(.12 * SR), .005, .08), atraso(chirp(760, 980, .1) * env(int(.1 * SR), .005, .06), .07)), .45); g('bote', soma(whoosh(.24, 1100, .6), np.sign(chirp(170, 90, .2)) * env(int(.2 * SR), .01, .1) * .2))
    def ronco(s, f0, f1, am): t = T(s); x = np.sign(chirp(f0, f1, s, .7)) * (.6 + .4 * np.sin(2 * np.pi * am * t)) + ru(s) * .5; return filt(filt(x, 1300), 70, 'high') * np.sin(np.pi * np.linspace(0, 1, len(x)) ** .55) ** 1.2
    g('rosna', ronco(.55, 105, 72, 31)); g('rugido', sala(soma(ronco(1.5, 190, 74, 27), ronco(1.5, 285, 104, 23) * .6, filt(ru(1.5), 2600) * np.sin(np.pi * np.linspace(0, 1, int(1.5 * SR))) * .25), 2., .5)); g('morre_inimigo', sala(soma(ronco(.5, 210, 60, 38) * .7, *[atraso(filt(ru(.07), 2000) * env(int(.07 * SR), .001, .03), .1 + i * .06) * .5 for i in range(5)]), 1., .3))
    g('garra', soma(whoosh(.2, 3000, .5), atraso(whoosh(.18, 2300, .5), .03))); g('investida', soma(whoosh(.5, 1100, .4) * 1.2, ronco(.4, 260, 150, 30) * .4)); g('impacto', sala(soma(baque(40, .7, .4) * 1.5, filt(ru(.4), 800) * env(int(.4 * SR), .002, .16)), .8, .25)); g('raiz', soma(*[atraso(filt(ru(.12), 1600 + 200 * i) * env(int(.12 * SR), .002, .05), i * .03) for i in range(6)], baque(60, .3, .15)))
    g('clone', sala(soma(chirp(1200, 300, .5, .5) * env(int(.5 * SR), .02, .3) * .4, whoosh(.5, 1900, 1.2)), 1.5, .6)); t = T(1.3); vib = 2 * np.pi * np.cumsum(np.interp(t, [0, .3, .55, .7, 1.3], [1100, 1750, 1500, 2100, 1250]) * (1 + .012 * np.sin(2 * np.pi * 7 * t))) / SR; g('assobio', sala((np.sin(vib) + filt(ru(1.3), 2500, 'high') * .06) * np.sin(np.pi * t / 1.3) ** .6, 2.6, .9), .5)
    g('purifica', sala(soma(*[atraso(metal([f, f * 1.5, f * 2], 2.6, 3), i * .16) * .4 for i, f in enumerate((196, 294, 392, 494, 587, 784))]), 3., .8)); g('poder', sala(soma(*[atraso(metal([f, f * 2], 1.6, 2), i * .1) * .5 for i, f in enumerate((220, 330, 440, 554, 660, 880))], chirp(90, 360, 1.1) * env(int(1.1 * SR), .7, .5) * .3), 2.2, .6), .7)
    g('santuario', sala(soma(*[atraso(metal([f, f * 2.005, f * 3.01], 2., 2.6), i * .22) * .5 for i, f in enumerate((294, 440, 587))]), 2.8, .7), .6); g('bau', sala(soma(filt(ru(.25), 700) * env(int(.25 * SR), .05, .1), atraso(metal([660, 990, 1320], .9, 1), .2) * .5), 1.2, .4)); g('alavanca', soma(*[atraso(soma(baque(110, .1, .05), filt(ru(.06), 2200) * env(int(.06 * SR), .001, .02)), i * .11) for i in range(3)])); g('segredo', sala(soma(*[atraso(metal([f], .9, 1.2), i * .13) * .6 for i, f in enumerate((587, 698, 880, 1175))]), 2., .6), .5); g('essencia', sala(soma(*[atraso(metal([f], .5, .7), i * .05) * .5 for i, f in enumerate((784, 988, 1175, 1568))]), 1.4, .5), .55)
    g('menu', metal([660, 1320], .08, .15), .35); g('confirma', soma(metal([523, 1046], .2, .3), atraso(metal([784, 1568], .25, .3), .06)), .45); g('voz', np.sign(chirp(330, 300, .045)) * env(int(.045 * SR), .004, .03), .3)
def efeitos2():
    g = grava
    g('onda', sala(soma(whoosh(1., 900, .6) * 1.2, whoosh(.8, 2400, .9) * .5, baque(55, .4, .25) * .6), 1.4, .35)); g('tiro', soma(chirp(880, 260, .22, .5) * env(int(.22 * SR), .003, .12) * .6, whoosh(.2, 2400, .5) * .6), .6)
    t = T(.7); g('choque', soma(filt(ru(.7) * (np.sin(2 * np.pi * 61 * t) > .2) * (np.sin(2 * np.pi * 13 * t) > -.4), 1800, 'high') * env(len(t), .004, .35), chirp(140, 90, .5) * env(int(.5 * SR), .005, .25) * .5), .6)
    g('fogo', soma(filt(whoosh(.7, 700, .4), 1600) * 1.4, filt(ru(.7), 3200, 'high') * (R.random(int(.7 * SR)) > .985) * 1.2, baque(70, .3, .18) * .5))
    g('explosao', sala(soma(baque(36, 1.1, .6) * 1.5, filt(ru(.9), 700) * env(int(.9 * SR), .003, .4) * 1.3, *[atraso(filt(ru(.08), 2600) * env(int(.08 * SR), .001, .04), .15 + i * .07) * .4 for i in range(6)]), 1.5, .4))
    d = 2.6; t = T(d); v = 0
    for k, (m, a) in enumerate(((74, 0), (77, .12), (81, .24))): f = 440 * 2 ** ((m - 69) / 12) * (1 + .009 * np.sin(2 * np.pi * 5.4 * t + k)) * (1 + .03 * np.sin(np.pi * t / d)); p = 2 * np.pi * np.cumsum(f) / SR; v = v + (np.sin(p) + .35 * np.sin(2 * p) + .16 * np.sin(3 * p)) * np.clip((t - a) / .3, 0, 1) * np.clip((d - t) / .6, 0, 1) / (1 + k * .5)
    g('canto', sala(v + filt(ru(d), [1800, 4200], 'band') * .05, 3., .9), .6)
# ---------------------------------------------------------------- musica (modo dorio/frigio sobre re, percussao de tambor e chocalho)
N = lambda m: 440 * 2 ** ((m - 69) / 12)
class Faixa:
    def __init__(s, seg): s.n = int(seg * SR); s.b = np.zeros((s.n, 2)); s.v = np.zeros((s.n, 2))
    def poe(s, t, x, vol=1., pan=0., rev=.3):
        i = int(t * SR) % s.n; x = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1) * vol
        while len(x): k = min(len(x), s.n - i); s.b[i:i + k] += x[:k]; s.v[i:i + k] += x[:k] * rev; x = x[k:]; i = 0      # da a volta: ciclo sem emenda
    def fim(s, nome, sr=2.6, pico=.62):
        ir = sala(np.eye(1)[0] * 0 + 1, sr, 0) if False else None; sala(np.zeros(10), sr); h = _ir[sr]; w = np.stack([np.fft.irfft(np.fft.rfft(s.v[:, c]) * np.fft.rfft(np.concatenate([h[:, c], np.zeros(max(0, s.n - len(h)))])[:s.n]), s.n) for c in (0, 1)], 1); x = s.b + w; grava(nome, np.tanh(x / (np.abs(x).max() + 1e-9) * 1.5), pico)
def flauta(m, d, sop=.05): t = T(d); f = N(m) * (1 + .006 * np.sin(2 * np.pi * 5.1 * t) * np.minimum(t / .4, 1)); p = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(t / .09, 1) * np.minimum((d - t) / .18, 1); return (np.sin(p) + .22 * np.sin(2 * p) + .07 * np.sin(3 * p) + filt(ru(d), [N(m) * .9, min(N(m) * 2.2, 15000)], 'band') * sop * 3) * np.clip(e, 0, 1)
def cordas(m, d, a=.8): t = T(d); x = sum(filt(((N(m) * k * t + i * .37) % 1) * 2 - 1, 900) for i, k in enumerate((1, 1.004, .996))); return x * np.clip(np.minimum(t / a, (d - t) / a), 0, 1) * .33
def dedilha(m, d=1.4): t = T(d); return sum(np.sin(2 * np.pi * N(m) * k * t) * np.exp(-t * (2.4 + k * 1.7)) / k for k in (1, 2, 3, 4, 5))
def tambor(f=62, d=.5): return soma(baque(f, d, d * .6), filt(ru(.05), 900) * env(int(.05 * SR), .001, .02) * .6)
def chocalho(d=.09): return filt(ru(d), 5200, 'high') * env(int(d * SR), .012, .03)
def madeira(m=79): return metal([N(m), N(m) * 2.7], .12, .12)
def mindu():
    bpm = 72; q = 60 / bpm; f = Faixa(q * 64)
    for c, (b, ac) in enumerate([(38, (50, 57, 65)), (38, (50, 57, 64)), (34, (53, 58, 65)), (36, (52, 55, 64)), (38, (50, 57, 65)), (43, (50, 58, 62)), (34, (53, 58, 65)), (33, (49, 57, 64))]):
        t = c * q * 8; f.poe(t, cordas(b, q * 8.6, 1.5), .34); [f.poe(t, cordas(m, q * 8.6, 2.), .10, (i - 1) * .5, .6) for i, m in enumerate(ac)]
        for k in range(16):
            if k % 16 in (0, 3, 6, 10, 13): f.poe(t + k * q / 2, dedilha((ac + (ac[0] + 12,))[(k * 3 + c) % 4]), .13, .4 * (-1) ** k, .5)
        for k, v in ((0, .5), (3, .22), (4, .34)): f.poe(t + k * q, tambor(58), v, 0, .4)
        for k in range(8): f.poe(t + (k + .5) * q, chocalho(), .05, .5, .3)
    for t, m, d in ((8, 74, 3), (11, 72, 1), (12, 69, 4), (24, 77, 2), (26, 76, 1), (27, 74, 1), (28, 72, 2), (30, 69, 3), (40, 74, 2), (42, 77, 2), (44, 79, 1.5), (45.5, 77, .5), (46, 74, 4), (56, 73, 2), (58, 76, 2), (60, 74, 4)): f.poe(t * q, flauta(m, d * q), .15, -.3, .9)
    f.fim('mus_mindu', 3.2)
def calma():
    q = 60 / 60; f = Faixa(q * 32)
    for c, (b, ac) in enumerate([(38, (50, 57, 62, 65)), (34, (50, 58, 62, 65)), (41, (53, 57, 60, 69)), (36, (52, 55, 60, 67))]):
        t = c * 8 * q; f.poe(t, cordas(b, 8.8 * q, 2.2), .28); [f.poe(t, cordas(m, 8.8 * q, 2.5), .1, (i - 1.5) * .4, .7) for i, m in enumerate(ac)]
        for k in range(8): f.poe(t + k * q, dedilha(ac[(0, 2, 1, 3, 2, 1, 3, 2)[k]] + 12, 2.2), .12, .3 * (-1) ** k, .7)
    for t, m, d in ((4, 74, 2), (6, 77, 2), (8, 79, 3), (11, 77, 1), (12, 74, 4), (20, 72, 2), (22, 74, 1), (23, 76, 1), (24, 72, 3), (28, 69, 4)): f.poe(t * q, flauta(m, d * q), .15, -.25, 1.)
    f.fim('mus_calma', 3.8, .55)
def regiao(nome, bpm, acordes, mel, instr, rev=3.2):
    """Tema de regiao: base de cordas, um instrumento que caminha, percussao propria e melodia na flauta. Dois ciclos de oito compassos."""
    q = 60 / bpm; f = Faixa(q * 64); A = np.random.default_rng(len(nome) * 7 + bpm)
    for c, (b, ac) in enumerate(acordes):
        t = c * q * 8; f.poe(t, cordas(b, q * 8.6, 1.5), .32); [f.poe(t, cordas(m, q * 8.6, 2.), .09, (i - 1) * .5, .7) for i, m in enumerate(ac)]
        for k in range(16):
            n = (ac + (ac[0] + 12,))[(k * 3 + c) % 4]
            if instr == 'mata' and k in (0, 3, 6, 8, 11, 14): f.poe(t + k * q / 2, madeira(n + 12), .10, .5 * (-1) ** k, .6); f.poe(t + k * q / 2, dedilha(n), .09, -.2, .5)
            if instr == 'ferro': f.poe(t + k * q / 2, metal([N(n) * 2, N(n) * 5.4], .3, .16), .05 if k % 4 else .11, .4 * (-1) ** k, .5); (k % 4 == 2) and f.poe(t + k * q / 2, soma(metal([310, 517, 823], .25, .2), baque(120, .1, .05)), .16, .3, .5)
            if instr == 'agua': f.poe(t + k * q / 2, dedilha(ac[(0, 2, 1, 2)[k % 4]] + 12, 2.2), .11, .6 * np.sin(k), 1.); (k % 8 == 5) and f.poe(t + k * q / 2, chirp(700 + A.random() * 700, 1900, .07) * np.hanning(int(.07 * SR)), .10, A.uniform(-.7, .7), 1.6)
            if instr == 'salao' and k % 6 in (0, 2, 4): f.poe(t + k * q / 2, dedilha(b + 12 if k % 6 == 0 else ac[(k // 2) % 3] + 12, 1.6), .15 if k % 6 == 0 else .10, .3 * (-1) ** k, .9)
        for k, v in dict(mata=((0, .6), (1.5, .3), (3, .4), (4, .5), (5.5, .3), (7, .35)), ferro=((0, .7), (2, .4), (4, .7), (6, .4), (7, .3)), agua=((0, .35), (4.5, .2)), salao=((0, .35), (3, .25), (6, .25)))[instr]: f.poe(t + k * q, tambor(54 if instr != 'ferro' else 46), v, 0, .4)
        if instr in ('mata', 'ferro'): [f.poe(t + (k + .5) * q, chocalho(), .06, .5, .3) for k in range(8)]
    for t, m, d in mel: f.poe(t * q, flauta(m, d * q, .07), .15, -.3, 1.)
    f.fim('mus_' + nome, rev)
def regioes():
    regiao('ducke', 66, [(33, (45, 52, 60)), (33, (45, 53, 60)), (31, (43, 50, 58)), (33, (45, 52, 60)), (29, (45, 53, 57)), (31, (43, 50, 58)), (33, (45, 52, 60)), (28, (44, 52, 59))], ((8, 69, 3), (11, 72, 1), (12, 71, 1), (13, 69, 3), (24, 76, 2), (26, 74, 1), (27, 72, 1), (28, 69, 3), (40, 72, 1.5), (41.5, 74, .5), (42, 70, 2), (44, 69, 4), (56, 68, 2), (58, 71, 2), (60, 69, 4)), 'mata')
    regiao('distrito', 84, [(40, (47, 52, 55)), (40, (47, 52, 57)), (41, (48, 53, 57)), (40, (47, 52, 55)), (43, (50, 55, 58)), (41, (48, 53, 57)), (40, (47, 52, 55)), (39, (46, 51, 55))], ((8, 76, 2), (10, 77, 1), (11, 76, 1), (12, 74, 1), (13, 71, 3), (24, 79, 2), (26, 77, 1), (27, 76, 1), (28, 71, 3), (40, 77, 1), (41, 76, 1), (42, 72, 2), (44, 71, 4), (56, 75, 3), (59, 74, 1), (60, 71, 4)), 'ferro', 2.4)
    regiao('porto', 60, [(37, (49, 56, 64)), (33, (52, 57, 64)), (40, (47, 56, 63)), (35, (51, 54, 63)), (37, (49, 56, 64)), (42, (49, 57, 61)), (33, (52, 57, 64)), (32, (48, 56, 63))], ((4, 76, 3), (7, 75, 1), (8, 73, 4), (20, 80, 2), (22, 78, 1), (23, 76, 1), (24, 75, 4), (36, 73, 1), (37, 75, 1), (38, 76, 2), (40, 81, 3), (43, 80, 1), (44, 76, 4), (56, 72, 3), (59, 75, 1), (60, 73, 4)), 'agua', 3.8)
    regiao('ponta', 78, [(36, (48, 55, 63)), (41, (48, 53, 56)), (43, (47, 53, 59)), (36, (48, 55, 63)), (32, (48, 51, 56)), (41, (48, 53, 56)), (38, (48, 53, 56)), (43, (47, 53, 59))], ((6, 75, 2), (8, 72, 1), (9, 74, 1), (10, 75, 1), (11, 80, 3), (18, 79, 3), (24, 77, 1), (25, 75, 1), (26, 74, 1), (27, 72, 3), (38, 75, 2), (40, 77, 1), (41, 80, 1), (42, 84, 3), (48, 83, 3), (51, 80, 1), (56, 79, 2), (58, 77, 1), (59, 74, 1), (60, 72, 4)), 'salao', 3.4)
def chefe(nome, bpm, forte, tom=0, var=0):
    q = 60 / bpm; f = Faixa(q * 64); base = [x + tom for x in ([38, 38, 39, 36, 38, 38, 41, 37], [38, 38, 38, 39, 36, 36, 38, 37], [38, 41, 39, 38, 36, 34, 39, 37], [38, 34, 36, 37, 38, 41, 43, 37], [38, 43, 41, 38, 34, 39, 37, 38])[var]]
    for c, b in enumerate(base):
        t = c * q * 8
        for k in range(16):
            acc = k % 8 in (0, 3, 6); f.poe(t + k * q / 2, filt(np.sign(np.sin(2 * np.pi * N(b) * T(q * .42))) * env(int(q * .42 * SR), .004, .16), 620 if not forte else 900), .3 if acc else .17, 0, .15)
            if acc: f.poe(t + k * q / 2, tambor(50, .55), .75, 0, .25)
            if k % 8 in (4, 7): f.poe(t + k * q / 2, tambor(88, .28), .5, .2, .3)
            f.poe(t + k * q / 2, chocalho(), .13 if k % 2 else .07, .5, .2)
            if forte or k % 4 == 3: f.poe(t + (k + .5) * q / 2, madeira(79 + (k % 3) * 3), .1, -.5, .4)
        for m, v in ((b + 12, .16), (b + 19, .12), (b + 24, .1)): f.poe(t, cordas(m, q * 8.2, .3), v, .3, .5)
        f.poe(t + 7 * q, whoosh(q, 1500, 2.5), .1, 0, .5)
    mel = ((8, 74, 1), (9, 75, .5), (9.5, 74, .5), (10, 72, 1), (11, 74, 3), (16, 77, 1), (17, 75, 1), (18, 74, 1), (19, 72, .5), (19.5, 74, 3), (32, 81, 1), (33, 79, .5), (33.5, 77, .5), (34, 75, 1), (35, 74, 3), (40, 74, .5), (40.5, 75, .5), (41, 77, 1), (42, 79, 1), (43, 81, 3), (48, 82, 1), (49, 81, 1), (50, 77, 1), (51, 75, 1), (52, 74, 4), (56, 73, 2), (58, 75, 2), (60, 74, 4))
    if var: ordem = ((0, 16, 32, 48), (16, 0, 48, 32), (32, 16, 0, 48), (32, 48, 16, 0))[var - 1]; mel = tuple((ordem[int(t // 16)] + (t % 16 + (0, 0, 4, 2, 0)[var]) % 16, m + tom + (0, -12 if m > 78 else 0, 0, 0, 3 if m == 74 else 0)[var], min(d, 3)) for t, m, d in mel)
    for t, m, d in mel:
        f.poe(t * q, flauta(m, d * q, .1), .2, -.25, .6)
        if forte: f.poe(t * q, cordas(m - 12, d * q + .1, .08), .2, .35, .4)
    f.fim(nome, 1.8, .7)
def ambientes():
    s = 16; f = Faixa(s); t = T(s); v = filt(ru(s), 420) * (.6 + .4 * np.sin(2 * np.pi * t / s * 2)); f.poe(0, v, 1.1, 0, 0); f.poe(0, filt(ru(s), [2400, 5200], 'band') * (.55 + .45 * np.sin(2 * np.pi * t / s * 3)), .10, 0, 0)
    for k in range(26): ts = R.uniform(0, s); fr = R.uniform(3600, 4900); n = R.integers(3, 8); [f.poe(ts + i * .055, np.sin(2 * np.pi * fr * T(.03)) * np.hanning(int(.03 * SR)), .05, R.uniform(-.8, .8), .5) for i in range(n)]
    for k in range(5): ts = R.uniform(0, s); a = R.uniform(1300, 2300); [f.poe(ts + i * .22, chirp(a * (1 + .12 * i), a * .8, .16) * np.hanning(int(.16 * SR)), .07, R.uniform(-.8, .8), 1.2) for i in range(R.integers(2, 4))]
    f.fim('amb_mata', 2.6, .6); f = Faixa(s); f.poe(0, filt(ru(s), 160) , 2.5, 0, 0)
    for k in range(22): fr = R.uniform(700, 1700); f.poe(R.uniform(0, s), chirp(fr, fr * 1.5, .06) * np.hanning(int(.06 * SR)), .16, R.uniform(-.8, .8), 1.6)
    f.fim('amb_caverna', 3.2, .6)
def ambientes2():
    s = 16; t = T(s); f = Faixa(s); f.poe(0, filt(ru(s), 220) * (.7 + .3 * np.sin(2 * np.pi * t / s * 2)), 1.6, 0, 0); f.poe(0, filt(np.sign(np.sin(2 * np.pi * 50 * t)), 240) * .06, 1, .2, 0)      # fabrica
    for k in range(8): f.poe(k * 2., soma(baque(70, .3, .16), atraso(metal([210, 377, 640], .5, .3), .05) * .3), .22, .5 * (-1) ** k, 1.4)
    for k in range(9): f.poe(R.uniform(0, s), whoosh(R.uniform(.5, 1.2), 3800, .5), .10, R.uniform(-.8, .8), .8)
    f.fim('amb_fabrica', 2.8, .55); f = Faixa(s); f.poe(0, filt(ru(s), [500, 5200], 'band') * (.8 + .2 * np.sin(2 * np.pi * t / s * 3)), .16, 0, 0); f.poe(0, filt(ru(s), 260) * (.5 + .5 * np.sin(2 * np.pi * t / s * 4)), 1.3, 0, .2)      # porto: chuva e marola
    for k in range(7): f.poe(R.uniform(0, s), ronco_leve(R.uniform(.5, .9)), .16, R.uniform(-.8, .8), 1.4)
    f.fim('amb_porto', 2.6, .55); f = Faixa(s); f.poe(0, filt(ru(s), [300, 2600], 'band') * np.clip(np.sin(2 * np.pi * t / s * 3), 0, 1) ** 1.6, .5, 0, .3); f.poe(0, filt(ru(s), 380) * (.6 + .4 * np.sin(2 * np.pi * t / s * 2)), .9, 0, 0)      # praia: ondas longas e vento
    for k in range(6): f.poe(R.uniform(0, s), metal([N(m) for m in (84, 87, 91)][k % 3:k % 3 + 1], 1.6, 1.6), .05, R.uniform(-.8, .8), 2.)
    f.fim('amb_praia', 3.4, .55)
def ronco_leve(s): t = T(s); return filt(np.sign(np.sin(2 * np.pi * np.cumsum(70 + 14 * np.sin(2 * np.pi * 3 * t)) / SR)), 420) * np.sin(np.pi * t / s) ** 2      # madeira rangendo
CHEFES = [('mus_curupira', 126, False), ('mus_curupira2', 142, True), ('mus_mapinguari', 108, False, -3, 1), ('mus_mapinguari2', 124, True, -3, 1), ('mus_boitata', 136, False, 2, 2), ('mus_boitata2', 152, True, 2, 2), ('mus_iara', 116, False, -1, 3), ('mus_iara2', 132, True, -1, 3), ('mus_boto', 130, False, -2, 4), ('mus_boto2', 146, True, -2, 4)]
def novos():
    from multiprocessing import Process
    ps = [Process(target=efeitos2), Process(target=ambientes2), Process(target=regioes)] + [Process(target=chefe, args=c) for c in CHEFES[2:]]
    for i in range(0, len(ps), 4): [p.start() for p in ps[i:i + 4]]; [p.join() for p in ps[i:i + 4]]
if __name__ == '__main__' and __import__('sys').argv[1:] == ['novos']: novos()
elif __name__ == '__main__':
    efeitos(); ambientes(); mindu(); calma(); chefe('mus_curupira', 126, False); chefe('mus_curupira2', 142, True)
    print(len(list(D.glob('*.wav'))), 'sons', sum(p.stat().st_size for p in D.glob('*.wav')) // 1000, 'KB')
