#!/usr/bin/env python3
"""Genera data/minijuegos/algoritmos.json (minijuego 🧩 ALGORITMOS) desde las especificaciones de tools/algoritmos_src.py.

Cada lámina se escribe como árbol: nodos (id, tipo, texto, padre, etiqueta de la flecha) más aristas extra para
las ramas que se juntan. Este script calcula x, y en la rejilla (árbol ordenado: hojas de izquierda a derecha,
cada padre centrado sobre sus hijos), valida y escribe el JSON. Uso: python3 tools/algoritmos.py
Derechos: las láminas REINTERPRETAN (traducen, resumen, reorganizan y actualizan) los algoritmos de Pocket
Nephrology (Ahn y Radhakrishnan, 2019); no copian su texto ni sus figuras.
"""
import json, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "tools"))
from algoritmos_src import LAMINAS  # noqa: E402

TIPOS = {"I": "inicio", "P": "pregunta", "A": "accion", "R": "resultado"}


def layout(nodos, extra):
    hijos, padre = {}, {}
    for n in nodos:
        hijos.setdefault(n[0], [])
        if n[3]:
            hijos.setdefault(n[3], []).append(n[0])
            padre[n[0]] = n[3]
    raices = [n[0] for n in nodos if not n[3]]
    pos, nx = {}, [0.0]

    def colocar(i, d):
        ch = hijos[i]
        for c in ch:
            colocar(c, d + 1)
        if ch:
            x = (pos[ch[0]][0] + pos[ch[-1]][0]) / 2
        else:
            x = nx[0]
            nx[0] += 1
        pos[i] = [x, d]
    for r in raices:
        colocar(r, 0)
    # una rama que se junta (arista extra) baja por debajo de todos sus padres
    for _ in range(3):
        for de, a, _l in extra:
            if pos[a][1] <= pos[de][1]:
                dy = pos[de][1] + 1 - pos[a][1]

                def bajar(i):
                    pos[i][1] += dy
                    for c in hijos[i]:
                        bajar(c)
                bajar(a)
    return pos


def construir():
    temas = {t["id"]: t["nombre"] for t in json.loads((root / "data/temario.json").read_text(encoding="utf-8"))}
    out, ids, errs = [], set(), []
    for L in LAMINAS:
        lid = L["id"]
        if lid in ids:
            errs.append("id repetido " + lid)
        ids.add(lid)
        if L["tema"] not in temas:
            errs.append(lid + ": tema inexistente")
        nodos = L["nodos"]
        nid = [n[0] for n in nodos]
        if len(set(nid)) != len(nid):
            errs.append(lid + ": nodo repetido")
        extra = L.get("extra", [])
        pos = layout(nodos, extra)
        N, A = [], []
        for n in nodos:
            i, t, txt, p, lab = (list(n) + [None, ""])[:5]
            if t not in TIPOS:
                errs.append(lid + ": tipo " + t)
            if len(txt) > 60:
                errs.append("%s/%s: %d caracteres: %s" % (lid, i, len(txt), txt))
            x, y = pos[i]
            N.append({"id": i, "texto": txt, "tipo": TIPOS[t], "x": x, "y": y})
            if p:
                if p not in nid:
                    errs.append(lid + ": padre inexistente " + p)
                A.append({"de": p, "a": i, "etiqueta": lab or ""})
        for de, a, lab in extra:
            if de not in nid or a not in nid:
                errs.append(lid + ": arista extra rota")
            A.append({"de": de, "a": a, "etiqueta": lab})
        if len({(n["x"], n["y"]) for n in N}) != len(N):
            errs.append(lid + ": nodos encimados")
        if len(N) < 5:
            errs.append(lid + ": muy corta")
        textos = [n["texto"] for n in N]
        if len(set(textos)) != len(textos):
            errs.append(lid + ": textos repetidos (dos bloques iguales confunden el juego)")
        out.append({"id": lid, "titulo": L["titulo"], "tema": L["tema"], "tema_nombre": temas.get(L["tema"], ""), "pag": L.get("pag", ""),
                    "ref": L["ref"], "nota_actualizacion": L.get("nota", ""), "nodos": N, "aristas": A})
    return out, errs


if __name__ == "__main__":
    data, errs = construir()
    if errs:
        print("\n".join(errs))
        sys.exit(1)
    (root / "data/minijuegos/algoritmos.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("%d láminas, %d nodos; más ancha %d columnas" % (len(data), sum(len(a["nodos"]) for a in data), max(max(n["x"] for n in a["nodos"]) + 1 for a in data)))
