"""@notarobotsf 릴스 음악 — 재즈힙합 (12/8 사용자 요청: "Nujabes, DJ Shota 느낌으로 배경음악은 앞으로 깔아줘").

분위기만 참고한 오리지널 작곡(특정 곡 멜로디·코드 진행 인용 금지).
요소: 어쿠스틱 피아노 루트리스 9th/13th 보이싱 + 짧은 하강 릭, 업라이트 베이스, 플루트/색소폰 짧은 모티프,
      부드러운 스트링 패드, 스윙 강한 붐뱁(무거운 킥·림 섞인 스네어·흔들리는 햇), 바이닐 크래클, 테이프 따뜻함.
매일 단조롭지 않게(12/3 요청) 변형 5개가 NO % 5 로 돈다(키·진행·리드 악기·템포가 다름).

사용:
  python3 music_jazzhop.py --no 32 --dur 14.4 --pings 3.4,6.9,10.4 --sf gu/GeneralUser-GS.sf2 --out music.wav
규칙(스타일 가이드 8장 유지): 베이스는 근음·5도·옥타브(+경과음 없음), 멜로디·릭·핑은 그 마디 코드 안 음만.
엔딩: 스네어 필 → 으뜸화음 → 리버브 꼬리 + 1.5초 코사인 페이드.
"""
import argparse, wave
import numpy as np
import tinysoundfont
from scipy.signal import butter, lfilter, fftconvolve

NOTE = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
QUAL = {'maj9': [4, 7, 11, 14], 'm9': [3, 7, 10, 14], '13': [4, 10, 14, 21], 'm11': [3, 7, 10, 17], '9': [4, 7, 10, 14]}

VARIANTS = [
    dict(name='재즈힙합 · 피아노와 플루트', bpm=86, prog=[('D', 'm9'), ('G', '13'), ('C', 'maj9'), ('A', 'm9')], lead=73),
    dict(name='재즈힙합 · 밤 피아노와 색소폰', bpm=84, prog=[('F', 'maj9'), ('E', 'm9'), ('D', 'm9'), ('C', 'maj9')], lead=66),
    dict(name='재즈힙합 · 비 오는 피아노', bpm=88, prog=[('Eb', 'maj9'), ('D', 'm11'), ('C', 'm9'), ('F', '13')], lead=73),
    dict(name='재즈힙합 · 트럼펫 뮤트', bpm=85, prog=[('A', 'm9'), ('D', '13'), ('G', 'maj9'), ('E', 'm9')], lead=59),
    dict(name='재즈힙합 · 새벽 기타와 플루트', bpm=87, prog=[('G', 'maj9'), ('F', 'maj9'), ('E', 'm9'), ('A', 'm11')], lead=73),
]


def chord(root, q, base=45):
    r = base + NOTE[root]
    if r > base + 6: r -= 12
    tones = QUAL[q]
    vo = sorted({57 + ((r + t - 57) % 12) for t in tones})      # 루트리스, A3 위로
    mel = sorted({60 + ((r + t) % 12) + 12 * k for t in [0] + tones for k in (1,)})
    mel = [m for m in mel if 72 <= m <= 86]
    return r, vo, mel


def render(p, dur, pings, sf_path, out, seed=7):
    SR = 44100; B = 60 / p['bpm']; BAR = 4 * B; SW = 0.06            # 강한 스윙
    s = tinysoundfont.Synth(samplerate=SR, gain=-4); sf = s.sfload(sf_path)
    for ch, prog in ((0, 0), (1, 32), (2, p['lead']), (3, 49), (4, 11)):
        s.program_select(ch, sf, 0, prog)
    s.program_select(9, sf, 128, 0, True)
    ev = []
    def note(t, ch, k, v, d):
        if 0 <= t < dur: ev.append((t, 1, ch, k, v)); ev.append((min(t + d, dur), 0, ch, k, 0))
    rng = np.random.default_rng(seed)
    nb = max(2, int((dur - 3.0) // BAR)); C = [chord(r, q) for r, q in p['prog']]
    for i in range(nb):
        r, vo, mel = C[i % len(C)]; t = i * BAR
        # 스트링 패드(아주 작게)
        for k in vo[:3]: note(t, 3, k + 12, 22, BAR)
        # 피아노 컴핑: 1박 길게, 2&·4 짧게(찍어 누르는 느낌), 사람 손처럼 살짝 흩뿌림
        for st, ln, v in ((0, 1.6, 62), (1.5 + SW / B, 0.35, 50), (3, 0.5, 54), (3.5 + SW / B, 0.4, 44)):
            for j, k in enumerate(vo): note(t + st * B + j * 0.018, 0, k, v - j * 2, ln * B)
        # 마디 끝 피아노 하강 릭(코드 안 음)
        lick = sorted(mel, reverse=True)[:4]
        for j, k in enumerate(lick): note(t + 2.0 * B + j * (B / 2) + (SW if j % 2 else 0), 0, k, 46, 0.45 * B)
        # 업라이트 베이스: 근음·5도·옥타브
        for st, iv, v, ln in ((0, 0, 96, 1.4), (1.5 + SW / B, 7, 72, 0.4), (2, 0, 86, 0.9), (3, 12, 74, 0.45), (3.5 + SW / B, 7, 70, 0.4)):
            note(t + st * B, 1, r - 12 + iv, v, ln * B)
        # 리드 모티프: 2마디마다 짧게 숨 쉬듯(코드 안 음)
        if i % 2 == 0:
            ph = [mel[-2], mel[-3], mel[-1], mel[-3]] if len(mel) >= 3 else mel * 2
            for st, k, ln in zip((0.5, 1.0, 1.5 + SW / B, 2.5), ph, (0.45, 0.45, 0.9, 1.3)): note(t + st * B, 2, k, 50, ln * B)
        else:
            note(t + 1.0 * B, 2, mel[-2], 44, 0.9 * B); note(t + 2.0 * B, 2, mel[-4] if len(mel) > 3 else mel[0], 42, 1.6 * B)
    tf = nb * BAR; r, vo, mel = C[0] if C[0][1] else C[0]
    # 마지막: 첫 코드(으뜸) 길게 + 피아노 하강 아르페지오
    for k in vo: note(tf, 3, k + 12, 30, dur - tf)
    for j, k in enumerate(vo): note(tf + j * 0.04, 0, k, 66, dur - tf)
    note(tf, 1, r - 12, 94, 2.6)
    for j, k in enumerate(sorted(mel, reverse=True)): note(tf + 0.3 + j * 0.2, 0, k, 44, 1.8)
    note(tf + 0.15, 2, mel[-1], 40, 1.8)
    # 드럼: 무거운 붐뱁, 스윙 16분 햇
    for i in range(16 * nb):
        q = i % 16; bar = i // 16; t = i * B / 4 + (SW if i % 2 else 0) + rng.uniform(-0.006, 0.006)
        if q in (0, 6, 10): note(t, 9, 36, 108 if q == 0 else 84, 0.12)
        if q in (4, 12): note(t, 9, 38, 64, 0.12); note(t, 9, 37, 52, 0.1)
        if q == 15 and bar % 2: note(t, 9, 38, 34, 0.06)                 # 고스트
        if q % 2 == 0: note(t, 9, 42, 52 if q % 4 == 0 else 36, 0.05)
        elif rng.random() < 0.3: note(t, 9, 42, 24, 0.04)
        if bar == nb - 1 and q >= 12: note(t, 9, 38, 40 + (q - 12) * 12, 0.08)
    note(tf, 9, 49, 40, 1.0); note(tf, 9, 36, 100, 0.12)
    for pt in pings:
        bi = min(int(pt // BAR), nb - 1); mel2 = (C[bi % len(C)] if pt < tf else C[0])[2]
        note(pt, 4, mel2[len(mel2) // 2], 46, 0.9)
    ev.sort(key=lambda e: (e[0], e[1]))
    n = int((dur + 0.05) * SR); buf = np.zeros((n, 2), np.float32); pos = 0
    for e in ev + [(dur + 0.05, 2, 0, 0, 0)]:
        tgt = min(n, int(e[0] * SR))
        if tgt > pos:
            a = np.frombuffer(s.generate(tgt - pos), dtype=np.float32).reshape(-1, 2); buf[pos:pos + len(a)] = a; pos = tgt
        if e[1] == 1: s.noteon(e[2], e[3], e[4])
        elif e[1] == 0: s.noteoff(e[2], e[3])
    buf = buf[:int(dur * SR)]
    L = int(1.8 * SR); ir = rng.standard_normal((L, 2)) * np.exp(-np.linspace(0, 6.5, L))[:, None]; ir[0] = 0
    wet = fftconvolve(buf, ir, axes=0)[:len(buf)]; wet /= np.abs(wet).max() + 1e-9
    buf = buf / (np.abs(buf).max() + 1e-9)
    mix = buf * 0.8 + wet * 0.22
    bb, aa = butter(2, 6000 / (SR / 2)); mix = lfilter(bb, aa, mix, axis=0)
    bh, ah = butter(1, 45 / (SR / 2), 'high'); mix = lfilter(bh, ah, mix, axis=0)
    tex = np.zeros_like(mix)
    idx = rng.integers(0, len(mix), int(dur * 16)); tex[idx] = rng.uniform(-1, 1, (len(idx), 2)) * 0.05
    tex += rng.standard_normal(mix.shape) * 0.003
    bh2, ah2 = butter(1, 1500 / (SR / 2), 'high'); tex = lfilter(bh2, ah2, tex, axis=0)
    tt = np.arange(len(mix)) / SR
    mix = mix * (1 + 0.012 * np.sin(2 * np.pi * 0.5 * tt))[:, None] + tex     # 테이프 흔들림
    mix = np.tanh(mix * 1.35) / np.tanh(1.35)
    f = int(1.5 * SR); mix[-f:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, f)))[:, None]
    mix[:300] *= np.linspace(0, 1, 300)[:, None]
    mix = mix / np.abs(mix).max() * 0.89
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    return len(mix) / SR


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--no', type=int, default=0); ap.add_argument('--variant', type=int)
    ap.add_argument('--dur', type=float, default=15.0); ap.add_argument('--pings', default='')
    ap.add_argument('--sf', default='gu/GeneralUser-GS.sf2'); ap.add_argument('--out', default='music.wav')
    a = ap.parse_args()
    k = a.variant if a.variant is not None else a.no % len(VARIANTS); p = VARIANTS[k]
    print(f'변형 {k}: {p["name"]} · {p["bpm"]}BPM · {" – ".join(r + q for r, q in p["prog"])}')
    print('길이', render(p, a.dur, [float(x) for x in a.pings.split(',') if x], a.sf, a.out))
