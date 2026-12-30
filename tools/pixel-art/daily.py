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

    def outline(self, n=1, color=INK):
        for _ in range(n - 1):
            self.outline(1, color)
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for x, y in edge:
            self.p(x, y, color)
        return self

    def save(self, name, k=8):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        im.resize((self.w * k, self.h * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def calendar(n=2, color=INK):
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
    return p.outline(n, color)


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


def clapper():
    """광고 보기: 크림색 슬레이트 + 빨간 빗금 막대 (달력 머리와 같은 빨강) (위 막대가 열려 있음) + 가운데 빨간 재생 삼각형. 18×18.
    색은 게임 창 (크림 · 진갈색 테두리 · 빨강) 에 맞추고, 막대 · 몸통 사이는 테두리 한 줄로 또렷이 나눈다."""
    P = Pic(18, 18)
    CR, CL, CS, BR, RE, RD = '#fff0c8', '#fffaf0', '#e8c48a', '#d8503c', '#e8483a', '#a82a22'
    # 몸통 (y 10~16)
    P.r(1, 10, 16, 7, CR)
    P.r(1, 10, 16, 1, CL)
    P.r(1, 16, 16, 1, CS)
    # 재생 삼각형 (가운데, 오른쪽을 가리킴)
    for j, w in enumerate((2, 3, 4, 3, 2)):
        P.r(7, 11 + j, w, 1, RE if j < 3 else RD)
    # 아래 막대 (y 7~8): 굵은 빗금 (갈색 3칸 · 크림 3칸)
    for x in range(1, 17):
        for y in (7, 8):
            P.p(x, y, BR if ((x + (8 - y)) // 3) % 2 else CR)
    # 위 막대: 왼쪽 경첩에서 오른쪽 위로 열림 (두께 2), 같은 빗금
    for x in range(1, 17):
        y = 5 - (x - 1) * 4 // 15
        for k in (0, 1):
            P.p(x, y - k, BR if ((x + k) // 3) % 2 else CR)
    return P.outline()


def gift():
    """광고 선물: 출석 달력과 같은 18px · 아웃라인 2px. 노란 상자 + 빨간 리본 + 위에 나비 매듭."""
    p = Pic(18, 18)
    draw = p.p
    p.p = lambda x, y, c: draw(x + 1, y + 1, c)
    # 나비 매듭 (두 고리 + 가운데 매듭)
    for y, xs in ((0, (3, 4, 11, 12)), (1, (2, 3, 4, 5, 10, 11, 12, 13)), (2, (2, 5, 6, 9, 10, 13)), (3, (3, 4, 5, 6, 9, 10, 11, 12))):
        for x in xs:
            p.p(x, y, '#d8503c')
    p.r(3, 2, 2, 1, '#8a2a24'); p.r(11, 2, 2, 1, '#8a2a24')   # 고리 안쪽
    p.r(7, 2, 2, 3, '#f07a5a')                               # 매듭
    # 뚜껑
    p.r(1, 5, 14, 3, '#ffd24a')
    p.r(1, 5, 14, 1, '#fff0a0')
    # 상자
    p.r(2, 8, 12, 7, '#f0b030')
    p.r(2, 8, 12, 1, '#c88a1e')            # 뚜껑 그림자
    p.r(12, 9, 2, 6, '#d8962a')            # 오른쪽 그늘
    # 세로 리본
    p.r(7, 5, 2, 10, '#d8503c')
    p.r(7, 5, 1, 10, '#f07a5a')
    p.p = draw
    return p.outline(2)


envelope().save('mail_letter')
gift().save('icon_adgift')
calendar().save('icon_attend')
calendar(1).save('icon_attend_soft')  # 출석 창 안: 광고 아이콘과 같은 한 줄 테두리
clapper().save('icon_ad')


# 기력 충전 미리 보기용 달: 게임 달 아이콘에서 진한 테두리만 걷어 낸 것 (out 에 icon_moon.png 가 있어야 한다).
moon = out / 'icon_moon.png'
if moon.exists():
    m = Image.open(moon).convert('RGBA')
    px = m.load()
    for y in range(m.height):
        for x in range(m.width):
            r, g, b, a = px[x, y]
            if a and r * 0.3 + g * 0.59 + b * 0.11 < 90:
                px[x, y] = (0, 0, 0, 0)
    m.save(out / 'icon_moon_soft.png', optimize=True)
