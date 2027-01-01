"""묵직한 힙합 비트(오리지널) — 1/1 사용자 "힙합 비트(더 묵직)".
  python3 music_hiphop.py --dur 17.7 --bpm 92 --sf gu/GeneralUser-GS.sf2 --out music.wav
구성: 808 킥(사인 스윕) + 808 베이스(글라이드) + 스네어·클랩 + 16분 하이햇(마디 끝 롤) + 어두운 일렉 피아노 + 패드.
그루브는 끝 1.2초 전까지 이어지고(중간에 멈추지 않음), 마지막은 킥 한 번 + 화음 리버브 꼬리 + 페이드.
코드: Cm9 – A♭maj7 – Fm9 – G7(♭9) (단조, 코드 구성음만). 특정 곡 인용 없음.
"""
import argparse, wave
import numpy as np
import tinysoundfont
from scipy.signal import fftconvolve, butter, lfilter

SR = 44100
def mtof(m): return 440 * 2 ** ((m - 69) / 12)

def kick808(n_len=0.55, f0=150, f1=44, drive=2.2):
    t = np.arange(int(n_len * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 5.5); x[:int(0.004 * SR)] += np.random.default_rng(1).standard_normal(int(0.004 * SR)) * 0.3
    return np.tanh(x * drive) / np.tanh(drive)

def bass808(freqs, dur, glide_from=None):
    t = np.arange(int(dur * SR)) / SR
    f = np.full_like(t, freqs)
    if glide_from: f = freqs + (glide_from - freqs) * np.exp(-t * 18)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    env = np.minimum(1, t / 0.006) * np.exp(-t * 1.3)
    rel = int(0.04 * SR); env[-rel:] *= np.linspace(1, 0, rel)
    return np.tanh(x * env * 1.8) / np.tanh(1.8)

def snare(rng):
    t = np.arange(int(0.25 * SR)) / SR
    nz = rng.standard_normal(len(t)); bh, ah = butter(2, [1500 / (SR / 2), 9000 / (SR / 2)], 'band'); nz = lfilter(bh, ah, nz)
    body = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 30)
    return (nz * np.exp(-t * 17) * 0.9 + body * 0.6)

def clap(rng):
    t = np.arange(int(0.22 * SR)) / SR; x = np.zeros_like(t)
    for d in (0, 0.011, 0.022):
        i = int(d * SR); x[i:] += rng.standard_normal(len(t) - i) * np.exp(-(t[:len(t) - i]) * 40)
    bh, ah = butter(2, [900 / (SR / 2), 6000 / (SR / 2)], 'band'); return lfilter(bh, ah, x) * 0.8

def hat(rng, open_=False):
    L = 0.18 if open_ else 0.04; t = np.arange(int(L * SR)) / SR
    x = rng.standard_normal(len(t)); bh, ah = butter(2, 7000 / (SR / 2), 'high'); x = lfilter(bh, ah, x)
    return x * np.exp(-t * (14 if open_ else 90))

def add(buf, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= len(buf): return
    x = x[:len(buf) - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * g * l * 1.414; buf[i:i + len(x), 1] += x * g * r * 1.414

def render(dur, bpm, sf_path, out, seed=7):
    rng = np.random.default_rng(seed); B = 60 / bpm; BAR = 4 * B
    prog = [(48, [51, 55, 58, 62]), (44, [48, 51, 55, 60]), (41, [48, 51, 56, 60]), (43, [47, 50, 53, 56])]  # 근음, 보이싱
    tf = dur - 1.2                                   # 그루브 끝
    nbar = int(np.ceil(tf / BAR))
    buf = np.zeros((int((dur + 0.05) * SR), 2), np.float32)
    # 건반·패드(사운드폰트)
    s = tinysoundfont.Synth(samplerate=SR, gain=-6); sf = s.sfload(sf_path)
    s.program_select(0, sf, 0, 4); s.program_select(1, sf, 0, 89)
    ev = []
    def note(t, ch, k, v, d):
        if t < dur: ev.append((t, 1, ch, k, v)); ev.append((min(t + d, dur), 0, ch, k, 0))
    for b in range(nbar):
        t = b * BAR; r, vo = prog[b % 4]
        [note(t, 1, k, 40, BAR) for k in vo[:3]]
        for st, ln, v in ((0, 1.6, 62), (2.5, 0.5, 48), (3, 0.9, 54)):
            [note(t + st * B + j * 0.015, 0, k, v, ln * B) for j, k in enumerate(vo)]
    r, vo = prog[0]; tend = nbar * BAR if nbar * BAR < dur else tf
    [note(tf, 0, k, 66, dur - tf) for k in vo]; [note(tf, 1, k, 44, dur - tf) for k in vo[:3]]
    ev.sort(key=lambda e: (e[0], e[1])); n = len(buf); kb = np.zeros((n, 2), np.float32); pos = 0
    for e in ev + [(dur + 0.05, 2, 0, 0, 0)]:
        tgt = min(n, int(e[0] * SR))
        if tgt > pos: a = np.frombuffer(s.generate(tgt - pos), dtype=np.float32).reshape(-1, 2); kb[pos:pos + len(a)] = a; pos = tgt
        if e[1] == 1: s.noteon(e[2], e[3], e[4])
        elif e[1] == 0: s.noteoff(e[2], e[3])
    bl, al = butter(2, 3200 / (SR / 2)); kb = lfilter(bl, al, kb, axis=0)      # 어둡게
    buf += kb / (np.abs(kb).max() + 1e-9) * 0.62
    # 드럼 + 808
    K = kick808(); SN = snare(rng); CL = clap(rng)
    kick_pat = [0, 0.75, 2.5, 3.25]                       # 박 단위
    for b in range(nbar):
        t0 = b * BAR; r, _ = prog[b % 4]
        for kp in kick_pat:
            t = t0 + kp * B
            if t >= tf: continue
            add(buf, K, t, 0.95)
        for sp in (1, 3):
            t = t0 + sp * B
            if t < tf: add(buf, SN, t, 0.72); add(buf, CL, t + 0.004, 0.45)
        for q in range(16):
            t = t0 + q * B / 4 + (0.018 if q % 2 else 0)
            if t >= tf: continue
            if b % 2 == 1 and q >= 13:                      # 마디 끝 롤(32분)
                for z in range(2): add(buf, hat(rng), t + z * B / 8, 0.16, 0.3)
            else: add(buf, hat(rng, open_=(q == 14 and b % 4 == 3)), t, 0.2 if q % 4 == 0 else 0.13, 0.3)
        # 808 베이스: 킥 자리마다 근음, 가끔 옥타브 위에서 미끄러져 내려옴
        for j, kp in enumerate(kick_pat):
            t = t0 + kp * B
            if t >= tf: continue
            nxt = kick_pat[j + 1] * B if j + 1 < len(kick_pat) else BAR
            f = mtof(r - 12 if r - 12 >= 29 else r)
            add(buf, bass808(f, min(nxt - kp * B, tf - t), glide_from=f * 2 if (j == 2 and b % 2) else None), t, 0.62)
    add(buf, K, tf, 1.0)                                  # 마지막 킥
    add(buf, bass808(mtof(prog[0][0] - 12), 1.1), tf, 0.55)
    # 리버브(짧게) + 테이프 포화 + 끝 페이드
    L = int(1.2 * SR); ir = rng.standard_normal((L, 2)) * np.exp(-np.linspace(0, 8, L))[:, None]; ir[0] = 0
    wet = fftconvolve(buf, ir, axes=0)[:len(buf)]; wet /= np.abs(wet).max() + 1e-9
    mix = buf / (np.abs(buf).max() + 1e-9) * 0.9 + wet * 0.12
    mix = np.tanh(mix * 1.4) / np.tanh(1.4)
    mix = mix[:int(dur * SR)]
    f = int(1.2 * SR); mix[-f:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, f)))[:, None]
    mix[:200] *= np.linspace(0, 1, 200)[:, None]
    mix = mix / np.abs(mix).max() * 0.89
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    return len(mix) / SR

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--dur', type=float, default=15.0); ap.add_argument('--bpm', type=float, default=92)
    ap.add_argument('--sf', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
    print('길이', render(a.dur, a.bpm, a.sf, a.out))
