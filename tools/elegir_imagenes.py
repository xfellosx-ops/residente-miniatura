"""
elegir_imagenes.py — se corre en la PC de Alfredo, junto a las figuras extraídas con extraer_figuras.py.

Lee el índice de figuras (manifest_general.csv o varios manifest.csv), elige la MEJOR figura de cada concepto
de data/imagenes_conceptos.json (por las palabras del pie de figura), copia solo esas a una carpeta pequeña
para el juego y escribe imagenes_elegidas.json (lo único que hay que subir a Drive).

Uso (en la carpeta donde están las figuras):
  python elegir_imagenes.py --manifest manifest_general.csv --figuras . --conceptos imagenes_conceptos.json
Salida:
  paquete_juego/      ← estas imágenes se cargan en el juego: PARTIDA → 📷 CARGAR IMÁGENES (elige todas)
  imagenes_elegidas.json  ← súbelo a Drive (carpeta imagenes nefro); es texto, pesa poco
"""
import argparse, csv, json, re, shutil, unicodedata
from pathlib import Path

def nrm(t):
    return unicodedata.normalize('NFKD', str(t or '')).encode('ascii', 'ignore').decode().lower()

# los pies que nombran una técnica suelen ser las figuras más útiles para el examen
TECNICA = ['pas', 'silver', 'jones', 'trichrome', 'h&e', 'hematoxylin', 'immunofluorescence', 'electron',
           'congo', 'c4d', 'sv40', 'igg', 'iga', 'c3', 'kappa', 'lambda', 'em ', ' if ']

def puntaje(pie, claves):
    p = nrm(pie)
    s = sum(3 for k in claves if nrm(k) in p)
    if s == 0:
        return 0
    s += sum(1 for k in TECNICA if k in p)
    if 'diagram' in p or 'schematic' in p or 'algorithm' in p:
        s -= 1
    return s

def leer_manifiestos(rutas):
    filas = []
    for r in rutas:
        with open(r, encoding='utf-8-sig', newline='') as f:
            for row in csv.DictReader(f):
                row = {nrm(k).strip(): v for k, v in row.items()}
                arch = row.get('archivo') or row.get('file') or row.get('ruta') or ''
                pie = row.get('pie') or row.get('caption') or ''
                if not arch or (row.get('estado', 'ok').lower() == 'revisar' and not pie):
                    continue
                filas.append({'archivo': arch, 'pie': ' '.join(pie.split()),
                              'libro': row.get('libro') or row.get('fuente') or Path(r).parent.name,
                              'base': Path(r).parent})
    return filas

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--manifest', nargs='+', default=['manifest_general.csv'])
    ap.add_argument('--figuras', default='.', help='carpeta raíz donde están las figuras .webp')
    ap.add_argument('--conceptos', default='imagenes_conceptos.json')
    ap.add_argument('--por', type=int, default=1, help='figuras por concepto (1 = ahorra peso)')
    ap.add_argument('--salida', default='paquete_juego')
    a = ap.parse_args()
    C = {k: v for k, v in json.load(open(a.conceptos, encoding='utf-8')).items() if not k.startswith('_')}
    filas = leer_manifiestos(a.manifest)
    raiz, out = Path(a.figuras), Path(a.salida)
    out.mkdir(exist_ok=True)
    elegidas, faltan = {}, []
    for c, d in C.items():
        cand = sorted(((puntaje(f['pie'], d['en'] + d.get('es', [])), f) for f in filas), key=lambda x: -x[0])
        cand = [f for s, f in cand if s > 0][:a.por]
        if not cand:
            faltan.append(c); continue
        lista = []
        for f in cand:
            src = next((p for p in [raiz / f['archivo'], f['base'] / f['archivo']] + list(raiz.rglob(Path(f['archivo']).name)) if p.exists()), None)
            if not src:
                continue
            destino = re.sub(r'[^A-Za-z0-9_.-]', '_', Path(f['archivo']).name)
            shutil.copy2(src, out / destino)
            lista.append({'f': destino, 'pie': f['pie'][:220], 'src': str(f['libro'])[:60]})
        if lista:
            elegidas[c] = lista[0] if a.por == 1 else lista
        else:
            faltan.append(c)
    json.dump(elegidas, open('imagenes_elegidas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    peso = sum(p.stat().st_size for p in out.glob('*')) / 1e6
    print(f'Listo: {len(elegidas)} conceptos con figura ({peso:.1f} MB en {out}/).')
    if faltan:
        print('Sin figura (no apareció en los pies):', ', '.join(faltan))
    print('Sube imagenes_elegidas.json a Drive y carga la carpeta', out, 'en el juego (PARTIDA → 📷 CARGAR IMÁGENES).')

if __name__ == '__main__':
    main()
