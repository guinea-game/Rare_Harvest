"""광장섬: 계절별 배경 · 밤, 건물 셋과 분수, 화덕 불과 분수 물, 강화한 도구, 경매 망치.  python plaza.py <out dir> [work dir]

배경은 plaza-scene/, 건물은 shops-scene/ (pixelcore 장면)을 480x270 으로 찍은 것이다.
건물 글씨는 게임이 얹는다 (src/components/Plaza.tsx). 건물 자리(AT)와 간판(SIGNS)은 거기 BUILDINGS 와 같아야 한다.
"""
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image
import seasons
from seasons import Land, rgb

out = Path(sys.argv[1])
INK = '#4a2a2c'


class Art:
    """rect 로 칠하고, 끝에 바깥 테두리를 한 px 두른다."""

    def __init__(self, w, h):
        self.w, self.h, self.g = w, h, {}

    def r(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                if 0 <= i < self.w and 0 <= j < self.h:
                    self.g[i, j] = c

    def box(self, x, y, w, h, c):
        self.r(x, y, w, h, INK)
        self.r(x + 1, y + 1, w - 2, h - 2, c)

    def slope(self, x0, x1, y0, y1, w_top, ramp, tile=4):
        """위가 좁은 지붕. ramp: 밝음, 본색, 어두움. 기와 줄과 이음매를 넣는다."""
        for y in range(y0, y1):
            t = (y - y0) / max(1, y1 - 1 - y0)
            inset = round((x1 - x0 - w_top) / 2 * (1 - t))
            for x in range(x0 + inset, x1 - inset):
                row = (y - y0) // tile
                c = ramp[1]
                if (y - y0) % tile == tile - 1 or (x + row * 3) % 7 == 0:
                    c = ramp[2]
                if y == y0 or x == x0 + inset:
                    c = ramp[0]
                self.g[x, y] = c

    def outline(self):
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for p in edge:
            if 0 <= p[0] < self.w and 0 <= p[1] < self.h:
                self.g[p] = INK
        return self

    def image(self):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, (*rgb(c), 255))
        return im


WOOD, WOOD2 = '#c98a4e', '#a8703c'


def save(im, name, k=8):
    im.resize((im.width * k, im.height * k), Image.NEAREST).quantize(255, method=Image.Quantize.FASTOCTREE).save(out / f'{name}.png', optimize=True)


# ---------- 건물 (원본은 shops-scene/shops.png, 모두 밑동이 y=130) ----------
# 이름: (그림 안의 자리 x0, y0, x1, y1), 광장에서 왼쪽 위가 놓일 자리
AT = {
    'auction': ((242, 38, 358, 138), (182, 34)),
    'shop': ((18, 55, 102, 133), (100, 91)),
    'tools': ((128, 50, 212, 133), (296, 86)),
    'fountain': ((388, 86, 452, 134), (208, 138)),
}
SIGNS = ((40, 75, 40), (150, 76, 40), (276, 68, 48))
FIRE = (145, 111, 18, 16)  # 화덕 불
here = Path(__file__).parent
shops = np.array(Image.open(here / 'shops-scene/shops.png').convert('RGB')).astype(int)
# 남색 · 보라 지붕에도 눈이 쌓이게, 지붕 자리의 그 색들을 지붕으로 친다.
for x0, x1, y0, y1 in ((132, 208, 66, 96), (246, 354, 43, 84)):
    part = shops[y0:y1, x0:x1].reshape(-1, 3)
    part = part[(part[:, 2] > part[:, 1] + 12) & (part[:, 2] > part[:, 0] - 10) & (part[:, 2] < 235)]
    seasons.KIND['ROOF'] += ''.join(' %02x%02x%02x' % tuple(c) for c in np.unique(part, axis=0))
made = Land(shops, None)
yy, xx = np.mgrid[0:270, 0:480]
made.sky[((xx - 420) / 30) ** 2 + ((yy - 115) / 9.5) ** 2 < 1] = False  # 분수 물은 하늘이 아니다
for x, y, w in SIGNS:  # 간판 아래로는 눈이 흘러내리지 않는다
    made.ROOF[y:, x - 2:x + w + 2] = False
ART = {'': shops, '_winter': made.winter()}
for season, g in ART.items():
    g = np.dstack([g, np.where(made.sky, 0, 255)]).astype(np.uint8)
    for name, ((x0, y0, x1, y1), _) in AT.items():
        save(Image.fromarray(g[y0:y1, x0:x1]), f'plaza_{name}{season}', 4)

# ---------- 움직이는 것: 화덕 불 (18×16, 여섯 장), 분수 물 (64×48, 여덟 장) ----------
fire = np.zeros((16, 18 * 6, 4), np.uint8)
for f in range(6):
    for x in range(18):
        a = f / 6 * math.tau
        tall = (13 - 0.11 * (x - 8.5) ** 2) * (0.78 + 0.16 * math.sin(a + x * 1.1) + 0.1 * math.sin(2 * a - x * 0.7))
        for y in range(16):
            t = (15 - y) / max(1, tall)
            c = '#ffe98a' if t < 0.34 and 4 < x < 13 else '#ffb82e' if t < 0.6 else '#f08030' if t < 0.82 else '#e03c3c' if t < 1 else '#40222c'
            fire[y, f * 18 + x] = (*rgb(c), 255)
save(Image.fromarray(fire), 'plaza_fire', 4)
water = np.zeros((48, 64 * 8, 4), np.uint8)


def drop(f, x, y, c, h=1, w=1):
    x, y = round(x), round(y)
    if 0 <= x < 64 and 0 <= y < 48:
        water[y:y + h, f * 64 + x:min(f * 64 + x + w, f * 64 + 64)] = (*rgb(c), 255)


for f in range(8):
    p = f / 8
    for k in range(5):  # 꼭대기에서 솟아 윗그릇으로 떨어지는 물
        t = (k + p) / 5
        for s in (-1, 1):
            drop(f, 31.5 + s * (1 + 8 * t), 3 - 16 * t * (0.55 - t) * 1.6 + 4 * t, '#ffffff' if k % 2 else '#c4ecff', 2)
    drop(f, 31, 1 + f // 2 % 2, '#ffffff', 5, 2)
    for side, x0 in ((-1, 18), (1, 45)):  # 윗그릇 가장자리에서 떨어지는 물줄기
        for n, dx in enumerate((0, 2, 5)):
            for y in range(15 + n, 30 + n * 2):
                wet = (y * 2 - f * 2 + n * 5) % 16
                if wet < 12:
                    drop(f, x0 - side * dx, y, '#ffffff' if wet < 3 else '#a4dcfa' if wet < 8 else '#c4ecff')
            for s in (-1, 1):  # 튀는 물
                drop(f, x0 - side * dx + s * (1 + f % 4), 30 + n * 2 - (f % 4) % 3, '#ffffff')
    for n, (cx, cy) in enumerate(((19, 31), (45, 31), (32, 34))):  # 번지는 물결
        r = 2 + (p + n / 3) % 1 * 8
        for a in range(0, 360, 14):
            x, y = cx + r * math.cos(math.radians(a)), cy + r * 0.28 * math.sin(math.radians(a))
            if r < 8.5 and ((x - 32) / 24) ** 2 + ((y - 31.5) / 5) ** 2 < 1:
                drop(f, x, y, '#a4dcfa')
save(Image.fromarray(water), 'plaza_water', 4)

# ---------- 배경 (원본은 plaza-scene/plaza.png) ----------
base = np.array(Image.open(here / 'plaza-scene/plaza.png').convert('RGB')).astype(int)
P0 = rgb('#edd994')
# 돌바닥 이음매: 분수를 둘러싼 동심원. 물건과 그림자는 건드리지 않고 바닥색인 곳에만 새긴다.
CY, EDGES = 156, (0, 30, 45, 52, 66, 80, 94, 101, 115, 128, 138.5)
lot = random.Random(5)
tone = [[lot.random() for _ in range(80)] for _ in EDGES]


def stone(x, y):
    r = math.hypot(x - 240, (y - CY) * 3)
    k = next((i for i in range(10) if EDGES[i] <= r < EDGES[i + 1]), None)
    if k is None:
        return None
    n = max(8, round((EDGES[k] + EDGES[k + 1]) * math.pi / 24))
    return k, int((math.atan2((y - CY) * 3, x - 240) / math.tau + 1 + (k % 2) * 0.5 / n) % 1 * n)


for y in range(CY - 47, CY + 48):
    for x in range(101, 380):
        s = stone(x, y)
        if s is None or tuple(base[y, x]) != P0:
            continue
        band, t = s[0] in (2, 6), tone[s[0]][s[1]]
        if stone(x + 1, y) != s or stone(x, y + 1) != s:
            c = '#c9a46b' if band or s[0] == 9 else '#dcbe7e'
        elif band:
            c = '#d2b078' if t > 0.5 else '#dcbe7e'
        elif s[0] == 9:
            c = '#f4e6b4' if t > 0.4 else '#edd994'
        elif stone(x, y - 1) != s and t > 0.3:
            c = '#f4e6b4'
        else:
            c = '#e4cc88' if t > 0.78 else '#edd994'
        base[y, x] = rgb(c)
seasons.KIND['PATH'] += ' d2b078 f4e6b4 e4cc88'
land = Land(base, water=None, pockets=((0, 120, 61, 141),))
DROPS = [(130, 90, 0), (240, 80, 1), (350, 90, 2), (110, 160, 1), (370, 160, 0)]
work = Path(sys.argv[2]) if len(sys.argv) > 2 else None
LAMPS = ((204, 161, 5, 5), (272, 161, 5, 5))
# 불 켜지는 창 (shops.png 안의 자리)
LIT = {'auction': ((290, 99, 4, 8), (302, 99, 4, 8), (266, 100, 2, 4), (331, 100, 2, 4)), 'shop': ((33, 110, 18, 11), (75, 110, 12, 8), (59, 111, 6, 6)), 'tools': ((168, 108, 2, 4), (148, 118, 12, 8)), 'fountain': ()}
for name, g in (('', land.farm), ('_autumn', land.autumn([], DROPS, (100, 380, 106, 203))), ('_winter', land.winter())):
    def put(arr, suffix):
        im = Image.fromarray(np.dstack([arr, np.where(land.sky, 0, 255)]).astype(np.uint8), 'RGBA')
        im.resize((1920, 1080), Image.NEAREST).save(out / f'plaza{suffix}.webp', lossless=True, method=6)

    put(g, f'_front{name}')
    full, sky, lit = g.copy(), land.sky.copy(), list(LAMPS)  # 밤 그림에는 건물까지 그려 넣는다
    for key, ((x0, y0, x1, y1), (ax, ay)) in AT.items():
        solid = ~made.sky[y0:y1, x0:x1]
        full[ay:ay + y1 - y0, ax:ax + x1 - x0][solid] = ART['_winter' if name == '_winter' else ''][y0:y1, x0:x1][solid]
        land.sky[ay:ay + y1 - y0, ax:ax + x1 - x0] &= ~solid
        lit += [(x - x0 + ax, y - y0 + ay, w, h) for x, y, w, h in LIT[key]]
    if work:
        Image.fromarray(np.where(land.sky[..., None], np.array([112, 188, 243]), full).astype(np.uint8)).resize((1440, 810), Image.NEAREST).save(work / f'plaza{name}.png')
    dark = land.night(full, lit)
    (x0, y0, _, _), (ax, ay) = AT['tools']  # 화덕 불은 밤에도 그대로 밝다
    fx, fy = FIRE[0] - x0 + ax, FIRE[1] - y0 + ay
    flame = fire[:, :18]
    hot = flame[..., 0] > 100
    dark[fy:fy + 16, fx:fx + 18][hot] = flame[hot][:, :3]
    put(dark, f'_night{name}')
    if work:
        Image.fromarray(dark.astype(np.uint8)).resize((1440, 810), Image.NEAREST).save(work / f'plaza_night{name}.png')
    land.sky = sky

# ---------- 강화한 도구 · 경매 망치 (24px) ----------
METAL = {
    1: ('#8a4426', '#c26a38', '#e08e54', '#f4b482', '#ffe0c0'),
    2: ('#8494c0', '#b4c4e4', '#d4e0f4', '#eef4ff', '#ffffff'),
    3: ('#b87a1c', '#e8ac2c', '#ffd04a', '#ffe68a', '#fffbd8'),
}
PARTS = {
    'hoe': 'a9b4c2 cdd7dc 7f87a4 eef4fa a3b6e4',
    'sickle': 'aab6c4 eef4fa ced8dd 7f89a6 a3b6e4',
    'water': '78bcf0 3777e9 5aa2e0 b1e7f6 80b0cd a8d6f8 9fd9ed 2860d3 cdf1fb 5b92f2 3a5f92 2e3d75',
}
for tool, names in PARTS.items():
    im = Image.open(out / f'{tool}.png').convert('RGBA').resize((24, 24), Image.NEAREST)
    order = sorted((rgb('#' + n) for n in names.split()), key=lambda c: c[0] * 3 + c[1] * 6 + c[2])
    for lv, ramp in METAL.items():
        t = im.copy()
        for y in range(24):
            for x in range(24):
                p = t.getpixel((x, y))
                if p[3] > 128 and p[:3] in order:
                    t.putpixel((x, y), (*rgb(ramp[order.index(p[:3]) * 5 // len(order)]), 255))
        if lv > 1:  # 반짝임
            for sx, sy in ((20, 4),) if lv == 2 else ((20, 4), (3, 17)):
                for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
                    if t.getpixel((sx + dx, sy + dy))[3] < 128:
                        t.putpixel((sx + dx, sy + dy), (*rgb('#ffffff' if not (dx or dy) else ramp[3]), 255))
        save(t, f'{tool}_{lv}')

g = Art(24, 24)
for i in range(11):  # 자루
    g.r(10 + i, 10 + i, 3, 2, WOOD if i % 4 else WOOD2)
for i in range(9):  # 머리
    g.r(3 + i, 11 - i, 6, 2, '#d89a58' if i in (2, 3, 4, 5, 6) else '#ffd35a')
g.r(3, 20, 11, 2, WOOD2)
save(g.outline().image(), 'gavel')

# ---------- 계절 장식 (56×28, 분수 앞 밑동 가운데) ----------
FESTA_W, FESTA_H = 56, 28


def festa_spring():
    a = Art(FESTA_W, FESTA_H)
    a.r(6, 20, 44, 7, WOOD2)
    a.r(6, 20, 44, 1, '#deaa6c')
    for i in range(8):
        x = 9 + i * 5
        a.r(x + 1, 13, 1, 7, '#4f9a40')
        a.r(x + (1 if i % 2 else -1) + 1, 16, 1, 2, '#86c850')
        a.r(x, 10, 3, 3, ('#e03c3c', '#ffb0c8', '#ffd84a', '#ff8a70')[i % 4])
        a.r(x, 10, 1, 1, '#ffffff')
    return a


def festa_summer():
    a = Art(FESTA_W, FESTA_H)
    for x in (6, 47):
        a.r(x + 1, 9, 2, 18, '#4f9a40')
        a.r(x - 2, 15, 3, 2, '#86c850')
        a.r(x + 3, 18, 3, 2, '#86c850')
        a.r(x - 2, 1, 8, 8, '#ffd84a')
        a.r(x - 1, 0, 6, 1, '#ffd84a')
        a.r(x, 3, 4, 4, '#8a5a2a')
        a.r(x - 2, 1, 2, 2, '#ffe98a')
    a.r(17, 19, 22, 8, WOOD2)
    a.r(17, 19, 22, 1, '#deaa6c')
    for x in (19, 27):
        a.r(x, 12, 8, 7, '#3c8a3c')
        for k in range(0, 8, 3):
            a.r(x + k, 12, 1, 7, '#86c850')
    a.r(34, 14, 6, 5, '#e03c3c')
    a.r(34, 18, 6, 1, '#f0f0d0')
    a.r(36, 15, 1, 1, '#2c1a1a')
    return a


def festa_autumn():
    a = Art(FESTA_W, FESTA_H)
    a.r(2, 16, 14, 11, '#e6ca8a')
    for y in range(17, 27, 3):
        a.r(2, y, 14, 1, '#c09a60')
    a.r(2, 16, 14, 1, '#f8eabc')
    for x, y, w, h in ((18, 18, 11, 9), (29, 19, 10, 8), (23, 11, 9, 8), (40, 20, 8, 7)):
        a.r(x, y, w, h, '#f08030')
        for k in range(x + 2, x + w - 1, 3):
            a.r(k, y + 1, 1, h - 2, '#c85a20')
        a.r(x + 1, y, w - 2, 1, '#ffb060')
        a.r(x + w // 2, y - 2, 2, 2, '#5f9c38')
    for x in (50, 53):
        a.r(x, 4, 2, 23, '#c8a444')
        a.r(x - 2, 8, 2, 4, '#dfc25a')
    a.r(51, 2, 2, 3, '#efd876')
    return a


def festa_winter():
    a = Art(FESTA_W, FESTA_H)
    a.r(26, 23, 4, 4, '#744430')
    for i, (w, y) in enumerate(((22, 18), (17, 12), (12, 7), (7, 3))):
        a.r(28 - w // 2, y, w, 5, '#2c6a38')
        a.r(28 - w // 2, y + 4, w, 1, '#173a2a')
        a.r(28 - w // 2 + 1, y, w // 3, 1, '#4f9a40')
    a.r(27, 0, 2, 3, '#ffd84a')
    a.r(26, 1, 4, 1, '#ffd84a')
    for x, y, c in ((22, 21, '#e03c3c'), (32, 19, '#7cc0ff'), (25, 15, '#ffd84a'), (30, 9, '#e03c3c'), (26, 9, '#7cc0ff'), (33, 14, '#ffd84a')):
        a.r(x, y, 2, 2, c)
    for x, w, h, c, rb in ((6, 10, 8, '#e03c3c', '#ffd84a'), (14, 7, 6, '#4a8ad8', '#ffffff'), (39, 9, 7, '#5f9c38', '#e03c3c'), (47, 7, 9, '#9a5ad0', '#ffd84a')):
        a.r(x, 27 - h, w, h, c)
        a.r(x + w // 2, 27 - h, 1, h, rb)
        a.r(x, 27 - h + h // 2, w, 1, rb)
    return a


for name, draw in (('spring', festa_spring), ('summer', festa_summer), ('autumn', festa_autumn), ('winter', festa_winter)):
    save(draw().outline().image(), f'plaza_festa_{name}', 4)
print('plaza →', out)
