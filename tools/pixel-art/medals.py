"""왕궁 납품 · 훈장: 짐 실은 노새 걷기 띠, 훈장 5개, 집 안 전시실.

    python3 medals.py ../../assets/pixel

- mule_walk.png: 32×24 칸 4장 (8배). 오른쪽을 보고 걷는다. 등에 리본 맨 상자와 양옆 짐 자루.
- medal_{id}.png: 24×24 (8배). 리본 + 메달.
- home_room.png: 240×135 (4배). 나무 벽 · 창문 · 마루 · 훈장 진열장(받침 5칸).
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw

INK = '#3a2422'


def hexc(s, a=255):
    return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (a,)


def canvas(w, h, bg=(0, 0, 0, 0)):
    return Image.new('RGBA', (w, h), bg)


def px(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), hexc(c))


def rect(im, x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            px(im, x, y, c)


def stamp(im, x0, y0, rows, pal):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch in pal:
                px(im, x0 + i, y0 + j, pal[ch])


def up(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


# ---------- 노새 ----------

MULE = {'#': INK, 'b': '#8a6a52', 'B': '#6e5240', 'l': '#b8987a', 'm': '#4a3428', 'e': '#ffffff', 'h': '#2a1a14',
        's': '#d8b46a', 'S': '#b08a44', 'c': '#a86a3a', 'C': '#7a4a2a', 'r': '#e04050', 'y': '#ffd23a'}

# 몸통과 머리 (다리는 따로 그린다). 오른쪽을 본다.
BODY = [
    '..........rr..........##.##.....',
    '.........r##r........#b##b#.....',
    '......#####r######..#bbbbb#.....',
    '.....#cyccccccyccC#.#bbbbbb#....',
    '.....#ccccccccccccC##bbeh#bb#...',
    '.....#CCCCCCCCCCCCC#bbbbbbbbb#..',
    '..##.#sssS####SsssS#bbbbbbbbbl#.',
    '.#mm#sssssSbbSsssssSbbbbb#bblll#',
    '.#m#bsssssSbbSsssssbbbbbb#.#ll#.',
    '..#bbSSSSSbbbbSSSSbbbbbb#...##..',
    '..#bbbbbbbbbbbbbbbbbbbb#........',
    '..#bbbbbbbbbbbbbbbbbbbB#........',
    '...#BBbbbbbbbbbbbbbBBB#.........',
    '....##BBBBBBBBBBBBBB##..........',
]
# 걸음 4장: 앞다리 · 뒷다리의 x 와 내딛는 정도.
LEGS = [(-1, 1), (0, 0), (1, -1), (0, 0)]


def mule_frame(k):
    im = canvas(32, 24)
    bob = 1 if k % 2 else 0
    front, back = LEGS[k]
    for lx, d in ((6 + back, 0), (9 - back, 1), (18 + front, 0), (21 - front, 1)):
        top = 17 - bob
        for y in range(top, 22):
            px(im, lx, y, INK if y == 21 else ('#6e5240' if d else '#8a6a52'))
            px(im, lx + 1, y, INK if y == 21 else ('#5a4232' if d else '#6e5240'))
        px(im, lx - 1, 21, INK)
        px(im, lx + 2, 21, INK)
    stamp(im, 0, 4 - bob, BODY, MULE)
    # 꼬리
    stamp(im, 0, 7 - bob, ['m', 'm', '.m'], {'m': '#4a3428'})
    return im


def mule_strip():
    strip = canvas(32 * 4, 24)
    for k in range(4):
        strip.alpha_composite(mule_frame(k), (32 * k, 0))
    return strip


# ---------- 훈장 ----------

# id: (메달 색, 어두운 색, 밝은 색, 리본 색 두 가지, 가운데 무늬)
MEDALS = {
    'diligence': ('#c8834a', '#8a5226', '#f0b07a', '#3a8a4a', '#ffffff', 'sprout'),
    'harvest': ('#c8d0dc', '#8890a0', '#ffffff', '#3a6ac8', '#ffd23a', 'wheat'),
    'golden': ('#ffc83a', '#c8861e', '#fff2a0', '#c83a3a', '#ffd23a', 'wheat'),
    'skyisle': ('#7ad8f0', '#3a8ab0', '#e8fbff', '#ffffff', '#3a8ac8', 'cloud'),
    'kingdom': ('#ffd84a', '#b8761a', '#fffbd0', '#6a3ac8', '#ffd23a', 'crown'),
}
SYMBOL = {
    'sprout': ['..g.g..', '.ggggg.', '..ggg..', '...g...', '...g...'],
    'wheat': ['.w.w.w.', '.www.w.', '..wwww.', '...w...', '...w...'],
    'cloud': ['.......', '..ww...', '.wwwww.', 'wwwwwww', '.......'],
    'crown': ['w..w..w', 'ww.w.ww', 'wwwwwww', 'wrwwwrw', 'wwwwwww'],
}


def medal(mid):
    face, dark, light, r1, r2, sym = MEDALS[mid]
    im = canvas(24, 24)
    # 리본 (V 자로 두 갈래)
    for y in range(0, 10):
        for x in range(7, 17):
            left = x < 12
            if abs((x - 11.5) + (1 if left else -1) * (y * 0.35)) < 4.5 - y * 0.15:
                px(im, x, y, r1 if (x + (0 if left else 1)) % 4 < 2 else r2)
    for y in range(0, 10):
        px(im, 6, y, INK) if y < 2 else None
    rect(im, 8, 9, 15, 10, dark)
    # 메달 (지름 13)
    cx, cy, r = 11.5, 16.5, 6.6
    for y in range(9, 24):
        for x in range(4, 20):
            d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if d < r:
                c = light if (x - cx) + (y - cy) < -6 else (dark if d > r - 1.2 else face)
                if (x - cx) + (y - cy) > 6 and d > r - 2.2:
                    c = dark
                px(im, x, y, c)
            elif d < r + 1:
                px(im, x, y, INK)
    stamp(im, 8, 14, SYMBOL[sym], {'w': '#fff8e0' if sym != 'cloud' else '#ffffff', 'g': '#3a8a4a', 'r': '#e04050'})
    if mid in ('kingdom', 'skyisle', 'golden'):
        for x, y in ((3, 12), (20, 13), (19, 21)):
            px(im, x, y, '#ffffff')
    return im


# ---------- 집 안 ----------

def room():
    w, h = 240, 135
    im = canvas(w, h, hexc('#d8a878'))
    d = ImageDraw.Draw(im)
    # 나무 벽 판자
    for x in range(0, w, 12):
        d.line([(x, 0), (x, 92)], fill=hexc('#b8865a'))
        for y in (18, 51, 77):
            px(im, x + 6, y, '#b8865a')
    d.rectangle([0, 88, w, 92], fill=hexc('#8a5a36'))
    # 마루
    d.rectangle([0, 93, w, h], fill=hexc('#c88a52'))
    for y in range(97, h, 8):
        d.line([(0, y), (w, y)], fill=hexc('#a86e3e'))
        for x in range((y * 7) % 30, w, 30):
            d.line([(x, y - 7), (x, y)], fill=hexc('#a86e3e'))
    # 창문 둘 (왼쪽 · 오른쪽)
    for x0 in (12, 196):
        d.rectangle([x0, 14, x0 + 32, 48], fill=hexc(INK))
        d.rectangle([x0 + 2, 16, x0 + 30, 46], fill=hexc('#9ad8f8'))
        d.rectangle([x0 + 2, 36, x0 + 30, 46], fill=hexc('#c4ecff'))
        d.line([(x0 + 16, 16), (x0 + 16, 46)], fill=hexc('#7a4a2a'), width=2)
        d.line([(x0 + 2, 31), (x0 + 30, 31)], fill=hexc('#7a4a2a'), width=2)
        d.rectangle([x0 - 2, 48, x0 + 34, 51], fill=hexc('#7a4a2a'))
        for k in range(4):
            px(im, x0 + 5 + k * 7, 20 + (k % 2) * 3, '#ffffff')
    # 훈장 진열장: 짙은 나무 틀 + 붉은 벨벳
    x0, y0, x1, y1 = 56, 10, 184, 74
    d.rectangle([x0, y0, x1, y1], fill=hexc(INK))
    d.rectangle([x0 + 2, y0 + 2, x1 - 2, y1 - 2], fill=hexc('#6a3a24'))
    d.rectangle([x0 + 5, y0 + 5, x1 - 5, y1 - 5], fill=hexc('#a8303c'))
    for y in range(y0 + 6, y1 - 5, 3):
        for x in range(x0 + 6 + (y % 2), x1 - 5, 4):
            px(im, x, y, '#b83a46')
    # 위 장식 (왕관 모양 꼭대기)
    d.rectangle([108, 4, 132, 10], fill=hexc(INK))
    d.rectangle([110, 6, 130, 10], fill=hexc('#ffc83a'))
    for x in (110, 119, 128):
        d.rectangle([x, 2, x + 2, 6], fill=hexc('#ffc83a'))
    # 받침 다섯 칸 (훈장이 놓일 자리)
    for k in range(5):
        bx = 66 + k * 24
        d.rectangle([bx, 60, bx + 16, 64], fill=hexc('#ffd88a'))
        d.rectangle([bx, 64, bx + 16, 65], fill=hexc('#c8902a'))
    # 진열장 다리와 그림자
    d.rectangle([x0 + 4, y1, x0 + 8, 92], fill=hexc('#6a3a24'))
    d.rectangle([x1 - 8, y1, x1 - 4, 92], fill=hexc('#6a3a24'))
    d.rectangle([x0 - 4, 93, x1 + 4, 95], fill=hexc('#a86e3e'))
    # 깔개
    d.rectangle([70, 104, 170, 128], fill=hexc('#3a6ac8'))
    d.rectangle([73, 107, 167, 125], fill=hexc('#5a8ae0'))
    for x in range(76, 166, 6):
        px(im, x, 116, '#ffd23a')
    # 화분 둘
    for x in (20, 206):
        d.rectangle([x, 78, x + 12, 92], fill=hexc('#b85a3a'))
        d.rectangle([x - 1, 76, x + 13, 79], fill=hexc('#8a3a2a'))
        for k, (dx, dy) in enumerate(((2, 70), (6, 66), (10, 70), (4, 62), (8, 61))):
            d.rectangle([x + dx - 2, dy, x + dx + 2, dy + 6], fill=hexc('#4fa84a' if k % 2 else '#3a8a3a'))
    return im


def main():
    out = Path(sys.argv[1])
    up(mule_strip(), 8).save(out / 'mule_walk.png')
    for mid in MEDALS:
        up(medal(mid), 8).save(out / f'medal_{mid}.png')
    up(room(), 4).save(out / 'home_room.png')


if __name__ == '__main__':
    main()
