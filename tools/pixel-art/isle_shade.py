"""섬 배경 화풍으로 칠하기: 왼쪽 위 빛, 같은 색 계열 3~4단 음영, 테두리도 짙은 같은 색 (갈색 잉크 없이).

배경(pixelcore 장면)의 전나무 · 눈 색을 그대로 쓴다. life.py 의 겨울 트리 · 눈사람, events.py 의 눈사람이 쓴다.
"""
import math

# 눈: 하양 → 연하늘 → 푸른 회색 (배경의 눈 덮인 땅 · 나무 색).
SNOW = ('#ffffff', '#e9f3fc', '#d4e4f4', '#b4c8e4')
SNOW_EDGE = '#7288b4'
# 전나무: 배경 나무의 초록 (밝음 → 어두움), 테두리는 짙은 초록.
PINE = ('#7cc070', '#5dae6b', '#48945f', '#367a53', '#275f46')
PINE_EDGE = '#1b4b3a'


def light(nx, ny):
    """면의 방향 (nx, ny: 가운데에서 밖으로, -1~1) → 밝기 -1~1. 빛은 왼쪽 위."""
    return -(nx * 0.62 + ny * 0.78)


def ball(put, cx, cy, r, ramp=SNOW, rim=None):
    """둥근 덩이 하나 (눈덩이). rim: 테두리 한 겹 색 (없으면 그리지 않음)."""
    for y in range(math.floor(cy - r) - 1, math.ceil(cy + r) + 1):
        for x in range(math.floor(cx - r) - 1, math.ceil(cx + r) + 1):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            d = math.hypot(dx, dy)
            if d >= r:
                continue
            if rim and d > r - 1:
                put(x, y, rim)
                continue
            v = light(dx / r, dy / r) * min(1, d / r * 1.4)
            put(x, y, ramp[0] if v > 0.4 else ramp[1] if v > -0.15 else ramp[2] if v > -0.55 else ramp[3])
