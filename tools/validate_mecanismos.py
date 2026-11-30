"""Valida data/mecanismos.json: ids únicos, 4–6 ideas de ≤15 palabras, prompt y tema válidos."""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
M = json.loads((root / "data/mecanismos.json").read_text(encoding="utf-8"))
T = {x["id"] for x in json.loads((root / "data/temario.json").read_text(encoding="utf-8"))}
err = []; ids = set()
for m in M:
    if m["id"] in ids: err.append((m["id"], "id repetido"))
    ids.add(m["id"])
    if m.get("tema_id") not in T: err.append((m["id"], "tema_id"))
    if not 4 <= len(m.get("ideas", [])) <= 6: err.append((m["id"], "ideas: 4 a 6"))
    for i in m.get("ideas", []):
        if len(i.split()) > 15: err.append((m["id"], "idea >15 palabras: " + i))
    if len(m.get("prompt", "")) > 120: err.append((m["id"], "prompt largo"))
print(len(M), "mecanismos ·", "ERRORES: " + str(err) if err else "ERRORES: ninguno")
sys.exit(1 if err else 0)
