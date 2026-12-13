"""Integra las imágenes libres elegidas: convierte la miniatura a webp en data/img_libres/ y escribe data/imagenes_libres.json.
Uso: python3 tools/integrar_libres.py <carpeta_candidatas> <eleccion.json>
eleccion.json = {concepto: {"i": índice de la candidata, "pie": "pie en español"}}"""
import json, sys, re, time, urllib.request
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parent.parent
D, sel = Path(sys.argv[1]), json.load(open(sys.argv[2], encoding="utf-8"))
C = json.load(open(D / "candidatas.json", encoding="utf-8"))
CON = json.load(open(root / "data/imagenes_libres_conceptos.json", encoding="utf-8"))
out = root / "data/img_libres"; out.mkdir(parents=True, exist_ok=True)
jp = root / "data/imagenes_libres.json"
L = json.load(open(jp, encoding="utf-8")) if jp.exists() else {"_doc": "Imágenes libres de Wikimedia Commons (CC/dominio público) por concepto; se muestran con autor, licencia y enlace."}
falla = []
for c, e in sel.items():
    x = C[c][e["i"]]
    if c in L and (out / f"{c}.webp").exists(): continue
    f = D / f"{c}_{e['i']}.jpg"
    url = x["thumb"].split("?")[0]
    if "/thumb/" not in url and (x.get("w") or 9999) > 500:
        a, b = url.split("/commons/", 1); n = b.rsplit("/", 1)[1]
        url = f"{a}/commons/thumb/{b}/500px-{n}" + (".png" if n.lower().endswith((".tif", ".tiff")) else "")
    if not f.exists():
        for k in range(6):
            try:
                f.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "ResidenteMiniatura/1.0 (juego educativo; uso no comercial)"}), timeout=30).read()); break
            except Exception as err:
                time.sleep(30 * (k + 1) if "429" in str(err) else 3)
        time.sleep(2)
    if not f.exists():
        falla.append(c); print("sin descargar:", c, url, flush=True); continue
    im = Image.open(f).convert("RGB")
    if im.width > 480: im = im.resize((480, round(im.height * 480 / im.width)))
    im.save(out / f"{c}.webp", "WEBP", quality=72, method=6)
    autor = re.sub(r"\s*\(talk\)|\s*\(Talk\)", "", x["autor"] or "Autor en Commons").strip()[:200]
    json.dump(L, open(jp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    L[c] = {"u": f"img/{c}.webp", "m": CON[c]["m"], "pie": e["pie"], "autor": autor, "lic": x["licencia"], "link": x["pagina"]}
json.dump(L, open(jp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("fallaron:", falla); print(len(L) - 1, "imágenes libres;", round(sum(f.stat().st_size for f in out.glob("*.webp")) / 1e3), "kB")
