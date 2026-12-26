"""바람 · 하늘 연출 그림과 풀포기 자리.  python breeze.py <out dir> <src ts>

- grass_tuft_green / grass_tuft_autumn: 풀포기 8x7px, 4칸 (A 곧게 · A 기울기 · B 곧게 · B 기울기). 겨울은 눈에 묻혀 없다.
- cloud_shadow: 구름 그림자 64x22px (화면에서 옅게 깐다).
- airship: 작은 비행선 30x20px, 2칸 (프로펠러).
- grass spots: 섬마다 여름 그림의 잔디 위에서 풀포기 자리를 골라 src/components/grassSpots.ts 로 쓴다.
"""
import random
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
ts = Path(sys.argv[2])
INK = (74, 42, 44, 255)
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)


def save(g, name, k=8):
    im = Image.fromarray(g.astype(np.uint8), 'RGBA')
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


# ---------- 풀포기 ----------
TUFTS = {
    'A': [[(1, 3), (1, 4), (1, 5), (1, 6)], [(3, 1), (3, 2), (3, 3), (3, 4), (3, 5), (3, 6)], [(5, 2), (5, 3), (5, 4), (5, 5), (5, 6)], [(6, 4), (6, 5), (6, 6)]],
    'B': [[(2, 2), (2, 3), (2, 4), (2, 5), (2, 6)], [(4, 0), (4, 1), (4, 2), (4, 3), (4, 4), (4, 5), (4, 6)], [(6, 3), (6, 4), (6, 5), (6, 6)]],
}


def tuft(kind, lean, dark, light):
    g = np.zeros((7, 8, 4), np.uint8)
    for b, blade in enumerate(TUFTS[kind]):
        top = min(y for _, y in blade)
        for x, y in blade:
            dx = 1 if lean and y <= top + 1 else 0          # 바람에 끝이 한 칸 눕는다
            if 0 <= x + dx < 8:
                g[y, x + dx] = hexc(light if y <= top + 1 else dark)
    return g


for season, dark, light in (('green', '#3f8a34', '#7cc44f'), ('autumn', '#9a7e30', '#d8b850')):
    save(np.hstack([tuft(k, l, dark, light) for k in 'AB' for l in (0, 1)]), f'grass_tuft_{season}')

# ---------- 구름 그림자 ----------
W, H = 64, 22
yy, xx = np.mgrid[0:H, 0:W]
blob = ((xx - 32) / 31) ** 2 + ((yy - 11) / 10) ** 2 < 1
for cx, cy, r in ((18, 7, 8), (40, 6, 9), (28, 14, 9)):
    blob |= ((xx - cx) / r) ** 2 + ((yy - cy) / (r * 0.8)) ** 2 < 1
g = np.zeros((H, W, 4), np.uint8)
g[blob] = (26, 36, 64, 255)
save(g, 'cloud_shadow', k=4)

# ---------- 비행선 ----------
def airship(f):
    g = np.zeros((20, 30, 4), np.uint8)
    yy, xx = np.mgrid[0:20, 0:30]
    env = ((xx - 14) / 12) ** 2 + ((yy - 6) / 5.5) ** 2 < 1
    g[env] = hexc('#e8574a')
    g[env & (((xx - 2) // 4) % 2 == 0)] = hexc('#fff0e0')       # 줄무늬
    g[env & (yy <= 3)] = np.where((((xx[env & (yy <= 3)] - 2) // 4) % 2 == 0)[:, None], hexc('#ffffff'), hexc('#ff7a6a'))
    g[12:13, 10:18] = hexc('#7a4a2a')                               # 줄
    g[13:16, 9:19] = hexc('#a8703c')                                # 곤돌라
    g[13, 9:19] = hexc('#c8904c')
    g[14, 11:17:2] = hexc('#ffe68a')                                # 창
    g[5:8, 26:28] = hexc('#8a5a3a')                                 # 꼬리 날개
    g[4 if f else 8, 27:29] = hexc('#cfd6e0')                       # 프로펠러
    g[6, 28] = hexc('#cfd6e0')
    a = g[..., 3] > 0
    p = np.pad(a, 1)
    g[~a & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])] = INK
    return g


save(np.hstack([airship(f) for f in (0, 1)]), 'airship', k=4)

# ---------- 풀포기 자리 ----------
SRC = {
    'farm': 'farm_front', 'orchard': 'orchard_front', 'ranch': 'ranch_front', 'fishery': 'fishery_front', 'mine': 'mine_front',
    'mill': 'mill_front', 'plaza': 'plaza_front', 'castle': 'castle_front', 'village': 'village_front', 'market': 'market_front',
}
UP = {'castle': 112}
lines = []
for island, name in SRC.items():
    p = out / f'{name}.webp'
    if not p.exists():
        continue
    im = np.array(Image.open(p).convert('RGBA')).astype(int)
    k = 4
    a = im[k // 2::k, k // 2::k]                       # 4배 → 원본 px
    r, g_, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    grass = (al > 0) & (g_ > r + 18) & (g_ > b + 30) & (g_ > 110)
    # 풀포기 둘레 (가로 9 · 위로 8 · 아래로 1) 가 모두 잔디여야 한다.
    ok = np.zeros_like(grass)
    hh, ww = grass.shape
    for y in range(10, hh - 2):
        for x in range(6, ww - 6):
            if grass[y - 8:y + 2, x - 5:x + 5].all():
                ok[y, x] = True
    ys, xs = np.where(ok)
    rnd = random.Random(island)
    order = list(range(len(xs)))
    rnd.shuffle(order)
    picked = []
    for i in order:
        x, y = int(xs[i]), int(ys[i])
        if all((x - px) ** 2 + (y - py) ** 2 >= 28 ** 2 for px, py, _ in picked):
            picked.append((x, y - UP.get(island, 0), rnd.randrange(2)))
        if len(picked) >= 18:
            break
    picked.sort(key=lambda t: t[1])
    lines.append(f"  {island}: [{', '.join(f'[{x}, {y}, {v}]' for x, y, v in picked)}],")
    print(island, len(picked))

ts.write_text(
    "// 섬마다 풀포기 자리 (섬 그림 기준 발 x, y, 모양 0 · 1). tools/pixel-art/breeze.py 가 여름 그림의 잔디에서 골라 쓴 파일.\n\n"
    "import type { Island } from '../assets'\n\n"
    "export const GRASS_SPOTS: Partial<Record<Island, [number, number, number][]>> = {\n" + "\n".join(lines) + "\n}\n",
    encoding='utf-8',
)
print('breeze →', out)
