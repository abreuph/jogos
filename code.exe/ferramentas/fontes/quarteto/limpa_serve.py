"""O fundo do Marcelo servindo saiu lilas, quase da cor do cara: pinta de rosa vivo so o que toca a borda; o contorno preto protege o prato."""
import numpy as np, cv2; from PIL import Image
f = 'raw/ia/marcelo_serve_1.png'; a = np.array(Image.open(f).convert('RGB')).astype(int); m = np.median(a[:8].reshape(-1, 3), 0); print(m)
perto = (np.abs(a - m).sum(2) < 110).astype(np.uint8); _, l = cv2.connectedComponents(perto, connectivity=4); b = np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]])); a[np.isin(l, b[b > 0])] = (255, 0, 255); Image.fromarray(a.astype(np.uint8)).save(f)
a = np.array(Image.open(f).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; roxo = (np.minimum(r, b) - g > 18) & (a.sum(2) < 420) & (a.sum(2) > 90) & ~((r > 240) & (b > 240)); roxo[:, :500] = False; print(roxo.sum())
a[roxo] = np.clip(a[roxo] * 1.75 + (18, 0, 24), 0, 235); Image.fromarray(a.astype(np.uint8)).save(f)
