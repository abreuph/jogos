"""Quadros intermediarios de verdade entre poses aprovadas: Wan 2.1 VACE 1.3B (Apache 2.0) no ComfyUI local. Nada sai do computador.
gera(clipe, chaves, n, texto): chaves = [(imagem RGBA ja no lugar, indice do quadro)]; o modelo desenha os quadros entre elas."""
import json, time, uuid, sys
import numpy as np, cv2
from pathlib import Path
from PIL import Image
from ia import req, envia, FONTE
MOV = FONTE / 'mov'; FUNDO = (236, 236, 236)      # claro e neutro: em magenta o modelo troca a cor do fundo no meio do clipe
NEG = 'blurry, motion blur, extra limbs, extra arms, extra legs, extra head, deformed hands, morphing, text, watermark, camera movement, zoom, background change, shadow, photo, 3d render'

def quadro(im, piv, esc, tam, onde):
    """Poe a pose (RGBA float, pivo nos pes) num quadro magenta de tamanho fixo, com o pe sempre no mesmo ponto."""
    M = np.float32([[esc, 0, onde[0] - piv[0] * esc], [0, esc, onde[1] - piv[1] * esc]]); pm = im.astype(np.float32).copy(); pm[..., :3] *= pm[..., 3:] / 255
    f = cv2.INTER_AREA if esc < 1 else cv2.INTER_CUBIC
    if esc < 1:      # reduz com media antes de mover, senao o contorno serrilha
        pm = cv2.resize(pm, None, fx=esc, fy=esc, interpolation=f); M = np.float32([[1, 0, M[0, 2]], [0, 1, M[1, 2]]])
    o = np.clip(cv2.warpAffine(pm, M, tam, flags=cv2.INTER_LINEAR), 0, 255); a = o[..., 3:] / 255
    return np.clip(o[..., :3] + np.float32(FUNDO) * (1 - a), 0, 255).astype(np.uint8)

def fluxo(arq, masc, ref, W, H, n, texto, seed, passos, cfg, forca):
    N = lambda c, **i: dict(class_type=c, inputs=i)
    w = {'1': N('UNETLoader', unet_name='wan2.1_vace_1.3B_fp16.safetensors', weight_dtype='default'), '2': N('CLIPLoader', clip_name='umt5_xxl_fp8_e4m3fn_scaled.safetensors', type='wan', device='default'),
         '3': N('VAELoader', vae_name='wan_2.1_vae.safetensors'), '4': N('CLIPTextEncode', clip=['2', 0], text=texto), '5': N('CLIPTextEncode', clip=['2', 0], text=NEG),
         '6': N('ModelSamplingSD3', model=['1', 0], shift=5.0)}
    # as folhas chegam empilhadas numa imagem so (mais leve que mandar um arquivo por quadro)
    w['10'] = N('LoadImage', image=arq); w['11'] = N('LoadImage', image=masc)
    for i in range(n):
        w[f'c{i}'] = N('ImageCrop', image=['10', 0], width=W, height=H, x=0, y=i * H); w[f'm{i}'] = N('ImageCrop', image=['11', 0], width=W, height=H, x=0, y=i * H)
    def junta(p):
        a = [f'{p}0', 0]
        for i in range(1, n): w[f'{p}j{i}'] = N('ImageBatch', image1=a, image2=[f'{p}{i}', 0]); a = [f'{p}j{i}', 0]
        return a
    cv, ms = junta('c'), junta('m'); w['12'] = N('ImageToMask', image=ms, channel='red')
    ex = {}
    if ref: w['13'] = N('LoadImage', image=ref); ex['reference_image'] = ['13', 0]
    w['14'] = N('WanVaceToVideo', positive=['4', 0], negative=['5', 0], vae=['3', 0], width=W, height=H, length=n, batch_size=1, strength=forca, control_video=cv, control_masks=['12', 0], **ex)
    w['15'] = N('KSampler', model=['6', 0], seed=seed, steps=passos, cfg=cfg, sampler_name='uni_pc', scheduler='simple', positive=['14', 0], negative=['14', 1], latent_image=['14', 2], denoise=1.0)
    w['16'] = N('TrimVideoLatent', samples=['15', 0], trim_amount=['14', 3]); w['17'] = N('VAEDecode', samples=['16', 0], vae=['3', 0]); w['18'] = N('SaveImage', images=['17', 0], filename_prefix='uira/mov')
    return w

def gera(clipe, chaves, n, texto, tam=(480, 480), seed=1, passos=12, cfg=5.0, forca=1.0, ref=None, refaz=False, prende=9999):
    """chaves: [(RGB uint8 HxWx3, indice)]. n = 4k + 1. Guarda os quadros em arte_fonte/mov/<clipe>/."""
    d = MOV / clipe; W, H = tam
    if d.exists() and len(list(d.glob('*.png'))) >= n and not refaz: return d
    d.mkdir(parents=True, exist_ok=True); cv = np.full((n * H, W, 3), 127, np.uint8); ms = np.full((n * H, W, 3), 255, np.uint8)
    if prende < H:      # abaixo desta linha vale o desenho aprovado em todos os quadros
        for i in range(n): cv[i * H + prende:(i + 1) * H] = chaves[0 if i < n // 2 else -1][0][prende:]; ms[i * H + prende:(i + 1) * H] = 0
    for im, i in chaves: cv[i * H:(i + 1) * H] = im; ms[i * H:(i + 1) * H] = 0
    c = clipe.replace('/', '_'); a, b = envia(Image.fromarray(cv), f'mv_{c}_c.png'), envia(Image.fromarray(ms), f'mv_{c}_m.png'); r = envia(Image.fromarray(ref), f'mv_{c}_r.png') if ref is not None else None
    t0 = time.time(); q = json.loads(req('/prompt', dict(prompt=fluxo(a, b, r, W, H, n, texto, seed, passos, cfg, forca), client_id=uuid.uuid4().hex)))['prompt_id']
    while True:
        h = json.loads(req('/history/' + q))
        if q in h: break
        time.sleep(.6)
    fs = h[q]['outputs'].get('18', {}).get('images')
    if not fs: raise RuntimeError(json.dumps(h[q]['status'])[-1200:])
    for i, f in enumerate(fs): (d / f'{i:02d}.png').write_bytes(req(f"/view?filename={f['filename']}&subfolder={f['subfolder']}&type=output"))
    if prende < H:
        for i in range(len(fs)):
            q = np.array(Image.open(d / f'{i:02d}.png').convert('RGB')).astype(np.float32); k = chaves[0 if i < n // 2 else -1][0].astype(np.float32); w = np.clip((np.arange(H) - prende - 4) / 10, 0, 1)[:, None, None]; Image.fromarray((q * (1 - w) + k * w).astype(np.uint8)).save(d / f'{i:02d}.png')
    (d / 'receita.json').write_text(json.dumps(dict(texto=texto, chaves=[i for _, i in chaves], n=n, tam=tam, seed=seed, passos=passos, cfg=cfg, modelo='wan2.1-vace-1.3b'), ensure_ascii=False), 'utf8')
    print('ok', clipe, f'{time.time() - t0:.0f}s', flush=True); return d

def folha(d, saida, col=6, t=240):
    fs = sorted(d.glob('*.png')); W = Image.new('RGB', (col * t, -(-len(fs) // col) * t))
    for i, f in enumerate(fs): im = Image.open(f).convert('RGB'); im.thumbnail((t, t)); W.paste(im, (i % col * t, i // col * t))
    W.save(saida)
