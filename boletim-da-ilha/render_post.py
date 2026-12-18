#!/usr/bin/env python3
"""Gera o carrossel do Boletim da Ilha (2 slides 1080x1350) com a mesma nota por pico do painel.
Uso: python3 render_post.py [forecast_latest.json] [pasta_spots] [saida]
Env opcional: STORY=1 (1080x1920, só slide 1), DAY=AAAA-MM-DD, HSCALE=<fator de tamanho manual>, SCORE='{"campeche":3.6}' (nota manual por pico), LOGO=<png/jpg>, WEIGHTS='{"size":..}'"""
import json, sys, os, glob, base64, datetime as dt, urllib.request
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else "forecast_latest.json"
SPOTS = sys.argv[2] if len(sys.argv) > 2 else "db/spots"
OUT = sys.argv[3] if len(sys.argv) > 3 else "."
fc = json.load(open(SRC)); day = os.environ.get("DAY") or fc["updatedAt"][:10]  # DAY=AAAA-MM-DD p/ outro dia
spots = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(os.path.join(SPOTS, "*.json"))}
weights = json.loads(os.environ["WEIGHTS"]) if os.environ.get("WEIGHTS") else None

def tide_series():
    try:
        lat, lon = fc["points"]["wave"]
        end = (dt.date.fromisoformat(day) + dt.timedelta(days=1)).isoformat()
        u = (f"https://marine-api.open-meteo.com/v1/marine?latitude={lat}&longitude={lon}"
             f"&hourly=sea_level_height_msl&timezone=America/Sao_Paulo&start_date={day}&end_date={end}")
        h = json.load(urllib.request.urlopen(u, timeout=30))["hourly"]["sea_level_height_msl"]
        return [[k, v] for k, v in enumerate(h) if v is not None]
    except Exception:
        return [[int(t[11:13]), v] for t, v in zip(fc["t"], fc["tide"]) if t.startswith(day) and v is not None]

def tide_extremes(s, prom=0.05):
    ex = []
    for k in range(1, len(s) - 1):
        (_, a), (h1, b), (_, c) = s[k - 1], s[k], s[k + 1]
        if (b > a and b >= c) or (b < a and b <= c):
            den = a - 2 * b + c
            ex.append(["Alta" if b > a else "Baixa", h1 + (0.5 * (a - c) / den if den else 0), b])
    def alternate(ex):  # extremos seguidos do mesmo tipo (platôs): fica o mais extremo
        out = []
        for e in ex:
            if out and out[-1][0] == e[0]:
                if (e[2] > out[-1][2]) == (e[0] == "Alta"): out[-1] = e
            else: out.append(e)
        return out
    ex = alternate(ex)
    changed = True
    while changed and len(ex) > 1:
        changed = False
        for k in range(len(ex) - 1):
            if abs(ex[k][2] - ex[k + 1][2]) < prom:
                del ex[k + 1]
                if k + 1 < len(ex) and ex[k][0] == ex[k + 1][0]:
                    a_, b_ = ex[k], ex[k + 1]
                    ex.remove(b_ if (a_[2] >= b_[2]) == (a_[0] == "Alta") else a_)
                changed = True
                break
    return [[k, x] for k, x, _ in alternate(ex)]

ts = tide_series()
p = os.environ.get("LOGO") or os.path.join(HERE, "logo.png")
logo = None
if os.path.exists(p):
    ext = p.rsplit(".", 1)[-1].lower().replace("jpg", "jpeg")
    logo = f"data:image/{ext};base64," + base64.b64encode(open(p, "rb").read()).decode()
# foto de fundo: BG=<arquivo> ou BG=<pasta> (escolhe uma foto por dia, alternando)
def pick_bg():
    src = os.environ.get("BG") or os.path.join(HERE, "fundos")
    if os.path.isdir(src):
        fs = sorted(f for f in glob.glob(os.path.join(src, "*")) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp")))
        if not fs: return None
        src = fs[dt.date.fromisoformat(day).toordinal() % len(fs)]
    if not os.path.isfile(src): return None
    ext = src.rsplit(".", 1)[-1].lower().replace("jpg", "jpeg")
    return f"data:image/{ext};base64," + base64.b64encode(open(src, "rb").read()).decode()
def bg_cats():
    root = os.path.join(HERE, "fundos"); out = {}
    for cat in ("pequeno", "medio", "grande"):
        fs = sorted(f for f in glob.glob(os.path.join(root, cat, "*")) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp")))
        out[cat] = ["data:image/" + f.rsplit(".", 1)[-1].lower().replace("jpg", "jpeg") + ";base64," + base64.b64encode(open(f, "rb").read()).decode() for f in fs]
    return out if any(out.values()) and not os.environ.get("BG") else None
data = dict(fc=fc, spots=spots, weights=weights, day=day, tideSeries=ts, tideEx=tide_extremes(ts), logo=logo, bg=pick_bg(), bgs=bg_cats())
html = open(os.path.join(HERE, "post_template.html")).read()
if os.environ.get("STORY"):
    html = html.replace("</style>", ".slide{width:940px!important;height:1671px!important;zoom:1.1489;padding:70px 66px 120px!important;display:flex;flex-direction:column;justify-content:center;gap:0}.slide .foot{display:none!important}.slide .head{flex-direction:column;align-items:flex-start;gap:14px}.slide .date{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 16px;text-align:left}.slide .date .w{font:800 64px/1 var(--fd)!important;letter-spacing:.02em!important;color:var(--ink)!important;text-shadow:0 2px 14px rgba(0,0,0,.45)}.slide .date .hd{flex-basis:100%;font-size:26px;color:#FFB48C;text-shadow:0 1px 3px rgba(0,0,0,.7)}.slide .brand svg,.slide .brand img{width:124px!important;height:124px!important}.slide .date .d{font-size:64px}.slide .hero{margin-top:40px}.slide .hero h1{font-size:150px}.slide .tiles{margin-top:30px;gap:18px}.slide .tile{padding:30px 24px 34px}.slide .tile .big{font-size:56px}.slide .tile:first-child .big{white-space:nowrap}.slide .big.dir{font-size:44px}.slide .tile .sub{font-size:23px}.slide .tl{font-size:36px}.slide .pers{margin-top:22px;gap:18px}.slide .per{padding:30px 26px 34px}.slide .ps{font-size:25px}.slide .picks{margin-top:36px}.slide .chips{grid-template-columns:repeat(2,1fr)!important;gap:14px;margin-top:18px}.slide .chip{padding:18px 22px}.slide .chip .n{width:72px;height:72px;font-size:33px}.slide .cn{font-size:32px}.slide .cw{font-size:22px}.slide .title2{margin-top:44px}.slide .list{margin-top:18px;gap:7px}.slide .row{padding:6px 20px 6px 6px}#s2{padding-top:60px!important;padding-bottom:190px!important}.slide .row .nm{font-size:30px}.slide .row .ds{font-size:19px}.slide .row .win{font-size:28px}</style>", 1)
html = html.replace("/*MODEL*/", (f"var HSCALE={float(os.environ['HSCALE'])};" if os.environ.get("HSCALE") else "") + (f"var SCORE_OVR={os.environ['SCORE']};" if os.environ.get("SCORE") else "") + (f"var HERO_TXT={json.dumps(os.environ['HERO'])};" if os.environ.get("HERO") else "") + open(os.path.join(HERE, "model.js")).read()).replace("/*DATA*/", json.dumps(data))
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={"width": 1080, "height": 4000})
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.set_content(html, wait_until="networkidle"); pg.wait_for_timeout(300)
    if errs: raise SystemExit("erro JS: " + "; ".join(errs))
    for n in ((1,) if os.environ.get("STORY") else (1, 2)):
        f = os.path.join(OUT, f"boletim_{'story_' if os.environ.get('STORY') else ''}{day}_{n}.png"); pg.locator(f"#s{n}").screenshot(path=f); print(f)
    b.close()
