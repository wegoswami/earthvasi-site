from playwright.sync_api import sync_playwright
import pathlib
W=pathlib.Path('website').resolve()
html=f"""<html><body style="margin:0;width:1200px;height:630px;background:linear-gradient(135deg,#1d6b57,#0f3d33);font-family:system-ui,'Noto Sans',sans-serif;color:#fff;display:flex;align-items:center;overflow:hidden">
<div style="padding:70px;width:700px"><div style="font-size:26px;letter-spacing:.12em;color:#f2a94e;font-weight:700">MADE IN INDIA</div>
<div style="font-size:84px;font-weight:800;line-height:1;margin:14px 0 18px">EarthVasi</div>
<div style="font-size:36px;line-height:1.3;opacity:.92">Personal AI assistant for PC &amp; Android in Hindi, English &amp; Hinglish</div>
<div style="margin-top:28px;font-size:26px;opacity:.8">Works offline · Free to start · www.earthvasi.com</div></div>
<div style="position:relative;width:500px;height:630px"><img src="file://{W}/img/sakura-happy.svg" style="position:absolute;height:420px;left:20px;bottom:30px"><img src="file://{W}/img/aarav-neutral.svg" style="position:absolute;height:400px;left:230px;bottom:20px"></div></body></html>"""
open('/tmp/og.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':630}); pg.goto('file:///tmp/og.html'); pg.wait_for_timeout(500); pg.screenshot(path='website/og.png')
    for name,vp in [('d',{'width':1280,'height':900}),('m',{'width':390,'height':800})]:
        pg=b.new_page(viewport=vp); pg.goto(f'file://{W}/index.html'); pg.wait_for_timeout(400); pg.screenshot(path=f'/tmp/site_{name}.png',full_page=(name=='m'))
        print(name, pg.evaluate("document.documentElement.scrollWidth"), vp['width'])
