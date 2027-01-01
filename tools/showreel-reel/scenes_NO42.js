/* NO.42 Tesla FSD v15 산타 모드 — 창밖은 비, 화면은 눈 (Soojin 직접 촬영 12/31) */
const { ease, prog, win, kf, spring, clamp, lerp, rand, noise, split, stagger, css, h, s, cue } = REEL;
const DUR = 16.3;
REEL.config({ duration: DUR, fps: 30, width: 1080, height: 1920, audio: null });

const V = '#7C5CE0', VL = '#F1ECFF', BG = '#F4F3F0', CARD = '#FFFFFF', LINE = '#E6E4DF', TX = '#141414', SUB = '#6B6B6B', Y = '#FFE76A', RED = '#D93D42', GR = '#1E8E50';
const M = 88;
const B = [0, 3.75, 7.7, 11.7, DUR];
const seq = (dir, n) => Array.from({ length: n }, (_, i) => REEL.img(`../assets/vid/${dir}/${String(i + 1).padStart(4, '0')}.jpg`));
const st = document.createElement('style');
st.textContent = `
#stage{background:${BG};color:${TX};font-family:Pretendard,sans-serif;letter-spacing:-0.02em}
#stage *{box-sizing:border-box}
.k{font-weight:700;color:${SUB};font-size:26px;letter-spacing:.1em}
.H{font-weight:800;font-size:68px;line-height:1.22;letter-spacing:-0.04em}
.cap{font-size:28px;color:${SUB};font-weight:600;line-height:1.45}
.bb{position:absolute;background:rgba(255,255,255,.97);color:#16121F;border-radius:40px;padding:20px 28px 22px;font-weight:700;font-size:36px;line-height:1.3;letter-spacing:-0.025em;
  box-shadow:0 2px 6px rgba(20,10,50,.08),0 18px 44px rgba(20,10,50,.28)}
.bb .tag{display:inline-flex;font-size:20px;font-weight:800;color:${V};background:${VL};border-radius:999px;padding:5px 13px;margin-bottom:10px;letter-spacing:.02em}
.chip{position:absolute;display:inline-flex;align-items:center;gap:8px;font-size:27px;font-weight:800;border-radius:999px;padding:9px 20px;white-space:nowrap}
`;
document.head.appendChild(st);
function chrome(el, page, credit, dark) {
  const c = dark ? 'rgba(255,255,255,.86)' : SUB;
  const top = h('div', 'a', el); css(top, { left: M + 'px', right: M + 'px', top: '120px', display: 'flex', justifyContent: 'space-between' });
  top.innerHTML = `<span class="k" style="color:${c}">NOT A ROBOT —— NO. 42 · <b style="color:${dark ? '#D6C9FF' : V}">BRAIN</b></span><span class="k" style="color:${c}">0${page} / 04</span>`;
  if (credit) { const ft = h('div', 'a', el); css(ft, { left: M + 'px', top: '162px', fontSize: '22px', fontWeight: 600, color: dark ? 'rgba(255,255,255,.7)' : '#8A8A8A' }); ft.textContent = credit; }
}
function rise(e, lt, t0, d = 24) { const p = prog(lt, t0, 0.5, ease.snap); css(e, { opacity: p, transform: `translateY(${(1 - p) * d}px)` }); }
function pop(e, lt, t0) { const sp = spring(lt, t0, 2.3, 0.55); css(e, { opacity: prog(lt, t0, 0.12), transform: `scale(${lerp(0.82, 1, clamp(sp, 0, 1.08))})` }); }
const card = (el, c) => { const d = h('div', 'a', el); css(d, Object.assign({ background: CARD, border: `1px solid ${LINE}`, borderRadius: '30px', boxShadow: '0 10px 28px rgba(20,10,50,.06)' }, c)); return d; };
function canvasAt(el, x, y, w, hh, r) {
  const wrap = h('div', 'a', el); css(wrap, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', borderRadius: (r || 0) + 'px', overflow: 'hidden' });
  const c = h('canvas', '', wrap); c.width = w * 2; c.height = hh * 2; css(c, { width: '100%', height: '100%', display: 'block' });
  return { wrap, g: c.getContext('2d'), w: w * 2, hh: hh * 2 };
}
/* 소스 사각형(sx,sy,sw,sh)을 캔버스 전체에, 가운데 기준 z배 확대 */
function blit(P, img, sx, sy, sw, sh, z = 1) { const w2 = sw / z, h2 = sh / z; P.g.drawImage(img, sx + (sw - w2) / 2, sy + (sh - h2) / 2, w2, h2, 0, 0, P.w, P.hh); }
const fr = (arr, lt, rate = 1, off = 0) => arr[clamp(Math.floor(lt * 30 * rate) + off, 0, arr.length - 1)];

/* 공통: 촬영본 풀블리드(1:1, 위로 dy만큼 올림) + 위 제목 */
function fullFrame(el, kicker, title, page) {
  const o = {};
  o.cv = h('canvas', 'full', el); o.cv.width = 1080; o.cv.height = 1920; o.g = o.cv.getContext('2d');
  const gr = h('div', 'full', el); css(gr, { background: 'linear-gradient(rgba(0,0,0,.74) 0%, rgba(0,0,0,.45) 12%, rgba(0,0,0,.12) 20%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 80%, rgba(0,0,0,.6) 86%, #000 92%)' });
  o.kick = h('div', 'a', el); css(o.kick, { left: M + 'px', top: '226px', fontSize: '30px', fontWeight: 700, color: 'rgba(255,255,255,.92)' }); o.kick.innerHTML = kicker;
  o.t = h('div', 'a', el); css(o.t, { left: M + 'px', right: M + 'px', top: '276px', fontSize: '84px', fontWeight: 850, lineHeight: 1.16, letterSpacing: '-0.045em', color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,.4)' }); o.t.innerHTML = title;
  chrome(el, page, '', true);
  return o;
}
function drawFull(o, img, lt, dur, dy = 300, z1 = 1.04) {
  const z = 1.1 * lerp(1.0, z1, lt / dur), g = o.g; g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.translate(540, 560); g.scale(z, z); g.translate(-540, -560); g.drawImage(img, 0, dy, 1080, 1920 - dy, 0, 0, 1080, 1920 - dy); g.restore();
}
function popY(o, lt, t0) { const y = o.t.querySelector('.y'); if (y) y.style.transform = `scale(${1 + 0.12 * Math.max(0, 1 - Math.abs(lt - t0) / 0.25)})`; }
const YS = `style="color:${Y};display:inline-block"`;

/* ① 창밖은 비, 화면은 눈 */
REEL.scene({ id: 's1', start: 0, end: B[1] - 0.5 / 30,
  setup(el) {
    this.f = seq('s1', 132);
    this.o = fullFrame(el, `오늘의 로봇 NO.42 · <span style="color:#D6C9FF">Tesla FSD v15 Santa Mode</span>`, `창밖은 비인데<br>테슬라 화면은 <span class="y" ${YS}>눈</span>`, 1);
    this.c1 = h('div', 'chip', el); css(this.c1, { right: M + 'px', top: '424px', background: 'rgba(20,20,20,.72)', color: '#fff' }); this.c1.textContent = '🌧 실제 창밖';
    this.c2 = h('div', 'chip', el); css(this.c2, { left: M + 'px', top: '520px', background: 'rgba(255,255,255,.94)', color: TX, boxShadow: '0 4px 14px rgba(0,0,0,.18)' }); this.c2.textContent = '❄️ 테슬라 화면';
  },
  render(lt) { drawFull(this.o, fr(this.f, lt), lt, 3.75); rise(this.o.kick, lt, 0, 8); rise(this.c1, lt, 0.35, 8); rise(this.c2, lt, 0.55, 8); popY(this.o, lt, 0.6); } });

/* ② AI가 다시 그려서, 날씨까지 바꾼다 */
REEL.scene({ id: 's2', start: B[1] - 0.5 / 30, end: B[2] - 0.5 / 30,
  setup(el) {
    this.f = seq('s2', 180);
    this.o = fullFrame(el, `<span style="color:#D6C9FF">FSD v15 Reality View</span> · 카메라 장면을 AI가 실시간으로`, `AI가 다시 그려서<br><span class="y" ${YS}>날씨까지</span> 바꾼다`, 2);
  },
  render(lt) { drawFull(this.o, fr(this.f, lt, 1, 15), lt, 3.8); rise(this.o.kick, lt, 0.1, 8); rise(this.o.t, lt, 0.0, 16); popY(this.o, lt, 0.8); } });

/* ③a 모퉁이에선 캔디 화살표 */
const B3 = 9.5;
REEL.scene({ id: 's3a', start: B[2] - 0.5 / 30, end: B3,
  setup(el) {
    this.f = seq('s3a', 180);
    this.o = fullFrame(el, `<span style="color:#D6C9FF">산타 모드</span> · 모퉁이 돌 때`, `빨강·초록<br><span class="y" ${YS}>캔디 화살표</span>`, 3);
  },
  render(lt) { drawFull(this.o, fr(this.f, lt, 1, 6), lt, 1.9, 230, 1.05); rise(this.o.kick, lt, 0.05, 8); rise(this.o.t, lt, 0.0, 16); popY(this.o, lt, 0.6); } });

/* ③b 깜빡이 켜면 루돌프가 반짝 — 썰매 가까이 */
REEL.scene({ id: 's3b', start: B3, end: B[3] - 0.5 / 30,
  setup(el) {
    this.f = seq('s3b', 90);
    this.o = fullFrame(el, `<span style="color:#D6C9FF">산타 모드</span> · 방향 지시등`, `깜빡이 켜면<br><span class="y" ${YS}>루돌프</span>가 반짝`, 3);
  },
  render(lt) {
    const g = this.o.g, z = lerp(1.0, 1.05, lt / 1.9); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
    const sw = 564 / z, sh = 920 / z, cx = 384, cy = 1250;
    g.drawImage(fr(this.f, lt, 0.9), cx - sw / 2, cy - sh / 2, sw, sh, 0, -90, 1080, 1760);
    rise(this.o.kick, lt, 0.05, 8); rise(this.o.t, lt, 0.0, 16); popY(this.o, lt, 0.6);
  } });

/* ④ 눈은 가짜, 길은 진짜 */
REEL.scene({ id: 's4', start: B[3] - 0.5 / 30, end: DUR,
  setup(el) {
    this.f = seq('s4', 150);
    this.o = fullFrame(el, `꾸민 건 날씨뿐 · 차·차선·표지판은 그대로`, `눈은 가짜,<br>길은 <span class="y" ${YS}>진짜.</span>`, 4);
    css(this.o.t, { fontSize: '100px' });
  },
  render(lt) { drawFull(this.o, fr(this.f, lt, 0.82, 30), lt, 4.6); rise(this.o.t, lt, 0.2, 16); rise(this.o.kick, lt, 0.8, 8); popY(this.o, lt, 1.2); } });

/* 자막(목소리 녹음이 오면 문장 시각으로 채운다) */
const SUBS = [[0.09, 3.6, '창밖은 비가 오는데,<br>테슬라 화면은 온통 눈이에요.'],
  [3.87, 7.55, '카메라가 본 동네를 AI가 다시 그려서,<br>날씨까지 바꿔요.'],
  [7.81, 11.55, '모퉁이에선 캔디 화살표,<br>깜빡이 켜면 루돌프가 반짝여요.'],
  [11.81, 15.4, '눈은 가짜지만 길은 진짜.<br>그래서 더 웃으면서 믿게 돼요.']];
REEL.scene({ id: 'subs', start: 0, end: DUR,
  setup(el) {
    this.box = h('div', 'a', el); css(this.box, { left: 0, right: 0, top: '1524px', display: 'flex', justifyContent: 'center' });
    this.sp = h('div', '', this.box); css(this.sp, { background: 'rgba(17,17,17,.78)', color: '#fff', fontSize: '35px', fontWeight: 720, lineHeight: 1.36, padding: '16px 34px', borderRadius: '34px', textAlign: 'center', maxWidth: '944px', letterSpacing: '-0.02em' });
    this.fade = h('div', 'full', el); css(this.fade, { background: BG, opacity: 0 });
  },
  render(lt) {
    let on = null; for (const x of SUBS) if (lt >= x[0] - 0.05 && lt <= x[1] + 0.1) on = x;
    if (on) { if (this.sp.innerHTML !== on[2]) this.sp.innerHTML = on[2]; css(this.box, { opacity: clamp((lt - on[0] + 0.05) / 0.12, 0, 1) * clamp((on[1] + 0.1 - lt) / 0.1, 0, 1) }); }
    else css(this.box, { opacity: 0 });
    css(this.fade, { opacity: prog(lt, DUR - 0.35, 0.35, ease.linear) });
  } });
