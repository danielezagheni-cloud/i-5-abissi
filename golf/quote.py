"""Aggiunge a ogni campo una griglia di quote ogni 30 m, per dislivelli e distanza "gioca come".

Uso (dopo build-campi.mjs e pendenze.py): pip install numpy pillow; python3 quote.py
Fonte: Mapterhorn, che in Lombardia usa il DTM regionale a 5 m. Troppo grossolano per leggere un green:
l'inclinazione probabile si scrive solo nei campi in PROBABILI, dove e' risultata coerente
(green che scendono verso chi arriva, come nei campi con rilievo laser).
"""
import io, json, math, os, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

Z, STEP = 14, 30
LOMBARDIA = (8.49, 44.68, 11.43, 46.65)
PROBABILI = ('Golf Club Milano', 'Golf Brianza Country Club', 'Golf Tolcinasco', 'Le Robinie Golf Club')
cache = {}

def tile(x, y):
    if (x, y) not in cache:
        r = urllib.request.Request(f'https://tiles.mapterhorn.com/{Z}/{x}/{y}.webp', headers={'User-Agent': 'buca-libera-build'})
        try:
            a = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(r, timeout=30).read())).convert('RGB')).astype(float)
            cache[x, y] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        except urllib.error.HTTPError as e:
            if e.code != 404: raise
            cache[x, y] = None
    return cache[x, y]

def height(lon, lat):
    n = 2 ** Z; X = (lon + 180) / 360 * n; Y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    t = tile(int(X), int(Y))
    if t is None: return None
    s = len(t); px, py = (min(max(v % 1 * s - .5, 0), s - 1.001) for v in (X, Y)); i, j = int(px), int(py); u, v = px - i, py - j
    return float((t[j, i] * (1 - u) + t[j, i + 1] * u) * (1 - v) + (t[j + 1, i] * (1 - u) + t[j + 1, i + 1] * u) * v)

def tilt(ring):
    r = np.array(ring); lo, la = r.mean(0); k = math.cos(math.radians(la)) * 111320; m = []
    for a in np.linspace(*[f(r[:, 0]) for f in (np.min, np.max)], 8):
        for b in np.linspace(*[f(r[:, 1]) for f in (np.min, np.max)], 8):
            m.append(((a - lo) * k, (b - la) * 111195, 1, height(a, b)))
    m = np.array(m); s = np.linalg.lstsq(m[:, :3], m[:, 3], rcond=None)[0]
    return [round(100 * math.hypot(s[0], s[1]), 1), round(math.degrees(math.atan2(-s[0], -s[1])) % 360)]

def grid(box):
    """{o:[lon,lat] angolo sud-ovest, s:[passo lon, passo lat], w: colonne, b: quota minima m, d: decimetri sopra b}"""
    s, w, n, e = box; s -= .002; w -= .002; n += .002; e += .002
    dx, dy = STEP / (111320 * math.cos(math.radians((s + n) / 2))), STEP / 111195
    W, H = int((e - w) / dx) + 2, int((n - s) / dy) + 2
    if W * H > 20000: return None
    tx = lambda lon: int((lon + 180) / 360 * 2 ** Z); ty = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** Z)
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda t: tile(*t), [(x, y) for x in range(tx(w), tx(e + dx) + 1) for y in range(ty(n + dy), ty(s) + 1)]))
    v = [height(w + i * dx, s + j * dy) for j in range(H) for i in range(W)]
    if None in v: return None
    b = math.floor(min(v))
    return {'o': [round(w, 6), round(s, 6)], 's': [round(dx, 9), round(dy, 9)], 'w': W, 'b': b, 'd': [round((q - b) * 10) for q in v]}

index = json.load(open('campi/elenco.json')); n = new = 0
for c in index['campi']:
    path = 'campi/' + c['id'].replace('/', '-') + '.json'; lo, la = c['at']
    if os.path.exists(path):
        d = json.load(open(path)); c['f'] = 1
        if 'q' in d: n += 1; continue
    elif LOMBARDIA[0] < lo < LOMBARDIA[2] and LOMBARDIA[1] < la < LOMBARDIA[3]:
        d = {k: c[k] for k in ('id', 'name', 'at', 'box')} | {'feats': [], 'routes': []}; c['f'] = 1; new += 1
    else: continue
    print(d['name'], flush=True)
    if d['name'] in PROBABILI:
        for f in d['feats']:
            if f['k'] == 'green': f['t'] = tilt(f['r'])
    q = grid(d['box'])
    if q: d['q'] = q; n += 1
    json.dump(d, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(index, open('campi/elenco.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(n, 'campi con quote,', new, 'schede nuove in Lombardia e dintorni')
