"""경매 극장: 오페라 극장처럼 넓은 객석 뒤에서 무대를 바라본다.

- 금빛 아치 무대 (구슬 몰딩, 꼭대기 하트 · 별 문장과 빛살), 대리석 기둥과 금 기둥머리
- 주름진 붉은 휘장 (늘어진 스와그 · 금 술 장식 · 금줄 묶음), 무대 뒤 별이 뜬 밤하늘 배경막과 전구 줄
- 크리스털 샹들리에와 내려오는 빛줄기, 무대 앞 각광, 진열대를 비추는 스포트라이트와 빛 웅덩이 · 반짝이는 먼지
- 양옆 2층 박스석 (아치 입구 · 붉은 휘장 · 금 난간 · 벽등), 오른쪽 연단의 진행자
- 뒤에서 본 객석 손님들 (무대 빛이 머리 윗선에 닿는다), 가장자리 비네트

작물(진열대 쿠션 위), 팻말, 의사봉 두드리기는 게임이 얹는다.
480x270 원본을 4배로 키워 assets/pixel/auction_theater.png 로 쓰고, 팻말을 드는 손님 자리(머리 위치)를 출력한다.
python3 auction_theater.py [출력 경로]
"""
import json
import math
import random
import sys
from PIL import Image

W, H = 480, 270
im = Image.new('RGB', (W, H))
px = im.load()
rnd = random.Random(11)


def hexc(h):
    return ((h >> 16) & 255, (h >> 8) & 255, h & 255)


def mix(a, b, t):
    a, b = hexc(a), hexc(b)
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def rect(x, y, w, h, c):
    c = hexc(c) if isinstance(c, int) else c
    for yy in range(max(0, int(y)), min(H, int(y + h))):
        for xx in range(max(0, int(x)), min(W, int(x + w))):
            px[xx, yy] = c


def put(x, y, c):
    x, y = int(x), int(y)
    if 0 <= x < W and 0 <= y < H:
        px[x, y] = hexc(c) if isinstance(c, int) else c


def blend(x, y, c, a):
    x, y = int(x), int(y)
    if 0 <= x < W and 0 <= y < H and a > 0:
        a = min(1, a)
        r, g, b = px[x, y]
        cr, cg, cb = hexc(c)
        px[x, y] = (round(r + (cr - r) * a), round(g + (cg - g) * a), round(b + (cb - b) * a))


def add(x, y, c, a):
    """더하기 빛: 밝은 곳은 더 밝게."""
    x, y = int(x), int(y)
    if 0 <= x < W and 0 <= y < H and a > 0:
        r, g, b = px[x, y]
        cr, cg, cb = hexc(c)
        px[x, y] = (min(255, round(r + cr * a)), min(255, round(g + cg * a)), min(255, round(b + cb * a)))


def ellipse(cx, cy, rx, ry, c):
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                put(x, y, c)


def glow(cx, cy, r, c, a):
    for y in range(int(cy - r), int(cy + r) + 1):
        for x in range(int(cx - r), int(cx + r) + 1):
            d = math.hypot(x - cx, y - cy) / r
            if d < 1:
                add(x, y, c, a * (1 - d) ** 2)


# ---------- 팔레트 ----------
GOLD = [0x4a2c0c, 0x7a4e16, 0xae7a24, 0xd8a838, 0xf2d060, 0xfff0a8]
RED = [0x2e0610, 0x4e0c1a, 0x761426, 0x9e2032, 0xc43446, 0xe8606a]
WINE = [0x14070c, 0x1e0c14, 0x2a121e, 0x3a1a28, 0x4a2232]
MARBLE = [0x7a6e78, 0xa89ca6, 0xcfc4c8, 0xeae2e0, 0xfbf6f2]
NIGHT = [0x0e1230, 0x182050, 0x26306c, 0x3a4688, 0x5a68a8]
WOOD = [0x2a1410, 0x45241a, 0x643622, 0x86502e, 0xa8703e, 0xcc9a5e]
SKIN = 0xf0c8a0
INK = 0x12080c
WARM = 0xffd890

# ---------- 벽과 천장 ----------
for y in range(H):
    rect(0, y, W, 1, mix(WINE[0], WINE[2], min(1, y / 140)))
# 다마스크 무늬
for y in range(8, 160, 14):
    for x in range((y // 14 % 2) * 10, W, 20):
        for dx, dy in ((0, 0), (-1, 1), (1, 1), (0, 2), (-2, 2), (2, 2), (0, 3)):
            blend(x + dx, y + dy, WINE[4], 0.5)
# 둥근 천장 갈비 (가운데에서 퍼지는 금줄)
for k in range(-6, 7):
    ang = k * 0.22
    for t in range(0, 70):
        x = 240 + math.sin(ang) * t * 3.4
        y = -10 + t * 0.55 + abs(k) * 0.3 * t / 10
        blend(x, y, GOLD[2], 0.35)
# 천장 몰딩 띠
rect(0, 0, W, 3, GOLD[0])
for x in range(0, W, 6):
    put(x + 2, 1, GOLD[2])

# ---------- 양옆 박스석 (2층) ----------
def box_seat(x0, flip):
    rect(x0, 30, 80, 150, WINE[2])
    for tier, ty in enumerate((40, 102)):
        # 아치 입구
        ax, aw, ah = x0 + 10, 60, 46
        for y in range(ty, ty + ah):
            dy = y - ty
            if dy < 14:
                half = int(math.sqrt(max(0, 1 - ((14 - dy) / 14) ** 2)) * aw / 2)
            else:
                half = aw // 2
            rect(ax + aw // 2 - half, y, half * 2, 1, WINE[0])
            put(ax + aw // 2 - half - 1, y, GOLD[3]); put(ax + aw // 2 + half, y, GOLD[1])
        # 안쪽 사람 실루엣 (무대 쪽을 본다)
        for k in range(3):
            hx = ax + 12 + k * 18
            ellipse(hx, ty + 28, 4, 4.5, 0x2a1620)
            rect(hx - 7, ty + 32, 14, 10, 0x261420)
            blend(hx + (2 if flip else -2), ty + 24, WARM, 0.5)
        # 붉은 휘장 (양쪽으로 묶임)
        for side in (0, 1):
            for y in range(ty + 2, ty + 38):
                w = max(3, 14 - (y - ty) // 3) if y - ty < 30 else 3 + (y - ty - 30) // 2
                xx = ax if side == 0 else ax + aw - w
                for i in range(w):
                    shade = RED[3] if (i + (side * 2)) % 4 < 2 else RED[2]
                    put(xx + i, y, shade)
        rect(ax - 2, ty - 2, aw + 4, 3, GOLD[3]); rect(ax - 2, ty - 2, aw + 4, 1, GOLD[5])
        # 금 난간 (난간동자)
        by = ty + 42
        rect(ax - 4, by, aw + 8, 3, GOLD[3]); rect(ax - 4, by, aw + 8, 1, GOLD[5])
        rect(ax - 4, by + 10, aw + 8, 2, GOLD[2])
        for i in range(ax - 2, ax + aw + 4, 5):
            rect(i, by + 3, 2, 7, GOLD[2]); put(i, by + 5, GOLD[4])
        rect(ax - 4, by + 12, aw + 8, 6, RED[1])
        # 벽등
        lx = x0 + (74 if not flip else 6)
        rect(lx - 1, ty + 14, 3, 6, GOLD[2]); ellipse(lx, ty + 11, 2.5, 3, 0xfff0c0)
        glow(lx, ty + 11, 16, WARM, 0.35)


box_seat(0, False)
box_seat(400, True)

# ---------- 대리석 기둥 ----------
for cx in (92, 388):
    for y in range(34, 200):
        for i in range(16):
            t = i / 15
            c = MARBLE[4] if t < 0.2 else MARBLE[3] if t < 0.5 else MARBLE[2] if t < 0.8 else MARBLE[1]
            put(cx - 8 + i, y, c)
        if (y * 7) % 23 == 0:
            blend(cx - 4 + (y % 9), y, MARBLE[0], 0.5)  # 결
    for i in range(0, 16, 4):
        rect(cx - 8 + i, 46, 1, 150, MARBLE[1])
    # 기둥머리 · 받침 (금)
    rect(cx - 11, 30, 22, 6, GOLD[3]); rect(cx - 11, 30, 22, 1, GOLD[5]); rect(cx - 10, 36, 20, 4, GOLD[2])
    put(cx - 9, 37, GOLD[4]); put(cx + 8, 37, GOLD[4])
    rect(cx - 11, 196, 22, 6, GOLD[2]); rect(cx - 11, 196, 22, 1, GOLD[4])

# ---------- 무대 아치 ----------
AX0, AX1, ATOP = 108, 372, 44
SX0, SX1 = AX0 + 10, AX1 - 10  # 무대 입구
STAGE_Y = 176  # 무대 바닥 앞선
ACX = (AX0 + AX1) // 2


def arch_y(x, inset):
    """아치 윗선: 가운데가 가장 높다."""
    half = (AX1 - AX0) / 2 - inset
    t = (x - ACX) / half
    return ATOP + inset + 22 * (t * t)


# 무대 안 배경막: 별 뜬 밤하늘 그라디언트 + 가운데 은은한 빛
for x in range(SX0, SX1):
    top = int(arch_y(x, 10))
    for y in range(top, STAGE_Y - 8):
        t = (y - top) / (STAGE_Y - 8 - top)
        put(x, y, mix(NIGHT[0], NIGHT[3], t * 0.9))
glow(ACX, 120, 90, 0x6a5aa0, 0.35)
for _ in range(90):
    x, y = rnd.randrange(SX0 + 6, SX1 - 6), rnd.randrange(60, 150)
    add(x, y, 0xfff6d0, rnd.uniform(0.25, 0.7))
for (sx, sy) in ((180, 84), (300, 78), (214, 110), (270, 120)):
    add(sx, sy, 0xffffff, 0.9)
    for d in (1, 2):
        add(sx + d, sy, 0xfff0c0, 0.5 / d); add(sx - d, sy, 0xfff0c0, 0.5 / d); add(sx, sy + d, 0xfff0c0, 0.5 / d); add(sx, sy - d, 0xfff0c0, 0.5 / d)
# 구름 띠 (배경막 아래)
for x in range(SX0, SX1):
    h = 10 + int(5 * math.sin(x / 13) + 3 * math.sin(x / 5.3))
    for y in range(STAGE_Y - 8 - h, STAGE_Y - 8):
        blend(x, y, 0x8a8ac8, 0.35 + 0.3 * (y - (STAGE_Y - 8 - h)) / h)

# 전구 줄: 무대 위에 늘어진 두 줄
for (y0, sag, ph) in ((70, 16, 0), (86, 12, 4)):
    for x in range(SX0 + 4, SX1 - 4):
        t = (x - SX0) / (SX1 - SX0)
        y = y0 + sag * math.sin(math.pi * t)
        put(x, y, 0x3a2a20)
        if (x + ph) % 9 == 0:
            put(x, y + 1, 0xfff2b0); put(x, y + 2, 0xffd060)
            glow(x, y + 2, 5, WARM, 0.35)

# 양옆 막: 세로 주름 (밝고 어두운 띠), 금줄로 묶여 아래가 퍼진다
def curtain(x_in, x_out):
    left = x_in > x_out
    for y in range(ATOP, STAGE_Y):
        rel = (y - ATOP) / (STAGE_Y - ATOP)
        width = 30 if rel < 0.55 else (18 if rel < 0.64 else 18 + (rel - 0.64) * 50)
        width = int(width)
        for i in range(width):
            x = x_out + i if not left else x_out - i
            phase = (i * 0.55 + (1 - rel) * 0.4)
            t = 0.5 + 0.5 * math.sin(phase * 2.2)
            c = mix(RED[1], RED[4], t * (0.75 + 0.25 * (1 - rel)))
            put(x, y, c)
        # 바깥 테두리 금선
        put(x_out if not left else x_out, y, GOLD[3])
    # 금줄 묶음 + 술
    ty = int(ATOP + (STAGE_Y - ATOP) * 0.58)
    for i in range(20):
        x = x_out + i if not left else x_out - i
        rect(x, ty, 1, 4, GOLD[3] if i % 3 else GOLD[5])
    tx = x_out + 18 if not left else x_out - 18
    rect(tx - 1, ty + 4, 3, 6, GOLD[3]); rect(tx - 2, ty + 10, 5, 7, GOLD[2]); rect(tx - 1, ty + 10, 1, 7, GOLD[4])


curtain(ACX, SX0)
curtain(ACX, SX1 - 1)

# 위 스와그 휘장: 세 자락이 늘어지고, 금 술과 장식술이 달린다
SW = (SX1 - SX0) / 3
for k in range(3):
    x0 = SX0 + k * SW
    for x in range(int(x0), int(x0 + SW) + 1):
        t = (x - x0) / SW
        top = int(arch_y(x, 10))
        bottom = top + 14 + int(16 * math.sin(math.pi * t))
        for y in range(top, bottom):
            f = (y - top) / max(1, bottom - top)
            band = 0.5 + 0.5 * math.sin(f * 9 + t * 3)
            put(x, y, mix(RED[2], RED[4], band * 0.8))
        put(x, bottom, GOLD[4]); put(x, bottom + 1, GOLD[2])
        if x % 3 == 0:
            rect(x, bottom + 2, 1, 3, GOLD[3]); put(x, bottom + 5, GOLD[1])
    # 자락 사이 장식술
    jx = int(x0)
    if k > 0:
        jy = int(arch_y(jx, 10)) + 12
        ellipse(jx, jy, 3, 3, GOLD[4]); rect(jx - 1, jy + 3, 3, 10, GOLD[3]); rect(jx - 2, jy + 13, 5, 5, GOLD[2])

# 아치 금 몰딩 (두꺼운 띠 + 구슬 무늬 + 빛과 그늘)
for x in range(AX0, AX1):
    for inset in range(0, 10):
        y = int(arch_y(x, inset))
        c = GOLD[5] if inset == 1 else GOLD[4] if inset < 3 else GOLD[3] if inset < 6 else GOLD[2] if inset < 9 else GOLD[0]
        put(x, y, c)
    if x % 5 == 0:
        y = int(arch_y(x, 5))
        put(x, y, GOLD[5]); put(x, y + 1, GOLD[1])
for side in (AX0, AX1 - 10):
    for y in range(int(arch_y(side + 5, 0)), STAGE_Y):
        for i in range(10):
            c = GOLD[4] if i in (1, 2) else GOLD[3] if i < 6 else GOLD[2] if i < 9 else GOLD[0]
            put(side + i, y, c)
        if y % 6 == 0:
            put(side + 5, y, GOLD[5]); put(side + 5, y + 1, GOLD[1])

# 꼭대기 문장: 하트 + 별 + 금 빛살 + 작은 왕관
CX0, CY0 = ACX, ATOP - 6
for k in range(16):
    ang = -math.pi + k * math.pi / 15
    for r in range(11, 20):
        if r % 2 == 0 or k % 2 == 0:
            blend(CX0 + math.cos(ang) * r, CY0 + math.sin(ang) * r * 0.8, GOLD[4], 0.8 if k % 2 == 0 else 0.4)
for y in range(-9, 10):
    for x in range(-11, 12):
        # 하트 모양
        xx, yy = x / 10, -y / 10
        if (xx * xx + yy * yy - 0.6) ** 3 - xx * xx * yy ** 3 * 1.3 <= 0:
            put(CX0 + x, CY0 + y, RED[3] if abs(x) > 6 or y > 4 else RED[4])
for x in range(-11, 12):
    for y in range(-9, 10):
        xx, yy = x / 10, -y / 10
        inside = (xx * xx + yy * yy - 0.6) ** 3 - xx * xx * yy ** 3 * 1.3 <= 0
        if inside:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                xx2, yy2 = (x + dx) / 10, -(y + dy) / 10
                if (xx2 * xx2 + yy2 * yy2 - 0.6) ** 3 - xx2 * xx2 * yy2 ** 3 * 1.3 > 0:
                    put(CX0 + x + dx, CY0 + y + dy, GOLD[4])
for d in range(-4, 5):
    put(CX0 + d, CY0, GOLD[5]); put(CX0, CY0 + d, GOLD[5])
put(CX0 - 1, CY0 - 1, GOLD[5]); put(CX0 + 1, CY0 + 1, GOLD[5]); put(CX0 + 1, CY0 - 1, GOLD[5]); put(CX0 - 1, CY0 + 1, GOLD[5])

# ---------- 무대 바닥 · 각광 ----------
for y in range(STAGE_Y - 8, STAGE_Y):
    for x in range(SX0, SX1):
        c = WOOD[4] if (x // 14 + (y > STAGE_Y - 4)) % 2 else WOOD[3]
        put(x, y, c)
rect(AX0 - 4, STAGE_Y, AX1 - AX0 + 8, 3, GOLD[3]); rect(AX0 - 4, STAGE_Y, AX1 - AX0 + 8, 1, GOLD[5])
rect(AX0 - 4, STAGE_Y + 3, AX1 - AX0 + 8, 12, WOOD[1])
for x in range(AX0, AX1, 16):
    rect(x, STAGE_Y + 5, 12, 8, WOOD[2]); rect(x, STAGE_Y + 5, 12, 1, WOOD[0])
# 각광: 무대 앞선의 작은 등과 위로 번지는 빛
for x in range(SX0 + 8, SX1 - 6, 14):
    rect(x - 2, STAGE_Y - 2, 5, 2, GOLD[2]); put(x, STAGE_Y - 3, 0xfff6d0)
    for k in range(1, 20):
        for dx in range(-k // 3 - 1, k // 3 + 2):
            add(x + dx, STAGE_Y - 3 - k, 0xffc070, 0.05 * (1 - k / 20))
# 가운데 계단
for k in range(3):
    w = 40 + k * 10
    rect(ACX - w // 2, STAGE_Y + 15 + k * 4, w, 4, MARBLE[3 - k]); rect(ACX - w // 2, STAGE_Y + 15 + k * 4, w, 1, MARBLE[4])

# ---------- 진열대 + 스포트라이트 ----------
PX_, CUSH = ACX, 112
floor = STAGE_Y - 6
# 빛줄기: 위에서 진열대로 (가운데가 진하고 가장자리로 옅어진다)
for y in range(int(arch_y(ACX, 10)) + 20, floor):
    t = (y - ATOP) / (floor - ATOP)
    hw = 6 + t * 30
    for x in range(int(PX_ - hw), int(PX_ + hw) + 1):
        e = max(0, 1 - abs(x - PX_) / hw)
        add(x, y, 0xfff0c8, 0.10 * e ** 0.7 + 0.04)
# 바닥 빛 웅덩이
for y in range(floor - 8, floor + 2):
    for x in range(PX_ - 44, PX_ + 45):
        d = ((x - PX_) / 44) ** 2 + ((y - floor + 3) / 6) ** 2
        if d < 1:
            add(x, y, 0xfff0c8, 0.45 * (1 - d))
# 기둥
rect(PX_ - 14, floor - 6, 28, 6, MARBLE[2]); rect(PX_ - 14, floor - 6, 28, 1, MARBLE[4]); rect(PX_ - 14, floor - 1, 28, 1, MARBLE[0])
for y in range(CUSH + 12, floor - 6):
    for i in range(18):
        t = i / 17
        put(PX_ - 9 + i, y, MARBLE[4] if t < 0.25 else MARBLE[3] if t < 0.6 else MARBLE[2] if t < 0.85 else MARBLE[1])
for i in range(2, 18, 4):
    rect(PX_ - 9 + i, CUSH + 14, 1, floor - CUSH - 22, MARBLE[1])
rect(PX_ - 9, floor - 14, 18, 2, GOLD[3]); rect(PX_ - 9, CUSH + 14, 18, 2, GOLD[3])
rect(PX_ - 14, CUSH + 7, 28, 6, MARBLE[3]); rect(PX_ - 14, CUSH + 7, 28, 1, MARBLE[4]); rect(PX_ - 14, CUSH + 12, 28, 1, MARBLE[0])
rect(PX_ - 14, CUSH + 10, 28, 1, GOLD[3])
# 쿠션: 벨벳 + 금 테 + 단추 + 네 귀 금술
for y in range(CUSH, CUSH + 7):
    for x in range(PX_ - 13, PX_ + 14):
        e = ((x - PX_) / 13) ** 2
        if y == CUSH and e > 0.8:
            continue
        put(x, y, mix(RED[3], RED[5], max(0, 1 - (y - CUSH) / 4) * (1 - e)))
rect(PX_ - 12, CUSH + 5, 25, 1, GOLD[4])
put(PX_, CUSH + 2, GOLD[5])
for tx in (PX_ - 14, PX_ + 14):
    put(tx, CUSH + 1, GOLD[5]); rect(tx, CUSH + 2, 1, 4, GOLD[3]); put(tx, CUSH + 6, GOLD[1])
# 빛 속 반짝이는 먼지
for _ in range(26):
    y = rnd.randrange(ATOP + 30, floor - 10)
    t = (y - ATOP) / (floor - ATOP)
    x = PX_ + rnd.uniform(-1, 1) * (6 + t * 26)
    add(x, y, 0xffffff, rnd.uniform(0.3, 0.8))

# ---------- 진행자와 연단 (오른쪽) ----------
LX = 316
ly = floor
rect(LX - 18, ly - 44, 36, 4, WOOD[5]); rect(LX - 18, ly - 44, 36, 1, 0xf0c890)
for y in range(ly - 40, ly):
    for x in range(LX - 15, LX + 15):
        t = (x - (LX - 15)) / 30
        put(x, y, mix(WOOD[4], WOOD[2], t))
rect(LX - 12, ly - 36, 24, 28, WOOD[3]); rect(LX - 12, ly - 36, 24, 1, WOOD[1]); rect(LX - 12, ly - 9, 24, 1, WOOD[5])
ellipse(LX, ly - 22, 6, 6, GOLD[3]); ellipse(LX, ly - 22, 4, 4, GOLD[4]); put(LX, ly - 22, RED[4])
# 연단 위 작은 등
rect(LX + 10, ly - 52, 2, 8, GOLD[2]); rect(LX + 7, ly - 56, 8, 4, 0x2a6a3a); glow(LX + 11, ly - 50, 14, WARM, 0.45)
# 진행자 (검은 연미복, 흰 셔츠 · 붉은 나비넥타이, 회색 머리, 콧수염)
by = ly - 44
for y in range(by - 22, by):
    for x in range(LX - 12, LX + 12):
        put(x, y, 0x1c1826 if abs(x - LX) > 3 else 0xf4f0ea)
rect(LX - 12, by - 22, 2, 22, 0x2e2a3c)
rect(LX - 4, by - 22, 8, 3, RED[4]); put(LX, by - 21, RED[2])
for y in range(by - 20, by, 4):
    put(LX, y + 2, 0x2a2a2a)
ellipse(LX, by - 30, 6, 7, SKIN)
rect(LX - 6, by - 38, 12, 4, 0x6a6470); rect(LX - 6, by - 35, 2, 5, 0x6a6470); rect(LX + 4, by - 35, 2, 5, 0x6a6470)
put(LX - 3, by - 30, INK); put(LX + 3, by - 30, INK)
rect(LX - 4, by - 27, 9, 2, 0x5a5460); put(LX - 5, by - 26, 0x5a5460); put(LX + 5, by - 26, 0x5a5460)
blend(LX - 5, by - 33, WARM, 0.5)
add(LX - 6, by - 31, 0xffe0a0, 0.3)

# ---------- 샹들리에와 빛줄기 ----------
CHX, CHY = ACX, 2
rect(CHX, 0, 1, 8, GOLD[2])
glow(CHX, CHY + 6, 60, WARM, 0.35)
for tier, (w, y) in enumerate(((34, CHY), (24, CHY + 7), (12, CHY + 13))):
    rect(CHX - w // 2, y, w, 2, GOLD[3]); rect(CHX - w // 2, y, w, 1, GOLD[5])
    for x in range(CHX - w // 2, CHX + w // 2 + 1, 4):
        rect(x, y + 2, 1, 4, 0xe8f0ff); put(x, y + 6, 0xffffff)
        add(x, y + 4, 0xfff6d0, 0.6)
put(CHX, CHY + 20, 0xffffff); rect(CHX - 1, CHY + 18, 3, 2, 0xe8f0ff)
# 빛줄기 (부채꼴)
for k in (-3, -2, -1, 1, 2, 3):
    ang = math.pi / 2 + k * 0.22
    for r in range(18, 150):
        cx_ = CHX + math.cos(ang) * r
        cy_ = CHY + 14 + math.sin(ang) * r * 0.8
        w = 1 + r // 18
        for d in range(-w, w + 1):
            add(cx_ + d, cy_, 0xffd090, 0.035 * (1 - r / 150) * (1 - abs(d) / (w + 1)))

# ---------- 객석: 뒤에서 본 손님들 ----------
AUD_Y = STAGE_Y + 22
for y in range(AUD_Y - 6, H):
    rect(0, y, W, 1, mix(WINE[1], WINE[0], (y - AUD_Y) / (H - AUD_Y)))
HAIR = [0x2a1a14, 0x4a2c1a, 0x6a4024, 0x1a1418, 0x8a6a3a, 0x7a7478, 0x8a3a1c, 0x3a2a22, 0xb08a50]
ROWS = [  # (머리 가운데 y, 반지름, 간격, 엇갈림)
    (AUD_Y + 6, 4.0, 14, 0),
    (AUD_Y + 20, 5.0, 17, 8),
    (AUD_Y + 37, 6.5, 22, 3),
    (AUD_Y + 58, 8.5, 28, 15),
]
heads = []
for ri, (hy, r, gap, off) in enumerate(ROWS):
    x = -gap + off
    while x < W + gap:
        hair = rnd.choice(HAIR)
        hat = rnd.random()
        heads.append((ri, x, hy, r))
        # 무대 쪽에서 오는 빛의 세기: 가운데에 가까울수록 세다
        lit = max(0.15, 1 - abs(x - ACX) / 260)
        ellipse(x, hy + r * 1.9, r * 1.9, r * 1.0, 0x1e1018)
        ellipse(x, hy, r, r * 1.12, hair)
        # 머리 윗선과 무대 쪽 옆선에 닿는 빛
        for a in range(int(-r) + 1, int(r)):
            add(x + a, hy - r * 1.12 + 1, 0xffc890, 0.55 * lit)
        side = 1 if x < ACX else -1
        for b in range(int(-r * 0.6), int(r * 0.4)):
            add(x + side * (r - 1), hy + b, 0xffc890, 0.25 * lit)
        if hat < 0.1:  # 실크 모자
            rect(x - r * 0.9, hy - r * 2.3, r * 1.8, r * 1.5, 0x100c14); rect(x - r * 1.4, hy - r * 0.95, r * 2.8, max(1, r * 0.3), 0x100c14)
            rect(x - r * 0.9, hy - r * 1.25, r * 1.8, max(1, r * 0.25), RED[3])
            for a in range(int(-r * 0.9), int(r * 0.9)):
                add(x + a, hy - r * 2.3, 0xffc890, 0.4 * lit)
        elif hat < 0.17:  # 깃털 모자
            ellipse(x, hy - r * 0.7, r * 1.4, r * 0.55, 0x5a2a6a); rect(x + r * 0.5, hy - r * 2.1, max(1, r * 0.3), r * 1.4, 0xf0e0f8)
        elif hat < 0.27:  # 올림머리와 머리 장식
            ellipse(x, hy - r * 1.1, r * 0.6, r * 0.5, hair); put(x + r * 0.4, hy - r * 1.2, GOLD[4])
        # 의자 등받이 (벨벳 + 금 단추)
        sw = gap - 3
        top = hy + r * 1.05
        for yy in range(int(top), int(top + r * 3)):
            for xx in range(int(x - sw / 2), int(x + sw / 2)):
                e = abs(xx - x) / (sw / 2)
                put(xx, yy, mix(RED[1], RED[3], (1 - e) * 0.6 * (0.6 + 0.4 * lit)))
        rect(x - sw / 2, top, sw, 1, RED[4])
        put(x, top + r * 0.8, GOLD[3])
        x += gap

# ---------- 비네트 ----------
for y in range(H):
    for x in range(W):
        dx, dy = (x - W / 2) / (W / 2), (y - H * 0.45) / (H * 0.6)
        d = dx * dx * 0.7 + dy * dy
        if d > 0.45:
            blend(x, y, 0x06020a, min(0.55, (d - 0.45) * 0.9))

out = sys.argv[1] if len(sys.argv) > 1 else '../../assets/pixel/auction_theater.png'
im.resize((W * 4, H * 4), Image.NEAREST).save(out)
print('wrote', out)
# 팻말을 드는 손님 넷: 여러 줄에 고르게, 화면 양쪽과 가운데에 섞이게.
want = [(1, 84), (2, 186), (2, 318), (3, 404)]
pick = []
for ri, wx in want:
    best = min((h for h in heads if h[0] == ri and 16 < h[1] < W - 16), key=lambda h: abs(h[1] - wx))
    pick.append({'x': round(best[1], 1), 'y': round(best[2], 1), 'r': best[3]})
print(json.dumps(pick))
print(json.dumps({'cushion': [PX_, CUSH], 'gavel': [LX + 6, ly - 54]}))
