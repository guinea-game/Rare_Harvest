"""과수원섬: 계절별 배경 · 밤, 나무, 열매.  python orchard.py <orchard.png> <out dir> <work dir>

orchard.png 는 orchard-scene/ (pixelcore 장면)을 480x270 으로 찍은 것.
"""
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image
from seasons import Land, hexc

src, out, work = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])


def save(g, name, k=4):
    im = Image.fromarray(g, 'RGBA')
    im = im.resize((im.width * k, im.height * k), Image.NEAREST)
    if name.startswith('orchard'):
        # 과수원은 농장 왼쪽에 있다. 농장으로 가는 다리가 오른쪽에 오도록 뒤집는다.
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
        im.save(out / f'{name}.webp', lossless=True, method=6)
    else:
        im.save(out / f'{name}.png', optimize=True)


# ---------- 배경 ----------
land = Land(np.array(Image.open(src).convert('RGB')).astype(int), water=None)
WINDOWS = ((227, 45, 5, 5),)
DROPS = [(150, 100, 0), (240, 100, 1), (330, 100, 2), (150, 160, 1), (240, 160, 2), (330, 160, 0)]
for name, g in (('', land.farm), ('_autumn', land.autumn([], DROPS, None)), ('_winter', land.winter())):
    solid = np.full(land.sky.shape, 255)
    save(np.dstack([g, solid]).astype(np.uint8), f'orchard{name}')
    save(np.dstack([g, np.where(land.sky, 0, 255)]).astype(np.uint8), f'orchard_front{name}')
    save(np.dstack([land.night(g, WINDOWS), solid]).astype(np.uint8), f'orchard_night{name}')

# ---------- 나무 (60x64, 밑동이 (30, 61)) ----------
TW, TH = 60, 64
BARK = ('#3c2224', '#6a3e30', '#94603e', '#bc8450')
GREEN = ('#1c4430', '#2c6a38', '#4f9a40', '#7cc04c', '#b8e070')
DEEP = ('#173e34', '#23604a', '#3a8456', '#62ac62', '#a0d488')
GOLD, FLAME, RED = ('#664412', '#ae7c20', '#deaa30', '#f8d04e', '#fff09a'), ('#5e2c14', '#ac521e', '#e27e2a', '#f9ac42', '#ffd87c'), ('#55201c', '#932f26', '#cc4a2e', '#ee7440', '#ffb06a')
SNOW = ('#274a46', '#5c8088', '#b4c8e4', '#e4eefa', '#ffffff')
PINK, ROSE, WHITE = ('#8a4068', '#d4749c', '#f8a8c8', '#ffcce0', '#fff0f6'), ('#8a2c50', '#d0507c', '#f47ca0', '#ffacc4', '#ffdce6'), ('#7a7058', '#c8b8a8', '#f4e4e0', '#fff6f2', '#ffffff')
# 나무마다 [봄, 여름, 가을, 겨울] 잎 색. 귤나무는 늘푸른나무라 가을에도 초록이고 겨울엔 눈만 얹힌다.
LOOK = {
    'cherry': (PINK, GREEN, RED, SNOW),
    'peach': (ROSE, GREEN, GOLD, SNOW),
    'apple': (WHITE, GREEN, FLAME, SNOW),
    'mandarin': (DEEP, DEEP, DEEP, DEEP),
}
SCENES = ('spring', 'summer', 'autumn', 'winter')
# 수관을 이루는 잎 덩어리 (x, y, 반지름): 나무마다 모양이 다르다.
CROWN = {
    'cherry': [(30, 14, 11), (18, 20, 11), (42, 20, 11), (11, 30, 9), (49, 30, 9), (24, 30, 12), (37, 31, 12)],
    'peach': [(30, 17, 12), (19, 24, 12), (41, 23, 12), (13, 33, 8), (47, 33, 8), (30, 32, 13)],
    'apple': [(24, 14, 12), (38, 15, 12), (15, 25, 12), (45, 26, 11), (30, 28, 14), (21, 35, 9), (40, 36, 9)],
    'mandarin': [(30, 16, 13), (20, 24, 12), (40, 24, 12), (30, 31, 14), (17, 33, 8), (43, 33, 8)],
}
YOUNG = [(30, 34, 8), (23, 40, 7), (37, 40, 7), (30, 43, 8)]


def blank():
    return np.zeros((TH, TW, 4), np.uint8)


def trunk(g, top, w0, w1, limbs):
    for y in range(top, 62):
        t = (y - top) / (61 - top)
        half = w1 + (w0 - w1) * t ** 2.2
        for x in range(math.floor(30 - half), math.ceil(30 + half)):
            u = (x + 0.5 - 30) / half
            g[y, x] = hexc(BARK[3 if u < -0.45 else 1 if u > 0.4 else 2])
        g[y, math.floor(30 - half) - 1] = g[y, math.ceil(30 + half)] = hexc(BARK[0])
    for side in limbs:
        for i in range(9):
            x, y = 30 + side * (2 + i), top + 8 - i
            g[y, x], g[y + 1, x] = hexc(BARK[2 if side < 0 else 1]), hexc(BARK[0])


def crown(g, lobes, ramp, seed, snow=False):
    """덩어리마다 왼쪽 위가 밝은 공. 가장자리는 잎 모양으로 들쭉날쭉하고, 바깥 테두리는 가장 어두운 단계."""
    rnd = random.Random(seed)
    tone = np.full((TH, TW), -1)
    for cx, cy, r in lobes:
        ph = rnd.random() * 6
        for y in range(TH):
            for x in range(TW):
                dx, dy = x + 0.5 - cx, y + 0.5 - cy
                a = math.atan2(dy, dx)
                rr = r + 0.9 * math.sin(a * 5 + ph) + 0.6 * math.sin(a * 9 + ph * 2)
                d = math.hypot(dx, dy) / rr
                if d > 1:
                    continue
                v = (-dx * 0.55 - dy * 0.8) / rr + 0.22 * math.sin(x * 1.9 + y * 0.7) * math.sin(y * 1.6 - x * 0.5)
                tone[y, x] = 4 if v > 0.62 else 3 if v > 0.18 else 2 if v > -0.34 else 1
                if d > 0.88 and v < 0.1:
                    tone[y, x] = 1
    solid = tone >= 0
    pad = np.pad(solid, 1)
    edge = solid & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    low = edge & (np.mgrid[0:TH, 0:TW][0] * 0.8 + np.mgrid[0:TH, 0:TW][1] * 0.35 > 26)
    tone[low] = 0
    tone[edge & ~low & (tone < 3)] = 1
    for y, x in np.argwhere(solid):
        g[y, x] = hexc(ramp[tone[y, x]])
        if snow and tone[y, x] >= 3:  # 늘푸른나무의 눈: 빛 받는 덩어리 위에만
            g[y, x] = hexc('#ffffff' if tone[y, x] == 4 else '#dcebf8')
    return solid


def petals(g, solid, colors, n, seed):
    """초록 잎 사이의 작은 꽃."""
    rnd = random.Random(seed)
    spots = [p for p in np.argwhere(solid) if 4 < p[0] < 44]
    for y, x in rnd.sample(spots, n):
        for dx, dy in ((0, 0), (1, 0), (0, 1)):
            if solid[min(TH - 1, y + dy), min(TW - 1, x + dx)]:
                g[y + dy, x + dx] = hexc(colors[0] if not (dx or dy) else colors[1])


DOTS = {'cherry': ('#8a1830', '#e03050', '#ff8c9c'), 'peach': ('#b04a48', '#ff9a7a', '#ffd8b8'), 'apple': ('#8c1c24', '#e83c38', '#ff9c84'), 'mandarin': ('#b04a10', '#ff9a24', '#ffd070')}
FRUIT_AT = {
    'cherry': [(16, 23), (28, 17), (41, 21), (10, 33), (22, 33), (35, 30), (47, 33), (29, 41)],
    'peach': [(19, 22), (34, 18), (44, 27), (13, 34), (27, 31), (40, 37)],
    'apple': [(17, 20), (31, 16), (44, 24), (12, 30), (26, 30), (38, 34), (22, 40), (46, 35)],
    'mandarin': [(21, 19), (35, 16), (43, 26), (17, 31), (29, 28), (39, 37), (25, 40)],
}


def fruit(g, kind, x, y):
    dark, body, lit = (hexc(c) for c in DOTS[kind])
    if kind == 'cherry':  # 두 알이 꼭지로 이어진다
        for k, (dx, dy) in enumerate(((-2, 3), (2, 4))):
            g[y + dy:y + dy + 3, x + dx:x + dx + 3] = body
            g[y + dy + 2, x + dx:x + dx + 3] = dark
            g[y + dy, x + dx] = lit
        for dx, dy in ((0, 0), (0, 1), (-1, 2), (1, 2), (2, 3)):
            g[y + dy, x + dx] = hexc('#3c6a2c')
        return
    n = 6 if kind == 'peach' else 5
    for j in range(n):
        for i in range(n):
            if (i in (0, n - 1)) and (j in (0, n - 1)):
                continue
            g[y + j, x + i] = dark if j == n - 1 or (i == n - 1 and j > 1) else lit if i <= 2 and j <= 2 and i + j <= 3 and i + j > 0 else body
    if kind == 'peach':
        g[y + 2:y + 5, x + 3] = dark
    g[y - 1, x + n // 2] = hexc('#3c6a2c')
    g[y - 1, x + n // 2 + 1] = hexc('#8cd05c')


for s, scene in enumerate(SCENES):
    for k, (kind, look) in enumerate(LOOK.items()):
        g = blank()
        trunk(g, 34, 5.2, 2.6, (-1, 1))
        solid = crown(g, CROWN[kind], look[s], 10 + k, snow=kind == 'mandarin' and scene == 'winter')
        if scene == 'spring':
            petals(g, solid, {'cherry': ('#ffffff', '#ffe4ee'), 'peach': ('#ffffff', '#ffd4e0'), 'apple': ('#ffb8cc', '#ffd8e2'), 'mandarin': ('#ffffff', '#fff0c0')}[kind], 26 if kind == 'mandarin' else 18, 40 + k)
        save(g, f'tree_{kind}_{scene}')
    leaf = (GREEN, GREEN, GOLD, SNOW)[s]
    g = blank()
    trunk(g, 42, 2.4, 1.6, ())
    crown(g, YOUNG, leaf, 60)
    save(g, f'tree_young_{scene}')
    g = blank()
    trunk(g, 50, 1.2, 0.9, ())
    crown(g, [(26, 48, 4), (34, 46, 4.6), (30, 43, 4)], leaf, 61)
    save(g, f'tree_sapling_{scene}')
for kind, spots in FRUIT_AT.items():
    g = blank()
    for x, y in spots:
        fruit(g, kind, x, y)
    save(g, f'fruits_{kind}')
    g = np.zeros((8, 8, 4), np.uint8)
    fruit(g, kind, 2 if kind == 'cherry' else 1, 0 if kind == 'cherry' else 1)
    save(g, f'fruit_drop_{kind}', 8)

# 심을 자리: 일군 흙 동그라미 (44x18)
for name, (edge, body, hi, lo) in {'': ('#6a4a30', '#b87c4c', '#dca068', '#935c3a'), '_winter': ('#6a5a5c', '#b4a098', '#f4faff', '#8a7470')}.items():
    g = np.zeros((18, 44, 4), np.uint8)
    for y in range(18):
        for x in range(44):
            d = math.hypot((x + 0.5 - 22) / 21.5, (y + 0.5 - 9) / 8.5)
            if d < 1:
                g[y, x] = hexc(edge if d > 0.88 else hi if (y + x // 7) % 5 == 1 and x % 7 < 5 else lo if (y + x // 7) % 5 == 3 and x % 7 < 5 else body)
    save(g, f'tree_spot{name}')

# ---------- 미리보기 ----------
sheet = Image.new('RGBA', (TW * 3 * 7 + 20, TH * 3 * 4), hexc('#ade766'))
for j, scene in enumerate(SCENES):
    if scene in ('autumn', 'winter'):
        sheet.paste(hexc('#dfc25a' if scene == 'autumn' else '#e9f3fc'), (0, j * TH * 3, sheet.width, (j + 1) * TH * 3))
    for i, n in enumerate(('sapling', 'young', 'cherry', 'peach', 'apple', 'mandarin')):
        im = Image.open(out / f'tree_{n}_{scene}.png').convert('RGBA').resize((TW * 3, TH * 3), Image.NEAREST)
        if i > 1 and j % 2:
            im.alpha_composite(Image.open(out / f'fruits_{n}.png').convert('RGBA').resize((TW * 3, TH * 3), Image.NEAREST))
        sheet.alpha_composite(im, (i * TW * 3, j * TH * 3))
sheet.convert('RGB').save(work / 'trees.png')
lands = Image.new('RGB', (1448, 1220))
for i, n in enumerate(('orchard_autumn', 'orchard_winter', 'orchard_night', 'orchard_night_winter')):
    lands.paste(Image.open(out / f'{n}.webp').convert('RGB').resize((720, 405), Image.NEAREST), ((i % 2) * 728, (i // 2) * 410))
lands.crop((0, 0, 1448, 816)).save(work / 'lands.png')
