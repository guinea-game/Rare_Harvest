"""동료 마을: 요리 12 · 포션 8 아이콘 (24px).  python companions.py <out dir>

요리는 접시 위 음식, 포션은 병 모양 셋(둥근 · 길쭉 · 하트)에 물약 색. 8배로 키워 rc_<레시피>.png 로 저장.
요리사 · 연구가 걷기 띠는 folk.py, 얼굴은 portraits.py.
"""
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
INK = '#4a2a2c'
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


class Pic:
    def __init__(self, w=24, h=24):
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

    def save(self, name):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        im.resize((self.w * 8, self.h * 8), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def plate(p):
    p.ell(12, 17, 10, 4, '#f4f4f8', dark='#c8c8d8')
    p.ell(12, 16.5, 7, 2.4, '#ffffff')


def bowl(p, soup, light):
    p.ell(12, 13, 9, 3, soup, light=light)
    for y in range(13, 20):
        w = round(9 * (1 - ((y - 13) / 8) ** 2))
        p.r(12 - w, y, w * 2, 1, '#e8e0d4' if y < 18 else '#c8bcae')
    p.ell(12, 13, 9, 3, soup, light=light)


def pie(p, crust, fill, dot):
    plate(p)
    p.ell(12, 14, 8, 4, crust, dark='#b07a40')
    p.ell(12, 13, 6, 2.6, fill)
    for k in range(-5, 6, 3):
        p.r(12 + k, 12, 2, 1, dot)


DISH = {}


def dish(fn):
    DISH[fn.__name__] = fn
    return fn


@dish
def potato_pie(p):
    pie(p, '#e8b060', '#f0d890', '#c8902a')


@dish
def carrot_soup(p):
    bowl(p, '#ff9b4a', '#ffc080')
    p.r(9, 12, 2, 1, '#5aa040'); p.r(14, 13, 2, 1, '#fff2d0')


@dish
def pumpkin_porridge(p):
    bowl(p, '#ffb84a', '#ffe08a')
    p.r(11, 11, 2, 2, '#5a3a2a')


@dish
def tomato_pasta(p):
    plate(p)
    p.ell(12, 14, 7, 3, '#f8dc8a', light='#fff2c0')
    p.ell(12, 13, 4, 2, '#e04a3a', light='#ff8a70')
    p.r(11, 11, 2, 1, '#5aa040')


@dish
def corn_chowder(p):
    bowl(p, '#fff0b0', '#ffffff')
    for x, y in ((9, 12), (12, 13), (15, 12), (11, 11)):
        p.r(x, y, 2, 1, '#ffd84a')


@dish
def trout_plate(p):
    plate(p)
    p.ell(11, 14, 6, 2.5, '#d8a070', light='#f0c890')
    p.r(16, 13, 3, 3, '#d8a070'); p.p(8, 13, '#3a1e26')
    p.ell(17, 16, 2, 1.5, '#f0d890')


@dish
def salmon_steak(p):
    plate(p)
    p.ell(12, 14, 6, 3, '#ff8a6a', dark='#d85a4a', light='#ffb090')
    for k in range(-3, 4, 2):
        p.r(12 + k, 13, 1, 2, '#fff0e0')
    p.r(17, 13, 2, 2, '#e04a3a')


@dish
def strawberry_cake(p):
    plate(p)
    p.r(6, 9, 12, 7, '#fff6ea'); p.r(6, 12, 12, 1, '#ff8a9a'); p.r(6, 9, 12, 1, '#ffffff')
    p.r(15, 9, 3, 7, '#e8dcd0')
    for x in (8, 12):
        p.r(x, 6, 3, 3, '#e8304a'); p.p(x + 1, 5, '#5aa040')


@dish
def apple_pie(p):
    pie(p, '#e8a850', '#e05a3a', '#fff0c0')


@dish
def eggplant_stirfry(p):
    plate(p)
    for x, y in ((8, 13), (12, 12), (15, 14), (10, 15)):
        p.r(x, y, 3, 2, '#8a5ac8'); p.p(x, y, '#c0a0f0')
    p.r(13, 15, 2, 1, '#e04a3a')


@dish
def golden_gratin(p):
    plate(p)
    p.ell(12, 13, 8, 4, '#f0c040', dark='#c8902a', light='#fff080')
    for x, y in ((8, 12), (13, 11), (15, 14), (10, 15)):
        p.r(x, y, 2, 1, '#b8782a')
    p.p(6, 8, '#fff6a0'); p.p(18, 9, '#fff6a0'); p.p(12, 7, '#ffffff')


@dish
def rainbow_tart(p):
    plate(p)
    p.ell(12, 14, 8, 4, '#e8b060', dark='#b07a40')
    for i, c in enumerate(('#e8304a', '#ffa040', '#ffe040', '#5ac84a', '#4aa0e0', '#8a5ac8')):
        p.r(6 + i * 2, 12, 2, 2, c)


POTION = {
    'stamina_potion': ('round', '#ff8a3a', '#ffc080'),
    'growth_potion': ('tall', '#5ac84a', '#a0f080'),
    'sea_potion': ('round', '#3a8ae0', '#8ad0ff'),
    'shine_potion': ('tall', '#ffd040', '#fff4a0'),
    'love_potion': ('heart', '#ff5a8a', '#ffa0c0'),
    'brave_potion': ('round', '#d83a3a', '#ff8a70'),
    'dream_potion': ('tall', '#a070f0', '#d8c0ff'),
    'star_potion': ('heart', '#2a3a8a', '#8aa0ff'),
}


def potion(shape, liquid, light):
    p = Pic()
    glass = '#e8f4fc'
    if shape == 'round':
        p.ell(12, 15, 7, 7, glass)
        p.ell(12, 16, 6, 5, liquid, light=light)
        p.r(10, 4, 4, 5, glass)
    elif shape == 'tall':
        p.r(8, 7, 8, 14, glass)
        p.r(9, 11, 6, 9, liquid)
        p.r(9, 11, 2, 9, light)
        p.r(10, 3, 4, 4, glass)
    else:
        p.ell(9, 13, 4.5, 4.5, glass); p.ell(15, 13, 4.5, 4.5, glass)
        for y in range(13, 21):
            w = round(8.5 * (1 - (y - 13) / 8))
            p.r(12 - w, y, w * 2, 1, glass)
        for (x, y), c in list(p.g.items()):
            if y >= 12 and c == glass:
                p.g[x, y] = liquid if x > 9 or y > 14 else light
        p.r(10, 5, 4, 4, glass)
    p.r(10, 2, 4, 2, '#a8703e'); p.r(10, 2, 4, 1, '#d09a5c')
    p.p(9, 9, '#ffffff')
    if liquid == '#2a3a8a':
        for x, y in ((10, 15), (14, 17), (12, 19)):
            p.p(x, y, '#fff6a0')
    return p.outline()


if __name__ == '__main__':
    out.mkdir(parents=True, exist_ok=True)
    for name, f in DISH.items():
        p = Pic()
        f(p)
        p.outline().save(f'rc_{name}')
    for name, args in POTION.items():
        potion(*args).save(f'rc_{name}')
