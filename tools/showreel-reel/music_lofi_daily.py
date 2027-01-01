"""@notarobotsf 릴스 음악 — 매일 다른 로파이 (12/3 사용자 요청: "배경음악이 항상 같으니까 단조로워. 매일 다르게").

사용:
  python3 music_lofi_daily.py --no 30 --dur 15.0 --pings 3.2,6.6,10.4 --sf gu/GeneralUser-GS.sf2 --out music.wav
  python3 music_lofi_daily.py --list            # 프리셋 목록
  python3 music_lofi_daily.py --preset 3 ...    # 번호 대신 프리셋 직접 지정

규칙(스타일 가이드 8장 유지):
- 프리셋은 릴스 번호(NO) % 7 로 돌아간다 → 이어지는 7개 릴스가 모두 다른 곡이다.
- 베이스는 근음·5도·옥타브만, 멜로디·아르페지오·벨·장면 전환 핑은 그 마디 코드 안 음만(11/23 "노래 이상해" 교훈).
- 엔딩: 스네어 필 → 으뜸화음 → 리버브 꼬리 + 1.5초 코사인 페이드. 룸 리버브, 6.5kHz 로우패스, 옅은 질감, tanh 새츄레이션.
"""
import argparse, wave
import numpy as np
import tinysoundfont
from scipy.signal import butter, lfilter, fftconvolve

NOTE = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
# 코드 구성음(근음 기준 반음). 보이싱·멜로디는 여기 있는 음만 쓴다.
QUAL = {
    'maj7': [4, 7, 11], 'maj9': [4, 7, 11, 14], 'm7': [3, 7, 10], 'm9': [3, 7, 10, 14],
    '13': [4, 10, 14, 21], '9': [4, 7, 10, 14], 'm11': [3, 7, 10, 17], '6/9': [4, 7, 9, 14],
}

PRESETS = [
    dict(name='로즈 · 비 오는 창가', bpm=84, prog=[('F', 'maj9'), ('E', 'm7'), ('D', 'm9'), ('C', 'maj9')],
         keys=4, lead=9, lead_style='motif', pad=89, bass=33, drums='boombap', texture='rain'),
    dict(name='나일론 기타 · 해 질 녘', bpm=80, prog=[('D', 'maj9'), ('B', 'm9'), ('G', 'maj7'), ('A', '13')],
         keys=24, lead=73, lead_style='motif', pad=89, bass=32, drums='halftime', texture='vinyl', keys_style='arp'),
    dict(name='칼림바 · 아침 커피', bpm=88, prog=[('Eb', 'maj7'), ('C', 'm9'), ('Ab', 'maj9'), ('Bb', '13')],
         keys=4, lead=108, lead_style='arp', pad=88, bass=33, drums='sparse', texture='vinyl'),
    dict(name='재즈 피아노 · 동네 카페', bpm=82, prog=[('A', 'm9'), ('D', '13'), ('G', 'maj9'), ('C', 'maj7')],
         keys=0, lead=11, lead_style='motif', pad=89, bass=32, drums='brush', texture='vinyl'),
    dict(name='비브라폰 · 밤거리', bpm=86, prog=[('C', 'maj9'), ('A', 'm9'), ('D', 'm9'), ('G', '13')],
         keys=4, lead=11, lead_style='motif', pad=89, bass=33, drums='boombap', texture='vinyl'),
    dict(name='테이프 신스 · 퇴근길', bpm=90, prog=[('Bb', 'maj9'), ('G', 'm9'), ('Eb', 'maj9'), ('F', '9')],
         keys=5, lead=98, lead_style='motif', pad=90, bass=38, drums='boombap', texture='tape'),
    dict(name='뮤직박스 · 첫눈', bpm=78, prog=[('G', 'maj9'), ('E', 'm9'), ('C', 'maj9'), ('D', '6/9')],
         keys=4, lead=10, lead_style='arp', pad=91, bass=32, drums='sparse', texture='rain'),
]


def chord(root, q, base=48):
    r = base + NOTE[root]
    if r > base + 7: r -= 12           # 근음이 너무 높지 않게(C3~G3 근처)
    tones = QUAL[q]
    voicing = [r + 12 + (t % 12) for t in tones]   # 근음 없이 위로 쌓는다(코드 안 음)
    voicing = sorted(v if v >= r + 15 else v + 12 for v in voicing)
    mel = sorted({60 + ((r + t) % 12) + 12 * k for t in [0] + tones for k in (1, 2)})
    mel = [m for m in mel if 72 <= m <= 88]
    return r, voicing, mel


def render(p, dur, pings, sf_path, out, seed=3):
    SR = 44100; B = 60 / p['bpm']; BAR = 4 * B
    s = tinysoundfont.Synth(samplerate=SR, gain=-4); sf = s.sfload(sf_path)
    # ch0 keys, ch1 bass, ch2 lead, ch3 pad, ch4 ping(vibes), ch9 drums
    for ch, prog in ((0, p['keys']), (1, p['bass']), (2, p['lead']), (3, p['pad']), (4, 11)):
        s.program_select(ch, sf, 0, prog)
    s.program_select(9, sf, 128, 0, True)
    ev = []
    def note(t, ch, k, v, d):
        if t < dur: ev.append((t, 1, ch, k, v)); ev.append((min(t + d, dur), 0, ch, k, 0))
    nb = max(2, int((dur - 1.2) // BAR))          # 본 마디 수(그루브를 끝 1.2~3.9초 전까지 이어감, 1/1 사용자 "노래가 중간에 끊기잖아"), 그다음 마지막 화음
    C = [chord(r, q) for r, q in p['prog']]
    rng = np.random.default_rng(seed)
    for i in range(nb):
        r, vo, mel = C[i % len(C)]; t = i * BAR
        note(t, 3, vo[0], 30, BAR); [note(t, 3, k, 24, BAR) for k in vo[1:3]]
        if p.get('keys_style') == 'arp':          # 기타·건반 아르페지오(8분)
            seq = vo + vo[::-1][1:-1]
            for j in range(8): note(t + j * B / 2 + (0.03 if j % 2 else 0), 0, seq[j % len(seq)], 58 if j % 2 == 0 else 46, B * 0.9)
        else:                                      # 스트럼 컴핑
            for st, ln, v in ((0, 1.4, 60), (1.5, 0.4, 44), (2, 1.4, 56), (3.5, 0.4, 42)):
                for j, k in enumerate(vo): note(t + st * B + j * 0.012, 0, k, v, ln * B)
        for st, iv, v, ln in ((0, 0, 92, 1.2), (1.75, 0, 68, 0.25), (2, 7, 84, 0.9), (3, 12, 72, 0.45), (3.5, 7, 68, 0.4)):
            note(t + st * B, 1, r - 12 + iv, v, ln * B)      # 근음·5도·옥타브만
        if p['lead_style'] == 'arp':
            for j in range(8):
                if j in (3, 7) and i % 2: continue
                note(t + j * B / 2, 2, mel[(j * 2 + i) % len(mel)], 44, B * 0.6)
        else:
            picks = [mel[(i + k * 2) % len(mel)] for k in range(4)]
            for st, k in zip((0.5, 1.5, 2.5, 3.25), picks): note(t + st * B, 2, k, 42, 0.6 * B)
    # 마지막 화음(첫 코드 = 으뜸)
    tf = nb * BAR; r, vo, mel = C[0]
    note(tf, 3, vo[0], 40, dur - tf); [note(tf, 3, k, 32, dur - tf) for k in vo[1:]]
    for j, k in enumerate(vo + [vo[0] + 12]): note(tf + j * 0.03, 0, k, 70, dur - tf)
    note(tf, 1, r - 12, 92, 2.5)
    for j, k in enumerate(sorted(mel, reverse=True)[:6]): note(tf + 0.25 + j * 0.17, 2, k, 40, 1.6)
    # 드럼
    for i in range(16 * nb):
        t = i * B / 4 + (0.045 if i % 2 else 0); q = i % 16; bar = i // 16; d = p['drums']
        if d == 'boombap':
            if q in (0, 7, 10): note(t, 9, 36, 104 if q == 0 else 80, 0.1)
            if q in (4, 12): note(t, 9, 38, 56, 0.1); note(t, 9, 37, 50, 0.1)
            if q % 2 == 0: note(t, 9, 42, 50 if q % 4 == 0 else 36, 0.05)
        elif d == 'halftime':
            if q in (0, 11): note(t, 9, 36, 100 if q == 0 else 74, 0.1)
            if q == 8: note(t, 9, 38, 60, 0.1); note(t, 9, 37, 48, 0.1)
            if q % 2 == 0: note(t, 9, 42, 44 if q % 4 == 0 else 32, 0.05)
        elif d == 'brush':
            if q in (0, 10): note(t, 9, 36, 72, 0.1)
            if q in (4, 12): note(t, 9, 37, 58, 0.1)
            if q % 2 == 0: note(t, 9, 51, 40 if q % 4 == 0 else 30, 0.2)
        else:  # sparse
            if q in (0, 10): note(t, 9, 36, 88, 0.1)
            if q == 12: note(t, 9, 37, 54, 0.1)
            if q % 2 == 0: note(t, 9, 70, 34 if q % 4 == 0 else 26, 0.05)
        if bar == nb - 1 and q >= 12: note(t, 9, 38, 38 + (q - 12) * 12, 0.08)   # 필
    note(tf, 9, 49, 42, 1.0); note(tf, 9, 36, 98, 0.1)
    # 장면 전환 핑: 그 시각 코드의 구성음 하나
    for pt in pings:
        bi = min(int(pt // BAR), nb - 1); _, vo2, mel2 = C[bi % len(C)] if pt < tf else C[0]
        note(pt, 4, mel2[len(mel2) // 2], 50, 0.9)
    ev.sort(key=lambda e: (e[0], e[1]))
    n = int((dur + 0.05) * SR); buf = np.zeros((n, 2), np.float32); pos = 0
    for e in ev + [(dur + 0.05, 2, 0, 0, 0)]:
        tgt = min(n, int(e[0] * SR))
        if tgt > pos:
            a = np.frombuffer(s.generate(tgt - pos), dtype=np.float32).reshape(-1, 2); buf[pos:pos + len(a)] = a; pos = tgt
        if e[1] == 1: s.noteon(e[2], e[3], e[4])
        elif e[1] == 0: s.noteoff(e[2], e[3])
    buf = buf[:int(dur * SR)]
    L = int(1.6 * SR); ir = rng.standard_normal((L, 2)) * np.exp(-np.linspace(0, 7, L))[:, None]; ir[0] = 0
    wet = fftconvolve(buf, ir, axes=0)[:len(buf)]; wet /= np.abs(wet).max() + 1e-9
    buf = buf / (np.abs(buf).max() + 1e-9)
    mix = buf * 0.82 + wet * 0.2
    cut = 5200 if p['texture'] == 'tape' else 6500
    bb, aa = butter(2, cut / (SR / 2)); mix = lfilter(bb, aa, mix, axis=0)
    tex = np.zeros_like(mix)
    if p['texture'] == 'vinyl':
        idx = rng.integers(0, len(mix), int(dur * 14)); tex[idx] = rng.uniform(-1, 1, (len(idx), 2)) * 0.05
        tex += rng.standard_normal(mix.shape) * 0.0025
        bh, ah = butter(1, 1500 / (SR / 2), 'high'); tex = lfilter(bh, ah, tex, axis=0)
    elif p['texture'] == 'rain':
        nz = rng.standard_normal(mix.shape) * 0.012
        bl, al = butter(2, [900 / (SR / 2), 5000 / (SR / 2)], 'band'); tex = lfilter(bl, al, nz, axis=0)
        idx = rng.integers(0, len(mix), int(dur * 40)); tex[idx] += rng.uniform(-1, 1, (len(idx), 2)) * 0.02
    else:  # tape: 느린 음량 흔들림 + 히스
        tt = np.arange(len(mix)) / SR
        mix *= (1 + 0.025 * np.sin(2 * np.pi * 0.6 * tt))[:, None]
        tex = rng.standard_normal(mix.shape) * 0.003
    mix = mix + tex
    mix = np.tanh(mix * 1.3) / np.tanh(1.3)
    f = int(1.5 * SR); mix[-f:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, f)))[:, None]
    mix[:300] *= np.linspace(0, 1, 300)[:, None]
    mix = mix / np.abs(mix).max() * 0.89
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    return len(mix) / SR


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--no', type=int); ap.add_argument('--preset', type=int)
    ap.add_argument('--dur', type=float, default=15.0); ap.add_argument('--pings', default='')
    ap.add_argument('--sf', default='gu/GeneralUser-GS.sf2'); ap.add_argument('--out', default='music.wav')
    ap.add_argument('--list', action='store_true')
    a = ap.parse_args()
    if a.list:
        for i, p in enumerate(PRESETS): print(i, p['name'], f"{p['bpm']}BPM", ' – '.join(r + q for r, q in p['prog']))
        raise SystemExit
    k = a.preset if a.preset is not None else (a.no % len(PRESETS))
    p = PRESETS[k]
    pings = [float(x) for x in a.pings.split(',') if x]
    print(f'프리셋 {k}: {p["name"]} · {p["bpm"]}BPM · {" – ".join(r + q for r, q in p["prog"])}')
    print('길이', render(p, a.dur, pings, a.sf, a.out))
