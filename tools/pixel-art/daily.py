"""출석 달력 (18px, 아웃라인 2px), 편지 봉투 (16×12, 하트 도장). 8배.  python daily.py <out dir>"""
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

    def outline(self, n=1):
        for _ in range(n - 1):
            self.outline()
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
    """아웃라인 2px: 바깥 테두리가 들어가도록 18px 캔버스에 1px 안쪽으로 그린다."""
    p = Pic(18, 18)
    draw = p.p
    p.p = lambda x, y, c: draw(x + 1, y + 1, c)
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
    p.p = draw
    return p.outline(2)


def envelope():
    """이웃이 보낸 편지: 크림색 봉투에 분홍 하트 도장."""
    p = Pic(16, 12)
    p.r(1, 1, 14, 10, '#fff6e0')
    for i in range(7):                    # 덮개 접힌 선
        p.p(1 + i, 1 + i // 1 if i < 5 else 5, '#e8d4b0'); p.p(14 - i, 1 + i // 1 if i < 5 else 5, '#e8d4b0')
    p.r(1, 10, 14, 1, '#e8d4b0')
    H = '#e86a8a'
    for x, y in ((6, 5), (7, 5), (9, 5), (10, 5), (6, 6), (7, 6), (8, 6), (9, 6), (10, 6), (7, 7), (8, 7), (9, 7), (8, 8)):
        p.p(x, y, H)
    p.p(7, 5, '#ffb0c0')
    return p.outline()


envelope().save('mail_letter')
calendar().save('icon_attend')
