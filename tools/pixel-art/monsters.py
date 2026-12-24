"""길들인 몬스터 다섯: 걷기 띠 16x24px, 6프레임 (0~3 통통 걷기, 4~5 제자리).  python monsters.py <out dir>

몸은 아래쪽 16px 안에 앉힌다. 겉모양은 folk.py 처럼 짙은 테두리를 두른 작은 인형.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
INK = (74, 42, 44, 255)
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)
EYE = '#2e1a22'


class Doll:
    def __init__(self):
        self.g = np.zeros((24, 16, 4), np.uint8)

    def r(self, x, y, w, h, c):
        x0, y0 = max(0, x), max(0, y)
        self.g[y0:max(y0, min(24, y + h)), x0:max(x0, min(16, x + w))] = hexc(c)

    def px(self, pts, c):
        for x, y in pts:
            if 0 <= x < 16 and 0 <= y < 24:
                self.g[y, x] = hexc(c)

    def blob(self, cx, cy, rx, ry, c, dark, light):
        for y in range(24):
            for x in range(16):
                u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if u * u + v * v <= 1:
                    self.g[y, x] = hexc(dark if u + v > 0.75 else light if u + v < -0.8 else c)

    def done(self, ink=INK):
        a = self.g[..., 3] > 0
        p = np.pad(a, 1)
        self.g[~a & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])] = ink
        return self.g


def hop(f):
    """걷기: 0·2 바닥, 1·3 살짝 뜸. 제자리: 4 숨 들이쉼, 5 내쉼."""
    return [0, -2, 0, -2, 0, 0][f]


def eyes(d, x, y):
    d.px([(x, y), (x + 4, y)], EYE)
    d.px([(x, y - 1), (x + 4, y - 1)], '#ffffff')


def slime(f):
    """말랑한 젤리 찹쌀떡: 밝은 하늘색, 아래로 갈수록 옅어짐 (바닥 반사광), 왼쪽 위 큰 하이라이트, 오른쪽 가장자리 음영."""
    d = Doll()
    u = hop(f)
    squash = 1 if f in (0, 2, 5) else 0
    rx, ry = 7.2 + squash * 0.5, 6.4 - squash * 0.6
    bottom = 22 + u  # 바닥은 평평하게 잘린 타원 (아래 테두리 한 줄이 들어가게)
    cx, cy = 8, bottom - ry * 0.78
    top = cy - ry
    ramp = ('#4aa8ec', '#62baf2', '#7ccaf6', '#98d8fa', '#b4e4fb', '#d0f0fd', '#ecfaff')  # 위 → 아래 (밝은 하늘색)
    for y in range(24):
        for x in range(16):
            px, py = x + 0.5, y + 0.5
            ux, uy = (px - cx) / rx, (py - cy) / ry
            if ux * ux + uy * uy > 1 or py > bottom:
                continue
            t = (py - top) / (bottom - top)
            k = t * (len(ramp) - 1) - 0.6 * ux
            if ux * ux + uy * uy > 0.62 and ux > 0.35 and t < 0.8:
                k -= 1  # 오른쪽 가장자리 음영
            if py > bottom - 1.6 and abs(ux) < 0.8:
                k = len(ramp) - 1  # 바닥 반사광
            d.g[y, x] = hexc(ramp[int(np.clip(round(k), 0, len(ramp) - 1))])
    # 왼쪽 위 큰 하이라이트 (가운데 하양, 둘레 민트)
    hx, hy = cx - 3, top + 2.6
    for y in range(24):
        for x in range(16):
            if d.g[y, x, 3] == 0:
                continue
            e = ((x + 0.5 - hx) / 2.4) ** 2 + ((y + 0.5 - hy) / 1.6) ** 2
            if e <= 0.4:
                d.g[y, x] = hexc('#ffffff')
            elif e <= 1:
                d.g[y, x] = hexc('#d8f2ff')
    ey = int(round(cy + 0.6))
    d.px([(5, ey), (5, ey + 1), (11, ey), (11, ey + 1)], '#1e2e4a')
    d.px([(8, ey + 2)], '#3a6a9a')  # 오 하고 벌린 작은 입
    return d.done(hexc('#2e6a9c'))


def acorn(f):
    d = Doll()
    u = hop(f)
    d.blob(8, 17 + u, 5, 5, '#c88a4a', '#8a5a2a', '#e8b070')  # 몸
    d.r(3, 11 + u, 10, 3, '#7a4a2a')  # 모자
    d.r(4, 10 + u, 8, 1, '#a8703e')
    d.px([(8, 9 + u), (8, 8 + u)], '#5a3a1a')
    for x in range(4, 12, 2):
        d.px([(x, 12 + u)], '#5a3a1a')
    eyes(d, 6, 17 + u)
    d.px([(8, 19 + u)], '#5a3a1a')
    leg = f % 2 if f < 4 else 0
    d.r(5 + leg, 21 + u, 2, 2, '#8a5a2a')
    d.r(9 - leg, 21 + u, 2, 2, '#8a5a2a')
    if f == 5:
        d.px([(12, 7), (13, 6)], '#7ad87a')
    return d.done()


def otter(f):
    d = Doll()
    u = hop(f)
    d.blob(8, 17 + u, 5.5, 5.5, '#a8703e', '#744430', '#d09a5c')
    d.blob(8, 18.5 + u, 3.5, 3, '#f0dcb4', '#d8c098', '#fff4d8')  # 배
    d.r(3, 12 + u, 2, 2, '#744430'); d.r(11, 12 + u, 2, 2, '#744430')  # 귀
    eyes(d, 6, 15 + u)
    d.px([(8, 16 + u)], '#3a1e22')
    d.px([(7, 17 + u), (9, 17 + u)], '#ffffff')  # 수염 자리
    d.r(13, 18 + u + (1 if f % 2 else 0), 2, 4, '#744430')  # 꼬리
    d.r(2, 4 + u, 2, 6, '#7a4a2a') if f == 5 else None  # 낚싯대
    d.r(4, 19 + u, 2, 2, '#744430'); d.r(10, 19 + u, 2, 2, '#744430')  # 손
    return d.done()


def golem(f):
    d = Doll()
    u = 0 if f >= 4 else [0, -1, 0, -1][f]
    d.r(3, 12 + u, 10, 9, '#a89c98')
    d.r(3, 12 + u, 10, 2, '#cfc6bc')
    d.r(11, 14 + u, 2, 7, '#7e7072')
    d.px([(5, 15 + u), (6, 16 + u), (10, 18 + u)], '#7e7072')  # 금
    d.r(5, 15 + u, 2, 2, '#ffd84a'); d.r(9, 15 + u, 2, 2, '#ffd84a')  # 빛나는 눈
    d.r(1, 14 + u, 2, 5, '#a89c98'); d.r(13, 14 + u, 2, 5, '#a89c98')  # 팔
    leg = f % 2 if f < 4 else 0
    d.r(4, 21, 3, 2 - leg, '#7e7072'); d.r(9, 21, 3, 1 + leg, '#7e7072')
    d.px([(7, 11 + u), (8, 10 + u)], '#5ab84a')  # 머리 위 이끼
    return d.done()


def fluff(f):
    d = Doll()
    u = hop(f)
    for cx, cy, r in ((5, 17, 3.5), (11, 17, 3.5), (8, 15, 4), (8, 19, 4)):
        d.blob(cx, cy + u, r, r * 0.9, '#ffffff', '#d8e4f0', '#ffffff')
    d.r(6, 16 + u, 5, 4, '#f4e4d4')  # 얼굴
    d.px([(7, 17 + u), (10, 17 + u)], EYE)
    d.px([(8, 19 + u), (9, 19 + u)], '#ff8aa0')
    d.r(5, 21 + u, 2, 2, '#4a3a3a'); d.r(10, 21 + u, 2, 2, '#4a3a3a')
    if f == 5:
        d.px([(13, 11), (14, 10), (12, 10)], '#8ad0ff')
    return d.done()


MONSTERS = {'slime': slime, 'acorn': acorn, 'otter': otter, 'golem': golem, 'fluff': fluff}

if __name__ == '__main__':
    out.mkdir(parents=True, exist_ok=True)
    for name, draw in MONSTERS.items():
        im = Image.fromarray(np.hstack([draw(f) for f in range(6)]), 'RGBA')
        im.resize((im.width * 8, im.height * 8), Image.NEAREST).save(out / f'mon_{name}.png', optimize=True)
