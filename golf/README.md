# Buca Pop Lombardia
Golf arcade da giocare con il dito, con figure in vinile. Pagina: `golf/index.html`, usa `lib/three.module.min.js` del repo.
Campo attuale: Golf Brianza, 18 buche mappate. Per ora la partita usa solo le buche in `PARTITA` (gioco.js): 1, 2 e 3.
Si gioca un colpo a testa: l'avversario tira davvero (`colpoRivale` in fisica.js, bravura in `err` di dati.js).

- `geo.js`: forme, rilievo e dati delle buche (generato da `strumenti/esporta_campi.py`)
- `fisica.js`: terreno, volo, rotolamento, linea ideale del putt, consigli del caddie
- `scena.js`: grafica 3D e figure. `gioco.js`: partita, gesto, carte, menu. `dati.js`: oggetti, bonus, avversari
- `strumenti/prova.mjs`: gioca le 18 buche seguendo i suggerimenti (`node golf/strumenti/prova.mjs`)
- `strumenti/prova_rivali.mjs`: media dei colpi di ogni avversario
- `strumenti/prova_abilita.mjs`: controlla le abilità dei giocatori

Giocatori: stanno in `dati.js` (`t:'pers'`), aspetto in `LOOK` di `scena.js`. I nomi richiamano campioni veri: **cambiarli, con l'aspetto, prima di una pubblicazione** (campo `n`).

Fonti: forme © contributori OpenStreetMap (ODbL) via Overture Maps; rilievo Terrain Tiles (AWS Open Data); par, metri e hcp da brianzagolf.it.
Non reali: micro-rilievo dei green (pendenza limitata al 2,4%), battitore della 14 (non mappato, messo alla distanza ufficiale), parte delle specie e altezze degli alberi.
