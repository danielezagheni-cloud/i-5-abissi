# Buca Libera
GPS da golf libero, in italiano, che si apre dal browser: distanze da inizio, centro e fondo green, bunker e acqua, mirino, bandiera spostabile, segnapunti Stableford fino a quattro giocatori, colpi registrati e statistiche. Nessun account, nessuna chiave: i dati restano sul telefono.

- `geo.js` calcoli, `osm.js` lettura dei campi da OpenStreetMap, `map.js` mappa, `app.js` schermate, `demo.js` campo inventato.
- Prova in locale: `python3 -m http.server` da questa cartella. Test: `npm test`.
- A ogni pubblicazione cambia `V` in `sw.js`, altrimenti i telefoni tengono la versione vecchia.

- `campi/` contiene i campi italiani, preparati con `build-campi.mjs` da OpenStreetMap (ODbL). Fuori dall'Italia l'app interroga i server pubblici Overpass.

Dati: © collaboratori di OpenStreetMap (ODbL), ricerca Nominatim, immagini Esri World Imagery, vento Open-Meteo. Mappa: MapLibre GL JS (BSD). Caratteri: Barlow (OFL).
