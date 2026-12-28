#!/usr/bin/env python3
"""Ensambla el juego a partir del motor y los datos de los niveles.
  python3 build.py levels/<nivel>   -> dist/<id>.html (un solo nivel; lo usa el autómata)
  python3 build.py                  -> dist/index.html con TODOS los niveles y el mapa de regiones
Archivos del nivel: story.json (obligatorio), q_base.json, q_extra.json, q_banco.json (opcionales)."""
import json, sys, pathlib, html
root = pathlib.Path(__file__).parent
t = (root / "engine/template.html").read_text(encoding="utf-8")
regions = json.loads((root / "data/regiones.json").read_text(encoding="utf-8"))
order = [lv[0] for r in regions for lv in r["levels"]]
TEMARIO = {str(x["id"]): x.get("meta", 10) for x in json.loads((root / "data/temario.json").read_text(encoding="utf-8"))}
TEMAN = {str(x["id"]): x["nombre"] for x in json.loads((root / "data/temario.json").read_text(encoding="utf-8"))}
# competencias oficiales (obj -> texto) para el desglose del examen de la Torre
COMPET = {o["id"]: o["texto"] for t in json.loads((root / "data/competencias.json").read_text(encoding="utf-8")) for o in t.get("objetivos", [])}
# fragmentos del diario del Dr. J. que se desbloquean por racha (opcional: si falta el archivo, queda vacío)
_dj = root / "data/diario_j.json"
DIARIO_J = json.loads(_dj.read_text(encoding="utf-8")) if _dj.exists() else {}
_mc = root / "data/mecanismos.json"
MECAN = json.loads(_mc.read_text(encoding="utf-8")) if _mc.exists() else []
# escenas guionizadas de la MEMORIA visual (mecanismos animados paso a paso); los niveles pueden añadir las suyas en story.escenas
_es = root / "data/escenas.json"
ESCENAS = json.loads(_es.read_text(encoding="utf-8")) if _es.exists() else []
# pruebas diagnósticas: tarjeta breve «🔬 Prueba diagnóstica» tras responder (qué mide, por qué es diagnóstica, umbrales y rendimiento)
_pb = root / "data/pruebas.json"
PRUEBAS = json.loads(_pb.read_text(encoding="utf-8")) if _pb.exists() else []
# minijuegos de apoyo: cada data/minijuegos/<mazo>.json entra como MJ.<mazo>
RETO = [q for f in sorted((root / "data/reto").glob("lote*.json")) for q in json.loads(f.read_text(encoding="utf-8"))] if (root / "data/reto").exists() else []
MJ = {f.stem: json.loads(f.read_text(encoding="utf-8")) for f in sorted((root / "data/minijuegos").glob("*.json"))} if (root / "data/minijuegos").exists() else {}
# número de versión visible en la pantalla de inicio: cuenta de commits + fecha (sirve para saber qué copia tiene cada dispositivo)
import subprocess, datetime
try: BUILD = subprocess.run(["git", "rev-list", "--count", "HEAD"], cwd=root, capture_output=True, text=True).stdout.strip() or "0"
except Exception: BUILD = "0"
BUILD = str(int(BUILD) + 1) + " · " + datetime.date.today().strftime("%d/%m")
ROSTER = json.loads((root / "data/criaturas.json").read_text(encoding="utf-8"))

import re as _re
KAL = lambda t: _re.sub(r"([Hh]ip[eo]r?)kalemia", lambda m: m.group(1) + "potasemia", _re.sub(r"([Hh])ipokalemia", r"\1ipopotasemia", t))
_em = root / "data/escena_map.json"
ESCMAP = {k: v for k, v in json.loads(_em.read_text(encoding="utf-8")).items() if not k.startswith("_")} if _em.exists() else {}
_tp = root / "data/tesis.json"
TESIS = json.loads(_tp.read_text(encoding="utf-8")) if _tp.exists() else {}
CORR = {k: v for k, v in json.loads((root / "data/correcciones.json").read_text(encoding="utf-8")).items() if not k.startswith("_")}
ARCO = json.loads((root / "data/arco.json").read_text(encoding="utf-8"))
# final del juego (texto de victoria/derrota del examen y epílogo), en data/arco.json["_final"]
FINAL = ARCO.get("_final", {})
_im = root / "data/imagenes_map.json"
IMGMAP = {k: v for k, v in json.loads(_im.read_text(encoding="utf-8")).items() if not k.startswith("_")} if _im.exists() else {}
def load(lvl, name, default):
    f = lvl / name
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else default

def level(lvl):
    story = load(lvl, "story.json", None)
    if story is None: sys.exit(f"falta {lvl}/story.json")
    meta = story.get("meta") or {}
    if not meta.get("key") or not meta.get("id"): sys.exit(f"{lvl}: story.meta.id y story.meta.key son obligatorios")
    # catálogo común de criaturas: cualquier nivel puede unir una criatura del catálogo
    arco = ARCO.get(meta["id"]) or {}
    if arco: meta.update({"gancho": arco["gancho"], "diario": arco["diario"]})
    have = {c["id"] for c in story["creatures"]}
    story["creatures"] += [c for c in ROSTER["creatures"] if c["id"] not in have]
    story["typeChart"] = {**ROSTER["typeChart"], **story.get("typeChart", {})}
    bank = load(lvl, "q_banco.json", [])
    for q in bank:
        if q.get("id") in TESIS: q["tesis"] = TESIS[q["id"]]
        if q.get("id") in ESCMAP: q["escena"] = ESCMAP[q["id"]] or ""
        c = CORR.get(q.get("id"))
        if c:
            for f in ("opciones", "explicaciones"): q.setdefault(f, {}).update(c.get(f, {}))
            for f in ("enunciado", "clave", "perla", "caso", "continuacion", "referencias", "tema_id", "tema", "subtema", "obj", "nivel"):
                if f in c: q[f] = c[f]
        # enunciado partido (caso que termina en coma y enunciado en minúscula): se une en una sola pregunta
        if (q.get("caso") or "").rstrip().endswith(",") and q.get("enunciado"):
            q["enunciado"] = q["caso"].rstrip() + " " + q["enunciado"]; q["caso"] = ""
        # español de México: hipopotasemia / hiperpotasemia
        for f in ("enunciado", "caso", "continuacion", "perla", "tesis"):
            if isinstance(q.get(f), str): q[f] = KAL(q[f])
        for f in ("opciones", "explicaciones"):
            if isinstance(q.get(f), dict): q[f] = {k: KAL(v) for k, v in q[f].items()}
    return {"story": story, "q1": load(lvl, "q_base.json", {}), "q2": load(lvl, "q_extra.json", {}), "bank": bank}

dump = lambda o: json.dumps(o, ensure_ascii=False).replace("</", "<\\/")
PWA_HEAD = '<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#2b1420"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">'
_el = root / "data/imagenes_elegidas.json"
ELEG = json.loads(_el.read_text(encoding="utf-8")) if _el.exists() else {}
CONC = {k: v for k, v in json.loads((root / "data/imagenes_conceptos.json").read_text(encoding="utf-8")).items() if not k.startswith("_")} if (root / "data/imagenes_conceptos.json").exists() else {}
def _n(t):
    import unicodedata
    return unicodedata.normalize("NFKD", str(t or "")).encode("ascii", "ignore").decode().lower()
def _hay(k, t):
    """palabra clave al inicio de palabra ('iga' no entra en 'hígado' ni 'irrigación')"""
    return _re.search(r"(?<![a-z0-9])" + _re.escape(_n(k).strip()), t) is not None
_lb = root / "data/imagenes_libres.json"
LIBRES = {k: v for k, v in json.loads(_lb.read_text(encoding="utf-8")).items() if not k.startswith("_")} if _lb.exists() else {}
_lc = root / "data/imagenes_libres_conceptos.json"
CONCL = {k: v for k, v in json.loads(_lc.read_text(encoding="utf-8")).items() if not k.startswith("_")} if _lc.exists() else {}
def _mejor(q, conc, disp):
    """concepto cuya palabra clave está en el subtema de la pregunta (obligatorio); desempata el enunciado y la respuesta"""
    st = _n(q.get("subtema"))
    enu = _n(q.get("enunciado")) + " " + _n((q.get("opciones") or {}).get(q.get("clave"), ""))
    best, bs = None, 0
    for c, d in conc.items():
        if c not in disp or any(_hay(k, st) for k in d.get("no_es", [])): continue
        tx = st + " " + _n(q.get("caso")) + " " + _n(q.get("continuacion")) + " " + enu
        if d.get("req") and not any(_hay(k, tx) for k in d["req"]): continue   # contexto obligatorio (p. ej. ECG)
        if any(k in tx for k in d.get("niega", [])): continue                # el caso niega el hallazgo de la imagen
        hs = sum(3 for k in d["es"] if _hay(k, st))
        if not hs: continue
        sc = hs + sum(1 for k in d["es"] if _hay(k, enu))
        if sc > bs: best, bs = c, sc
    return best
def asignar_imagenes(levels):
    """figura del atlas personal y/o imagen libre (Commons) → preguntas cuyo subtema nombra el concepto"""
    for L in levels:
        qs = list(L.get("bank") or []) + ([q for q in L["q2"].values() if isinstance(q, dict)] if isinstance(L.get("q2"), dict) else [])
        for q in qs:
            if not isinstance(q, dict) or not q.get("id"): continue
            m = dict(IMGMAP.get(q["id"]) or {})
            if not m and ELEG:
                c = _mejor(q, CONC, ELEG)
                if c:
                    g = ELEG[c] if isinstance(ELEG[c], list) else [ELEG[c]]
                    m = dict(g[0])
                    if len(g) > 1: m["mas"] = [{k: x[k] for k in ("f", "m", "pie") if k in x} for x in g[1:]]
            if LIBRES:
                c = _mejor(q, CONCL, LIBRES)
                if c: m["libre"] = LIBRES[c]
            if m: IMGMAP[q["id"]] = m
def write(levels, title, names, pwa=False):
    asignar_imagenes(levels)
    if "patologia" in MJ:
        for it in MJ["patologia"]:
            for k in ("u", "autor", "lic", "link"):
                if it["c"] in LIBRES and k in LIBRES[it["c"]]: it[k] = LIBRES[it["c"]][k]
    MJ["atlas"] = {c: [{"f": x["f"], "m": x.get("m", "")} for x in (g if isinstance(g, list) else [g])] for c, g in ELEG.items() if c in MJ.get("atlas_dx", {})}
    tt = t.replace("/*__TALLERES__*/", "\n".join(f.read_text(encoding="utf-8") for f in sorted((root / "engine/talleres").glob("*.js"))))
    out = tt.replace("<!--PWA-->", PWA_HEAD if pwa else "").replace("__TITLE__", html.escape(title)).replace("__BUILD__", BUILD).replace("__LEVELS__", dump(levels)).replace("__REGIONS__", dump(regions)).replace("__TEMARIO__", dump(TEMARIO)).replace("__TEMAN__", dump(TEMAN)).replace("__COMPET__", dump(COMPET)).replace("__DIARIO_J__", dump(DIARIO_J)).replace("__MECAN__", dump(MECAN)).replace("__ESCENAS__", dump(ESCENAS)).replace("__PRUEBAS__", dump(PRUEBAS)).replace("__FINAL__", dump(FINAL)).replace("__IMGMAP__", dump(IMGMAP)).replace("__MJ__", dump(MJ)).replace("__RETO__", dump(RETO))
    out = KAL(out)  # hipopotasemia/hiperpotasemia en todo el contenido
    (root / "dist").mkdir(exist_ok=True)
    if pwa: return pwa_site(out)
    for n in names: (root / "dist" / n).write_text(out, encoding="utf-8")
    copiar_img(root / "dist")
    print("dist/" + " y dist/".join(names), len(out), "bytes,", len(levels), "nivel(es)")

def png(size):
    """Icono de la app: riñón con pelvis y uréter sobre la paleta del título, sin dependencias."""
    import zlib, struct
    G = (43, 20, 32)
    art = ["................", "....DDDDDD......", "...DRRRRRRD.....", "..DRRLLRRRRD....", "..DRLRRRRRRD....", ".DRRRRRRRRD.....", ".DRRRRRRRD......", ".DRRRRRRDLL.....",
           ".DRRRRRRDLY.....", ".DRRRRRRRDY.....", "..DRRRRRRRDY....", "..DRRRRRRRRDY...", "...DRRRRRRD.Y...", "....DDDDDD..Y...", "............Y...", "................"]
    pal = {".": G, "D": (138, 58, 78), "R": (224, 138, 138), "L": (251, 228, 220), "Y": (242, 197, 49)}
    m = size // 8; cell = (size - 2 * m) / 16; rows = b""
    for y in range(size):
        row = b"\x00"
        for x in range(size):
            if m <= x < size - m and m <= y < size - m: c = pal[art[min(15, int((y - m) / cell))][min(15, int((x - m) / cell))]]
            else: c = G
            row += bytes(c)
        rows += row
    ch = lambda k, d: struct.pack(">I", len(d)) + k + d + struct.pack(">I", zlib.crc32(k + d) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + ch(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) + ch(b"IDAT", zlib.compress(rows, 9)) + ch(b"IEND", b"")

def copiar_img(dest):
    """imágenes libres (Commons, con licencia CC/dominio público) junto a la página: dest/img/"""
    import shutil
    src = root / "data/img_libres"
    if not src.exists(): return
    (dest / "img").mkdir(parents=True, exist_ok=True)
    for f in src.glob("*.webp"):
        t = dest / "img" / f.name
        if not t.exists() or t.stat().st_size != f.stat().st_size: shutil.copy2(f, t)
def pwa_site(out):
    """Sitio estático instalable en docs/ (GitHub Pages, rama + carpeta /docs): juego + manifest + service worker + iconos."""
    import hashlib
    site = root / "docs"
    (site / "index.html").write_text(out, encoding="utf-8")
    (site / ".nojekyll").write_text("")
    copiar_img(site)
    for s in (192, 512): (site / f"icon-{s}.png").write_bytes(png(s))
    (site / "manifest.webmanifest").write_text(json.dumps({"name": "El Residente Miniatura", "short_name": "Residente", "lang": "es-MX", "start_url": "./", "scope": "./", "display": "standalone", "orientation": "portrait",
        "background_color": "#2b2a33", "theme_color": "#2b1420", "icons": [{"src": f"icon-{s}.png", "sizes": f"{s}x{s}", "type": "image/png", "purpose": "any maskable"} for s in (192, 512)]}, ensure_ascii=False, indent=1), encoding="utf-8")
    ver = hashlib.sha1(out.encode()).hexdigest()[:10]
    (site / "sw.js").write_text((root / "engine/sw.js").read_text(encoding="utf-8").replace("__VER__", ver), encoding="utf-8")
    print("docs/ listo para GitHub Pages:", len(out), "bytes, versión", ver)

if "--talleres" in sys.argv:
    # app aparte: solo los talleres, sin juego ni alarma (un nivel basta para que el motor arranque)
    L0 = level(sorted(d for d in (root / "levels").iterdir() if (d / "story.json").exists())[0])
    _t = t
    t = t.replace("<!--PWA-->", "<script>window.__SOLO=1</script><!--PWA-->").replace("<title>El Residente Miniatura · __TITLE__</title>", "<title>Talleres de nefrología · El Residente Miniatura</title><meta name=\"claude:search\" content=\"Talleres clínicos de nefrología en pixel art: calculadoras de guardia, simuladores de máquinas de diálisis, TRRC y recambio plasmático, casos interactivos y láminas animadas. Ácido-base, electrolitos, intoxicaciones, tubulopatías, POCUS, anemia y enfermedad mineral ósea.\">")
    write([L0], "Talleres", ["talleres.html"])
    sys.exit(0)
if "--pwa" in sys.argv:
    sys.argv.remove("--pwa"); PWA = True
else: PWA = False
if len(sys.argv) > 1:
    L = level(root / sys.argv[1]); m = L["story"]["meta"]
    write([L], f"{m['id']} {m.get('title','')}".strip(), [f"{m['id']}.html"])
else:
    Ls = [level(d) for d in sorted((root / "levels").iterdir()) if (d / "story.json").exists()]
    ids = [L["story"]["meta"]["id"] for L in Ls]
    for i in ids:
        if i not in order: sys.exit(f"nivel {i} no está en data/regiones.json")
    Ls.sort(key=lambda L: order.index(L["story"]["meta"]["id"]))
    write(Ls, "Juego completo", ["index.html"], pwa=PWA)
