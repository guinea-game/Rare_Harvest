"""검은 외곽선 지우기: 손으로 찍은 소품 (창고 · 게시판 · 팻말 · 다리 · 축제 장식) 의 아주 어두운 테두리 · 선 픽셀을
바로 옆 색의 진한 톤으로 바꾼다. 배경 (pixelcore 장면) 은 외곽선이 없어서, 검은 선이 있으면 소품만 튄다."""
import numpy as np
from PIL import Image


def soften(im, k=0.74, dark=62):
    a = np.array(im.convert('RGBA')).astype(float)
    rgb, alpha = a[..., :3], a[..., 3] > 0
    ink = alpha & (rgb @ np.array([0.3, 0.59, 0.11]) < dark)
    h, w = ink.shape
    sh = lambda m, dy, dx: np.roll(np.roll(m, dy, 0), dx, 1)
    for _ in range(2):                       # 모서리 · 두 겹 선은 한 번 더
        solid = alpha & ~ink
        edge = ink & (sh(~alpha, 1, 0) | sh(~alpha, -1, 0) | sh(~alpha, 0, 1) | sh(~alpha, 0, -1))      # 바깥 테두리
        thin = ink & ((sh(solid, 0, 1) & sh(solid, 0, -1)) | (sh(solid, 1, 0) & sh(solid, -1, 0)))      # 색 사이 1px 선
        line = edge | thin                       # 어두운 덩어리 (모자 · 창 속) 는 그대로 둔다
        tot, cnt = np.zeros_like(rgb), np.zeros((h, w))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy or dx:
                    m = sh(solid, dy, dx)
                    tot += sh(rgb, dy, dx) * m[..., None]
                    cnt += m
        fill = line & (cnt > 0)
        rgb[fill] = tot[fill] / cnt[fill, None] * k

        ink &= ~fill
    a[..., :3] = rgb
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
