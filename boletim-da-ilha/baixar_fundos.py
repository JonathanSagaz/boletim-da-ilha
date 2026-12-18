#!/usr/bin/env python3
"""Baixa as fotos de fundo (Unsplash) e gera as 4 variações de cada (original, espelhada, 2 recortes 9:16)."""
import os, urllib.request
from io import BytesIO
from PIL import Image, ImageOps
FOTOS = {"pequeno": ["1415931633537-351070d20b81","1500375592092-40eb2168fd21","1509914398892-963f53e6e2f1","1520443240718-fce21901db79","1531722569936-825d3dd91b15"],
         "medio": ["1455729552865-3658a5d39692","1505459668311-8dfac7952bf0"],
         "grande": ["1502680390469-be75c86b636f","1530870110042-98b2cb110834"]}
for cat, ids in FOTOS.items():
    os.makedirs(f"fundos/{cat}", exist_ok=True)
    for pid in ids:
        im = Image.open(BytesIO(urllib.request.urlopen(f"https://images.unsplash.com/photo-{pid}?w=1400&q=80", timeout=60).read())).convert("RGB")
        W, H = im.size; outs = {"v1": im, "v2": ImageOps.mirror(im)}
        if W > H:
            cw = int(H*9/16); outs["v3"] = im.crop((int(W*.05), 0, int(W*.05)+cw, H)); outs["v4"] = ImageOps.mirror(im.crop((W-cw-int(W*.05), 0, W-int(W*.05), H)))
        else:
            outs["v3"] = im.crop((0, 0, W, int(H*.75))); outs["v4"] = ImageOps.mirror(im.crop((0, int(H*.25), W, H)))
        for k, o in outs.items(): o.save(f"fundos/{cat}/{k}_{pid}.jpg", quality=85)
print("ok")
