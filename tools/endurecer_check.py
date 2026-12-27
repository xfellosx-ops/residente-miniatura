"""Revisa pistas de forma en preguntas endurecidas. Uso: python3 tools/endurecer_check.py ID [ID...] | --hechas"""
import json, sys, statistics, collections, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
B = {q["id"]: q for q in json.loads((ROOT / "dist/bank_corregido.json").read_text(encoding="utf-8"))}
ids = sys.argv[1:]
if ids == ["--hechas"]: ids = json.loads((ROOT / "data/endurecer/hechas.json").read_text())
ABS = re.compile(r"\b(siempre|nunca|solo|sólo|todos|todas|ninguno|jamás)\b", re.I)
mal, larga, letras = [], 0, collections.Counter()
for i in ids:
    q = B.get(i)
    if not q: mal.append(f"{i}: no existe"); continue
    ops = q["opciones"]; L = {k: len(v) for k, v in ops.items()}; m = statistics.mean(L.values())
    letras[q["clave"]] += 1
    if any("(" in v or ")" in v for v in ops.values()): mal.append(f"{i}: paréntesis")
    fuera = [k for k, l in L.items() if abs(l - m) > .25 * m]
    if fuera: mal.append(f"{i}: longitud fuera de ±25 % en {fuera}")
    if L[q["clave"]] == max(L.values()) and list(L.values()).count(max(L.values())) == 1: larga += 1
    x = q.get("explicaciones") or {}
    pos = [k for k, v in x.items() if re.match(r"\s*(Correct[oa]\b|Es la (INCORRECTA|correcta|falsa))", v or "")]
    if pos and pos != [q["clave"]]: mal.append(f"{i}: la explicación «Correcto» está en {pos}, clave {q['clave']}")
    if re.match(r"\s*(Incorrect|Falso|Error)", x.get(q["clave"], "")): mal.append(f"{i}: la explicación de la clave dice incorrecto")
n = len(ids) or 1
print("\n".join(mal[:60]))
print(f"{len(ids)} preguntas · problemas {len(mal)} · correcta más larga {100*larga//n} % · letras {dict(letras)}")
ok = not mal and larga / n <= .25 and (max(letras.values()) / n <= .30 if letras else True)
print("ENDURECER PASA" if ok else "ENDURECER FALLA")
