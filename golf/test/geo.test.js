import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../geo.js';
import { parse } from '../osm.js';
import { demo } from '../demo.js';

const O = [9.1, 45.3], at = (e, n) => G.move(O, e, n), near = (a, b, t = .5) => assert.ok(Math.abs(a - b) < t, `${a} non vicino a ${b}`);
const box = (e, n, w, h) => [at(e - w, n - h), at(e + w, n - h), at(e + w, n + h), at(e - w, n + h)];
const way = (id, tags, p, close = true) => ({ type: 'way', id, tags, geometry: (close ? [...p, p[0]] : p).map(([lon, lat]) => ({ lon, lat })) });

test('distanza nota: un grado di latitudine', () => near(G.dist([9, 45], [9, 46]), 111195, 5));
test('inizio, centro e fondo green', () => {
  const g = G.green(O, box(0, 150, 10, 15));
  near(g.front, 135); near(g.center, 150); near(g.back, 165);
});
test('sul green non mostra inizio green', () => {
  const g = G.green(at(0, 140), box(0, 150, 10, 15));
  assert.equal(g.on, true); assert.equal(g.front, null); near(g.back, 25);
});
test('punto lungo una buca con dogleg', () => {
  const p = G.along(O, [O, at(0, 200), at(200, 200)], 250), [e, n] = G.xy(O, p);
  near(e, 50, 1); near(n, 200, 1);
});
test('ostacoli: solo davanti e vicini alla linea', () => {
  const f = [{ k: 'bunker', r: box(20, 200, 5, 5) }, { k: 'bunker', r: box(0, -50, 5, 5) }, { k: 'water', r: box(150, 200, 20, 20) }];
  const h = G.hazards(O, [O, at(0, 350)], f);
  assert.equal(h.length, 1); near(h[0].reach, 195.6, 1); assert.ok(h[0].carry > h[0].reach);
});
test('handicap di gioco e colpi ricevuti', () => {
  assert.equal(G.playing(18.4, 72, 18, 125, 71.2), 20);
  assert.equal(G.playing(18.4, 36, 9), 9);
  assert.deepEqual(G.received(20, [...Array(18)].map((_, i) => i + 1)).slice(0, 3), [2, 2, 1]);
  assert.deepEqual(G.received(-2, [1, 2, 3, 4]), [0, 0, -1, -1]);
  assert.deepEqual(G.received(5, [1, 3, 5, 7, 9, 11, 13, 15, 17]), [1, 1, 1, 1, 1, 0, 0, 0, 0]);
});
test('stableford', () => {
  assert.equal(G.points(4, 4, 0), 2); assert.equal(G.points(5, 4, 1), 2); assert.equal(G.points(9, 4, 1), 0); assert.equal(G.points('X', 4, 1), 0);
});
test('campo di prova completo', () => {
  const c = demo(), h = c.routes[0].holes;
  assert.equal(h.length, 9); assert.ok(h.every(x => x.g >= 0 && !x.guessPar)); assert.equal(c.routes[0].guessSi, false);
  h.forEach(x => assert.ok(G.inside(x.line.at(-1), c.feats[x.g].r)));
});
test('dati mancanti: stima il par e lo segnala, raddrizza la linea al contrario', () => {
  const c = parse({ elements: [way(1, { golf: 'hole', ref: '1' }, [at(0, 160), O], false), way(2, { golf: 'green' }, box(0, 160, 10, 10))] }, { id: 'way/9', name: 'x' });
  const h = c.routes[0].holes[0];
  assert.equal(h.par, 3); assert.equal(h.guessPar, true); assert.equal(c.routes[0].guessSi, true); near(G.dist(h.line[0], O), 0, .2);
});
test('due percorsi con gli stessi numeri vengono separati', () => {
  const el = [];
  for (const [k, e] of [[0, 0], [1, 900]]) for (let n = 0; n < 3; n++) el.push(way(k * 10 + n + 1, { golf: 'hole', ref: '' + (n + 1), par: '4' }, [at(e + n * 60, n % 2 * 300), at(e + n * 60, (n + 1) % 2 * 300)], false));
  const r = parse({ elements: el }, { id: 'way/99', name: 'x' }).routes;
  assert.equal(r.length, 2);
  for (const x of r) { assert.deepEqual(x.holes.map(h => h.n), [1, 2, 3]); const s = x.holes.map(h => G.xy(O, h.line[0])[0] > 600); assert.ok(s.every(v => v === s[0])); }
});
test('esclude le buche del campo confinante', () => {
  const el = [way(9, { leisure: 'golf_course' }, box(0, 200, 100, 300)), way(1, { golf: 'hole', ref: '1' }, [O, at(0, 300)], false), way(2, { golf: 'hole', ref: '1' }, [at(500, 0), at(500, 300)], false)];
  assert.equal(parse({ elements: el }, { id: 'way/9', name: 'x' }).routes.length, 1);
});
test('green come multipoligono a pezzi', () => {
  const b = box(0, 160, 10, 10), g = p => p.map(([lon, lat]) => ({ lon, lat }));
  const c = parse({ elements: [way(1, { golf: 'hole', ref: '1' }, [O, at(0, 160)], false), { type: 'relation', id: 5, tags: { golf: 'green' }, members: [{ type: 'way', role: 'outer', geometry: g([b[0], b[1], b[2]]) }, { type: 'way', role: 'outer', geometry: g([b[0], b[3], b[2]]) }] }] }, { id: 'way/9', name: 'x' });
  assert.equal(c.feats[0].r.length, 4); assert.equal(c.routes[0].holes[0].g, 0);
});
test('quota interpolata e fuori griglia', () => {
  const q = { o: [9, 45], s: [.001, .001], w: 2, b: 100, d: [0, 100, 0, 100] };
  near(G.elev(q, [9.0005, 45.0005]), 105, .01); assert.equal(G.elev(q, [9.002, 45]), null); assert.equal(G.elev(null, O), null);
});
