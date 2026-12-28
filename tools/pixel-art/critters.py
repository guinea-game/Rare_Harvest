"""섬 풀밭의 작은 생물 띠 (손으로 찍은 점 그림).  python critters.py <out dir>

잠자리 (여름 파랑 · 가을 빨강), 메뚜기 (초록 · 가을 갈색), 꿀벌, 개구리, 달팽이 (비 오는 날), 산토끼 (겨울).
모두 오른쪽을 본다 (개구리는 앞을 본다). 외곽선은 검정 대신 몸빛보다 짙은 색으로 둘러 튀지 않게 한다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)


def sprite(rows, pal, w, h, x=0, y=0, edge=None):
    g = np.zeros((h, w, 4), np.uint8)
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch in pal:
                g[y + j, x + i] = hexc(pal[ch])
    if edge:
        a = g[..., 3] > 0
        ring = np.zeros_like(a)
        ring[1:] |= a[:-1]; ring[:-1] |= a[1:]; ring[:, 1:] |= a[:, :-1]; ring[:, :-1] |= a[:, 1:]
        g[ring & ~a] = hexc(edge)
    return g


def strip(frames, name, k=8):
    im = Image.fromarray(np.hstack(frames), 'RGBA')
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


# ---------- 잠자리 15×7, 날개 2프레임 ----------
fly = [
    ['.....wW.Ww.....', '.....wWWWw.....', '.bbbbbbbbbhh...', '.....wWWWw.....', '.....wW.Ww.....'],
    ['...............', '....wWWWWWw....', '.bbbbbbbbbhh...', '....wWWWWWw....', '...............'],
]
for name, body, head in (('dragonfly_blue', '#3aa8d0', '#246c92'), ('dragonfly_red', '#e8503c', '#a8302a')):
    strip([sprite(r, {'b': body, 'h': head, 'W': '#eef8ff', 'w': '#a8cce8'}, 15, 7, 0, 1) for r in fly], name)

# ---------- 메뚜기 11×7: 앉기 · 더듬이 까딱 · 웅크리기 · 뛰기 ----------
hop = [
    ['.......k..', '........k.', '...LL...Gk', '.gggggggGG', '..L..l.l..'],
    ['......k...', '.......kk.', '...LL...Gk', '.gggggggGG', '..L..l.l..'],
    ['..........', '.......kk.', '..LLL...Gk', '.gggggggGG', '.LL.l.l...'],
    ['.......k..', '.gggggggk.', 'LLgggggGGG', 'L.....l...', '..........'],
]
for name, g_, G, L, E in (('hopper_green', '#6ab83c', '#8ad04a', '#4a8a2c', '#2e5a1e'), ('hopper_brown', '#b8904a', '#d0aa62', '#8a6a34', '#5a4224')):
    strip([sprite(r, {'g': g_, 'G': G, 'L': L, 'l': L, 'k': '#3a2a20'}, 11, 7, 0, 1, edge=E) for r in hop], name)

# ---------- 꿀벌 9×7, 날개 2프레임 ----------
bee = [
    ['..ww.ww..', '...www...', '.ykykyk..', 'kykykykh.', '.ykykyk..'],
    ['.........', '..wwwww..', '.ykykyk..', 'kykykykh.', '.ykykyk..'],
]
strip([sprite(r, {'y': '#ffd23a', 'k': '#4a3020', 'h': '#4a3020', 'w': '#ffffff'}, 9, 7, 0, 1, edge=None) for r in bee], 'bee')

# ---------- 개구리 12×8 (앞을 본다): 앉기 · 목 부풀리기 · 앉기 · 뛰기 ----------
frog = [
    ['..GG..GG...', '.GkWGGkWG..', 'GGGGGGGGGG.', 'GgggggggggG', '.GG.....GG.'],
    ['..GG..GG...', '.GkWGGkWG..', 'GGGGGGGGGG.', 'GgggYYYgggG', '.GG.YYY.GG.'],
    ['..GG..GG...', '.GWkGGWkG..', 'GGGGGGGGGG.', 'GgggggggggG', '.GG.....GG.'],
    ['..GG..GG...', '.GkWGGkWG..', '.GGGGGGGG..', 'GGggggggGG.', 'G........G.'],
]
strip([sprite(r, {'G': '#5cb040', 'g': '#88d060', 'W': '#ffffff', 'k': '#1e2a18', 'Y': '#f0f0b0'}, 12, 8, 0, 2, edge='#2e6a28') for r in frog], 'frog')

# ---------- 달팽이 12×7, 2프레임 (더듬이 · 몸 늘이기) ----------
snail = [
    ['........k.k', '...sss...kk', '..sSSss..b.', '..sSsSs.bb.', '.bbbbbbbbb.'],
    ['.........kk', '...sss...k.', '..sSSss..b.', '..sSsSs.bb.', 'bbbbbbbbbb.'],
]
strip([sprite(r, {'s': '#c88a48', 'S': '#8a5a30', 'b': '#e8d8b8', 'k': '#6a5a48'}, 12, 7, 0, 1, edge='#7a6248') for r in snail], 'snail')

# ---------- 산토끼 13×10: 앉기 · 귀 까딱 · 뛰기 둘 ----------
rab = [
    ['......ww..', '......ww.ww', '.......wwww', '......wwwkw', '...wwwwwwwp', '..wwwwwwww.', '..wwwwwww..', '...ww..ww..'],
    ['......ww.ww', '......wwww.', '.......wwww', '......wwwkw', '...wwwwwwwp', '..wwwwwwww.', '..wwwwwww..', '...ww..ww..'],
    ['.......ww.w', '.......wwww', '........wwww', '..wwwwwwwkw', '.wwwwwwwwwp', 'wwwwwwwwww.', 'ww......ww.', '...........'],
    ['......ww.ww', '......wwww.', '..wwwwwwwww', '.wwwwwwwwkw', 'ww.wwwwwwwp', '....ww.ww..', '...........', '...........'],
]
strip([sprite(r, {'w': '#f4f6fc', 'k': '#3a2a30', 'p': '#f0a0b0'}, 13, 10, 1, 1, edge='#8a90a8') for r in rab], 'hare')
