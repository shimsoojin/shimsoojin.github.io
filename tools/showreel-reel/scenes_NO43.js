/* NO.43 v2 Tesla Optimus Gen 3 — 포인트는 축구가 아니라 '원격 조종 없음' (다크 · ROBOT) */
const { ease, prog, win, kf, spring, clamp, lerp, rand, noise, split, stagger, css, h, s, cue } = REEL;
const DUR = 15.0;
REEL.config({ duration: DUR, fps: 30, width: 1080, height: 1920, audio: null });
const BG = '#0A0A0A', TX = '#F5F5F5', SUB = '#8A8A8A', OR = '#F5A243', Y = '#FFE76A';
const M = 88;
const B = [0, 3.6, 7.4, 11.2, DUR];
const NF = { S1: 53, S2: 77, S3: 71, S4: 89 };
const seq = (dir, n) => Array.from({ length: n }, (_, i) => REEL.img(`../assets/vid2/${dir}/${String(i + 1).padStart(4, '0')}.jpg`));
const st = document.createElement('style');
st.textContent = `#stage{background:${BG};color:${TX};font-family:Pretendard,sans-serif;letter-spacing:-0.02em} #stage *{box-sizing:border-box}
.k{font-weight:700;color:rgba(255,255,255,.8);font-size:26px;letter-spacing:.1em}`;
document.head.appendChild(st);
function chrome(el, page) {
  const top = h('div', 'a', el); css(top, { left: M + 'px', right: M + 'px', top: '120px', display: 'flex', justifyContent: 'space-between' });
  top.innerHTML = `<span class="k">NOT A ROBOT —— NO. 43 · <b style="color:${OR}">ROBOT</b></span><span class="k">0${page} / 04</span>`;
  const ft = h('div', 'a', el); css(ft, { left: M + 'px', top: '162px', fontSize: '22px', fontWeight: 600, color: 'rgba(255,255,255,.6)' }); ft.textContent = 'Video · Tesla';
}
function rise(e, lt, t0, d = 24) { const p = prog(lt, t0, 0.5, ease.snap); css(e, { opacity: p, transform: `translateY(${(1 - p) * d}px)` }); }
const BAND_Y = 494, BAND_H = 972;
/* 장면: 뒤는 같은 영상을 크게 흐리게, 가운데 띠는 선명하게(가상 카메라가 로봇을 따라감) */
function mk(id, t0, t1, seg, rate, kicker, title, page, tsize, extra) {
  REEL.scene({ id, start: t0, end: t1,
    setup(el) {
      this.f = seq(seg, NF[seg]);
      this.bg = h('canvas', 'full', el); this.bg.width = 540; this.bg.height = 960; this.bgc = this.bg.getContext('2d'); css(this.bg, { width: '1080px', height: '1920px' });
      const dim = h('div', 'full', el); css(dim, { background: 'rgba(10,10,10,.58)' });
      this.cv = h('canvas', 'a', el); this.cv.width = 1080; this.cv.height = BAND_H; css(this.cv, { left: 0, top: BAND_Y + 'px', width: '1080px', height: BAND_H + 'px' });
      const fd = h('div', 'a', el); css(fd, { left: 0, right: 0, top: BAND_Y + 'px', height: BAND_H + 'px', background: 'linear-gradient(rgba(10,10,10,.55) 0%, rgba(10,10,10,0) 7%, rgba(10,10,10,0) 93%, rgba(10,10,10,.55) 100%)' });
      this.kick = h('div', 'a', el); css(this.kick, { left: M + 'px', right: M + 'px', top: '248px', fontSize: '30px', fontWeight: 700, color: 'rgba(255,255,255,.9)' }); this.kick.innerHTML = kicker;
      this.t = h('div', 'a', el); css(this.t, { left: M + 'px', right: M + 'px', top: '292px', fontSize: (tsize || 84) + 'px', fontWeight: 850, lineHeight: 1.16, letterSpacing: '-0.045em', color: '#fff' }); this.t.innerHTML = title;
      if (extra) { this.ex = h('div', 'a', el); css(this.ex, { left: M + 'px', right: M + 'px', top: (BAND_Y + BAND_H + 14) + 'px', fontSize: '26px', fontWeight: 600, color: 'rgba(255,255,255,.62)' }); this.ex.innerHTML = extra; }
      chrome(el, page);
    },
    render(lt) {
      const n = this.f.length, fp = clamp(lt * 30 * rate, 0, n - 1.001), i = Math.floor(fp), fr_ = fp - i;
      const z = lerp(1.0, 1.05, lt / (t1 - t0)), cw = 1080 / z, ch = 972 / z, sx = (1080 - cw) / 2, sy = (972 - ch) / 2;
      const c = this.cv.getContext('2d'); c.globalAlpha = 1; c.drawImage(this.f[i], sx, sy, cw, ch, 0, 0, 1080, BAND_H);
      c.globalAlpha = fr_; c.drawImage(this.f[Math.min(i + 1, n - 1)], sx, sy, cw, ch, 0, 0, 1080, BAND_H); c.globalAlpha = 1;
      const g = this.bgc; g.filter = 'blur(16px)'; g.drawImage(this.f[i], 240, 0, 600, 972, -40, -40, 620, 1040); g.filter = 'none';
      if (t0 === 0) { css(this.kick, { opacity: 1 }); css(this.t, { opacity: 1 }); } else { rise(this.kick, lt, 0.05, 8); rise(this.t, lt, 0.0, 18); }
      const y = this.t.querySelector('.y'); if (y) y.style.transform = `scale(${1 + 0.12 * Math.max(0, 1 - Math.abs(lt - 0.7) / 0.25)})`;
      if (this.ex) rise(this.ex, lt, 0.8, 8);
    } });
}
const YS = `style="color:${Y};display:inline-block"`;
const TOG = `<span style="display:inline-flex;align-items:center;gap:18px;font-size:40px;margin-top:-14px">원격 조종 <span class="tg" style="position:relative;display:inline-block;width:124px;height:60px;border-radius:30px;background:${OR}"><span class="kn" style="position:absolute;top:6px;left:70px;width:48px;height:48px;border-radius:24px;background:#fff"></span></span><span class="tl" style="color:${OR};font-weight:850;min-width:90px">ON</span></span>`;
mk('s1', 0, B[1] - 0.5 / 30, 'S1', 0.49, `오늘의 로봇 NO.43 · <span style="color:${OR}">Tesla Optimus Gen 3</span>`, `축구보다 중요한 건<br>원격 조종 <span class="y" ${YS}>0</span>`, 1);
mk('s2', B[1] - 0.5 / 30, B[2] - 0.5 / 30, 'S2', 0.67, TOG, `이번엔<br>카메라와 로봇 <span class="y" ${YS}>칩</span>만`, 2);
mk('s3', B[2] - 0.5 / 30, B[3] - 0.5 / 30, 'S3', 0.62, `이번 주 · 1X NEO도`, `원격 조종을<br>기본에서 <span class="y" ${YS}>뺐다</span>`, 3);
mk('s4', B[3] - 0.5 / 30, DUR, 'S4', 0.77, `Tesla 공개 영상 · 무편집 3분 경기`, `뒤에 사람이 없어야<br>곁에 <span class="y" ${YS}>둔다</span>`, 4, 84, '원격 조종 없음은 테슬라 주장 · 독립 검증 전');
/* s2 토글: 0.9초에 ON → OFF로 탁 꺼짐 */
REEL.scene({ id: 'tog', start: B[1], end: B[2] - 0.5 / 30, setup() {}, render(lt) {
  const p = prog(lt, 0.9, 0.22, ease.snap);
  document.querySelectorAll('.kn').forEach(k => k.style.left = lerp(70, 6, p) + 'px');
  document.querySelectorAll('.tg').forEach(t => t.style.background = p > 0.5 ? '#48484A' : OR);
  document.querySelectorAll('.tl').forEach(t => { const off = p > 0.5; t.textContent = off ? 'OFF' : 'ON'; t.style.color = off ? '#fff' : OR; });
} });

const SUBS = [];
REEL.scene({ id: 'subs', start: 0, end: DUR,
  setup(el) {
    this.box = h('div', 'a', el); css(this.box, { left: 0, right: 0, top: '1524px', display: 'flex', justifyContent: 'center' });
    this.sp = h('div', '', this.box); css(this.sp, { background: 'rgba(17,17,17,.78)', color: '#fff', fontSize: '35px', fontWeight: 720, lineHeight: 1.36, padding: '16px 34px', borderRadius: '34px', textAlign: 'center', maxWidth: '944px' });
    this.fade = h('div', 'full', el); css(this.fade, { background: BG, opacity: 0 });
  },
  render(lt) {
    let on = null; for (const x of SUBS) if (lt >= x[0] - 0.05 && lt <= x[1] + 0.1) on = x;
    if (on) { if (this.sp.innerHTML !== on[2]) this.sp.innerHTML = on[2]; css(this.box, { opacity: clamp((lt - on[0] + 0.05) / 0.12, 0, 1) * clamp((on[1] + 0.1 - lt) / 0.1, 0, 1) }); }
    else css(this.box, { opacity: 0 });
    css(this.fade, { opacity: prog(lt, DUR - 0.35, 0.35, ease.linear) });
  } });
