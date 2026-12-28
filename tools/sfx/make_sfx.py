"""효과음 합성: 레트로 칩튠 소리를 사각파 · 삼각파 · 사인파 · 노이즈로 직접 만든다 (외부 음원 없음).
python make_sfx.py <assets/audio>   → sfx_<이름>.wav (22050Hz, 모노, 16비트)
"""
import math
import random
import sys
import wave
from pathlib import Path
import numpy as np

SR = 22050
out = Path(sys.argv[1])
rng = np.random.default_rng(7)


def note(n):
    """음 이름 (C5, F#6 …) → 주파수."""
    names = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
    k, o = (n[:2], n[2:]) if n[1] == '#' else (n[:1], n[1:])
    return 440 * 2 ** ((names[k] + 12 * (int(o) + 1) - 69) / 12)


def tone(f0, dur, wave='square', vol=0.35, f1=None, attack=0.004, decay=None, duty=0.5, vib=0.0):
    """한 음: f0 → f1 로 미끄러지고, 짧게 올라갔다 decay 동안 사라진다."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = np.linspace(f0, f1 if f1 else f0, n)
    if vib:
        f = f * (1 + vib * np.sin(2 * math.pi * 6 * t))
    ph = np.cumsum(f) / SR % 1
    if wave == 'square':
        y = np.where(ph < duty, 1.0, -1.0)
    elif wave == 'tri':
        y = 4 * np.abs(ph - 0.5) - 1
    elif wave == 'sine':
        y = np.sin(2 * math.pi * ph)
    else:  # noise (샘플을 주파수만큼 붙잡아 거칠기를 바꾼다)
        hold = max(1, int(SR / max(f0, 1)))
        y = np.repeat(rng.uniform(-1, 1, n // hold + 1), hold)[:n]
    env = np.minimum(1, t / max(attack, 1e-4))
    d = decay if decay is not None else dur
    env = env * np.clip(1 - (t - attack) / max(d, 1e-4), 0, 1) ** 1.6
    return y * env * vol


def seq(parts):
    """(시작 초, 소리) 목록을 겹쳐 놓는다."""
    end = max(s + len(y) / SR for s, y in parts)
    buf = np.zeros(int(SR * end) + 1)
    for s, y in parts:
        i = int(SR * s)
        buf[i:i + len(y)] += y
    return buf


def arp(notes, step, dur, wave='square', vol=0.3, start=0.0, **k):
    return [(start + i * step, tone(note(n), dur, wave, vol, **k)) for i, n in enumerate(notes)]


def save(name, y):
    y = np.clip(y, -1, 1)
    peak = np.max(np.abs(y)) or 1
    y = y / peak * 0.85 if peak > 0.85 else y
    data = (y * 32767).astype('<i2').tobytes()
    with wave.open(str(out / f'sfx_{name}.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)


S = {}
# ---------- 손 ----------
S['click'] = tone(1200, 0.03, 'square', 0.22, decay=0.025)
S['open'] = seq([(0, tone(note('E5'), 0.06, 'tri', 0.3)), (0.05, tone(note('B5'), 0.09, 'tri', 0.3))])
S['close'] = seq([(0, tone(note('B5'), 0.06, 'tri', 0.28)), (0.05, tone(note('E5'), 0.09, 'tri', 0.28))])
S['error'] = tone(190, 0.14, 'square', 0.25, f1=140, duty=0.3)
# ---------- 밭일 ----------
S['till'] = seq([(0, tone(900, 0.09, 'noise', 0.35, decay=0.08)), (0, tone(130, 0.12, 'sine', 0.45, f1=80))])
S['dig'] = seq([(0, tone(700, 0.08, 'noise', 0.35)), (0, tone(110, 0.1, 'sine', 0.4, f1=70)), (0.12, tone(600, 0.08, 'noise', 0.3)), (0.12, tone(100, 0.1, 'sine', 0.35, f1=60))])
S['sow'] = seq([(0, tone(note('A5'), 0.07, 'tri', 0.3, f1=note('E6'))), (0.06, tone(note('E6'), 0.08, 'sine', 0.2))])
S['water'] = seq([(0, tone(3000, 0.22, 'noise', 0.08, attack=0.02))] + [(0.02 + i * 0.045, tone(random.Random(i).uniform(1100, 2100), 0.05, 'sine', 0.22, f1=random.Random(i + 9).uniform(1800, 2600))) for i in range(5)])
S['pop'] = seq([(0, tone(420, 0.07, 'sine', 0.45, f1=980)), (0.05, tone(1400, 0.03, 'square', 0.12))])
# ---------- 돈 ----------
S['coin'] = seq([(0, tone(note('B5'), 0.06, 'square', 0.25, duty=0.25)), (0.06, tone(note('E6'), 0.22, 'square', 0.25, duty=0.25))])
S['gem'] = seq(arp(['G6', 'C7', 'E7'], 0.04, 0.12, 'tri', 0.3) + [(0.12, tone(note('G7'), 0.3, 'sine', 0.18, vib=0.01))])
S['buy'] = seq([(0, tone(note('E6'), 0.05, 'square', 0.22, duty=0.25)), (0.05, tone(note('A6'), 0.18, 'square', 0.22, duty=0.25)), (0, tone(200, 0.08, 'noise', 0.15))])
S['jackpot'] = seq([(i * 0.06, tone(note(['B5', 'E6', 'G#6', 'B6'][i % 4]), 0.12, 'square', 0.2, duty=0.25)) for i in range(12)] + [(0.72, tone(note('E7'), 0.4, 'tri', 0.25))])
S['reward'] = seq(arp(['C6', 'E6', 'G6', 'C7'], 0.05, 0.12, 'tri', 0.3) + [(0.2, tone(note('E7'), 0.35, 'sine', 0.2, vib=0.012))])
# ---------- 희귀 발견 (등급이 높을수록 길고 화려하게) ----------
S['rare1'] = seq(arp(['C6', 'E6', 'G6'], 0.045, 0.1, 'tri', 0.3))
S['rare2'] = seq(arp(['C5', 'E5', 'G5', 'C6'], 0.06, 0.14, 'square', 0.2, duty=0.25) + [(0.24, tone(note('E6'), 0.3, 'tri', 0.25))])
S['rare3'] = seq(arp(['G5', 'C6', 'E6'], 0.07, 0.12, 'square', 0.2, duty=0.25) + [(0.21, tone(note(n), 0.6, 'tri', 0.18, vib=0.008)) for n in ('G6', 'E6', 'C6')])
S['rare4'] = seq(arp(['A4', 'C#5', 'E5', 'A5', 'C#6', 'E6'], 0.06, 0.14, 'square', 0.18, duty=0.25)
                 + [(0.36, tone(note(n), 0.9, 'tri', 0.16, vib=0.012)) for n in ('A6', 'E6', 'C#6')]
                 + [(0.4 + i * 0.07, tone(random.Random(i).uniform(2500, 4200), 0.06, 'sine', 0.08)) for i in range(10)])
S['rare5'] = seq(arp(['C4', 'G4', 'C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.055, 0.16, 'square', 0.17, duty=0.25)
                 + [(0.44, tone(note(n), 1.3, 'tri', 0.15, vib=0.014)) for n in ('C7', 'G6', 'E6', 'C6')]
                 + [(0.44, tone(note('C3'), 1.2, 'sine', 0.25))]
                 + [(0.5 + i * 0.06, tone(random.Random(i + 40).uniform(2600, 5000), 0.07, 'sine', 0.07)) for i in range(16)])
S['levelup'] = seq(arp(['C5', 'E5', 'G5'], 0.08, 0.1, 'square', 0.22, duty=0.25) + [(0.26, tone(note('C6'), 0.14, 'square', 0.22, duty=0.25)), (0.42, tone(note('G5'), 0.1, 'square', 0.2, duty=0.25)), (0.52, tone(note('C6'), 0.5, 'tri', 0.28, vib=0.01))])
# ---------- 섬 ----------
S['splash'] = seq([(0, tone(950, 0.18, 'sine', 0.4, f1=280)), (0.03, tone(2500, 0.2, 'noise', 0.12, attack=0.01))])
S['net'] = tone(400, 0.35, 'noise', 0.25, f1=2400, attack=0.12, decay=0.25)
S['hit'] = seq([(0, tone(1800, 0.06, 'square', 0.22, duty=0.2, f1=1500)), (0, tone(3000, 0.05, 'noise', 0.15))])
S['break'] = seq([(0, tone(500, 0.25, 'noise', 0.4, decay=0.22)), (0, tone(150, 0.2, 'sine', 0.4, f1=60))])
S['pet'] = seq([(0, tone(note('E6'), 0.07, 'sine', 0.28, f1=note('A6'))), (0.09, tone(note('A6'), 0.09, 'sine', 0.25, f1=note('C#7')))])
S['night'] = seq([(i * 0.22, tone(note(n), 0.8, 'tri', 0.22, decay=0.75)) for i, n in enumerate(['E6', 'C6', 'G5', 'C6'])])

out.mkdir(parents=True, exist_ok=True)
for name, y in S.items():
    save(name, y)
print('sfx:', len(S), '→', out)
