"""섬 도구 4종 × 4단계 (기본 · 구리 · 은 · 금)와 고급 비료. 24px, 8배.  python isletools.py <out dir>

곡괭이(광산) · 뜰채(어장) · 과일 바구니(과수원) · 우유 통(목장). 밭 도구(괭이 · 낫 · 물뿌리개)처럼 단계마다 쇠붙이 색만 바뀌고,
은은 흰 반짝이 하나, 금은 노란 반짝이 둘.
"""
import math
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
INK = '#4a2a2c'
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
# 쇠붙이 (그늘, 몸, 빛)
METALS = [('#5e6274', '#9aa0b4', '#d4d8e4'), ('#8a4a2a', '#c4743c', '#eeaa74'), ('#6a84b0', '#a8c0ea', '#eef4ff'), ('#b07818', '#f0c040', '#fff2a0')]
WOOD = ('#8a5a2a', '#c08a4a')


class Pic:
    def __init__(self, w=24, h=24):
        self.w, self.h, self.g = w, h, {}

    def p(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[x, y] = c

    def r(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                self.p(i, j, c)

    def line(self, x0, y0, x1, y1, c, t=1):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) * 2 + 1
        for k in range(n + 1):
            x, y = x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n
            for dx in range(t):
                for dy in range(t):
                    self.p(x + dx, y + dy, c)

    def outline(self):
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for x, y in edge:
            self.p(x, y, INK)
        return self

    def sparkle(self, tier):
        """은: 흰 반짝이 하나, 금: 노란 반짝이 둘 (외곽선 밖에)."""
        spots = {2: [((21, 3), '#ffffff')], 3: [((21, 3), '#fff2a0'), ((3, 20), '#fff2a0')]}.get(tier, [])
        for (x, y), c in spots:
            for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in self.g:
                    self.p(x + dx, y + dy, c)
        return self

    def save(self, name):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        im.resize((self.w * 8, self.h * 8), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def pick(m):
    d, b, l = m
    p = Pic()
    p.line(19, 21, 10, 10, WOOD[0], 2)
    p.line(19, 20, 11, 10, WOOD[1], 1)
    # 굽은 쇠머리: 손잡이 끝에서 양쪽으로 뾰족하게
    for k in range(-7, 8):
        t = k / 7
        x = 9 + k * 0.85 - (1 - t * t) * 2.2
        y = 9 - k * 0.85 - (1 - t * t) * 2.2
        th = 2 if abs(k) < 6 else 1
        for dx in range(th):
            for dy in range(th):
                p.p(x + dx, y + dy, b)
        p.p(x, y, l if k < 0 else b)
    p.p(9, 9, d); p.p(10, 9, d); p.p(9, 10, d)
    return p


def net(m):
    d, b, l = m
    p = Pic()
    p.line(20, 22, 13, 14, WOOD[0], 2)
    p.line(20, 21, 13, 13, WOOD[1], 1)
    cx, cy, R = 8.5, 8.5, 6.5
    for a in range(0, 360, 4):
        x, y = cx + R * math.cos(math.radians(a)), cy + R * math.sin(math.radians(a))
        p.p(x, y, l if 150 < a < 300 else b)
    for x in range(3, 15):
        for y in range(3, 15):
            if (x - cx) ** 2 + (y - cy) ** 2 < (R - 1.3) ** 2:
                p.p(x, y, '#a8bccc' if (x + y) % 3 == 0 or (x - y) % 3 == 0 else '#dce8f0')
    p.p(12, 13, d); p.p(13, 13, d)
    return p


def basket(m):
    d, b, l = m
    p = Pic()
    # 손잡이 (쇠)
    for a in range(180, 361, 6):
        x, y = 12 + 7 * math.cos(math.radians(a)), 12 + 8 * math.sin(math.radians(a))
        p.p(x, y, b); p.p(x, y + 1, d if a > 270 else b)
    p.p(6, 6, l); p.p(7, 5, l)
    # 사과 두 알
    for cx, cy, c in ((9, 11, '#e2503e'), (14, 10, '#f07a3a')):
        for x in range(cx - 2, cx + 3):
            for y in range(cy - 2, cy + 3):
                if (x - cx) ** 2 + (y - cy) ** 2 <= 5:
                    p.p(x, y, c)
        p.p(cx - 1, cy - 1, '#ffd0b0')
    # 엮은 몸통
    for y in range(12, 21):
        inset = (y - 12) // 4
        for x in range(4 + inset, 20 - inset):
            p.p(x, y, '#d8a058' if (x + (y // 2)) % 3 else '#a8703a')
    p.r(4, 12, 16, 1, b); p.r(4, 13, 16, 1, d)          # 쇠테
    p.r(5, 20, 14, 1, '#8a5a2a')
    return p


def pail(m):
    d, b, l = m
    p = Pic()
    for a in range(190, 351, 6):
        x, y = 12 + 7 * math.cos(math.radians(a)), 11 + 8 * math.sin(math.radians(a))
        p.p(x, y, d)
    for y in range(10, 22):
        inset = (y - 10) // 4
        for x in range(5 + inset, 19 - inset):
            p.p(x, y, l if x < 8 + inset else d if x > 16 - inset else b)
    p.r(5, 10, 14, 2, '#fffaf0')                       # 우유
    p.r(6, 10, 4, 1, '#ffffff')
    p.r(6, 14, 12, 1, d); p.r(7, 19, 10, 1, d)          # 띠
    return p


def fert_plus():
    """고급 비료: 금빛 별 딱지를 붙인 보랏빛 비료 포대."""
    p = Pic()
    p.r(6, 5, 12, 2, '#b89ad8')
    for y in range(7, 21):
        p.r(5, y, 14, 1, '#8a62c0' if y < 20 else '#6a48a0')
    p.r(5, 7, 2, 13, '#a682d8')
    p.r(8, 4, 8, 1, '#6a48a0')
    for k, (x, y) in enumerate([(12, 10), (11, 11), (12, 11), (13, 11), (10, 12), (11, 12), (12, 12), (13, 12), (14, 12), (11, 13), (12, 13), (13, 13), (11, 14), (13, 14), (10, 15), (14, 15)]):
        p.p(x, y, '#f0c040')
    p.p(12, 12, '#fff2a0')
    p.r(8, 17, 8, 2, '#5ab84a'); p.r(11, 16, 2, 1, '#5ab84a')
    return p.outline().sparkle(3)


for name, f in (('pick', pick), ('net_tool', net), ('basket', basket), ('pail', pail)):
    for t, m in enumerate(METALS):
        f(m).outline().sparkle(t).save(name if t == 0 else f'{name}_{t}')
fert_plus().save('fert_plus')
