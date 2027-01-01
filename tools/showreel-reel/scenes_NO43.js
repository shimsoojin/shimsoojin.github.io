/* NO.43 v4 Tesla Optimus Gen 3 — "줄 없는 경기": 포인트는 축구가 아니라 '조종하는 사람이 없다' (다크 · ROBOT)
   전 장면 세로 풀화면(assets/full), 장면마다 카메라 움직임을 바꾼다: 푸시인 / 글자 전환 / 슬로 펀치 줌 / 풀백+정지. 흑백 금지 */
const { ease, prog, win, kf, spring, clamp, lerp, rand, noise, split, stagger, css, h, s, cue } = REEL;
const DUR = 17.7;
REEL.config({ duration: DUR, fps: 30, width: 1080, height: 1920, audio: null });
const BG = '#0A0A0A', OR = '#F5A243', Y = '#FFE76A';
const M = 88;
const B = [0, 5.45, 10.3, 13.1, DUR];   // 장면 경계 = Soojin 목소리 문장 시작 직전
const WIPE = 2.45;            // 장면 2 안에서 글자가 '이번엔'으로 바뀌는 시각(목소리 '이번엔'에 맞춘다)
const NF = { S1: 164, S2: 146, S3: 84, S4: 101 };
const seq = (dir, n) => Array.from({ length: n }, (_, i) => REEL.img(`../assets/full30/${dir}/${String(i + 1).padStart(4, '0')}.jpg`));
const st = document.createElement('style');
st.textContent = `#stage{background:${BG};color:#fff;font-family:Pretendard,sans-serif;letter-spacing:-0.02em} #stage *{box-sizing:border-box}
.k{font-weight:700;color:rgba(255,255,255,.88);font-size:26px;letter-spacing:.1em;text-shadow:0 1px 8px rgba(0,0,0,.35)}
.tt{position:absolute;left:${M}px;right:${M}px;top:292px;font-size:88px;font-weight:850;line-height:1.14;letter-spacing:-0.045em;text-shadow:0 2px 24px rgba(0,0,0,.35)}
.kk{position:absolute;left:${M}px;right:${M}px;top:244px;font-size:32px;font-weight:700;color:rgba(255,255,255,.92);text-shadow:0 1px 10px rgba(0,0,0,.4)}`;
document.head.appendChild(st);
const YS = (t) => `<span class="y" style="color:${Y};display:inline-block">${t}</span>`;
function chrome(el, page) {
  const top = h('div', 'a', el); css(top, { left: M + 'px', right: M + 'px', top: '120px', display: 'flex', justifyContent: 'space-between' });
  top.innerHTML = `<span class="k">NOT A ROBOT —— NO. 43 · <b style="color:${OR}">ROBOT</b></span><span class="k">0${page} / 04</span>`;
  const ft = h('div', 'a', el); css(ft, { left: M + 'px', top: '162px', fontSize: '22px', fontWeight: 600, color: 'rgba(255,255,255,.72)', textShadow: '0 1px 8px rgba(0,0,0,.4)' }); ft.textContent = 'Video · Tesla';
}
function rise(e, lt, t0, d = 24) { const p = prog(lt, t0, 0.45, ease.snap); css(e, { opacity: p, transform: `translateY(${(1 - p) * d}px)` }); }
function pop(root, lt, at) { const y = root.querySelector('.y'); if (y) y.style.transform = `scale(${1 + 0.12 * Math.max(0, 1 - Math.abs(lt - at) / 0.22)})`; }
/* 공통 판: 풀화면 캔버스 + 위(글자용)·아래(자막용) 그라데이션 */
function plate(el) {
  const cv = h('canvas', 'full', el); cv.width = 1080; cv.height = 1920; css(cv, { width: '1080px', height: '1920px' });
  const g1 = h('div', 'a', el); css(g1, { left: 0, right: 0, top: 0, height: '760px', background: 'linear-gradient(rgba(0,0,0,.66) 0%, rgba(0,0,0,.42) 45%, rgba(0,0,0,0) 100%)' });
  const g2 = h('div', 'a', el); css(g2, { left: 0, right: 0, top: '1340px', height: '580px', background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.42))' });
  return cv.getContext('2d');
}
/* 실제 속도 프레임 한 장(블렌딩 없음 → 잔상 없음). z = 확대, fx/fy = 확대 중심(0~1) */
function draw(c, f, lt, rate, z, fx = 0.5, fy = 0.5) {
  const n = f.length, i = clamp(Math.floor(lt * 30 * rate + 1e-4), 0, n - 1);
  const cw = 1080 / z, ch = 1920 / z, sx = (1080 - cw) * fx, sy = (1920 - ch) * fy;
  c.drawImage(f[i], sx, sy, cw, ch, 0, 0, 1080, 1920);
}
const punch = (lt) => 1 + 0.05 * (1 - prog(lt, 0, 0.3, ease.snap));   // 컷 직후 살짝 튀는 확대

/* ① 훅: 느린 푸시인. 첫 프레임부터 글자가 다 보인다 */
REEL.scene({ id: 's1', start: 0, end: B[1] - 0.5 / 30,
  setup(el) { this.f = seq('S1', NF.S1); this.c = plate(el);
    this.k = h('div', 'kk', el); this.k.innerHTML = `오늘의 로봇 NO.43 · <span style="color:${OR}">Tesla Optimus Gen 3</span>`;
    this.t = h('div', 'tt', el); this.t.innerHTML = `축구보다 중요한 건<br>조종하는 사람이 ${YS('없다')}`; chrome(el, 1); },
  render(lt) { draw(this.c, this.f, lt, 1, lerp(1.0, 1.08, lt / B[1]), 0.5, 0.62); pop(this.t, lt, 0.9); } });

/* ② 컬러 그대로. 글자만 '2024년엔' → '이번엔'으로 밀려 올라가며 바뀐다 (흑백 금지 — 사용자 1/1) */
REEL.scene({ id: 's2', start: B[1] - 0.5 / 30, end: B[2] - 0.5 / 30,
  setup(el) { this.f = seq('S2', NF.S2); this.c = plate(el);
    this.k1 = h('div', 'kk', el); this.k1.textContent = '2024년 10월 · We, Robot 행사';
    this.t1 = h('div', 'tt', el); this.t1.innerHTML = `그땐<br>사람이 원격으로 도왔다`;
    this.k2 = h('div', 'kk', el); this.k2.textContent = '2026년 12월 · Optimus Gen 3';
    this.t2 = h('div', 'tt', el); this.t2.innerHTML = `이번엔<br>카메라와 로봇 ${YS('칩')}만`; chrome(el, 2); },
  render(lt) {
    draw(this.c, this.f, lt, 1, punch(lt) * lerp(1.0, 1.05, lt / (B[2] - B[1])), 0.5, 0.6);
    const o = prog(lt, WIPE, 0.22, ease.inOut), inn = prog(lt, WIPE + 0.1, 0.4, ease.snap);
    const a1 = prog(lt, 0, 0.4, ease.snap) * (1 - o);
    css(this.k1, { opacity: a1, transform: `translateY(${-40 * o}px)` }); css(this.t1, { opacity: a1, transform: `translateY(${-60 * o + (1 - prog(lt, 0, .4, ease.snap)) * 18}px)` });
    css(this.k2, { opacity: inn, transform: `translateY(${(1 - inn) * 30}px)` }); css(this.t2, { opacity: inn, transform: `translateY(${(1 - inn) * 50}px)` });
    pop(this.t2, lt, WIPE + 0.7);
  } });

/* ③ 슛 순간 발쪽으로 펀치 줌 */
REEL.scene({ id: 's3', start: B[2] - 0.5 / 30, end: B[3] - 0.5 / 30,
  setup(el) { this.f = seq('S3', NF.S3); this.c = plate(el);
    this.k = h('div', 'kk', el); this.k.textContent = '이번 주 · 1X NEO도';
    this.t = h('div', 'tt', el); this.t.innerHTML = `원격 조종을<br>기본에서 ${YS('뺐다')}`; chrome(el, 3); },
  render(lt) {
    const zz = lerp(1.0, 1.12, prog(lt, 1.2, 1.0, ease.inOut));
    draw(this.c, this.f, lt, 1, punch(lt) * zz, 0.5, lerp(0.6, 0.7, prog(lt, 1.2, 1.0, ease.inOut)));
    rise(this.k, lt, 0.05, 8); rise(this.t, lt, 0.0, 18); pop(this.t, lt, 0.8);
  } });

/* ④ 천천히 빠지는 카메라 → 마지막 0.6초 정지 + 펀치라인 */
REEL.scene({ id: 's4', start: B[3] - 0.5 / 30, end: DUR,
  setup(el) { this.f = seq('S4', NF.S4); this.c = plate(el);
    this.k = h('div', 'kk', el); this.k.textContent = 'Tesla 공개 영상 · 무편집 3분 경기';
    this.t = h('div', 'tt', el); this.t.innerHTML = `뒤에 사람이 없어야<br>곁에 ${YS('둔다')}`;
    this.fn = h('div', 'a', el); css(this.fn, { left: M + 'px', right: M + 'px', top: '1404px', fontSize: '26px', fontWeight: 600, color: 'rgba(255,255,255,.78)', textShadow: '0 1px 8px rgba(0,0,0,.5)' });
    this.fn.textContent = '원격 조종 없음은 테슬라 주장 · 독립 검증 전'; chrome(el, 4); },
  render(lt) {
    const L = DUR - B[3], tt = Math.min(lt, L - 0.6);
    draw(this.c, this.f, tt, 1, punch(lt) * lerp(1.14, 1.0, prog(lt, 0, L - 0.6, ease.out)), 0.5, 0.6);
    rise(this.k, lt, 0.05, 8); rise(this.t, lt, 0.0, 18); pop(this.t, lt, 0.9); rise(this.fn, lt, 0.9, 8);
  } });

const SUBS = [   // 대본 기준 자막(실제 읽은 말과 다르면 고친다)
  [0.30, 1.97, '테슬라 옵티머스 축구,'],
  [2.12, 5.31, '포인트는 공이 아니라<br>원격 조종이 없다는 거예요.'],
  [5.56, 7.78, '2년 전엔 사람이 원격으로 도왔는데,'],
  [7.95, 10.15, '이번엔 카메라와 자기 칩만 썼대요.'],
  [10.40, 12.94, '이번 주 1X NEO도 원격을 뺐어요.'],
  [13.19, 14.65, '조종하는 사람이 없어야,'],
  [14.82, 17.06, '로봇을 사람 곁에 믿고 둘 수 있어요.'],
];
REEL.scene({ id: 'subs', start: 0, end: DUR,
  setup(el) {
    this.box = h('div', 'a', el); css(this.box, { left: 0, right: 0, top: '1480px', display: 'flex', justifyContent: 'center' });
    this.sp = h('div', '', this.box); css(this.sp, { background: 'rgba(17,17,17,.72)', color: '#fff', fontSize: '38px', fontWeight: 720, lineHeight: 1.36, padding: '16px 34px', borderRadius: '36px', textAlign: 'center', maxWidth: '944px' });
    this.fade = h('div', 'full', el); css(this.fade, { background: BG, opacity: 0 });
  },
  render(lt) {
    let on = null; for (const x of SUBS) if (lt >= x[0] - 0.05 && lt <= x[1] + 0.1) on = x;
    if (on) { if (this.sp.innerHTML !== on[2]) this.sp.innerHTML = on[2]; css(this.box, { opacity: clamp((lt - on[0] + 0.05) / 0.12, 0, 1) * clamp((on[1] + 0.1 - lt) / 0.1, 0, 1) }); }
    else css(this.box, { opacity: 0 });
    css(this.fade, { opacity: prog(lt, DUR - 0.3, 0.3, ease.linear) });
  } });
