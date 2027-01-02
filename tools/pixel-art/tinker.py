"""공방 주인 얼굴: 받은 그림 (ref/tinker_ref.png, 흐릿한 도트풍) 을 깔끔한 도트로.  python tinker.py <assets/pixel> [work dir]

원본은 도트 한 칸이 약 25.5px. 칸마다 가운데 40% 의 중앙값 색을 찍고, 48색으로 맞춘 뒤, 연보라 바탕은 투명으로. 49×47 → 8배.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
CELL = 25.5
im = Image.open(here / 'ref/tinker_ref.png').convert('RGB')
im = im.crop((30, 0, im.width, im.height))  # 왼쪽 보라 띠 빼기
a = np.asarray(im).astype(int)
W, H = int(a.shape[1] / CELL), int(a.shape[0] / CELL)
g = np.zeros((H, W, 3), np.uint8)
for y in range(H):
    for x in range(W):
        blk = a[int(y * CELL + CELL * 0.3):int(y * CELL + CELL * 0.7), int(x * CELL + CELL * 0.3):int(x * CELL + CELL * 0.7)].reshape(-1, 3)
        g[y, x] = np.median(blk, axis=0)
t = Image.fromarray(g).quantize(48, method=Image.Quantize.FASTOCTREE).convert('RGBA')
px = t.load()
bg = np.array([238, 232, 248])
for y in range(H):
    for x in range(W):
        c = np.array(px[x, y][:3])
        if np.abs(c - bg).sum() < 40 and c.mean() > 220:
            px[x, y] = (0, 0, 0, 0)
big = t.resize((W * 8, H * 8), Image.NEAREST)
big.save(Path(sys.argv[1]) / 'tinker.png', optimize=True)
if len(sys.argv) > 2:
    big.save(Path(sys.argv[2]) / 'tinker.png')
print('tinker', (W, H), '→', sys.argv[1])
