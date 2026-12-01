import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
import sys; sys.path.insert(0,D if False else os.path.dirname(os.path.abspath(__file__)))
from gugu import gugu, bubble, teacher, teacher2
D=os.path.dirname(os.path.abspath(__file__)); F=D+"/package/dist/web/static/woff2"; FR=D+"/fr"
BG="#FFF6E5"; INK="#1F1B16"; SUB="#8C8174"; LINE="#EADFCB"
C={"ROBOT":"#D9771F","BRAIN":"#7C5CE0","FUNDING":"#138A43"}
fonts="".join(f"@font-face{{font-family:P;font-weight:{w};src:url('file://{F}/Pretendard-{n}.woff2')}}" for w,n in [(400,"Regular"),(500,"Medium"),(600,"SemiBold"),(700,"Bold"),(800,"ExtraBold")])
base=f"""<style>{fonts}*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1080px;height:1350px;background:{BG};color:{INK};font-family:P;overflow:hidden;word-break:keep-all;-webkit-font-smoothing:antialiased}}
.top{{position:absolute;left:72px;right:72px;top:62px;display:flex;justify-content:space-between;font-size:26px;font-weight:600;color:{SUB};letter-spacing:-.2px}}
.top b{{color:{INK};font-weight:700}}
.foot{{position:absolute;left:72px;right:72px;bottom:62px;display:flex;justify-content:space-between;font-size:24px;color:{SUB};font-weight:500}}
.card{{position:absolute;left:64px;right:64px;top:128px;height:560px;border-radius:40px;overflow:hidden;background:#E9DFCF}}
.card img{{width:100%;height:100%;object-fit:cover}}
</style>"""
def top(n): return f'<div class="top"><span><b>not a robot</b>&nbsp;&nbsp;이번 주 로봇 5</span><span>{n} / 7</span></div>'
SEQ=D+"/seq"
def cover():
    def card(id_,src,x,w,h,op,bl,extra=""):
        return f'<div style="flex:none;position:relative;width:{w}px;height:{h}px;border-radius:{32 if op==1 else 24}px;overflow:hidden;opacity:{op};filter:blur({bl}px);box-shadow:0 30px 60px -20px rgba(31,27,22,{0.35 if op==1 else 0.12})"><img id="{id_}" src="{src}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:{x}">{extra}</div>'
    hero_b=f'<img id="hb" src="file://{SEQ}/fb/001.jpg" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%;opacity:0">'
    cards=card("t",f"file://{SEQ}/ta/001.jpg","50% 50%",320,230,0.75,1.2)+card("h",f"file://{SEQ}/fb/001.jpg","50% 30%",600,420,1,0,hero_b)+card("n",f"file://{SEQ}/n/001.jpg","30% 40%",320,230,0.75,1.2)
    return base+f"""{top(1)}
<div style="position:absolute;left:0;right:0;top:180px;text-align:center">
<div style="font-size:30px;font-weight:600;color:{C['ROBOT']};letter-spacing:-.2px">11월 4주차 · 이번 주 로봇 5</div>
<div style="margin-top:22px;font-size:126px;font-weight:800;letter-spacing:-6px;line-height:1.06">로봇 데모,<br>진짜야?</div>
<div style="margin-top:32px;font-size:33px;font-weight:500;color:{SUB};line-height:1.45;letter-spacing:-.5px">머스크는 ‘연출’이라 했고,<br>Figure는 테이블을 옮겼다.</div></div>
<div style="position:absolute;left:0;right:0;top:700px;height:480px;display:flex;justify-content:center;align-items:center;gap:26px;-webkit-mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.4) 10%,#000 32%,#000 68%,rgba(0,0,0,.4) 90%,transparent 100%)">{cards}</div>
<div id="gw" style="position:absolute;left:748px;top:960px;transform-origin:50% 100%">{teacher2(184)}</div>
<div id="bb" style="position:absolute;left:668px;top:866px;transform-origin:85% 100%">{bubble("지난주, 정리해줄게",tail="right",size=27)}</div>
<div id="bb2" style="position:absolute;left:640px;top:866px;transform-origin:88% 100%;opacity:0">{bubble("1번, 사과 테스트부터",tail="right",size=27)}</div>
<div style="position:absolute;left:0;right:0;bottom:112px;text-align:center;font-size:24px;font-weight:600;color:{SUB};letter-spacing:3px">FIGURE · TESLA · COPROD · NEURALINK · XPENG</div>
<div class="foot"><span>Video · 각 회사 공식 영상</span><span>넘겨보기 →</span></div>"""
def news(n,cat,co,num,unit,line,src,vid,img,pos="center",q="",note="",g=None,pos2=None):
    c=C[cat]
    return base+f"""{top(n)}<div class="card" style="position:absolute"><img id="v" src="file://{FR}/{img}" style="position:absolute;inset:0;object-position:{pos}"><img id="v2" src="file://{FR}/{img}" style="position:absolute;inset:0;object-position:{pos2 or pos};opacity:0"></div>
<div style="position:absolute;left:84px;right:84px;top:736px">
<div style="font-size:28px;font-weight:700;color:{c};letter-spacing:.5px">{cat}<span style="color:{SUB};font-weight:600;letter-spacing:-.2px">&nbsp;&nbsp;·&nbsp;&nbsp;{co}</span></div>
{f'<div style="margin-top:22px;font-size:34px;font-weight:600;color:{SUB};letter-spacing:-.5px">{q}</div>' if q else ''}
<div style="margin-top:{4 if q else 14}px;display:flex;align-items:baseline;gap:10px"><span style="font-size:172px;font-weight:700;letter-spacing:-7px;line-height:1.02">{num}</span><span style="font-size:56px;font-weight:700;letter-spacing:-1.5px;color:{c}">{unit}</span></div>
<div style="margin-top:18px;font-size:38px;font-weight:600;line-height:1.42;letter-spacing:-.9px">{line}</div>
{f'<div style="margin-top:14px;font-size:25px;font-weight:500;color:{SUB}">{note}</div>' if note else ''}</div>
<div class="foot"><span>Video · {vid}&nbsp;&nbsp;|&nbsp;&nbsp;Source · {src}</span><span></span></div>"""
def think():
    return base+f"""{top(7)}
<div style="position:absolute;left:0;right:0;top:250px;text-align:center;padding:0 90px">
<div style="font-size:30px;font-weight:600;color:{C['ROBOT']}">구구 생각</div>
<div style="margin-top:30px;font-size:74px;font-weight:700;line-height:1.3;letter-spacing:-3px">로봇 실력은<br>잘 된 한 번이 아니라,<br><span id="hl" style="color:{C['ROBOT']}">테이블이 움직였을 때</span><br>보인다.</div></div>
<div id="poll" style="position:absolute;left:84px;right:84px;top:850px;text-align:center">
<div style="font-size:34px;font-weight:600;color:{SUB}">로봇, 뭘 보면 믿게 돼?</div>
<div style="margin-top:28px;display:flex;gap:18px"><span style="flex:1;border-radius:999px;border:2px solid {INK};padding:28px 0;font-size:36px;font-weight:700">데모 영상</span><span style="flex:1;border-radius:999px;border:2px solid {INK};padding:28px 0;font-size:36px;font-weight:700">실제 배치 숫자</span></div>
<div style="margin-top:44px;font-size:28px;font-weight:500;color:{SUB}">매주 한 번, 이번 주 로봇 5 · 저장해두기</div></div>
<div class="foot"><span>@notarobotsf</span><span style="display:flex;align-items:center;gap:12px">from SF 구구</span></div>"""
slides=[cover(),
 news(2,"ROBOT","Figure 03","41","초","머스크 “데모는 연출이다.”<br>테이블을 옮겨도, 따라가서 다시 집었다.","Interesting Engineering","Figure","bg_24.jpg","center 40%",pos2="0% 30%",note="회사 공개 데모 · 독립 검증 전",g=("surprised","사과는 무사함")),
 news(3,"BRAIN","Tesla FSD v15","0","대","하늘 시점 ‘Reality View’는 찍은 게 아니다.<br>차 카메라 영상으로 AI가 실시간으로 그린다.","Electrek","Tesla","bg_20.jpg",q="이 하늘 시점, 차 위에 달린 카메라는?",g=("default","위를 봤는데… 없음")),
 news(4,"FUNDING","coprod","$6","M","로봇 부품을 버스 1줄, API 1개로.<br>하드웨어 1~3년을 몇 달로.","Tech Funding News","coprod","bg_21.jpg",note="프리시드 $600만 · “몇 달”은 회사 주장",g=("happy","선 정리 끝")),
 news(5,"BRAIN","Neuralink","약 26","명","뇌 칩 테스트 참가자.<br>‘움직이려는 신호’를 읽어 말과 글로 바꾼다.","Fortune","Neuralink","bg_22.jpg","center 35%",note="아직 임상 단계 · FDA 승인 전"),
 news(6,"ROBOT","XPENG IRON","1,500","개+","몸 주요 부위 80% 이상을 덮은 촉각 센서.<br>2027년 1분기, 매장에서 일을 배운다.","CnEVPost","XPENG","bg_23.jpg","center 28%",g=("happy","간지럼 많이 탈 듯")),
 think()]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1080,"height":1350},device_scale_factor=2)
        for i,h in enumerate(slides,1):
            open(f"{D}/s.html","w").write("<html><head><meta charset='utf-8'></head><body>"+h+"</body></html>"); await pg.goto(f"file://{D}/s.html")
            await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(300)
            f=f"{D}/out/big{i}.png"; await pg.screenshot(path=f)
            Image.open(f).convert("RGB").resize((1080,1350),Image.LANCZOS).save(f"{D}/out/notarobotsf_week48_{i:02d}.jpg",quality=95,subsampling=0)
        await b.close()

import glob
def frames(d,speed=1.0):
    fs=sorted(glob.glob(f"{SEQ}/{d}/*.jpg"))
    return [fs[min(int(i*speed),len(fs)-1)] for i in range(int(len(fs)/speed))]
def plan(segs,N=180,X=8):
    # returns per-frame (a, b, opacity_of_b)
    segs=[s for s in segs]; total=sum(len(x) for x in segs)
    seq=[]; 
    for k,sg in enumerate(segs): seq+= [(k,f) for f in sg]
    seq=[seq[int(i*len(seq)/N)] for i in range(N)]
    out=[]
    for i,(k,f) in enumerate(seq):
        nxt_change=next((j for j in range(i,min(i+X,N)) if seq[j][0]!=k),None)
        if nxt_change is not None and len(segs)>1:
            t=(X-(nxt_change-i))/X; out.append((f,seq[nxt_change][1],t))
        elif i>=N-X:
            t=(i-(N-X))/X; out.append((f,seq[0][1],t))
        else: out.append((f,f,0))
    return out
SPECS={2:[frames("fa"),frames("f3")],3:[frames("ta"),frames("tb")],4:[frames("c1",0.5)],5:[frames("n",0.55)],6:[frames("x1"),frames("x2")]}
import math
def gmotion(i):
    t=i/30.0
    def pop(t0,t1):
        if t<t0 or t>t1: return 0.0
        x=(t-t0)/0.3
        if x<1: return min(1.08,x*(1+0.15*math.sin(math.pi*x)))
        if t>t1-0.25: return max(0,(t1-t)/0.25)
        return 1.0
    W=420
    if t<1.3: u=t/1.3; x=W*(1-(1-(1-u)**0)*(1-(1-u)**2)) ; x=W*(1-u)**2 ; walking=True
    elif t>6.9: u=(t-6.9)/1.1; x=W*u**2; walking=True
    else: x=0; walking=False
    if walking:
        ph=2*math.pi*t*2.6
        tilt=7*math.sin(ph); bob=-9*abs(math.sin(ph/2*2)); fl=-10*max(0,math.sin(ph)); fr=-10*max(0,-math.sin(ph)); arm=4*math.sin(ph)
    else:
        tap=0; ph=((t-1.3)%2.0)
        for c in (0.4,0.85):
            d=ph-c
            if 0<=d<0.3: tap=max(tap,math.sin(math.pi*d/0.3))
        arm=-11*tap; tilt=2.5*math.sin(2*math.pi*t/3.0)-3; bob=-4*abs(math.sin(math.pi*t/1.0)); fl=fr=0
    bs=pop(1.4,4.3); bs2=pop(4.4,6.75)
    talking=(1.5<t<2.9) or (4.5<t<5.9)
    bk=1+0.35*abs(math.sin(2*math.pi*t*3.2)) if talking else 1
    bl=(3.4<t<3.55)
    return dict(arm=arm,bob=bob,tilt=tilt,bs=bs,bs2=bs2,x=x,fl=fl,fr=fr,bk=bk,blk=bl)
async def anim():
    N=180; os.makedirs(f"{D}/anim",exist_ok=True)
    fb=frames("fb"); fa=frames("fa"); T=frames("ta")+frames("tb"); NN=frames("n",0.55)
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1080,"height":1350},device_scale_factor=2)
        for si in ONLY:
            N=240 if si==1 else 180
            od=f"{D}/anim/s{si}"; os.makedirs(od,exist_ok=True)
            open(f"{D}/s.html","w").write("<html><head><meta charset='utf-8'></head><body>"+slides[si-1]+"</body></html>"); await pg.goto(f"file://{D}/s.html"); await pg.evaluate("document.fonts.ready")
            for i in range(N):
                if si==1:
                    hp=plan([fb,fa],N=N)[i]
                    args=dict(h=hp[0],hb=hp[1],ob=hp[2],t=T[int(i*len(T)/N)],n=NN[int(i*len(NN)/N)],**gmotion(i))
                    js="""(a)=>{const g=id=>document.getElementById(id);g('h').src='file://'+a.h;g('hb').src='file://'+a.hb;g('hb').style.opacity=a.ob;g('t').src='file://'+a.t;g('n').src='file://'+a.n;g('eyesO').style.opacity=a.blk?0:1;g('eyesC').style.opacity=a.blk?1:0;g('arm').setAttribute('transform',`rotate(${a.arm} 30 168)`);g('gw').style.transform=`translate(${a.x}px,${a.bob}px) rotate(${a.tilt}deg)`;g('bb').style.transform=`scale(${a.bs})`;g('bb').style.opacity=Math.min(1,a.bs*1.5);g('bb2').style.transform=`scale(${a.bs2})`;g('bb2').style.opacity=Math.min(1,a.bs2*1.5);g('footL').setAttribute('transform',`translate(0,${a.fl})`);g('footR').setAttribute('transform',`translate(0,${a.fr})`);g('beak').style.transform=`scaleY(${a.bk})`;return Promise.all([...document.images].map(im=>im.decode().catch(()=>{})))}"""
                elif si==7:
                    t=i/30; e=lambda x:max(0,min(1,x)); ease=lambda x:1-(1-x)**3
                    args=dict(hl=ease(e((t-0.4)/0.8)),poll=ease(e((t-1.0)/0.7)))
                    js="""(a)=>{const g=id=>document.getElementById(id);g('hl').style.color=`rgba(${Math.round(31+(217-31)*a.hl)},${Math.round(27+(119-27)*a.hl)},${Math.round(22+(31-22)*a.hl)},1)`;g('poll').style.opacity=a.poll;g('poll').style.transform=`translateY(${(1-a.poll)*24}px)`}"""
                else:
                    pa,pb,o=plan(SPECS[si])[i]
                    args=dict(a=pa,b=pb,o=o)
                    js="""(x)=>{const g=id=>document.getElementById(id);g('v').src='file://'+x.a;g('v2').src='file://'+x.b;g('v2').style.opacity=x.o;return Promise.all([...document.images].map(im=>im.decode().catch(()=>{})))}"""
                await pg.evaluate(js,args)
                await pg.screenshot(path=f"{od}/{i:03d}.png")
        await b.close()
asyncio.run(main())
ONLY=[1] if "--cover" in sys.argv else ([7] if "--last" in sys.argv else range(1,8))
if "--anim" in sys.argv: asyncio.run(anim())