# Buca Libera
GPS da golf libero, in italiano, che si apre dal browser: distanze da inizio, centro e fondo green, bunker e acqua, mirino, bandiera spostabile, segnapunti Stableford fino a quattro giocatori, colpi registrati e statistiche. Nessun account, nessuna chiave: i dati restano sul telefono.

- `geo.js` calcoli, `osm.js` lettura dei campi da OpenStreetMap, `map.js` mappa, `app.js` schermate, `demo.js` campo inventato.
- Prova in locale: `python3 -m http.server` da questa cartella. Test: `npm test`.
- A ogni pubblicazione cambia `V` in `sw.js`, altrimenti i telefoni tengono la versione vecchia.

- `campi/` contiene i campi italiani, preparati con `build-campi.mjs` da OpenStreetMap (ODbL). Fuori dall'Italia l'app interroga i server pubblici Overpass.
- `pendenze.py` aggiunge le pendenze dei green dai rilievi LiDAR pubblici (Emilia-Romagna, Trento, Bolzano).
- `quote.py` aggiunge le quote del terreno (Mapterhorn; in Lombardia DTM 5 m regionale). Ordine: `build-campi.mjs`, `pendenze.py`, `quote.py`.

Dati: © collaboratori di OpenStreetMap (ODbL), ricerca Nominatim, immagini Esri World Imagery, vento Open-Meteo. Pendenze elaborate da rilievi LiDAR di Regione Emilia-Romagna, Provincia di Trento (CC BY 4.0) e Provincia di Bolzano (CC0). Quote: © Mapterhorn e Regione Lombardia (CC BY 4.0). Mappa: MapLibre GL JS (BSD). Caratteri: Barlow (OFL).

## Score dei campi

`score.json` contiene par, HCP delle buche, course rating e slope di alcuni campi, con la fonte. `python3 punteggi.py` li applica a `campi/`: va lanciato per ultimo, dopo `build-campi.mjs`, `pendenze.py` e `quote.py`. Quando i dati cambiano aumentare `V` nello script: l'app propone di aggiornare la copia salvata sul telefono.

## Buche disegnate da noi

`tracciati.json` contiene le buche tracciate sulle foto satellitari, con il numero ricavato dalle mappe dei circoli e le distanze confrontate con gli score: Rovedine (campionato ed executive), Molinetto, Zoate, Tolcinasco Rosso, Arzaga Gary Player e l'executive di Chervò. Le applica `punteggi.py`. I green con `est` sono stimati perché in ombra o poco visibili nella foto.

`opengc.json` contiene par, HCP, course rating e slope di sette campi, estratti il 2 gennaio 2027 dall'archivio [OpenGC](https://opengc.net) (licenza ODbL 1.0, © collaboratori di OpenGC e OpenStreetMap). Il sesso dei tee è dedotto dal course rating. Gli altri campi italiani dell'archivio hanno valori riempitivi e non sono usati.
