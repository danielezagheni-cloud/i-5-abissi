// Calcoli puri: distanze, green, ostacoli, handicap. I punti sono sempre [lon, lat].
const R = 6371008.8, RAD = Math.PI / 180;

// Proietta q in metri (est, nord) rispetto a o. Sulle distanze di un campo l'errore e' trascurabile.
export const xy = (o, q) => [(q[0] - o[0]) * RAD * R * Math.cos((o[1] + q[1]) / 2 * RAD), (q[1] - o[1]) * RAD * R];
export const dist = (a, b) => Math.hypot(...xy(a, b));
export const move = (o, e, n) => [o[0] + e / (RAD * R * Math.cos(o[1] * RAD)), o[1] + n / (RAD * R)];
export const bearing = (a, b) => { const [e, n] = xy(a, b); return (Math.atan2(e, n) / RAD + 360) % 360; };

export function centroid(ring) {
  const o = ring[0]; let a = 0, x = 0, y = 0;
  const p = ring.map(q => xy(o, q));
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length], c = x0 * y1 - x1 * y0;
    a += c; x += (x0 + x1) * c; y += (y0 + y1) * c;
  }
  if (Math.abs(a) < 1e-6) return [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length];
  return move(o, x / (3 * a), y / (3 * a));
}

export function inside(p, ring) {
  let r = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if ((b > p[1]) !== (d > p[1]) && p[0] < (c - a) * (p[1] - b) / (d - b) + a) r = !r;
  }
  return r;
}

// Distanza da p a una linea spezzata.
export function toLine(p, line) {
  if (line.length === 1) return dist(p, line[0]);
  let m = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = xy(p, line[i - 1]), [bx, by] = xy(p, line[i]), dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
    const t = l ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l)) : 0;
    m = Math.min(m, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return m;
}

// Dove la semiretta da p verso c entra ed esce dal poligono: [primo, ultimo] in metri.
function crossings(p, c, ring) {
  const [cx, cy] = xy(p, c), l = Math.hypot(cx, cy);
  if (l < .01) return null;
  const ux = cx / l, uy = cy / l, q = ring.map(v => xy(p, v)), ts = [];
  for (let i = 0; i < q.length; i++) {
    const [ax, ay] = q[i], [bx, by] = q[(i + 1) % q.length];
    const sa = ux * ay - uy * ax, sb = ux * by - uy * bx;
    if ((sa > 0) === (sb > 0)) continue;
    const k = sa / (sa - sb), t = (ax + k * (bx - ax)) * ux + (ay + k * (by - ay)) * uy;
    if (t > 0) ts.push(t);
  }
  return ts.length ? [Math.min(...ts), Math.max(...ts)] : null;
}

// Inizio, centro e fondo green visti da p.
export function green(p, ring, center) {
  if (!ring) return { front: null, center: dist(p, center), back: null, on: false };
  const c = centroid(ring), x = crossings(p, c, ring), on = inside(p, ring);
  return { front: on || !x ? null : x[0], center: dist(p, c), back: x ? x[1] : null, on };
}

export const length = line => line.reduce((s, q, i) => i ? s + dist(line[i - 1], q) : 0, 0);

// Punto a d metri da p proseguendo lungo la linea della buca.
export function along(p, line, d) {
  let best = 1, m = Infinity;
  for (let i = 1; i < line.length; i++) { const k = toLine(p, [line[i - 1], line[i]]); if (k < m) { m = k; best = i; } }
  let a = p;
  for (let i = best; i < line.length; i++) {
    const s = dist(a, line[i]);
    if (s >= d) { const [e, n] = xy(a, line[i]); return move(a, e * d / s, n * d / s); }
    d -= s; a = line[i];
  }
  return line[line.length - 1];
}

// Quota in metri dalla griglia del campo, oppure null fuori dai bordi.
export function elev(q, p) {
  if (!q || !p) return null;
  const x = (p[0] - q.o[0]) / q.s[0], y = (p[1] - q.o[1]) / q.s[1], i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  if (i < 0 || j < 0 || i >= q.w - 1 || (j + 1) * q.w + i + 1 >= q.d.length) return null;
  const at = (a, b) => q.d[b * q.w + a];
  return q.b + ((at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v) / 10;
}

// Bunker e acqua davanti al giocatore e vicini alla linea della buca.
export function hazards(p, line, feats, max = 260) {
  const end = line[line.length - 1], [gx, gy] = xy(p, end), out = [];
  for (const f of feats) {
    if (f.k !== 'bunker' && f.k !== 'water') continue;
    const near = Math.min(...f.r.map(v => toLine(v, line)));
    if (near > 32 || inside(p, f.r)) continue;
    const closed = [...f.r, f.r[0]], reach = toLine(p, closed);
    // Il punto piu' vicino alla linea rappresenta meglio del centro gli ostacoli grandi.
    let c = centroid(f.r);
    if (toLine(c, line) > 60) c = f.r.reduce((a, b) => toLine(a, line) < toLine(b, line) ? a : b);
    const [cx, cy] = xy(p, c);
    if (cx * gx + cy * gy <= 0 || reach > max || reach < 15) continue;
    const x = crossings(p, c, f.r);
    out.push({ k: f.k, at: c, reach, carry: Math.max(reach, x ? x[1] : dist(p, c)) });
  }
  return out.sort((a, b) => a.reach - b.reach);
}

// Handicap di gioco WHS. Su 9 buche l'indice si dimezza.
export function playing(index, par, n, slope, cr) {
  const i = n === 9 ? index / 2 : index;
  const v = slope && cr ? i * slope / 113 + (cr - par) : i;
  return Math.round(v) || 0;
}

// Colpi ricevuti in ciascuna buca giocata, dall'ordine di difficolta'.
export function received(hcp, sis) {
  const n = sis.length, order = sis.map((s, i) => [s, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const out = Array(n).fill(0);
  order.forEach(([, i], rank) => {
    if (hcp >= 0) out[i] = Math.floor(hcp / n) + (rank < hcp % n ? 1 : 0);
    else { const h = -hcp; out[i] = -(Math.floor(h / n) + (rank >= n - h % n ? 1 : 0)) || 0; }
  });
  return out;
}

export const points = (s, par, rec) => s === 'X' ? 0 : Math.max(0, 2 + par + rec - s);
// Una buca non finita (X) vale un doppio bogey netto.
export const gross = (s, par, rec) => s === 'X' ? par + 2 + rec : s;
