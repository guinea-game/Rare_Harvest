"""어장 · 광산 사람들과 고기 아이콘.  python islefolk.py <out dir>

사람: 16x24px, 6프레임 가로띠 (folk.py 와 같은 틀): 0~3 걷기, 4~5 제자리 일 (낚싯대 끝 흔들기 · 곡괭이질).
고기: 24px 아이콘 (소고기 · 양고기 · 염소고기). 모두 8배.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
INK = (74, 42, 44, 255)
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)
SKIN, SKIN2 = '#ffd2a6', '#eaa87e'


class Doll:
    def __init__(self, w=16, h=24):
        self.w, self.h = w, h
        self.g = np.zeros((h, w, 4), np.uint8)

    def r(self, x, y, w, h, c):
        x0, y0 = max(0, x), max(0, y)
        self.g[y0:max(y0, min(self.h, y + h)), x0:max(x0, min(self.w, x + w))] = hexc(c)

    def px(self, pts, c):
        for x, y in pts:
            if 0 <= x < self.w and 0 <= y < self.h:
                self.g[y, x] = hexc(c)

    def done(self, skip=()):
        a = self.g[..., 3] > 0
        p = np.pad(a, 1)
        edge = ~a & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])
        for x, y in skip:
            if 0 <= x < self.w and 0 <= y < self.h: edge[y, x] = False
        self.g[edge] = INK
        return self.g


def head(d, hair, y=7, beard=None):
    d.r(5, y, 6, 6, SKIN); d.r(5, y + 5, 6, 1, SKIN2)
    d.px([(9, y + 2), (9, y + 3)], '#3a1e26'); d.px([(10, y + 4)], '#f78fa4')
    if hair: d.r(5, y, 6, 2, hair); d.r(5, y, 2, 5, hair)
    if beard: d.r(6, y + 4, 5, 3, beard); d.px([(9, y + 4)], SKIN)


def legs(d, f, c, boot, y=19):
    a, b = {0: (6, 9), 1: (5, 10), 2: (6, 9), 3: (7, 8)}[f]
    for lx in (a, b):
        d.r(lx, y, 2, 3, c); d.r(lx, y + 3, 2 if lx != max(a, b) else 3, 1, boot)


bob = lambda f: 1 if f in (1, 3) else 0


def fisher(f):
    """낚시꾼: 넓은 밀짚모자, 초록 조끼, 장화. 4~5: 낚싯대를 앞으로 드리우고 끝이 까딱인다."""
    d = Doll()
    u = -bob(f) if f < 4 else 0
    legs(d, f % 4 if f < 4 else 0, '#4a6a9a', '#2c3a5a')
    d.r(4, 12 + u, 8, 7, '#e8dcc0'); d.r(4, 12 + u, 3, 7, '#4f8a4a'); d.r(9, 12 + u, 3, 7, '#4f8a4a')   # 셔츠 · 조끼
    d.r(4, 17 + u, 8, 1, '#6a4a2a')
    head(d, '#8a5a3a', 7 + u)
    d.r(2, 6 + u, 12, 1, '#e8c060'); d.r(4, 4 + u, 8, 2, '#f0cc70'); d.r(4, 5 + u, 8, 1, '#c84a3a')   # 밀짚모자
    skip = []
    if f < 4:
        sw = [0, 1, 0, -1][f]
        d.r(12, 6 + u + sw, 1, 13, '#7c4a34')   # 낚싯대를 세워 든다
        d.r(11, 13 + u + sw, 2, 2, SKIN)
    else:
        tip = 0 if f == 4 else 1        # 대 끝이 까딱인다
        rod = [(11, 13), (12, 12), (12, 11), (13, 10), (13, 9), (14, 8), (14, 7), (15, 6 + tip)]
        d.px(rod, '#7c4a34')
        d.px([(15, y) for y in range(8 + tip, 15)], '#d8d4cc')   # 낚싯줄
        d.r(10, 12, 2, 2, SKIN)
        skip = [(15, y) for y in range(24)] + [(x + dx, y + dy) for x, y in rod for dx, dy in ((1, 0), (0, -1), (1, -1))]
    return d.done(skip)


def miner(f, helmet='#f0c040', beard=None, shirt='#c86a3a'):
    """광부: 등불 단 안전모, 멜빵바지, 곡괭이. 4~5: 곡괭이를 들었다 내리친다."""
    d = Doll()
    u = -bob(f) if f < 4 else 0
    legs(d, f % 4 if f < 4 else 0, '#3a4a7a', '#2c2430')
    d.r(4, 12 + u, 8, 7, shirt); d.r(5, 14 + u, 6, 5, '#4a5a8a'); d.r(5, 12 + u, 1, 3, '#4a5a8a'); d.r(10, 12 + u, 1, 3, '#4a5a8a')   # 멜빵바지
    head(d, None, 7 + u, beard=beard)
    d.r(4, 5 + u, 8, 3, helmet); d.r(3, 7 + u, 10, 1, helmet); d.r(7, 5 + u, 2, 2, '#fff4b8')   # 안전모 · 등불
    if f == 4:      # 곡괭이를 머리 위로
        d.r(11, 2, 1, 11, '#7c4a34'); d.r(8, 2, 7, 1, '#9aa0b4'); d.r(10, 12, 2, 2, SKIN)
    elif f == 5:    # 내리친다
        d.r(12, 12, 1, 9, '#7c4a34'); d.r(13, 19, 3, 1, '#9aa0b4'); d.r(12, 21, 1, 2, '#9aa0b4'); d.r(11, 12, 2, 2, SKIN)
    else:
        sw = [0, 1, 0, -1][f]
        d.r(12, 9 + u + sw, 1, 10, '#7c4a34'); d.r(11, 9 + u + sw, 3, 1, '#9aa0b4'); d.r(11, 14 + u + sw, 2, 2, SKIN)
    return d.done()


def strip(frames, name):
    g = np.hstack(frames)
    Image.fromarray(g, 'RGBA').resize((g.shape[1] * 8, g.shape[0] * 8), Image.NEAREST).save(out / f'{name}.png', optimize=True)


strip([fisher(f) for f in range(6)], 'folk_fisher')
strip([miner(f) for f in range(6)], 'folk_miner')
strip([miner(f, helmet='#d84e52', beard='#6a4a3a', shirt='#5a7a4a') for f in range(6)], 'folk_foreman')



# ---------- 명성이 오르면 섬에 하나둘 오는 사람들 ----------
def body(d, f, shirt, pants, boot, dress=None, hair=None, beard=None, small=False):
    """걷는 몸 (f<4) 또는 제자리 (f>=4). dress: 치마 색 (다리를 덮는다). 돌려주는 값: 위아래 흔들림 u."""
    u = -bob(f) if f < 4 else 0
    s = 2 if small else 0
    if dress:
        legs(d, f % 4 if f < 4 else 0, SKIN2, boot)
        d.r(4, 12 + u + s, 8, 5, shirt); d.r(3, 16 + u + s, 10, 4 - s, dress); d.r(3, 16 + u + s, 10, 1, shirt)
    else:
        legs(d, f % 4 if f < 4 else 0, pants, boot)
        d.r(4, 12 + u + s, 8, 7 - s, shirt)
    head(d, hair, 7 + u + s, beard=beard)
    return u + s


def arm(d, x, y, c=SKIN):
    d.r(x, y, 2, 2, c)


def marta(f):      # 과수원지기: 빨간 두건, 초록 앞치마, 과일 바구니
    d = Doll(); u = body(d, f, '#f0e0c0', None, '#5a3a2a', dress='#5f9a4a', hair='#7a4a2a')
    d.r(6, 13 + u, 4, 6, '#7fbf5a')                       # 앞치마
    d.r(4, 6 + u, 8, 2, '#d8463e'); d.r(3, 8 + u, 2, 2, '#d8463e')   # 두건
    if f == 4: arm(d, 11, 6); d.r(11, 4, 2, 2, '#e8463a')            # 팔을 뻗어 사과를 딴다
    else: arm(d, 11, 15 + u)
    d.r(11, 16 + u if f != 4 else 15, 5, 4, '#b8864a'); d.r(11, 16 + u if f != 4 else 15, 5, 1, '#d8a868')   # 바구니
    if f == 5: d.r(12, 15, 2, 1, '#e8463a')
    return d.done()


def shepherd(f):   # 목동 보리: 파란 셔츠, 갈고리 지팡이
    d = Doll(); u = body(d, f, '#4a7ac8', '#7a5a3a', '#4a3020', hair='#6a4020')
    d.r(4, 12 + u, 8, 1, '#3a5a9a')
    sw = [0, 1, 0, -1][f] if f < 4 else (0 if f == 4 else -2)
    d.r(12, 6 + u + sw, 1, 16 - sw, '#9a6a3a'); d.r(13, 5 + u + sw, 2, 1, '#9a6a3a'); d.r(14, 6 + u + sw, 1, 2, '#9a6a3a')
    arm(d, 11, 13 + u + sw)
    return d.done()


def otto(f):       # 방앗간지기: 흰 모자, 앞치마, 밀가루 포대
    d = Doll(); u = body(d, f, '#c8a878', '#6a5a4a', '#3a2a22', hair='#a08060', beard='#a08060')
    d.r(5, 13 + u, 6, 6, '#f4f0e4')
    d.r(5, 5 + u, 6, 3, '#f4f0e4'); d.r(4, 7 + u, 8, 1, '#e0d8c8')
    if f == 5:   # 포대를 내려놓았다
        d.r(11, 17, 5, 5, '#e8dcb8'); d.r(11, 17, 5, 1, '#c8b890'); arm(d, 10, 16)
    else:        # 어깨에 지고 걷는다
        d.r(9, 7 + u, 6, 6, '#e8dcb8'); d.r(9, 7 + u, 6, 1, '#c8b890'); d.px([(11, 9 + u), (12, 9 + u)], '#b8a070'); arm(d, 9, 12 + u)
    return d.done()


def mira(f):       # 그물장이: 땋은 머리, 줄무늬 셔츠, 무릎에 그물 (앉아 있다)
    d = Doll()
    d.r(4, 19, 9, 3, '#3a5a7a'); d.r(11, 21, 3, 1, '#2a2a3a')        # 앉은 다리
    d.r(4, 13, 8, 6, '#f4f0e8')
    for y in (14, 16, 18): d.r(4, y, 8, 1, '#3a6ab8')
    head(d, '#c8783a', 8)
    d.r(4, 12, 2, 6, '#c8783a'); d.px([(4, 18)], '#e8c060')          # 땋은 머리
    k = 0 if f in (4, 0, 2) else 1
    d.r(9, 16 + k, 7, 5 - k, '#c8b888')
    for x in (10, 12, 14): d.px([(x, 17 + k), (x + 1, 19)], '#8a7a50')   # 그물코
    arm(d, 9, 15 + k); arm(d, 13, 15 + (1 - k))
    return d.done()


def luca(f):       # 떠돌이 화가: 베레모, 보라 셔츠, 팔레트와 붓
    d = Doll(); u = body(d, f, '#8a5ab8', '#3a3a4a', '#2a2228', hair='#3a2a2a')
    d.r(4, 12 + u, 8, 1, '#f4f0e4')                                   # 칼라
    d.r(4, 5 + u, 7, 2, '#c8383a'); d.px([(10, 4 + u)], '#c8383a')     # 베레모
    d.r(2, 14 + u, 4, 3, '#d8b080'); d.px([(3, 15 + u)], '#e84a4a'); d.px([(4, 14 + u)], '#4a8ae8'); d.px([(2, 16 + u)], '#f0d040')   # 팔레트
    by = {4: 8, 5: 11}.get(f, 13 + u)
    d.r(12, by, 1, 5, '#7c4a34'); d.px([(12, by - 1)], '#e84a4a'); arm(d, 11, by + 3)   # 붓
    return d.done()


def lily(f):       # 꽃 파는 소녀: 노란 머리, 분홍 원피스, 꽃바구니
    d = Doll(); u = body(d, f, '#f4a8c0', None, '#c86a8a', dress='#f08ab0', hair='#f0c848', small=True)
    d.r(4, 9 + u, 1, 5, '#f0c848'); d.r(11, 9 + u, 1, 5, '#f0c848')
    lift = -2 if f == 5 else 0
    d.r(10, 15 + u + lift, 5, 3, '#b8864a')
    for x, c in ((10, '#ff6a8a'), (12, '#ffd84a'), (14, '#8ac8ff')): d.r(x, 14 + u + lift, 2, 1, c)
    arm(d, 10, 14 + u + lift)
    return d.done()


def elsa(f):       # 시녀: 검은 원피스, 흰 앞치마, 흰 머리장식
    d = Doll(); u = body(d, f, '#2a2a3a', None, '#1a1a22', dress='#2a2a3a', hair='#5a3a2a')
    d.r(6, 13 + u, 4, 7, '#f8f4ec'); d.r(4, 12 + u, 8, 1, '#f8f4ec')
    d.r(5, 6 + u, 6, 1, '#f8f4ec')
    arm(d, 4 if f != 5 else 6, 16 + u)
    return d.done()


def kong(f):       # 막내 광부: 작은 체구, 큰 안전모, 삽
    d = Doll(); u = body(d, f, '#e8a040', '#4a5a8a', '#2c2430', small=True)
    d.r(4, 7 + u, 8, 3, '#f0c040'); d.r(3, 9 + u, 10, 1, '#f0c040'); d.r(7, 7 + u, 2, 2, '#fff4b8')
    if f == 4: d.r(12, 9, 1, 8, '#7c4a34'); d.r(11, 17, 3, 3, '#9aa0b4'); arm(d, 11, 13)
    elif f == 5: d.r(12, 13, 1, 7, '#7c4a34'); d.r(11, 20, 3, 2, '#9aa0b4'); arm(d, 11, 15)
    else: d.r(12, 11 + u, 1, 8, '#7c4a34'); d.r(11, 19 + u, 3, 2, '#9aa0b4'); arm(d, 11, 15 + u)
    return d.done()


def pipi(f):       # 곡예사: 광대 줄무늬 옷, 뾰족 모자, 공 던지기
    d = Doll(); u = body(d, f, '#e84a4a', '#3a6ab8', '#f0c040', hair='#e86a2a')
    for x in (4, 8): d.r(x, 12 + u, 2, 7, '#f8e050')
    d.r(6, 3 + u, 4, 4, '#4a8ae8'); d.r(7, 1 + u, 2, 2, '#4a8ae8'); d.px([(7, 0 + u)], '#f8e050')
    if f >= 4:
        balls = [((2, 4), (13, 2), (8, 0)), ((3, 1), (12, 5), (7, -1))][f - 4]
        for (x, y), c in zip(balls, ('#ff4a6a', '#4ad86a', '#ffd84a')):
            if y >= 0: d.r(x, y + 2, 2, 2, c)
        arm(d, 2, 12); arm(d, 12, 12)
    else: arm(d, 11, 15 + u)
    return d.done()


def ahmad(f):      # 외국 사절: 흰 터번과 보석, 긴 주황 로브, 수염
    d = Doll(); u = body(d, f, '#e8843a', None, '#6a3a1a', dress='#d8702a', hair=None, beard='#2a1a1a')
    d.r(4, 12 + u, 1, 9, '#f0c040'); d.r(11, 12 + u, 1, 9, '#f0c040')
    d.r(4, 4 + u, 8, 4, '#f8f4ec'); d.r(7, 5 + u, 2, 2, '#3ab8a8')
    arm(d, 7 if f >= 4 else 11, 15 + u)
    return d.done()


def hanna(f):      # 구경꾼: 묶은 머리, 초록 원피스, 작은 가방
    d = Doll(); u = body(d, f, '#6aa86a', None, '#5a3a2a', dress='#4a8a5a', hair='#8a5030')
    d.r(3, 7 + u, 2, 3, '#8a5030')
    d.r(10, 15 + u, 4, 3, '#c8783a'); d.px([(11, 14 + u)], '#8a4a2a')
    return d.done()


def ben(f):        # 구경꾼: 모자, 회색 조끼, 지도
    d = Doll(); u = body(d, f, '#e8e0d0', '#5a4a3a', '#3a2a22', hair='#4a3020')
    d.r(4, 12 + u, 2, 7, '#7a7a8a'); d.r(10, 12 + u, 2, 7, '#7a7a8a')
    d.r(5, 5 + u, 6, 2, '#3a6a9a'); d.r(9, 7 + u, 4, 1, '#3a6a9a')
    if f >= 4: d.r(8, 12, 7, 5, '#f0e0b0'); d.px([(10, 14), (12, 13)], '#c84a3a'); arm(d, 8, 15)   # 지도를 펼친다
    else: arm(d, 11, 15 + u)
    return d.done()


for fn in (marta, shepherd, otto, mira, luca, lily, elsa, kong, pipi, ahmad, hanna, ben):
    strip([fn(f) for f in range(6)], f'folk_{fn.__name__}')

# ---------- 고기 아이콘 24px ----------
def icon(draw, name):
    d = Doll(24, 24); draw(d); g = d.done()
    Image.fromarray(g, 'RGBA').resize((192, 192), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def beef(d):      # 마블링 스테이크
    d.r(4, 7, 16, 11, '#c8383c'); d.r(3, 9, 18, 7, '#c8383c'); d.r(5, 6, 13, 1, '#c8383c')
    d.r(4, 7, 16, 2, '#e05a58'); d.r(18, 9, 3, 7, '#9a2a30')
    for x, y in ((7, 10), (11, 12), (15, 10), (9, 14), (14, 15)): d.r(x, y, 2, 1, '#f4d0c8')
    d.r(3, 15, 18, 2, '#f8e8d8')   # 지방 테


def mutton(d):    # 뼈 달린 양 다리
    d.r(5, 6, 10, 12, '#d86a5a'); d.r(4, 8, 12, 8, '#d86a5a'); d.r(5, 6, 9, 2, '#f08a78'); d.r(13, 9, 3, 7, '#a84a42')
    d.r(15, 14, 5, 2, '#f4ecd8'); d.r(19, 12, 2, 2, '#f4ecd8'); d.r(19, 16, 2, 2, '#f4ecd8')   # 뼈


def chevon(d):    # 염소고기 덩어리 (갈비)
    d.r(4, 8, 16, 9, '#b8504a'); d.r(4, 8, 16, 2, '#d8706a'); d.r(17, 10, 3, 7, '#8a3a36')
    for x in (6, 10, 14): d.r(x, 6, 2, 12, '#f4ecd8')
    d.r(4, 16, 16, 1, '#f8e8d8')


icon(beef, 'meat_beef'); icon(mutton, 'meat_mutton'); icon(chevon, 'meat_chevon')


# ---------- 목장 도구 아이콘 24px ----------
def hand(d):      # 쓰다듬는 손 + 하트
    d.r(6, 11, 11, 9, SKIN); d.r(5, 13, 1, 5, SKIN)
    for x, h in ((6, 6), (9, 8), (12, 8), (15, 6)): d.r(x, 11 - h + 2, 2, h, SKIN)   # 손가락
    d.r(3, 12, 3, 3, SKIN); d.r(2, 10, 2, 3, SKIN)        # 엄지
    d.r(15, 13, 2, 7, SKIN2); d.r(6, 19, 11, 1, SKIN2)
    d.r(16, 2, 2, 2, '#e8506a'); d.r(19, 2, 2, 2, '#e8506a'); d.r(16, 4, 5, 1, '#e8506a'); d.r(17, 5, 3, 1, '#e8506a'); d.r(18, 6, 1, 1, '#e8506a')
    d.px([(16, 2)], '#ff9aa8')


def tag(d):       # 끈 달린 나무 이름표
    d.r(4, 9, 16, 10, '#d8a868'); d.r(4, 9, 16, 2, '#f0c888'); d.r(18, 11, 2, 8, '#a87a48')
    d.r(6, 13, 9, 1, '#6a4a3a'); d.r(6, 16, 6, 1, '#6a4a3a')   # 글씨
    d.r(11, 3, 2, 6, '#c8463a'); d.r(9, 3, 6, 1, '#c8463a')     # 끈
    d.r(11, 10, 2, 2, '#4a2a2c')                                  # 구멍


def knife(d):     # 정육 칼
    d.r(3, 5, 13, 10, '#c8d0d8'); d.r(3, 5, 13, 2, '#eef2f6'); d.r(3, 13, 13, 2, '#9aa4b0')
    d.r(5, 8, 2, 2, '#7a8490')                                     # 칼 구멍
    d.r(16, 9, 6, 4, '#8a5a3a'); d.r(16, 9, 6, 1, '#b07a4a'); d.px([(18, 11), (20, 11)], '#e8c070')


icon(hand, 'ranch_hand'); icon(tag, 'ranch_tag'); icon(knife, 'ranch_knife')


# ---------- 축제 트로피 24px (금 · 은 · 동) ----------
def trophy(c0, c1, c2):
    def draw(d):
        d.r(6, 3, 12, 8, c1); d.r(7, 11, 10, 2, c1); d.r(9, 13, 6, 1, c1)     # 잔
        d.r(6, 3, 12, 2, c0); d.r(7, 5, 2, 6, c0)                              # 빛
        d.r(15, 5, 3, 7, c2); d.r(9, 12, 8, 1, c2)                             # 그늘
        d.r(3, 4, 3, 1, c1); d.r(3, 4, 1, 4, c1); d.r(4, 8, 2, 1, c1)           # 손잡이
        d.r(18, 4, 3, 1, c1); d.r(20, 4, 1, 4, c1); d.r(18, 8, 2, 1, c1)
        d.r(11, 14, 2, 3, c2); d.r(8, 17, 8, 2, c1); d.r(7, 19, 10, 2, '#8a5a3a'); d.r(7, 19, 10, 1, '#a87a4a')
        d.px([(12, 6), (11, 7), (12, 7), (13, 7), (12, 8)], '#ffffff')          # 별
    return draw
icon(trophy('#fff2a0', '#f0c030', '#c08a18'), 'trophy_1')
icon(trophy('#ffffff', '#c8d0dc', '#8a94a8'), 'trophy_2')
icon(trophy('#f8c8a0', '#d08a50', '#9a5a30'), 'trophy_3')
print('isle folk · meats →', out)
