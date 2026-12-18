import asyncio, io, os
from playwright.async_api import async_playwright
from PIL import Image
FPS=30; DUR=22.8; N=int(FPS*DUR)
os.makedirs("/home/claude/ep01/fr",exist_ok=True)
PRE=open("/home/claude/ep01/snap.py").read().split('await pg.evaluate("""')[1].split('""")')[0]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1080,"height":1920},device_scale_factor=2)
        await pg.goto("file:///home/claude/ep01/reel.html"); await pg.evaluate(PRE)
        for i in range(N):
            await pg.evaluate(f"setT({i/FPS})")
            png=await pg.screenshot(type="png")
            Image.open(io.BytesIO(png)).convert("RGB").resize((1080,1920),Image.LANCZOS).save(f"/home/claude/ep01/fr/{i:04d}.png",compress_level=1)
        await b.close()
asyncio.run(main())
