"""한옥 테마 농장 집 네 단계: 계절 · 밤.  python hanok_tiers.py <out dir>

원본은 farm-scene/hanok_t0~3.png (farm-scene/main.js 를 ?theme=hanok&tier=0~3 으로 찍은 것).
0 초가삼간 · 1 일자 기와집 · 2 안채 · 사랑채 · 행랑채 · 3 팔작지붕 대갓집과 솟을대문.
계절: 가을엔 감나무에 주홍 감이 열리고, 겨울엔 기와 · 초가에 눈이 쌓이고 처마에 고드름, 남은 감이 매달린다.
밤: 창호지에만 불빛이 번지고 창살은 어둡게 남는다.
"""
import math
import random
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from seasons import Land, rgb, BLOSSOM

out = Path(sys.argv[1])
here = Path(__file__).parent


def save(g, name, k=4):
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8), 'RGBA')
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.webp', lossless=True, method=6)


# 지붕 자리 (x0, y0, x1, y1): 이 안의 기와 · 초가 색이 지붕이다 (눈이 쌓이고 고드름이 달린다).
ROOFS = {
    0: [(183, 40, 260, 67)],
    1: [(172, 34, 276, 63)],
    2: [(186, 34, 266, 60), (138, 52, 202, 75), (254, 52, 318, 75)],
    3: [(164, 22, 282, 56), (132, 50, 192, 72), (254, 50, 314, 72), (198, 68, 250, 91), (338, 66, 378, 86)],
}
# 창호 자리: 이 안의 밝은 창호지가 밤에 불 켜진다.
HOUSES = {
    0: [(190, 60, 252, 80)],
    1: [(184, 58, 262, 80)],
    2: [(196, 55, 254, 75), (148, 69, 194, 86), (264, 69, 308, 86)],
    3: [(182, 49, 264, 73), (142, 66, 182, 83), (264, 66, 304, 83), (210, 85, 238, 103)],
}
# 감나무 (밑동 x, y, 크기) — farm-scene/main.js 의 gam() 과 같은 자리. 집 둘레 비우는 곳은 빠진다.
GAM = [(106, 93, 1.05), (384, 92, 1.1), (78, 110, 0.8), (412, 114, 0.85)]
ZONE = {0: None, 1: (150, 330), 2: (120, 352), 3: (118, 380)}
POCKETS = ((129, 63, 142, 72),)


def keep(t, x, y):
    z = ZONE[t]
    return not z or y > 100 or x < z[0] or x > z[1]


def roof_mask(land, farm, t):
    r, g, b = (farm[..., i].astype(int) for i in range(3))
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    sat = (mx - mn) / np.maximum(mx, 1)
    giwa = (b >= r) & (sat < 0.32) & (mx < 200) & (mx > 20)
    straw = (r > g) & (g > b) & (sat > 0.25) & (r > 90)
    m = np.zeros(land.sky.shape, bool)
    for x0, y0, x1, y1 in ROOFS[t]:
        m[y0:y1, x0:x1] = True
    return m & ~land.sky & ~land.LEAF & ~land.PINE & (giwa | straw)


def persimmons(g, t, n, dark=False):
    rnd = random.Random(7 + t)
    for gx, gy, k in GAM:
        if not keep(t, gx, gy):
            continue
        cx, cy = gx, gy - 27 * k
        for _ in range(n):
            a, rr = rnd.random() * math.tau, math.sqrt(rnd.random())
            x, y = round(cx + math.cos(a) * 13 * k * rr), round(cy + math.sin(a) * 10 * k * rr)
            body, lit, sh = (('#c85a1a', '#f08a3a', '#8a3a14') if dark else ('#f07a1e', '#ffb04a', '#b8501a'))
            g[y:y + 2, x:x + 2] = rgb(body)
            g[y, x] = rgb(lit)
            g[y + 1, x + 1] = rgb(sh)
            g[y - 1, x] = rgb('#5a3a1e')    # 꼭지


def icicles(g, roof):
    h, w = roof.shape
    for x in range(w):
        ys = np.where(roof[:, x])[0]
        if not len(ys) or x % 3:
            continue
        y = ys.max() + 1
        n = 1 + (x * 7 % 3)
        for j in range(n):
            if y + j < h and not roof[y + j, x]:
                g[y + j, x] = rgb('#e6f4ff' if j < n - 1 else '#a8cce8')


def lanterns(night, farm, land, t):
    """창호지 (밝은 크림색) 에만 불빛: 둘레로 따뜻하게 번지고, 창살은 어두운 나무색."""
    r, g, b = (farm[..., i].astype(int) for i in range(3))
    paper = (r > 225) & (g > 214) & (b > 186) & ~land.sky
    frame = np.zeros_like(paper)
    for x0, y0, x1, y1 in HOUSES[t]:
        frame[y0:y1, x0:x1] = True
    lit = paper & frame
    ys, xs = np.where(lit)
    glow = np.zeros(lit.shape, float)
    for y, x in zip(ys[::3], xs[::3]):
        y0, y1, x0, x1 = max(0, y - 9), y + 10, max(0, x - 10), x + 11
        yy, xx = np.mgrid[y0:y1, x0:x1]
        d = np.hypot(xx - x, (yy - y) * 1.15)
        glow[y0:y1, x0:x1] = np.maximum(glow[y0:y1, x0:x1], np.where(d < 4, 0.36, np.where(d < 7, 0.22, np.where(d < 10, 0.1, 0))))
    m = (glow > 0) & ~land.sky
    night[m] = night[m] * (1 - glow[m, None]) + np.array((255, 186, 92)) * glow[m, None]
    night[lit] = (255, 210, 120)
    grid = frame & ~paper & ~land.sky & np.roll(lit, 1, 1) & np.roll(lit, -1, 1)
    night[grid] = (120, 70, 40)
    return night


for t in (0, 1, 2, 3):
    farm = np.array(Image.open(here / f'farm-scene/hanok_t{t}.png').convert('RGB')).astype(int)
    land = Land(farm, water=(71, 93), pockets=POCKETS, sky_ref=True)
    roof = roof_mask(land, farm, t)
    land.ROOF = roof
    solid = np.where(land.sky, 0, 255)
    trees = [(gx, round(gy - 27 * k), 2) for gx, gy, k in GAM if keep(t, gx, gy)]   # 감나무는 노랗게 물들어 주홍 감이 보인다
    autumn = land.autumn(trees, trees + [(60, 150, 0), (420, 165, 1), (130, 196, 2), (350, 196, 0)], (120, 360, 100, 180))
    persimmons(autumn, t, 10)
    winter = land.winter()
    persimmons(winter, t, 4, dark=True)
    icicles(winter, roof)
    spring = land.spring(BLOSSOM['hanok'], keep=(120, 360, 100, 180))
    for name, scene in (('', land.farm), ('_spring', spring), ('_autumn', autumn), ('_winter', winter)):
        save(np.dstack([scene, solid]), f'farm_front_hanok_t{t}{name}')
        save(np.dstack([lanterns(land.night(scene, ()), scene, land, t), solid]), f'farm_night_hanok_t{t}{name}')
print('hanok tiers →', out)
