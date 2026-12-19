"""광장섬: 계절별 배경 · 밤, 건물 셋과 분수, 강화한 도구, 경매 망치.  python plaza.py <orchard.png> <out dir> [work dir]

배경은 과수원 원본(orchard-scene/orchard.png, 다리가 왼쪽)에서 헛간을 지우고 돌바닥을 깐 것이다.
건물 글씨는 게임이 얹는다 (src/components/Plaza.tsx). 건물 자리(AT)는 거기 BUILDINGS 와 같아야 한다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from seasons import Land, rgb

src, out = Path(sys.argv[1]), Path(sys.argv[2])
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

    def snow(self):
        """지붕과 처마 위에 쌓인 눈."""
        s = Art(self.w, self.h)
        s.g = dict(self.g)
        for x in range(self.w):
            ys = [y for y in range(self.h) if (x, y) in self.g]
            if not ys or ys[0] > self.h * 0.72:
                continue
            y = ys[0] + 1
            for k in range(3 + (x * 5 // 3) % 3):
                if s.g.get((x, y + k)) and s.g[x, y + k] != INK:
                    s.g[x, y + k] = '#ffffff' if k < 3 else '#d0e0f2'
        return s

    def image(self):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, (*rgb(c), 255))
        return im


WALL, WALL2 = '#f6e4b8', '#dcc08c'
WOOD, WOOD2, WOOD3 = '#c98a4e', '#a8703c', '#7a4a24'
STONE, STONE2, STONE3 = '#c4ccda', '#9ca1c5', '#777c9e'
GLOW, GLASS = '#ffe9a0', '#8ad0f4'
SIGN = '#fff6da'


def window(a, x, y, w=10, h=9):
    a.box(x, y, w, h, GLASS)
    a.r(x + 1, y + 1, w - 2, 2, '#c4ecff')
    a.r(x + w // 2, y + 1, 1, h - 2, INK)


def shop():
    a = Art(66, 60)
    a.r(6, 26, 54, 33, WALL)
    a.r(6, 54, 54, 5, WALL2)
    a.r(57, 26, 3, 33, WALL2)
    a.slope(3, 63, 2, 18, 44, ('#ff8a6c', '#e8604c', '#b8403c'))
    a.box(15, 5, 36, 12, SIGN)  # 간판
    for i in range(10):  # 줄무늬 차양
        c = ('#fff7e7', '#e8505a')[i % 2]
        a.r(3 + i * 6, 19, 6, 9, c)
        a.r(4 + i * 6, 28, 4, 2, c)
        a.r(3 + i * 6, 27, 6, 1, '#d8c4a4' if i % 2 == 0 else '#b02f44')
    a.r(3, 18, 60, 1, INK)
    a.box(26, 34, 14, 26, WOOD)  # 문
    a.r(32, 35, 1, 24, WOOD2)
    a.box(28, 37, 10, 8, GLASS)
    a.r(36, 48, 2, 2, '#ffd86a')
    window(a, 43, 35, 14, 11)
    a.box(5, 46, 20, 8, WOOD)  # 좌판 위 작물
    a.r(6, 50, 18, 1, WOOD2)
    for x, c, d in ((7, '#ff5a6a', '#ffb0a0'), (12, '#f9942c', '#ffd08a'), (17, '#8cc95e', '#c9e0a2')):
        a.box(x - 1, 41, 6, 6, c)
        a.r(x, 42, 2, 1, d)
    a.r(7, 54, 2, 5, WOOD3)
    a.r(21, 54, 2, 5, WOOD3)
    a.box(46, 50, 9, 10, '#d89a67')  # 씨앗 자루
    a.r(47, 51, 7, 2, '#8cc95e')
    return a.outline()


def tools():
    a = Art(66, 60)
    a.r(48, 2, 8, 18, STONE2)  # 굴뚝
    a.r(48, 2, 8, 2, STONE)
    a.r(54, 4, 2, 14, STONE3)
    a.r(6, 24, 54, 35, STONE)
    for y in range(26, 59, 5):  # 돌벽
        a.r(6, y + 4, 54, 1, STONE2)
        for x in range(6 + (y // 5 % 2) * 5, 60, 10):
            a.r(x, y, 1, 4, STONE2)
    a.slope(3, 63, 6, 26, 42, ('#8ab4e8', '#5a86c8', '#3c5c9a'))
    a.box(15, 11, 36, 12, SIGN)
    a.r(2, 26, 62, 2, WOOD2)
    a.r(2, 28, 62, 1, INK)
    a.box(9, 33, 20, 27, '#3a2226')  # 화덕
    a.r(12, 47, 14, 12, '#b8342c')
    a.r(14, 44, 10, 13, '#f07a2c')
    a.r(16, 48, 6, 9, '#ffd35a')
    a.r(10, 57, 18, 2, STONE3)
    a.box(34, 32, 23, 14, WOOD)  # 걸어 둔 연장
    a.r(35, 38, 21, 1, WOOD2)
    a.r(38, 34, 5, 3, '#eef4fa')
    a.r(40, 37, 1, 7, WOOD3)
    a.r(47, 34, 1, 10, WOOD3)
    a.r(45, 34, 5, 2, '#a9b4c2')
    a.r(52, 35, 2, 8, '#ffd86a')
    a.r(36, 50, 18, 3, '#5c6488')  # 모루
    a.r(36, 50, 18, 1, '#9ca1c5')
    a.r(32, 51, 4, 1, '#5c6488')
    a.r(41, 53, 8, 3, '#464c6c')
    a.r(38, 56, 14, 3, WOOD2)
    for x, y in ((35, 49), (55, 49), (35, 53)):
        a.g.pop((x, y), None) if y > 59 else None
    return a.outline()


def auction():
    a = Art(92, 66)
    purple = ('#b48ae0', '#8658b8', '#5e3a8c')
    a.r(45, 1, 1, 8, WOOD3)  # 깃발
    a.r(46, 1, 9, 5, '#ffd35a')
    a.r(46, 5, 6, 1, '#e8a83a')
    a.slope(4, 88, 9, 27, 30, purple)
    a.r(2, 27, 88, 4, '#e8d4a4')
    a.r(2, 30, 88, 1, '#bc9c68')
    a.box(24, 13, 44, 13, SIGN)
    a.r(6, 31, 80, 25, WALL)
    a.r(6, 31, 80, 2, WALL2)
    for x in (8, 24, 61, 77):  # 기둥
        a.box(x, 31, 7, 26, '#fff9e9')
        a.r(x + 4, 33, 2, 22, '#dcd0bc')
        a.r(x - 1, 53, 9, 3, '#e8d4a4')
    for x in (15, 68):  # 휘장
        a.box(x, 33, 9, 17, '#c8405c')
        a.r(x + 1, 34, 2, 15, '#f0707c')
        a.r(x + 3, 39, 3, 3, '#ffd35a')
    a.box(33, 33, 26, 24, WOOD2)  # 큰 문
    a.r(34, 34, 11, 22, WOOD)
    a.r(47, 34, 11, 22, WOOD)
    a.r(45, 34, 2, 22, INK)
    for x in (36, 49):
        a.box(x, 36, 7, 8, GLOW)
    a.r(42, 47, 2, 3, '#ffd35a')
    a.r(48, 47, 2, 3, '#ffd35a')
    for i, c in enumerate(('#e6ecf4', STONE, STONE2)):  # 계단
        a.r(6 - i * 2, 56 + i * 3, 80 + i * 4, 3, c)
    a.r(34, 56, 24, 9, '#c8405c')
    a.r(34, 58, 24, 1, '#9a2c48')
    a.r(34, 61, 24, 1, '#9a2c48')
    return a.outline()


def fountain():
    a = Art(48, 40)

    def oval(cx, cy, rx, ry, c):
        for y in range(40):
            for x in range(48):
                if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                    a.g[x, y] = c

    oval(24, 30, 22, 9, STONE3)
    oval(24, 28, 22, 9, STONE)
    oval(24, 27.5, 19, 6.5, INK)
    oval(24, 28, 18, 6, '#5ab4f0')
    oval(21, 27, 11, 3, '#9fe6f6')
    a.r(21, 12, 6, 17, STONE)
    a.r(25, 12, 2, 17, STONE2)
    oval(24, 13, 11, 4, STONE2)
    oval(24, 12, 11, 4, STONE)
    oval(24, 12, 9, 2.4, '#7cc8f8')
    a.r(22, 3, 4, 9, '#c4ecff')
    a.r(23, 1, 2, 5, '#ffffff')
    for x in (11, 12, 35, 36):  # 떨어지는 물
        a.r(x, 13, 1, 13, '#c4ecff' if x % 2 else '#8ad0f4')
    a.r(17, 10, 2, 3, '#ffffff')
    a.r(29, 10, 2, 3, '#ffffff')
    return a.outline()


# 이름: (그림, 밑동 x, 밑동 y) — 배경 480x270 기준
AT = {'fountain': (fountain(), 240, 186), 'shop': (shop(), 144, 162), 'tools': (tools(), 336, 162), 'auction': (auction(), 240, 122)}


def save(im, name, k=8):
    im.resize((im.width * k, im.height * k), Image.NEAREST).quantize(255, method=Image.Quantize.FASTOCTREE).save(out / f'{name}.png', optimize=True)


for name, (a, _, _) in AT.items():
    save(a.image(), f'plaza_{name}')
    save(a.snow().image(), f'plaza_{name}_winter')

# ---------- 배경 ----------
base = np.array(Image.open(src).convert('RGB')).astype(int)
# 헛간과 궤짝을 지운다: 하늘은 줄마다 헛간 양옆의 색으로 메우고, 땅은 잔디로 덮는다.
hut = (base[..., 2] < 205) | (base[..., 2] < base[..., 1] - 2)
for y in range(28, 69):
    xs = [x for x in range(197, 262) if hut[y, x]]
    if xs:
        l, r = xs[0] - 1, xs[-1] + 1
        for x in range(l + 1, r):
            base[y, x] = base[y, l if x < (l + r) // 2 else r]
base[69:84, 186:290] = rgb('#ade766')
base[68, 188:286:3] = rgb('#ade766')
# 돌바닥: 오솔길과 같은 색이라 계절이 바뀌면 함께 바뀐다.
P, Q, R = rgb('#edd994'), rgb('#dcbe7e'), rgb('#c9a46b')
for y in range(100, 204):
    for x in range(96, 385):
        d = ((x - 240) / 138) ** 2 + ((y - 154) / 46) ** 2
        if d > 1:
            continue
        row = (y - 100) // 6
        joint = (y - 100) % 6 == 5 or (x + row * 7) % 14 == 0
        base[y, x] = R if d > 0.965 else Q if joint or d > 0.93 else P
for y in range(90, 112):  # 오솔길과 잇는다
    for x in range(228, 253):
        base[y, x] = Q if x in (228, 252) else P
land = Land(base, water=None)
DROPS = [(130, 90, 0), (240, 80, 1), (350, 90, 2), (110, 160, 1), (370, 160, 0)]
work = Path(sys.argv[3]) if len(sys.argv) > 3 else None
for name, g in (('', land.farm), ('_autumn', land.autumn([], DROPS, (100, 380, 106, 200))), ('_winter', land.winter())):
    solid = np.full((270, 480), 255)

    def put(arr, suffix, alpha=solid):
        im = Image.fromarray(np.dstack([arr, alpha]).astype(np.uint8), 'RGBA')
        im.resize((1920, 1080), Image.NEAREST).save(out / f'plaza{suffix}.webp', lossless=True, method=6)

    put(g, name)
    put(g, f'_front{name}', np.where(land.sky, 0, 255))
    full, sky = g.copy(), land.sky.copy()  # 밤 그림에는 건물까지 그려 넣는다
    for key in ('auction', 'shop', 'tools', 'fountain'):
        a, bx, by = AT[key]
        a = a.snow() if name == '_winter' else a
        for (x, y), c in a.g.items():
            full[by - a.h + y, bx - a.w // 2 + x] = rgb(c)
            land.sky[by - a.h + y, bx - a.w // 2 + x] = False
    if work and name != '_autumn':
        Image.fromarray(full.astype(np.uint8)).resize((1440, 810), Image.NEAREST).save(work / f'plaza{name}.png')
    put(land.night(full, ((231, 93, 5, 6), (244, 93, 5, 6), (155, 138, 12, 9))), f'_night{name}')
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
print('plaza →', out)
