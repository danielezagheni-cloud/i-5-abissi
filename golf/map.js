// Mappa della buca: satellite o disegno, sempre col green in alto.
import { bearing } from './geo.js';
const E = { type: 'FeatureCollection', features: [] };
const poly = (id, k, paint) => ({ id, type: 'fill', source: 'feats', filter: ['==', ['get', 'k'], k], paint });
const COL = { water: '#4a9fd4', fairway: '#7cb85c', tee: '#9ad07a', green: '#b5e48c', bunker: '#f0dca0' };

export function createMap(el, on) {
  const gl = window.maplibregl;
  const map = new gl.Map({
    container: el, attributionControl: false, dragRotate: false, pitchWithRotate: false, maxPitch: 0, maxZoom: 20, center: [9, 45], zoom: 14,
    style: {
      version: 8,
      sources: {
        sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19, attribution: 'Immagini Esri, Maxar, Earthstar Geographics' },
        feats: { type: 'geojson', data: E, attribution: '© OpenStreetMap' }, line: { type: 'geojson', data: E }
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#4c7a43' } },
        { id: 'sat', type: 'raster', source: 'sat', layout: { visibility: 'none' } },
        ...['water', 'fairway', 'tee', 'green', 'bunker'].map(k => poly(k, k, { 'fill-color': COL[k] })),
        { id: 'edge', type: 'line', source: 'feats', filter: ['==', ['get', 'k'], 'green'], paint: { 'line-color': '#fff', 'line-width': 1.6 } },
        { id: 'line0', type: 'line', source: 'line', paint: { 'line-color': '#0009', 'line-width': 5 } },
        { id: 'line', type: 'line', source: 'line', paint: { 'line-color': ['get', 'c'], 'line-width': 2.5 } }]
    }
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new gl.AttributionControl({ compact: false }), 'bottom-right');
  map.on('click', e => on.tap([e.lngLat.lng, e.lngLat.lat]));
  const ready = new Promise(r => map.on('load', r));
  let marks = {};

  return {
    map, ready,
    style(sat) {
      map.setLayoutProperty('sat', 'visibility', sat ? 'visible' : 'none');
      for (const k in COL) map.setPaintProperty(k, 'fill-opacity', sat ? (k === 'green' ? .18 : 0) : 1);
    },
    feats(fs) { map.getSource('feats').setData({ type: 'FeatureCollection', features: fs.map(f => ({ type: 'Feature', properties: { k: f.k }, geometry: { type: 'Polygon', coordinates: [[...f.r, f.r[0]]] } })) }); },
    lines(ls) { map.getSource('line').setData({ type: 'FeatureCollection', features: ls.map(([c, l]) => ({ type: 'Feature', properties: { c }, geometry: { type: 'LineString', coordinates: l } })) }); },
    fit(pts, a, b) {
      const bx = pts.reduce((x, p) => x.extend(p), new gl.LngLatBounds(pts[0], pts[0]));
      const cam = map.cameraForBounds(bx, { bearing: bearing(a, b), padding: { top: 105, bottom: 130, left: 125, right: 35 }, maxZoom: 19 });
      if (cam) map.jumpTo(cam);
    },
    go(p, z = 16) { map.jumpTo({ center: p, zoom: z, bearing: 0 }); },
    // Aggiorna i segni sulla mappa riusando quelli gia' presenti.
    marks(list) {
      const next = {};
      for (const m of list) {
        let k = marks[m.id];
        if (!k) {
          const el = document.createElement('div');
          k = new gl.Marker({ element: el, draggable: !!m.drag, anchor: m.anchor || 'center', offset: m.offset || [0, 0] }).setLngLat(m.at).addTo(map);
          if (m.drag) {
            el.addEventListener('click', e => e.stopPropagation());
            k.on('dragstart', () => k.busy = true);
            k.on('drag', () => { const l = k.getLngLat(); k.cb([l.lng, l.lat], false); });
            k.on('dragend', () => { k.busy = false; const l = k.getLngLat(); k.cb([l.lng, l.lat], true); });
          }
        }
        k.cb = m.drag;
        const el = k.getElement();
        for (const c of (k.cls || '').split(' ').filter(Boolean)) el.classList.remove(c);
        for (const c of m.cls.split(' ')) el.classList.add(c);
        k.cls = m.cls;
        if (k.txt !== m.txt) { el.textContent = m.txt || ''; k.txt = m.txt; }
        if (m.svg && !el.firstChild) el.innerHTML = m.svg;
        if (m.label) el.setAttribute('aria-label', m.label);
        if (!k.busy) k.setLngLat(m.at);
        next[m.id] = k;
      }
      for (const id in marks) if (!next[id]) marks[id].remove();
      marks = next;
    }
  };
}
