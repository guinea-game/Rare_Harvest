"""손님 · 왕궁 사람 얼굴 초상 11명: 받은 그림 (ref/faces_ref.png, 흐릿한 애니메이션풍 도트) 을 깔끔한 도트로.  python faces.py <assets/pixel> [work dir]

한 줄에 12명 (마지막은 공방 주인 tinker.png). 사람마다 가운데에서 잘라, 도트 한 칸 (약 4.4px) 마다 가운데 색을 찍고
40색으로 맞춘 뒤 바탕 (흰 · 연보라) 은 투명으로. 44×44 → 8배, 이름은 npc_<이름>.png (예전 24px 초상을 바꾼다).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
NAMES = ['alchemist', 'anon', 'cook', 'healer', 'hero', 'innkeeper', 'king', 'knight', 'mage', 'prince', 'queen', 'tinker']
CENTERS = [98, 277, 455, 638, 818, 998, 1178, 1357, 1538, 1718, 1898, 2072]
Y0, Y1 = 250, 458
OUT = 44
src = np.asarray(Image.open(here / 'ref/faces_ref.png').convert('RGB')).astype(int)
done = []
for name, cx in zip(NAMES, CENTERS):
    HALF = 100 if name == 'mage' else 84 if name == 'tinker' else 88  # 마법사 모자만 넓다, 공방 주인은 그림 끝
    x0 = max(0, cx - HALF)
    a = src[Y0:Y1, x0:cx + HALF]
    if x0 == 0:  # 왼쪽 끝: 모자란 만큼 바탕색으로 채워 가운데를 맞춘다
        a = np.concatenate([np.full((a.shape[0], HALF - cx, 3), 255), a], axis=1) if HALF > cx else a
    H, W = a.shape[:2]
    side = max(H, W, 204)  # 모두 같은 배율
    cell = side / OUT
    g = np.zeros((OUT, OUT, 4), np.uint8)
    oy, ox = side - H, (side - W) // 2  # 아래에 붙이고 가로 가운데
    for y in range(OUT):
        for x in range(OUT):
            sy, sx = int(y * cell + cell * 0.3) - oy, int(x * cell + cell * 0.3) - ox
            ey, ex = int(y * cell + cell * 0.7) - oy + 1, int(x * cell + cell * 0.7) - ox + 1
            if ey <= 0 or ex <= 0 or sy >= H or sx >= W:
                continue
            blk = a[max(0, sy):min(H, ey), max(0, sx):min(W, ex)].reshape(-1, 3)
            c = np.median(blk, axis=0)
            if c.min() > 222:  # 바탕
                continue
            g[y, x] = (*c.astype(np.uint8), 255)
    # 옆 사람 조각 빼기: 이어진 덩어리 가운데 가장 큰 것만 남긴다.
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
    big.save(Path(sys.argv[1]) / ('tinker.png' if name == 'tinker' else f'npc_{name}.png'), optimize=True)
    done.append(big)
if len(sys.argv) > 2:
    sheet = Image.new('RGBA', (len(done) * 180, 180), (244, 236, 255, 255))
    for i, im in enumerate(done):
        sheet.alpha_composite(im.resize((176, 176), Image.NEAREST), (i * 180 + 2, 2))
    sheet.save(Path(sys.argv[2]) / 'faces_new.png')
print(len(done), 'faces →', sys.argv[1])
