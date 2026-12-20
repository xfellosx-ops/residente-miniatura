#!/usr/bin/env python3
"""Sesgo de longitud en mazos de minijuegos (ítems no V/F).
Uso: python3 tools/sesgo_minijuegos.py data/minijuegos/rapidas.json data/minijuegos/hla.json
Empates cuentan fraccionados en las estrategias. Meta: cada estrategia ≈ 1/n (±5 puntos)."""
import json,sys,collections
def stats(path):
    d=json.load(open(path))
    res=collections.defaultdict(lambda: collections.Counter())
    for it in d:
        o=it['opts']
        if [x.lower() for x in o]==['verdadero','falso']: continue
        n=len(o); L=[len(x) for x in o]; c=L[it['a']]
        r=res[n]; r['tot']+=1
        mn,mx=min(L),max(L)
        if c==mn and L.count(mn)==1: r['corta']+=1
        elif c==mn: r['empate_corta']+=1
        if c==mx and L.count(mx)==1: r['larga']+=1
        elif c==mx: r['empate_larga']+=1
        if mn<c<mx: r['medio']+=1
    for n,r in sorted(res.items()):
        t=r['tot']; f=lambda k:f"{r[k]}({100*r[k]/t:.0f}%)"
        print(f"  {path.split('/')[-1]} n={n} tot={t} corta={f('corta')} larga={f('larga')} medio={f('medio')} emp_c={r['empate_corta']} emp_l={r['empate_larga']} azar={100/n:.0f}%")
    # aggregate
    T=sum(r['tot'] for r in res.values())
    print(f"  TOTAL {T}: corta {100*sum(r['corta'] for r in res.values())/T:.0f}% larga {100*sum(r['larga'] for r in res.values())/T:.0f}%")
for p in sys.argv[1:]: stats(p)

def estrategias(path):
    d=json.load(open(path)); acc=collections.defaultdict(lambda:[0,0.0,0.0,0.0])
    for it in d:
        o=it['opts']
        if [x.lower() for x in o]==['verdadero','falso']: continue
        n=len(o); L=[len(x) for x in o]; a=it['a']
        mn,mx=min(L),max(L)
        s=[i for i in range(n) if L[i]==mn]; l=[i for i in range(n) if L[i]==mx]
        e=acc[n]; e[0]+=1
        e[1]+= (a in s)/len(s)
        e[2]+= (a in l)/len(l)
        # discard longest (random among ties), guess uniformly among rest
        p=0
        for drop in l:
            rest=[i for i in range(n) if i!=drop]
            p+= (a in rest)/len(rest)
        e[3]+= p/len(l)
    for n,e in sorted(acc.items()):
        t=e[0]; print(f"  [{path.split('/')[-1]} n={n}] elegir corta {100*e[1]/t:.0f}%  elegir larga {100*e[2]/t:.0f}%  descartar larga {100*e[3]/t:.0f}%  azar {100/n:.0f}%")
for p in sys.argv[1:]: estrategias(p)
