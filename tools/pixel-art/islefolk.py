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
print('isle folk · meats →', out)
