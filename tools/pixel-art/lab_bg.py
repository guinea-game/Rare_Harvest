"""공방 유리관 뒤 배경 (240×90, 4배): 받은 그림 (ref/lab_bg_ref.png, 어두운 실험실) 을 도트로.  python lab_bg.py <assets/pixel> [work dir]

바깥 회색 테두리는 잘라 내고 (게임이 테두리를 그린다), 도트 한 칸 (약 8.4px) 마다 가운데 색을 찍어 48색으로 맞춘다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
im = Image.open(here / 'ref/lab_bg_ref.png').convert('RGB')
im = im.crop((14, 10, im.width - 14, im.height - 12))
a = np.asarray(im).astype(int)
OW, OH = 240, 90
cw, ch = a.shape[1] / OW, a.shape[0] / OH
g = np.zeros((OH, OW, 3), np.uint8)
for y in range(OH):
    for x in range(OW):
        blk = a[int(y * ch + ch * 0.3):int(y * ch + ch * 0.7) + 1, int(x * cw + cw * 0.3):int(x * cw + cw * 0.7) + 1].reshape(-1, 3)
        g[y, x] = np.median(blk, axis=0)
t = Image.fromarray(g).quantize(48, method=Image.Quantize.FASTOCTREE).convert('RGB')
big = t.resize((OW * 4, OH * 4), Image.NEAREST)
big.save(Path(sys.argv[1]) / 'lab_bg.png', optimize=True)
if len(sys.argv) > 2:
    big.save(Path(sys.argv[2]) / 'lab_bg.png')
print('lab bg →', sys.argv[1])
