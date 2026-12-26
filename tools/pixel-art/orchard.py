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
for name, g in (('', land.farm), ('_spring', land.spring()), ('_autumn', land.autumn([], DROPS, None)), ('_winter', land.winter())):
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


# ---------- 미니 나무: 짧은 기둥 위에 가로세로 1:1 의 큰 둥근 수관, 큰 열매 세 알 ----------
# 아래는 그림 좌표(46x50, 밑동 (FX, FY))로 바로 적는다.
CROWN_C = (23, 24)  # 다 자란 수관의 가운데


def mini_trunk(g, top, half_top, half_bottom, flare=True):
    """짧고 통통한 기둥. 왼쪽이 밝고, 바깥 줄은 가장 어둡다. 밑동은 살짝 퍼진다."""
    for y in range(top, FY + 1):
        t = (y - top) / max(1, FY - top)
        half = half_top + (half_bottom - half_top) * t ** 1.6 + (0.8 if flare and y == FY else 0)
        x0, x1 = math.floor(FX - half), math.ceil(FX + half)
        for x in range(x0, x1):
            u = (x + 0.5 - FX) / half
            g[y, x] = hexc(BARK[3 if u < -0.35 else 1 if u > 0.35 else 2])
        g[y, x0 - 1] = g[y, x1] = hexc(BARK[0])
    g[FY, math.floor(FX - half_bottom) - 1:math.ceil(FX + half_bottom) + 1] = hexc(BARK[0])


def mini_crown(g, lobes, ramp, seed, snow=False, wob=1.0):
    """둥근 덩어리를 겹친 수관. 덩어리마다 왼쪽 위가 밝고, 바깥 테두리는 같은 색 계열의 가장 어두운 단계."""
    rnd = random.Random(seed)
    tone = np.full((TH, TW), -1)
    for cx, cy, r in lobes:
        ph = rnd.random() * 6
        for y in range(TH):
            for x in range(TW):
                dx, dy = x + 0.5 - cx, y + 0.5 - cy
                a = math.atan2(dy, dx)
                rr = r + wob * (0.7 * math.sin(a * 5 + ph) + 0.4 * math.sin(a * 9 + ph * 2))
                d = math.hypot(dx, dy) / rr
                if d > 1:
                    continue
                v = (-dx * 0.55 - dy * 0.8) / rr + 0.18 * math.sin(x * 1.9 + y * 0.7) * math.sin(y * 1.6 - x * 0.5)
                k = 4 if v > 0.62 else 3 if v > 0.15 else 2 if v > -0.38 else 1
                tone[y, x] = max(tone[y, x], k) if tone[y, x] >= 0 and d > 0.7 else k
    solid = tone >= 0
    pad = np.pad(solid, 1)
    edge = solid & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    yy, xx = np.mgrid[0:TH, 0:TW]
    low = edge & ((yy - CROWN_C[1]) * 0.8 + (xx - CROWN_C[0]) * 0.5 > -2)
    tone[low] = 0
    tone[edge & ~low] = 1
    for y, x in np.argwhere(solid):
        g[y, x] = hexc(ramp[tone[y, x]])
        if snow and tone[y, x] >= 3:  # 늘푸른나무의 눈: 빛 받는 윗면에만
            g[y, x] = hexc('#ffffff' if tone[y, x] == 4 else '#dcebf8')
    return solid


def mini_petals(g, solid, colors, n, seed):
    """잎 사이의 작은 꽃 (봄)."""
    rnd = random.Random(seed)
    spots = [p for p in np.argwhere(solid) if 8 < p[0] < 36 and 8 < p[1] < 38]
    for y, x in rnd.sample(spots, n):
        for dx, dy in ((0, 0), (1, 0), (0, 1)):
            if solid[y + dy, x + dx]:
                g[y + dy, x + dx] = hexc(colors[0] if not (dx or dy) else colors[1])


def twigs(g, solid, ramp, center, reach, seed):
    """가지치기할 때가 된 나무: 수관 밖으로 삐죽 웃자란 잔가지와 잎 뭉치. 가지는 1px 나무색, 끝에 작은 잎 뭉치."""
    rnd = random.Random(seed)
    cx, cy = center
    for n in range(7):
        a = math.radians(-200 + n * 37 + rnd.uniform(-9, 9))  # 아래쪽(기둥 쪽)은 비운다
        # 수관 가장자리를 찾아 거기서 밖으로 뻗는다.
        r = 2
        while r < 30:
            x, y = round(cx + math.cos(a) * r), round(cy + math.sin(a) * r)
            if not (0 <= x < TW and 0 <= y < TH) or not solid[y, x]:
                break
            r += 1
        length = rnd.randint(reach - 1, reach + 2)
        end = None
        for t in range(length):
            x, y = round(cx + math.cos(a) * (r + t)), round(cy + math.sin(a) * (r + t))
            if not (1 <= x < TW - 2 and 1 <= y < TH - 2):
                break
            g[y, x] = hexc(BARK[1] if t % 3 else BARK[2])
            end = (x, y)
        if end and n % 2 == 0:  # 둘 중 하나는 끝에 잎 뭉치
            ex, ey = end
            for dx, dy, k in ((0, 0, 3), (1, 0, 2), (0, 1, 2), (1, 1, 1), (-1, 0, 2), (0, -1, 3)):
                if 0 <= ex + dx < TW and 0 <= ey + dy < TH:
                    g[ey + dy, ex + dx] = hexc(ramp[k])


# 다 자란 수관: 가운데 큰 공 하나에 둘레의 작은 공들 (나무마다 조금씩 다르게 흔든다). 폭 ≈ 높이 ≈ 30px.
def full_lobes(seed):
    rnd = random.Random(seed)
    j = lambda: rnd.uniform(-1, 1)
    cx, cy = CROWN_C
    return [(cx, cy, 12.5), (cx - 8 + j(), cy + 3 + j(), 7.5), (cx + 8 + j(), cy + 3 + j(), 7.5), (cx - 5 + j(), cy - 7 + j(), 7.5), (cx + 5 + j(), cy - 7 + j(), 7.5), (cx + j(), cy + 6, 9)]


# 묘목이 하루에 한 단계씩 자란다: 새싹 → 막대 묘목 → 작은 공 → 어린 나무 → 큰 어린 나무 → (다 자란 나무).
GROW_MINI = [  # (기둥 위 끝, 위 굵기, 아래 굵기, 잎 덩어리)
    (44, 0.5, 0.6, [(21, 43, 2.2), (25, 42, 2.4)]),
    (40, 0.6, 0.8, [(23, 38, 3.6), (20, 40, 2.4), (26, 40, 2.4)]),
    (38, 0.9, 1.3, [(23, 33, 5.2), (19, 36, 3.4), (27, 36, 3.4)]),
    (38, 1.4, 1.9, [(23, 30, 7.4), (17, 33, 4.6), (29, 33, 4.6), (23, 34, 5.5)]),
    (38, 1.8, 2.4, [(23, 27, 9.8), (16, 30, 5.6), (30, 30, 5.6), (19, 21, 5.4), (27, 21, 5.4), (23, 32, 7)]),
]

# 열매 (12x12 그림, 큰 열매): 테두리 · 그늘 · 몸 · 빛 · 반짝 (+ 과일마다 덧칠하는 색)
# 과일마다 실루엣 · 색 · 잎과 꼭지를 따로 그려 작게 보여도 무엇인지 알아보게 한다.
DOTS = {'cherry': ('#5e0a1c', '#a8122e', '#dc1e40', '#ff6c80', '#ffe0e6'), 'peach': ('#a44a3c', '#f0846a', '#ffb08e', '#ffd4b8', '#fff4ec'),
        'apple': ('#6a0e16', '#b81e24', '#e8322e', '#ff7a62', '#ffe0d4'), 'mandarin': ('#9a3a06', '#e8660c', '#ff8c1a', '#ffb456', '#fff0c8'),
        'apricot': ('#a05810', '#f09a28', '#ffc040', '#ffe08a', '#fff8e0'), 'plum': ('#2a0e3a', '#4e2470', '#7a3aa8', '#a870d8', '#efe0ff'),
        'pear': ('#6e6a14', '#b4b42c', '#d8dc4a', '#eef088', '#fffde0'), 'persimmon': ('#8a2a06', '#d24e0c', '#f46c14', '#ffa050', '#ffe4c4'),
        'lemon': ('#8a7008', '#e0bc10', '#ffe228', '#fff27a', '#fffee4')}
LEAF = ('#24582c', '#3f8a3a', '#7cc04c')  # 잎: 테두리 · 몸 · 잎맥 쪽 빛
STEM = '#5a3a22'
# 실루엣: (가운데 x, y, 가로 반지름, 세로 반지름) 와 안쪽인지 정하는 함수.
SHAPE = {
    'apple': (6, 6.9, 5.2, 4.9),
    'pear': (6, 7.6, 4.3, 4.3),
    'lemon': (6, 6.6, 5.0, 3.9),
    'persimmon': (6, 7.0, 5.3, 4.4),
    'mandarin': (6, 7.0, 5.5, 4.4),
    'plum': (6, 6.6, 4.1, 5.0),
    'peach': (6, 7.0, 4.9, 4.7),
    'apricot': (6, 7.4, 4.2, 4.1),
}


def inside(kind, x, y):
    cx, cy, rx, ry = SHAPE[kind]
    dx, dy = (x - cx) / rx, (y - cy) / ry
    if kind == 'apple':  # 위가 살짝 넓고, 꼭지 자리가 쏙 들어간다
        if y < 3.0 and abs(x - 6) < 1.1:
            return False
        return dx * dx + (dy * (1.12 if dy > 0 else 0.95)) ** 2 < 1
    if kind == 'pear':  # 아래는 넓고 위는 좁은 조롱박
        return dx * dx + dy * dy < 1 or ((x - 6) / 2.5) ** 2 + ((y - 3.6) / 2.6) ** 2 < 1 or (3.6 < y < 7 and abs(x - 6) < 2.5 + (y - 3.6) * 0.5)
    if kind == 'lemon':  # 가로로 긴 타원 + 양끝 꼭지
        return dx * dx + dy * dy < 1 or (abs(y - cy) < 1.0 and abs(x - cx) < rx + 0.95)
    if kind == 'persimmon':  # 네모난 듯 납작
        return abs(dx) ** 3 + abs(dy) ** 3 < 1
    if kind == 'peach':  # 둥근데 위가 뾰족
        return dx * dx + dy * dy < 1 or (1.4 < y < cy - ry + 1.6 and abs(x - 6.3) < (y - 1.4) * 0.9)
    return dx * dx + dy * dy < 1


def paint(g, ox, oy, m, kind, nrm):
    """마스크 m 을 빛(왼쪽 위) · 몸 · 그늘 · 테두리로 칠한다. nrm(x, y) 는 그 점의 기울기 (-1~1, -1~1)."""
    edge, shade, body, lit, shine = (hexc(c) for c in DOTS[kind])
    pad = np.pad(m, 1)
    rim = m & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    for y, x in np.argwhere(m):
        nx, ny = nrm(x + 0.5, y + 0.5)
        v = -nx * 0.6 - ny * 0.8
        c = edge if rim[y, x] else lit if v > 0.5 else body if v > -0.25 else shade
        g[oy + y, ox + x] = c
    return rim


def fruit(g, kind, x, y):
    """(x, y) = 12x12 그림의 왼쪽 위."""
    put = lambda px, py, c: g.__setitem__((y + py, x + px), hexc(c) if isinstance(c, str) else c)
    edge, shade, body, lit, shine = DOTS[kind]
    if kind == 'cherry':  # 두 알 + V 모양 긴 꼭지 + 잎 한 장
        m = np.zeros((12, 12), bool)
        for cx, cy in ((3.4, 8.7), (8.7, 9.0)):
            for j in range(12):
                for i in range(12):
                    if (i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 < 2.9 ** 2:
                        m[j, i] = True
        def nrm(px, py):
            cx, cy = (3.4, 8.7) if px < 6 else (8.7, 9.0)
            return (px - cx) / 2.9, (py - cy) / 2.9
        paint(g, x, y, m, kind, nrm)
        for px, py in ((6, 0), (5, 1), (5, 2), (4, 3), (4, 4), (3, 5), (7, 1), (7, 2), (8, 3), (8, 4), (8, 5)):
            put(px, py, LEAF[0])
        for px, py, c in ((7, 0, LEAF[1]), (8, 0, LEAF[1]), (9, 0, LEAF[2]), (8, 1, LEAF[1]), (9, 1, LEAF[1]), (10, 1, LEAF[0])):
            put(px, py, c)
        put(2, 7, shine), put(7, 8, shine)
        return
    cx, cy, rx, ry = SHAPE[kind]
    m = np.array([[inside(kind, i + 0.5, j + 0.5) for i in range(12)] for j in range(12)])
    paint(g, x, y, m, kind, lambda px, py: ((px - cx) / rx, (py - cy) / ry))
    body_px = [(i, j) for j in range(12) for i in range(12) if m[j, i]]
    is_body = lambda i, j: (y + j < g.shape[0] and x + i < g.shape[1]) and tuple(g[y + j, x + i][:3]) == tuple(hexc(body)[:3])
    if kind == 'peach':  # 오른쪽 볼이 붉고, 세로 골, 잎 두 장
        for i, j in body_px:
            if (i - cx) / rx > 0.15 and is_body(i, j):
                put(i, j, '#ff6a6a')
        for j in range(3, 8):
            put(6 + (j > 5), j, shade)
        for px, py, c in ((7, 0, LEAF[1]), (8, 0, LEAF[2]), (8, 1, LEAF[1]), (9, 1, LEAF[0]), (4, 1, LEAF[1]), (3, 1, LEAF[0]), (6, 1, STEM)):
            put(px, py, c)
    elif kind == 'apricot':  # 노란 몸에 왼쪽 아래 주황 볼, 짧은 골
        for i, j in body_px:
            if (i - cx) / rx < 0.1 and (j - cy) / ry > 0.05 and is_body(i, j):
                put(i, j, '#ff8a3a')
        for j in (4, 5, 6):
            put(6, j, shade)
        put(6, 3, STEM)
    elif kind == 'apple':  # 갈색 꼭지 + 오른쪽으로 뻗은 잎
        put(6, 1, STEM), put(6, 2, STEM), put(5, 0, STEM)
        for px, py, c in ((7, 1, LEAF[1]), (8, 1, LEAF[1]), (8, 0, LEAF[2]), (9, 0, LEAF[1]), (9, 1, LEAF[0]), (10, 0, LEAF[0])):
            put(px, py, c)
    elif kind == 'pear':  # 기운 꼭지 + 왼쪽 잎, 몸에 갈색 반점
        put(6, 0, STEM), put(7, 0, STEM)
        for px, py, c in ((4, 1, LEAF[1]), (3, 1, LEAF[0]), (4, 0, LEAF[2]), (3, 0, LEAF[1])):
            put(px, py, c)
        for i, j in ((4, 8), (7, 9), (8, 6)):
            if m[j, i] and is_body(i, j):
                put(i, j, '#a89a30')
    elif kind == 'mandarin':  # 오톨도톨 껍질 + 가운데 작은 초록 꼭지
        for i, j in body_px:
            if (i * 3 + j * 5) % 7 == 0 and is_body(i, j):
                put(i, j, shade)
        for px, py, c in ((5, 2, LEAF[0]), (6, 2, LEAF[1]), (7, 2, LEAF[0]), (6, 1, LEAF[1])):
            put(px, py, c)
    elif kind == 'persimmon':  # 납작한 윗면에 큰 네 잎 꼭지
        for px, py, c in ((3, 2, LEAF[0]), (4, 2, LEAF[1]), (5, 2, LEAF[1]), (6, 2, LEAF[2]), (7, 2, LEAF[1]), (8, 2, LEAF[1]), (9, 2, LEAF[0]),
                          (4, 1, LEAF[1]), (8, 1, LEAF[1]), (5, 3, LEAF[0]), (7, 3, LEAF[0]), (6, 3, LEAF[1]), (6, 1, STEM)):
            put(px, py, c)
    elif kind == 'plum':  # 보랏빛 몸에 뽀얀 분(粉), 짧은 꼭지
        for i, j in body_px:
            if -0.75 < (i - cx) / rx < -0.1 and -0.5 < (j - cy) / ry < 0.4 and is_body(i, j):
                put(i, j, '#b496dc')
        put(6, 1, STEM), put(6, 0, STEM)
    elif kind == 'lemon':  # 양끝 꼭지는 연둣빛, 위에 잎 한 장
        put(0, 6, '#c8c020'), put(11, 6, '#c8c020')
        for px, py, c in ((7, 2, LEAF[1]), (8, 1, LEAF[1]), (9, 1, LEAF[2]), (9, 2, LEAF[0]), (6, 2, STEM)):
            put(px, py, c)
    # 반짝: 빛 받는 쪽 한 점 (+ 옆 한 점)
    sx, sy = round(cx - rx * 0.45), round(cy - ry * 0.45)
    if m[sy, sx]:
        put(sx, sy, shine)
        if m[sy, sx + 1]:
            put(sx + 1, sy, lit)


# 나무에 달리는 큰 열매 세 알의 자리 (12x12 열매 그림의 왼쪽 위, 그림 좌표). src/game/orchard.ts 의 FRUIT_AT 과 같다.
FRUIT_SPOTS = [(9, 13), (24, 15), (15, 25)]

for s, scene in enumerate(SCENES):
    for k, (kind, look) in enumerate(LOOK.items()):
        g = blank()
        mini_trunk(g, 34, 2.2, 3.0)
        solid = mini_crown(g, full_lobes(10 + k), look[s], 10 + k, snow=kind in EVERGREEN and scene == 'winter')
        if scene == 'spring':
            mini_petals(g, solid, {'cherry': ('#ffffff', '#ffe4ee'), 'peach': ('#ffffff', '#ffd4e0'), 'apple': ('#ffb8cc', '#ffd8e2'), 'mandarin': ('#ffffff', '#fff0c0'),
                                   'apricot': ('#ffffff', '#ffd8e4'), 'plum': ('#ffe4f0', '#ffffff'), 'pear': ('#fff8e8', '#ffffff'), 'persimmon': ('#fff4c0', '#ffe890'), 'lemon': ('#ffffff', '#fff8d0')}[kind],
                        16 if kind in EVERGREEN else 12, 40 + k)
        save(g, f'tree_{kind}_{scene}')
        # 가지치기 상태: 웃자람(가지치기할 때) · 다듬음(가지치기한 뒤). 작물처럼 그림만 봐도 상태가 보이게.
        for state in ('shaggy', 'neat'):
            g = blank()
            mini_trunk(g, 34, 2.2, 3.0)
            lobes = full_lobes(10 + k)
            if state == 'neat':  # 둥글게 다듬어 테두리가 매끈하고 조금 작다
                lobes = [(x, y, r * 0.92) for x, y, r in lobes]
            solid = mini_crown(g, lobes, look[s], 10 + k, snow=kind in EVERGREEN and scene == 'winter', wob=1.9 if state == 'shaggy' else 0.15)
            if state == 'shaggy':
                twigs(g, solid, look[s], CROWN_C, 4, 70 + k)
            if scene == 'spring':
                mini_petals(g, solid, {'cherry': ('#ffffff', '#ffe4ee'), 'peach': ('#ffffff', '#ffd4e0'), 'apple': ('#ffb8cc', '#ffd8e2'), 'mandarin': ('#ffffff', '#fff0c0'),
                                       'apricot': ('#ffffff', '#ffd8e4'), 'plum': ('#ffe4f0', '#ffffff'), 'pear': ('#fff8e8', '#ffffff'), 'persimmon': ('#fff4c0', '#ffe890'), 'lemon': ('#ffffff', '#fff8d0')}[kind],
                            16 if kind in EVERGREEN else 12, 40 + k)
            save(g, f'tree_{kind}_{state}_{scene}')
    leaf = (GREEN, GREEN, GOLD, SNOW)[s]
    for k, (top, w1, w0, lobes) in enumerate(GROW_MINI):
        g = blank()
        mini_trunk(g, top, w1, w0, flare=k >= 3)
        mini_crown(g, lobes, leaf, 60 + k)
        save(g, f'tree_grow{k}_{scene}')
        if k == 2:  # 가지치기할 수 있게 된 묘목도 웃자람 · 다듬음 두 모습
            for state in ('shaggy', 'neat'):
                g = blank()
                mini_trunk(g, top, w1, w0, flare=False)
                ls = [(x, y, r * (0.9 if state == 'neat' else 1)) for x, y, r in lobes]
                solid = mini_crown(g, ls, leaf, 60 + k, wob=1.9 if state == 'shaggy' else 0.15)
                if state == 'shaggy':
                    twigs(g, solid, leaf, (23, 34), 3, 90)
                save(g, f'tree_grow{k}_{state}_{scene}')
    # 열매를 다 따고 남은 밑동: 나이테가 보이는 잘린 윗면.
    if scene in ('summer', 'winter'):
        g = blank()
        mini_trunk(g, 43, 3.2, 3.6)
        top = ('#ffffff', '#dcebf8', '#b4c8e4') if scene == 'winter' else ('#e8c48a', '#c89a5e', '#94603e')
        cy = 43
        for y in range(cy - 2, cy + 2):
            for x in range(FX - 5, FX + 5):
                d = math.hypot((x + 0.5 - FX) / 4.6, (y + 0.5 - cy) / 1.6)
                if d < 1:
                    g[y, x] = hexc(BARK[0] if d > 0.82 else top[2] if 0.45 < d < 0.62 else top[0] if d < 0.3 else top[1])
        save(g, 'tree_stump' + ('_winter' if scene == 'winter' else ''))
for kind in DOTS:
    g = blank()
    for x, y in FRUIT_SPOTS:
        fruit(g, kind, x, y)
    save(g, f'fruits_{kind}')
    g = np.zeros((12, 12, 4), np.uint8)
    fruit(g, kind, 0, 0)
    save(g, f'fruit_drop_{kind}', 8)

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
for (dx, dy), c in {(1, 0): '#e83c38', (2, 0): '#e83c38', (0, 1): '#ff8a72', (1, 1): '#e83c38', (2, 1): '#e83c38', (3, 1): '#b8282c', (0, 2): '#e83c38', (1, 2): '#e83c38', (2, 2): '#b8282c', (3, 2): '#b8282c', (1, 3): '#701820', (2, 3): '#701820'}.items():
    g[5 + dy, 16 + dx] = hexc(c)  # 그물 속 사과 한 알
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

# 삽: 나무 자루 + D 손잡이 (오른쪽 위), 쇠 날 (왼쪽 아래). 풀밭을 일구고 밑동을 파낸다.
WOOD = [hexc(c) for c in ('#4a2c18', '#8a5a32', '#c08850', '#e4b478')]
g = np.zeros((24, 24, 4), np.uint8)
stroke(g, [(17, 6), (9, 14)], 3.0, WOOD)                       # 자루
stroke(g, [(16, 4), (19, 2), (22, 5), (19, 8), (16, 4)], 2.2, WOOD)  # D 손잡이
m = np.zeros((24, 24), bool)  # 날: 끝이 둥근 삽날
for yy in range(24):
    for xx in range(24):
        u, v = (xx + 0.5 - 7) * 0.707 + (yy + 0.5 - 17) * 0.707, -(xx + 0.5 - 7) * 0.707 + (yy + 0.5 - 17) * 0.707
        if abs(v) < 3.6 and -3.2 < u < 3.2 + 0 and (u < 1.2 or v * v + (u - 1.2) ** 2 < 3.6 ** 2):
            m[yy, xx] = True
pad = np.pad(m, 1)
edge = m & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
for yy, xx in np.argwhere(m):
    lit = (xx - yy) < -10
    g[yy, xx] = WIRE[0] if edge[yy, xx] else WIRE[3] if lit else WIRE[2] if (xx - yy) < -8 else WIRE[1]
for xx, yy in ((9, 13), (10, 14), (8, 14)):
    g[yy, xx] = WIRE[0]  # 날과 자루 이음새
save(g, 'shovel', 8)

# 새로 늘린 자리: 아직 일구지 않은 풀밭 (흙 자리와 같은 크기, 삽으로 일궈야 심을 수 있다)
for name, (edge, body, hi, lo) in {'_grass': ('#3f7a2e', '#6cb84a', '#9ad86a', '#559a3c'), '_grass_winter': ('#8a9aa4', '#dfeaf0', '#ffffff', '#c4d2da')}.items():
    g = np.zeros((10, 26, 4), np.uint8)
    for y in range(10):
        for x in range(26):
            d = math.hypot((x + 0.5 - 13) / 12.5, (y + 0.5 - 5) / 4.6)
            if d < 1:
                g[y, x] = hexc(edge if d > 0.88 else body)
    for x, y in ((5, 4), (10, 2), (15, 5), (20, 3), (8, 7), (17, 7), (13, 3)):  # 풀잎
        g[y, x] = hexc(hi)
        g[y + 1, x] = hexc(lo)
        g[y, x - 1] = hexc(lo)
    save(g, f'tree_spot{name}')

# 심을 자리: 일군 흙 동그라미 (26x10, 미니 나무에 맞춘 크기). 나무 밑동이 이 한가운데에 선다.
for name, (edge, body, hi, lo) in {'': ('#6a4a30', '#b87c4c', '#dca068', '#935c3a'), '_winter': ('#6a5a5c', '#b4a098', '#f4faff', '#8a7470')}.items():
    g = np.zeros((10, 26, 4), np.uint8)
    for y in range(10):
        for x in range(26):
            d = math.hypot((x + 0.5 - 13) / 12.5, (y + 0.5 - 5) / 4.6)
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
