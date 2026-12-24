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
land = Land(np.array(Image.open(src).convert('RGB')).astype(int), water=None, pockets=((0, 120, 61, 141),))
WINDOWS = ((227, 45, 5, 5),)
DROPS = [(150, 100, 0), (240, 100, 1), (330, 100, 2), (150, 160, 1), (240, 160, 2), (330, 160, 0)]
for name, g in (('', land.farm), ('_autumn', land.autumn([], DROPS, None)), ('_winter', land.winter())):
    solid = np.where(land.sky, 0, 255)  # 하늘은 sky.webp 가 따로 있다
    save(np.dstack([g, solid]).astype(np.uint8), f'orchard_front{name}')
    save(np.dstack([land.night(g, WINDOWS), solid]).astype(np.uint8), f'orchard_night{name}')

# ---------- 나무 (60x64, 밑동이 (30, 61)) ----------
# 도안은 60x64 (밑동 (30, 61)) 좌표로 적고, K 배로 줄여 TW x TH 에 그린다. 밑동은 (FX, FY).
K = 0.75
TW, TH = 46, 50
FX, FY = 23, 47


def at(x, y):
    """도안 좌표 → 그림 좌표."""
    return FX + (x - 30) * K, FY - (61 - y) * K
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
    'apricot': (PINK, GREEN, GOLD, SNOW),
    'plum': (WHITE, GREEN, RED, SNOW),
    'pear': (WHITE, GREEN, GOLD, SNOW),
    'persimmon': (GREEN, GREEN, FLAME, SNOW),
    'lemon': (DEEP, DEEP, DEEP, DEEP),
}
# 늘푸른나무: 가을에도 초록이고 겨울엔 눈만 얹힌다.
EVERGREEN = ('mandarin', 'lemon')
SCENES = ('spring', 'summer', 'autumn', 'winter')
# 수관을 이루는 잎 덩어리 (x, y, 반지름): 나무마다 모양이 다르다.
CROWN = {
    'cherry': [(30, 14, 11), (18, 20, 11), (42, 20, 11), (11, 30, 9), (49, 30, 9), (24, 30, 12), (37, 31, 12)],
    'peach': [(30, 17, 12), (19, 24, 12), (41, 23, 12), (13, 33, 8), (47, 33, 8), (30, 32, 13)],
    'apple': [(24, 14, 12), (38, 15, 12), (15, 25, 12), (45, 26, 11), (30, 28, 14), (21, 35, 9), (40, 36, 9)],
    'mandarin': [(30, 16, 13), (20, 24, 12), (40, 24, 12), (30, 31, 14), (17, 33, 8), (43, 33, 8)],
    'apricot': [(30, 15, 12), (19, 22, 11), (41, 22, 11), (14, 32, 8), (46, 32, 8), (30, 31, 13)],
    'plum': [(26, 14, 11), (37, 16, 11), (16, 25, 11), (44, 26, 10), (30, 28, 13), (22, 35, 9), (39, 35, 9)],
    'pear': [(30, 11, 10), (22, 20, 11), (38, 20, 11), (30, 27, 13), (16, 31, 8), (44, 31, 8), (30, 36, 9)],
    'persimmon': [(24, 16, 12), (38, 16, 12), (14, 27, 10), (46, 27, 10), (30, 29, 14), (20, 36, 8), (40, 36, 8)],
    'lemon': [(30, 15, 12), (19, 23, 12), (41, 23, 12), (30, 31, 13), (15, 33, 8), (45, 33, 8)],
}
YOUNG = [(30, 34, 8), (23, 40, 7), (37, 40, 7), (30, 43, 8)]
# 자라는 단계 (trunk 위 끝, 아래 굵기, 위 굵기, 곁가지, 잎 덩어리)
GROW = [
    (56, 0.6, 0.5, (), [(27, 54, 2.6), (33, 53, 2.8)]),
    (50, 1.2, 0.9, (), [(26, 48, 4), (34, 46, 4.6), (30, 43, 4)]),
    (46, 1.8, 1.2, (), [(30, 40, 6), (24, 44, 5), (36, 44, 5)]),
    (42, 2.4, 1.6, (), YOUNG),
    (38, 3.6, 2.0, (-1, 1), [(30, 26, 10), (21, 32, 9), (39, 32, 9), (30, 36, 10)]),
]


def blank():
    return np.zeros((TH, TW, 4), np.uint8)


def trunk(g, top, w0, w1, limbs):
    top = round(at(30, top)[1])
    w0, w1 = max(0.5, w0 * K), max(0.45, w1 * K)
    for y in range(top, FY + 1):
        t = (y - top) / max(1, FY - top)
        half = w1 + (w0 - w1) * t ** 2.2
        for x in range(math.floor(FX - half), math.ceil(FX + half)):
            u = (x + 0.5 - FX) / half
            g[y, x] = hexc(BARK[3 if u < -0.45 else 1 if u > 0.4 else 2])
        g[y, math.floor(FX - half) - 1] = g[y, math.ceil(FX + half)] = hexc(BARK[0])
    for side in limbs:
        for i in range(round(9 * K)):
            x, y = FX + side * (2 + i), top + round(8 * K) - i
            g[y, x], g[y + 1, x] = hexc(BARK[2 if side < 0 else 1]), hexc(BARK[0])


def crown(g, lobes, ramp, seed, snow=False):
    """덩어리마다 왼쪽 위가 밝은 공. 가장자리는 잎 모양으로 들쭉날쭉하고, 바깥 테두리는 가장 어두운 단계."""
    rnd = random.Random(seed)
    tone = np.full((TH, TW), -1)
    lobes = [(*at(x, y), r * K) for x, y, r in lobes]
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
    yy, xx = np.mgrid[0:TH, 0:TW]
    low = edge & ((61 - (FY - yy) / K) * 0.8 + (30 + (xx - FX) / K) * 0.35 > 26)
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
    spots = [p for p in np.argwhere(solid) if at(0, 4)[1] < p[0] < at(0, 44)[1]]
    for y, x in rnd.sample(spots, round(n * K * K)):
        for dx, dy in ((0, 0), (1, 0), (0, 1)):
            if solid[min(TH - 1, y + dy), min(TW - 1, x + dx)]:
                g[y + dy, x + dx] = hexc(colors[0] if not (dx or dy) else colors[1])


DOTS = {'cherry': ('#8a1830', '#e03050', '#ff8c9c'), 'peach': ('#b04a48', '#ff9a7a', '#ffd8b8'), 'apple': ('#8c1c24', '#e83c38', '#ff9c84'), 'mandarin': ('#b04a10', '#ff9a24', '#ffd070'),
        'apricot': ('#b8601c', '#ffaa3a', '#ffe0a0'), 'plum': ('#4a1a40', '#a03a80', '#e090c8'), 'pear': ('#8a7020', '#e0c858', '#fff4b0'),
        'persimmon': ('#a83c10', '#ff7a1c', '#ffc070'), 'lemon': ('#a88a10', '#ffe030', '#fff8a8')}
FRUIT_AT = {  # 도안 좌표. 열매 i 는 i 번째 자리에 달린다. 앞의 넷은 수관에 고루 퍼져 있다.
    'cherry': [(16, 23), (41, 21), (22, 33), (47, 33), (28, 17), (10, 33), (35, 30), (29, 41)],
    'peach': [(19, 22), (44, 27), (13, 34), (40, 37), (34, 18), (27, 31), (23, 40), (7, 25)],
    'apple': [(17, 20), (44, 24), (12, 30), (38, 34), (31, 16), (26, 30), (22, 40), (46, 35)],
    'mandarin': [(21, 19), (43, 26), (17, 31), (39, 37), (35, 16), (29, 28), (25, 40), (46, 33)],
    'apricot': [(18, 21), (43, 24), (13, 33), (41, 35), (32, 15), (27, 30), (23, 39), (8, 28)],
    'plum': [(15, 21), (42, 22), (11, 31), (39, 34), (29, 14), (25, 29), (21, 39), (46, 32)],
    'pear': [(20, 17), (40, 19), (15, 30), (40, 33), (30, 9), (27, 26), (24, 37), (45, 28)],
    'persimmon': [(16, 20), (42, 20), (10, 30), (42, 32), (30, 14), (26, 28), (21, 38), (47, 28)],
    'lemon': [(20, 18), (42, 24), (16, 30), (38, 36), (34, 14), (28, 27), (24, 39), (46, 32)],
}


def fruit(g, kind, x, y):
    dark, body, lit = (hexc(c) for c in DOTS[kind])
    if kind == 'cherry':  # 두 알이 꼭지로 이어진다
        for k, (dx, dy) in enumerate(((-3, 3), (2, 4))):
            g[y + dy:y + dy + 4, x + dx:x + dx + 4] = body
            g[y + dy + 3, x + dx:x + dx + 4] = dark
            g[y + dy + 3, x + dx], g[y + dy, x + dx + 3] = 0, 0
            g[y + dy + 1, x + dx + 1] = lit
        for dx, dy in ((0, 0), (0, 1), (-1, 2), (1, 2), (2, 3)):
            g[y + dy, x + dx] = hexc('#3c6a2c')
        return
    n = 7 if kind in ('peach', 'apricot', 'persimmon') else 6
    for j in range(n):
        for i in range(n):
            if (i in (0, n - 1)) and (j in (0, n - 1)):
                continue
            if kind == 'pear' and j < 2 and i in (0, n - 1):  # 배: 위가 좁다
                continue
            if kind == 'lemon' and j in (0, n - 1) and i in (1, n - 2):  # 레몬: 양끝이 뾰족한 타원
                continue
            g[y + j, x + i] = dark if j == n - 1 or (i == n - 1 and j > 1) else lit if i <= 2 and j <= 2 and i + j <= 3 and i + j > 0 else body
    if kind in ('peach', 'apricot'):
        g[y + 2:y + 6, x + 3] = dark
    if kind == 'persimmon':  # 감꼭지: 짙은 초록 네 잎
        g[y, x + 1:x + 6] = hexc('#3c6a2c')
        g[y + 1, x + 3] = hexc('#3c6a2c')
        g[y - 1, x + 3] = hexc('#6a4a2c')
        return
    g[y - 1, x + n // 2] = hexc('#3c6a2c')
    g[y - 1, x + n // 2 + 1] = hexc('#8cd05c')


for s, scene in enumerate(SCENES):
    for k, (kind, look) in enumerate(LOOK.items()):
        g = blank()
        trunk(g, 34, 5.2, 2.6, (-1, 1))
        solid = crown(g, CROWN[kind], look[s], 10 + k, snow=kind in EVERGREEN and scene == 'winter')
        if scene == 'spring':
            petals(g, solid, {'cherry': ('#ffffff', '#ffe4ee'), 'peach': ('#ffffff', '#ffd4e0'), 'apple': ('#ffb8cc', '#ffd8e2'), 'mandarin': ('#ffffff', '#fff0c0'),
                              'apricot': ('#ffffff', '#ffd8e4'), 'plum': ('#ffe4f0', '#ffffff'), 'pear': ('#fff8e8', '#ffffff'), 'persimmon': ('#fff4c0', '#ffe890'), 'lemon': ('#ffffff', '#fff8d0')}[kind],
                   26 if kind in EVERGREEN else 18, 40 + k)
        save(g, f'tree_{kind}_{scene}')
    # 묘목이 하루에 한 단계씩 자란다: 새싹 → 묘목 → 작은 나무 → 어린 나무 → 큰 어린 나무 → (다 자란 나무).
    leaf = (GREEN, GREEN, GOLD, SNOW)[s]
    for k, (top, w0, w1, limbs, lobes) in enumerate(GROW):
        g = blank()
        trunk(g, top, w0, w1, limbs)
        crown(g, lobes, leaf, 60 + k)
        save(g, f'tree_grow{k}_{scene}')
    # 열매를 다 따고 남은 밑동. 나이테가 보이는 잘린 윗면.
    if scene in ('summer', 'winter'):
        g = blank()
        trunk(g, 55, 5.6, 5.0, ())
        top = ('#ffffff', '#dcebf8', '#b4c8e4') if scene == 'winter' else ('#e8c48a', '#c89a5e', '#94603e')
        cy = round(at(30, 55)[1])
        for y in range(cy - 2, cy + 2):
            for x in range(FX - 6, FX + 6):
                d = math.hypot((x + 0.5 - FX) / (6.6 * K), (y + 0.5 - cy) / 1.6)
                if d < 1:
                    g[y, x] = hexc(BARK[0] if d > 0.82 else top[2] if 0.45 < d < 0.62 else top[0] if d < 0.3 else top[1])
        save(g, 'tree_stump' + ('_winter' if scene == 'winter' else ''))
# 열매 한 알 그림은 10x10, 그 안에서 열매를 그리기 시작하는 점.
DROP_AT = {'cherry': (4, 0), 'peach': (1, 1), 'apple': (1, 1), 'mandarin': (1, 1), 'apricot': (1, 1), 'plum': (2, 2), 'pear': (2, 2), 'persimmon': (1, 2), 'lemon': (2, 2)}
spots_ts = {}
for kind, spots in FRUIT_AT.items():
    g = blank()
    ts = []
    for x, y in spots:
        cx, cy = at(x + 2.5, y + 2.5)  # 옛 열매(5px)의 가운데
        ox, oy = DROP_AT[kind]
        tx, ty = round(cx - 5), round(cy - 5)
        ts.append((tx, ty))
        fruit(g, kind, tx + ox, ty + oy)
    spots_ts[kind] = ts
    save(g, f'fruits_{kind}')
    g = np.zeros((10, 10, 4), np.uint8)
    fruit(g, kind, *DROP_AT[kind])
    save(g, f'fruit_drop_{kind}', 8)
# src/game/orchard.ts 의 FRUIT_AT 에 옮겨 적을 값 (열매 한 알 그림의 왼쪽 위)
(work / 'fruit_at.json').write_text(__import__('json').dumps(spots_ts))

# 과일 따기 도구: 긴 장대 끝에 갈퀴 달린 그물망 (24px, 도구 칸 그림과 같은 크기)
WOOD = [hexc(c) for c in ('#4a2a16', '#8a5428', '#c08848', '#e8b874')]
WIRE = [hexc(c) for c in ('#3a4250', '#7f89a6', '#ced8dd', '#eef4fa')]
NET = [hexc(c) for c in ('#2c6a38', '#4f9a40', '#7cc04c')]
g = np.zeros((24, 24, 4), np.uint8)
for t in range(15):  # 장대: 왼쪽 아래에서 오른쪽 위로
    x, y = 2 + t, 22 - t
    g[y, x], g[y, x + 1], g[y + 1, x + 1] = WOOD[3], WOOD[2], WOOD[0]
for y in range(2, 10):  # 그물망 주머니
    for x in range(14, 22):
        d = math.hypot((x + 0.5 - 18) / 4.2, (y + 0.5 - 5.5) / 4.2)
        if d < 1:
            g[y, x] = WIRE[0] if d > 0.8 else NET[(x + y) % 2 + (1 if y < 5 else 0)]
for x in range(13, 23, 2):  # 갈퀴 이빨
    g[1, x] = WIRE[3]
    g[2, x] = WIRE[2]
for x in range(13, 23):
    g[3, x] = WIRE[1] if x % 2 else WIRE[2]
fruit(g, 'apple', 16, 5)
save(g, 'picker', 8)

# 가지치기 도구: 빨간 손잡이 전지가위 (굵은 손잡이 두 갈래 + 굽은 날)
RED = [hexc(c) for c in ('#5e1a16', '#a8322a', '#e0503c', '#f88a6a')]
g = np.zeros((24, 24, 4), np.uint8)


def stroke(g, pts, w, ramp):
    """점들을 잇는 굵은 선. 왼쪽 위가 밝고, 테두리는 가장 어두운 색."""
    m = np.zeros((24, 24), bool)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for t in np.linspace(0, 1, 40):
            x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            for yy in range(24):
                for xx in range(24):
                    if math.hypot(xx + 0.5 - x, yy + 0.5 - y) < w / 2:
                        m[yy, xx] = True
    pad = np.pad(m, 1)
    edge = m & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    for yy, xx in np.argwhere(m):
        lit = not pad[yy, xx + 1] or not pad[yy + 1, xx + 1]
        g[yy, xx] = ramp[0] if edge[yy, xx] and not lit else ramp[-1] if lit and edge[yy, xx] else ramp[len(ramp) // 2]


stroke(g, [(12, 10), (16, 17), (19, 20)], 3.4, RED)   # 손잡이
stroke(g, [(12, 10), (8, 17), (5, 20)], 3.4, RED)
stroke(g, [(12, 10), (9, 5), (9, 1)], 3.0, WIRE)      # 날
stroke(g, [(12, 10), (15, 5), (14, 1.5)], 2.4, WIRE)
g[9:11, 11:13] = hexc('#ffd04a')  # 축
g[9, 11] = hexc('#fff09a')
save(g, 'shears', 8)

# 심을 자리: 일군 흙 동그라미 (34x14)
for name, (edge, body, hi, lo) in {'': ('#6a4a30', '#b87c4c', '#dca068', '#935c3a'), '_winter': ('#6a5a5c', '#b4a098', '#f4faff', '#8a7470')}.items():
    g = np.zeros((14, 34, 4), np.uint8)
    for y in range(14):
        for x in range(34):
            d = math.hypot((x + 0.5 - 17) / 16.5, (y + 0.5 - 7) / 6.5)
            if d < 1:
                g[y, x] = hexc(edge if d > 0.88 else hi if (y + x // 7) % 5 == 1 and x % 7 < 5 else lo if (y + x // 7) % 5 == 3 and x % 7 < 5 else body)
    save(g, f'tree_spot{name}')

# ---------- 미리보기 ----------
sheet = Image.new('RGBA', (TW * 3 * 12 + 20, TH * 3 * 4), hexc('#ade766'))
for j, scene in enumerate(SCENES):
    if scene in ('autumn', 'winter'):
        sheet.paste(hexc('#dfc25a' if scene == 'autumn' else '#e9f3fc'), (0, j * TH * 3, sheet.width, (j + 1) * TH * 3))
    for i, n in enumerate(('grow0', 'grow2', 'grow4', 'cherry', 'peach', 'apple', 'mandarin', 'apricot', 'plum', 'pear', 'persimmon', 'lemon')):
        im = Image.open(out / f'tree_{n}_{scene}.png').convert('RGBA').resize((TW * 3, TH * 3), Image.NEAREST)
        if i > 2 and j % 2:
            im.alpha_composite(Image.open(out / f'fruits_{n}.png').convert('RGBA').resize((TW * 3, TH * 3), Image.NEAREST))
        sheet.alpha_composite(im, (i * TW * 3, j * TH * 3))
sheet.convert('RGB').save(work / 'trees.png')
lands = Image.new('RGB', (1448, 1220))
for i, n in enumerate(('orchard_front_autumn', 'orchard_front_winter', 'orchard_night', 'orchard_night_winter')):
    lands.paste(Image.open(out / f'{n}.webp').convert('RGB').resize((720, 405), Image.NEAREST), ((i % 2) * 728, (i // 2) * 410))
lands.crop((0, 0, 1448, 816)).save(work / 'lands.png')
