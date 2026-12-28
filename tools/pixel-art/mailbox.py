"""농장 우체통 (15×22, 손으로 찍은 점 그림).  python mailbox.py <out dir>

세 칸 띠: 0 빈 우체통 (깃발 내림) · 1 편지 (깃발 올림, 흰 봉투가 삐죽) · 2 왕실 편지 (깃발 올림, 금 봉인 봉투).
외곽선은 검정 대신 짙은 밤색으로 둘러 튀지 않게 한다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)
W, H = 15, 22
PAL = {
    'H': '#f48a6a', 'R': '#d8443a', 'r': '#a42e2a', 'S': '#4a2222',
    'W': '#a8743e', 'w': '#74502c', 'F': '#ffd23a', 'f': '#c89a1e', 'p': '#8a8a8a',
    'E': '#fffaf0', 'e': '#d8cbb0', 'G': '#f0b030', 'g': '#c0302a',
}
BOX = [
    '.HHHHHHHHH.....',
    '.RRRRRRRRRr....',
    '.RSSSSSRRRr....',
    '.RRRRRRRRRr....',
    '.RRRRRRRRRr....',
    '.RRRRRRRRRr....',
    '.rrrrrrrrrr....',
    '....WWw........',
    '....WWw........',
    '....WWw........',
    '....WWw........',
    '....WWw........',
    '....WWw........',
    '....WWw........',
    '....WWw........',
    '....WWw........',
    '....WWw........',
    '..wwWWwww......',
]
FLAG_DOWN = {(11, 3): 'p', (11, 4): 'p', (12, 4): 'F', (12, 5): 'F', (12, 6): 'f'}
FLAG_UP = {(11, 0): 'p', (11, 1): 'p', (11, 2): 'p', (11, 3): 'p', (11, 4): 'p', (12, 0): 'F', (13, 0): 'F', (12, 1): 'F', (13, 1): 'f'}


def frame(flag, letter=None):
    g = np.zeros((H, W, 4), np.uint8)
    top = H - len(BOX) - 1
    for j, row in enumerate(BOX):
        for i, ch in enumerate(row):
            if ch in PAL:
                g[top + j, i] = hexc(PAL[ch])
    for (x, y), ch in flag.items():
        g[top + y, x] = hexc(PAL[ch])
    if letter:
        # 투입구에서 봉투가 위로 삐죽 나온다.
        env = ['eEEEEe', 'eEE' + letter + 'Ee']
        for j, row in enumerate(env):
            for i, ch in enumerate(row):
                g[top - 2 + j, 2 + i] = hexc(PAL[ch])
    a = g[..., 3] > 0
    ring = np.zeros_like(a)
    ring[1:] |= a[:-1]; ring[:-1] |= a[1:]; ring[:, 1:] |= a[:, :-1]; ring[:, :-1] |= a[:, 1:]
    g[ring & ~a] = hexc('#5a2e22')
    return g


frames = [frame(FLAG_DOWN), frame(FLAG_UP, 'e'), frame(FLAG_UP, 'G')]
im = Image.fromarray(np.hstack(frames), 'RGBA')
im.resize((im.width * 8, im.height * 8), Image.NEAREST).save(out / 'mailbox.png', optimize=True)
