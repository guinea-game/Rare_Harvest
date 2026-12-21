"""소문 게시판 손님 얼굴 (24px, 한 px 씩 찍은 흉상).  python portraits.py <out dir>

벡터를 줄이면 눈 · 눈썹이 뭉개져서 얼굴만은 손으로 찍는다. 익명 손님(npc_anon)은 vectors.ts 그대로.
머리는 x 5~18, 눈은 x 8~9 · 14~15, y 11~13. 바깥 테두리는 마지막에 한 px 잉크로 두른다.
"""
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
N = 24
INK = '#4a2a2c'
EYE = '#2e1a22'
WHITE = '#ffffff'
BLUSH = '#f78fa4'
MOUTH = '#b8505a'

HEAD = {8: (7, 16), 9: (6, 17), 10: (6, 17), 11: (5, 18), 12: (5, 18), 13: (5, 18), 14: (5, 18), 15: (6, 17), 16: (7, 16), 17: (8, 15)}
BODY = {19: (6, 17), 20: (4, 19), 21: (3, 20), 22: (2, 21), 23: (2, 21)}


class Pic:
    def __init__(self):
        self.g = {}

    def p(self, x, y, c):
        if 0 <= x < N and 0 <= y < N:
            self.g[x, y] = c

    def row(self, y, x0, x1, c):
        for x in range(x0, x1 + 1):
            self.p(x, y, c)

    def rows(self, d, c):
        for y, (x0, x1) in d.items():
            self.row(y, x0, x1, c)

    def pts(self, ps, c):
        for x, y in ps:
            self.p(x, y, c)

    def base(self, skin, shade, cloth, cloth_dk, trim):
        """몸 · 목 · 얼굴 살. 오른쪽 아래로 그늘."""
        self.rows(BODY, cloth)
        for y, (x0, x1) in BODY.items():
            self.row(y, x1 - 1, x1, cloth_dk)
        self.row(23, 2, 21, cloth_dk)
        self.row(23, 3, 20, cloth)
        self.rows({18: (10, 13)}, shade)
        self.rows(HEAD, skin)
        for y, (x0, x1) in HEAD.items():
            if y >= 11:
                self.p(x1, y, shade)
        self.row(17, 9, 15, shade)
        self.pts([(10, 19), (11, 19), (12, 19), (13, 19), (11, 20), (12, 20)], trim)

    def eyes(self, iris, lashes=False):
        for x in (8, 14):
            self.p(x, 11, WHITE)
            self.p(x + 1, 11, EYE)
            self.row(12, x, x + 1, EYE)
            self.row(13, x, x + 1, iris)
        if lashes:
            self.pts([(7, 11), (16, 11)], EYE)

    def cheeks(self, y=14):
        self.pts([(6, y), (7, y), (16, y), (17, y)], BLUSH)

    def smile(self, wide=False):
        self.pts([(11, 15), (12, 15)] + ([(10, 14), (13, 14)] if wide else []), MOUTH)

    def outline(self):
        filled = set(self.g)
        for x, y in list(filled):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in filled and 0 <= q[0] < N and 0 <= q[1] < N:
                    self.g[q] = INK
        return self

    def save(self, name, k=8):
        im = Image.new('RGBA', (N, N))
        for (x, y), c in self.g.items():
            im.putpixel((x, y), tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
        im.resize((N * k, N * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def innkeeper():
    """주점 주인 바르톡: 짧은 갈색 머리, 굵은 눈썹, 말린 콧수염, 빨간 조끼에 어깨 행주."""
    a = Pic()
    a.base('#f2b98c', '#d8946a', '#b8503c', '#8a3428', '#fff4e0')
    a.rows({19: (9, 14), 20: (9, 14), 21: (10, 13), 22: (10, 13), 23: (10, 13)}, '#fff4e0')
    a.pts([(11, 21), (11, 22)], '#d8c8a8')
    a.rows({20: (3, 6), 21: (3, 6), 22: (3, 5)}, '#e8f0ff')
    a.pts([(4, 20), (4, 21), (4, 22)], '#7cb4e8')
    hair, dk, lt = '#8a5230', '#6a3a22', '#a8683c'
    a.rows({5: (8, 15), 6: (6, 17), 7: (5, 18)}, hair)
    a.rows({8: (5, 7), 9: (5, 6), 10: (5, 5), 11: (4, 5), 12: (4, 5)}, hair)
    a.rows({8: (16, 18), 9: (17, 18), 10: (18, 18), 11: (18, 19), 12: (18, 19)}, dk)
    a.row(5, 9, 11, lt)
    a.pts([(7, 6), (8, 6)], lt)
    a.pts([(12, 4), (13, 4), (13, 3)], hair)
    a.row(7, 7, 16, hair)
    a.rows({10: (7, 9)}, dk)
    a.rows({10: (14, 16)}, dk)
    a.eyes('#6a3a22')
    a.pts([(6, 13), (7, 13), (16, 13), (17, 13)], BLUSH)
    a.row(14, 10, 13, hair)
    a.row(15, 8, 15, hair)
    a.pts([(7, 14), (16, 14)], hair)
    a.pts([(9, 15), (14, 15)], dk)
    return a


def mage():
    """마법사 셀린: 넓은 챙 보라 모자, 길게 늘어진 라벤더 머리, 보라 눈, 금빛 별 브로치."""
    a = Pic()
    a.base('#ffdcc0', '#f0b898', '#6a4ab8', '#4e3490', '#ffd84a')
    hair, dk, lt = '#b89cf0', '#8a6ad0', '#d8c8ff'
    a.rows({9: (4, 6), 10: (4, 6), 11: (3, 5), 12: (3, 5), 13: (3, 5), 14: (3, 5), 15: (3, 6), 16: (3, 6), 17: (3, 7), 18: (3, 7), 19: (3, 5), 20: (3, 4)}, hair)
    a.rows({9: (17, 19), 10: (17, 19), 11: (18, 20), 12: (18, 20), 13: (18, 20), 14: (18, 20), 15: (17, 20), 16: (17, 20), 17: (16, 20), 18: (16, 20), 19: (18, 20), 20: (19, 20)}, hair)
    a.pts([(19, 10), (20, 12), (20, 13), (20, 14), (20, 15), (20, 16), (20, 17), (20, 18), (19, 19), (20, 19), (20, 20)], dk)
    a.pts([(4, 11), (4, 13), (4, 15), (5, 17)], lt)
    a.rows({8: (6, 17)}, hair)
    a.pts([(8, 9), (9, 9), (12, 9), (13, 9), (14, 9), (17, 9)], hair)
    a.pts([(7, 8), (10, 8)], lt)
    hat, hat_dk = '#7a5ad0', '#5a3ca8'
    a.rows({6: (2, 21), 7: (1, 22)}, hat)
    a.row(7, 15, 22, hat_dk)
    a.row(6, 3, 8, '#9a7ae8')
    a.rows({0: (15, 17), 1: (13, 16), 2: (11, 15), 3: (9, 15), 4: (8, 16)}, hat_dk)
    a.pts([(11, 2), (10, 3), (9, 4), (10, 4)], hat)
    a.row(5, 7, 16, '#ffd84a')
    a.pts([(12, 5), (13, 5)], '#fff2a8')
    a.eyes('#9a5ae0', lashes=True)
    a.cheeks()
    a.smile()
    a.pts([(11, 21), (12, 21), (11, 22), (12, 22), (10, 21), (13, 22)], '#ffd84a')
    return a


def knight():
    """기사 로웰: 붉은 깃털 투구, 이마를 덮는 갈색 앞머리, 곧은 눈썹, 파란 겉옷과 강철 어깨."""
    a = Pic()
    a.base('#f6c8a0', '#dca07a', '#93a4b8', '#6e7e94', '#3f6ab8')
    a.rows({19: (9, 14), 20: (9, 14), 21: (9, 14), 22: (9, 14), 23: (9, 14)}, '#3f6ab8')
    a.pts([(11, 21), (12, 21), (11, 22), (12, 22), (10, 22), (13, 22), (11, 23), (12, 23)], '#ffd84a')
    a.rows({20: (4, 7), 21: (3, 7)}, '#c4d0dc')
    a.rows({20: (16, 19), 21: (16, 20)}, '#a8b6c6')
    steel, sdk, slt = '#c4d0dc', '#93a4b8', '#eef4fa'
    a.rows({3: (8, 15), 4: (6, 17), 5: (5, 18), 6: (5, 18), 7: (4, 19), 8: (4, 19)}, steel)
    a.rows({9: (4, 5), 10: (4, 5), 11: (4, 4), 12: (4, 4), 13: (4, 5), 14: (4, 5), 15: (5, 6)}, steel)
    a.rows({9: (18, 19), 10: (18, 19), 11: (19, 19), 12: (19, 19), 13: (18, 19), 14: (18, 19), 15: (17, 18)}, sdk)
    a.row(8, 4, 19, sdk)
    a.pts([(6, 8), (11, 8), (12, 8), (17, 8)], slt)
    a.pts([(7, 4), (8, 4), (6, 5), (7, 5), (6, 6)], slt)
    a.row(7, 14, 19, sdk)
    plume = '#e0443c'
    a.pts([(11, 2), (12, 2), (12, 1), (13, 1), (14, 1), (14, 0), (15, 0), (16, 0), (16, 1), (17, 1), (17, 2), (18, 2), (18, 3), (19, 3), (19, 4)], plume)
    a.pts([(13, 0), (15, 1), (16, 2)], '#ff8a70')
    a.row(9, 6, 17, '#5a3a2a')
    a.pts([(7, 10), (10, 10), (13, 10), (16, 10)], '#5a3a2a')
    a.pts([(8, 10), (9, 10), (14, 10), (15, 10)], '#3a241c')
    a.eyes('#3f6ab8')
    a.cheeks()
    a.pts([(11, 15), (12, 15)], MOUTH)
    return a


def healer():
    """힐러 미라: 흰 베일에 분홍 꽃, 금빛 머리, 초록 눈, 민트 깃의 하얀 옷과 작은 금 십자."""
    a = Pic()
    a.base('#ffe0c8', '#f4c0a0', '#f6f2ff', '#d4cce8', '#62cfa4')
    veil, vdk = '#ffffff', '#dcd8f0'
    a.rows({4: (8, 15), 5: (6, 17), 6: (5, 18), 7: (4, 19)}, veil)
    a.rows({8: (3, 6), 9: (3, 5), 10: (3, 4), 11: (2, 4), 12: (2, 4), 13: (2, 4), 14: (2, 4), 15: (2, 5), 16: (2, 6), 17: (2, 7), 18: (2, 8), 19: (2, 5), 20: (2, 3)}, veil)
    a.rows({8: (17, 20), 9: (18, 20), 10: (19, 20), 11: (19, 21), 12: (19, 21), 13: (19, 21), 14: (19, 21), 15: (18, 21), 16: (17, 21), 17: (16, 21), 18: (15, 21), 19: (18, 21), 20: (20, 21)}, vdk)
    a.row(7, 14, 19, vdk)
    hair, hdk, hlt = '#ffd47a', '#e0a848', '#fff0b0'
    a.rows({8: (7, 16), 9: (6, 17)}, hair)
    a.pts([(6, 10), (5, 11), (5, 12), (5, 13), (6, 14)], hair)
    a.pts([(17, 10), (18, 11), (18, 12), (18, 13), (17, 14)], hdk)
    a.pts([(8, 8), (9, 8), (8, 9)], hlt)
    a.pts([(11, 9), (16, 9), (17, 9)], hdk)
    a.pts([(11, 3), (12, 3), (10, 4), (13, 4), (11, 5), (12, 5)], '#ff7a96')
    a.pts([(11, 4), (12, 4)], '#ffd84a')
    a.eyes('#3aa878', lashes=True)
    a.cheeks()
    a.smile()
    a.pts([(11, 21), (12, 21), (11, 22), (12, 22), (10, 21), (13, 21), (11, 23), (12, 23)], '#e8b43a')
    return a


def hero():
    """용사 아렌: 삐죽삐죽한 갈색 머리, 붉은 보석 금 머리띠, 자신만만한 웃음, 파란 옷에 붉은 망토."""
    a = Pic()
    a.base('#f8cca4', '#dea47c', '#3f7ad0', '#2c5aa0', '#ffd84a')
    a.rows({20: (2, 5), 21: (1, 4), 22: (1, 4), 23: (1, 3)}, '#d8403c')
    a.rows({20: (18, 21), 21: (19, 22), 22: (19, 22), 23: (20, 22)}, '#a82c2c')
    a.pts([(11, 21), (12, 21), (10, 22), (13, 22)], '#ffd84a')
    hair, dk, lt = '#a8602e', '#7a4220', '#c8843c'
    a.pts([(9, 1), (15, 1), (8, 2), (9, 2), (14, 2), (15, 2), (19, 3), (4, 3)], hair)
    a.rows({3: (7, 16), 4: (4, 19), 5: (4, 19), 6: (3, 20), 7: (4, 19)}, hair)
    a.pts([(5, 3), (18, 3), (18, 4), (2, 6), (21, 5), (20, 5)], hair)
    a.rows({8: (4, 6), 9: (4, 5), 10: (4, 5), 11: (4, 4)}, hair)
    a.rows({8: (17, 19), 9: (18, 19), 10: (18, 19), 11: (19, 19)}, dk)
    a.pts([(9, 3), (10, 3), (8, 4), (6, 5), (7, 5), (5, 6)], lt)
    a.row(7, 15, 19, dk)
    a.row(8, 5, 18, '#ffd84a')
    a.pts([(11, 8), (12, 8)], '#e0443c')
    a.pts([(6, 8), (7, 8)], '#fff2a8')
    a.pts([(7, 9), (8, 9), (10, 9), (13, 9), (15, 9), (16, 9)], hair)
    a.pts([(8, 10), (9, 10), (14, 10), (15, 10)], dk)
    a.eyes('#3a7ad8')
    a.cheeks()
    a.smile(wide=True)
    return a


for name, draw in (('innkeeper', innkeeper), ('mage', mage), ('knight', knight), ('healer', healer), ('hero', hero)):
    draw().outline().save(f'npc_{name}')
print('portraits →', out)
