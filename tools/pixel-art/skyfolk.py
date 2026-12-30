"""하늘을 지나가는 것들: 열기구, 종이비행기, 연, 황금 새 (새 그림을 금빛으로).  python skyfolk.py <out dir>

- sky_balloon: 20x28px 열기구 한 장.
- sky_plane: 10x7px 종이비행기, sky_kite: 14x30px 연 (꼬리 리본까지).
- bird_gold: bird.png (16x10 4칸) 를 금빛으로 바꾼 것. 누르면 선물을 떨어뜨린다.
테두리는 검정 대신 옆 색을 진하게 (furnsoft 와 같은 방식). 모두 8배로 키워 저장.
"""
import math
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
here = Path(__file__).parent
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


def dark(c, k=0.55):
    r, g, b = rgb(c)
    return '#%02x%02x%02x' % (int(r * k), int(g * k), int(b * k))


class Pic:
    def __init__(self, w, h):
        self.w, self.h, self.g = w, h, {}

    def p(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[x, y] = c

    def r(self, x, y, w, h, c):
        for j in range(int(y), int(y + h)):
            for i in range(int(x), int(x + w)):
                self.p(i, j, c)

    def ell(self, cx, cy, rx, ry, c, dk=None, lt=None):
        for y in range(self.h):
            for x in range(self.w):
                u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if u * u + v * v <= 1:
                    k = c
                    if dk and u + v > 0.6:
                        k = dk
                    if lt and u + v < -0.75:
                        k = lt
                    self.g[x, y] = k

    def poly(self, pts, c):
        n = len(pts)
        for y in range(self.h):
            for x in range(self.w):
                inside = False
                for i in range(n):
                    (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
                    if (y1 > y + 0.5) != (y2 > y + 0.5) and x + 0.5 < (x2 - x1) * (y + 0.5 - y1) / (y2 - y1) + x1:
                        inside = not inside
                if inside:
                    self.g[x, y] = c

    def soft_outline(self):
        add = {}
        for (x, y), c in self.g.items():
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in self.g and 0 <= q[0] < self.w and 0 <= q[1] < self.h:
                    add.setdefault(q, dark(c))
        self.g.update(add)
        return self

    def image(self):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        return im


def save(im, name, k=8):
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def strip(frames):
    w, h = frames[0].width, frames[0].height
    im = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames):
        im.paste(f, (i * w, 0))
    return im


# ---------- 열기구 ----------
P = Pic(20, 28)
STRIPES = ('#e8584a', '#ffd23a', '#4aa8e0', '#ffffff')
for y in range(19):
    for x in range(20):
        u, v = (x + 0.5 - 10) / 9.5, (y + 0.5 - 9) / 9
        if u * u + v * v <= 1 or (y > 12 and abs(x + 0.5 - 10) < 9.5 - (y - 12) * 0.9):
            k = STRIPES[int((u + 1) * 3) % 4]
            if u + v > 0.75:
                k = dark(k, 0.75)
            if u + v < -0.9:
                k = '#ffffff'
            P.p(x, y, k)
P.r(7, 19, 1, 4, '#8a6040'); P.r(12, 19, 1, 4, '#8a6040')
P.r(6, 23, 8, 4, '#b07a44'); P.r(6, 23, 8, 1, '#d8a868'); P.r(6, 26, 8, 1, '#8a5a30')
save(P.soft_outline().image(), 'sky_balloon')

# ---------- 종이비행기 (오른쪽으로 난다) ----------
P = Pic(10, 7)
P.poly([(0, 1), (10, 3.5), (0, 6), (3, 3.5)], '#ffffff')
P.poly([(3, 3.5), (10, 3.5), (2, 6)], '#d8e4f0')
save(P.soft_outline().image(), 'sky_plane')

# ---------- 연 (마름모 + 꼬리 리본) ----------
P = Pic(14, 30)
P.poly([(7, 0), (13, 7), (7, 16), (1, 7)], '#e8584a')
P.poly([(7, 0), (13, 7), (7, 7)], '#ffd23a')
P.poly([(1, 7), (7, 7), (7, 16)], '#4aa8e0')
P.r(7, 0, 1, 16, '#8a5a30'); P.r(1, 7, 12, 1, '#8a5a30')
for k in range(7):
    x = 7 + round(math.sin(k * 1.1) * 2)
    P.p(x, 17 + k * 2, '#8a5a30')
    if k % 2 == 1:
        P.r(x - 1, 17 + k * 2, 3, 1, '#ff8ab0')
save(P.soft_outline().image(), 'sky_kite')

# ---------- 황금 새: 새 그림의 파랑을 금빛으로 ----------
bird = Image.open(out / 'bird.png').convert('RGBA')
MAP = {(90, 143, 208): (232, 168, 32), (156, 196, 240): (255, 226, 106), (74, 42, 44): (122, 72, 20)}
px = bird.load()
for y in range(bird.height):
    for x in range(bird.width):
        r, g, b, a = px[x, y]
        if a and (r, g, b) in MAP:
            px[x, y] = MAP[(r, g, b)] + (a,)
bird.save(out / 'bird_gold.png', optimize=True)
print('skyfolk →', out)
