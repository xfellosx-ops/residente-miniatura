"""Prioriza preguntas del banco que parecen fáciles, para endurecer sus opciones.

Uso: python3 tools/dificultad.py [--lote N] [--tam 60]
Escribe data/endurecer/cola.json (orden de trabajo) y, con --lote, imprime ese lote.
Lleva el avance en data/endurecer/hechas.json (ids ya endurecidos).

Puntaje de "facilidad" (más alto = más urgente):
- opciones con poco vocabulario en común (distractores de otra categoría),
- pregunta de dosis, tiempo, umbral o criterio con distractores sin cifras parecidas,
- longitud desigual entre opciones,
- paréntesis solo en la correcta (pista fuerte),
- peso alto y recordada de examen (origen con '26') suben la prioridad.
"""
import json, re, sys, statistics, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
B = json.loads((ROOT / "dist/bank_corregido.json").read_text(encoding="utf-8"))
D = ROOT / "data/endurecer"; D.mkdir(parents=True, exist_ok=True)
hechas = set(json.loads((D / "hechas.json").read_text())) if (D / "hechas.json").exists() else set()
STOP = set("de la el en y a los las del con por para un una o que se al su sus es no sin más como".split())
def pal(t): return {w for w in re.findall(r"[a-záéíóúñ0-9]+", t.lower()) if w not in STOP and len(w) > 2}
NUM = re.compile(r"\d+(?:[.,]\d+)?")
CIF = re.compile(r"dosis|mg|semana|mes|año|día|hora|umbral|punto de corte|criterio|cifra|meta|objetivo|cuánto|cuándo|duración|intervalo|%", re.I)
def score(q):
    ops = list(q["opciones"].values())
    sets = [pal(o) for o in ops]
    jac = []
    for i in range(len(sets)):
        for j in range(i + 1, len(sets)):
            u = sets[i] | sets[j]
            jac.append(len(sets[i] & sets[j]) / len(u) if u else 0)
    sim = statistics.mean(jac) if jac else 0
    L = [len(o) for o in ops]; cv = statistics.pstdev(L) / statistics.mean(L)
    s = (0.35 - sim) * 10 + cv * 5
    texto = q.get("enunciado", "") + " " + q.get("subtema", "")
    if CIF.search(texto):
        nums = [len(NUM.findall(o)) for o in ops]
        if sum(1 for n in nums if n) < len(ops) - 1: s += 2      # pide cifra y los distractores no la tienen
    par = [("(" in o) for o in ops]
    if par[list(q["opciones"]).index(q["clave"])] and sum(par) == 1: s += 4   # solo la correcta lleva paréntesis: la delata
    elif any(par): s += 1.5
    if "26" in str(q.get("origen", "")): s += 3
    try: s += float(q.get("peso") or 0) / 25
    except ValueError: pass
    if q.get("dificultad") == "facil": s += 2
    return round(s, 2)
cola = sorted((q for q in B if q["id"] not in hechas and len(q.get("opciones", {})) >= 4), key=score, reverse=True)
(D / "cola.json").write_text(json.dumps([[q["id"], score(q)] for q in cola], ensure_ascii=False))
args = sys.argv[1:]
tam = int(args[args.index("--tam") + 1]) if "--tam" in args else 60
if "--lote" in args:
    n = int(args[args.index("--lote") + 1])
    lote = cola[n * tam:(n + 1) * tam]
    keep = ["id", "serie_id", "tema", "subtema", "caso", "enunciado", "opciones", "clave", "explicaciones", "perla", "referencias"]
    print(json.dumps([{k: q.get(k) for k in keep} for q in lote], ensure_ascii=False, indent=0))
else:
    print(len(cola), "pendientes;", len(hechas), "hechas. Primeros:", [c[0] for c in [[q["id"]] for q in cola[:10]]])
