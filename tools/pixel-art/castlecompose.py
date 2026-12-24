"""성섬 장면 + 2배 성: 성 없는 장면 두 장(기사 있음 · 없음)과 castle_keep.png 를 합쳐 castle-scene/castle.png 를 만든다.
python castlecompose.py <기사 있는 장면.png> <기사 없는 장면.png>

성이 장면보다 높아서 그림을 위로 EXT 줄 늘린다 (늘린 하늘은 islands.py 가 투명하게 뺀다).
성 바닥은 장면의 y 108, 기사들은 성 앞에 다시 얹는다. 밤에 불 켤 창 자리를 출력한다 (islands.py castle 창 목록).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
EXT = 112
BASE = 108
with_k = np.array(Image.open(sys.argv[1]).convert('RGB'))
without = np.array(Image.open(sys.argv[2]).convert('RGB'))
keep = np.array(Image.open(here / 'castle-scene/castle_keep.png').convert('RGBA'))
H, W = with_k.shape[:2]
kh, kw = keep.shape[:2]

out = np.vstack([np.repeat(without[:1], EXT, axis=0), without]).copy()   # 위로 늘린 하늘
x0, y0 = W // 2 - kw // 2, EXT + BASE - kh
solid = keep[..., 3] > 0
out[y0:y0 + kh, x0:x0 + kw][solid] = keep[..., :3][solid]
knights = (with_k != without).any(axis=2)                                  # 기사만 (기사 있는 판과 다른 칸)
out[EXT:][knights] = with_k[knights]
Image.fromarray(out).save(here / 'castle-scene/castle.png')

# 창 자리 (노란 유리 칸의 네모)
glass = np.zeros(out.shape[:2], bool)
for c in ((0xe4, 0xd8, 0xa0), (0xf4, 0xec, 0xc0)):
    glass |= (out == c).all(axis=2)
glass[EXT + BASE:] = False
seen = np.zeros_like(glass)
wins = []
for y, x in zip(*np.nonzero(glass)):
    if seen[y, x]: continue
    x1 = x
    while x1 + 1 < W and glass[y, x1 + 1]: x1 += 1
    y1 = y
    while y1 + 1 < out.shape[0] and glass[y1 + 1, x]: y1 += 1
    seen[y:y1 + 1, x:x1 + 1] = True
    wins.append((int(x), int(y), int(x1 - x + 1), int(y1 - y + 1)))
print('castle', out.shape[1], 'x', out.shape[0], 'windows', wins)
