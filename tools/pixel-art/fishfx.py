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
