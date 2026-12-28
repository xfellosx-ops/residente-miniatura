"""Versión HD (≤1200 px) de imágenes libres para el zoom: data/img_libres/<c>_hd.webp y campo "hd" en imagenes_libres.json.
Uso: python3 tools/libres_hd.py <dir_candidatas> <sel.json> c1 c2 ..."""
import json, sys, time, urllib.request, io
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parent.parent
C = json.load(open(Path(sys.argv[1]) / "candidatas.json")); sel = json.load(open(sys.argv[2]))
jp = root / "data/imagenes_libres.json"; L = json.load(open(jp, encoding="utf-8"))
for c in sys.argv[3:]:
    x = C[c][sel[c]["i"]]; url = x["thumb"].split("?")[0]; w = int(x.get("w") or 9999)
    if w > 1280:
        a, b = url.split("/commons/", 1); n = b.rsplit("/", 1)[1]
        url = f"{a}/commons/thumb/{b}/1280px-{n}" + (".png" if n.lower().endswith((".tif", ".tiff")) else "")
    data = None
    for k in range(6):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "ResidenteMiniatura/1.0 (juego educativo; uso no comercial)"}), timeout=60).read(); break
        except Exception as e:
            print(c, "reintento", e, flush=True)
            if "404" in str(e) and "/thumb/" in url: url = x["thumb"].split("?")[0]; continue
            time.sleep(30 * (k + 1) if "429" in str(e) else 3)
    if not data: print("sin descargar:", c, flush=True); continue
    im = Image.open(io.BytesIO(data)).convert("RGB")
    if im.width > 1200: im = im.resize((1200, round(im.height * 1200 / im.width)))
    im.save(root / f"data/img_libres/{c}_hd.webp", "WEBP", quality=70, method=6)
    L[c]["hd"] = f"img/{c}_hd.webp"; json.dump(L, open(jp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("ok", c, im.size, flush=True); time.sleep(4)
