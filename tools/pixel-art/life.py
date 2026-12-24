"""섬의 작은 움직임과 계절 축제 꾸밈.  python life.py <out dir>

움직임 (가로 띠): 물빛 반짝임 7×5 6장, 펄럭이는 깃발 8×6 4장, 흔들리는 등불빛 5×7 4장.
계절 꾸밈 (한 장): 봄 꽃 아치 36×40, 여름 파라솔 32×36, 가을 허수아비 · 호박 등불 36×36, 겨울 트리 · 눈사람 36×44.
모두 8배로 키워 저장.
"""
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


def strip(pics, name):
    w, h = pics[0].w, pics[0].h
    im = Image.new('RGBA', (w * len(pics), h))
    for i, p in enumerate(pics):
        im.alpha_composite(p.image(), (i * w, 0))
    save(im, name)


# ---------- 움직임 ----------
def glint(f):
    """물 위 반짝임: 0 없음 → 십자가 커졌다가 → 사라짐."""
    p = Pic(7, 5)
    n = [0, 1, 2, 3, 1, 0][f]
    if n:
        p.p(3, 2, '#ffffff')
        for k in range(1, n):
            p.p(3 - k, 2, '#d4f2fc'); p.p(3 + k, 2, '#d4f2fc')
            if k < 2:
                p.p(3, 2 - k, '#d4f2fc'); p.p(3, 2 + k, '#d4f2fc')
    return p


def flag(f):
    p = Pic(8, 6)
    wave = [(0, 1, 2, 1), (1, 2, 1, 0), (2, 1, 0, 1), (1, 0, 1, 2)][f]
    for x in range(7):
        y0 = wave[min(3, x // 2)] // 2
        p.r(x + 1, y0, 1, 4 - (x // 3), '#e04a3a' if x < 6 else '#ff8a70')
    p.r(0, 0, 1, 6, '#6a4a3a')
    return p


def lantern(f):
    p = Pic(5, 7)
    a = [0, 1, 0, 2][f]
    p.r(1, 2 - a // 2, 3, 4 + a // 2, '#ffd860')
    p.r(2, 1 - a // 2, 1, 2, '#fff4b8')
    return p


strip([glint(f) for f in range(6)], 'life_glint')
strip([flag(f) for f in range(4)], 'life_flag')
strip([lantern(f) for f in range(4)], 'life_lantern')


# ---------- 계절 축제 꾸밈 ----------
def spring():
    p = Pic(36, 40)
    for y in range(8, 40):  # 아치 기둥
        p.r(3, y, 3, 1, '#a8703e'); p.r(30, y, 3, 1, '#a8703e')
    for k in range(0, 31):
        import math
        x = 3 + k
        y = round(10 - 8 * math.sin(math.pi * k / 30))
        p.r(x, y, 2, 3, '#5aa040')
    for i, (x, y) in enumerate(((4, 14), (8, 6), (14, 3), (20, 3), (26, 6), (31, 13), (5, 24), (31, 22), (4, 32), (31, 31))):
        c = ['#ff8ab0', '#ffd860', '#ffffff', '#c890f0'][i % 4]
        p.r(x - 1, y, 3, 1, c); p.r(x, y - 1, 1, 3, c); p.p(x, y, '#ffb82e')
    return p.outline()


def summer():
    p = Pic(32, 36)
    for y in range(4, 14):
        w = round((y - 3) * 1.5)
        for x in range(16 - w, 16 + w):
            p.p(x, y, '#e04a3a' if ((x - 16) // 4) % 2 == 0 else '#fff6ea')
    p.r(15, 13, 2, 20, '#d8c098')
    p.r(15, 2, 2, 2, '#e04a3a')
    p.ell(24, 31, 4, 4, '#5aa8e0', dark='#3a78c0', light='#ffffff')
    p.r(22, 29, 5, 1, '#ffd860'); p.r(23, 32, 3, 1, '#e04a3a')
    p.r(4, 30, 9, 3, '#f0d890'); p.r(4, 30, 9, 1, '#fff2c0')
    return p.outline()


def autumn():
    p = Pic(36, 36)
    p.r(11, 8, 2, 28, '#7a4a2a'); p.r(4, 14, 16, 2, '#7a4a2a')
    p.r(8, 14, 8, 10, '#5a86c8'); p.r(8, 22, 8, 2, '#3a5a98')
    p.ell(12, 9, 4, 4, '#f0d890', dark='#c8a860')
    p.r(7, 4, 10, 2, '#c8902a'); p.r(9, 1, 6, 3, '#c8902a')
    p.p(11, 9, INK); p.p(13, 9, INK)
    for x in (4, 19):
        p.r(x - 1, 15, 2, 3, '#e8c050')
    p.ell(26, 30, 6, 5, '#ff8a2a', dark='#d0601a', light='#ffb060')
    p.r(25, 24, 2, 2, '#5aa040')
    p.r(23, 28, 2, 2, '#ffd860'); p.r(28, 28, 2, 2, '#ffd860'); p.r(24, 31, 5, 1, '#ffd860')
    return p.outline()


def winter():
    p = Pic(36, 44)
    for y in range(4, 34):
        w = round((y - 2) * 0.45) - (2 if y in (14, 24) else 0)
        p.r(12 - w, y, w * 2 + 1, 1, '#2c7a48' if (y // 3) % 2 else '#3a9a5a')
    p.r(11, 34, 3, 5, '#8a5a3a')
    for x, y, c in ((12, 1, '#ffd860'), (9, 12, '#e04a3a'), (15, 17, '#5aa8e0'), (8, 24, '#ffd860'), (16, 28, '#e04a3a'), (12, 21, '#ffffff')):
        p.r(x, y, 2, 2, c)
    p.r(11, 0, 3, 3, '#ffd860')
    p.ell(28, 36, 6, 6, '#ffffff', dark='#d8e4f0')
    p.ell(28, 26, 4.5, 4.5, '#ffffff', dark='#d8e4f0')
    p.p(27, 25, INK); p.p(30, 25, INK); p.r(29, 27, 3, 1, '#ff8a2a')
    p.r(24, 30, 9, 2, '#e04a3a')
    p.r(25, 19, 7, 2, '#3a3a4a'); p.r(26, 15, 5, 4, '#3a3a4a')
    return p.outline()


for name, f in (('spring', spring), ('summer', summer), ('autumn', autumn), ('winter', winter)):
    save(f().image(), f'festa_{name}')
print('life →', out)
