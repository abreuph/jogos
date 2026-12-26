"""Tira a planta viva que o gerador deixou em flor/morto2_s3 e vira a flor caida para a direita -> flor/morto3_s1."""
from pixel import *
im = np.array(Image.open(SAI / 'flor/morto2_s3.png').convert('RGB')); f = tuple(int(v) for v in im[8:40, 8:40].reshape(-1, 3).mean(0)); k = 832 / 420
P = [(100, 20), (350, 20), (350, 285), (300, 292), (238, 297), (200, 303), (172, 303), (163, 285), (152, 255), (140, 238), (100, 238)]
b = im.copy(); cv2.fillPoly(b, [np.int32([(x * k, y * k) for x, y in P])], f); Image.fromarray(b[:, ::-1]).save(SAI / 'flor/morto3_s1.png')
