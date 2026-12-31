/* NO.42 Tesla FSD v15 산타 모드 — 창밖은 비, 화면은 눈 (Soojin 직접 촬영 12/31) */
const { ease, prog, win, kf, spring, clamp, lerp, rand, noise, split, stagger, css, h, s, cue } = REEL;
const DUR = 15.0;
REEL.config({ duration: DUR, fps: 30, width: 1080, height: 1920, audio: null });

const V = '#7C5CE0', VL = '#F1ECFF', BG = '#F4F3F0', CARD = '#FFFFFF', LINE = '#E6E4DF', TX = '#141414', SUB = '#6B6B6B', Y = '#FFE76A', RED = '#D93D42', GR = '#1E8E50';
const M = 88;
const B = [0, 3.6, 7.4, 11.2, DUR];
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

/* ① 창밖은 비, 화면은 눈 — 촬영본 전체 프레임 */
REEL.scene({ id: 's1', start: 0, end: B[1] - 0.5 / 30,
  setup(el) {
    this.f = seq('s1', 132);
    this.cv = h('canvas', 'full', el); this.cv.width = 1080; this.cv.height = 1920; this.g = this.cv.getContext('2d');
    const gr = h('div', 'full', el); css(gr, { background: 'linear-gradient(rgba(0,0,0,.72) 0%, rgba(0,0,0,.42) 12%, rgba(0,0,0,.12) 20%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 74%, rgba(0,0,0,.6) 79%, #000 85%)' });
    this.kick = h('div', 'a', el); css(this.kick, { left: M + 'px', top: '226px', fontSize: '30px', fontWeight: 700, color: 'rgba(255,255,255,.92)' });
    this.kick.innerHTML = `오늘의 로봇 NO.42 · <span style="color:#D6C9FF">Tesla FSD v15 Santa Mode</span>`;
    this.t = h('div', 'a', el); css(this.t, { left: M + 'px', right: M + 'px', top: '276px', fontSize: '80px', fontWeight: 850, lineHeight: 1.16, letterSpacing: '-0.045em', color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,.35)' });
    this.t.innerHTML = `창밖은 비인데<br>테슬라 화면은 <span class="y" style="color:${Y};display:inline-block">눈</span>`;
    this.c1 = h('div', 'chip', el); css(this.c1, { right: M + 'px', top: '536px', background: 'rgba(20,20,20,.72)', color: '#fff' }); this.c1.textContent = '🌧 실제 창밖';
    this.c2 = h('div', 'chip', el); css(this.c2, { left: M + 'px', top: '640px', background: 'rgba(255,255,255,.94)', color: TX, boxShadow: '0 4px 14px rgba(0,0,0,.18)' }); this.c2.textContent = '❄️ 테슬라 화면';
    this.wrap = h('div', 'a', el); css(this.wrap, { left: '560px', top: '960px', transformOrigin: '10% 100%' });
    const b = h('div', 'bb', this.wrap); css(b, { position: 'relative', width: 'max-content' }); b.innerHTML = `<span class="tag">차 속마음 · 예시</span><br>오늘은 눈길로 그릴게 ❄️`;
    const tl = s('svg', { viewBox: '0 0 70 56', width: 70, height: 56 }, this.wrap); tl.setAttribute('class', 'a'); css(tl, { left: '30px', top: '128px', transform: 'scale(.62) scaleX(-1)', transformOrigin: '0 0' }); s('path', { d: 'M8 0 L50 0 C 40 18, 22 38, 2 54 C 12 34, 14 16, 8 0 Z', fill: 'rgba(255,255,255,.97)' }, tl);
    chrome(el, 1, 'Video · 직접 촬영(Tesla 화면, 12/31)', true);
  },
  render(lt) {
    const z = lerp(1.0, 1.035, lt / 3.6), g = this.g;
    g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
    g.drawImage(fr(this.f, lt), 0, 200, 1080, 1720, 0, 0, 1080, 1720); g.restore();
    rise(this.kick, lt, 0.0, 8); rise(this.c1, lt, 0.35, 8); rise(this.c2, lt, 0.55, 8); pop(this.wrap, lt, 0.9);
    const yb = 1 + 0.1 * Math.max(0, 1 - Math.abs(lt - 0.6) / 0.25); this.t.querySelector('.y').style.transform = `scale(${yb})`;
  } });

/* ② 왜 화면에만 눈이 올까? — 모형 → 생성 화면 → 눈 */
REEL.scene({ id: 's2', start: B[1] - 0.5 / 30, end: B[2] - 0.5 / 30,
  setup(el) {
    this.f = seq('s2', 180);
    this.P = canvasAt(el, 0, 200, 1080, 640);
    const fd = h('div', 'a', el); css(fd, { left: 0, right: 0, top: '200px', height: '640px', background: `linear-gradient(${BG} 0%, rgba(244,243,240,0) 8%, rgba(244,243,240,0) 93%, ${BG} 100%)` });
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '860px' }); this.hd.innerHTML = `왜 <span style="color:${V}">화면에만</span> 눈이 올까?`;
    const rows = [['🧱', '예전 화면', '미리 만든 3D 모형을 얹었다 (회색 차·선)', 0],
      ['🎥', 'FSD v15 Reality View', '카메라가 본 장면을 AI가 실시간으로 다시 그린다', 0],
      ['❄️', '산타 모드', '그 장면을 통째로 눈 덮인 겨울로. 타이어 자국까지', 1]];
    this.rows = rows.map(([e, t, d, on], i) => { const r = card(el, { left: M + 'px', right: M + 'px', top: `${966 + i * 150}px`, height: '134px', padding: '18px 28px', display: 'flex', alignItems: 'center', gap: '22px', background: on ? VL : CARD, border: on ? `3px solid ${V}` : `1px solid ${LINE}` });
      r.innerHTML = `<div style="font-size:50px;line-height:1">${e}</div><div><div style="font-size:30px;font-weight:820;color:${on ? V : SUB};letter-spacing:-0.02em">${t}</div><div style="margin-top:4px;font-size:33px;font-weight:720;letter-spacing:-0.03em;line-height:1.3">${d}</div></div>`; return r; });
    chrome(el, 2, 'Video · 직접 촬영 · Source · Tesla 릴리스 노트, Not a Tesla App');
  },
  render(lt) {
    blit(this.P, fr(this.f, lt), 0, 1020, 1080, 640, lerp(1.0, 1.08, lt / 3.8));
    rise(this.hd, lt, 0.0); this.rows.forEach((r, i) => rise(r, lt, 0.45 + i * 0.55));
  } });

/* ③ 깜빡이도 크리스마스 버전 — 캔디 화살표·손 든 산타 | 반짝이는 루돌프 */
REEL.scene({ id: 's3', start: B[2] - 0.5 / 30, end: B[3] - 0.5 / 30,
  setup(el) {
    this.a = seq('s3a', 180); this.b = seq('s3b', 90);
    const W2 = (1080 - 2 * 60 - 20) / 2;
    this.P1 = canvasAt(el, 60, 214, W2, 700, 34); this.P2 = canvasAt(el, 60 + W2 + 20, 214, W2, 700, 34);
    this.l1 = h('div', 'a', el); css(this.l1, { left: '60px', width: W2 + 'px', top: '934px', fontSize: '29px', fontWeight: 760, lineHeight: 1.32, letterSpacing: '-0.03em' });
    this.l1.innerHTML = `<span style="color:${GR}">●</span> 모퉁이에선 캔디 화살표,<br>산타는 손 번쩍`;
    this.l2 = h('div', 'a', el); css(this.l2, { left: (80 + W2) + 'px', width: W2 + 'px', top: '934px', fontSize: '29px', fontWeight: 760, lineHeight: 1.32, letterSpacing: '-0.03em' });
    this.l2.innerHTML = `<span style="color:${RED}">●</span> 깜빡이 켜면,<br>그쪽 루돌프가 반짝`;
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '1068px' }); this.hd.innerHTML = `깜빡이도 <span style="color:${V}">크리스마스 버전</span>`;
    this.ln = h('div', 'a', el); css(this.ln, { left: M + 'px', right: M + 'px', top: '1166px', fontSize: '38px', fontWeight: 760, lineHeight: 1.34, letterSpacing: '-0.03em' });
    this.ln.innerHTML = `차가 어디로 갈지,<br><span style="color:${V}">보는 사람이 웃으면서 읽는다.</span>`;
    this.cp = h('div', 'a cap', el); css(this.cp, { left: M + 'px', right: M + 'px', top: '1294px', fontSize: '25px' }); this.cp.textContent = '직접 타 본 장면 · 루돌프·손 동작은 릴리스 노트에 없는 디테일';
    chrome(el, 3, 'Video · 직접 촬영(Tesla 화면, 12/31)');
  },
  render(lt) {
    blit(this.P1, fr(this.a, lt, 1.0, 10), 250, 900, 444, 700, 1.0);
    blit(this.P2, fr(this.b, lt, 0.75, 0), 196, 1010, 444, 700, 1.0);
    rise(this.P1.wrap, lt, 0.0, 16); rise(this.P2.wrap, lt, 0.2, 16); rise(this.l1, lt, 0.4, 10); rise(this.l2, lt, 0.7, 10);
    rise(this.hd, lt, 1.1); rise(this.ln, lt, 1.6); rise(this.cp, lt, 2.1, 8);
  } });

/* ④ 꾸민 건 날씨뿐 + 펀치라인 (배경에만 눈송이) */
REEL.scene({ id: 's4', start: B[3] - 0.5 / 30, end: DUR,
  setup(el) {
    this.sn = h('canvas', 'full', el); this.sn.width = 1080; this.sn.height = 1920; this.sg = this.sn.getContext('2d');
    this.flakes = Array.from({ length: 70 }, (_, i) => ({ x: rand(i * 3.1) * 1080, y: rand(i * 7.7) * 1920, r: 3 + rand(i * 1.3) * 6, v: 40 + rand(i * 5.1) * 70, w: rand(i * 2.2) * 6.28 }));
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '236px' }); this.hd.innerHTML = `꾸민 건 <span style="color:${V}">날씨뿐</span>`;
    const rows = [['❄️', '눈 · 산타 썰매', '화면 연출. 실제 길은 비에 젖은 아스팔트', 0],
      ['🚗', '차 · 차선 · 표지판', '카메라가 본 위치 그대로', 1],
      ['🛠️', '켜는 법', 'HW4 차 · FSD v15.1.3 · 북미 · “Ho Ho Ho”', 0]];
    this.rows = rows.map(([e, t, d, on], i) => { const r = card(el, { left: M + 'px', right: M + 'px', top: `${360 + i * 160}px`, height: '142px', padding: '20px 28px', display: 'flex', alignItems: 'center', gap: '22px', background: on ? VL : CARD, border: on ? `3px solid ${V}` : `1px solid ${LINE}` });
      r.innerHTML = `<div style="font-size:52px;line-height:1">${e}</div><div><div style="font-size:29px;font-weight:820;color:${on ? V : SUB}">${t}</div><div style="margin-top:4px;font-size:34px;font-weight:730;letter-spacing:-0.03em;line-height:1.3">${d}</div></div>`; return r; });
    this.pu = h('div', 'a H', el); css(this.pu, { left: M + 'px', right: M + 'px', top: '880px', fontSize: '96px', lineHeight: 1.14 }); this.pu.innerHTML = `눈은 가짜,<br><span style="color:${V}">길은 진짜.</span>`;
    this.in = h('div', 'a', el); css(this.in, { left: M + 'px', right: M + 'px', top: '1134px', fontSize: '34px', fontWeight: 700, color: SUB, lineHeight: 1.4 }); this.in.innerHTML = `딱딱한 주행 화면에 표정이 생기면,<br><b style="color:${TX}">로봇 차가 덜 낯설다.</b> <span style="font-size:26px">(우리 해석)</span>`;
    this.cp = h('div', 'a cap', el); css(this.cp, { left: M + 'px', right: M + 'px', top: '1290px', fontSize: '23px' }); this.cp.textContent = '산타 모드 눈 효과는 릴리스 노트에 없는 변화(Not a Tesla App) · 직접 촬영 12/31';
    chrome(el, 4, 'Source · Tesla 2026.44.25.8 릴리스 노트 · Not a Tesla App');
  },
  render(lt) {
    const g = this.sg; g.clearRect(0, 0, 1080, 1920); g.fillStyle = 'rgba(124,92,224,.13)';
    for (const f of this.flakes) { const y = (f.y + lt * f.v) % 1960 - 20, x = f.x + Math.sin(lt * 1.2 + f.w) * 14; g.beginPath(); g.arc(x, y, f.r, 0, 6.283); g.fill(); }
    rise(this.hd, lt, 0.0); this.rows.forEach((r, i) => rise(r, lt, 0.3 + i * 0.35)); rise(this.pu, lt, 1.6); rise(this.in, lt, 2.3, 10); rise(this.cp, lt, 2.6, 6);
  } });

/* 자막(목소리 녹음이 오면 문장 시각으로 채운다) */
const SUBS = [];
REEL.scene({ id: 'subs', start: 0, end: DUR,
  setup(el) {
    this.box = h('div', 'a', el); css(this.box, { left: 0, right: 0, top: '1480px', display: 'flex', justifyContent: 'center' });
    this.sp = h('div', '', this.box); css(this.sp, { background: 'rgba(17,17,17,.78)', color: '#fff', fontSize: '38px', fontWeight: 720, lineHeight: 1.38, padding: '18px 36px', borderRadius: '34px', textAlign: 'center', maxWidth: '944px', letterSpacing: '-0.02em' });
    this.fade = h('div', 'full', el); css(this.fade, { background: BG, opacity: 0 });
  },
  render(lt) {
    let on = null; for (const x of SUBS) if (lt >= x[0] - 0.05 && lt <= x[1] + 0.1) on = x;
    if (on) { if (this.sp.innerHTML !== on[2]) this.sp.innerHTML = on[2]; css(this.box, { opacity: clamp((lt - on[0] + 0.05) / 0.12, 0, 1) * clamp((on[1] + 0.1 - lt) / 0.1, 0, 1) }); }
    else css(this.box, { opacity: 0 });
    css(this.fade, { opacity: prog(lt, DUR - 0.35, 0.35, ease.linear) });
  } });
