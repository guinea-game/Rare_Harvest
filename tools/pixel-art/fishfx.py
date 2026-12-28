"""낚시 · 우체통 도트 그림.  python fishfx.py <out dir>

fish_shadow.png  물고기 그림자 다섯 크기 (가로 띠, 칸 24×9). 오른쪽이 머리, 왼쪽에 꼬리지느러미. 작을수록 왼쪽 칸.
ripple.png       물결 다섯 칸 (칸 26×10): 작은 고리가 점점 커지며 옅어진다.
badge.png        우체통 숫자 바탕 (11×11): 빨간 도트 동그라미에 흰 테.
모두 8배로 저장 (게임에서 PX 배로 그린다).
"""
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
rgba = lambda s, a=255: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), a)


def save(im, name):
    im.resize((im.width * 8, im.height * 8), Image.NEAREST).save(out / f'{name}.png', optimize=True)


# ---------- 물고기 그림자 ----------
W, H = 24, 9
strip = Image.new('RGBA', (W * 5, H))
for k, (bw, bh) in enumerate(((8, 3), (11, 4), (14, 5), (17, 6), (20, 7))):
    cx0 = W - 2 - bw / 2  # 몸통 가운데 (오른쪽으로 붙인다)
    cy0 = H / 2
    for y in range(H):
        for x in range(W):
            inside = ((x + 0.5 - cx0) / (bw / 2)) ** 2 + ((y + 0.5 - cy0) / (bh / 2)) ** 2 <= 1
            if inside:
                strip.putpixel((k * W + x, y), rgba('#14324a'))
    # 꼬리지느러미: 몸통 왼쪽 끝에서 꽉 찬 세모로 벌어진다.
    tail = int(round(cx0 - bw / 2))
    mid = int(cy0)
    for d in range(1, max(2, bh // 2 + 1) + 1):
        x = tail - d
        for y in range(mid - d + 1, mid + d):
            if x >= 0 and 0 <= y < H:
                strip.putpixel((k * W + x, y), rgba('#14324a'))
save(strip, 'fish_shadow')

# ---------- 물결 ----------
RW, RH = 26, 10
strip = Image.new('RGBA', (RW * 5, RH))
for k in range(5):
    rx, ry = 4 + k * 2.2, 1.6 + k * 0.8
    a = int(255 * (1 - k * 0.17))
    for y in range(RH):
        for x in range(RW):
            d = ((x + 0.5 - RW / 2) / rx) ** 2 + ((y + 0.5 - RH / 2) / ry) ** 2
            if 0.55 <= d <= 1.2:
                strip.putpixel((k * RW + x, y), rgba('#ffffff', a))
save(strip, 'ripple')

# ---------- 우체통 숫자 바탕 ----------
B = 11
im = Image.new('RGBA', (B, B))
for y in range(B):
    for x in range(B):
        d = ((x + 0.5 - B / 2) ** 2 + (y + 0.5 - B / 2) ** 2) ** 0.5
        if d <= B / 2 - 0.2:
            im.putpixel((x, y), rgba('#ffffff'))
        if d <= B / 2 - 1.4:
            im.putpixel((x, y), rgba('#e8503c'))
save(im, 'badge')

# ---------- 감기 게이지 (128×18) · 바늘 (7×16) · 낚싯바늘 (9×10) ----------
# 나무 테두리 안에 장력 칸 셋 (헐거움 · 적정 · 위험). 칸 경계는 Rod.tsx 의 ZONE 과 같게: 25% · 80%.
GW, GH = 128, 18
TX0, TX1, TY0, TY1 = 5, 123, 7, 13  # 장력 칸 (안쪽)
im = Image.new('RGBA', (GW, GH))
px = lambda x, y, c: im.putpixel((x, y), rgba(c))
for y in range(4, GH):
    for x in range(GW):
        edge = x in (0, GW - 1) or y in (4, GH - 1)
        corner = (x in (0, GW - 1)) and (y in (4, GH - 1))
        if corner:
            continue
        if edge:
            px(x, y, '#3a2218')
        else:
            px(x, y, '#a8703a' if y == 5 else '#5e3820' if y == GH - 2 else '#7a4a26')
for x in range(TX0, TX1):
    u = (x - TX0) / (TX1 - TX0)
    zone = ('#5a6a7a', '#7a8a9a') if u < 0.25 else (('#2f8a3a', '#5cc85a') if u <= 0.8 else ('#a82a22', '#ee5a44'))
    for y in range(TY0, TY1):
        px(x, y, zone[1] if y == TY0 else zone[0])
# 칸 경계 금
for u in (0.25, 0.8):
    x = TX0 + round(u * (TX1 - TX0))
    for y in range(TY0, TY1):
        px(x, y, '#2a1810')
save(im, 'reel_gauge')

nd = Image.new('RGBA', (7, 16))
for y in range(16):
    for x in range(7):
        body = (2 <= x <= 4 and 4 <= y <= 14) or (y <= 3 and abs(x - 3) <= 3 - y // 1 and y >= 0 and abs(x - 3) <= 3 - y)
        if body:
            nd.putpixel((x, y), rgba('#ffffff'))
a = nd.copy()
for y in range(16):
    for x in range(7):
        if a.getpixel((x, y))[3] == 0 and any(0 <= x + dx < 7 and 0 <= y + dy < 16 and a.getpixel((x + dx, y + dy))[3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            nd.putpixel((x, y), rgba('#2a1810'))
save(nd, 'reel_needle')

hk = Image.new('RGBA', (9, 10))
for x, y in ((5, 0), (5, 1), (5, 2), (5, 3), (5, 4), (5, 5), (5, 6), (4, 7), (3, 7), (2, 6), (2, 5), (1, 4), (6, 0), (4, 0)):
    hk.putpixel((x, y), rgba('#d8dce8'))
for x, y in ((6, 1), (6, 2), (6, 3), (6, 4), (6, 5), (6, 6), (5, 7), (4, 8), (3, 8), (1, 5), (0, 4)):
    hk.putpixel((x, y), rgba('#6a7088'))
save(hk, 'reel_hook')
