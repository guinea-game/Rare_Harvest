"""섬의 작은 움직임과 계절 축제 꾸밈.  python life.py <out dir>

움직임 (가로 띠): 물빛 반짝임 7×5 6장, 펄럭이는 깃발 8×6 4장, 흔들리는 등불빛 5×7 4장.
계절 꾸밈 (한 장): 봄 꽃 아치 36×40, 여름 파라솔 32×36, 가을 허수아비 · 호박 등불 36×36, 겨울 트리 · 눈사람 36×44.
모두 8배로 키워 저장.
"""
from soften import soften
import sys
from pathlib import Path
from PIL import Image
import isle_shade as shade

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

    def outline_by(self, pick):
        """바깥 테두리를 이웃한 칸 색에 맞춰 (pick(이웃 색) → 테두리 색)."""
        edge = {}
        for (x, y), c in self.g.items():
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in self.g and 0 <= q[0] < self.w and 0 <= q[1] < self.h:
                    edge.setdefault(q, pick(c))
        self.g.update(edge)
        return self

    def image(self):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        return im


def save(im, name, k=8):
    if name.startswith('festa_'):
        im = soften(im)   # 축제 장식: 검은 외곽선 없이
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
    """크리스마스 트리 (3단 전나무에 눈 · 장식 · 별) 와 눈사람. 따뜻한 빛 · 한색 반사광 (shade.py)."""
    p = Pic(36, 44)
    cx = 12
    # 전나무 세 단: (위, 아래, 위 반폭, 아래 반폭). 아래 단이 위 단 밑동을 덮는다.
    for top, bot, w0, w1 in ((4, 15, 1.5, 7.5), (11, 25, 3, 10), (19, 35, 4, 12)):
        for y in range(top, bot):
            t = (y - top) / (bot - top - 1)
            half = w0 + (w1 - w0) * t
            for x in range(round(cx - half), round(cx + half) + 1):
                s_ = (x + 0.5 - cx) / max(half, 1)
                if abs(s_) > 1.05:
                    continue
                # 아래 가장자리를 물결처럼 (가지 끝)
                if y == bot - 1 and (x + top) % 3 == 0:
                    continue
                v = shade.light(s_, t * 2 - 1)
                k = 0 if v > 0.75 else 1 if v > 0.25 else 2 if v > -0.25 else 3 if v > -0.7 else 4
                c = shade.PINE[k]
                p.p(x, y, c)
        # 단마다 위쪽 왼편에 눈이 소복이
        for x in range(round(cx - w0 - 2), round(cx + w0) + 1):
            p.p(x, top + 1 + (x < cx - 1), shade.SNOW[0] if x < cx - 1 else shade.SNOW[1] if x < cx + 1 else shade.SNOW[3])
    # 밑동
    p.r(10, 35, 5, 4, '#8c5939'); p.r(10, 35, 2, 4, '#ab6f44'); p.r(14, 35, 1, 4, '#6e4231')
    # 장식 공: 바탕 · 하이라이트 · 아래 반사광
    for x, y, base, hi, lo in ((7, 14, '#e03c3c', '#ff8a7a', '#a82c34'), (15, 18, '#ffcb3a', '#fff0a0', '#d0901e'), (10, 23, '#5aa8e0', '#d3e8f8', '#3a72b0'),
                               (17, 27, '#e03c3c', '#ff8a7a', '#a82c34'), (5, 30, '#ffcb3a', '#fff0a0', '#d0901e'), (13, 31, '#f08ab0', '#ffd0e0', '#c05a88')):
        p.r(x, y, 2, 2, base)
        p.p(x, y, hi)
        p.p(x + 1, y + 1, lo)
    # 꼭대기 별
    for dx, dy, c in ((0, -2, '#ffd23a'), (-1, -1, '#ffd23a'), (0, -1, '#fff4b0'), (1, -1, '#ffd23a'), (-2, 0, '#ffd23a'), (-1, 0, '#fff4b0'), (0, 0, '#fffbe0'),
                      (1, 0, '#ffd23a'), (2, 0, '#e8962a'), (-1, 1, '#ffd23a'), (0, 1, '#ffd23a'), (1, 1, '#e8962a'), (-1, 2, '#e8962a'), (1, 2, '#e8962a')):
        p.p(cx + dx, 2 + dy, c)
    # 눈사람
    shade.ball(p.p, 28.5, 36, 6.6)
    shade.ball(p.p, 28.5, 26, 4.8)
    p.p(27, 25, INK); p.p(30, 25, INK)
    p.r(29, 27, 3, 1, '#ff8a2a'); p.p(29, 27, '#ffb060'); p.p(31, 27, '#d8641c')
    p.r(24, 30, 10, 2, '#e03c3c'); p.r(24, 31, 10, 1, '#a82c34'); p.r(31, 32, 2, 3, '#e03c3c'); p.p(32, 34, '#a82c34')
    for y, x in ((35, 28), (38, 28)):
        p.p(x, y, '#3a3448')
    p.r(25, 19, 8, 2, '#3a3448'); p.r(26, 15, 6, 4, '#3a3448'); p.r(26, 15, 2, 4, '#5a5270'); p.r(26, 18, 6, 1, '#e03c3c')
    # 테두리는 배경처럼 그 물건의 짙은 색으로 (나무는 짙은 초록, 눈은 푸른 회색, 밑동은 짙은 갈색).
    edge = {c: shade.PINE_EDGE for c in shade.PINE}
    edge.update({c: shade.SNOW_EDGE for c in shade.SNOW})
    return p.outline_by(lambda c: edge.get(c, '#4e2e29' if c in ('#8c5939', '#ab6f44', '#6e4231') else '#2c2440'))


for name, f in (('spring', spring), ('summer', summer), ('autumn', autumn), ('winter', winter)):
    save(f().image(), f'festa_{name}')
print('life →', out)
