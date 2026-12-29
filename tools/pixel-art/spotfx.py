"""희귀 발견 연출 도트 그림 (모두 흰색, 게임에서 등급 색으로 물들인다).  python spotfx.py <out dir>

spot_rays.png    빛살 (굵은 12갈래) 80×80 × 8칸: 칸마다 조금씩 돌아 있어 이어 돌리면 한 바퀴처럼 보인다.
spot_rays2.png   빛살 (가는 18갈래) 80×80 × 8칸 (반대로 돈다).
spot_ring.png    충격파 고리 80×80 × 8칸: 작게 시작해 커지며 가늘어진다.
spot_halo.png    작물 뒤 후광 40×40: 가운데가 꽉 차고 바깥으로 갈수록 바둑판 점으로 성기다.
spot_twinkle.png 반짝이 9×9 × 4칸: 십자로 번쩍였다 사라진다.
가장자리는 매끈한 그러데이션 대신 바둑판 (Bayer) 점으로 흩어 도트 느낌을 살린다. 8배로 저장.
"""
import math
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
WHITE = (255, 255, 255, 255)


def dither(x, y, v):
    """v (0~1) 만큼 점을 찍을지: 4×4 바둑판 문턱."""
    return v > (BAYER[y % 4][x % 4] + 0.5) / 16


def save(frames, name):
    w, h = frames[0].size
    strip = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames):
        strip.paste(f, (i * w, 0))
    strip.resize((strip.width * 8, strip.height * 8), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def rays(n, width, phase_steps=8, size=80, inner=7):
    frames = []
    c = size / 2
    for k in range(phase_steps):
        im = Image.new('RGBA', (size, size))
        turn = k / phase_steps / n  # 한 칸에 빛살 사이 간격의 1/8 만큼
        for y in range(size):
            for x in range(size):
                dx, dy = x + 0.5 - c, y + 0.5 - c
                r = math.hypot(dx, dy)
                if r < inner or r > c:
                    continue
                a = (math.atan2(dy, dx) / (2 * math.pi) + turn) % 1
                f = (a * n) % 1
                # 빛살 폭은 바깥으로 갈수록 조금 넓다, 끝으로 갈수록 점이 성기다.
                if f < width * (0.7 + 0.3 * r / c) and dither(x, y, 2.6 - 2.4 * r / c):
                    im.putpixel((x, y), WHITE)
        frames.append(im)
    return frames


save(rays(12, 0.42), 'spot_rays')
save(rays(18, 0.28), 'spot_rays2')

# 충격파 고리
frames = []
for k in range(8):
    im = Image.new('RGBA', (80, 80))
    R = 6 + k * 4.4
    th = max(1.2, 3.6 - k * 0.35)
    for y in range(80):
        for x in range(80):
            d = abs(math.hypot(x + 0.5 - 40, y + 0.5 - 40) - R)
            if d <= th / 2 and (k < 5 or dither(x, y, 1 - (k - 4) * 0.2)):
                im.putpixel((x, y), WHITE)
    frames.append(im)
save(frames, 'spot_ring')

# 후광
im = Image.new('RGBA', (40, 40))
for y in range(40):
    for x in range(40):
        r = math.hypot(x + 0.5 - 20, y + 0.5 - 20) / 20
        if r <= 1 and dither(x, y, 1.25 - r * 1.1):
            im.putpixel((x, y), WHITE)
save([im], 'spot_halo')

# 반짝이: 십자가 커졌다 작아진다
frames = []
for arm in (1, 3, 4, 2):
    im = Image.new('RGBA', (9, 9))
    for d in range(-arm, arm + 1):
        im.putpixel((4 + d, 4), WHITE)
        im.putpixel((4, 4 + d), WHITE)
    if arm >= 3:
        for dx, dy in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
            im.putpixel((4 + dx, 4 + dy), WHITE)
    frames.append(im)
save(frames, 'spot_twinkle')
