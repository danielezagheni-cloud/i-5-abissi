// Campo inventato, per provare l'app dal divano. Passa dallo stesso lettore dei campi veri.
import { move } from './geo.js';
import { parse } from './osm.js';

const O = [9.1, 45.3];
const HOLES = [ // tee est, tee nord, direzione, lunghezza, curva, par, difficolta'
  [0, 0, 5, 352, 22, 4, 7], [70, 370, 95, 158, 0, 3, 17], [260, 400, 12, 478, -38, 5, 3],
  [390, 890, 100, 338, 20, 4, 11], [770, 850, 185, 402, 30, 4, 1], [690, 420, 92, 171, 0, 3, 15],
  [900, 400, 190, 366, -24, 4, 9], [790, 10, 268, 505, 34, 5, 5], [250, -40, 285, 311, -16, 4, 13]];

export function demo() {
  const el = []; let id = 1;
  const way = (tags, p, close) => el.push({ type: 'way', id: id++, tags, geometry: (close ? [...p, p[0]] : p).map(([lon, lat]) => ({ lon, lat })) });
  HOLES.forEach(([x, y, dir, len, bend, par, si], n) => {
    const a = dir * Math.PI / 180, at = (f, s) => move(O, x + Math.sin(a) * f + Math.cos(a) * s, y + Math.cos(a) * f - Math.sin(a) * s);
    const side = f => bend * Math.sin(Math.PI * f / len);
    const blob = (f, s, rf, rs, w = .12, k = 18) => Array.from({ length: k }, (_, i) => { const t = i / k * 2 * Math.PI, r = 1 + w * Math.sin(3 * t + n) + w / 2 * Math.cos(2 * t + n * 2); return at(f + Math.cos(t) * rf * r, s + Math.sin(t) * rs * r); });
    way({ golf: 'hole', ref: '' + (n + 1), par: '' + par, handicap: '' + si }, [0, .25, .5, .75, 1].map(k => at(k * len, side(k * len))));
    way({ golf: 'tee' }, [at(-8, -5), at(8, -5), at(8, 5), at(-8, 5)], 1);
    way({ golf: 'green' }, blob(len, 0, 15, 12), 1);
    if (par > 3) {
      const l = [], r = [];
      for (let f = 105; f <= len - 24; f += 18) { const w = 17 + 4 * Math.sin(f / 40 + n); l.push(at(f, side(f) - w)); r.unshift(at(f, side(f) + w)); }
      way({ golf: 'fairway' }, [...l, ...r], 1);
      way({ golf: 'bunker' }, blob(205, side(205) + (n % 2 ? 24 : -24), 11, 6), 1);
    }
    way({ golf: 'bunker' }, blob(len - 12, n % 2 ? -19 : 19, 8, 5), 1);
    if (n % 3 !== 0) way({ natural: 'water' }, blob(len * .62, n % 2 ? 40 : -42, 32, 17), 1);
  });
  return { ...parse({ elements: el }, { id: 'demo', name: 'Campo di prova', at: move(O, 450, 400) }), demo: true };
}
