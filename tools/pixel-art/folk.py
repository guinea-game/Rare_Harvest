"""광장 사람들.  python folk.py <out dir> <work dir>

16x24px, 6프레임 가로띠: 0~3 걷기(오른쪽을 본다), 4~5 제자리 (손짓 · 연주 · 망치질).
겉모양은 농부(outfits.py)처럼 짙은 테두리를 두른 작은 인형이다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out, work = Path(sys.argv[1]), Path(sys.argv[2])
INK = (74, 42, 44, 255)
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)
SKIN, SKIN2 = '#ffd2a6', '#eaa87e'


class Doll:
    def __init__(self):
        self.g = np.zeros((24, 16, 4), np.uint8)

    def r(self, x, y, w, h, c):
        x0, y0 = max(0, x), max(0, y)
        self.g[y0:max(y0, y + h), x0:max(x0, x + w)] = hexc(c)

    def px(self, pts, c):
        for x, y in pts:
            if 0 <= x < 16 and 0 <= y < 24:
                self.g[y, x] = hexc(c)

    def done(self):
        a = self.g[..., 3] > 0
        p = np.pad(a, 1)
        edge = ~a & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])
        self.g[edge] = INK
        return self.g


def head(d, hair, y=7, beard=None):
    d.r(5, y, 6, 6, SKIN)
    d.r(5, y + 5, 6, 1, SKIN2)
    d.px([(9, y + 2), (9, y + 3)], '#3a1e26')
    d.px([(10, y + 4)], '#f78fa4')
    if hair:
        d.r(5, y, 6, 2, hair)
        d.r(5, y, 2, 5, hair)
    if beard:
        d.r(6, y + 4, 5, 3, beard)
        d.px([(9, y + 4)], SKIN)


def legs(d, f, c, boot, y=19):
    """f: 0 섬, 1 왼발 앞, 2 섬, 3 오른발 앞."""
    a, b = {0: (6, 9), 1: (5, 10), 2: (6, 9), 3: (7, 8)}[f]
    for lx in (a, b):
        d.r(lx, y, 2, 3, c)
        d.r(lx, y + 3, 2 if lx != max(a, b) else 3, 1, boot)


def arm(d, x, y, c, swing):
    d.r(x, y + swing, 2, 4, c)
    d.r(x, y + 4 + swing, 2, 1, SKIN)


def bob(f):
    return 1 if f in (1, 3) else 0


def knight(f):
    d = Doll()
    u = -bob(f) if f < 4 else 0
    legs(d, f % 4 if f < 4 else 0, '#8c90a0', '#5c6078')
    d.r(4, 12 + u, 8, 7, '#bcbcc0')
    d.r(6, 12 + u, 4, 7, '#c0303c')
    d.px([(7, 14 + u), (8, 14 + u), (7, 15 + u), (8, 15 + u)], '#ffd860')
    d.r(4, 7 + u, 7, 6, '#bcbcc0')  # 투구
    d.r(7, 9 + u, 4, 1, '#34344c')
    d.r(5, 7 + u, 6, 1, '#d8d4cc')
    d.r(6, 4 + u, 2, 3, '#e03c3c')
    d.r(4, 3 + u, 2, 2, '#e03c3c')
    sw = [0, 1, 0, -1, 0, 0][f]
    d.r(12, 1 + u + sw, 1, 20, '#7c4a34')  # 창
    d.px([(12, 0 + u + sw), (11, 1 + u + sw), (13, 1 + u + sw)], '#d8d4cc')
    d.r(11, 12 + u + sw, 2, 2, '#bcbcc0')
    return d.done()


def mage(f):
    d = Doll()
    u = -bob(f) if f < 4 else 0
    s = f % 4 if f < 4 else 0
    d.r(4, 12 + u, 8, 10 - u, '#3a54a0')
    d.r(5, 12 + u, 2, 10 - u, '#5074bc')
    d.r(4, 21, 8, 1, '#2c4080')
    d.px([(5 + (s == 1), 22), (6 + (s == 1), 22), (9 - (s == 3), 22), (10 - (s == 3), 22)], '#3c2224')
    head(d, None, 7 + u, beard='#f4f0e8')
    d.r(3, 6 + u, 10, 2, '#2c4080')  # 뾰족 모자
    d.r(5, 3 + u, 6, 3, '#3a54a0')
    d.r(6, 1 + u, 4, 2, '#3a54a0')
    d.r(7, -1 + u, 2, 2, '#3a54a0')
    d.px([(8, 4 + u)], '#ffd860')
    glow = '#fff4b8' if f == 5 else '#9ce0ff'
    d.r(13, 4 + u, 1, 18 - u, '#7c4a34')  # 지팡이
    d.r(12, 2 + u, 3, 3, glow)
    d.r(11, 13 + u, 2, 2, SKIN)
    return d.done()


def merchant(f):
    d = Doll()
    u = -bob(f) if f < 4 else 0
    legs(d, f % 4 if f < 4 else 0, '#744430', '#3c2224')
    d.r(3, 12 + u, 10, 7, '#5c8a3c')
    d.r(5, 13 + u, 6, 6, '#f0dcb4')  # 앞치마
    d.r(3, 17 + u, 10, 1, '#744430')
    head(d, '#a0623a', 7 + u, beard='#a0623a')
    d.r(4, 5 + u, 8, 3, '#2c6a38')
    d.r(3, 7 + u, 10, 1, '#2c6a38')
    d.px([(11, 4 + u), (12, 3 + u)], '#e03c3c')
    sw = [0, 1, 0, -1, 0, 0][f]
    d.r(11, 9 + u + sw, 4, 5, '#c8aa84')  # 자루
    d.r(11, 9 + u + sw, 4, 1, '#8a6a58')
    if f == 5:
        d.r(1, 10, 2, 4, '#5c8a3c')
        d.r(1, 9, 2, 1, SKIN)
    return d.done()


def lady(f):
    d = Doll()
    u = -bob(f) if f < 4 else 0
    s = f % 4 if f < 4 else 0
    d.r(4, 12 + u, 8, 4, '#a83f6a')
    d.r(3, 16 + u, 10, 6 - u, '#d0507c')
    d.r(3, 21, 10, 1, '#8a2c50')
    d.r(6, 13 + u, 4, 2, '#ffd860')
    d.px([(5 + (s == 1), 22), (9 - (s == 3), 22)], '#3c2224')
    head(d, '#e8a848', 7 + u)
    d.r(4, 7 + u, 2, 8, '#e8a848')  # 땋은 머리
    d.r(5, 5 + u, 6, 2, '#ffd860')  # 화관
    d.px([(6, 4 + u), (8, 4 + u), (10, 4 + u)], '#ff8a70')
    d.r(11, 13 + u + (f == 5), 2, 5, '#a83f6a')
    if f >= 4:  # 바구니
        d.r(11, 16, 4, 3, '#ae7444')
        d.px([(12, 15), (13, 15)], '#e03c3c')
    return d.done()


def child(f):
    d = Doll()
    u = -bob(f) * 2 if f < 4 else (-1 if f == 5 else 0)
    legs(d, f % 4 if f < 4 else 0, '#5074bc', '#3c2224', 20)
    d.r(5, 14 + u, 6, 6, '#f8a060')
    d.r(5, 16 + u, 6, 1, '#e0603c')
    head(d, '#5a3a24', 9 + u)
    d.r(5, 8 + u, 6, 2, '#5a3a24')
    if f == 5:
        d.r(11, 9, 2, 4, SKIN)
    d.r(12, 3 + u, 1, 10, '#ae7444')  # 바람개비
    d.px([(11, 2 + u), (13, 2 + u), (12, 1 + u), (12, 3 + u)], '#ffd860' if f % 2 else '#e03c3c')
    return d.done()


def bard(f):
    d = Doll()
    legs(d, f % 4 if f < 4 else 0, '#3c5894', '#744430')
    u = -bob(f) if f < 4 else 0
    d.r(4, 12 + u, 8, 7, '#e0a030')
    d.r(4, 12 + u, 4, 7, '#7848a0')
    head(d, '#a0623a', 7 + u)
    d.r(4, 5 + u, 7, 3, '#7848a0')
    d.r(2, 4 + u, 4, 1, '#ffffff')
    d.px([(1, 3 + u), (2, 3 + u)], '#ffffff')
    d.r(8, 14 + u, 6, 4, '#ae7444')  # 류트
    d.r(9, 15 + u, 2, 2, '#3c2224')
    d.r(13, 11 + u, 1, 4, '#744430')
    d.r(10, 13 + u + (1 if f == 5 else 0), 2, 2, SKIN)
    if f >= 4:  # 음표
        d.px([(14 - (f - 4) * 2, 4), (14 - (f - 4) * 2, 5), (14 - (f - 4) * 2, 6), (13 - (f - 4) * 2, 6), (15 - (f - 4) * 2, 4)], '#ffffff')
    return d.done()


def smith(f):
    d = Doll()
    legs(d, f % 4 if f < 4 else 0, '#5c4038', '#2c1c1c')
    u = -bob(f) if f < 4 else 0
    d.r(3, 12 + u, 10, 7, '#e0a878')
    d.r(4, 12 + u, 8, 7, '#6e4a3a')  # 가죽 앞치마
    head(d, '#3c2224', 7 + u, beard='#3c2224')
    up = f == 4
    d.r(11, (8 if up else 13) + u, 2, 4, SKIN)
    d.r(12, (5 if up else 11) + u, 1, 5, '#7c4a34')
    d.r(11, (4 if up else 15) + u, 4, 2, '#5c6078')
    return d.done()


def guard(f):
    d = Doll()
    legs(d, f % 4 if f < 4 else 0, '#5c6078', '#34344c')
    u = -bob(f) if f < 4 else 0
    d.r(4, 12 + u, 8, 7, '#3a54a0')
    d.r(4, 12 + u, 8, 1, '#ffd860')
    d.px([(7, 15 + u), (8, 15 + u)], '#ffd860')
    head(d, None, 7 + u)
    d.r(4, 6 + u, 8, 3, '#8c90a0')  # 철모
    d.r(3, 8 + u, 10, 1, '#8c90a0')
    d.r(5, 6 + u, 4, 1, '#d8d4cc')
    d.r(12, 2 + u, 1, 20, '#7c4a34')  # 미늘창
    d.r(12, 1 + u, 3, 4, '#bcbcc0')
    d.px([(11, 2 + u), (12, 0 + u)], '#d8d4cc')
    d.r(11, 13 + u + (f == 5), 2, 2, SKIN)
    return d.done()


def cook(f):
    """요리사: 높은 흰 모자, 흰 조리복에 빨간 목수건, 국자."""
    d = Doll()
    u = -bob(f) if f < 4 else 0
    legs(d, f % 4 if f < 4 else 0, '#5c5c6c', '#3c2224')
    d.r(4, 12 + u, 8, 7, '#fff8ee')
    d.r(4, 12 + u, 2, 7, '#ffffff')
    d.r(10, 12 + u, 2, 7, '#e0d8cc')
    d.r(5, 15 + u, 6, 4, '#f0dcb4')  # 앞치마
    d.r(6, 12 + u, 4, 1, '#e03c3c')  # 목수건
    d.px([(7, 13 + u), (8, 13 + u)], '#e03c3c')
    head(d, '#7a4a2a', 7 + u)
    d.r(5, 3 + u, 6, 4, '#ffffff')  # 요리사 모자
    d.r(4, 2 + u, 8, 2, '#ffffff')
    d.r(4, 6 + u, 8, 1, '#e0d8cc')
    sw = [0, 1, 0, -1, 0, 0][f]
    st = [0, 0, 0, 0, 0, 1][f]
    d.r(12, 8 + u + sw - st, 1, 8, '#a8b0b8')  # 국자
    d.r(11, 15 + u + sw - st, 3, 2, '#a8b0b8')
    d.r(11, 13 + u + sw, 2, 2, SKIN)
    return d.done()


def alchemist(f):
    """포션 연구가: 보라 두건 망토, 동그란 안경, 초록 물약 병."""
    d = Doll()
    u = -bob(f) if f < 4 else 0
    s = f % 4 if f < 4 else 0
    d.r(4, 12 + u, 8, 10 - u, '#6a3a9a')
    d.r(5, 12 + u, 2, 10 - u, '#8a5ac0')
    d.r(4, 21, 8, 1, '#4e2a78')
    d.r(7, 13 + u, 2, 8 - u, '#ffd860')
    d.px([(5 + (s == 1), 22), (6 + (s == 1), 22), (9 - (s == 3), 22), (10 - (s == 3), 22)], '#3c2224')
    head(d, '#c8a0f0', 7 + u)
    d.px([(8, 9 + u), (10, 9 + u), (9, 9 + u)], '#3a1e26')  # 안경
    d.px([(8, 10 + u), (10, 10 + u)], '#d4f2fc')
    d.r(4, 5 + u, 8, 3, '#6a3a9a')  # 두건
    d.r(3, 7 + u, 2, 5, '#6a3a9a')
    d.r(5, 4 + u, 6, 1, '#8a5ac0')
    glow = '#c8ffb0' if f == 5 else '#7ad87a'
    d.r(12, 12 + u, 3, 4, glow)  # 물약 병
    d.r(13, 10 + u, 1, 2, '#d4f2fc')
    d.r(11, 13 + u, 2, 2, SKIN)
    if f == 5:
        d.px([(13, 8), (14, 6)], '#c8ffb0')
    return d.done()


def royal_king(f):
    """왕: 금관, 흰 수염, 붉은 망토."""
    d = Doll()
    u = -bob(f) if f < 4 else 0
    s2 = f % 4 if f < 4 else 0
    d.r(3, 12 + u, 10, 10 - u, '#c02838')
    d.r(3, 12 + u, 10, 2, '#fffaf0')
    d.px([(5, 12 + u), (9, 12 + u), (12, 12 + u)], '#2e1a22')
    d.r(6, 14 + u, 4, 8 - u, '#ffd860')
    d.px([(5 + (s2 == 1), 22), (6 + (s2 == 1), 22), (9 - (s2 == 3), 22), (10 - (s2 == 3), 22)], '#3c2224')
    head(d, '#f4f0ea', 7 + u, beard='#f4f0ea')
    d.r(5, 4 + u, 6, 3, '#ffd860')
    d.px([(5, 3 + u), (8, 3 + u), (10, 3 + u)], '#ffd860')
    d.px([(7, 5 + u)], '#e03c3c')
    d.r(12, 11 + u, 2, 2, SKIN)
    if f == 5:
        d.r(13, 4, 1, 8, '#a8b0b8')
    return d.done()


def royal_queen(f):
    """여왕: 티아라, 긴 금발, 보라 드레스."""
    d = Doll()
    u = -bob(f) if f < 4 else 0
    d.r(3, 12 + u, 10, 10 - u, '#8a4ac8')
    d.r(4, 12 + u, 2, 10 - u, '#a870e0')
    d.r(2, 20, 12, 2, '#6a30a0')
    head(d, '#ffd47a', 7 + u)
    d.r(4, 8 + u, 2, 7, '#ffd47a'); d.r(10, 8 + u, 2, 7, '#e0a848')
    d.r(6, 6 + u, 4, 1, '#ffd860'); d.px([(7, 5 + u), (8, 5 + u)], '#ffd860'); d.px([(7, 6 + u)], '#c070f0')
    d.px([(6, 13 + u), (7, 14 + u), (8, 14 + u), (9, 13 + u)], '#ffffff')
    d.r(12, 13 + u + (f == 5), 2, 2, SKIN)
    return d.done()


def royal_prince(f):
    """왕자: 금발, 작은 금 머리띠, 파란 옷에 붉은 망토."""
    d = Doll()
    u = -bob(f) if f < 4 else 0
    legs(d, f % 4 if f < 4 else 0, '#f4ecdc', '#3c2224')
    d.r(2, 12 + u, 3, 8, '#e0443c')
    d.r(4, 12 + u, 8, 7, '#3f7ad0')
    d.r(4, 12 + u, 8, 1, '#ffd860')
    d.px([(7, 14 + u), (7, 16 + u)], '#ffd860')
    head(d, '#ffd056', 7 + u)
    d.px([(6, 6 + u), (9, 5 + u), (11, 6 + u)], '#ffd056')
    d.r(5, 7 + u, 6, 1, '#ffd860')
    d.r(12, 12 + u - (f == 5) * 3, 2, 2, SKIN)
    return d.done()


PALS = {'cook': cook, 'alchemist': alchemist, 'king': royal_king, 'queen': royal_queen, 'prince': royal_prince}


FOLK = {'knight': knight, 'mage': mage, 'merchant': merchant, 'lady': lady, 'child': child, 'bard': bard, 'smith': smith, 'guard': guard}
sheet = Image.new('RGBA', (16 * 6 * 4, 24 * 4 * len(FOLK)), (112, 188, 243, 255))
for i, (name, draw) in enumerate(FOLK.items()):
    strip = np.hstack([draw(f) for f in range(6)])
    im = Image.fromarray(strip, 'RGBA')
    im.resize((im.width * 8, im.height * 8), Image.NEAREST).save(out / f'folk_{name}.png', optimize=True)
    sheet.alpha_composite(im.resize((im.width * 4, im.height * 4), Image.NEAREST), (0, i * 96))
for name, draw in PALS.items():
    im = Image.fromarray(np.hstack([draw(f) for f in range(6)]), 'RGBA')
    im.resize((im.width * 8, im.height * 8), Image.NEAREST).save(out / f'pal_{name}.png', optimize=True)
sheet.save(work / 'folk.png')
print('folk →', out)
