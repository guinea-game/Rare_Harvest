"""광산섬: 광석 아이콘 넷, 섬 아이콘, 깨지는 바위 (종류마다 3단계 금).  python mine.py <out dir>

광석 · 섬 아이콘은 24px, 바위는 28×22px 세 장 가로띠 (0 멀쩡 · 1 금 · 2 크게 갈라짐). 모두 8배로 키워 저장.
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

    def blob(self, cx, cy, rx, ry, c, dark=None, light=None):
        """둥근 덩어리: 왼쪽 위는 밝게, 오른쪽 아래는 어둡게."""
        for y in range(self.h):
            for x in range(self.w):
                u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if u * u + v * v <= 1:
                    k = c
                    if dark and u + v > 0.75:
                        k = dark
                    if light and u + v < -0.85:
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


STONE = ('#a89c98', '#7e7072', '#cfc6bc')
VEIN = {
    'copper': ('#e8823a', '#b8582a', '#ffb070'),
    'iron': ('#b0604a', '#743a30', '#e0907a'),
    'gold': ('#ffd84a', '#d8a020', '#fff2a8'),
    'gem': ('#b06ae8', '#7a3ac0', '#e8c4ff'),
}

# ---------- 광석 아이콘 ----------
for ore, (c, dk, lt) in VEIN.items():
    a = Pic(24, 24)
    if ore == 'gem':
        a.blob(12, 17, 8, 4, STONE[0], STONE[1], STONE[2])
        for x0, h, cc in ((6, 9, ('#e8c4ff', '#b06ae8', '#7a3ac0')), (10, 13, ('#c4f0ff', '#5ac8e8', '#2a8ab8')), (15, 10, ('#e8c4ff', '#b06ae8', '#7a3ac0'))):
            w = 4
            for y in range(h):
                for x in range(w):
                    if y == 0 and x in (0, w - 1):
                        continue
                    a.p(x0 + x, 17 - y, cc[0] if x == 0 else cc[2] if x == w - 1 else cc[1])
        a.p(11, 7, '#ffffff')
    else:
        a.blob(12, 13, 9, 7, STONE[0], STONE[1], STONE[2])
        for x, y, w, h in ((7, 9, 3, 2), (12, 12, 4, 2), (9, 15, 3, 2), (15, 8, 2, 2), (16, 16, 2, 1)):
            a.r(x, y, w, h, c)
            a.r(x, y, 1, 1, lt)
            a.r(x + w - 1, y + h - 1, 1, 1, dk)
        if ore == 'gold':
            for x, y in ((6, 6), (18, 11)):
                a.p(x, y, '#ffffff')
    save(a.outline().image(), f'ore_{ore}')

# ---------- 섬 아이콘: 바위산의 갱도 입구 ----------
m = Pic(24, 24)
m.blob(12, 15, 11, 9, STONE[0], STONE[1], STONE[2])
m.r(1, 15, 22, 7, STONE[0])
m.r(14, 15, 9, 7, STONE[1])
m.r(8, 11, 8, 11, '#2c1e22')
m.r(9, 10, 6, 1, '#2c1e22')
m.r(7, 10, 2, 12, '#ae7444')
m.r(15, 10, 2, 12, '#ae7444')
m.r(6, 9, 12, 2, '#deaa6c')
m.r(10, 18, 4, 1, '#7e7072')
m.r(10, 20, 4, 1, '#7e7072')
m.r(11, 13, 2, 3, '#ffd84a')
m.p(11, 12, '#744430')
m.r(3, 19, 3, 2, VEIN['copper'][0])
m.r(18, 18, 2, 2, VEIN['gold'][0])
save(m.outline().image(), 'mine')

# ---------- 깨지는 바위 (28×22, 3장) ----------
CRACKS = [
    [],
    [(13, 6), (14, 7), (14, 8), (15, 9), (14, 10)],
    [(13, 6), (14, 7), (14, 8), (15, 9), (14, 10), (13, 11), (13, 12), (14, 13), (12, 14), (16, 9), (17, 10), (18, 10), (11, 11), (10, 12), (9, 12)],
]
SPOTS = [(8, 9, 3, 2), (17, 12, 4, 2), (11, 14, 3, 2), (19, 7, 2, 2), (7, 14, 2, 1)]
for kind in ('stone', *VEIN):
    strip = Image.new('RGBA', (28 * 3, 22))
    for f in range(3):
        a = Pic(28, 22)
        big = kind in ('gold', 'gem')
        a.blob(14, 12.5, 12.5 if big else 11.5, 8.5 if big else 7.5, STONE[0], STONE[1], STONE[2])
        if kind == 'gem':
            for x0, h, cc in ((8, 7, ('#e8c4ff', '#b06ae8', '#7a3ac0')), (12, 10, ('#c4f0ff', '#5ac8e8', '#2a8ab8')), (17, 6, ('#e8c4ff', '#b06ae8', '#7a3ac0'))):
                for y in range(h):
                    for x in range(3):
                        a.p(x0 + x, 11 - y + 2, cc[0] if x == 0 else cc[2] if x == 2 else cc[1])
                a.p(x0, 13 - h + 1, '#ffffff')
        elif kind != 'stone':
            c, dk, lt = VEIN[kind]
            for x, y, w, h in SPOTS:
                a.r(x, y, w, h, c)
                a.p(x, y, lt)
                a.p(x + w - 1, y + h - 1, dk)
            if kind == 'gold':
                for x, y in ((6, 7), (21, 10)):
                    a.p(x, y, '#ffffff')
        for x, y in CRACKS[f]:
            a.p(x, y, '#3e3244')
        if f == 2:
            for x, y in ((5, 8), (22, 6), (24, 15)):
                a.p(x, y, '#cfc6bc')
        strip.paste(a.outline().image(), (f * 28, 0))
    save(strip, f'rock_{kind}')
print('mine →', out)
