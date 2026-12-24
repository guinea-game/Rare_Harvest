"""교배종 아이콘 12 (24px), 교배 싹 표시 (10px), 교배 도감 아이콘 (16px). 모두 8배.  python hybrids.py <out dir>"""
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
INK = '#4a2a2c'
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
hexs = lambda t: '#%02x%02x%02x' % tuple(max(0, min(255, int(v))) for v in t)


def tone(c, k):
    """k>0 밝게 (흰색 쪽), k<0 어둡게."""
    r = rgb(c)
    if k > 0:
        return hexs(tuple(v + (255 - v) * k for v in r))
    return hexs(tuple(v * (1 + k) for v in r))


class Pic:
    def __init__(self, w, h):
        self.w, self.h, self.g = w, h, {}

    def p(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[x, y] = c

    def r(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                self.p(i, j, c)

    def ell(self, cx, cy, rx, ry, c, shade=True):
        """속이 찬 타원. 왼쪽 위는 밝게, 오른쪽 아래는 어둡게."""
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                dx, dy = (x + .5 - cx) / rx, (y + .5 - cy) / ry
                d = dx * dx + dy * dy
                if d <= 1:
                    col = c
                    if shade:
                        if dx + dy < -0.7 and d < 0.55:
                            col = tone(c, .35)
                        elif dx + dy > 0.75:
                            col = tone(c, -.28)
                    self.p(x, y, col)

    def outline(self):
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for x, y in edge:
            self.p(x, y, INK)
        return self

    def save(self, name):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        im.resize((self.w * 8, self.h * 8), Image.NEAREST).save(out / f'{name}.png', optimize=True)


LEAF, LEAF_D = '#5ab84a', '#3c8a30'


def leaves(p, x, y):
    p.r(x, y, 2, 3, LEAF); p.r(x - 2, y - 1, 2, 2, LEAF); p.r(x + 2, y - 2, 2, 3, LEAF_D); p.p(x - 3, y - 2, LEAF)


def calyx(p, cx, y):
    p.r(cx - 3, y, 7, 1, LEAF_D); p.r(cx - 1, y - 1, 3, 1, LEAF); p.r(cx, y - 3, 1, 2, '#7a5a2a')


def seeds(p, pts, c='#fff2a0'):
    for x, y in pts:
        p.p(x, y, c)


def carrot_potato():
    p = Pic(24, 24)
    p.ell(12, 14, 7, 6, '#e8964a')
    seeds(p, [(9, 13), (14, 16), (12, 11), (15, 12)], '#b86a2a')
    leaves(p, 11, 7)
    return p


def corn_wheat():
    p = Pic(24, 24)
    p.r(11, 13, 2, 9, '#a8a040')
    p.ell(12, 9, 3.5, 7, '#f0c840')
    for y in range(4, 15, 2):
        for x in (10, 12, 14):
            p.p(x, y, '#fff2a0')
    p.r(7, 14, 4, 2, LEAF); p.r(13, 16, 4, 2, LEAF_D)
    p.p(9, 2, '#e8d070'); p.p(15, 2, '#e8d070'); p.p(12, 1, '#e8d070')
    return p


def berry_turnip():
    p = Pic(24, 24)
    p.ell(12, 14, 7, 6.5, '#f08aa8')
    p.r(11, 20, 2, 3, '#e0b0c0')
    seeds(p, [(9, 12), (13, 11), (15, 15), (10, 16), (12, 14)])
    leaves(p, 11, 7)
    return p


def pumpkin(base, stripe, rays=False):
    p = Pic(24, 24)
    p.ell(12, 14, 9, 7, base)
    for x in (8, 12, 16):
        for y in range(9, 21):
            if (x, y) in p.g:
                p.p(x, y, stripe)
    p.r(11, 5, 2, 3, '#7a5a2a'); p.r(13, 6, 3, 1, LEAF)
    if rays:
        for x, y in ((2, 4), (21, 4), (1, 13), (22, 13), (4, 22), (20, 22)):
            p.p(x, y, '#fff2a0')
    return p


def violet_tomato():
    p = Pic(24, 24)
    p.ell(12, 14, 8, 7, '#8a4ac8')
    calyx(p, 12, 7)
    return p


def honey_potato():
    """양 끝이 가는 고구마 모양을 비스듬히, 위에 꿀 한 방울."""
    import math
    p = Pic(24, 24)
    base = '#d88a3a'
    for i in range(17):
        t = i / 16
        r = 1.2 + 3.6 * math.sin(math.pi * t)
        p.ell(4 + i, 18 - i * 0.75, r, r, base, shade=False)
    for (x, y), c in list(p.g.items()):
        if x + y < 22 and (x - 1, y - 1) not in p.g:
            p.p(x, y, tone(base, .35))
        elif (x + 1, y + 1) not in p.g:
            p.p(x, y, tone(base, -.28))
    p.p(9, 15, '#a85a2a'); p.p(14, 11, '#a85a2a'); p.p(17, 9, '#a85a2a')
    p.r(11, 9, 3, 2, '#f0c040'); p.p(12, 11, '#f0c040'); p.p(12, 8, '#fff2a0')
    return p


def berry_shape(p, base, cx=12, cy=13):
    for y in range(7, 21):
        half = int(8 - abs(y - 10) * 0.2) if y < 12 else int(8 - (y - 11) * 0.9)
        if half < 1:
            continue
        for x in range(cx - half, cx + half):
            col = tone(base, .3) if (x < cx - 3 and y < 11) else tone(base, -.25) if x > cx + half - 3 else base
            p.p(x, y, col)


def grape_berry():
    p = Pic(24, 24)
    for cx, cy in ((8, 9), (12, 9), (16, 9), (10, 13), (14, 13), (12, 17)):
        p.ell(cx, cy, 2.6, 2.6, '#a04ac0')
    seeds(p, [(8, 9), (12, 10), (16, 9), (10, 13), (14, 14), (12, 17)])
    calyx(p, 12, 5)
    return p


def rainbow_radish():
    p = Pic(24, 24)
    p.ell(12, 13, 7, 7, '#e86ab0')
    bands = ['#f0605a', '#f0a040', '#f0e050', '#5ac85a', '#5a9ae8', '#9a6ae0']
    for (x, y), _ in list(p.g.items()):
        p.p(x, y, bands[min(5, max(0, (y - 6) // 2))])
    p.r(11, 20, 2, 3, '#f0d0e0')
    p.p(8, 9, '#ffffff'); p.p(9, 8, '#ffffff')
    leaves(p, 11, 5)
    return p


def marble_melon():
    p = Pic(24, 24)
    for cx, cy in ((8, 10), (15, 9), (11, 15), (17, 16), (6, 17)):
        p.ell(cx, cy, 3.2, 3.2, '#5aa84a')
        p.p(cx, cy - 2, '#2c6a2a'); p.p(cx, cy, '#2c6a2a'); p.p(cx, cy + 2, '#2c6a2a')
    p.r(11, 3, 2, 4, '#7a5a2a')
    return p


def tomaberry():
    p = Pic(24, 24)
    berry_shape(p, '#e8503c')
    seeds(p, [(9, 10), (13, 9), (16, 12), (11, 14), (14, 16), (8, 13), (12, 18)])
    calyx(p, 12, 6)
    return p


def night_eggplant():
    p = Pic(24, 24)
    for i in range(12):
        p.ell(9 + i * 0.5, 9 + i, 3 + i * 0.25, 3 + i * 0.2, '#3a3a8a', shade=False)
    p.ell(10, 12, 1.5, 3, '#6a6ac0', shade=False)
    seeds(p, [(12, 13), (15, 17), (10, 18), (16, 13)], '#fff2a0')
    p.r(7, 5, 5, 2, LEAF_D); p.r(9, 3, 2, 2, '#7a5a2a')
    return p


ICONS = {
    'carrot_potato': carrot_potato,
    'corn_wheat': corn_wheat,
    'berry_turnip': berry_turnip,
    'melon_pumpkin': lambda: pumpkin('#5aa84a', '#2c6a2a'),
    'violet_tomato': violet_tomato,
    'honey_potato': honey_potato,
    'grape_berry': grape_berry,
    'sun_pumpkin': lambda: pumpkin('#ffb030', '#e88a20', True),
    'rainbow_radish': rainbow_radish,
    'marble_melon': marble_melon,
    'tomaberry': tomaberry,
    'night_eggplant': night_eggplant,
}


def mark():
    """교배 싹 표시: 두 갈래 잎이 엇갈린 작은 반짝이."""
    p = Pic(10, 10)
    W, Y = '#ffffff', '#f0c040'
    p.r(4, 1, 2, 8, Y); p.r(1, 4, 8, 2, Y)
    p.r(4, 4, 2, 2, W)
    return p.outline()


def book():
    p = Pic(16, 16)
    p.r(2, 2, 12, 12, '#5a9a4a'); p.r(2, 2, 2, 12, '#3c7a30')
    p.r(4, 13, 10, 1, '#fff6e0')
    p.r(7, 5, 2, 6, '#f0c040'); p.r(5, 7, 6, 2, '#f0c040'); p.r(7, 7, 2, 2, '#ffffff')
    return p.outline()


for k, f in ICONS.items():
    f().outline().save(f'hy_{k}')
mark().save('hybrid_mark')
book().save('hybrid_book')
