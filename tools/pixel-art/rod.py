"""어장 낚싯대 · 찌 (손으로 찍은 점 그림).  python rod.py <out dir>

rod.png 18×16 두 칸: 0 앞으로 내민 낚싯대 (끝이 왼쪽 위) · 1 치켜든 낚싯대 (던질 때 · 당길 때).
  손잡이(오른쪽 아래 끝)가 그림의 (16, 14) 에 온다. 농부는 왼쪽을 본다.
bobber.png 5×6 두 칸: 0 뜬 찌 · 1 가라앉은 찌 (빨간 머리만 보인다).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)


def line(g, x0, y0, x1, y1, c):
    n = max(abs(x1 - x0), abs(y1 - y0))
    for k in range(n + 1):
        x = round(x0 + (x1 - x0) * k / n)
        y = round(y0 + (y1 - y0) * k / n)
        g[y, x] = hexc(c)


def rod(tip):
    g = np.zeros((16, 18, 4), np.uint8)
    tx, ty = tip
    # 손잡이 쪽 굵은 대 (두 줄) → 끝으로 갈수록 가는 대 (한 줄).
    mx, my = (16 + tx) // 2, (14 + ty) // 2
    line(g, 16, 14, mx, my, '#8a5a30')
    line(g, 17, 14, mx + 1, my, '#c08a50')
    line(g, mx, my, tx, ty, '#a87a48')
    g[14, 16] = g[15, 16] = g[15, 17] = hexc('#4a3020')  # 손잡이
    g[ty, tx] = hexc('#e8dcc0')  # 끝
    return g


strip = np.hstack([rod((1, 3)), rod((12, 0))])
Image.fromarray(strip, 'RGBA').resize((strip.shape[1] * 8, strip.shape[0] * 8), Image.NEAREST).save(out / 'rod.png', optimize=True)

PAL = {'k': '#5a3a2a', 'r': '#c8302a', 'R': '#ff5a48', 'w': '#d8d8d0', 'W': '#ffffff'}
bob = [['..k..', '.rRr.', '.rRr.', '.wWw.', '..w..', '.....'], ['.....', '.....', '..k..', '.rRr.', '.....', '.....']]
fr = []
for rows in bob:
    g = np.zeros((6, 5, 4), np.uint8)
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch in PAL:
                g[j, i] = hexc(PAL[ch])
    fr.append(g)
strip = np.hstack(fr)
Image.fromarray(strip, 'RGBA').resize((strip.shape[1] * 8, strip.shape[0] * 8), Image.NEAREST).save(out / 'bobber.png', optimize=True)
