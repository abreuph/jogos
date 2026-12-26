"""Pede imagens ao ComfyUI local (FLUX.2 klein 4B). Nada sai do computador.
gera(nome, prompt, [refs PIL], seeds, tam) -> salva em raw/ia/"""
import json, time, io, uuid, urllib.request
from pathlib import Path
from PIL import Image
AQUI = Path(__file__).resolve().parent; URL = 'http://127.0.0.1:8188'; INP = AQUI.parents[1] / 'ComfyUI' / 'input'; SAI = AQUI / 'raw' / 'ia'; SAI.mkdir(parents=True, exist_ok=True)
def req(p, d=None): return urllib.request.urlopen(urllib.request.Request(URL + p, data=json.dumps(d).encode() if d else None, headers={'Content-Type': 'application/json'}), timeout=60).read()
def fluxo(prompt, refs, seed, tam, passos):
    n = lambda c, **i: dict(class_type=c, inputs=i); w = {'1': n('UNETLoader', unet_name='flux-2-klein-4b-fp8.safetensors', weight_dtype='default'), '2': n('CLIPLoader', clip_name='qwen_3_4b_fp4_flux2.safetensors', type='flux2', device='default'), '3': n('VAELoader', vae_name='flux2-vae.safetensors'), '5': n('CLIPTextEncode', clip=['2', 0], text=prompt)}
    c = ['5', 0]
    for i, r in enumerate(refs): a = str(100 + i * 10); b, d = str(101 + i * 10), str(102 + i * 10); w[a] = n('LoadImage', image=r); w[b] = n('VAEEncode', pixels=[a, 0], vae=['3', 0]); w[d] = n('ReferenceLatent', conditioning=c, latent=[b, 0]); c = [d, 0]
    w |= {'8': n('ConditioningZeroOut', conditioning=c), '9': n('CFGGuider', model=['1', 0], positive=c, negative=['8', 0], cfg=1.0), '10': n('KSamplerSelect', sampler_name='euler'), '11': n('Flux2Scheduler', steps=passos, width=tam[0], height=tam[1]), '12': n('EmptyFlux2LatentImage', width=tam[0], height=tam[1], batch_size=1), '13': n('RandomNoise', noise_seed=seed),
          '14': n('SamplerCustomAdvanced', noise=['13', 0], guider=['9', 0], sampler=['10', 0], sigmas=['11', 0], latent_image=['12', 0]), '15': n('VAEDecode', samples=['14', 0], vae=['3', 0]), '16': n('SaveImage', images=['15', 0], filename_prefix='quarteto/ia')}
    return w
def gera(nome, prompt, refs, seeds=(1,), tam=(768, 1088), passos=4):
    ids, arqs = [], []
    for i, r in enumerate(refs): f = f'quarteto_{nome}_{i}.png'; r.convert('RGB').save(INP / f); arqs.append(f)
    for s in seeds: ids.append((s, json.loads(req('/prompt', dict(prompt=fluxo(prompt, arqs, s, tam, passos), client_id=uuid.uuid4().hex)))['prompt_id']))
    out = []
    for s, i in ids:
        while True:
            h = json.loads(req('/history/' + i))
            if i in h: break
            time.sleep(1)
        im = h[i]['outputs'].get('16', {}).get('images')
        if not im: print('ERRO', json.dumps(h[i]['status'])[-900:]); continue
        d = req(f"/view?filename={im[0]['filename']}&subfolder={im[0]['subfolder']}&type=output"); p = SAI / f'{nome}_{s}.png'; p.write_bytes(d); out.append(p)
    for f in arqs: (INP / f).unlink(missing_ok=True)
    return out
