#!/usr/bin/env python3
# Applica score.json ai campi: par, HCP delle buche, tee. Da lanciare per ultimo, dopo quote.py.
# Si puo' ripetere: le buche gia' riordinate (nines presente) non vengono riordinate di nuovo.
import json, math, os
V = 2  # aumentare quando cambiano i dati: l'app propone l'aggiornamento della copia sul telefono
d = lambda a, b: math.hypot((a[0]-b[0])*math.cos(math.radians(a[1]))*111320, (a[1]-b[1])*111195)
L = lambda l: sum(d(a, b) for a, b in zip(l, l[1:]))
brg = lambda a, b: math.degrees(math.atan2((b[0]-a[0])*math.cos(math.radians(a[1])), b[1]-a[1]))
el = json.load(open('campi/elenco.json')); S = json.load(open('score.json'))
for id, s in S.items():
    p = 'campi/' + id.replace('/', '-') + '.json'; c = json.load(open(p)); r = c['routes'][0]; H = r['holes']
    assert len(H) == len(s['par']), c['name']
    if s.get('order') and 'nines' not in r:
        H = [next(h for h in H if h['n'] == n) for n in s['order']]; r['holes'] = H
        for i, h in enumerate(H): h['n'] = i + 1
    tee = [[sum(q[k] for q in f['r'])/len(f['r']) for k in (0, 1)] for f in c['feats'] if f['k'] == 'tee']
    for i, h in enumerate(H):
        h['par'] = s['par'][i]; h.pop('guessPar', None)
        h['si'] = (s.get('si') or sum((s['cards'][k]['si'] for k in 'abc'), []))[i] if not s['nines'] or 'ca' in s['cards'] else i + 1
        m = s['m'][i]; l = h['line']
        if m and L(l) < m - 35:  # la linea parte troppo avanti: cerca il tee giusto
            ok = sorted((abs(d(t, l[0]) + L(l) - m), t) for t in tee if abs((brg(t, l[0]) - brg(l[0], l[1]) + 180) % 360 - 180) < 30)
            if ok and ok[0][0] < 20: print('  tee arretrato', c['name'], h['n'], round(L(l)), '->', m); h['line'] = [[round(x, 6) for x in ok[0][1]]] + l
            else: print('  corta', c['name'], h['n'], round(L(l)), 'score', m)
    r['guessSi'] = bool(s['nines']) and 'ca' not in s['cards']
    r['src'] = s['src']
    if s['nines']: r['nines'] = s['nines']; r['cards'] = s['cards']
    else: r['cards'] = {'all': {'tees': s['tees']}}
    c['v'] = V; json.dump(c, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    next(x for x in el['campi'] if x['id'] == id)['v'] = V
    print(c['name'], [(h['n'], h['par'], round(L(h['line'])), m) for h, m in zip(H, s['m']) if m and abs(L(h['line']) - m) > 45])
json.dump(el, open('campi/elenco.json', 'w'), ensure_ascii=False, separators=(',', ':'))
