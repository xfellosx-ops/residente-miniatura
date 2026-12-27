"""Valida preguntas del Examen Mortal. Uso: python3 tools/reto_check.py data/reto/lote1.json [...]"""
import json, sys, re, statistics, collections, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
BANK = json.loads((ROOT / "dist/bank_corregido.json").read_text(encoding="utf-8"))
STOP = set("de la el en y a los las del con por para un una o que se al su sus es no sin más como cuál qué".split())
def pal(t): return {w for w in re.findall(r"[a-záéíóúñ0-9]+", (t or "").lower()) if w not in STOP and len(w) > 3}
BK = [(q["id"], pal((q.get("caso") or "") + " " + q["enunciado"] + " " + q["opciones"][q["clave"]])) for q in BANK]
REQ = ["id", "serie_id", "orden", "tema", "subtema", "dificultad", "caso", "continuacion", "enunciado", "opciones", "clave", "explicaciones", "perla", "referencias", "origen"]
NIV = {"dificil", "muy_dificil", "experto", "mortal"}
mal, larga, letras, todas, ids = [], 0, collections.Counter(), [], set()
for f in [a for a in sys.argv[1:] if not a.startswith("--")]:
    for q in json.loads(pathlib.Path(f).read_text(encoding="utf-8")):
        i = q.get("id", "?"); todas.append(q)
        if i in ids: mal.append(f"{i}: id repetido")
        ids.add(i)
        falt = [k for k in REQ if k not in q]
        if falt: mal.append(f"{i}: faltan {falt}"); continue
        if q["dificultad"] not in NIV: mal.append(f"{i}: dificultad {q['dificultad']}")
        ops = q["opciones"]
        if sorted(ops) != list("ABCDE"): mal.append(f"{i}: opciones deben ser A–E")
        if q["clave"] not in ops: mal.append(f"{i}: clave inválida"); continue
        if sorted(q["explicaciones"]) != sorted(ops): mal.append(f"{i}: faltan explicaciones")
        if not q["referencias"]: mal.append(f"{i}: sin referencia")
        L = {k: len(v) for k, v in ops.items()}; m = statistics.mean(L.values())
        if any("(" in v or ")" in v for v in ops.values()): mal.append(f"{i}: paréntesis")
        fuera = [k for k, l in L.items() if abs(l - m) > .25 * m]
        if fuera: mal.append(f"{i}: longitud fuera de ±25 % en {fuera}")
        if L[q["clave"]] == max(L.values()) and list(L.values()).count(max(L.values())) == 1: larga += 1
        letras[q["clave"]] += 1
        x = q["explicaciones"]
        pos = [k for k, v in x.items() if re.match(r"\s*(Correct[oa]\b)", v or "")]
        if pos and pos != [q["clave"]]: mal.append(f"{i}: «Correcto» en {pos}, clave {q['clave']}")
        if len(q["explicaciones"][q["clave"]].split()) > 120: mal.append(f"{i}: explicación de la clave muy larga")
        if "--board" in sys.argv:
            nw = len((q.get("caso") or "").split())
            if q["orden"] == 1 and not (100 <= nw <= 260): mal.append(f"{i}: caso de {nw} palabras (board: 100–260)")
            if q["orden"] == 1 and len(q.get("labs") or []) < 4: mal.append(f"{i}: sin tabla de laboratorio (≥4 filas)")
            for r in q.get("labs") or []:
                if not (isinstance(r, list) and 2 <= len(r) <= 3 and all(isinstance(c, str) for c in r)): mal.append(f"{i}: fila de labs mal formada {r}"); break
            if any(len(v.split()) > 14 for v in ops.values()): mal.append(f"{i}: opción de más de 14 palabras")
        p = pal((q.get("caso") or "") + " " + q["enunciado"] + " " + ops[q["clave"]])
        for bid, bp in BK:
            u = p | bp
            if u and len(p & bp) / len(u) > .55: mal.append(f"{i}: muy parecida a {bid} del banco"); break
n = len(todas) or 1
print("\n".join(mal[:80]))
niv = collections.Counter(q.get("dificultad") for q in todas)
print(f"{len(todas)} preguntas · problemas {len(mal)} · correcta más larga {100*larga//n} % · letras {dict(letras)} · niveles {dict(niv)}")
ok = not mal and larga / n <= .20 and (max(letras.values()) / n <= .28 if letras else True)
print("RETO PASA" if ok else "RETO FALLA")
