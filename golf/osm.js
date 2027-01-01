// Legge i campi da golf da OpenStreetMap e li trasforma nel formato dell'app.
import { dist, inside, centroid, toLine, length } from './geo.js';

const SERVERS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];

async function get(url, opt = {}, ms = 35000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { ...opt, signal: c.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

async function overpass(q) {
  let err;
  for (const s of SERVERS) {
    try {
      const j = await get(s, { method: 'POST', body: new URLSearchParams({ data: '[out:json][timeout:30];' + q }) });
      // Overpass segnala il tempo scaduto con una nota dentro una risposta 200.
      if (j.remark && /error|timed out/i.test(j.remark)) throw new Error(j.remark);
      return j;
    } catch (e) { err = e; }
  }
  throw err;
}

const item = e => {
  const b = e.bounds || { minlat: e.lat, minlon: e.lon, maxlat: e.lat, maxlon: e.lon };
  return { id: e.type + '/' + e.id, name: e.tags?.name || 'Campo senza nome', box: [b.minlat, b.minlon, b.maxlat, b.maxlon], at: [(b.minlon + b.maxlon) / 2, (b.minlat + b.maxlat) / 2] };
};

// Elenco dei campi italiani incluso nell'app: funziona anche quando i server pubblici sono sovraccarichi.
let own;
const italy = () => own ??= get('campi/elenco.json').then(j => j.campi).catch(() => { own = null; return []; });
// Dati del campo inclusi nell'app piu' nuovi di quelli salvati sul telefono.
export const newer = async c => { const n = (await italy()).find(x => x.id === c.id); return n && (n.v || 0) > (c.v || 0) ? n : null; };
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const info = c => ({ ...c, info: [c.info, c.n ? c.n + (c.n === 1 ? ' buca disegnata' : ' buche disegnate') : c.n === 0 ? 'buche da segnare a mano' : ''].filter(Boolean).join(', ') });

export async function nearby(p, km = 30) {
  const mine = (await italy()).map(c => ({ ...info(c), d: dist(p, c.at) })).filter(c => c.d < km * 1000).sort((a, b) => a.d - b.d);
  if (mine.length) return mine;
  const j = await overpass(`nwr[leisure=golf_course](around:${km * 1000},${p[1].toFixed(4)},${p[0].toFixed(4)});out tags bb;`);
  return j.elements.map(item).map(c => ({ ...c, d: dist(p, c.at) })).sort((a, b) => a.d - b.d);
}

// Cerca per nome del campo; se il testo e' una localita', cerca i campi li' intorno.
export async function search(text) {
  const words = norm(text).split(/\s+/).filter(Boolean), hit = (await italy()).filter(c => words.every(w => norm(c.name + ' ' + (c.info || '')).includes(w)));
  if (hit.length) return hit.slice(0, 40).map(info);
  const j = await get('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=20&accept-language=it&q=' + encodeURIComponent(text));
  const golf = j.filter(x => x.type === 'golf_course').map(x => {
    const [s, n, w, e] = x.boundingbox.map(Number);
    return { id: x.osm_type + '/' + x.osm_id, name: x.name || 'Campo senza nome', info: x.display_name.split(', ').slice(1, 4).join(', '), box: [s, w, n, e], at: [+x.lon, +x.lat] };
  });
  if (golf.length || !j.length) return golf;
  return nearby([+j[0].lon, +j[0].lat]);
}

export async function load(c) {
  if (c.f) try { return { ...await get('campi/' + c.id.replace('/', '-') + '.json'), saved: Date.now() }; } catch { /* prova dal server */ }
  if (c.n === 0) return { id: c.id, name: c.name, at: c.at, box: c.box, saved: Date.now(), feats: [], routes: [] };
  const m = .002, b = [c.box[0] - m, c.box[1] - m, c.box[2] + m, c.box[3] + m].map(v => v.toFixed(5)).join(',');
  const [type, id] = c.id.split('/');
  const j = await overpass(`(${type}(${id});way[golf](${b});relation[golf](${b});way[natural=water](${b});relation[natural=water](${b}););out geom;`);
  return parse(j, c);
}

// Vento attuale nella zona del campo, da Open-Meteo (gratis per uso non commerciale).
export async function wind(p) {
  const j = await get(`https://api.open-meteo.com/v1/forecast?latitude=${p[1].toFixed(2)}&longitude=${p[0].toFixed(2)}&current=wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh`, {}, 12000);
  return { v: j.current.wind_speed_10m, from: j.current.wind_direction_10m, t: Date.now() };
}

const r6 = v => Math.round(v * 1e6) / 1e6;
const pts = g => g.filter(Boolean).map(q => [r6(q.lon), r6(q.lat)]);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

// Unisce i tratti esterni di un multipoligono in anelli chiusi.
function rings(e) {
  if (e.type === 'way') { const p = pts(e.geometry || []); return p.length > 3 && same(p[0], p.at(-1)) ? [p.slice(0, -1)] : []; }
  const parts = (e.members || []).filter(m => m.type === 'way' && m.role !== 'inner' && m.geometry).map(m => pts(m.geometry)).filter(p => p.length > 1), out = [];
  while (parts.length) {
    let r = parts.pop();
    for (let i = 0; !same(r[0], r.at(-1)) && i < parts.length;) {
      const p = parts[i], end = r.at(-1);
      if (same(p[0], end)) r = r.concat(p.slice(1));
      else if (same(p.at(-1), end)) r = r.concat(p.slice(0, -1).reverse());
      else { i++; continue; }
      parts.splice(i, 1); i = 0;
    }
    if (r.length > 3 && same(r[0], r.at(-1))) out.push(r.slice(0, -1));
  }
  return out;
}

const KIND = { green: 'green', bunker: 'bunker', fairway: 'fairway', tee: 'tee', water_hazard: 'water', lateral_water_hazard: 'water' };
const num = v => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : null; };
export const guessPar = m => m < 225 ? 3 : m < 430 ? 4 : 5;

export function parse(j, c) {
  const feats = [], ways = [], seen = new Set(); let outline = [];
  for (const e of j.elements) {
    const key = e.type + '/' + e.id;
    if (seen.has(key)) continue;
    seen.add(key);
    const t = e.tags || {};
    if (key === c.id) { outline = rings(e); continue; }
    if (t.golf === 'hole' && e.type === 'way') {
      const line = pts(e.geometry || []);
      if (line.length > 1) ways.push({ n: num(t.ref), par: num(t.par), si: num(t.handicap), route: t['golf:course:name'] || t['course:name'] || '', line });
      continue;
    }
    const k = KIND[t.golf] || (t.natural === 'water' ? 'water' : null);
    if (k) for (const r of rings(e)) feats.push({ k, r });
  }
  // Il riquadro puo' comprendere buche di un campo confinante: tiene quelle dentro il perimetro.
  const mine = p => outline.some(r => inside(p, r) || toLine(p, [...r, r[0]]) < 60);
  const kept = outline.length ? ways.filter(w => mine(w.line[0]) || mine(w.line.at(-1))) : ways;
  const holes = kept.length ? kept : ways;

  const greens = feats.map((f, i) => f.k === 'green' ? i : -1).filter(i => i >= 0);
  const gap = p => Math.min(Infinity, ...greens.map(i => inside(p, feats[i].r) ? 0 : dist(p, centroid(feats[i].r))));
  for (const h of holes) {
    const a = gap(h.line[0]), b = gap(h.line.at(-1));
    if (b > 40 && a < 25) h.line.reverse(); // disegnata dal green al tee
  }
  const course = { id: c.id, name: c.name, at: c.at, box: c.box, saved: Date.now(), feats, routes: routes(holes) };
  for (const r of course.routes) finish(course, r);
  return course;
}

// Divide le buche in percorsi quando la struttura ne ha piu' di uno.
function routes(holes) {
  const groups = new Map();
  for (const h of holes) { if (!groups.has(h.route)) groups.set(h.route, []); groups.get(h.route).push(h); }
  const out = [];
  for (const [name, hs] of groups) {
    const byN = new Map(), loose = hs.filter(h => !h.n);
    for (const h of hs) if (h.n) byN.set(h.n, [...(byN.get(h.n) || []), h]);
    if (!byN.size) { out.push({ name, holes: loose.map((h, i) => ({ ...h, n: i + 1, guessN: true })) }); continue; }
    const chains = [];
    // Con numeri ripetuti segue il giro: la buca dopo e' quella col tee piu' vicino al green.
    for (const n of [...byN.keys()].sort((a, b) => a - b)) {
      const free = [...byN.get(n)], pairs = [];
      chains.forEach((ch, i) => free.forEach(h => pairs.push([dist(ch.at(-1).line.at(-1), h.line[0]), i, h])));
      pairs.sort((a, b) => a[0] - b[0]);
      const used = new Set();
      for (const [, i, h] of pairs) if (!used.has(i) && free.includes(h)) { chains[i].push(h); used.add(i); free.splice(free.indexOf(h), 1); }
      for (const h of free) chains.push([h]);
    }
    chains.sort((a, b) => b.length - a.length);
    chains.forEach((ch, i) => out.push({ name: chains.length > 1 ? (name ? name + ' ' : 'Percorso ') + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i % 26] : name, holes: ch }));
  }
  return out;
}

// Completa par, difficolta' e green, segnando cio' che e' stimato.
export function finish(course, route) {
  const sis = route.holes.map(h => h.si), okSi = sis.every(Boolean) && new Set(sis).size === sis.length;
  route.guessSi = !okSi;
  route.holes = route.holes.map((h, i) => {
    const o = { n: h.n, par: h.par || guessPar(length(h.line)), si: okSi ? h.si : i + 1, line: h.line, g: -1 };
    if (!h.par) o.guessPar = true;
    if (h.guessN) o.guessN = true;
    attach(course, o);
    return o;
  });
}

// Collega alla buca il green disegnato piu' vicino alla fine della linea.
export function attach(course, h) {
  h.g = -1;
  if (!h.line) return;
  const end = h.line.at(-1); let m = 35;
  course.feats.forEach((f, i) => {
    if (f.k !== 'green') return;
    const d = inside(end, f.r) ? 0 : dist(end, centroid(f.r));
    if (d < m) { m = d; h.g = i; }
  });
}

// Campo vuoto da segnare a mano, buca per buca.
export function blank(name, at, n) {
  return { id: 'mio/' + Date.now(), name, at, saved: Date.now(), mine: true, feats: [], routes: [{ name: '', guessSi: true, holes: Array.from({ length: n }, (_, i) => ({ n: i + 1, par: 4, si: i + 1, line: null, g: -1, guessPar: true })) }] };
}
