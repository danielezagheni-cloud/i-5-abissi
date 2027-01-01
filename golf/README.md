# Golf Pop
Golf arcade da giocare con il dito, con figure in vinile. Pagina: `golf/index.html`, usa `lib/three.module.min.js` del repo.
Campo attuale: Golf Brianza, 18 buche mappate. La partita dura 3, 6, 9, 12 o 18 buche a scelta (`GIRI` in gioco.js), sempre dalla 1.
Si gioca un colpo a testa: l'avversario tira davvero (`colpoRivale` in fisica.js, bravura in `err` di dati.js).

- `geo.js`: forme, rilievo e dati delle buche (generato da `strumenti/esporta_campi.py`)
- `fisica.js`: terreno, volo, rotolamento, linea ideale del putt, consigli del caddie
- `scena.js`: grafica 3D e figure. `gioco.js`: partita, gesto, carte, menu. `dati.js`: oggetti, bonus, avversari
- `palle.js`: superfici e scie delle palle dalle rare in su (`pelle` e `tr` in dati.js)
- `mazze3d.js`: teste, shaft, grip e putter (blade, mezzaluna, martello, due palle, zanna, spider, astronave) e le fantasie
- `dettagli.js`: arredo del campo e sacca (canne, cespugli, cartelli, cart, papere)
- `strumenti/prova.mjs`: gioca le 18 buche seguendo i suggerimenti (`node golf/strumenti/prova.mjs`)
- `strumenti/prova_difficolta.mjs`: percentuale di partite vinte da un giocatore medio simulato (0, 1 o 2 = avversario)
- `strumenti/prova_rivali.mjs`: media dei colpi di ogni avversario
- `strumenti/prova_abilita.mjs`: controlla le abilità dei giocatori

Giocatori: stanno in `dati.js` (`t:'pers'`), aspetto in `LOOK` di `scena.js`. I nomi richiamano campioni veri: **cambiarli, con l'aspetto, prima di una pubblicazione** (campo `n`).

Difficoltà: `tremore` e `calma` in fisica.js (oscillazione della mira, che si stringe tenendo fermo il dito), `aiuto` e `vento` per avversario in dati.js.
Due giocatori: stesso telefono, `P.due` in gioco.js; `P` è chi tira, `P.r` l'altro.

Pezzi da sbloccare e opzioni del personaggio: `OGG`, `TIPI`, `STILE` in dati.js.

Grafica: ombre vere per figure, mazze e bandiera; quelle degli alberi sono disegnate una volta per buca (`ombreAlberi`). Se il telefono rallenta, `qualita` in scena.js riduce la risoluzione; `#max` nell'indirizzo la tiene fissa.

Peso dei colpi: `impatto`, `evento`, `segue` in gioco.js; particelle, contraccolpo e passaggi di camera (`schizzi`, `botta`, `passa`) in scena.js. Con "riduci movimento" attivo sono spenti.

Personaggio: `SEZ`, `STILE`, `LIVELLI` e `DOTI` in dati.js; `lookIo`, `cresci`, `lezione`, `atelier` in gioco.js. Le cinque qualità (`S.car.st`) crescono con i punti assegnati; al livello 5 danno un'abilità. `GRADI` dà il nome ai livelli; le chiavi `voce:valore` in `LIVELLI` bloccano una sola voce, `colori:libero` il selettore libero (livello 15).

Green: `c.segni` (pitchmark, in fisica.js), `pitch`, `forca`, `altra` in scena.js. Meteo e ora: `METEO` e `ORE` in dati.js danno probabilità e fisica, `tempo(met,ora)` in scena.js cambia luce, cielo e terreno. L'evento Notte si sblocca ogni 3 vittorie e dà le palle con `luce:1`.

Danè: `DANE` (guadagni e prezzi) e `PACCHI` in dati.js; `paga`, `negozio`, `compra` in gioco.js.

Esultanze: `ESULTA` in scena.js (pose delle braccia nel tempo), nomi e sblocchi in dati.js. Anteprima delle modifiche: `mostra` e `anteprima` in gioco.js. Personaggi segreti: rarità `x` in dati.js, `segreta` in gioco.js (1% a carta, ne basta una).

Fonti: forme © contributori OpenStreetMap (ODbL) via Overture Maps; rilievo Terrain Tiles (AWS Open Data); par, metri e hcp da brianzagolf.it.
Non reali: micro-rilievo dei green (pendenza limitata al 2,4%), battitore della 14 (non mappato, messo alla distanza ufficiale), parte delle specie e altezze degli alberi.

Sfide (`sfide.js`): `GRADINI` livelli, avversari e premi; `GREEN` i 20 green della gara di putt (distanza, pendenze, gradini, dossi), `TIRI` i 20 tiri del Cecchino su buche vere, `RAGGI` cerchi e punti. Flusso in gioco.js: `sfida`, `chiudiProva`, `fineSfida`. Verifica: `node golf/strumenti/prova_sfide.mjs` (ogni green ha una linea che imbuca, ogni tiro è libero).

Carriera: `TAPPE`, `PREMI`, `ESP`, `ESPL` (ritmo di crescita) in dati.js; `gareggia`, `esitoCar`, `cartaCarriera`, `punto`, `impara` in gioco.js. Sei tappe da 3 a 18 buche, poi nuova stagione con avversari più precisi del 7%.

Campi: `CAMPI` in dati.js (nome, prezzo, rarità); geometrie in `geo_<chiave>.js`, caricate solo quando servono (`scarica`, `usa`, `vetrina` in gioco.js) e generate da `strumenti/esporta_osm.py`. Par e hcp da cartellini pubblici, metri misurati sulla mappa. Ad Arzaga, Chervò e Tolcinasco gli alberi sono decorativi. Partenze: dopo l’esportazione di Arzaga o Chervò lanciare `strumenti/sposta_tee.py`, che le porta ai metri del cartellino. Distanze: `MAZZE` è il volo di un amatore, `allunga` (gioco.js) lo porta fino a circa +40% con Potenza e materiale. Effetti sbloccati dalla qualità Effetto (`EFFETTI` in dati.js). Driver solo dal tee di partenza (`lunga` in fisica.js), anche per gli avversari. Confine: ogni buca ha il suo fuori limite (`confine` in fisica.js, paletti in dettagli.js), più stretto dentro le curve; chi lo sorvola per più di `SORVOLO` metri è fuori. `prova_tagli.mjs` misura quanto si guadagna tagliando. Verifiche: `prova.mjs <campo>` gioca le 18 buche, `prova_green.mjs` controlla le pendenze.

Menu: quattro sezioni nella barra in basso; `PAGINE` in gioco.js descrive ogni pagina (contenuto `c`, bottoni fissi `f`, collegamenti `l`), `vai` e `indietro` le impilano. Il guardaroba legge sezioni, gruppi e voci da `SEZ` in dati.js.

Buche: `sorteggia` in gioco.js le pesca da un mazzo per campo (`S.mazzo`), senza ripetizioni finché non sono uscite tutte; vale per Partita e Carriera.

Gruppo: le regole (turni, Louisiana, 4 palle, singoli) stanno in `gruppo.js`, senza grafica; `strumenti/prova_gruppo.mjs` le prova. In gioco.js `P.G` sono i posti, `P.turno` la persona che gioca, `P.cpu` il computer di turno. I personaggi propri sono in `S.mie`, quello in uso è `S.io`.

App Android: `android/costruisci.sh CHIAVE.jks uscita.apk` mette il gioco in un apk che funziona senza rete. La chiave di firma non sta nel repository: senza la stessa chiave un aggiornamento non si installa sopra la versione vecchia. A ogni aggiornamento va alzato `versionCode`.
