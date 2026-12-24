"""작위의 보이는 것들: 작위 배지 6, 지붕 깃발, 왕실 편지, 레드카펫, 금색 차양, 얼굴 문양 테, 저택, 수여식 칼.  python honors.py <out dir>

모두 8배로 키워 저장. 배지 16px, 깃발 12×20, 편지 16×12, 레드카펫 48×12, 차양 60×10, 문양 테 20×20, 저택 84×64, 칼 24px.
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


GOLD, GOLD_D, GOLD_L = '#f0c040', '#c8902a', '#fff2a0'
# 작위마다 방패 색과 별 수: 기사 · 남작 · 자작 · 백작 · 후작 · 공작
RANK = [('#8c90a0', 1), ('#5a86c8', 1), ('#5ab84a', 2), ('#8a4ac8', 2), ('#c02838', 3), ('#f0c040', 3)]


def badge(color, stars):
    p = Pic(16, 16)
    for y in range(2, 14):
        w = 6 if y < 9 else 6 - (y - 8)
        p.r(8 - w, y, w * 2, 1, color)
    p.r(2, 2, 12, 1, GOLD)
    p.r(2, 2, 1, 7, GOLD); p.r(13, 2, 1, 7, GOLD)
    xs = {1: [8], 2: [6, 10], 3: [5, 8, 11]}[stars]
    for x in xs:
        p.p(x - 1, 7, GOLD_L); p.p(x, 6, GOLD_L); p.p(x, 7, GOLD_L); p.p(x, 8, GOLD_L)
    return p.outline()


def flag():
    p = Pic(12, 20)
    p.r(1, 0, 1, 20, '#7a4a2a')
    p.r(1, 0, 1, 1, GOLD)
    for y in range(1, 10):
        w = 9 - abs(y - 5)
        p.r(2, y, w, 1, '#6a3a9a')
    p.r(4, 4, 2, 2, GOLD)
    return p.outline()


def letter():
    p = Pic(16, 12)
    p.r(1, 1, 14, 10, '#fff6e0')
    for k in range(7):
        p.p(1 + k, 1 + k, '#d8c098'); p.p(14 - k, 1 + k, '#d8c098')
    p.r(6, 6, 4, 4, '#c02838'); p.r(7, 7, 2, 2, GOLD)
    return p.outline()


def carpet():
    p = Pic(48, 12)
    for y in range(12):
        off = (11 - y) // 2
        p.r(off, y, 48 - off * 2, 1, '#c02838' if 1 < y < 10 else GOLD)
    for x in range(8, 40, 8):
        p.p(x, 6, GOLD_L)
    return p


def awning():
    p = Pic(60, 10)
    for k in range(60):
        c = GOLD if (k // 6) % 2 == 0 else '#fffaf0'
        p.r(k, 0, 1, 8, c)
        p.p(k, 8 + (1 if k % 6 < 3 else 0), c)
    p.r(0, 0, 60, 1, GOLD_D)
    return p


def emblem():
    p = Pic(20, 20)
    for y in range(20):
        for x in range(20):
            d = ((x - 9.5) ** 2 + (y - 9.5) ** 2) ** 0.5
            if 7.5 <= d <= 9.6:
                p.p(x, y, GOLD_L if x + y < 16 else GOLD if x + y < 24 else GOLD_D)
    return p


def mansion():
    """작은 저택: 2층 본채, 양 날개, 기둥 현관, 붉은 지붕, 가운데 깃발."""
    p = Pic(84, 64)
    wall, wall_d, roof, roof_d = '#f4e4c4', '#d8c4a0', '#c8483c', '#8a2e2a'
    p.r(4, 30, 22, 26, wall); p.r(58, 30, 22, 26, wall)  # 날개
    p.r(22, 18, 40, 38, wall)  # 본채
    p.r(60, 18, 2, 38, wall_d); p.r(78, 30, 2, 26, wall_d)
    for y in range(12):
        p.r(2 + y // 2, 30 - y, 26 - y, 1, roof if y < 10 else roof_d)
        p.r(56 + y // 2, 30 - y, 26 - y, 1, roof if y < 10 else roof_d)
    for y in range(16):
        p.r(20 + y, 18 - y, 44 - 2 * y, 1, roof if y < 13 else roof_d)
    p.r(2, 30, 26, 1, roof_d); p.r(56, 30, 26, 1, roof_d); p.r(20, 18, 44, 1, roof_d)
    for wx in (8, 16, 62, 70):
        for wy in (36, 46):
            p.r(wx, wy, 4, 5, '#5a86c8'); p.r(wx, wy, 4, 1, '#a8d0f0')
    for wx in (26, 34, 46, 54):
        p.r(wx, 24, 4, 6, '#5a86c8'); p.r(wx, 24, 4, 1, '#a8d0f0')
    # 현관 기둥과 문
    p.r(32, 38, 20, 2, wall_d)
    for cx in (33, 38, 45, 50):
        p.r(cx, 40, 2, 16, '#ffffff')
    p.r(39, 44, 6, 12, '#8a5a3a'); p.r(41, 44, 1, 12, '#6a3a2a'); p.p(43, 50, GOLD)
    p.r(30, 56, 24, 2, '#c8b494')
    # 깃발
    p.r(42, 0, 1, 4, '#7a4a2a')
    p.r(43, 0, 5, 3, '#6a3a9a'); p.p(44, 1, GOLD)
    return p.outline()


def sword():
    p = Pic(24, 24)
    for k in range(14):
        p.p(4 + k, 19 - k, '#e8eef4'); p.p(5 + k, 19 - k, '#b8c4d0')
    p.p(18, 4, '#ffffff')
    p.r(3, 16, 6, 2, GOLD); p.r(5, 14, 2, 6, GOLD)
    p.r(2, 20, 3, 3, '#8a5a3a'); p.p(2, 22, GOLD)
    return p.outline()


if __name__ == '__main__':
    out.mkdir(parents=True, exist_ok=True)
    for i, (c, n) in enumerate(RANK, start=1):
        badge(c, n).save(f'rank_{i}')
    flag().save('rank_flag')
    letter().save('royal_letter')
    carpet().outline().save('red_carpet')
    awning().outline().save('awning_gold')
    emblem().save('emblem_ring')
    mansion().save('mansion')
    sword().save('sword')
