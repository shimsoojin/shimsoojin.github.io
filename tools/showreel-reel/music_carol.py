"""@notarobotsf 릴스 음악 — 잔잔한 캐롤 (12/31 NO.42 사용자 요청: "배경 음악은 크리스마스 잔잔한 캐롤로").

곡: 고요한 밤(Stille Nacht, Franz Gruber 1818, 퍼블릭 도메인). 오르골 + 첼레스타 멜로디, 로즈 왈츠 반주,
업라이트 베이스(근음·5도), 따뜻한 패드, 아주 옅은 징글벨. 3/4박, C장조.
구성: "고요한 밤, 거룩한 밤"(4마디) → "잠든 아기 고이 쉬네"의 끝 구절(2마디) → 으뜸화음 + 리버브 꼬리.

사용:
  python3 music_carol.py --dur 15.0 --pings 3.6,7.4,11.2 --sf gu/GeneralUser-GS.sf2 --out music.wav
"""
import argparse, wave
import numpy as np
import tinysoundfont
from scipy.signal import butter, lfilter, fftconvolve

# (음, 박) — C5 = 72
MEL = [[(67, 1.5), (69, .5), (67, 1)], [(64, 3)], [(67, 1.5), (69, .5), (67, 1)], [(64, 3)],
       [(72, 1.5), (67, .5), (64, 1)], [(67, 1.5), (65, .5), (62, 1)], [(60, 3)]]
# 마디별 (베이스 근음, 위 보이싱) — 코드 안 음만
CH = [(48, [64, 67, 71, 74]), (48, [64, 67, 71]), (41, [64, 67, 69, 72]), (45, [64, 67, 72]),
      (48, [64, 67, 72]), (43, [62, 65, 71]), (48, [64, 67, 71, 74])]


def render(dur, pings, sf_path, out, bpm=80, seed=7):
    SR = 44100; Bt = 60 / bpm; BAR = 3 * Bt
    s = tinysoundfont.Synth(samplerate=SR, gain=-4); sf = s.sfload(sf_path)
    for ch, prog in ((0, 4), (1, 32), (2, 10), (3, 89), (4, 8), (5, 8)):
        s.program_select(ch, sf, 0, prog)
    s.program_select(9, sf, 128, 0, True)
    ev = []
    def note(t, ch, k, v, d):
        if t < dur: ev.append((t, 1, ch, k, v)); ev.append((min(t + d, dur), 0, ch, k, 0))
    nb = len(MEL)
    for i in range(nb):
        t0 = i * BAR; bass, vo = CH[i]; last = i == nb - 1
        # 패드
        for k in vo[:3]: note(t0, 3, k - 12, 26, BAR * (2.2 if last else 1.0))
        # 베이스: 1박 근음, 3박 5도(마지막 마디는 근음만 길게)
        note(t0, 1, bass - 12 if bass > 45 else bass, 80, (dur - t0) if last else 1.6 * Bt)
        if not last: note(t0 + 2 * Bt, 1, (bass - 12 if bass > 45 else bass) + 7, 58, 0.8 * Bt)
        # 로즈 왈츠: 2·3박 (마지막 마디는 펼친 화음)
        if last:
            for j, k in enumerate(vo + [vo[0] + 12]): note(t0 + j * 0.06, 0, k, 58, dur - t0)
        else:
            for b in (1, 2):
                for j, k in enumerate(vo): note(t0 + b * Bt + j * 0.01, 0, k, 40 if b == 1 else 34, 0.75 * Bt)
        # 멜로디: 오르골(한 옥타브 위) + 첼레스타(같은 음, 작게)
        tt = t0
        for k, ln in MEL[i]:
            note(tt + 0.01, 2, k + 12, 74, ln * Bt * (1.6 if last else 1.0))
            note(tt, 4, k, 38, ln * Bt * 0.95)
            tt += ln * Bt
        # 징글벨(아주 옅게): 2·3박
        if not last:
            for b in (1, 2): note(t0 + b * Bt, 9, 83, 26, 0.2)
    tf = (nb - 1) * BAR
    for j, k in enumerate([84, 79, 76, 72, 67]): note(tf + 0.5 + j * 0.2, 5, k, 34, 1.4)   # 마지막 반짝임(으뜸화음 하강)
    for pt in pings:                                                                     # 장면 전환 핑: 그 마디 코드 음
        bi = min(int(pt // BAR), nb - 1); note(pt, 5, CH[bi][1][1] + 12, 44, 0.9)
    ev.sort(key=lambda e: (e[0], e[1]))
    n = int((dur + 0.05) * SR); buf = np.zeros((n, 2), np.float32); pos = 0
    for e in ev + [(dur + 0.05, 2, 0, 0, 0)]:
        tgt = min(n, int(e[0] * SR))
        if tgt > pos:
            a = np.frombuffer(s.generate(tgt - pos), dtype=np.float32).reshape(-1, 2); buf[pos:pos + len(a)] = a; pos = tgt
        if e[1] == 1: s.noteon(e[2], e[3], e[4])
        elif e[1] == 0: s.noteoff(e[2], e[3])
    buf = buf[:int(dur * SR)]
    rng = np.random.default_rng(seed)
    L = int(2.4 * SR); ir = rng.standard_normal((L, 2)) * np.exp(-np.linspace(0, 6, L))[:, None]; ir[0] = 0
    wet = fftconvolve(buf, ir, axes=0)[:len(buf)]; wet /= np.abs(wet).max() + 1e-9
    buf = buf / (np.abs(buf).max() + 1e-9)
    mix = buf * 0.78 + wet * 0.26
    bb, aa = butter(2, 7000 / (SR / 2)); mix = lfilter(bb, aa, mix, axis=0)
    tex = rng.standard_normal(mix.shape) * 0.0018                       # 아주 옅은 테이프 히스
    bh, ah = butter(1, 2000 / (SR / 2), 'high'); mix = mix + lfilter(bh, ah, tex, axis=0)
    mix = np.tanh(mix * 1.2) / np.tanh(1.2)
    f = int(1.5 * SR); mix[-f:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, f)))[:, None]
    mix[:300] *= np.linspace(0, 1, 300)[:, None]
    mix = mix / np.abs(mix).max() * 0.89
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    return len(mix) / SR


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--dur', type=float, default=15.0); ap.add_argument('--pings', default='')
    ap.add_argument('--bpm', type=float, default=80)
    ap.add_argument('--sf', default='gu/GeneralUser-GS.sf2'); ap.add_argument('--out', default='music.wav')
    a = ap.parse_args()
    pings = [float(x) for x in a.pings.split(',') if x]
    print('고요한 밤 · 오르골 왈츠', a.bpm, 'BPM · 길이', render(a.dur, pings, a.sf, a.out, a.bpm))
