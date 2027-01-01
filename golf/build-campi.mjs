// Prepara campi/: elenco dei campi italiani e una scheda per ogni campo con buche disegnate.
// Uso: node build-campi.mjs <cartella con list.json, golf.json, outline.json, water.json scaricati da Overpass>
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { parse } from './osm.js';
const dir = process.argv[2], rd = f => JSON.parse(readFileSync(`${dir}/${f}.json`)).elements;
const full = existsSync(`${dir}/golf.json`); // senza, prepara solo l'elenco
const bb = e => { if (e.bounds) return e.bounds; const g = [...(e.geometry || []), ...(e.members || []).flatMap(m => m.geometry || [])].filter(Boolean); return { minlat: Math.min(...g.map(q => q.lat)), maxlat: Math.max(...g.map(q => q.lat)), minlon: Math.min(...g.map(q => q.lon)), maxlon: Math.max(...g.map(q => q.lon)) }; };
const feats = !full ? [] : [...rd('golf'), ...rd('water')].map(e => [bb(e), e]), outline = new Map((full ? rd('outline') : []).map(e => [e.type + '/' + e.id, e]));
rmSync('campi', { recursive: true, force: true }); mkdirSync('campi');
const list = []; let kb = 0, m = .002;
for (const e of rd('list')) {
  const id = e.type + '/' + e.id, b = e.bounds || { minlat: e.lat, maxlat: e.lat, minlon: e.lon, maxlon: e.lon }, t = e.tags || {};
  const c = { id, name: t.name || '', box: [b.minlat, b.minlon, b.maxlat, b.maxlon], at: [(b.minlon + b.maxlon) / 2, (b.minlat + b.maxlat) / 2] };
  const near = feats.filter(([f]) => f.minlat <= b.maxlat + m && f.maxlat >= b.minlat - m && f.minlon <= b.maxlon + m && f.maxlon >= b.minlon - m).map(x => x[1]);
  const p = parse({ elements: [...(outline.has(id) ? [outline.get(id)] : []), ...near] }, c), n = p.routes.reduce((s, r) => s + r.holes.length, 0);
  if (!c.name && !n) continue;
  c.name ||= 'Campo senza nome'; p.name = c.name; if (full) c.n = n;
  if (t['addr:city']) c.info = t['addr:city'];
  if (n || p.feats.some(f => f.k === 'green')) { c.f = 1; delete p.saved; const j = JSON.stringify(p); kb += j.length / 1024; writeFileSync(`campi/${id.replace('/', '-')}.json`, j); }
  list.push(c);
}
list.sort((a, b) => a.name.localeCompare(b.name, 'it'));
writeFileSync('campi/elenco.json', JSON.stringify({ data: new Date().toISOString().slice(0, 10), campi: list }));
console.log(list.length, 'campi,', list.filter(c => c.n).length, 'con buche,', list.filter(c => c.n >= 9).length, 'con almeno 9,', Math.round(kb), 'KB');
