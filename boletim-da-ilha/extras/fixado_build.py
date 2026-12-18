#!/usr/bin/env python3
"""Story fixado (1080x1920): 'Acompanhe o boletim nos Stories + ative o sino'. Uso: python3 extras/fixado_build.py <saida.png>"""
import base64, sys, os
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
b64 = lambda p, t: f"data:image/{t};base64," + base64.b64encode(open(os.path.join(HERE, p), "rb").read()).decode()
logo = b64("logo.png", "png")
bg = b64("fundos/pequeno/v1_1509914398892-963f53e6e2f1.jpg", "jpeg")
BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>'
html = f'''<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@500;600;700&display=swap" rel="stylesheet">
<style>
*{{box-sizing:border-box;margin:0}}
body{{width:1080px;height:1920px;font-family:Barlow,sans-serif;color:#EAF2F2;
 background:linear-gradient(180deg,rgba(4,18,28,.35) 0%,rgba(4,18,28,.55) 30%,rgba(4,16,24,.9) 62%,#04121b 100%),url({bg}) 60% 40%/cover no-repeat}}
.wrap{{padding:120px 84px 160px;display:flex;flex-direction:column;justify-content:center;height:100%}}
.brand{{display:flex;align-items:center;gap:26px}}
.brand img{{width:150px;height:150px}}
.brand b{{display:block;font:800 54px/1 "Barlow Condensed";letter-spacing:.04em}}
.brand span{{font:600 25px "Barlow Condensed";letter-spacing:.2em;color:#FFB48C}}
.k{{margin-top:120px;font:700 30px "Barlow Condensed";letter-spacing:.22em;color:#FFB48C;text-transform:uppercase}}
h1{{font:800 128px/.95 "Barlow Condensed";margin-top:14px;text-shadow:0 3px 18px rgba(0,0,0,.45)}}
h1 em{{font-style:normal;color:#F07A42}}
.sub{{font:500 36px/1.35 Barlow;margin-top:28px;color:#DCE8EA;max-width:880px}}
.card{{margin-top:70px;background:rgba(6,24,36,.78);border:1px solid rgba(255,255,255,.18);border-radius:34px;padding:44px 46px}}
.ch{{display:flex;align-items:center;gap:22px;font:800 52px/1 "Barlow Condensed";text-transform:uppercase}}
.bell{{width:84px;height:84px;border-radius:50%;background:#F07A42;color:#fff;display:flex;align-items:center;justify-content:center;flex:none}}
.bell svg{{width:48px;height:48px}}
ol{{list-style:none;padding:0;margin-top:34px;display:flex;flex-direction:column;gap:26px}}
li{{display:flex;gap:22px;align-items:flex-start;font:500 34px/1.3 Barlow}}
li b{{font-weight:700}}
.n{{flex:none;width:56px;height:56px;border-radius:50%;border:3px solid #F07A42;color:#F07A42;display:flex;align-items:center;justify-content:center;font:800 32px "Barlow Condensed"}}
.ic{{display:inline-flex;vertical-align:-6px;width:38px;height:38px;color:#F07A42}}
.foot{{margin-top:90px;text-align:center;font:700 40px "Barlow Condensed";letter-spacing:.08em}}
.foot span{{color:#FFB48C}}
</style></head><body><div class="wrap">
<div class="brand"><img src="{logo}"><div><b>BOLETIM DA ILHA</b><span>SURF REPORT · FLORIANÓPOLIS</span></div></div>
<div class="k">Previsão de surf</div>
<h1>Todos os dias<br>nos <em>Stories</em></h1>
<div class="sub">Melhor horário, ondas, vento, maré e as praias que vão estar boas na Ilha.</div>
<div class="card">
 <div class="ch"><div class="bell">{BELL}</div>Ative as notificações</div>
 <ol>
  <li><div class="n">1</div><div>Siga o <b>@boletimdailha</b></div></li>
  <li><div class="n">2</div><div>No perfil, toque no <b>sino</b> <span class="ic">{BELL}</span> lá em cima</div></li>
  <li><div class="n">3</div><div>Ative <b>Stories</b> e receba o report assim que sair</div></li>
 </ol>
</div>
<div class="foot">Manda pro parceiro de surf <span>🤙</span></div>
</div></body></html>'''
out = sys.argv[1] if len(sys.argv) > 1 else "story_fixado.png"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width":1080,"height":1920})
    pg.set_content(html, wait_until="networkidle"); pg.wait_for_timeout(400); pg.screenshot(path=out); b.close()
print(out)
