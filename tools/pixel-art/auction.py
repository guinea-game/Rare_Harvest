"""광장 경매장 안: 붉은 벽지와 나무 징두리, 막이 드리운 무대, 가운데 작물 받침대(작물은 게임이 얹는다), 경매사 연단과 의사봉,
매달린 등, 무대를 비추는 빛, 나무 바닥과 붉은 융단. 손님들과 팻말도 게임이 얹는다.

320x180 원본을 4배로 키워 assets/pixel/auction_hall.png 로 쓴다 (왕좌의 방 throne_hall.png 와 같은 크기 · 결).
python3 auction.py [출력 경로]
"""
import sys
from PIL import Image

W, H = 320, 180
im = Image.new('RGB', (W, H))
px = im.load()


def hexc(h):
    return ((h >> 16) & 255, (h >> 8) & 255, h & 255)


def rect(x, y, w, h, c):
    c = hexc(c) if isinstance(c, int) else c
    for yy in range(max(0, y), min(H, y + h)):
        for xx in range(max(0, x), min(W, x + w)):
            px[xx, yy] = c


def put(x, y, c):
    if 0 <= x < W and 0 <= y < H:
        px[x, y] = hexc(c)


def blend(x, y, c, a):
    if 0 <= x < W and 0 <= y < H:
        r, g, b = px[x, y]
        cr, cg, cb = hexc(c)
        px[x, y] = (round(r + (cr - r) * a), round(g + (cg - g) * a), round(b + (cb - b) * a))


# 팔레트
PAPER = [0x5a1a26, 0x7a2432, 0x94303c]  # 벽지 (어두움 → 밝음)
GOLD = [0x8a5a18, 0xc8902a, 0xf0c040, 0xffe680]
WOOD = [0x3c2224, 0x5a3424, 0x744430, 0x8e5838, 0xae7444, 0xdeaa6c]
CURT = [0x6a1020, 0x9a1c2c, 0xc83040, 0xe85a5a]
MARBLE = [0x8a8090, 0xc8c0cc, 0xe8e2ec, 0xfaf6ff]
INK = 0x2a1618

# 벽: 벽지 + 금빛 마름모 무늬
rect(0, 0, W, 100, PAPER[1])
for y in range(10, 72, 12):
    for x in range((y // 12 % 2) * 8, W, 16):
        put(x + 4, y, GOLD[1]); put(x + 3, y + 1, GOLD[1]); put(x + 5, y + 1, GOLD[1]); put(x + 4, y + 2, GOLD[1])
for x in range(0, W, 32):
    rect(x, 6, 1, 64, PAPER[0])
# 천장 쪽 몰딩
rect(0, 0, W, 6, WOOD[1]); rect(0, 5, W, 1, GOLD[1]); rect(0, 0, W, 1, WOOD[0])
# 징두리 (나무 판)
rect(0, 70, W, 30, WOOD[2]); rect(0, 70, W, 2, WOOD[4]); rect(0, 72, W, 1, GOLD[1])
for x in range(0, W, 24):
    rect(x + 3, 76, 18, 18, WOOD[3]); rect(x + 3, 76, 18, 1, WOOD[1]); rect(x + 3, 76, 1, 18, WOOD[1]); rect(x + 4, 93, 17, 1, WOOD[4]); rect(x + 20, 77, 1, 17, WOOD[4])
rect(0, 98, W, 2, WOOD[0])

# 바닥: 나무 널
rect(0, 100, W, 80, WOOD[3])
for y in range(100, H, 7):
    rect(0, y, W, 1, WOOD[2])
    off = (y // 7 % 3) * 19
    for x in range(off, W, 57):
        rect(x, y, 1, 7, WOOD[2])
for y in range(101, H, 7):
    rect(0, y, W, 1, WOOD[4])

# 매달린 등 둘 (벽 쪽)
for lx in (46, 274):
    rect(lx, 0, 1, 18, INK)
    rect(lx - 6, 18, 13, 3, GOLD[0]); rect(lx - 5, 21, 11, 8, GOLD[3]); rect(lx - 4, 22, 9, 6, 0xfff6c8); rect(lx - 6, 29, 13, 2, GOLD[0])
    for r in range(4, 22):
        for a in range(-r, r + 1):
            if abs(a) * 2 < r * 2 and r * r + a * a < 22 * 22:
                blend(lx + a, 25 + r, 0xffd890, 0.10 * (1 - r / 22))

# 무대: 나무 단
rect(70, 90, 180, 6, WOOD[4]); rect(70, 90, 180, 1, WOOD[5])
rect(70, 96, 180, 16, WOOD[1]); rect(70, 96, 180, 1, WOOD[0])
for x in range(74, 248, 20):
    rect(x, 99, 16, 10, WOOD[2]); rect(x, 99, 16, 1, WOOD[0]); rect(x, 108, 16, 1, WOOD[3])
rect(70, 111, 180, 1, WOOD[0])
# 무대 계단 (가운데)
for k in range(2):
    rect(142 - k * 6, 112 + k * 4, 36 + k * 12, 4, WOOD[4 - k]); rect(142 - k * 6, 112 + k * 4, 36 + k * 12, 1, WOOD[5])

# 막: 위쪽 휘장과 양옆 커튼
rect(64, 6, 192, 16, CURT[1])
for x in range(64, 256, 12):
    rect(x, 6, 2, 16, CURT[0]); rect(x + 3, 6, 3, 16, CURT[2])
    for k in range(6):
        rect(x + k, 22 + k // 2, 12 - k * 2, 1, CURT[1])
rect(64, 6, 192, 2, GOLD[1]); rect(64, 21, 192, 1, GOLD[2])
for x in range(64, 256, 4):
    put(x + 1, 22, GOLD[2]); put(x + 1, 23, GOLD[1])
for cx, flip in ((64, 1), (256, -1)):
    for y in range(6, 96):
        w = 26 if y < 56 or y > 66 else 18
        x0 = cx if flip > 0 else cx - w
        rect(x0, y, w, 1, CURT[1])
        for k in range(0, w, 6):
            put(x0 + k, y, CURT[0]); put(x0 + k + 2, y, CURT[2])
    tx = cx + (2 if flip > 0 else -20)
    rect(tx, 58, 18, 4, GOLD[1]); rect(tx, 58, 18, 1, GOLD[3]); rect(tx, 61, 18, 1, GOLD[0])
    kx = tx + (16 if flip > 0 else 0)
    rect(kx, 62, 2, 7, GOLD[1]); rect(kx - 1, 69, 4, 3, GOLD[2])

# 무대 뒤 벽: 커튼 사이 어둡게
rect(90, 24, 140, 66, PAPER[0])
for y in range(28, 88, 10):
    for x in range(96 + (y // 10 % 2) * 8, 226, 16):
        put(x, y, PAPER[1]); put(x - 1, y + 1, PAPER[1]); put(x + 1, y + 1, PAPER[1]); put(x, y + 2, PAPER[1])

# 진열대 셋 (대리석 기둥 + 금술 달린 붉은 벨벳 쿠션): 작물은 게임이 쿠션 위에 얹는다. 빛은 게임이 지금 차례인 진열대에만 비춘다.
for cx in (112, 160, 208):
    for y in range(86, 96):
        hw = 20 - (y - 86)
        for x in range(cx - hw, cx + hw):
            blend(x, y, 0xfff6d0, 0.12)
    x0 = cx - 13
    rect(x0, 86, 26, 5, MARBLE[1]); rect(x0, 86, 26, 1, MARBLE[3]); rect(x0, 90, 26, 1, MARBLE[0])
    rect(cx - 9, 64, 18, 22, MARBLE[2]); rect(cx - 9, 64, 3, 22, MARBLE[3]); rect(cx + 5, 64, 4, 22, MARBLE[1])
    rect(cx - 9, 64, 1, 22, MARBLE[0]); rect(cx + 8, 64, 1, 22, MARBLE[0])
    for y in (70, 79):
        rect(cx - 8, y, 16, 1, MARBLE[1])
    rect(x0, 60, 26, 4, MARBLE[1]); rect(x0, 60, 26, 1, MARBLE[3]); rect(x0, 63, 26, 1, MARBLE[0])
    # 쿠션: 둥근 모서리, 금 테두리 줄, 가운데 단추, 네 귀 금술
    rect(cx - 12, 54, 24, 6, CURT[2]); rect(cx - 11, 53, 22, 1, CURT[2]); rect(cx - 11, 60, 22, 1, CURT[0])
    rect(cx - 11, 53, 22, 1, CURT[3]); rect(cx - 12, 54, 1, 6, CURT[1]); rect(cx + 11, 54, 1, 6, CURT[0])
    rect(cx - 10, 57, 20, 1, GOLD[2])
    put(cx, 56, GOLD[3]); put(cx - 6, 55, CURT[3]); put(cx + 5, 55, CURT[3])
    for tx in (cx - 13, cx + 12):
        put(tx, 54, GOLD[2]); put(tx, 55, GOLD[3]); rect(tx, 56, 1, 3, GOLD[1]); put(tx, 59, GOLD[0])

# 바닥: 무대 앞에서 화면 앞으로 뻗는 붉은 융단
for y in range(120, H):
    hw = 22 + (y - 120) * 30 // 60
    rect(160 - hw, y, hw * 2, 1, CURT[1])
    put(160 - hw, y, GOLD[2]); put(160 + hw - 1, y, GOLD[2])
for y in range(122, H, 6):
    hw = 22 + (y - 120) * 30 // 60
    rect(160 - hw + 3, y, hw * 2 - 6, 1, CURT[2])

# 바닥 그늘: 무대 아래
for y in range(112, 122):
    for x in range(60, 260):
        blend(x, y, 0x1a0c0c, 0.25 * (1 - (y - 112) / 10))

out = sys.argv[1] if len(sys.argv) > 1 else '../../assets/pixel/auction_hall.png'
im.resize((W * 4, H * 4), Image.NEAREST).save(out)
print('wrote', out)
