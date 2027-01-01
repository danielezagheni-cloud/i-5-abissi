"""Calcola le pendenze dei green dai rilievi LiDAR pubblici e le aggiunge ai file di campi/.

Uso: pip install numpy tifffile imagecodecs pyproj; python3 pendenze.py [cartella campi] [er|bz|tn]
Per ogni punto adatta un piano al terreno nel raggio di 2,5 m: cosi' il rumore del rilievo si media.
"""
import glob, io, json, math, sys, time, urllib.error, urllib.request
import numpy as np, tifffile
from pyproj import Transformer

ER = 'https://servizigis.regione.emilia-romagna.it/wcs/{}?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=Coverage1&FORMAT=image/tiff&SUBSET=x({:.2f},{:.2f})&SUBSET=y({:.2f},{:.2f})'
BZ = 'https://geoservices9.civis.bz.it/geoserver/ows?service=WCS&version=2.0.1&request=GetCoverage&CoverageId=p_bz-Elevation__DigitalTerrainModel-0.5m&format=image/tiff&subset=E({:.2f},{:.2f})&subset=N({:.2f},{:.2f})'
TN = 'https://siatservices.provincia.tn.it/stemdata/2014_lidar_dtm_asc/5h{:04d}{:05d}_DTM.asc'
# nome, riquadro lon/lat, EPSG, passo in metri, indirizzo della finestra, sigla
SOURCES = [
    ('Regione Emilia-Romagna 2023-24', (9.1, 43.7, 12.8, 45.2), 7791, .5, lambda *b: ER.format('dtmrer2023_24', *b), 'er'),
    ('Regione Emilia-Romagna 2022', (9.1, 43.7, 12.8, 45.2), 7791, .5, lambda *b: ER.format('dtmrer2022', *b), 'er'),
    ('Provincia di Bolzano', (10.3, 46.2, 12.5, 47.1), 25832, .5, lambda *b: BZ.format(*b), 'bz'),
    ('Provincia di Trento 2014-18', (10.4, 45.6, 12.0, 46.6), 25832, .5, None, 'tn'),
]
sheets = {}

def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'buca-libera-build'}), timeout=60).read()

def trento(x0, x1, y0, y1):
    """Compone la finestra dai fogli ASCII di 500 m."""
    e, n = np.arange(x0 + .25, x1, .5), np.arange(y1 - .25, y0, -.5)
    out = np.full((len(n), len(e)), np.nan)
    for a in range(int(x0 // 500) * 5, int(x1 // 500) * 5 + 1, 5):
        for b in range(int(y0 // 500) * 5, int(y1 // 500) * 5 + 1, 5):
            if (a, b) not in sheets:
                try:
                    lines = fetch(TN.format(a, b)).decode().splitlines()
                    h = {k.lower(): float(v) for k, v in (l.split() for l in lines[:6])}
                    g = np.array(' '.join(lines[6:]).split(), float).reshape(int(h['nrows']), int(h['ncols']))
                    sheets[a, b] = (h, np.where(g == h.get('nodata_value', -9999), np.nan, g))
                except urllib.error.HTTPError as x:
                    if x.code != 404: raise
                    sheets[a, b] = None
            if sheets[a, b]:
                h, g = sheets[a, b]; c = h['cellsize']
                ox, oy = h.get('xllcorner', h.get('xllcenter', 0) - c / 2), h.get('yllcorner', h.get('yllcenter', 0) - c / 2)
                i, j = np.floor((e - ox) / c).astype(int), g.shape[0] - 1 - np.floor((n - oy) / c).astype(int)
                I, J = (i >= 0) & (i < g.shape[1]), (j >= 0) & (j < g.shape[0])
                out[np.ix_(J, I)] = g[np.ix_(j[J], i[I])]
    return out

def window(src, x0, x1, y0, y1):
    if src[4] is None: return trento(x0, x1, y0, y1)
    b = fetch(src[4](x0, x1, y0, y1))
    k = [i for i in (b.find(b'II*\0'), b.find(b'MM\0*')) if i >= 0]
    if not k: return None
    a = tifffile.imread(io.BytesIO(b[min(k):])).astype(float)
    a = a[..., 0] if a.ndim == 3 else a
    a[(a == 0) | (a < -50) | (a > 4000)] = np.nan
    return a

def inside(x, y, p):
    r = np.zeros(x.shape, bool)
    for (a, b), (c, d) in zip(p, np.roll(p, 1, 0)):
        if b != d: r ^= ((b > y) != (d > y)) & (x < (c - a) * (y - b) / (d - b) + a)
    return r

def green(src, ring):
    """Restituisce [lon, lat, pendenza %, direzione di discesa] ogni 3 m, oppure None senza dati."""
    fw = Transformer.from_crs(4326, src[2], always_xy=True)
    p = np.column_stack(fw.transform(*np.array(ring).T)); c = (p.min(0) + p.max(0)) / 2
    x0, y0 = np.floor(p.min(0)) - 4; x1, y1 = np.ceil(p.max(0)) + 4
    if x1 - x0 > 120 or y1 - y0 > 120: return None
    z = window(src, x0, x1, y0, y1)
    if z is None or np.isnan(z).mean() > .1: return None
    X, Y = np.meshgrid(x0 + (np.arange(z.shape[1]) + .5) * (x1 - x0) / z.shape[1], y1 - (np.arange(z.shape[0]) + .5) * (y1 - y0) / z.shape[0])
    gx, gy = np.meshgrid(np.arange(c[0] - 60, c[0] + 60, 3), np.arange(c[1] - 60, c[1] + 60, 3))
    ok = inside(gx, gy, p); out = []
    # Convergenza: angolo tra nord della griglia e nord vero.
    lon, lat = np.array(ring).mean(0); e = fw.transform(lon, lat); f = fw.transform(lon, lat + .001)
    conv = math.degrees(math.atan2(f[0] - e[0], f[1] - e[1]))
    for x, y in zip(gx[ok], gy[ok]):
        m = ((X - x) ** 2 + (Y - y) ** 2 < 2.5 ** 2) & ~np.isnan(z)
        if m.sum() < 12: continue
        h = z[m] - z[m].mean(); A = np.column_stack([X[m] - x, Y[m] - y, np.ones(m.sum())]); s = np.linalg.lstsq(A, h, rcond=None)[0]
        if np.sqrt(np.mean((A @ s - h) ** 2)) > .08: continue  # bordo ripido o vegetazione
        lo, la = fw.transform(x, y, direction='INVERSE')
        out.append([round(lo, 6), round(la, 6), round(100 * math.hypot(s[0], s[1]), 1), round((math.degrees(math.atan2(-s[0], -s[1])) - conv) % 360)])
    return out if len(out) >= 6 and np.median([o[2] for o in out]) < 9 else None

def main(folder, only=None):
    tot = done = 0; start = time.time()
    for path in sorted(glob.glob(folder + '/*-*.json')):
        c = json.load(open(path)); lo, la = c['at']; gs = [f for f in c['feats'] if f['k'] == 'green']; n = new = 0; miss = {}
        srcs = [s for s in SOURCES if s[1][0] < lo < s[1][2] and s[1][1] < la < s[1][3] and only in (None, s[5])]
        for f in gs:
            if 's' in f: n += 1; continue
            for s in srcs:
                if miss.get(s[0], 0) >= 3: continue  # tre green di fila senza dati: campo non coperto
                try: r = green(s, f['r'])
                except Exception as e: print('  errore', s[0], str(e)[:90]); r = None
                miss[s[0]] = 0 if r else miss.get(s[0], 0) + 1
                if r: f['s'], f['src'] = r, s[0]; n += 1; new += 1; break
        if new: json.dump(c, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
        done += n > 0; tot += n
        if srcs and gs: print(f"{c['name']}: {n}/{len(gs)} green ({time.time() - start:.0f}s)", flush=True)
    print(done, 'campi e', tot, 'green con pendenze')

if __name__ == '__main__': main(*(sys.argv[1:] or ['campi']))
