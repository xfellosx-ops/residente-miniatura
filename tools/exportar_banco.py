"""Exporta data/bank.json con las correcciones del juego aplicadas (correcciones.json, viñetas, español de México)
para la app «Banco maestro» y NefroQuest. Salida: dist/bank_corregido.json (mismo esquema que bank.json)."""
import json, sys, copy
from pathlib import Path
root = Path(__file__).resolve().parent.parent
import re as _re
B = json.loads((root / "data/bank.json").read_text(encoding="utf-8"))
if (root / "data/bank_juego.json").exists(): B += json.loads((root / "data/bank_juego.json").read_text(encoding="utf-8"))
CORR = {k: v for k, v in json.loads((root / "data/correcciones.json").read_text(encoding="utf-8")).items() if not k.startswith("_")}
TP = root / "data/tesis.json"; TESIS = json.loads(TP.read_text(encoding="utf-8")) if TP.exists() else {}
KAL = lambda t: _re.sub(r"([Hh]ip[eo]r?)kalemia", lambda m: m.group(1) + "potasemia", _re.sub(r"([Hh])ipokalemia", r"\1ipopotasemia", t))
out, n = [], 0
for q0 in B:
    q = copy.deepcopy(q0); c = CORR.get(q.get("id"))
    if c:
        n += 1
        for f in ("opciones", "explicaciones"): q.setdefault(f, {}).update(c.get(f, {}))
        for f in ("enunciado", "clave", "perla", "caso", "continuacion", "referencias", "tema_id", "tema", "subtema", "obj", "nivel"):
            if f in c: q[f] = c[f]
    if (q.get("caso") or "").rstrip().endswith(",") and q.get("enunciado"):
        q["enunciado"] = q["caso"].rstrip() + " " + q["enunciado"]; q["caso"] = ""
    if q.get("id") in TESIS: q["tesis"] = TESIS[q["id"]]
    for f in ("enunciado", "caso", "continuacion", "perla", "tesis"):
        if isinstance(q.get(f), str): q[f] = KAL(q[f])
    for f in ("opciones", "explicaciones"):
        if isinstance(q.get(f), dict): q[f] = {k: KAL(v) for k, v in q[f].items()}
    out.append(q)
(root / "dist").mkdir(exist_ok=True)
(root / "dist/bank_corregido.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
print(len(out), "preguntas,", n, "corregidas →", "dist/bank_corregido.json")
