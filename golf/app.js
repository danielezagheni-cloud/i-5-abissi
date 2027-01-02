import * as G from './geo.js';
import * as osm from './osm.js';
import { demo } from './demo.js';
import { createMap } from './map.js';

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const clone = o => JSON.parse(JSON.stringify(o));

// ---- Memoria del telefono ----
const KEY = 'golf-';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch { toast('Memoria piena: elimina qualche campo salvato.'); return false; } };
const CLUBS = [['Driver', 200], ['Legno 3', 180], ['Ibrido', 165], ['Ferro 5', 150], ['Ferro 6', 140], ['Ferro 7', 130], ['Ferro 8', 120], ['Ferro 9', 108], ['Pitching wedge', 95], ['Sand wedge', 75], ['Lob wedge', 55]];
let cfg = { name: 'Io', hcp: 36, yards: false, sat: true, clubs: CLUBS, mates: [], ...read('cfg', {}) };
let courses = read('courses', []), rounds = read('rounds', []), round = read('round', null);
const saveCfg = () => write('cfg', cfg), saveCourses = () => write('courses', courses), saveRounds = () => write('rounds', rounds);
const saveRound = () => round ? write('round', round) : localStorage.removeItem(KEY + 'round');
navigator.storage?.persist?.();

const unit = () => cfg.yards ? 'yd' : 'm';
const D = m => m == null ? '–' : Math.round(cfg.yards ? m / .9144 : m);
const toM = v => cfg.yards ? v * .9144 : v;
const day = t => new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
let tt; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }

// ---- GPS e schermo acceso ----
let gps = null, watch = null, gpsErr = '', wake = null;
function startGps() {
  if (watch != null || !navigator.geolocation) return;
  watch = navigator.geolocation.watchPosition(p => { gps = { at: [p.coords.longitude, p.coords.latitude], acc: p.coords.accuracy, t: Date.now() }; gpsErr = ''; if (P) draw(); },
    e => { gpsErr = e.code === 1 ? 'Posizione non autorizzata' : 'GPS in attesa'; if (P) draw(); }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}
function stopGps() { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; gps = null; }
const locate = () => new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok([p.coords.longitude, p.coords.latitude]), no, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }) : no({ code: 0 }));
async function awake(on) { try { if (on) { if (!wake || wake.released) wake = await navigator.wakeLock?.request('screen'); } else { await wake?.release(); wake = null; } } catch { /* non supportato */ } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && P) { awake(true); if (watch != null) { navigator.geolocation.clearWatch(watch); watch = null; startGps(); } } });

// ---- Pagine ----
let found = null, busy = '', S = null, q = '';
const page = h => { $('#page').innerHTML = h; };
const head = (t, sub, extra = '', back = true) => `<div class="head">${back ? '<button class="back" data-do="home">‹ Inizio</button>' : ''}<h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}${extra}</div>`;
const show = f => { f(); scrollTo(0, 0); };

function home() {
  S = null;
  const li = (c, i, act) => `<li><button class="x" data-do="${act}" data-i="${i}"><span>${esc(c.name)}${c.info ? `<small>${esc(c.info)}</small>` : c.routes ? `<small>${c.routes.reduce((s, r) => s + r.holes.length, 0)} buche, salvato sul telefono</small>` : ''}</span>${c.d != null ? `<span class="n">${(c.d / 1000).toFixed(c.d < 1e4 ? 1 : 0).replace('.', ',')} km</span>` : ''}</button>${c.routes ? `<button class="bad" data-do="delCourse" data-i="${i}" aria-label="Elimina ${esc(c.name)}">Elimina</button>` : ''}</li>`;
  page(head('Buca Libera', 'Distanze, segnapunti e statistiche. Senza abbonamento.',
    `<form class="row" id="find"><input class="x" id="q" type="search" placeholder="Nome del campo o città" aria-label="Nome del campo o città" value="${esc(q)}"><button>Cerca</button></form><div class="row"><button class="go x" data-do="near">Campi vicino a me</button></div>`, false) + `<div class="body">
    ${round ? `<button class="resume" data-do="resume"><b>Riprendi il giro</b>${esc(round.name)}, buca ${num(round.holes[round.cur])}</button>` : ''}
    ${busy ? `<p class="note" role="status">${esc(busy)}</p>` : ''}
    ${found ? `<h2>Campi trovati</h2>${found.length ? `<ul class="list">${found.map((c, i) => li(c, i, 'openFound')).join('')}</ul>` : '<p>Nessun campo trovato.</p>'}<button class="txt" data-do="create">Il campo non c’è? Segnalo a mano</button>` : ''}
    <h2>I miei campi</h2>${courses.length ? `<ul class="list">${courses.map((c, i) => li(c, i, 'openSaved')).join('')}</ul>` : '<p class="soft">I campi che apri restano qui e funzionano anche senza internet.</p>'}
    <button class="txt" data-do="demo">Prova con un campo inventato</button>
    <h2>I miei giri</h2>${rounds.length ? `<ul class="list">${rounds.slice(0, 30).map((r, i) => { const t = totals(r, 0); return `<li><button class="x" data-do="openRound" data-i="${i}"><span>${esc(r.name)}<small>${day(r.date)}, ${t.done} buche, ${t.pts} punti</small></span><span class="n">${t.g}</span></button></li>`; }).join('')}</ul>` : '<p class="soft">Qui troverai i giri conclusi.</p>'}
    <div class="row" style="margin-top:26px"><button class="x" data-do="stats">Statistiche</button><button class="x" data-do="settings">Profilo e bastoni</button></div>
  </div>`);
}

async function work(msg, f) {
  if (busy) return;
  busy = msg; home();
  try { await f(); busy = ''; return true; } catch (e) {
    busy = ''; home();
    toast(e?.code === 1 ? 'Consenti la posizione nelle impostazioni del telefono.' : e?.code ? 'Posizione non disponibile. Riprova all’aperto.' : navigator.onLine ? 'Il servizio delle mappe non risponde. Riprova tra un minuto.' : 'Sei senza internet. Puoi aprire i campi già salvati.');
  }
}

// ---- Preparazione del giro ----
function openCourse(c) {
  S = { c, r: 0, part: c.routes[0]?.holes.length === 27 ? 'ab' : 'all' };
  if (!c.routes.length) { c.routes = osm.blank('', c.at, 18).routes; c.noHoles = true; }
  show(setup);
}
const PARTS = { a: ['Buche 1–9', [0]], b: ['Buche 10–18', [1]], c: ['Buche 19–27', [2]], ab: ['1–9 e 10–18', [0, 1]], bc: ['10–18 e 19–27', [1, 2]], ca: ['19–27 e 1–9', [2, 0]] };
const partsOf = h => h.length <= 9 ? [] : Object.keys(PARTS).filter(k => h.length >= 27 || k === 'a' || k === 'b');
// Score ufficiale del giro scelto: ordine delle buche per difficolta' e valori dei tee.
const cardOf = () => S.c.routes[S.r].cards?.[S.part];
// Nei campi da 27 buche si numera come sullo score: dalla 1 in ordine di gioco.
const num = h => h.d ?? h.n;
const part = () => {
  const h = S.c.routes[S.r].holes, p = PARTS[S.part], si = cardOf()?.si;
  const hs = p ? p[1].flatMap(i => h.filter(x => Math.ceil(x.n / 9) === i + 1)) : h;
  return si ? hs.map((x, i) => ({ ...x, si: si[i] })) : hs;
};
const partName = k => { const n = S.c.routes[S.r].nines; return n ? PARTS[k][1].map(i => n[i]).join(' + ') : PARTS[k][0]; };
// La FIG riserva il suo database ai fornitori autorizzati: qui solo il link, mai le credenziali.
const figNote = () => {
  const d = cfg.hcpAt ? Math.floor((Date.now() - cfg.hcpAt) / 864e5) : null;
  const t = d == null ? 'Inserisci il tuo HCP index: lo trovi nell’area riservata della FIG.' : d > 14 ? `Il tuo HCP index è di ${d} giorni fa: controlla se è cambiato.` : `HCP index aggiornato ${d ? d === 1 ? 'ieri' : d + ' giorni fa' : 'oggi'}.`;
  return `<p class="soft">${t} <a href="https://areariservata.federgolf.it/" target="_blank" rel="noopener noreferrer">Apri l’area riservata FIG</a></p>`;
};
const teeKey = t => t.name + ' ' + t.sex;
// Tee del giocatore: quello scelto, altrimenti il giallo uomini.
const teeOf = p => { const ts = cardOf()?.tees || []; return ts.find(t => teeKey(t) === p.tee) || ts.find(t => teeKey(t) === 'Giallo M') || ts[0]; };
const rate = (p, par, n) => { const rt = S.c.routes[S.r], t = teeOf(p), own = !t && !(n === 9 && rt.holes.length > 9); return G.playing(p.hcp, par, n, t ? t.slope : own ? rt.slope : null, t ? t.cr : own ? rt.cr : null); };
function setup() {
  const { c } = S, rt = c.routes[S.r], hs = part(), par = hs.reduce((s, h) => s + h.par, 0);
  const tees = cardOf()?.tees || [], okSi = !!cardOf()?.si || !rt.guessSi;
  const guess = hs.some(h => h.guessPar), missing = hs.filter(h => !h.line).length;
  page(head(esc(c.name), `${hs.length} buche, par ${par}`) + `<div class="body">
   ${c.noHoles || missing ? `<p class="note">${missing} buche non sono ancora disegnate. Puoi segnare tee e green dalla mappa mentre giochi, oppure usare solo il segnapunti.</p>` : ''}
   ${guess || !okSi ? `<p class="note">${guess && !okSi ? 'Alcuni par e la difficoltà delle buche (HCP) sono stimati' : guess ? 'Alcuni par sono stimati' : 'La difficoltà delle buche (HCP) manca ed è provvisoria'}. Correggili con lo score del campo: servono per i punti Stableford.</p>` : ''}
   ${c.routes.length > 1 ? `<label>Percorso<select id="route">${c.routes.map((r, i) => `<option value="${i}" ${i === S.r ? 'selected' : ''}>${esc(r.name || 'Percorso ' + (i + 1))} (${r.holes.length} buche)</option>`).join('')}</select></label>` : ''}
   ${rt.holes.length > 9 ? `<label>Buche<select id="part"><option value="all">Tutte</option>${partsOf(rt.holes).map(k => `<option value="${k}" ${S.part === k ? 'selected' : ''}>${esc(partName(k))}</option>`).join('')}</select></label>` : ''}
   <h2>Giocatori</h2>
   ${figNote()}
   <div id="players">${[cfg, ...cfg.mates].map((p, i) => `<div class="row"><label>Nome<input data-p="${i}" data-f="name" value="${esc(p.name)}"></label><label style="flex:0 0 112px">HCP index<input data-p="${i}" data-f="hcp" inputmode="decimal" value="${esc(String(p.hcp).replace('.', ','))}"></label>${tees.length ? `<label style="flex:1 0 130px">Tee<select data-p="${i}" data-f="tee">${tees.map(t => `<option value="${esc(teeKey(t))}" ${t === teeOf(p) ? 'selected' : ''}>${esc(t.name)} ${t.sex === 'F' ? 'donne' : 'uomini'}</option>`).join('')}</select></label>` : ''}${i ? `<button class="bad" data-do="delMate" data-i="${i - 1}">Togli</button>` : ''}</div>`).join('')}</div>
   ${cfg.mates.length < 3 ? '<button data-do="addMate">Aggiungi giocatore</button>' : ''}
   <p class="soft">Handicap di gioco: ${[cfg, ...cfg.mates].map(p => `${esc(p.name)} ${rate(p, par, hs.length)}`).join(', ')}.</p>
   <button class="go" style="width:100%;min-height:58px;margin-top:10px;font-size:20px" data-do="start" ${hs.length ? '' : 'disabled'}>Inizia il giro</button>
   <h2>Dati del campo</h2>
   ${tees.length ? `<div class="scroll"><table><tr><th>Tee</th><th>Course rating</th><th>Slope</th></tr>${tees.map(t => `<tr><td>${esc(t.name)} ${t.sex === 'F' ? 'donne' : 'uomini'}</td><td>${String(t.cr).replace('.', ',')}</td><td>${t.slope}</td></tr>`).join('')}</table></div>` : `<div class="row"><label>Course rating<input data-r="cr" inputmode="decimal" value="${esc(rt.cr ? String(rt.cr).replace('.', ',') : '')}" placeholder="es. 71,2"></label><label>Slope<input data-r="slope" inputmode="numeric" value="${esc(rt.slope || '')}" placeholder="es. 128"></label></div>
   <p class="soft">Li trovi sullo score, per i tee da cui giochi. Senza, uso il tuo HCP index così com’è.</p>`}${rt.src ? `<p class="soft">Score da ${esc(rt.src)}. Se il circolo lo ha cambiato, correggi qui sotto.</p>` : ''}
   <div class="holes"><span class="soft">Buca</span><span class="soft">Par</span><span class="soft">HCP</span><span class="soft">Metri</span>${hs.map((h, j) => [h, rt.holes.findIndex(x => x.n === h.n), j]).map(([h, i, j]) => `<b>${rt.holes.length === 27 ? j + 1 : h.n}</b><select data-h="${i}" data-f="par" aria-label="Par buca ${h.n}">${[3, 4, 5, 6].map(p => `<option ${p === h.par ? 'selected' : ''}>${p}</option>`).join('')}</select><input data-h="${i}" data-f="si" inputmode="numeric" aria-label="HCP buca ${h.n}" value="${h.si}"><span>${h.line ? Math.round(G.length(h.line)) : '–'}</span>`).join('')}</div>
   ${!okSi || guess ? '<button data-do="confirmCard" style="margin-top:14px">I dati sono corretti</button>' : ''}
  </div>`);
}
function keep(c) { // salva o aggiorna il campo sul telefono
  if (c.demo) return true;
  const i = courses.findIndex(x => x.id === c.id);
  if (i >= 0) courses.splice(i, 1);
  courses.unshift(c);
  return saveCourses();
}
const decimal = v => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };

document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'route') { S.r = +t.value; S.part = S.c.routes[S.r].holes.length === 27 ? 'ab' : 'all'; setup(); }
  else if (t.id === 'part') { S.part = t.value; setup(); }
  else if (d.p) {
    const o = +d.p ? cfg.mates[d.p - 1] : cfg;
    if (d.f === 'hcp') { const n = decimal(t.value); if (n == null || n < -10 || n > 54) toast('L’HCP index va da -10 (plus) a 54.'); else { o.hcp = n; o.hcpAt = Date.now(); } } else if (d.f === 'tee') o.tee = t.value; else o.name = t.value.trim() || 'Giocatore';
    saveCfg(); setup();
  } else if (d.r) {
    const v = decimal(t.value), ok = d.r === 'cr' ? v >= 25 && v <= 85 : v >= 55 && v <= 155;
    if (v != null && !ok) toast(d.r === 'cr' ? 'Il course rating non sembra corretto.' : 'Lo slope va da 55 a 155.'); else S.c.routes[S.r][d.r] = v;
    keep(S.c); setup();
  } else if (d.h) {
    const h = S.c.routes[S.r].holes[d.h], v = parseInt(t.value, 10);
    if (d.f === 'par') { h.par = v; delete h.guessPar; } else if (v >= 1 && v <= 18) { const c = cardOf(); if (c?.si) c.si[part().findIndex(x => x.n === h.n)] = v; else h.si = v; } else { toast('L’HCP della buca va da 1 a 18.'); t.value = h.si; }
    keep(S.c);
  } else if (d.c) {
    const c = cfg.clubs[d.c];
    if (d.f === 'name') c[0] = t.value.trim() || c[0]; else { const v = decimal(t.value); if (v > 0) c[1] = Math.round(toM(v) * 10) / 10; }
    saveCfg();
  } else if (t.id === 'units') { cfg.yards = t.value === 'yd'; saveCfg(); settings(); }
  else if (t.id === 'restore') restore(t.files[0]);
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'find') return;
  e.preventDefault(); q = $('#q').value.trim();
  if (q) work('Cerco il campo…', async () => { found = await osm.search(q); }).then(ok => ok && home());
});

// ---- Punteggi ----
const blankScore = () => ({ s: null, p: null, f: null, pen: 0 });
const recOf = (r, pl) => G.received(r.players[pl].ch, r.holes.map(h => h.si));
function totals(r, pl) {
  const rec = recOf(r, pl); let g = 0, par = 0, pts = 0, done = 0;
  r.holes.forEach((h, i) => { const s = r.score[pl][i].s; if (s == null) return; done++; g += G.gross(s, h.par, rec[i]); par += h.par; pts += G.points(s, h.par, rec[i]); });
  return { g, par, pts, done, rel: g - par };
}
const rel = v => v ? (v > 0 ? '+' : '−') + Math.abs(v) : 'par';

function card(r, live) {
  const cell = (pl, i) => { const s = r.score[pl][i].s, h = r.holes[i], v = s ?? '·', c = s !== 'X' && s != null && s < h.par ? 'u' : ''; return live ? `<button class="${c}" data-do="score" data-i="${i}" data-pl="${pl}" aria-label="Buca ${num(h)}, ${esc(r.players[pl].name)}: ${v}">${v}</button>` : `<span class="${c}">${v}</span>`; };
  return `<div class="scroll"><table><thead><tr><th>Buca</th><th>Par</th><th>HCP</th>${r.players.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${r.holes.map((h, i) => `<tr><td><b>${num(h)}</b></td><td>${h.par}</td><td>${h.si}</td>${r.players.map((_, pl) => `<td>${cell(pl, i)}</td>`).join('')}</tr>`).join('')}
  <tr class="sum"><td colspan="3">Colpi</td>${r.players.map((_, p) => { const t = totals(r, p); return `<td>${t.g} (${rel(t.rel)})</td>`; }).join('')}</tr><tr class="sum"><td colspan="3">Stableford</td>${r.players.map((_, p) => `<td>${totals(r, p).pts}</td>`).join('')}</tr></tbody></table></div>
  ${r.score.some(x => x.some(s => s.s === 'X')) ? '<p class="soft">X è una buca non finita: nel totale vale un doppio bogey netto.</p>' : ''}`;
}

let vr = 0;
function viewRound() {
  const r = rounds[vr], t = totals(r, 0), sh = r.shots.flat().length;
  page(head(esc(r.name), day(r.date)) + `<div class="body"><div class="figs"><div><div class="n">${t.g}</div>colpi (${rel(t.rel)})</div><div><div class="n">${t.pts}</div>punti Stableford</div><div><div class="n">${r.score[0].reduce((s, x) => s + (x.p || 0), 0) || '–'}</div>putt segnati</div></div><h2>Score</h2>${card(r)}${sh ? `<p class="soft">${sh} colpi registrati con il GPS.</p>` : ''}<p style="margin-top:20px"><button class="bad" data-do="delRound">Elimina il giro</button></p></div>`);
}

function stats() {
  const rs = rounds.filter(r => !r.demo), all = rs.flatMap(r => r.holes.map((h, i) => ({ h, ...r.score[0][i] }))), num = all.filter(x => Number.isFinite(x.s));
  const pc = (a, b) => b ? Math.round(a / b * 100) + '%' : '–', dec = v => v.toFixed(1).replace('.', ',');
  const fw = all.filter(x => x.h.par > 3 && x.f), pt = num.filter(x => x.p != null), full = rs.filter(r => totals(r, 0).done === 18);
  const byClub = {};
  rs.forEach(r => r.shots.forEach(h => h.forEach((s, i) => { if (h[i + 1] && s.c) (byClub[s.c] ??= []).push(G.dist(s.p, h[i + 1].p)); })));
  const bar = (l, v, m, t) => `<div class="barr"><span>${esc(l)}</span><i style="width:${m ? v / m * 100 : 0}%"></i><span>${t}</span></div>`;
  const kinds = [['Birdie o meglio', x => x < 0], ['Par', x => x === 0], ['Bogey', x => x === 1], ['Doppio o più', x => x > 1]].map(([l, f]) => [l, num.filter(x => f(x.s - x.h.par)).length]);
  page(head('Statistiche', rs.length ? `${rs.length} ${rs.length === 1 ? 'giro' : 'giri'}, ${num.length} buche finite` : '') + `<div class="body">${!rs.length ? '<p style="margin-top:22px">Concludi il primo giro per vedere le statistiche. I giri sul campo di prova non contano.</p>' : `
   <div class="figs"><div><div class="n">${full.length ? dec(full.reduce((s, r) => s + totals(r, 0).g, 0) / full.length) : '–'}</div>colpi in media su 18</div><div><div class="n">${pc(fw.filter(x => x.f === 'ok').length, fw.length)}</div>fairway presi</div><div><div class="n">${pc(pt.filter(x => x.s - x.p <= x.h.par - 2).length, pt.length)}</div>green in regulation</div><div><div class="n">${pt.length ? dec(pt.reduce((s, x) => s + x.p, 0) / pt.length) : '–'}</div>putt per buca</div></div>
   <h2>Risultati delle buche</h2>${kinds.map(([l, n]) => bar(l, n, Math.max(...kinds.map(k => k[1])), n)).join('')}
   <h2>Media per par</h2>${[3, 4, 5].map(p => { const a = num.filter(x => x.h.par === p); return a.length ? bar('Par ' + p, a.reduce((s, x) => s + x.s, 0) / a.length, 8, dec(a.reduce((s, x) => s + x.s, 0) / a.length)) : ''; }).join('')}
   <h2>Distanza media dei bastoni</h2>${Object.keys(byClub).length ? Object.entries(byClub).map(([c, a]) => [c, a.reduce((s, v) => s + v, 0) / a.length, a.length]).sort((a, b) => b[1] - a[1]).map(([c, v, n], _, z) => bar(`${c} (${n})`, v, z[0][1], D(v) + ' ' + unit())).join('') : '<p class="soft">Usa “Segna colpo” durante il giro, da dove tiri ogni palla.</p>'}`}</div>`);
}

function settings() {
  page(head('Profilo e bastoni') + `<div class="body"><label>Distanze<select id="units"><option value="m">Metri</option><option value="yd" ${cfg.yards ? 'selected' : ''}>Iarde</option></select></label>
  <h2>Le mie distanze</h2><p class="soft">Quanto fa ogni bastone in volo e rotolo, in ${cfg.yards ? 'iarde' : 'metri'}. I valori iniziali sono solo un esempio: l’app li usa per suggerire il bastone.</p>
  ${cfg.clubs.map(([n, m], i) => `<div class="row" style="margin:8px 0"><input class="x" data-c="${i}" data-f="name" aria-label="Bastone" value="${esc(n)}"><input style="width:88px" data-c="${i}" data-f="d" inputmode="numeric" aria-label="Distanza ${esc(n)}" value="${D(m)}"><button class="bad" data-do="delClub" data-i="${i}">Togli</button></div>`).join('')}
  <button data-do="addClub">Aggiungi bastone</button>
  <h2>Copia di sicurezza</h2><p class="soft">I dati stanno solo su questo telefono. Scarica una copia ogni tanto.</p>
  <div class="row"><button data-do="backup">Scarica la copia</button><button data-do="pickRestore">Ripristina una copia</button><input id="restore" type="file" accept=".json,application/json" hidden></div>
  <h2>Da dove vengono le mappe</h2><p class="soft">Buche, green e ostacoli: © collaboratori di OpenStreetMap, licenza ODbL. Score di alcuni campi: © collaboratori di OpenGC, ODbL. Immagini satellitari: Esri World Imagery. Vento: Open-Meteo, CC BY 4.0. Pendenze: elaborate dai rilievi LiDAR di Regione Emilia-Romagna e Provincia di Trento (CC BY 4.0) e Provincia di Bolzano (CC0). Quote: Mapterhorn, da dati aperti tra cui il DTM 5x5 di Regione Lombardia (CC BY 4.0). “Gioca” conta un metro in più per ogni metro di salita: è una regola pratica. Le distanze sono indicative e dipendono dalla precisione del GPS.</p></div>`);
}
async function restore(f) {
  try {
    const j = JSON.parse(await f.text());
    if (j.app !== 'buca-libera' || !Array.isArray(j.courses) || !Array.isArray(j.rounds) || !Array.isArray(j.cfg?.clubs) || !Array.isArray(j.cfg.mates)) throw 0;
    if (!confirm('I dati presenti ora verranno sostituiti con quelli della copia. Continuo?')) return;
    cfg = j.cfg; courses = j.courses; rounds = j.rounds; round = j.round || null;
    if ([saveCfg(), saveCourses(), saveRounds(), saveRound()].includes(false)) return;
    show(home); toast('Copia ripristinata.');
  } catch { toast('Questo file non è una copia di Buca Libera.'); }
}

// ---- Giro: mappa e distanze ----
let wd = null, wdAsk = 0;
async function wind() { // al massimo una richiesta ogni 15 minuti
  if (round.demo || Date.now() - wdAsk < 9e5) return;
  wdAsk = Date.now();
  try { wd = await osm.wind(round.at); if (P) draw(); } catch { wd = null; }
}
// Pendenza media del green vista da chi arriva dalla direzione dir, e quota di zone ripide.
function slopeInfo(s, dir) {
  let e = 0, n = 0;
  for (const [, , p, d] of s) { e += p * Math.sin(d * Math.PI / 180); n += p * Math.cos(d * Math.PI / 180); }
  e /= s.length; n /= s.length;
  const pc = Math.hypot(e, n), k = (Math.atan2(e, n) * 180 / Math.PI - dir + 720) % 360;
  const to = ['verso il fondo', 'verso il fondo a destra', 'verso destra', 'verso l’inizio a destra', 'verso l’inizio', 'verso l’inizio a sinistra', 'verso sinistra', 'verso il fondo a sinistra'][Math.round(k / 45) % 8];
  return pc < .7 ? 'Nel complesso quasi piatto' : `Scende ${to}, in media ${pc.toFixed(1).replace('.', ',')}%`;
}
// Componente del vento lungo il tiro: positiva a favore.
function windText(a, b) {
  if (!wd || Date.now() - wd.t > 36e5) return '';
  const dir = G.bearing(a, b), to = (wd.from + 180 - dir + 360) % 360, k = Math.cos(to * Math.PI / 180);
  return `<span class="src">Vento <svg width="17" height="17" viewBox="0 0 20 20" style="vertical-align:-3px;transform:rotate(${to}deg)" aria-hidden="true"><path d="M10 1l6 8h-4v10H8V9H4z" fill="currentColor"/></svg> ${Math.round(wd.v)} km/h ${wd.v < 4 ? '' : k > .5 ? 'a favore' : k < -.5 ? 'contro' : 'laterale'}</span>`;
}
let P = null, M = null; // P: stato della schermata di gioco
const hole = () => round.holes[round.cur];
const FLAG = '<svg viewBox="0 0 36 42" width="36" height="42"><ellipse cx="18" cy="39" rx="6" ry="2.5" fill="#0007"/><path d="M18 39V4" stroke="#fff" stroke-width="3"/><path d="M19 4l14 6-14 7z" fill="#d92b2b" stroke="#fff"/></svg>';

async function enter() {
  P = { pre: null, aim: null, edit: null, green: false };
  $('#page').hidden = true; $('#play').hidden = false;
  startGps(); awake(true);
  M ??= createMap($('#map'), { tap });
  bars(); draw(); wind();
  await M.ready;
  if (P) { M.map.resize(); M.style(cfg.sat && !round.demo); M.feats(round.feats); goHole(round.cur); }
}
function leave() { P = null; stopGps(); awake(false); $('#play').hidden = true; $('#page').hidden = false; show(home); }

function goHole(i) {
  wind();
  round.cur = i; saveRound();
  P.pre = null; P.edit = null; P.green = false; M.slopes(null);
  const h = hole();
  if (h.line) {
    P.aim = h.par > 3 ? G.along(h.line[0], h.line, Math.min(cfg.clubs.length ? Math.max(...cfg.clubs.map(c => c[1])) : 200, G.length(h.line) * .75)) : null;
    M.fit([...h.line, ...(h.g >= 0 ? round.feats[h.g].r : [])], h.line[0], h.line.at(-1));
  } else {
    P.aim = null; P.edit = { step: 'tee' };
    const prev = round.holes[i - 1]?.line?.at(-1);
    M.go(gps?.at || prev || round.at, gps || prev ? 17 : 15);
  }
  bars(); draw();
}
// Usa il GPS solo se sei davvero vicino alla buca, altrimenti misura dal tee.
function where() {
  const h = hole();
  if (gps && (!h.line || G.toLine(gps.at, h.line) < 700)) return { at: gps.at, live: true };
  return { at: P.pre || h.line?.[0], live: false };
}
const best = m => cfg.clubs.length ? cfg.clubs.reduce((a, b) => Math.abs(b[1] - m) < Math.abs(a[1] - m) ? b : a) : null;

function bars() {
  const h = hole(), i = round.cur, sc = round.score[0][i], n = round.shots[i].length, t = totals(round, 0);
  $('#top').innerHTML = `<button data-do="prev" aria-label="Buca precedente" ${i ? '' : 'disabled'}>‹</button><button class="mid" data-do="card" aria-label="Buca ${num(h)}, apri lo score"><span class="n">${num(h)}</span><span>Par ${h.par}, HCP ${h.si}<br>${t.done ? `${rel(t.rel)}, ${t.pts} punti` : 'Tocca per lo score'}</span></button><button data-do="next" aria-label="Buca successiva" ${i < round.holes.length - 1 ? '' : 'disabled'}>›</button>`;
  $('#bar').innerHTML = `<button data-do="shot">Segna colpo<small>${n ? n + (n === 1 ? ' segnato' : ' segnati') : 'da dove tiri'}</small></button><button class="go" data-do="score" data-i="${i}" data-pl="0">Punteggio<small>${sc.s != null ? sc.s + (sc.p != null ? ', putt ' + sc.p : '') : 'da inserire'}</small></button><button data-do="card">Score</button><button data-do="menu" aria-label="Altre opzioni" style="font-size:24px">⋯</button>`;
}

function draw() {
  if (!P) return;
  const h = hole(), w = where(), ed = P.edit, hint = $('#hint');
  hint.hidden = !ed;
  if (ed) hint.innerHTML = `Buca ${num(h)}: tocca sulla mappa ${ed.step === 'tee' ? 'il punto di partenza (tee)' : 'il centro del green'}. <button data-do="stopEdit" style="margin-top:8px">${h.line ? 'Annulla' : 'Più tardi'}</button>`;
  const mk = [], ln = [], y = $('#yards'), gf = h.g >= 0 ? round.feats[h.g] : null;
  if (P.green && gf?.s) {
    const c = G.centroid(gf.r), pin = round.pins[round.cur] || c, from = h.line.at(-2);
    y.hidden = false; hint.hidden = true;
    y.innerHTML = `<span class="src">Pendenze del green</span><strong>${slopeInfo(gf.s, G.bearing(from, c))}</strong><div class="key"><i style="background:#8fd3ff"></i>0–1% <i style="background:#fff27a"></i>1–2% <i style="background:#ffa53d"></i>2–4% <i style="background:#ff4b3a"></i>oltre 4%</div><span class="src">Le frecce indicano la discesa. Rilievo ${esc(gf.src)}: indicativo.</span><button data-do="hole">Torna alla buca</button>`;
    M.ready.then(() => { if (P?.green) { M.lines([]); M.marks([{ id: 'flag', at: pin, cls: 'flag', svg: FLAG, anchor: 'bottom', label: 'Bandiera', drag: (p, fine) => { round.pins[round.cur] = p; if (fine) saveRound(); } }]); } });
    return;
  }
  y.hidden = !h.line || !!ed;
  if (ed?.tee) mk.push({ id: 'etee', at: ed.tee, cls: 'shot' });
  if (h.line && w.at) {
    const ring = h.g >= 0 ? round.feats[h.g].r : null, end = ring ? G.centroid(ring) : h.line.at(-1), g = G.green(w.at, ring, end), pin = round.pins[round.cur];
    // Superato il mirino non serve piu'.
    if (P.aim && w.live && !P.set && G.dist(w.at, end) < G.dist(P.aim, end) + 10) P.aim = null;
    if (P.aim && w.live && !P.set && G.dist(w.at, P.aim) > G.dist(w.at, end)) P.aim = null;
    const flag = pin || end, dF = G.dist(w.at, flag), main = pin ? dF : g.center, tgt = P.aim || flag, dT = G.dist(w.at, tgt), e0 = G.elev(round.q, w.at), e1 = G.elev(round.q, tgt), up = e0 == null || e1 == null ? 0 : e1 - e0, club = best(dT + up);
    y.innerHTML = `<span class="src">${pin ? 'Alla bandiera' : 'Centro green'}, ${unit()}</span><span class="n">${D(main)}</span>${ring ? `<div>Fondo <b>${D(g.back)}</b></div>${pin ? `<div>Centro <b>${D(g.center)}</b></div>` : ''}<div>Inizio <b>${g.on ? 'sul green' : D(g.front)}</b></div>` : ''}${club && main > 25 ? `<div><span>${P.aim ? 'Al mirino' : 'Bastone'}</span></div><strong>${esc(club[0])}</strong>` : ''}
     ${Math.abs(up) >= 2 && dT > 40 ? `<span class="src">${up > 0 ? 'In salita' : 'In discesa'} ${Math.abs(Math.round(up))} m: ${P.aim ? 'il mirino ' : ''}gioca <b>${D(dT + up)}</b></span>` : ''}${gf?.est ? '<span class="src">Green stimato: coperto dall’ombra nella foto. Controllalo sul campo.</span>' : ''}${gf?.t && !gf.s ? `<span class="src">Green, probabile: ${slopeInfo([[0, 0, ...gf.t]], G.bearing(h.line.at(-2), h.line.at(-1))).toLowerCase().replace(', in media', ', circa')}</span>` : ''}${windText(w.at, tgt)}${gf?.s ? '<button data-do="slopes">Pendenze green</button>' : ''}<span class="src ${w.live ? (gps.acc > 15 ? 'warn' : '') : 'warn'}">${w.live ? `GPS ±${Math.round(gps.acc)} m` : gpsErr || (gps ? 'Lontano dalla buca:' : 'Senza GPS:') + (P.pre ? ' misuro dal punto scelto' : ' misuro dal tee')}</span>`;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (P.aim) {
      ln.push(['#ffffff', [w.at, P.aim, flag]]);
      mk.push({ id: 'aim', at: P.aim, cls: 'aim', label: 'Mirino', drag: (p) => { P.aim = p; P.set = true; draw(); } });
      mk.push({ id: 'd1', at: mid(w.at, P.aim), cls: 'tag', txt: '' + D(G.dist(w.at, P.aim)), offset: [30, 0] }, { id: 'd2', at: mid(P.aim, flag), cls: 'tag', txt: '' + D(G.dist(P.aim, flag)), offset: [30, 0] });
    } else ln.push(['#ffffff', [w.at, flag]]);
    let last = -99;
    for (const z of G.hazards(w.at, h.line, round.feats)) { if (z.reach - last < 14) continue; last = z.reach; mk.push({ id: 'z' + z.at, at: z.at, cls: 'tag ' + z.k, txt: `${D(z.reach)}–${D(z.carry)}` }); }
    mk.push({ id: 'flag', at: flag, cls: 'flag', svg: FLAG, anchor: 'bottom', label: 'Bandiera', drag: (p, fine) => { round.pins[round.cur] = p; if (fine) saveRound(); draw(); } });
  }
  const sh = round.shots[round.cur];
  sh.forEach((s, i) => mk.push({ id: 's' + i, at: s.p, cls: 'shot' }));
  if (sh.length > 1) ln.push(['#ffd93b', sh.map(s => s.p)]);
  if (w.at) mk.push(w.live ? { id: 'me', at: w.at, cls: 'me' } : { id: 'pre', at: w.at, cls: 'me pre', label: 'Punto di partenza', drag: p => { P.pre = p; draw(); } });
  if (M?.map.loaded || M?.map.getSource('line')) M.ready.then(() => { if (P) { M.lines(ln); M.marks(mk); } });
}

function tap(p) {
  if (!P) return;
  if (P.green) return;
  const h = hole(), ed = P.edit;
  if (!ed) { if (h.line) { P.aim = p; P.set = true; draw(); } return; }
  if (ed.step === 'tee') { ed.tee = p; ed.step = 'green'; draw(); return; }
  h.line = [ed.tee, p]; osm.attach(round, h); delete round.pins[round.cur];
  // Riporta la correzione anche nel campo salvato.
  const c = courses.find(x => x.id === round.course), ch = c?.routes[round.route]?.holes.find(x => x.n === h.n);
  if (ch) { ch.line = clone(h.line); ch.g = h.g; saveCourses(); }
  goHole(round.cur); toast('Buca ' + num(h) + ' salvata.');
}

// ---- Pannelli ----
const sheet = h => { const d = $('#sheet'); d.innerHTML = `<div class="in">${h}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; };
const close = () => $('#sheet').open && $('#sheet').close();
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') close(); });

let sc = null;
function scoreSheet() {
  const { i, pl } = sc, h = round.holes[i], x = round.score[pl][i], rec = recOf(round, pl)[i], n = round.shots[i].length;
  const b = (f, v, l, c = '') => `<button class="${c}" data-do="set" data-f="${f}" data-v="${v}" aria-pressed="${String(x[f]) === String(v)}">${l}</button>`;
  const nm = { [-3]: 'albatross', [-2]: 'eagle', [-1]: 'birdie', 0: 'par', 1: 'bogey', 2: 'doppio' };
  sheet(`<h2>Buca ${num(h)}, par ${h.par}</h2>
   ${round.players.length > 1 ? `<div class="grid four">${round.players.map((p, k) => `<button style="font:600 15px Barlow" data-do="score" data-i="${i}" data-pl="${k}" aria-pressed="${k === pl}">${esc(p.name)}</button>`).join('')}</div>` : ''}
   <p class="soft">${rec > 0 ? `Colpi ricevuti: ${rec}. ` : rec < 0 ? `Colpi restituiti: ${-rec}. ` : ''}${x.s != null ? `Punti Stableford: ${G.points(x.s, h.par, rec)}.` : ''}${!pl && n ? ` Hai segnato ${n} ${n === 1 ? 'colpo' : 'colpi'} col GPS.` : ''}</p>
   <b>Colpi totali</b><div class="grid">${Array.from({ length: 14 }, (_, k) => b('s', k + 1, `${k + 1}<small>${k + 1 === 1 && h.par === 3 ? 'buca in uno' : k ? nm[k + 1 - h.par] || '' : ''}</small>`, k + 1 === h.par ? 'par' : '')).join('')}${b('s', 'X', 'X<small>non finita</small>')}</div>
   ${pl ? '' : `<b>Putt</b><div class="grid">${[0, 1, 2, 3, 4].map(k => b('p', k, k)).join('')}</div>${h.par > 3 ? `<b>Tee shot</b><div class="grid wide">${b('f', 'sx', 'A sinistra')}${b('f', 'ok', 'In fairway')}${b('f', 'dx', 'A destra')}</div>` : ''}<b>Penalità</b><div class="grid four">${[0, 1, 2, 3].map(k => b('pen', k, k)).join('')}</div>`}
   <div class="row"><button class="x" data-do="close">Chiudi</button><button class="x go" data-do="scoreNext">${pl < round.players.length - 1 ? 'Prossimo giocatore' : i < round.holes.length - 1 ? 'Prossima buca' : 'Vedi lo score'}</button></div>`);
}
function shotSheet() {
  const w = where(), sh = round.shots[round.cur];
  if (!w.at) return toast('Prima segna tee e green di questa buca.');
  const last = sh.at(-1), m = P.aim ? G.dist(w.at, P.aim) : hole().line ? G.dist(w.at, round.pins[round.cur] || hole().line.at(-1)) : 0, b = best(m);
  sheet(`<h2>Da qui tiro con…</h2><p class="soft">${w.live ? '' : 'Senza GPS uso il punto bianco sulla mappa. '}${last ? `Dal colpo precedente: ${D(G.dist(last.p, w.at))} ${unit()}.` : 'Premi quando sei sulla palla, prima di tirare.'}</p>
   <div class="grid wide">${cfg.clubs.map(([n, d], i) => `<button data-do="hit" data-i="${i}" class="${b?.[0] === n ? 'par' : ''}">${esc(n)}<small>${D(d)} ${unit()}</small></button>`).join('')}<button data-do="hit" data-i="-1">Putter</button></div>
   <div class="row"><button class="x" data-do="close">Chiudi</button>${last ? '<button class="x bad" data-do="undoShot">Togli l’ultimo</button>' : ''}</div>`);
}
const cardSheet = () => sheet(`<h2>Score</h2>${card(round, true)}<div class="row" style="margin-top:16px"><button class="x" data-do="close">Torna alla mappa</button><button class="x go" data-do="finish">Concludi il giro</button></div>`);
const menuSheet = () => sheet(`<h2>Opzioni</h2><div style="display:grid;gap:8px;margin-top:12px">
  ${round.demo ? '' : `<button data-do="view">${cfg.sat ? 'Mostra il disegno (senza internet)' : 'Mostra il satellite'}</button>`}
  <button data-do="recenter">Inquadra tutta la buca</button>${P.aim ? '<button data-do="noAim">Togli il mirino</button>' : ''}${round.pins[round.cur] ? '<button data-do="noPin">Rimetti la bandiera al centro</button>' : ''}
  <button data-do="edit">Correggi tee e green</button><button data-do="pause">Esci e riprendi dopo</button><button class="bad" data-do="abandon">Abbandona il giro</button><button data-do="close">Chiudi</button></div>
  <p class="soft">Tocca la mappa per spostare il mirino. Trascina la bandiera dove la vedi oggi.</p>`);

// ---- Azioni ----
const pick = async c => {
  const old = courses.find(x => x.id === c.id);
  if (old) {
    const u = await osm.newer(old);
    if (!u || !confirm('Ci sono par, HCP o buche aggiornati per questo campo. Li scarico? Le correzioni che hai fatto tu a questo campo vengono sostituite.')) return openCourse(old);
    let n; if (await work('Aggiorno il campo…', async () => { n = await osm.load(u); })) { openCourse(n); keep(n); return setup(); }
    return openCourse(old);
  }
  let n; if (await work('Scarico le buche…', async () => { n = await osm.load(c); })) { openCourse(n); if (keep(n)) toast('Campo salvato sul telefono.'); setup(); }
  else if (confirm('Le buche di questo campo non si scaricano adesso. Vuoi aprirlo lo stesso e segnarle a mano?')) openCourse({ id: c.id, name: c.name, at: c.at, box: c.box, saved: Date.now(), feats: [], routes: [] });
};
const DO = {
  home: () => show(home), stats: () => show(stats), settings: () => show(settings),
  near: () => work('Cerco i campi entro 30 km…', async () => { const p = await locate(); found = await osm.nearby(p); }).then(ok => ok && home()),
  openFound: d => pick(found[d.i]), openSaved: d => pick(courses[d.i]), demo: () => openCourse(demo()),
  create: async () => {
    const name = prompt('Nome del campo'); if (!name?.trim()) return;
    const n = confirm('Il campo ha 18 buche? Annulla per 9.') ? 18 : 9;
    await work('Cerco la tua posizione…', async () => { let at = found?.[0]?.at; try { at = await locate(); } catch (e) { if (!at) throw e; } const c = osm.blank(name.trim(), at, n); keep(c); openCourse(c); });
  },
  delCourse: d => { if (confirm(`Elimino ${courses[d.i].name} dal telefono?`)) { courses.splice(d.i, 1); saveCourses(); home(); } },
  addMate: () => { cfg.mates.push({ name: 'Giocatore ' + (cfg.mates.length + 2), hcp: 36 }); saveCfg(); setup(); },
  delMate: d => { cfg.mates.splice(d.i, 1); saveCfg(); setup(); },
  confirmCard: () => { const r = S.c.routes[S.r]; if (new Set(r.holes.map(h => h.si)).size < r.holes.length) return toast('Due buche hanno lo stesso HCP: controlla la colonna.'); delete r.guessSi; r.holes.forEach(h => delete h.guessPar); keep(S.c); setup(); },
  start: () => {
    if (round && !confirm(`Hai un giro in corso a ${round.name}. Lo abbandono e ne inizio uno nuovo?`)) return;
    const c = S.c, hs = clone(part()).map((h, i) => S.c.routes[S.r].holes.length === 27 ? { ...h, d: i + 1 } : h), par = hs.reduce((s, h) => s + h.par, 0);
    const ps = [cfg, ...cfg.mates].map(p => ({ name: p.name, ch: rate(p, par, hs.length) }));
    round = { course: c.id, route: S.r, name: c.name, at: c.at, demo: !!c.demo, date: Date.now(), cur: 0, holes: hs, feats: c.feats, q: c.q, pins: {}, players: ps, score: ps.map(() => hs.map(blankScore)), shots: hs.map(() => []) };
    saveRound(); enter();
  },
  resume: enter, hole: () => goHole(round.cur),
  slopes: () => { const h = hole(), f = round.feats[h.g]; P.green = true; M.fit(f.r, h.line.at(-2), h.line.at(-1), 21); M.slopes(f.s); draw(); }, prev: () => goHole(round.cur - 1), next: () => goHole(round.cur + 1),
  card: cardSheet, menu: menuSheet, close, shot: shotSheet,
  score: d => { sc = { i: +d.i, pl: +d.pl }; scoreSheet(); },
  set: d => { const x = round.score[sc.pl][sc.i], v = d.f === 'f' || d.v === 'X' ? d.v : +d.v; x[d.f] = x[d.f] === v && d.f !== 'pen' ? null : v; if (Number.isFinite(x.s) && x.p >= x.s) { x.p = null; toast('I putt devono essere meno dei colpi totali.'); } saveRound(); const y = $('#sheet').scrollTop; scoreSheet(); $('#sheet').scrollTop = y; bars(); },
  scoreNext: () => { if (sc.pl < round.players.length - 1) { sc.pl++; scoreSheet(); } else if (sc.i < round.holes.length - 1) { close(); goHole(sc.i + 1); } else cardSheet(); },
  hit: d => { const w = where(); round.shots[round.cur].push({ p: w.at.map(v => +v.toFixed(6)), c: +d.i < 0 ? 'Putter' : cfg.clubs[d.i][0] }); P.set = false; saveRound(); close(); bars(); draw(); },
  undoShot: () => { round.shots[round.cur].pop(); saveRound(); close(); bars(); draw(); },
  view: () => { cfg.sat = !cfg.sat; saveCfg(); M.style(cfg.sat); close(); }, recenter: () => { close(); goHole(round.cur); },
  noAim: () => { P.aim = null; close(); draw(); }, noPin: () => { delete round.pins[round.cur]; saveRound(); close(); draw(); },
  edit: () => { P.edit = { step: 'tee' }; close(); draw(); }, stopEdit: () => { P.edit = null; draw(); },
  pause: () => { close(); leave(); }, abandon: () => { if (confirm('Abbandono il giro? I punteggi inseriti andranno persi.')) { round = null; saveRound(); close(); leave(); } },
  finish: () => {
    const left = round.holes.length - totals(round, 0).done;
    if (left === round.holes.length) return toast('Inserisci almeno un punteggio.');
    if (left && !confirm(`Mancano ${left} buche. Concludo lo stesso?`)) return;
    const r = clone(round); delete r.feats; delete r.q; delete r.at; delete r.pins; r.holes = r.holes.map(({ n, par, si }) => ({ n, par, si }));
    rounds.unshift(r);
    if (!saveRounds()) { rounds.shift(); return; }
    round = null; saveRound(); close(); leave(); vr = 0; show(viewRound);
  },
  openRound: d => { vr = +d.i; show(viewRound); }, delRound: () => { if (confirm('Elimino questo giro?')) { rounds.splice(vr, 1); saveRounds(); show(home); } },
  delClub: d => { cfg.clubs.splice(d.i, 1); saveCfg(); settings(); }, addClub: () => { cfg.clubs.push(['Nuovo bastone', 100]); saveCfg(); settings(); },
  backup: () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'buca-libera', v: 1, cfg, courses, rounds, round })], { type: 'application/json' })); a.href = u; a.download = `buca-libera-${new Date().toLocaleDateString('sv')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1e4); },
  pickRestore: () => $('#restore').click()
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) DO[b.dataset.do](b.dataset); });

home();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
