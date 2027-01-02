#!/usr/bin/env python3
# Applica ai campi score.json (par, HCP delle buche, tee) e tracciati.json (buche disegnate da noi
# sulle foto satellitari). Da lanciare per ultimo, dopo quote.py.
# Si puo' ripetere: le buche gia' riordinate (nines presente) non vengono riordinate di nuovo.
import json, math, os
V = 3  # aumentare quando cambiano i dati: l'app propone l'aggiornamento della copia sul telefono
d = lambda a, b: math.hypot((a[0]-b[0])*math.cos(math.radians(a[1]))*111320, (a[1]-b[1])*111195)
L = lambda l: sum(d(a, b) for a, b in zip(l, l[1:]))
brg = lambda a, b: math.degrees(math.atan2((b[0]-a[0])*math.cos(math.radians(a[1])), b[1]-a[1]))
el = json.load(open('campi/elenco.json')); S = json.load(open('score.json'))
T = json.load(open('tracciati.json'))

def traccia(c, t):
    solo = 'way/44091106' == c['id']  # Tolcinasco: il Rosso si aggiunge alle 18 buche gia' disegnate
    c['feats'] = [f for f in c['feats'] if not f.get('m')]
    if c['id'] in INTERI: c['feats'] = [f for f in c['feats'] if f['k'] == 'water']; c['routes'] = []
    c['routes'] = [r for r in c['routes'] if not r.get('m')]
    k = len(c['feats']); c['feats'] += [{**f, 'm': 1} for f in t['feats']]
    for r in t['routes']:
        hs = [{**h, 'g': h['g'] + k} for h in r['holes']]
        if solo:
            o = c['routes'][0]; o['holes'] = [h for h in o['holes'] if h['n'] <= 18] + [{**h, 'n': h['n'] + 18} for h in hs]
        else: c['routes'].append({'name': r['name'], 'src': r['src'], 'guessSi': bool(r.get('guess')), 'holes': hs, 'cards': {'all': {'tees': r['tees']}}, 'm': 1})
    c['v'] = V; e = next(x for x in el['campi'] if x['id'] == c['id']); e['v'] = V; e['f'] = 1; e['n'] = sum(len(r['holes']) for r in c['routes'])

INTERI = ('relation/2069415', 'way/140397325', 'way/390860214')  # Rovedine, Molinetto, Zoate
for id, t in T.items():
    p = 'campi/' + id.replace('/', '-') + '.json'; c = json.load(open(p)); traccia(c, t)
    if id == 'way/134426001': c['routes'][0]['name'] = 'Jack Nicklaus II'
    if id == 'way/179537360': c['routes'][0]['name'] = '27 buche'
    json.dump(c, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(c['name'], [(r['name'], len(r['holes'])) for r in c['routes']])
# opengc.json: score completi dall'archivio OpenGC (ODbL), solo dove non sono valori riempitivi.
for id, s in json.load(open('opengc.json')).items():
    p = 'campi/' + id.replace('/', '-') + '.json'; e = next(x for x in el['campi'] if x['id'] == id)
    if e.get('n'): c = json.load(open(p)); H = c['routes'][0]['holes']; assert len(c['routes']) == 1 and [h['par'] for h in H] == s['par'], c['name']
    else:
        c = {'id': id, 'name': e['name'], 'at': e['at'], 'box': e['box'], 'feats': [], 'routes': [{'name': '', 'holes': [{'n': i + 1, 'line': None, 'g': -1} for i in range(len(s['par']))]}]}; H = c['routes'][0]['holes']
    for h, a, b in zip(H, s['par'], s['si']): h['par'] = a; h['si'] = b; h.pop('guessPar', None)
    c['routes'][0].update(guessSi=False, src='OpenGC e collaboratori (ODbL)', cards={'all': {'tees': s['tees']}}); c['v'] = e['v'] = V; e['f'] = 1
    json.dump(c, open(p, 'w'), ensure_ascii=False, separators=(',', ':')); print('OpenGC', c['name'])
for id, s in S.items():
    p = 'campi/' + id.replace('/', '-') + '.json'; c = json.load(open(p)); r = c['routes'][0]; H = r['holes']
    assert len(H) == len(s['par']), c['name']
    if s.get('order') and 'nines' not in r:
        H = [next(h for h in H if h['n'] == n) for n in s['order']]; r['holes'] = H
        for i, h in enumerate(H): h['n'] = i + 1
    tee = [[sum(q[k] for q in f['r'])/len(f['r']) for k in (0, 1)] for f in c['feats'] if f['k'] == 'tee']
    for i, h in enumerate(H):
        h['par'] = s['par'][i]; h.pop('guessPar', None)
        h['si'] = (s.get('si') or sum((s['cards'][k]['si'] for k in 'abc'), []))[i] if not s['nines'] or s['cards'].get('ca', {}).get('si') else i + 1
        m = s['m'][i]; l = h['line']
        if m and L(l) < m - 35:  # la linea parte troppo avanti: cerca il tee giusto
            ok = sorted((abs(d(t, l[0]) + L(l) - m), t) for t in tee if abs((brg(t, l[0]) - brg(l[0], l[1]) + 180) % 360 - 180) < 30)
            if ok and ok[0][0] < 20: print('  tee arretrato', c['name'], h['n'], round(L(l)), '->', m); h['line'] = [[round(x, 6) for x in ok[0][1]]] + l
            else: print('  corta', c['name'], h['n'], round(L(l)), 'score', m)
    r['guessSi'] = bool(s['nines']) and not s['cards'].get('ca', {}).get('si')
    r['src'] = s['src']
    if s['nines']: r['nines'] = s['nines']; r['cards'] = s['cards']
    else: r['cards'] = {'all': {'tees': s['tees']}}
    c['v'] = V; json.dump(c, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    next(x for x in el['campi'] if x['id'] == id)['v'] = V
    print(c['name'], [(h['n'], h['par'], round(L(h['line'])), m) for h, m in zip(H, s['m']) if m and abs(L(h['line']) - m) > 45])
json.dump(el, open('campi/elenco.json', 'w'), ensure_ascii=False, separators=(',', ':'))
