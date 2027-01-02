/* NO.44 새해 특집 — RM x SFMOMA에서 고른 6점, 로봇과 예술의 공통점·차이점 한 줄씩 (다크) */
const { ease, prog, clamp, lerp, css, h } = REEL;
const DUR = 21.0;   // 맨 앞 손글씨 인사 3.8초 + 작품 6점
REEL.config({ duration: DUR, fps: 30, width: 1080, height: 1920, audio: null });
const BG = '#0A0A0A', OR = '#F5A243', Y = '#FFE76A', M = 88;
const TITLE_T = 2.2;     // 0~2.2초: 제목(도라에몽 위, 크게)
const MSG_END_T = 6.6;   // 2.2~5.8초: Soojin 새해 인사(두 번째 장)
const B = [6.6, 8.6, 10.6, 12.6, 14.6, 16.6, 18.6, DUR];   // 작품 7점(두 번째 도라에몽 장면은 뺌, 벽 글·텍스트 그림 추가)
const HAND = 'GowunBatang';   // 1/1 사용자 선택(나눔펜은 잘 안 읽힘)
// 손글씨·편지 글꼴: [굵기, 서문 크기, 끝 인사 크기, 자간]
const HF = { NanumPen: [400, 112, 104, '0'], Gaegu: [700, 80, 80, '-0.01em'], GowunBatang: [700, 62, 64, '-0.03em'], Pretendard: [720, 66, 66, '-0.035em'] }[HAND];
const MSG_END = ['새해 복 많이 받으세요. 🍊'];   // 손글씨 글꼴(Gaegu 700 / NanumPen 400)
const MSG = ['올해도 사람만 할 수 있는 거', '더 많이 발견하고,', '여러 자국을 남길 수 있길요.', '', '새해 복 많이 받으세요.'];   // Soojin이 쓴 글 그대로
const st = document.createElement('style');
st.textContent = `#stage{background:${BG};color:#fff;font-family:Pretendard,sans-serif;letter-spacing:-0.02em} #stage *{box-sizing:border-box}
.k{font-weight:700;color:rgba(255,255,255,.9);font-size:26px;letter-spacing:.1em;text-shadow:0 1px 8px rgba(0,0,0,.4)}
.tt{position:absolute;left:${M}px;right:${M}px;top:292px;font-size:86px;font-weight:850;line-height:1.15;letter-spacing:-0.045em;text-shadow:0 2px 24px rgba(0,0,0,.4)}
.kk{position:absolute;left:${M}px;right:${M}px;top:244px;font-size:30px;font-weight:700;color:rgba(255,255,255,.92);text-shadow:0 1px 10px rgba(0,0,0,.45)}
.mm{position:absolute;left:88px;right:88px;top:512px;font-size:31px;font-weight:650;color:rgba(255,255,255,.9);text-shadow:0 1px 10px rgba(0,0,0,.5)}
.cr{position:absolute;left:${M}px;right:${M}px;top:1404px;font-size:25px;font-weight:600;color:rgba(255,255,255,.8);text-shadow:0 1px 8px rgba(0,0,0,.5)}`;
document.head.appendChild(st);
const YS = (t) => `<span class="y" style="color:${Y};display:inline-block;transform-origin:center 80%">${t}</span>`;
function chrome(el, page) {
  const top = h('div', 'a', el); css(top, { left: M + 'px', right: M + 'px', top: '120px', display: 'flex', justifyContent: 'space-between' });
  top.innerHTML = `<span class="k">NOT A ROBOT —— NO. 44 · <b style="color:${OR}">NEW YEAR</b></span><span class="k">${page}</span>`;
}
function rise(e, lt, t0, d = 20) { const p = prog(lt, t0, 0.45, ease.snap); css(e, { opacity: p, transform: `translateY(${(1 - p) * d}px)` }); }
function pop(root, lt, at) { const y = root.querySelector('.y'); if (y) y.style.transform = `scale(${1 + 0.06 * Math.max(0, 1 - Math.abs(lt - at) / 0.22)})`; }
function plate(el) {
  const cv = h('canvas', 'full', el); cv.width = 1080; cv.height = 1920; css(cv, { width: '1080px', height: '1920px' });
  const g1 = h('div', 'a', el); css(g1, { left: 0, right: 0, top: 0, height: '760px', background: 'linear-gradient(rgba(0,0,0,.66) 0%, rgba(0,0,0,.4) 48%, rgba(0,0,0,0) 100%)' });
  const g2 = h('div', 'a', el); css(g2, { left: 0, right: 0, top: '1300px', height: '620px', background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.45))' });
  const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; return c;
}
/* 가상 카메라: 원본 사진 좌표에서 (cx, cy, 폭) 사각형 a → b 로 이동. 높이 = 폭 × 16/9 */
function cam(c, img, a, b, p) {
  const cx = lerp(a[0], b[0], p), cy = lerp(a[1], b[1], p), w = lerp(a[2], b[2], p), hh = w * 16 / 9;
  c.drawImage(img, cx - w / 2, cy - hh / 2, w, hh, 0, 0, 1080, 1920);
}
/* 그림을 그림답게(1/1 사용자 "너무 클로즈업하니까 그림 같지가 않아"): 벽·액자 여백이 보이게 폭에 맞춰 놓고, 뒤는 같은 사진을 흐리고 어둡게 */
function framed(c, img, r, p) {
  const cs = Math.max(1080 / img.width, 1920 / img.height);
  c.filter = 'blur(40px) brightness(.45) saturate(1.1)';
  c.drawImage(img, (1080 - img.width * cs) / 2, (1920 - img.height * cs) / 2, img.width * cs, img.height * cs); c.filter = 'none';
  let sc = 1080 / r[2]; if (r[3] * sc > 1440) sc = 1440 / r[3];
  sc *= lerp(1.0, 1.04, p);
  const dw = r[2] * sc, dh = r[3] * sc, dx = 540 - dw / 2, dy = 1010 - dh / 2;
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 50; c.shadowOffsetY = 12;
  c.drawImage(img, r[0], r[1], r[2], r[3], dx, dy, dw, dh); c.restore();
}
const WORKS = [   // k = 작가 · 제목 · 연도(라벨·SFMOMA 기준), m = 작품 한 줄, t = 로봇과 예술 한 줄, r = 원본 사진에서 보여줄 영역(여백 포함)
  { img: 'p4', r: [0, 250, 1932, 2050], k: '손상기 · 〈공작도시 - 아이러니〉 1987', m: '잘 꾸민 거실에 걸린 작가 자신의 그림, 도시의 아이러니', t: `집에 들어올 로봇도<br>이 거실에 ${YS('어울려야')}` },
  { img: 'p1', r: [0, 0, 1512, 2016], k: '작자 미상 · 포켓몬 애니메이션 셀', m: 'TV 애니메이션을 만들던 손그림 한 장', t: `한 장씩 모이면<br>${YS('움직임')}이 된다` },
  { img: 'p9', r: [0, 0, 1932, 2576], k: '백남준 · 〈TV 부처〉 · SFMOMA 소장', m: '불상이 카메라에 찍힌 자기 모습을 TV로 바라본다', t: `화면 속 나를 보는 부처<br>로봇의 눈도 ${YS('카메라')}다` },
  { img: 'p10', r: [0, 0, 1932, 2000], k: 'RM x SFMOMA · 〈I Don’t Know But I Like It〉 방', m: 'RM이 직접 쓴 글 · “말로 설명은 안 되는데, 좋아.”', t: `이유 없이 좋은 것<br>로봇은 아직 ${YS('모른다')}` },
  { img: 'p11', r: [0, 50, 1932, 2050], k: '회색 하늘 · 월요일 · 청구서 · 이별…', m: '사람을 우울하게 만드는 것들을 적은 그림', t: `로봇은 월요일에도<br>기분이 ${YS('그대로')}` },
  { img: 'p5', r: [0, 0, 1512, 2016], k: '김종학 · 〈설경〉 2015', m: 'RM이 겨울마다 침실에 거는 그림', t: `오리는 연습 없이<br>얼음물을 ${YS('건넌다')}` },
  { img: 'p6', r: [0, 300, 1932, 1600], k: '강요배 · 〈Spring Sleep〉 2017', m: '봄볕 아래 잠든 고양이 · RM 소장', t: `로봇은 쉬지 않아도<br>우리는 ${YS('푹')} 쉬자` },
];
/* 사용자 요청(1/1): "삿포로 눈언덕에 눈이 흩날리는 듯한 거에 발자국 찍으면서 가는 두 사람" — 실제 영상이 없어 캔버스로 그린다(시간 t의 순수 함수) */
function snowWalk(cv, t) {
  const g = cv.getContext('2d'), W = 540, H = 960;
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#24324C'); gr.addColorStop(0.55, '#5E7192'); gr.addColorStop(1, '#8C9BB6');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(200,212,232,.35)'; g.beginPath(); g.moveTo(0, 690); g.quadraticCurveTo(160, 640, 330, 675); g.quadraticCurveTo(450, 700, 540, 660); g.lineTo(540, 960); g.lineTo(0, 960); g.fill();
  const hillY = x => 780 - 60 * Math.sin((x / W) * Math.PI * 0.9 + 0.35);
  gr = g.createLinearGradient(0, 700, 0, H); gr.addColorStop(0, '#DCE4F0'); gr.addColorStop(1, '#A9B6CC');
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, hillY(0)); for (let x = 0; x <= W; x += 10) g.lineTo(x, hillY(x)); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  const x0 = 90, v = 38, head = x0 + v * t;                          // 두 사람은 왼쪽에서 오른쪽으로 천천히
  g.fillStyle = 'rgba(70,86,116,.55)';
  for (let k = 0; x0 + k * 9 < head - 14; k++) for (const [dx, dy] of [[0, 6], [-16, 12]]) {
    const fx = x0 + k * 9 + dx, fy = hillY(fx) + dy + (k % 2 ? 3 : -1);
    g.beginPath(); g.ellipse(fx, fy, 3.2, 1.6, 0, 0, Math.PI * 2); g.fill();
  }
  for (const [dx, hgt] of [[0, 40], [-16, 35]]) {
    const px = head + dx, py = hillY(px) + 4, bob = Math.abs(Math.sin(t * 6 + dx)) * 2;
    g.fillStyle = '#1E2433';
    g.beginPath(); g.roundRect(px - 6, py - hgt - bob, 12, hgt * 0.72, 5); g.fill();
    g.beginPath(); g.arc(px, py - hgt - 6 - bob, 6, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 260; i++) {                                   // 흩날리는 눈
    const r1 = Math.sin(i * 12.9898) * 43758.5453, r2 = Math.sin(i * 78.233) * 12543.123, fr = v => v - Math.floor(v);
    const sp = 40 + fr(r1 * 3) * 70, sz = 1.2 + fr(r2) * 2.8;
    const y = (fr(r2 * 7) * (H + 40) + sp * t) % (H + 40) - 20, x = (fr(r1) * W + Math.sin(t * 1.3 + i) * 14 + t * 18) % W;
    g.fillStyle = `rgba(255,255,255,${0.5 + fr(r1 * 5) * 0.45})`; g.beginPath(); g.arc(x, y, sz, 0, Math.PI * 2); g.fill();
  }
}

/* 제목(0~2.2초): 가장 눈에 띄는 도라에몽 얼굴 위에 크고 깔끔하게 (사용자 1/1) */
REEL.scene({ id: 'title', start: 0, end: TITLE_T,
  setup(el) {
    this.im = REEL.img('../assets/photos/p2.jpg'); this.c = plate(el);
    this.t = h('div', 'a', el); css(this.t, { left: M + 'px', right: M + 'px', top: '250px', fontSize: '96px', fontWeight: 880, lineHeight: 1.14, letterSpacing: '-0.05em', textShadow: '0 2px 28px rgba(0,0,0,.45)' });
    this.t.innerHTML = `BTS RM이 고른<br>SF MoMA 그림 앞에서<br><span style="color:${Y}">로봇 생각</span>`;
    chrome(el, '');
  },
  render(lt) { framed(this.c, this.im, [0, 0, 1512, 2016], clamp(lt / TITLE_T, 0, 1) * 0.5); } });

/* 서문(0~3.8초): 손상기 거실 그림을 어둡게 깔고, Soojin이 쓴 새해 인사를 크게 손글씨로. 첫 프레임부터 첫 줄이 보인다 */
REEL.scene({ id: 'msg', start: TITLE_T - 0.3, end: MSG_END_T,
  setup(el) {
    this.root = el; this.c = plate(el); this.gf = Array.from({ length: 161 }, (_, i) => REEL.img(`../assets/gull/${String(i + 1).padStart(4, '0')}.jpg`));   // Soojin 영상 IMG_0442(바닷가 갈매기, 구구와 어울림)
    const box = h('div', 'a', el); css(box, { left: '110px', right: '110px', top: '0', bottom: '0', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', color: '#F3EEE4', textShadow: '0 2px 18px rgba(0,0,0,.7), 0 0 4px rgba(0,0,0,.5)' });   // 그림 없이 조용한 바탕 위 편지(사용자 "그림이랑 글이 섞여서 잘 안 읽혀")
    this.k = h('div', '', box); css(this.k, { fontSize: '30px', fontWeight: 650, color: '#D9B36A', letterSpacing: '0.14em', marginBottom: '64px' }); this.k.textContent = 'Happy New Year 2027 🍊';
    this.L = MSG.map(t => { const d = h('div', '', box); css(d, { fontFamily: HAND, fontWeight: HF[0], fontSize: '60px', letterSpacing: HF[3], lineHeight: 1.62, minHeight: '48px' }); d.textContent = t; return d; });
    this.sig = h('div', '', box); css(this.sig, { display: 'flex', alignItems: 'center', gap: '16px', marginTop: '70px' });
    const gi = REEL.img('../assets/gugu.svg'); css(gi, { width: '88px', height: 'auto' });
    this.sig.innerHTML = `<span style="font-family:${HAND};font-weight:${HF[0]};font-size:46px;letter-spacing:${HF[3]};color:#D9B36A">구구 드림</span>`; this.sig.prepend(gi);
    const top = h('div', 'a', el); css(top, { left: M + 'px', right: M + 'px', top: '120px' }); top.innerHTML = `<span class="k">NOT A ROBOT —— NO. 44 · <b style="color:${OR}">NEW YEAR</b></span>`;
  },
  render(lt) {
    this.root.style.opacity = clamp(lt / 0.3, 0, 1); lt -= 0.3;
    const fi = clamp(Math.floor(Math.max(lt + 0.3, 0) * 30 * 0.92), 0, 160);   // 0.92배 살짝 슬로
    const c = this.c; c.filter = 'blur(7px) saturate(.9)'; c.drawImage(this.gf[fi], -24, -42, 1128, 2004); c.filter = 'none';
    c.fillStyle = 'rgba(14,16,20,.52)'; c.fillRect(0, 0, 1080, 1920);
    this.L.forEach(d => css(d, { opacity: 1 }));
    const g = prog(lt, 0.5, 0.45, ease.outBack || ease.outCubic); css(this.sig, { opacity: g, transform: `translateY(${(1 - g) * 18}px)` });   // 첫 프레임부터 전부 보인다(사용자 "서문에 바로 보여줘")
  } });

WORKS.forEach((w, i) => {
  const t0 = B[i], t1 = B[i + 1], L = t1 - t0, last = i === WORKS.length - 1;
  const XF = 0.3;   // 장면 사이 0.3초 디졸브(밝기 급변 = 섬광 방지)
  REEL.scene({ id: 's' + (i + 1), start: t0 - XF, end: last ? DUR : t1,
    setup(el) {
      this.el = el; this.im = REEL.img(`../assets/photos/${w.img}.jpg`); this.c = plate(el);
      if (false) { this.hk = h('div', 'kk', el); this.hk.textContent = 'RM x SFMOMA에서 고른 6점';
        this.ht = h('div', 'tt', el); this.ht.innerHTML = `그림 앞에서<br>${YS('로봇')} 생각`; css(this.ht, { fontSize: '104px' }); }
      this.k = h('div', 'kk', el); this.k.textContent = w.k;
      this.t = h('div', 'tt', el); this.t.innerHTML = w.t;
      this.m = h('div', 'mm', el); this.m.textContent = w.m;
      if (false) { this.end = h('div', 'a', el);   // 끝 새해 인사는 사용자 요청으로 뺌
 css(this.end, { left: M + 'px', right: M + 'px', top: '700px', textShadow: '0 2px 24px rgba(0,0,0,.6)' });
        this.endK = h('div', '', this.end); css(this.endK, { fontSize: '34px', fontWeight: 750, color: Y, marginBottom: '30px', fontFamily: 'Pretendard' }); this.endK.textContent = 'Happy New Year 2027 🍊';
        this.endL = MSG_END.map(t => { const d = h('div', '', this.end); css(d, { fontFamily: HAND, fontWeight: HF[0], fontSize: HF[2] + 'px', letterSpacing: HF[3], lineHeight: 1.32, minHeight: '30px', color: '#fff' }); d.textContent = t; return d; }); }
      chrome(el, `0${i + 1} / 0${WORKS.length}`);
    },
    render(lt) {
      css(this.el, { opacity: clamp(lt / XF, 0, 1) }); lt -= XF;
      const p = ease.inOutQuad(clamp(lt / L, 0, 1));
      const punch = 1;
      framed(this.c, this.im, w.r, p);
      let tIn = 0.0;
      if (false) {                                     // (예전 첫 장면 제목, 지금은 title 장면으로 분리)는 새해 인사, 그다음 작품 한 줄
        const o = prog(lt, 1.3, 0.2, ease.linear);
        css(this.hk, { opacity: 1 - o }); css(this.ht, { opacity: 1 - o, transform: `translateY(${-40 * o}px)` }); pop(this.ht, lt, 0.7);
        tIn = 1.45;
      }
      if (lt >= tIn) { rise(this.k, lt, tIn + 0.05, 8); rise(this.t, lt, tIn, 18); rise(this.m, lt, tIn + 0.3, 8); pop(this.t, lt, tIn + 0.75); }
      else { css(this.k, { opacity: 0 }); css(this.t, { opacity: 0 }); css(this.m, { opacity: 0 }); }
      if (false) {                                        // (끝 인사 없음) 1.6초 뒤: 제목을 걷고 손글씨 새해 인사(줄마다 차례로)
        const e = prog(lt, 1.7, 0.3, ease.snap);
        if (e > 0) { css(this.k, { opacity: 1 - e }); css(this.t, { opacity: 1 - e }); css(this.m, { opacity: 1 - e }); }
        this.c.fillStyle = `rgba(0,0,0,${0.48 * e})`; this.c.fillRect(0, 0, 1080, 1920);
        css(this.endK, { opacity: prog(lt, 1.8, 0.3, ease.snap) });
        this.endL.forEach((d, j) => { const q = prog(lt, 1.9 + j * 0.2, 0.35, ease.snap); css(d, { opacity: q, transform: `translateY(${(1 - q) * 16}px)` }); });
      }
    } });
});
REEL.scene({ id: 'fade', start: 0, end: DUR, setup(el) { this.f = h('div', 'full', el); css(this.f, { background: BG, opacity: 0 }); },
  render(lt) { css(this.f, { opacity: prog(lt, DUR - 0.3, 0.3, ease.linear) }); } });
