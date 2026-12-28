"""Busca en Wikimedia Commons imágenes con licencia libre para cada concepto de data/imagenes_libres_conceptos.json.
Guarda hasta N candidatas por concepto (miniatura + metadatos de licencia) en una carpeta de revisión.
Uso: python3 tools/buscar_libres.py <carpeta_salida> [concepto ...]"""
import json, re, sys, time, urllib.parse, urllib.request, urllib.error
from pathlib import Path
from html import unescape
root = Path(__file__).resolve().parent.parent
API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "ResidenteMiniatura/1.0 (juego educativo; uso no comercial)"}
LIBRE = re.compile(r"^(cc0|cc[- ]by(-sa)?([- ]\d\.\d)?|public domain|pd\b|pd-)", re.I)
N = 5

def get(params):
    params.update(format="json")
    time.sleep(4)
    for i in range(5):
        try:
            r = urllib.request.urlopen(urllib.request.Request(API + "?" + urllib.parse.urlencode(params), headers=UA), timeout=30)
            return json.load(r)
        except urllib.error.HTTPError as e:
            ra = e.headers.get("Retry-After"); time.sleep(int(ra) + 1 if ra and ra.isdigit() else 60 * (i + 1)); err = e
        except Exception as e:
            time.sleep(5 * (i + 1)); err = e
    raise err

def limpio(h):
    return re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", " ", h or ""))).strip()

def candidatas(q):
    d = get({"action": "query", "generator": "search", "gsrsearch": q + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 12,
             "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiextmetadatafilter": "LicenseShortName|Artist|ImageDescription", "iiextmetadatalanguage": "en"})
    out = []
    for p in sorted((d.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 99)):
        ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata") or {}
        lic = (md.get("LicenseShortName") or {}).get("value", "")
        if not LIBRE.search(lic.strip()) or ii.get("mime") not in ("image/jpeg", "image/png", "image/gif"):
            continue
        out.append({"titulo": p["title"], "thumb": ii.get("url"), "w": ii.get("width"), "pagina": ii.get("descriptionurl"), "licencia": lic,
                    "autor": limpio((md.get("Artist") or {}).get("value"))[:80],
                    "desc": limpio((md.get("ImageDescription") or {}).get("value"))[:300]})
    return out

def main():
    dst = Path(sys.argv[1]); dst.mkdir(parents=True, exist_ok=True)
    C = {k: v for k, v in json.load(open(root / "data/imagenes_libres_conceptos.json", encoding="utf-8")).items() if not k.startswith("_")}
    solo = [a for a in sys.argv[2:] if not a.startswith('--')]
    res = json.load(open(dst / "candidatas.json")) if (dst / "candidatas.json").exists() else {}
    for c, d in C.items():
        if solo and c not in solo or (c in res and res[c] and not solo): continue
        vistos, lista = set(), []
        for q in d["q"]:
            for x in candidatas(q):
                if x["titulo"] not in vistos and len(lista) < N:
                    vistos.add(x["titulo"]); lista.append(x)
            time.sleep(0.5)
        for i, x in enumerate(lista if '--bajar' in sys.argv else []):
            f = dst / f"{c}_{i}.jpg"
            x["local"] = None
            for k in range(4):
                try:
                    f.write_bytes(urllib.request.urlopen(urllib.request.Request(x["thumb"], headers=UA), timeout=30).read()); x["local"] = f.name; break
                except Exception as e:
                    time.sleep(20 * (k + 1) if '429' in str(e) else 2)
            time.sleep(1)
        res[c] = lista
        json.dump(res, open(dst / "candidatas.json", "w"), ensure_ascii=False, indent=1)
        print(c, len(lista), flush=True)

if __name__ == "__main__":
    main()
