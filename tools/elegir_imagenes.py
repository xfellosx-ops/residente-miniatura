"""
elegir_imagenes.py — se corre en la PC de Alfredo, junto a las figuras extraídas con extraer_figuras.py.

Lee el índice de figuras (manifest_general.csv o varios manifest.csv), elige la MEJOR figura de cada concepto
de data/imagenes_conceptos.json (por las palabras del pie de figura), copia solo esas a una carpeta pequeña
para el juego y escribe imagenes_elegidas.json (lo único que hay que subir a Drive).

Uso: pon este archivo junto a manifest_general.csv, imagenes_conceptos.json y las figuras
(sueltas o dentro de un .zip) y dale DOBLE CLIC. O en una terminal:  py elegir_imagenes.py
Salida:
  paquete_juego/      ← estas imágenes se cargan en el juego: PARTIDA → 📷 CARGAR IMÁGENES (elige todas)
  imagenes_elegidas.json  ← súbelo a Drive (carpeta imagenes nefro); es texto, pesa poco
"""
import argparse, csv, json, re, shutil, unicodedata, zipfile, sys, os
from pathlib import Path

def nrm(t):
    return unicodedata.normalize('NFKD', str(t or '')).encode('ascii', 'ignore').decode().lower()

# los pies que nombran una técnica suelen ser las figuras más útiles para el examen
TECNICA = ['pas', 'silver', 'jones', 'trichrome', 'h&e', 'hematoxylin', 'immunofluorescence', 'electron',
           'congo', 'c4d', 'sv40', 'igg', 'iga', 'c3', 'kappa', 'lambda', 'em ', ' if ']

CONTRASTE = ['in contrast', 'contrast to', 'mimic', 'mistaken', 'differentiated from', 'distinguish', 'misinterpret',
             'concurrent', 'superimposed', 'differential diagnosis']
ANIMAL = ['animal', 'model', 'mouse', 'mice', 'rat ', 'rats', 'opossum', 'rabbit', 'dog']

def puntaje(pie, claves, archivo='', cap=(), no=()):
    p, a = nrm(pie), nrm(archivo)
    capitulo = re.split(r'_p\d+', a)[0]                  # p. ej. cap020_iga_nephropathy (corta en _p + número de página)
    sc = sum(5 for k in cap if nrm(k) in capitulo)         # el capítulo es la señal más fuerte
    sp = sum(3 for k in claves if nrm(k) in p)
    if sc == 0 and sp == 0:
        return 0
    s = sc + sp + sum(1 for k in TECNICA if k in p)
    if any(k in p for k in CONTRASTE): s -= 4
    if any(k in p or k in a for k in ANIMAL): s -= 8
    if any(nrm(k) in p or nrm(k) in a for k in no): s -= 8
    if 'diagram' in p or 'schematic' in p or 'algorithm' in p: s -= 1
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
                              'libro': row.get('libro') or row.get('fuente') or (Path(arch).parts[0].replace('figuras_', '') if len(Path(arch).parts) > 1 else Path(r).parent.name),
                              'base': Path(r).parent})
    return filas

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--manifest', nargs='+', default=['manifest_general.csv'])
    ap.add_argument('--figuras', default='.', help='carpeta raíz donde están las figuras .webp')
    ap.add_argument('--conceptos', default='imagenes_conceptos.json')
    ap.add_argument('--por', type=int, default=1, help='figuras por concepto (1 = ahorra peso)')
    ap.add_argument('--salida', default='paquete_juego')
    ap.add_argument('--json', default='imagenes_elegidas.json')
    a = ap.parse_args()
    C = {k: v for k, v in json.load(open(a.conceptos, encoding='utf-8')).items() if not k.startswith('_')}
    filas = leer_manifiestos(a.manifest)
    raiz, out = Path(a.figuras), Path(a.salida)
    # las figuras pueden seguir dentro de uno o varios .zip: se leen de ahí sin descomprimir todo
    ZIPS = {}
    for z in raiz.glob('*.zip'):
        try:
            zf = zipfile.ZipFile(z)
            for n in zf.namelist():
                if n.lower().endswith(('.webp', '.png', '.jpg', '.jpeg')):
                    ZIPS.setdefault(Path(n).name, (zf, n))
        except Exception as e:
            print('No pude abrir', z, e)
    if ZIPS:
        print(f'Figuras dentro de zip: {len(ZIPS)}')
    out.mkdir(exist_ok=True)
    elegidas, faltan = {}, []
    for c, d in C.items():
        cand = sorted(((puntaje(f['pie'], d['en'] + d.get('es', []), f['archivo'], d.get('cap', []), d.get('no', [])), f) for f in filas), key=lambda x: -x[0])
        # si hay figuras del capítulo propio del concepto, se elige solo entre ellas
        del_cap = [(s, f) for s, f in cand if s > 0 and any(nrm(k) in re.split(r'_p\d+', nrm(f['archivo']))[0] for k in d.get('cap', []))]
        cand = [f for s, f in (del_cap or cand) if s > 0][:a.por]
        if not cand:
            faltan.append(c); continue
        lista = []
        for f in cand:
            nombre = Path(f['archivo']).name
            destino = re.sub(r'[^A-Za-z0-9_.-]', '_', nombre)
            src = next((p for p in [raiz / f['archivo'], f['base'] / f['archivo']] if p.exists()), None)
            if src:
                shutil.copy2(src, out / destino)
            elif nombre in ZIPS:
                zf, n = ZIPS[nombre]
                (out / destino).write_bytes(zf.read(n))
            else:
                hall = next(iter(raiz.rglob(nombre)), None)
                if not hall:
                    continue
                shutil.copy2(hall, out / destino)
            lista.append({'f': destino, 'pie': f['pie'][:220], 'src': str(f['libro'])[:60]})
        if lista:
            elegidas[c] = lista[0] if a.por == 1 else lista
        else:
            faltan.append(c)
    json.dump(elegidas, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    peso = sum(p.stat().st_size for p in out.glob('*')) / 1e6
    print(f'Listo: {len(elegidas)} conceptos con figura ({peso:.1f} MB en {out}/).')
    if faltan:
        print('Sin figura (no apareció en los pies):', ', '.join(faltan))
    print('Sube', a.json, 'a Drive y carga la carpeta', out, 'en el juego (PARTIDA → 📷 CARGAR IMÁGENES).')

if __name__ == '__main__':
    os.chdir(Path(__file__).resolve().parent)  # con doble clic, trabaja en la carpeta del script
    try:
        main()
    except Exception as e:
        print('ERROR:', e)
    if len(sys.argv) == 1:
        input('\nPresiona Enter para cerrar...')
