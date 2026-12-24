"""출석 · 업적 · 알림: 출석 달력, 업적 트로피 (16px, 8배), 안드로이드 알림 아이콘 (흰 새싹, 96px).  python daily.py <out dir>"""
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


def trophy():
    p = Pic(16, 16)
    G, D, L = '#f0c040', '#c8902a', '#fff2a0'
    for y in range(2, 8):
        w = 5 if y < 6 else 5 - (y - 5) * 2
        p.r(8 - w, y, w * 2, 1, G)
    p.r(4, 2, 2, 4, L)                    # 빛
    p.r(10, 3, 2, 4, D)                   # 그늘
    p.p(2, 3, G); p.p(1, 4, G); p.p(2, 5, G)      # 손잡이
    p.p(13, 3, G); p.p(14, 4, G); p.p(13, 5, G)
    p.r(7, 8, 2, 2, D)                    # 목
    p.r(5, 10, 6, 1, G)
    p.r(4, 11, 8, 3, '#7a4a2a')           # 받침
    p.r(6, 12, 4, 1, G)
    p.p(7, 4, '#ffffff'); p.p(8, 3, '#ffffff'); p.p(8, 4, '#ffffff'); p.p(9, 4, '#ffffff'); p.p(8, 5, '#ffffff')   # 별
    return p.outline()


def notify_icon():
    """안드로이드 알림 아이콘은 흰 실루엣 + 투명. 24px 새싹을 4배 → 96px."""
    p = Pic(24, 24)
    W = '#ffffff'
    p.r(11, 10, 2, 11, W)                 # 줄기
    for i in range(6):                    # 왼쪽 잎
        p.r(4 + i, 8 + i // 2, 7 - i, 2 if i < 5 else 1, W)
    p.r(5, 6, 4, 2, W)
    for i in range(6):                    # 오른쪽 잎
        p.r(13, 5 + i, 6 - i // 2 + (1 if i < 3 else 0), 1, W)
    p.r(14, 3, 4, 2, W)
    p.r(6, 20, 12, 2, W)                  # 흙
    return p


calendar().save('icon_attend')
trophy().save('icon_trophy')
notify_icon().save('notify_icon', 4)
