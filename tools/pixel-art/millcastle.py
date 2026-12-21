"""풍차섬 · 성섬: 가공품 아이콘, 섬 아이콘, 기계, 의뢰서, 광장의 열기구.  python millcastle.py <out dir>

가공품 · 섬 아이콘 24px. 기계는 32×30px 두 장 가로띠 (0 쉼, 1 일하는 중). 의뢰서 14×18px, 열기구 28×44px.
모두 8배로 키워 저장.
"""
import math
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
INK = '#4a2a2c'
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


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

    def ell(self, cx, cy, rx, ry, c, dark=None, light=None):
        for y in range(self.h):
            for x in range(self.w):
                u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if u * u + v * v <= 1:
                    k = c
                    if dark and u + v > 0.7:
                        k = dark
                    if light and u + v < -0.8:
                        k = light
                    self.g[x, y] = k

    def outline(self):
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for x, y in edge:
            self.p(x, y, INK)
        return self

    def image(self):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        return im


def save(im, name, k=8):
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def strip(pics):
    w, h = pics[0].w + 2, pics[0].h + 2
    im = Image.new('RGBA', (w * len(pics), h))
    for i, p in enumerate(pics):
        big = Pic(w, h)
        big.g = {(x + 1, y + 1): c for (x, y), c in p.g.items()}
        im.alpha_composite(big.outline().image(), (i * w, 0))
    return im


WOOD = ('#7a4a2e', '#a8703e', '#d09a5c', '#ecc488')
STONE = ('#6e6470', '#9a909a', '#c4bcc0', '#e4dede')
WHEAT = ('#c88a30', '#e8b84a', '#f8dc7a')

# ---------------------------------------------------------------- 가공품 아이콘 (24px)


def flour():
    p = Pic(24, 24)
    p.ell(12, 14, 8, 8, '#f4ead4', dark='#d8c8a8', light='#ffffff')
    p.r(7, 4, 10, 4, '#f4ead4')
    p.r(8, 6, 8, 2, '#d8c8a8')
    p.r(8, 5, 8, 1, '#a8703e')
    for k in range(5):
        p.p(12, 10 + k, '#c88a30')
        if k % 2 == 0:
            p.p(11, 10 + k, '#e8b84a'); p.p(13, 10 + k, '#e8b84a')
    return p.outline()


def butter():
    p = Pic(24, 24)
    p.ell(12, 17, 10, 4, '#a8c8e8', dark='#7aa0c8')
    p.r(6, 9, 12, 7, '#ffe27a')
    p.r(6, 9, 12, 2, '#fff2b0')
    p.r(15, 11, 3, 5, '#f0c040')
    p.r(9, 7, 6, 2, '#fff2b0')
    return p.outline()


def cheese():
    p = Pic(24, 24)
    for y in range(8, 19):
        w = round((y - 6) * 1.6)
        p.r(4, y, w, 1, '#ffd24a')
    p.r(4, 17, 17, 2, '#e0a830')
    for x, y in ((7, 12), (11, 15), (6, 16), (14, 16)):
        p.r(x, y, 2, 2, '#e0a830')
    p.r(4, 8, 2, 9, '#fff0a0')
    return p.outline()


def bread():
    p = Pic(24, 24)
    p.ell(12, 13, 10, 6, '#d08a3a', dark='#a0602a', light='#f0b060')
    p.r(3, 14, 18, 4, '#d08a3a')
    p.r(3, 17, 18, 1, '#a0602a')
    for x in (7, 11, 15):
        p.r(x, 10, 2, 1, '#f8dca0'); p.r(x + 1, 11, 2, 1, '#f8dca0')
    return p.outline()


def pie():
    p = Pic(24, 24)
    p.ell(12, 14, 10, 6, '#e8a850', dark='#b87a30')
    p.ell(12, 13, 8, 4, '#f08a2a', light='#ffb060')
    for k in range(-6, 8, 3):
        p.p(12 + k, 13 - (1 if k % 2 else 0), '#f8d090')
    p.r(11, 8, 2, 3, '#5aa040')
    return p.outline()


def jam():
    p = Pic(24, 24)
    p.r(6, 9, 12, 11, '#d84a5a')
    p.r(7, 10, 2, 8, '#ff8a9a')
    p.r(15, 10, 2, 9, '#a8303e')
    p.r(9, 13, 6, 4, '#fff6da')
    p.r(10, 14, 4, 2, '#e05a4a')
    p.r(5, 5, 14, 4, '#fff6da')
    for x in range(5, 19, 2):
        p.p(x, 6, '#e05a4a'); p.p(x + 1, 7, '#e05a4a')
    p.r(7, 9, 10, 1, '#c8945a')
    return p.outline()


def yarn():
    p = Pic(24, 24)
    p.ell(12, 13, 8, 8, '#f08ab8', dark='#c8608e', light='#ffc0dc')
    for k in range(-6, 7):
        p.p(12 + k, 13 + round(k * 0.5), '#c8608e')
        p.p(12 + k, 10 + round(-k * 0.3), '#ffc0dc')
    for k in range(5):
        p.p(19 + k // 2, 18 + k, '#f08ab8')
    p.r(15, 3, 1, 8, '#c8c0b8')
    return p.outline()


# ---------------------------------------------------------------- 섬 아이콘 (24px)


def mill_icon():
    p = Pic(24, 24)
    p.r(8, 9, 8, 13, '#f0e2c4')
    p.r(8, 9, 2, 13, '#fff2d8')
    p.r(14, 9, 2, 13, '#d8c4a0')
    p.r(10, 16, 4, 6, WOOD[1])
    for i in range(4):
        p.r(7 + i, 8 - i, 10 - 2 * i, 1, '#d8574a')
    for k in range(-9, 10):
        if abs(k) > 1:
            p.p(12 + k, 6 + k, WOOD[0]); p.p(12 + k, 6 - k, WOOD[0])
            if abs(k) > 3:
                s = 1 if k > 0 else -1
                p.p(12 + k - s, 6 + k, '#fff6ea'); p.p(12 + k - s, 6 - k, '#fff6ea')
    p.r(11, 5, 2, 2, WOOD[0])
    return p.outline()


def castle_icon():
    p = Pic(24, 24)
    wall = '#f0e0c0'
    p.r(3, 12, 18, 10, wall)
    p.r(3, 12, 18, 1, '#fff6e0')
    for x in range(3, 21, 3):
        p.r(x, 10, 2, 2, wall)
    for tx, ty in ((2, 8), (17, 8)):
        p.r(tx, ty, 5, 14, wall)
        for i in range(3):
            p.r(tx - 1 + i, ty - 1 - i, 7 - 2 * i, 1, '#d8574a')
    p.r(9, 5, 6, 17, wall)
    for i in range(4):
        p.r(8 + i, 4 - i, 8 - 2 * i, 1, '#d8574a')
    p.r(11, 16, 2, 6, WOOD[1])
    p.r(10, 17, 4, 5, WOOD[1])
    p.r(11, 9, 2, 3, '#5a86c8')
    p.r(12, 0, 1, 2, WOOD[0])
    return p.outline()


# ---------------------------------------------------------------- 기계 (32×30, 쉼 · 일함)


def stone(work):
    p = Pic(32, 30)
    p.ell(16, 24, 13, 4, '#8a6a4a')  # 받침대
    p.r(4, 20, 24, 5, WOOD[1])
    p.r(4, 20, 24, 1, WOOD[2])
    p.ell(16, 18, 11, 4, STONE[1], dark=STONE[0], light=STONE[2])
    p.r(5, 14, 22, 4, STONE[1])
    p.r(5, 14, 22, 1, STONE[3])
    p.ell(16, 14, 11, 4, STONE[2], light=STONE[3])
    p.ell(16, 14, 2, 1, STONE[0])
    # 손잡이: 일할 땐 반대쪽으로
    hx = 23 if not work else 8
    p.r(hx, 6, 2, 8, WOOD[2])
    p.r(hx, 6, 2, 1, WOOD[3])
    if work:
        for x, y in ((3, 22), (28, 21), (2, 19), (29, 24)):
            p.r(x, y, 2, 2, '#fff6ea')
    return p


def churn(work):
    p = Pic(32, 30)
    p.r(9, 10, 14, 18, WOOD[2])
    p.r(9, 10, 3, 18, WOOD[3])
    p.r(20, 10, 3, 18, WOOD[1])
    for y in (13, 24):
        p.r(8, y, 16, 2, STONE[1])
    p.r(10, 8, 12, 2, WOOD[1])
    up = 0 if work else 4
    p.r(15, 0 + up, 2, 9, WOOD[3])
    p.r(13, 0 + up, 6, 2, WOOD[1])
    if work:
        p.r(10, 7, 3, 1, '#fff6ea'); p.r(19, 7, 2, 1, '#fff6ea')
    return p


def oven(work):
    p = Pic(32, 30)
    for y in range(6, 28):
        w = round(13 * math.sqrt(max(0, 1 - ((y - 22) / 16) ** 2))) if y < 22 else 13
        p.r(16 - w, y, w * 2, 1, '#c86a4a')
    for y in range(8, 28, 3):
        for x in range(4 + (y % 2) * 2, 28, 5):
            p.r(x, y, 3, 1, '#a8503a')
    p.r(3, 26, 26, 2, '#8a4030')
    for y in range(15, 26):
        w = round(6 * math.sqrt(max(0, 1 - ((y - 21) / 6) ** 2))) if y < 21 else 6
        p.r(16 - w, y, w * 2, 1, '#ffb040' if work else '#3a2228')
    if work:
        p.r(13, 21, 6, 5, '#ffe080')
        p.r(15, 18, 2, 4, '#ffe080')
    p.r(20, 2, 4, 6, '#a8503a')
    p.r(20, 2, 4, 1, '#c86a4a')
    return p


def pot(work):
    p = Pic(32, 30)
    p.r(9, 24, 14, 4, '#3a2a2a')
    if work:
        for x in (11, 15, 19):
            p.r(x, 24, 2, 3, '#ff9a3a'); p.p(x, 23, '#ffe080')
    p.ell(16, 17, 11, 8, '#4a4248', dark='#2e2830', light='#7a707a')
    p.r(5, 9, 22, 3, '#5a525a')
    p.ell(16, 10, 10, 2, '#e05a6a' if work else '#7a6a6a')
    if work:
        p.r(12, 6, 2, 2, '#ff8a9a'); p.r(18, 4, 2, 2, '#ff8a9a')
    p.r(4, 11, 2, 3, '#4a4248'); p.r(26, 11, 2, 3, '#4a4248')
    p.r(20, 1, 2, 10, WOOD[2])
    return p


def wheel(work):
    p = Pic(32, 30)
    p.r(4, 24, 22, 3, WOOD[1])
    p.r(6, 20, 2, 5, WOOD[1]); p.r(22, 20, 2, 5, WOOD[1])
    cx, cy, rr = 14, 13, 9
    for a in range(0, 360, 6):
        t = math.radians(a)
        p.p(round(cx + math.cos(t) * rr), round(cy + math.sin(t) * rr), WOOD[2])
        p.p(round(cx + math.cos(t) * (rr - 1)), round(cy + math.sin(t) * (rr - 1)), WOOD[1])
    off = 22 if work else 0
    for a in range(0, 360, 45):
        t = math.radians(a + off)
        for k in range(1, rr - 1):
            p.p(round(cx + math.cos(t) * k), round(cy + math.sin(t) * k), WOOD[3])
    p.r(cx - 1, cy - 1, 3, 3, WOOD[0])
    p.r(24, 8, 2, 17, WOOD[2])
    p.ell(26, 8, 3, 3, '#f4ecd8' if not work else '#f08ab8')
    return p


# ---------------------------------------------------------------- 의뢰서 · 열기구


def scroll(seal='#c0303a', mark='#f0c040'):
    p = Pic(14, 18)
    p.r(2, 2, 10, 14, '#fff2d0')
    p.r(2, 2, 2, 14, '#fff8e8')
    p.r(10, 2, 2, 14, '#ecd6a6')
    p.r(1, 0, 12, 2, '#d8b070')
    p.r(1, 16, 12, 2, '#d8b070')
    for y in (5, 7, 9):
        p.r(4, y, 6, 1, '#b89470')
    p.r(5, 11, 4, 4, seal)
    p.r(6, 12, 2, 2, mark)
    return p.outline()


def balloon():
    p = Pic(28, 44)
    p.ell(14, 14, 12, 14, '#e04a4a', dark='#a8303a', light='#ff8a7a')
    for y in range(1, 28):
        w = 12 * math.sqrt(max(0, 1 - ((y + 0.5 - 14) / 14) ** 2))
        for o in (-0.55, 0.55):
            p.p(round(14 + o * w), y, '#fff6ea')
        p.p(14, y, '#f0c040')
    p.r(6, 18, 17, 2, '#f0c040')
    for k in range(10):
        p.p(9 + k // 3, 28 + k, WOOD[0]); p.p(19 - k // 3, 28 + k, WOOD[0])
    p.r(9, 37, 11, 7, WOOD[2])
    p.r(9, 37, 11, 1, WOOD[3])
    p.r(9, 40, 11, 1, WOOD[1])
    return p.outline()


if __name__ == '__main__':
    out.mkdir(parents=True, exist_ok=True)
    for name, f in (('flour', flour), ('butter', butter), ('cheese', cheese), ('bread', bread), ('pie', pie), ('jam', jam), ('yarn', yarn)):
        save(f().image(), f'art_{name}')
    save(mill_icon().image(), 'mill')
    save(castle_icon().image(), 'castle')
    for name, f in (('stone', stone), ('churn', churn), ('oven', oven), ('pot', pot), ('wheel', wheel)):
        save(strip([f(False), f(True)]), f'machine_{name}')
    save(scroll().image(), 'decree')
    for who, seal, mark in (('king', '#e0a020', '#fff2a8'), ('queen', '#8a4ac8', '#e0c0ff'), ('prince', '#3a6ac8', '#bfe0ff')):
        save(scroll(seal, mark).image(), f'decree_{who}')
    save(balloon().image(), 'balloon')
