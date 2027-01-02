"""우리 집 훈장 진열장 방 (240×135, 4배): 받은 그림 (ref/home_room_ref.png) 을 도트로.  python home_room.py <assets/pixel> [work dir]

붉은 벨벳 진열장에 실루엣 받침 다섯 칸 (훈장은 게임이 얹는다: src/components/Tribute.tsx 의 HomeModal, x = 80 + i*20, 받침 위 y 62).
도트 한 칸 (약 7px) 마다 가운데 색을 찍고 56색으로 맞춘다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
a = np.asarray(Image.open(here / 'ref/home_room_ref.png').convert('RGB')).astype(int)
OW, OH = 240, 135
cw, ch = a.shape[1] / OW, a.shape[0] / OH
g = np.zeros((OH, OW, 3), np.uint8)
for y in range(OH):
    for x in range(OW):
        blk = a[int(y * ch + ch * 0.3):int(y * ch + ch * 0.7) + 1, int(x * cw + cw * 0.3):int(x * cw + cw * 0.7) + 1].reshape(-1, 3)
        g[y, x] = np.median(blk, axis=0)
t = Image.fromarray(g).quantize(56, method=Image.Quantize.FASTOCTREE).convert('RGB')
big = t.resize((OW * 4, OH * 4), Image.NEAREST)
big.save(Path(sys.argv[1]) / 'home_room.png', optimize=True)
if len(sys.argv) > 2:
    big.save(Path(sys.argv[2]) / 'home_room.png')
print('home room →', sys.argv[1])
