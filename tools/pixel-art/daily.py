"""출석 달력 (16px, 8배).  python daily.py <out dir>"""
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

    def outline(self):
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for x, y in edge:
            self.p(x, y, INK)
        return self

    def save(self, name, k=8):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        im.resize((self.w * k, self.h * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def calendar():
    p = Pic(16, 16)
    p.r(2, 3, 12, 11, '#fff6e0')          # 종이
    p.r(2, 3, 12, 3, '#d8503c')           # 빨간 머리
    p.r(2, 3, 12, 1, '#f07a5a')
    p.r(4, 1, 1, 3, '#8c90a0'); p.r(11, 1, 1, 3, '#8c90a0')   # 고리
    for i, (x, y) in enumerate([(4, 7), (7, 7), (10, 7), (4, 10), (7, 10)]):
        p.r(x, y, 2, 2, '#e8d4b0')
    # 오늘 칸에 도장 (초록 체크)
    p.r(10, 10, 2, 2, '#f0c040')
    p.p(9, 9, '#5ab84a'); p.p(10, 10, '#5ab84a'); p.p(11, 9, '#5ab84a'); p.p(12, 8, '#5ab84a')
    p.r(2, 13, 12, 1, '#e8d4b0')
    return p.outline()


calendar().save('icon_attend')
