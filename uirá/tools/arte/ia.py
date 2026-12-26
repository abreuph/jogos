"""Cliente do ComfyUI local (FLUX.2 klein 4B, licenca Apache 2.0). Nada sai do computador."""
import json, time, io, uuid, urllib.request
from pathlib import Path
from PIL import Image
UIRA = Path(__file__).resolve().parents[2]
FONTE = UIRA / 'arte_fonte'; REFS = FONTE / 'referencias'; SAI = FONTE / 'ia'
URL = 'http://127.0.0.1:8188'

def req(p, d=None):
    r = urllib.request.Request(URL + p, data=json.dumps(d).encode() if d else None, headers={'Content-Type': 'application/json'})
    return urllib.request.urlopen(r, timeout=120).read()

def envia(im, nome):
    b = io.BytesIO(); im.convert('RGB').save(b, 'PNG'); lim = uuid.uuid4().hex
    corpo = (f'--{lim}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{lim}\r\nContent-Disposition: form-data; name="image"; filename="{nome}"\r\nContent-Type: image/png\r\n\r\n').encode() + b.getvalue() + f'\r\n--{lim}--\r\n'.encode()
    r = urllib.request.Request(URL + '/upload/image', data=corpo, headers={'Content-Type': f'multipart/form-data; boundary={lim}'})
    return json.loads(urllib.request.urlopen(r, timeout=60).read())['name']

def fluxo(prompt, refs, seed, tam, passos):
    n = lambda c, **i: dict(class_type=c, inputs=i)
    w = {'1': n('UNETLoader', unet_name='flux-2-klein-4b-fp8.safetensors', weight_dtype='default'),
         '2': n('CLIPLoader', clip_name='qwen_3_4b_fp4_flux2.safetensors', type='flux2', device='default'),
         '3': n('VAELoader', vae_name='flux2-vae.safetensors'), '5': n('CLIPTextEncode', clip=['2', 0], text=prompt)}
    c = ['5', 0]
    for i, r in enumerate(refs):
        a, b, d = (str(100 + i * 10 + k) for k in range(3))
        w[a] = n('LoadImage', image=r); w[b] = n('VAEEncode', pixels=[a, 0], vae=['3', 0]); w[d] = n('ReferenceLatent', conditioning=c, latent=[b, 0]); c = [d, 0]
    w |= {'8': n('ConditioningZeroOut', conditioning=c), '9': n('CFGGuider', model=['1', 0], positive=c, negative=['8', 0], cfg=1.0),
          '10': n('KSamplerSelect', sampler_name='euler'), '11': n('Flux2Scheduler', steps=passos, width=tam[0], height=tam[1]),
          '12': n('EmptyFlux2LatentImage', width=tam[0], height=tam[1], batch_size=1), '13': n('RandomNoise', noise_seed=seed),
          '14': n('SamplerCustomAdvanced', noise=['13', 0], guider=['9', 0], sampler=['10', 0], sigmas=['11', 0], latent_image=['12', 0]),
          '15': n('VAEDecode', samples=['14', 0], vae=['3', 0]), '16': n('SaveImage', images=['15', 0], filename_prefix='uira/ia')}
    return w

def gera(nome, prompt, refs=(), seed=1, tam=(1024, 1024), passos=4, refaz=False):
    p = SAI / f'{nome}_s{seed}.png'; p.parent.mkdir(parents=True, exist_ok=True)
    if p.exists() and not refaz: return p
    arqs = [envia(r, f"uira_{nome.replace('/', '_')}_{i}.png") for i, r in enumerate(refs)]
    i = json.loads(req('/prompt', dict(prompt=fluxo(prompt, arqs, seed, tam, passos), client_id=uuid.uuid4().hex)))['prompt_id']
    while True:
        h = json.loads(req('/history/' + i))
        if i in h: break
        time.sleep(.4)
    im = h[i]['outputs'].get('16', {}).get('images')
    if not im: raise RuntimeError(json.dumps(h[i]['status'])[-900:])
    p.write_bytes(req(f"/view?filename={im[0]['filename']}&subfolder={im[0]['subfolder']}&type=output"))
    (p.with_suffix('.json')).write_text(json.dumps(dict(prompt=prompt, seed=seed, tam=tam, passos=passos, modelo='flux-2-klein-4b'), ensure_ascii=False), 'utf8')
    print('ok', nome, seed, flush=True); return p

def quadra(im, lado=1024, k=.86, fundo=None):
    """Poe um recorte no centro de um quadrado grande."""
    im = im.convert('RGB'); f = fundo or im.getpixel((3, 3)); e = min(lado * k / im.width, lado * k / im.height)
    q = Image.new('RGB', (lado, lado), f); r = im.resize((round(im.width * e), round(im.height * e)), 3); q.paste(r, ((lado - r.width) // 2, (lado - r.height) // 2)); return q

def folha(arqs, saida, col=4, t=380):
    lin = -(-len(arqs) // col); W = Image.new('RGB', (col * t, lin * t))
    for i, a in enumerate(arqs):
        im = Image.open(a).convert('RGB'); im.thumbnail((t, t)); W.paste(im, (i % col * t, i // col * t))
    W.save(saida)
