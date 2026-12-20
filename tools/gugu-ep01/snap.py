import asyncio, sys
from playwright.async_api import async_playwright
TS=[float(x) for x in sys.argv[1].split(",")]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1080,"height":1920},device_scale_factor=1)
        await pg.goto("file:///home/claude/ep01/reel.html")
        await pg.evaluate("""async()=>{const s='일하고육아하고살다엄마놀아줘띵동주제로한항복냠구구응답없음기다리기먹이기비슷한또꾸르륵냠타닥속보공개또투자조원확장시작공장데모예고임박빨래개는뇌칩임상수출통제신기록경신새가격팔대배송두뇌올린글쓰는중그리고요즘있는다음가끔요구구의글방밤11시47분뉴스말고가끔쓰는글매일로봇뉴스를꼭꼭씹어먹다보면세상이어디로가는지체할것같을때가있어요비슷한소식이또꺼억소화중멈춤그럴땐아주랜덤하게마음의소리를써요빠른지겨울여기서천천히얘기해요프로필링크에있어요짠초코';await Promise.all(['Jua','Gaegu'].map(f=>document.fonts.load('40px '+f,s)));await document.fonts.load('700 40px Gaegu',s+'세상은왜이렇게빠를까로봇이빨래를개면나는뭘개지아무튼초코우유는맛있다뜨끈');await document.fonts.ready;}""")
        for t in TS:
            await pg.evaluate(f"setT({t})"); await pg.wait_for_timeout(60)
            await pg.screenshot(path=f"/home/claude/ep01/st_{t:05.2f}.jpg",type="jpeg",quality=80)
        await b.close()
asyncio.run(main())
