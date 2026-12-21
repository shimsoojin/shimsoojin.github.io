/* NO.41 Google HRI plugin v2 — "채점받는 손 인사": 사람 영상 → 로봇 → Gemini 채점 → 안전 규칙 */
const { ease, prog, win, kf, spring, clamp, lerp, rand, noise, split, stagger, css, h, s, cue } = REEL;
const DUR = 15.4;
REEL.config({ duration: DUR, fps: 30, width: 1080, height: 1920, audio: null });

const V = '#7C5CE0', VL = '#F1ECFF', BG = '#F4F3F0', CARD = '#FFFFFF', LINE = '#E6E4DF', TX = '#141414', SUB = '#6B6B6B', Y = '#FFE76A', DK = '#101018', RED = '#E5484D', RL = '#FDECEC', GR = '#1E9E5A';
const M = 72;
const B = [0, 3.2, 7.0, 11.4, DUR];
const seq = (dir, n) => Array.from({ length: n }, (_, i) => REEL.img(`../assets/vid/${dir}/${String(i + 1).padStart(4, '0')}.jpg`));
const st = document.createElement('style');
st.textContent = `
#stage{background:${BG};color:${TX};font-family:Pretendard,sans-serif;letter-spacing:-0.02em}
#stage *{box-sizing:border-box}
.k{font-weight:700;color:${SUB};font-size:23px;letter-spacing:.12em}
.H{font-weight:800;font-size:64px;line-height:1.22;letter-spacing:-0.04em}
.cap{font-size:26px;color:${SUB};font-weight:600;line-height:1.45}
.bb{position:absolute;background:rgba(255,255,255,.97);color:#16121F;border-radius:40px;padding:22px 30px 24px;font-weight:700;font-size:38px;line-height:1.3;letter-spacing:-0.025em;
  box-shadow:0 2px 6px rgba(20,10,50,.08),0 18px 44px rgba(20,10,50,.28)}
.bb .tag{display:inline-flex;font-size:20px;font-weight:800;color:${V};background:${VL};border-radius:999px;padding:5px 13px;margin-bottom:10px;letter-spacing:.02em}
.chip{display:inline-flex;align-items:center;gap:8px;font-size:24px;font-weight:800;border-radius:999px;padding:8px 18px;white-space:nowrap}
.row{display:flex;align-items:center;gap:18px;font-size:33px;font-weight:700;letter-spacing:-0.03em;padding:14px 0;border-bottom:1px solid ${LINE}}
.ic{flex:none;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;color:#fff}
`;
document.head.appendChild(st);
function chrome(el, page, credit, dark) {
  const c = dark ? 'rgba(255,255,255,.82)' : SUB;
  const top = h('div', 'a', el); css(top, { left: M + 'px', right: M + 'px', top: '120px', display: 'flex', justifyContent: 'space-between' });
  top.innerHTML = `<span class="k" style="color:${c}">NOT A ROBOT —— NO. 41 · <b style="color:${dark ? '#C9B8FF' : V}">BRAIN</b></span><span class="k" style="color:${c}">0${page} / 04</span>`;
  if (credit) { const ft = h('div', 'a', el); css(ft, { left: M + 'px', top: '160px', fontSize: '19px', fontWeight: 600, color: dark ? 'rgba(255,255,255,.65)' : '#8A8A8A' }); ft.textContent = credit; }
}
function rise(e, lt, t0, d = 24) { const p = prog(lt, t0, 0.5, ease.snap); css(e, { opacity: p, transform: `translateY(${(1 - p) * d}px)` }); }
function pop(e, lt, t0, extra = '') { const sp = spring(lt, t0, 2.3, 0.55); css(e, { opacity: prog(lt, t0, 0.12), transform: `scale(${lerp(0.82, 1, clamp(sp, 0, 1.08))}) ${extra}` }); }
function panel(el, x, y, w, hh, r, border, shadow = '0 24px 60px rgba(0,0,0,.28)') {
  const wrap = h('div', 'a', el); css(wrap, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', borderRadius: r + 'px', overflow: 'hidden', boxShadow: shadow, border: border || 'none', boxSizing: 'border-box' });
  const c = h('canvas', '', wrap); c.width = w; c.height = hh; css(c, { width: '100%', height: '100%', display: 'block' });
  return { wrap, g: c.getContext('2d'), w, hh };
}
/* frames are 960x640 cells (official GIF, upscaled); usable rows 90..630 */
function drawCover(P, img, zoom = 1, cx = 480) {
  const sh = 540 / zoom, sw = Math.min(960, sh * P.w / P.hh), sh2 = sw * P.hh / P.w, sy = 90 + (540 - sh2) / 2;
  P.g.drawImage(img, clamp(cx - sw / 2, 0, 960 - sw), sy, sw, sh2, 0, 0, P.w, P.hh);
}
function drawP(P, img, zoom = 1) { const sw = 720 / zoom, sh = sw * P.hh / P.w; P.g.drawImage(img, (720 - sw) / 2, Math.max(0, (960 - sh) / 2 - 20), sw, sh, 0, 0, P.w, P.hh); }
function drawFit(P, img, bg) { P.g.fillStyle = bg; P.g.fillRect(0, 0, P.w, P.hh); const hh = P.hh, w = hh * 0.75; P.g.drawImage(img, 0, 0, 720, 960, (P.w - w) / 2, 0, w, hh); }
function label(el, x, y, t, on) { const d = h('div', 'a chip', el); css(d, { left: x + 'px', top: y + 'px', background: on ? V : 'rgba(255,255,255,.94)', color: on ? '#fff' : TX, boxShadow: '0 4px 12px rgba(0,0,0,.18)' }); d.textContent = t; return d; }

/* ① 사람 영상 → 로봇: 손 인사 하나 배우기 (영상 위에는 아무것도 겹치지 않는다) */
REEL.scene({ id: 's1', start: 0, end: B[1] - 0.5 / 30,
  setup(el) {
    const bg = h('div', 'full', el); css(bg, { background: DK });
    this.hf = seq('hw', 173); this.rf = seq('g1_loop', 144);
    this.L = panel(el, 48, 212, 474, 632, 34); this.R = panel(el, 558, 212, 474, 632, 34, `5px solid ${V}`);
    this.lL = h('div', 'a', el); css(this.lL, { left: '48px', width: '474px', top: '866px', fontSize: '27px', fontWeight: 750, color: 'rgba(255,255,255,.88)' }); this.lL.innerHTML = `🎥 사람 영상<br><span style="font-size:21px;font-weight:600;color:rgba(255,255,255,.55)">Google 샘플 클립(AI 합성 인물)</span>`;
    this.wrap = h('div', 'a', el); css(this.wrap, { left: '558px', top: '866px', transformOrigin: '30% 0%' });
    const b = h('div', 'bb', this.wrap); css(b, { position: 'relative', width: 'max-content', fontSize: '34px', padding: '18px 26px 20px' }); b.innerHTML = `<span class="tag">🤖 로봇 속마음 · 예시</span><br>이렇게…? 따라 해볼게 👋`;
    this.chip = h('div', 'a chip', el); css(this.chip, { left: M + 'px', top: '1050px', background: 'rgba(255,231,106,.14)', color: Y, border: `2px solid rgba(255,231,106,.5)`, fontSize: '27px' });
    this.chip.innerHTML = `손으로 짜면 몇 시간~몇 주 → 영상 하나로 10~30분`;
    this.kick = h('div', 'a', el); css(this.kick, { left: M + 'px', top: '1126px', fontSize: '30px', fontWeight: 700, color: 'rgba(255,255,255,.9)' });
    this.kick.innerHTML = `오늘의 로봇 NO.41 · <span style="color:#C9B8FF">Google HRI 플러그인</span>`;
    this.t = h('div', 'a', el); css(this.t, { left: M + 'px', right: '40px', top: '1176px', fontSize: '84px', fontWeight: 840, lineHeight: 1.16, letterSpacing: '-0.045em', color: '#fff' });
    this.t.innerHTML = `사람 영상 하나 보고<br><span class="y" style="color:${Y};display:inline-block">손 인사</span> 배운 로봇`;
    chrome(el, 1, 'Video · Google DeepMind 샘플 클립 · 로봇: MuJoCo로 렌더한 Unitree G1', true);
  },
  render(lt) {
    drawP(this.L, this.hf[(Math.floor(lt * 24) + 40) % 173], 1.0); drawP(this.R, this.rf[Math.floor(lt * 30) % 144], 1.0);
    css(this.R.wrap, { transform: `translateY(${(1 - prog(lt, 0.0, 0.5, ease.snap)) * 40}px)` });
    pop(this.wrap, lt, 0.8); rise(this.lL, lt, 0.4, 10);
    rise(this.chip, lt, 0.5, 12);
    const yb = 1 + 0.08 * Math.max(0, 1 - Math.abs(lt - 1.0) / 0.25); this.t.querySelector('.y').style.transform = `scale(${yb})`;
  } });

/* ② HRI 플러그인이 뭐야? 넣는 것 → 플러그인 → 나오는 것 */
REEL.scene({ id: 's2', start: B[1] - 0.5 / 30, end: B[2] - 0.5 / 30,
  setup(el) {
    this.hf = seq('hw', 173); this.rl = seq('g1_loop', 144); this.r0 = REEL.img('../assets/vid/g1_critic/0001.jpg');
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '228px' }); this.hd.innerHTML = `<span style="color:${V}">HRI 플러그인</span>이 뭐야?`;
    this.sb = h('div', 'a', el); css(this.sb, { left: M + 'px', right: M + 'px', top: '316px', fontSize: '28px', fontWeight: 650, color: SUB, lineHeight: 1.45 });
    this.sb.innerHTML = `HRI = Human-Robot Interaction, 사람과 로봇의 소통.<br>구글 AI 코딩 도구 <b style="color:${TX}">Antigravity</b>에 새로 붙은 로봇 플러그인 4종 중 하나`;
    this.chips = h('div', 'a', el); css(this.chips, { left: M + 'px', right: M + 'px', top: '420px', display: 'flex', gap: '10px' });
    this.chips.innerHTML = ['계획·제어', '시뮬레이션', '하드웨어 설계', 'HRI'].map((t, i) => `<span class="chip" style="font-size:23px;padding:8px 16px;background:${i == 3 ? V : CARD};color:${i == 3 ? '#fff' : SUB};border:1px solid ${i == 3 ? V : LINE}">${t}</span>`).join('');
    // ① 넣는 것
    this.in_ = h('div', 'a', el); css(this.in_, { left: M + 'px', right: M + 'px', top: '506px', height: '252px', background: CARD, border: `1px solid ${LINE}`, borderRadius: '32px', boxShadow: '0 10px 30px rgba(20,10,50,.06)' });
    const t1 = h('div', 'a', this.in_); css(t1, { left: '28px', top: '22px', fontSize: '22px', fontWeight: 850, color: SUB, letterSpacing: '.06em' }); t1.textContent = '넣는 것';
    this.ih = panel(this.in_, 28, 60, 132, 176, 16, 'none', 'none'); this.ir = panel(this.in_, 172, 60, 132, 176, 16, 'none', 'none');
    const cap1 = h('div', 'a', this.in_); css(cap1, { left: '328px', top: '64px', right: '24px' });
    cap1.innerHTML = `<div style="font-size:24px;font-weight:700;color:${SUB}">사람 영상 + 내 로봇 모델 +</div>
      <div style="margin-top:12px;display:inline-block;background:${VL};color:${V};border-radius:22px;padding:14px 20px;font-size:32px;font-weight:800">“이 사람처럼 손 흔들어 줘” 💬</div>`;
    // arrow 1
    this.a1 = h('div', 'a', el); css(this.a1, { left: '516px', top: '770px', fontSize: '44px', fontWeight: 900, color: V }); this.a1.textContent = '↓';
    // ② 플러그인
    this.pl = h('div', 'a', el); css(this.pl, { left: M + 'px', right: M + 'px', top: '832px', height: '150px', background: V, color: '#fff', borderRadius: '32px', padding: '24px 30px', boxShadow: '0 16px 40px rgba(124,92,224,.35)' });
    this.pl.innerHTML = `<div style="font-size:36px;font-weight:850">HRI 플러그인 <span style="font-size:24px;font-weight:700;opacity:.8">· Gemini가 일함</span></div>
      <div style="margin-top:10px;font-size:27px;font-weight:650;opacity:.92">동작 체크리스트 → 관절 키프레임 → 시뮬레이션 → 스스로 채점</div>`;
    this.a2 = h('div', 'a', el); css(this.a2, { left: '516px', top: '994px', fontSize: '44px', fontWeight: 900, color: V }); this.a2.textContent = '↓';
    // ③ 나오는 것
    this.out = h('div', 'a', el); css(this.out, { left: M + 'px', right: M + 'px', top: '1056px', height: '252px', background: CARD, border: `3px solid ${V}`, borderRadius: '32px', boxShadow: '0 10px 30px rgba(20,10,50,.06)' });
    const t3 = h('div', 'a', this.out); css(t3, { left: '28px', top: '22px', fontSize: '22px', fontWeight: 850, color: V, letterSpacing: '.06em' }); t3.textContent = '나오는 것';
    this.og = panel(this.out, 28, 60, 132, 176, 16, 'none', 'none');
    const cap3 = h('div', 'a', this.out); css(cap3, { left: '184px', top: '64px', right: '24px' });
    cap3.innerHTML = `<div style="font-size:34px;font-weight:820;line-height:1.3">로봇용 손 인사<br><span style="font-size:26px;font-weight:650;color:${SUB}">관절 움직임 파일 + 확인 영상<br>→ 실제 로봇에 옮겨 쓴다</span></div>`;
    this.ft = h('div', 'a cap', el); css(this.ft, { left: M + 'px', right: M + 'px', top: '1330px', fontSize: '24px' }); this.ft.textContent = '누구나 무료 · Apache 2.0 · GitHub 공개 · 제스처 하나에 약 10~30분';
    chrome(el, 2, 'Source · Google Developers Blog · GitHub');
  },
  render(lt) {
    drawP(this.ih, this.hf[(Math.floor(lt * 24) + 40) % 173], 1.0);
    this.ir.g.drawImage(this.r0, 180, 0, 360, 540, 0, 0, this.ir.w, this.ir.hh);
    drawP(this.og, this.rl[Math.floor(lt * 30) % 144], 1.0);
    rise(this.hd, lt, 0.0); rise(this.sb, lt, 0.15, 10); rise(this.chips, lt, 0.3, 10);
    rise(this.in_, lt, 0.55); rise(this.a1, lt, 1.05, 12); rise(this.pl, lt, 1.25); rise(this.a2, lt, 1.75, 12); rise(this.out, lt, 1.95); rise(this.ft, lt, 2.5, 8);
    const gl = 0.35 + 0.65 * Math.abs(Math.sin(lt * 3)); this.pl.style.boxShadow = `0 16px ${30 + 30 * gl}px rgba(124,92,224,${0.25 + 0.2 * gl})`;
  } });

/* ② HERO: Gemini 채점 화면 — 라운드 1(55점 상한) → 라운드 2(70, 통과) */
REEL.scene({ id: 's3', start: B[2] - 0.5 / 30, end: B[3] - 0.5 / 30,
  setup(el) {
    this.hf = seq('hw', 173); this.rf = seq('g1_critic', 135);
    const win_ = h('div', 'a', el); this.win = win_;
    css(win_, { left: '40px', right: '40px', top: '206px', height: '1150px', background: CARD, borderRadius: '40px', overflow: 'hidden', boxShadow: '0 30px 80px rgba(20,10,50,.16), 0 2px 0 rgba(255,255,255,.8) inset', border: `1px solid ${LINE}` });
    const hd = h('div', 'a', win_); css(hd, { left: 0, right: 0, top: 0, height: '84px', background: '#16121F', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', color: '#fff', fontSize: '28px', fontWeight: 750 });
    hd.innerHTML = `<span>✦ Gemini 영상 채점기</span><span class="rd" style="background:rgba(255,255,255,.12);border-radius:999px;padding:6px 18px;font-size:24px">라운드 1 / 3</span>`;
    this.rd = hd.querySelector('.rd');
    const lt_ = (x, t) => { const d = h('div', 'a', win_); css(d, { left: x + 'px', top: '104px', fontSize: '26px', fontWeight: 800, color: SUB }); d.textContent = t; };
    lt_(30, '🎥 사람 영상'); lt_(515, '🤖 Unitree G1 · 시뮬레이션');
    this.L = panel(win_, 30, 148, 455, 340, 24, 'none', 'none');
    this.R = panel(win_, 515, 148, 455, 340, 24, `4px solid ${V}`, 'none');
    this.rlab = h('div', 'a chip', win_); css(this.rlab, { left: '515px', top: '504px', background: RED, color: '#fff', fontSize: '22px' });
    // checklist
    const cl = h('div', 'a', win_); css(cl, { left: '38px', width: '600px', top: '566px' });
    cl.innerHTML = `<div style="font-size:24px;font-weight:800;color:${SUB};letter-spacing:.04em;margin-bottom:6px">체크리스트 · 사람 영상에서 자동 작성</div>`;
    const items = ['오른팔을 머리 높이로', '손바닥은 앞으로', '사람처럼 여러 번 흔들기', '자세 4요소<br><span style="font-size:25px;color:' + SUB + ';font-weight:650">위팔 · 아래팔 · 손목 · 손 위치</span>'];
    this.rows = items.map((t, i) => { const r = h('div', 'row', cl); r.innerHTML = `<span class="ic" style="background:${GR}">✓</span><span>${t}</span>`; return r; });
    this.ic3 = this.rows[2].querySelector('.ic');
    // score ring
    const ring = h('div', 'a', win_); css(ring, { left: '668px', top: '590px', width: '300px', height: '300px' });
    const sv = s('svg', { viewBox: '0 0 300 300', width: 300, height: 300 }, ring);
    s('circle', { cx: 150, cy: 150, r: 120, fill: 'none', stroke: '#EEEAF8', 'stroke-width': 26 }, sv);
    this.arc = s('circle', { cx: 150, cy: 150, r: 120, fill: 'none', stroke: RED, 'stroke-width': 26, 'stroke-linecap': 'round', transform: 'rotate(-90 150 150)', 'stroke-dasharray': 754, 'stroke-dashoffset': 754 }, sv);
    s('line', { x1: 150 + 120 * Math.sin(0.7 * 2 * Math.PI) * 0.86, y1: 150 - 120 * Math.cos(0.7 * 2 * Math.PI) * 0.86, x2: 150 + 120 * Math.sin(0.7 * 2 * Math.PI) * 1.16, y2: 150 - 120 * Math.cos(0.7 * 2 * Math.PI) * 1.16, stroke: TX, 'stroke-width': 6, 'stroke-linecap': 'round' }, sv);
    this.num = h('div', 'a', ring); css(this.num, { left: 0, right: 0, top: '92px', textAlign: 'center', fontSize: '92px', fontWeight: 850, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums' });
    const lb = h('div', 'a', ring); css(lb, { left: 0, right: 0, top: '196px', textAlign: 'center', fontSize: '22px', fontWeight: 750, color: SUB }); lb.textContent = '/ 100 · 기준 ≈ 70';
    // verdict chips
    this.v1 = h('div', 'a', win_); css(this.v1, { left: '38px', right: '38px', top: '972px', background: RL, border: `2px solid ${RED}`, borderRadius: '26px', padding: '20px 26px', fontSize: '32px', fontWeight: 750, color: '#B4232A' });
    this.v1.innerHTML = `✗ 로봇은 한 번만 흔듦 → <b>최대 55점</b>에서 막힘`;
    this.v2 = h('div', 'a', win_); css(this.v2, { left: '38px', right: '38px', top: '972px', background: VL, border: `3px solid ${V}`, borderRadius: '26px', padding: '20px 26px', fontSize: '32px', fontWeight: 750, color: V });
    this.v2.innerHTML = `✓ 통과 · 70점 = 모든 요소를 보여줬다<br><span style="font-size:26px;color:${SUB};font-weight:650">사람 영상을 자기 자신과 비교해도 약 70점</span>`;
    this.stamp = h('div', 'a', win_); this.stamp.style.display = 'none'; css(this.stamp, { left: '700px', top: '760px', padding: '8px 26px', border: `6px solid ${V}`, color: V, borderRadius: '18px', fontSize: '46px', fontWeight: 900, transform: 'rotate(-10deg)', background: 'rgba(255,255,255,.9)' }); this.stamp.textContent = '통과';
    this.ft = h('div', 'a cap', win_); css(this.ft, { left: '38px', right: '38px', top: '1100px', fontSize: '22px' }); this.ft.textContent = '예시 화면 · 로봇은 MuJoCo로 렌더한 Unitree G1 · 점수 규칙은 Google 공개 코드 그대로';
    chrome(el, 3, 'Video · Google DeepMind 샘플 클립 · MuJoCo(Unitree G1)');
  },
  render(lt) {
    const R2 = 2.35;
    const k = (Math.floor(lt * 10) + 14) % 60, kr = (Math.floor(lt * 10) + 9) % 60;
    drawFit(this.L, this.hf[(Math.floor(lt * 24) + 40) % 173], '#DFDED9'); this.R.g.drawImage(this.rf[Math.min(134, Math.floor(lt * 30))], 0, 0, 720, 540, 0, 0, this.R.w, this.R.hh);
    const wp = prog(lt, 0.0, 0.55, ease.snap); css(this.win, { opacity: wp, transform: `translateY(${(1 - wp) * 50}px) scale(${lerp(0.97, 1, wp)})` });
    this.rows.forEach((r, i) => rise(r, lt, 0.45 + i * 0.22, 14));
    const r2 = lt >= R2;
    this.rd.textContent = r2 ? '라운드 2 / 3' : '라운드 1 / 3';
    this.rd.style.background = r2 ? V : 'rgba(255,255,255,.12)';
    const bad = !r2 || lt < R2 + 0.5;
    this.ic3.style.background = bad ? RED : GR; this.ic3.textContent = bad ? '✗' : '✓';
    const sh = (lt > 1.15 && lt < 1.55) ? Math.sin(lt * 70) * 6 : 0; this.rows[2].style.transform += ` translateX(${sh}px)`;
    this.rows[2].style.background = bad && lt > 1.1 ? 'linear-gradient(90deg,rgba(229,72,77,.08),rgba(229,72,77,0))' : 'none';
    this.rlab.textContent = r2 ? '사람처럼 여러 번 흔듦' : '한 번만 흔듦';
    css(this.rlab, { background: r2 ? V : RED, opacity: prog(lt, 0.6, 0.2) });
    const sc = r2 ? lerp(55, 70, prog(lt, R2 + 0.5, 0.7, ease.outCubic)) : 55 * prog(lt, 0.8, 0.8, ease.outCubic);
    this.num.textContent = Math.round(sc); this.num.style.color = sc >= 69.5 ? V : (sc > 0 ? RED : TX);
    this.arc.setAttribute('stroke-dashoffset', 754 * (1 - sc / 100)); this.arc.setAttribute('stroke', sc >= 69.5 ? V : RED);
    css(this.v1, { opacity: r2 ? 1 - prog(lt, R2, 0.2) : prog(lt, 1.5, 0.25), transform: `translateY(${(1 - prog(lt, 1.5, 0.35, ease.snap)) * 16}px)` });
    css(this.v2, { opacity: prog(lt, R2 + 1.2, 0.25), transform: `translateY(${(1 - prog(lt, R2 + 1.2, 0.35, ease.snap)) * 16}px)` });
    const sp = spring(lt, R2 + 1.25, 2.6, 0.45); css(this.stamp, { opacity: prog(lt, R2 + 1.25, 0.08), transform: `rotate(-10deg) scale(${lerp(1.8, 1, clamp(sp, 0, 1.1))})` });
    rise(this.ft, lt, 0.9, 8);
  } });

/* ④ 점수가 높아도 탈락하는 몸짓 → 펀치라인 */
REEL.scene({ id: 's4', start: B[3] - 0.5 / 30, end: DUR,
  setup(el) {
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '228px', fontSize: '68px' }); this.hd.innerHTML = `점수가 높아도<br><span style="color:${RED}">탈락</span>하는 몸짓`;
    const cards = [['🙋', '머리에 너무 가까운 손', '손 인사·경례처럼 머리 근처 동작은 거리를 잰다', '탈락', RED],
      ['🐢', '사람 템포 그대로', '사람 손짓은 관절이 초당 4~9라디안, 한도를 넘으면', '탈락', RED],
      ['🖐', '못 하는 동작 요구', '손가락 없는 로봇엔 ‘가리키기’를 처음부터 빼고 채점', '미리 제외', V]];
    this.cs = cards.map(([e, t, d, b, c], i) => { const el2 = h('div', 'a', el);
      css(el2, { left: M + 'px', right: M + 'px', top: `${440 + i * 166}px`, height: '146px', background: CARD, border: `1px solid ${LINE}`, borderRadius: '30px', padding: '22px 28px', display: 'flex', gap: '22px', alignItems: 'center', boxShadow: '0 10px 30px rgba(20,10,50,.06)' });
      el2.innerHTML = `<div style="font-size:54px;line-height:1">${e}</div><div style="flex:1"><div style="display:flex;align-items:center;gap:12px"><span style="font-size:35px;font-weight:820;letter-spacing:-0.03em">${t}</span><span class="x" style="display:inline-block;font-size:21px;font-weight:850;color:#fff;background:${c};border-radius:10px;padding:4px 12px">${b}</span></div><div style="margin-top:6px;font-size:26px;font-weight:600;color:${SUB}">${d}</div></div>`; return el2; });
    this.pu = h('div', 'a H', el); css(this.pu, { left: M + 'px', right: M + 'px', top: '980px', fontSize: '74px' }); this.pu.innerHTML = `사람처럼 보이되,<br><span style="color:${V}">사람보다 천천히.</span>`;
    this.in = h('div', 'a', el); css(this.in, { left: M + 'px', right: M + 'px', top: '1180px', fontSize: '30px', fontWeight: 700, color: SUB, lineHeight: 1.4 }); this.in.innerHTML = `사람 옆에서는, 사람처럼 보이는 것보다 안전한 게 먼저.`;
    this.nt = h('div', 'a cap', el); css(this.nt, { left: M + 'px', right: M + 'px', top: '1310px', fontSize: '23px' }); this.nt.textContent = '회사 공개 자료 · 시뮬레이션은 균형·모터 힘 미점검 · 실제 로봇은 따로 검증';
    chrome(el, 4, 'Source · Google DeepMind 공개 코드');
  },
  render(lt) {
    rise(this.hd, lt, 0.0); this.cs.forEach((c, i) => rise(c, lt, 0.3 + i * 0.3));
    this.cs.forEach((c, i) => { const x = c.querySelector('.x'); const p = spring(lt, 0.55 + i * 0.3, 2.6, 0.45); x.style.transform = `scale(${lerp(1.15, 1, clamp(p, 0, 1.1))})`; x.style.opacity = prog(lt, 0.55 + i * 0.3, 0.08); });
    rise(this.pu, lt, 1.5); rise(this.in, lt, 2.1, 10); rise(this.nt, lt, 2.5, 8);
  } });

const SUBS = [[0.1, 3.1, '구글이 로봇한테<br>몸짓을 가르치는 도구를 공개했어요.'],
  [3.3, 6.9, '사람 영상이랑 로봇 모델을 넣으면,<br>로봇용 손 인사를 만들어 줘요.'],
  [7.1, 11.3, 'Gemini가 채점하는데,<br>한 번만 흔들면 55점에서 막혀요.'],
  [11.5, 15.0, '너무 빠르거나 머리에 가까우면 탈락.<br>사람처럼, 하지만 더 천천히요.']];
REEL.scene({ id: 'subs', start: 0, end: DUR,
  setup(el) {
    this.box = h('div', 'a', el); css(this.box, { left: 0, right: 0, top: '1468px', display: 'flex', justifyContent: 'center' });
    this.sp = h('div', '', this.box); css(this.sp, { background: 'rgba(17,17,17,.78)', color: '#fff', fontSize: '36px', fontWeight: 700, lineHeight: 1.4, padding: '16px 34px', borderRadius: '34px', textAlign: 'center', maxWidth: '960px', letterSpacing: '-0.02em' });
    this.fade = h('div', 'full', el); css(this.fade, { background: BG, opacity: 0 });
  },
  render(lt) {
    let on = null; for (const x of SUBS) if (lt >= x[0] - 0.05 && lt <= x[1] + 0.1) on = x;
    if (on) { if (this.sp.innerHTML !== on[2]) this.sp.innerHTML = on[2]; css(this.box, { opacity: clamp((lt - on[0] + 0.05) / 0.12, 0, 1) * clamp((on[1] + 0.1 - lt) / 0.1, 0, 1) }); }
    else css(this.box, { opacity: 0 });
    css(this.fade, { opacity: prog(lt, DUR - 0.35, 0.35, ease.linear) });
  } });
