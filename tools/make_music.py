#!/usr/bin/env python3
"""12 background music moods + sound effects, all synthesised (free to use, no samples).
Listen: python3 tools/make_music.py chase 12 out.wav"""
import sys, wave
import numpy as np
SR = 44100
N = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def hz(n, octv): return 440.0 * 2 ** ((N[n] - 9) / 12 + (octv - 4))
def chord(c):
    root, minor = (c[:-1], True) if c.endswith('m') else (c, False)
    i = N[root]; names = list(N)
    return [root, names[(i + (3 if minor else 4)) % 12], names[(i + 7) % 12]]
# mood: (bpm, chords, pad level, bass pattern (beats), pluck pattern (step in beats, level), drum level, octave)
MOODS = {
    'calm':    (72,  ['C', 'Am', 'F', 'G'],     0.5, [0],                0.5,  0.30, 0.0, 4),
    'happy':   (112, ['C', 'G', 'Am', 'F'],     0.2, [0, 2],             0.5,  0.45, 0.25, 4),
    'mystery': (70,  ['Am', 'F', 'Dm', 'E'],    0.55, [0],               1.0,  0.30, 0.0, 4),
    'sneaky':  (96,  ['Am', 'Am', 'Dm', 'E'],   0.1, [0, 1.5, 2, 3],     0.75, 0.35, 0.12, 3),
    'chase':   (156, ['Am', 'Am', 'F', 'G'],    0.2, [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], 0.25, 0.30, 0.7, 4),
    'battle':  (140, ['Em', 'C', 'D', 'Em'],    0.35, [0, .75, 1.5, 2, 2.75, 3.5],     0.5,  0.35, 1.0, 3),
    'tension': (80,  ['Cm', 'C#', 'Cm', 'C#'],  0.6, [0, 1, 2, 3],       2.0,  0.15, 0.2, 3),
    'spooky':  (60,  ['Dm', 'A#', 'Dm', 'A'],   0.6, [0],                1.5,  0.20, 0.0, 5),
    'sad':     (64,  ['Am', 'Em', 'F', 'C'],    0.6, [0, 2],             1.0,  0.30, 0.0, 4),
    'dream':   (84,  ['F', 'G', 'Em', 'Am'],    0.55, [0],               0.25, 0.16, 0.0, 5),
    'night':   (66,  ['Em', 'C', 'G', 'D'],     0.5, [0],                2.0,  0.22, 0.0, 4),
    'victory': (126, ['C', 'F', 'G', 'C'],      0.45, [0, 1, 2, 3],      0.5,  0.45, 0.6, 4),
}
def lp(x, k):
    c = np.cumsum(np.insert(x, 0, np.zeros(k))); return (c[k:] - c[:-k]) / k
def music(mood, dur, seed=5):
    bpm, chords, pad, bass, step, pl, drum, octv = MOODS[mood]
    rng = np.random.default_rng(seed); n = int(dur * SR); out = np.zeros(n); beat = 60 / bpm
    def put(t, s, g):
        i = int(t * SR); j = min(n, i + len(s))
        if 0 <= i < j: out[i:j] += s[:j - i] * g
    def tone(f, d, a=0.01, decay=0.0, harm=(1.0,)):
        t = np.arange(int(d * SR)) / SR
        w = sum(h * np.sin(2 * np.pi * f * (k + 1) * t) for k, h in enumerate(harm))
        env = np.minimum(1, t / a) * np.minimum(1, (d - t) / min(0.3, d / 3)) * np.exp(-decay * t)
        return w * env
    bar = 0
    while bar * 4 * beat < dur:
        t0 = bar * 4 * beat; c = chord(chords[bar % len(chords)])
        for nm in c: put(t0, tone(hz(nm, 3), 4 * beat + 0.2, a=0.4, harm=(1, 0.25, 0.1)), pad * 0.09)
        for b in bass: put(t0 + b * beat, tone(hz(c[0], 2), beat * 0.9, decay=3, harm=(1, 0.4)), 0.22)
        k = 0; s = 0.0
        while s < 4 - 1e-6:
            nm = c[[0, 1, 2, 1][k % 4]] if rng.random() > 0.2 else c[int(rng.integers(3))]
            if rng.random() > 0.12: put(t0 + s * beat, tone(hz(nm, octv), min(1.2, step * beat * 2.2), a=0.004, decay=5, harm=(1, 0.3, 0.12)), pl * 0.22)
            k += 1; s += step
        if drum:
            for b in range(4):
                t = np.arange(int(0.22 * SR)) / SR
                put(t0 + b * beat, np.sin(2 * np.pi * (48 * t + 3 * (1 - np.exp(-t * 30)))) * np.exp(-t * 18), drum * 0.5 * (1 if b % 2 == 0 else 0.4))
                if b % 2: put(t0 + b * beat, (lambda x: x - lp(x, 6))(rng.standard_normal(int(0.16 * SR))) * np.exp(-np.arange(int(0.16 * SR)) / SR * 26), drum * 0.16)
                for h in (0, 0.5): put(t0 + (b + h) * beat, (lambda x: x - lp(x, 3))(rng.standard_normal(int(0.04 * SR))) * np.linspace(1, 0, int(0.04 * SR)) ** 2, drum * 0.07)
        bar += 1
    return out
def sfx(name, seed=3):
    rng = np.random.default_rng(seed)
    t = lambda d: np.arange(int(d * SR)) / SR
    if name == 'whoosh': x = t(0.45); return lp(rng.standard_normal(len(x)), 24) * np.sin(np.pi * x / 0.45) ** 2 * 3
    if name == 'boom': x = t(1.3); return np.sin(2 * np.pi * (48 * x + 22 * np.exp(-x * 9))) * np.exp(-x * 3.2) + lp(rng.standard_normal(len(x)), 90) * np.exp(-x * 14) * 2
    if name == 'hit': x = t(0.25); return lp(rng.standard_normal(len(x)), 12) * np.exp(-x * 22) * 3 + np.sin(2 * np.pi * 90 * x) * np.exp(-x * 20)
    if name == 'crack': x = t(0.5); n = rng.standard_normal(len(x)); return (n - lp(n, 8)) * np.exp(-x * 16)
    if name == 'riser': x = t(2.0); return lp(rng.standard_normal(len(x)), 14) * (x / 2) ** 2.5 * 2 + np.sin(2 * np.pi * (70 * x + 30 * x * x)) * (x / 2) ** 2 * 0.5
    if name == 'knock':
        one = np.sin(2 * np.pi * 140 * t(0.14)) * np.exp(-t(0.14) * 35); out = np.zeros(int(0.9 * SR))
        for i in range(3): out[int(i * 0.28 * SR):int(i * 0.28 * SR) + len(one)] += one
        return out
    if name == 'step': x = t(0.09); return lp(rng.standard_normal(len(x)), 40) * np.exp(-x * 50) * 4
    raise SystemExit(f'unknown sound {name}')
def save(path, x):
    x = np.tanh(x * 1.1) * 0.85
    with wave.open(path, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype(np.int16).tobytes())
if __name__ == '__main__':
    save(sys.argv[3], music(sys.argv[1], float(sys.argv[2])))
