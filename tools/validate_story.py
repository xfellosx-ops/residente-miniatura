import json
import sys; d = json.load(open(sys.argv[1] if len(sys.argv)>1 else "levels/9-5-lupus/story.json", encoding="utf-8"))
import re as _re, pathlib as _pl
_ENG = (_pl.Path(__file__).parent.parent / "engine/template.html").read_text(encoding="utf-8")
# viñetas, escenarios y formas de jefe: se leen del motor para no duplicar listas
TILES = set(_re.findall(r"^ (\w+):\{o:", _ENG, _re.M)) | {"arena"}
BOSS_FORMS = set(_re.search(r"const BOSS_FORMS=\[([^\]]*)\]", _ENG).group(1).replace('"', "").split(","))
ARENA_FG = set(_re.search(r"const ARENA_FG=\[([^\]]*)\]", _ENG).group(1).replace('"', "").split(","))
BOSS_ACC = set(_re.search(r"const BOSS_ACC=\[([^\]]*)\]", _ENG).group(1).replace('"', "").split(","))
ARENA_BG = set(_re.search(r"const ARENA_BG=\[([^\]]*)\]", _ENG).group(1).replace('"', "").split(","))
MG = set("stones river memorama algoritmo indices clasif calc".split())
WT = set("Innato Humoral Celular Complemento Inmunocomplejo Molecular".split()) | set(d.get("enemyTypes") or {})
VIG = set(_re.findall(r"^VIG\.(\w+)=", _ENG, _re.M)) | set(_re.findall(r"VIG\.(\w+)=t=>", _ENG))
LAYERS = set("rect circ ring stripes cells drift orbit pulse grow person".split())
# escenas de la MEMORIA visual: data/escenas.json + las propias del nivel (story.escenas)
_ES = _pl.Path(__file__).parent.parent / "data/escenas.json"
ESC = {e["id"] for e in (json.load(open(_ES, encoding="utf-8")) if _ES.exists() else [])} | {e.get("id") for e in d.get("escenas", [])}
err = []; warn = []; frames = 0
meta = d.get("meta") or {}
for k in ("id", "title", "key"):
    if not meta.get(k): err.append(("meta", "falta " + k))
import pathlib
R = json.load(open(pathlib.Path(__file__).parent.parent / "data/criaturas.json", encoding="utf-8"))
crea = {c["id"] for c in d["creatures"]} | {c["id"] for c in R["creatures"]}
d.setdefault("typeChart", {}); d["typeChart"] = {**R["typeChart"], **d["typeChart"]}
for c in d["creatures"]:
    for m in c["moves"]:
        if m["type"] not in d["typeChart"]: err.append((c["id"], "tipo de movimiento sin typeChart", m["type"]))
COND = _re.compile(r"^([\w.-]+=(\d+|-)|@\w+(>|<=)\w+)$")
def chk(lines, where):
    """[quién, texto] o [quién, texto, "decision=n"] (línea condicional: solo si el jugador eligió la opción n)."""
    global frames
    for l in lines:
        frames += 1
        if not (isinstance(l, list) and (len(l) == 2 or (len(l) == 3 and isinstance(l[2], str) and COND.match(l[2])))): err.append((where, "formato", l))
        elif len(l[1]) > 90: err.append((where, len(l[1]), l[1]))
def nf(lines):
    """Cuadros que se ven seguidos: las líneas condicionales de una misma decisión son alternativas (cuenta la rama más larga)."""
    base = sum(1 for l in lines if len(l) == 2); by = {}
    for l in lines:
        if len(l) == 3:
            m = _re.match(r"^@(\w+)(>|<=)(\w+)$", l[2])
            k, v = ("@" + "|".join(sorted([m.group(1), m.group(3)])), m.group(2)) if m else l[2].split("=")
            by.setdefault(k, {}).setdefault(v, 0); by[k][v] += 1
    return base + sum(max(x.values()) for x in by.values())
def run(where, *parts):
    """Regla 4: una secuencia de cuadros que el motor muestra seguidos, sin pregunta ni decisión en medio, no pasa de 4."""
    n = sum(nf(p or []) for p in parts)
    if n > 4: warn.append((where, "%d cuadros seguidos sin interacción (máx. 4)" % n))
nz = nt = nn = nw = nm = 0
for z in d["zones"]:
    nz += 1
    if z["tiles"] not in TILES: err.append((z["id"], "tiles"))
    if len(z["palette"]) != 4: err.append((z["id"], "palette"))
    chk(z["intro"], z["id"] + ".intro")
    for cid in z.get("join", []):
        if cid not in crea: err.append((z["id"], "join desconocido", cid))
    chk(z.get("signs", []), z["id"] + ".signs")
    v = z.get("vignette")
    if isinstance(v, str) and v not in VIG: err.append((z["id"], "viñeta desconocida", v))
    if z.get("escena") and z["escena"] not in ESC: err.append((z["id"], "escena desconocida", z["escena"]))
    if isinstance(v, dict):
        for L in v.get("layers", []):
            if L.get("k") not in LAYERS: err.append((z["id"], "capa de viñeta", L.get("k")))
    enter = next((c for c in z["cutscenes"] if c["trigger"] == "enter"), None)
    exitc = next((c for c in z["cutscenes"] if c["trigger"] == "exit"), None)
    D = z.get("decision"); ne = nf(enter["lines"]) if enter else 0; nx = nf(exitc["lines"]) if exitc else 0
    if D:
        if not D.get("id"): err.append((z["id"], "decision sin id"))
        if D.get("when", "exit") not in ("enter", "exit"): err.append((z["id"], "decision.when debe ser enter o exit"))
        if not D.get("prompt"): err.append((z["id"], "decision sin prompt"))
        chk(D.get("prompt", []), z["id"] + ".decision")
        if not (2 <= len(D.get("options", [])) <= 3): err.append((z["id"], "decision con 2–3 opciones"))
        for o in D.get("options", []):
            if not o.get("label") or len(o["label"]) > 60: err.append((z["id"], "opción de decisión vacía o >60", o.get("label")))
            if "tag" in o and not (isinstance(o["tag"], str) and _re.match(r"^\w+$", o["tag"])): err.append((z["id"], "tag de decisión inválido", o.get("tag")))
            chk(o.get("lines", []), z["id"] + ".decision")
        mo = max([nf(o.get("lines", [])) for o in D.get("options", [])] or [0])
        if D.get("when") == "enter":
            if nf(z["intro"]) + nf(D.get("prompt", [])) > 4: warn.append((z["id"], "intro + pregunta de la decisión > 4 cuadros"))
            if mo + ne > 4: warn.append((z["id"], "consecuencia + escena de entrada > 4 cuadros"))
            # la TARJETA DE DATO de la salida también es un cuadro que se lee sin decidir nada
            if nx + 1 > 4: warn.append((z["id"], "salida + tarjeta de dato > 4 cuadros"))
        else:
            if nf(z["intro"]) + ne > 4: warn.append((z["id"], "más de 4 cuadros seguidos al entrar"))
            if nf(D.get("prompt", [])) > 4: warn.append((z["id"], "pregunta de la decisión > 4 cuadros"))
            # consecuencia → escena de salida → TARJETA DE DATO: tres listas que el motor encadena sin pregunta
            if mo + nx + 1 > 4: warn.append((z["id"], "consecuencia + salida + tarjeta de dato > 4 cuadros"))
        for i, o in enumerate(D.get("options", [])): run("%s.decision[%d]" % (z["id"], i), o.get("lines", []))
    elif nf(z["intro"]) + ne > 4: warn.append((z["id"], "más de 4 cuadros seguidos al entrar"))
    if not D and nx + 1 > 4: warn.append((z["id"], "salida + tarjeta de dato > 4 cuadros"))
    for n in z["npcs"]:
        nn += 1; chk(n["lines"], z["id"] + "." + n["id"]); run(z["id"] + "." + n["id"], n["lines"])
        if n["gift"] not in ("pocion", "xp", None): err.append((n["id"], "gift"))
    for t in z["trainers"]:
        nt += 1; chk(t["intro"], t["id"]); chk(t["defeat"], t["id"]); run(t["id"] + ".intro", t["intro"])
        aft = next((c for c in z["cutscenes"] if c["trigger"] == "after_trainer:" + t["id"]), None)
        run(t["id"] + ".defeat + escena posterior", t["defeat"], aft["lines"] if aft else [])
        if t["cast"] not in d["cast"]: err.append((t["id"], "cast"))
    for w in z["wild"]:
        nw += 1
        if w["type"] not in WT: err.append((w["name"], "type"))
    for g in z["gates"]: chk(g["text"], z["id"] + ".gate"); run(z["id"] + ".gate", g["text"])
    for m in z["minigames"]:
        nm += 1
        if m["type"] not in MG: err.append((m["title"], "mgtype"))
        if m["type"] in ("stones", "algoritmo") and not m["items"]: err.append((m["title"], "items"))
        if m["type"] == "memorama" and not m["pairs"]: err.append((m["title"], "pairs"))
        if m["type"] == "clasif" and not (m.get("bins") and all(len(x) == 2 and x[1] in m["bins"] for x in m["items"])): err.append((m["title"], "clasif"))
    for c in z["cutscenes"]:
        chk(c["lines"], z["id"] + "." + c["trigger"])
        if c["trigger"].startswith("after_trainer:") and c["trigger"].split(":")[1] not in [t["id"] for t in z["trainers"]]:
            err.append((c["trigger"], "trigger"))
if d["boss"].get("form") and d["boss"]["form"] not in BOSS_FORMS: err.append(("boss", "forma desconocida", d["boss"]["form"]))
if d["boss"].get("accesorio") and d["boss"]["accesorio"] not in BOSS_ACC: err.append(("boss", "accesorio desconocido", d["boss"]["accesorio"]))
_ar = d["boss"].get("arena") or {}
if _ar.get("primer") and _ar["primer"] not in ARENA_FG: err.append(("boss.arena", "primer plano desconocido", _ar["primer"]))
if _ar.get("fondo") and _ar["fondo"] not in ARENA_BG: err.append(("boss.arena", "fondo desconocido", _ar["fondo"]))
for _k in ("cielo", "banda", "suelo"):
    if _ar.get(_k) and not _re.fullmatch(r"#[0-9a-fA-F]{6}", _ar[_k]): err.append(("boss.arena", "color inválido", _k))
chk(d["boss"]["intro"], "boss"); chk(d["boss"]["outro"], "boss")
# la fase 1 muestra su primera línea junto al nombre de la fase (1 cuadro) y, la primera vez, hasta 3 más
if nf(d["boss"]["intro"]) + min(4, len(d["boss"]["phases"][0]["lines"])) > 4: warn.append(("boss", "intro + fase 1 > 4 cuadros"))
if nf(d["boss"]["outro"]) > 4: warn.append(("boss", "outro > 4 cuadros"))
# cierre del nivel (motor: bossWin → ending): outro del jefe → DIARIO (su enunciado es el cuadro donde se responde,
# como la última línea de una decisión) → respuesta → resultados → PRÓXIMO CASO (gancho del nivel siguiente).
# El diario y el gancho viven en data/arco.json; build.py los copia a meta.
_ARCO = json.load(open(_pl.Path(__file__).parent.parent / "data/arco.json", encoding="utf-8"))
_arc = {**(_ARCO.get(meta.get("id")) or {}), **{k: meta[k] for k in ("diario", "gancho") if meta.get(k)}}
if _arc.get("diario"):
    if nf(d["boss"]["outro"]) + 1 > 4: warn.append(("boss", "outro + diario > 4 cuadros seguidos (outro máx. 3)"))
    for k, t in (("diario", _arc["diario"][0]), ("gancho", _arc.get("gancho") or "")):
        if len(t.replace("___", "")) > 90: err.append(("arco." + k, len(t), t))
elif nf(d["boss"]["outro"]) + 1 > 4: warn.append(("boss", "outro + resultados > 4 cuadros (outro máx. 3)"))
for p in d["boss"]["phases"]:
    if not (p.get("questions") or p.get("series") or p.get("pick") or p.get("topics")): err.append(("boss." + p["name"], "sin preguntas"))
for p in d["boss"]["phases"]:
    chk(p["lines"], "boss." + p["name"])
    # el motor muestra la línea 1 con el nombre de la fase y, la primera vez, hasta 3 más: una 5.ª nunca se ve
    run("boss." + p["name"], p["lines"])
for p in d["boss"]["phases"]:
    if p.get("escena") and p["escena"] not in ESC: err.append(("boss." + p["name"], "escena desconocida", p["escena"]))
for e in d["nefrodex"]:
    if len(e["text"].split()) > 60: err.append((e["title"], "palabras", len(e["text"].split())))
print("zonas", nz, [z["id"] for z in d["zones"]])
print("entrenadores", nt, "| residentes:", sum(1 for z in d["zones"] for t in z["trainers"] if not t["specialty"].startswith("Nefrotóxico")),
      "| nefrotóxicos:", sum(1 for z in d["zones"] for t in z["trainers"] if t["specialty"].startswith("Nefrotóxico")))
print("npc", nn, "| salvajes", nw, "| minijuegos", nm, "| cuadros", frames)
# cast[k].look: rasgos del personaje en el mapa (los lee personSpr); claves conocidas
LOOKK = {"hair", "coat", "scrub", "robe", "apron", "shirt", "pony", "glasses", "beard", "cap", "nurse", "hardhat", "hat", "acc", "sc", "skin"}
for k, c in d["cast"].items():
    lk = c.get("look")
    if lk is None: continue
    if not isinstance(lk, dict): err.append((k, "look debe ser objeto")); continue
    for x in lk:
        if x not in LOOKK: err.append((k, "look." + x))
print("jefe fases", len(d["boss"]["phases"]), "| criaturas", len(d["creatures"]), "| escudos", len(d["shields"]), "| nefrodex", len(d["nefrodex"]), "| cast", len(d["cast"]))
print("max len", max(len(l[1]) for z in d["zones"] for n in z["npcs"] for l in n["lines"]))
print("AVISOS (regla 4):", warn if warn else "ninguno")
print("ERRORES:", err if err else "ninguno")
sys.exit(1 if err or warn else 0)
