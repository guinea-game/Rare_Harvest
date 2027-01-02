"""길에 다니는 사람 23명 얼굴 초상: 받은 그림 (ref/folk_ref.png, 3줄 · 흐릿한 도트) 을 깔끔한 40×40 도트로.  python folk_faces.py <assets/pixel> [work dir]

칸마다 사람 자리 (BOXES) 를 정사각형으로 늘려 자르고, 도트 한 칸마다 가운데 색 · 40색 · 밝은 바탕은 투명 · 가장 큰 덩어리만.
이름: portrait_<id>.png (src/components/Friends.tsx 의 Portrait 가 길게 눌렀을 때 창에 쓴다).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
IDS = ['guard', 'knight', 'merchant', 'child', 'mage', 'smith', 'bard', 'lady',
       'fisher', 'mira', 'miner', 'foreman', 'kong', 'marta', 'shepherd', 'otto',
       'luca', 'lily', 'elsa', 'pipi', 'ahmad', 'hanna', 'ben']
ROWS = [(29, 241), (307, 494), (555, 761)]
XS = [
    [(48, 236), (282, 483), (507, 705), (740, 923), (958, 1169), (1198, 1383), (1408, 1612), (1638, 1836)],
    [(33, 249), (277, 475), (514, 703), (739, 927), (960, 1156), (1191, 1388), (1411, 1623), (1646, 1828)],
    [(48, 252), (272, 485), (512, 698), (716, 949), (974, 1156), (1184, 1393), (1419, 1609)],
]
OUT = 40
src = np.asarray(Image.open(here / 'ref/folk_ref.png').convert('RGB')).astype(int)
boxes = [(x0, y0, x1, y1) for (y0, y1), xs in zip(ROWS, XS) for (x0, x1) in xs]
done = []
for name, (x0, y0, x1, y1) in zip(IDS, boxes):
    side = max(x1 - x0, y1 - y0) + 8
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    cell = side / OUT
    g = np.zeros((OUT, OUT, 4), np.uint8)
    for y in range(OUT):
        for x in range(OUT):
            sx, sy = int(cx - side / 2 + x * cell + cell * 0.3), int(cy - side / 2 + y * cell + cell * 0.3)
            ex, ey = int(cx - side / 2 + x * cell + cell * 0.7) + 1, int(cy - side / 2 + y * cell + cell * 0.7) + 1
            # 이 사람 칸 밖 (옆 사람 · 이름표) 은 비운다
            sx, ex, sy, ey = max(sx, x0), min(ex, x1), max(sy, y0), min(ey, y1)
            if ex <= sx or ey <= sy:
                continue
            c = np.median(src[sy:ey, sx:ex].reshape(-1, 3), axis=0)
            if c.min() > 222:
                continue
            g[y, x] = (*c.astype(np.uint8), 255)
    # 가장 큰 덩어리만
    alpha = g[..., 3] > 0
    seen = np.zeros_like(alpha)
    best = []
    for sy in range(OUT):
        for sx in range(OUT):
            if alpha[sy, sx] and not seen[sy, sx]:
                comp, stack = [], [(sy, sx)]
                seen[sy, sx] = True
                while stack:
                    y, x = stack.pop()
                    comp.append((y, x))
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = y + dy, x + dx
                            if 0 <= ny < OUT and 0 <= nx < OUT and alpha[ny, nx] and not seen[ny, nx]:
                                seen[ny, nx] = True
                                stack.append((ny, nx))
                if len(comp) > len(best):
                    best = comp
    keep = np.zeros_like(alpha)
    for y, x in best:
        keep[y, x] = True
    g[~keep] = 0
    im = Image.fromarray(g, 'RGBA')
    rgb = im.convert('RGB').quantize(40, method=Image.Quantize.FASTOCTREE).convert('RGB')
    im = Image.merge('RGBA', (*rgb.split(), im.split()[3]))
    big = im.resize((OUT * 8, OUT * 8), Image.NEAREST)
    big.save(Path(sys.argv[1]) / f'portrait_{name}.png', optimize=True)
    done.append(big)
if len(sys.argv) > 2:
    sheet = Image.new('RGBA', (8 * 170, 3 * 170), (244, 236, 255, 255))
    for i, im in enumerate(done):
        sheet.alpha_composite(im.resize((160, 160), Image.NEAREST), ((i % 8) * 170 + 5, (i // 8) * 170 + 5))
    sheet.save(Path(sys.argv[2]) / 'folk_faces.png')
print(len(done), 'folk faces →', sys.argv[1])
