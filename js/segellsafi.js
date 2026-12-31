// Obra XXXVII (31-12): els discos sense segell, a L'Afinació, amb el segell de MusicBrainz proposat i confirmat d'un toc. Ricard: «me conozco y en el
// fondo quiero tenerlos puestos, así que de esta forma me será más fácil localizar todos los que faltan».
//  · QUI HI SURT: tota edició amb Edició.segell buit, en una secció pròpia sota la llista de sempre. Primer les que tenen proposta; dins de cada
//    grup, per escoltes que compten. Se'n pinten de PAS en PAS, perquè la col·lecció física pot portar-ne milers.
//  · LA PROPOSTA: el segell (o segells, fins a tres) de l'edició exacta que ListenBrainz va emparellar (scrobble.caa_release_mbid o Edició.release_mbid).
//    MAI ENTRA SOLA: l'edició emparellada pot ser una altra (Giant Steps surt amb Rhino). «[no label]» de MusicBrainz és «Autoeditat».
//  · ON VIU: a meta, a PROPOSTES: { Edició.id: { r: release, n: [noms] } }. n buit = MusicBrainz no en diu cap: no es torna a preguntar. Si l'edició rep
//    segell, la seva entrada marxa. Si MusicBrainz no respon, no s'apunta res i es torna a provar en la propera obertura.
//  · ELS DOS ESTATS QUE NO SÓN UN SEGELL: «Autoeditat» (no en té) i «Desconegut» (l'he buscat i no surt). S'escriuen a Edició.segell i treuen el disc
//    de la llista; no poden ser preferents i, a Per Segell, van al final i no compten com a segells.
//  · EL NOM: si l'arxiu ja té aquest segell (comparat normalitzat), s'escriu amb la mateixa grafia; si no, amb la de MusicBrainz.
// Camps: Edició.segell, Edició.release_mbid, scrobble.caa_release_mbid, segell_preferent.nom, meta (PROPOSTES, AJUST_PROJEKT).
import { escoltesPerEdicio } from './afinacio.js?v=4';
import { norm } from './escoltes.js?v=16';
import { releaseDeLEdicio, nomsPreferents, altresSegells, AUTOEDITAT, esEstat } from './segells.js?v=1';

export const PROPOSTES = 'segells-proposats', AJUST_PROJEKT = 'ajust-projekt-xxxvii', PAS = 40;
const files = (db, sql, p = []) => { const s = db.prepare(sql), out = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()); } finally { s.free(); } return out; };
const meta = (db, clau) => files(db, 'SELECT valor FROM meta WHERE clau = ?', [clau])[0]?.valor ?? null;
const posaMeta = (db, clau, valor) => db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [clau, valor]);
const BUIT = "TRIM(COALESCE(e.segell, '')) = ''";
export const propostes = db => { try { return JSON.parse(meta(db, PROPOSTES) || '{}'); } catch { return {}; } };

export const nFalten = db => files(db, `SELECT COUNT(*) AS n FROM edicio e WHERE ${BUIT}`)[0].n;
export const enFalten = db => files(db, `SELECT 1 AS x FROM edicio e WHERE ${BUIT} LIMIT 1`).length > 0;
const CA = new Intl.Collator('ca', { sensitivity: 'base' });
export function senseSegell(db) {
  const n = escoltesPerEdicio(db), pr = propostes(db), cases = casa(db);
  return files(db, `SELECT e.id, e.nom_edicio, e.durada_total, a.titol, ar.nom_canonic AS art, (SELECT COUNT(*) FROM edicio x WHERE x.album_id = e.album_id) AS n_edicions,
                           COALESCE(e.portada, (SELECT p.portada FROM part p WHERE p.edicio_id = e.id AND p.rotacio_actual = 1)) AS portada
                    FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id WHERE ${BUIT}`)
    .map(r => ({ ...r, escoltes: n.get(r.id) || 0, noms: [...new Set((pr[r.id]?.n || []).map(cases))] }))
    .sort((x, y) => (y.noms.length > 0) - (x.noms.length > 0) || y.escoltes - x.escoltes || CA.compare(x.art, y.art) || CA.compare(x.titol, y.titol) || x.id - y.id);
}
// La grafia de l'arxiu per a un nom de MusicBrainz: la del segell preferent, la que ja porta algun disc o la que arriba.
function casa(db) {
  const m = new Map(); for (const x of [...nomsPreferents(db), ...altresSegells(db)]) if (!m.has(norm(x))) m.set(norm(x), x);
  return nom => m.get(norm(nom)) || nom;
}

// ───────── la cerca, en segon pla ─────────
// Les edicions sense segell, amb edició exacta de MusicBrainz, que encara no s'han preguntat (o que ara en tenen una altra).
export function perPreguntar(db) {
  const pr = propostes(db);
  return files(db, `SELECT e.id FROM edicio e WHERE ${BUIT} ORDER BY e.rotacio_actual DESC, e.id DESC`)
    .map(e => ({ id: e.id, release: releaseDeLEdicio(db, e.id) })).filter(e => e.release && pr[e.id]?.r !== e.release);
}
// Els noms que dona MusicBrainz, sense repetir-ne cap i com a molt tres. Només «[no label]»: Autoeditat. Altres noms entre claudàtors no són un segell.
export function nomsDe(labelInfo) {
  const tots = (labelInfo || []).map(l => String(l?.label?.name || '').trim()).filter(Boolean), vist = new Set();
  const bons = tots.filter(n => !/^\[.*\]$/.test(n) && norm(n)).filter(n => !vist.has(norm(n)) && vist.add(norm(n))).slice(0, 3);
  return bons.length ? bons : tots.some(n => /^\[no label\]$/i.test(n)) ? [AUTOEDITAT] : [];
}
export async function pregunta(release) {
  const r = await fetch(`https://musicbrainz.org/ws/2/release/${release}?inc=labels&fmt=json`, { headers: { Accept: 'application/json' } });
  if (r.status === 404) return [];
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return nomsDe((await r.json())['label-info']);
}
// Un lot de respostes [id, { r, n }] a meta; de passada, marxen les de les edicions que ja tenen segell o ja no hi són.
export const desaPropostes = lot => db => {
  const pr = propostes(db); for (const [id, x] of lot) pr[id] = x;
  const vius = new Set(files(db, `SELECT e.id FROM edicio e WHERE ${BUIT}`).map(e => String(e.id)));
  for (const k of Object.keys(pr)) if (!vius.has(k)) delete pr[k];
  posaMeta(db, PROPOSTES, JSON.stringify(pr));
};
// D'una en una i a poc a poc (MusicBrainz demana una consulta per segon). Amb tres errors seguits, plega fins a la propera obertura.
export async function busca(db, lliura, { pausa = 1100 } = {}) {
  let lot = [], errors = 0, n = 0;
  for (const x of perPreguntar(db)) {
    if (!navigator.onLine || errors >= 3) break;
    try { const noms = await pregunta(x.release); errors = 0; lot.push([x.id, { r: x.release, n: noms }]); if (noms.length) n++; } catch { errors++; }
    if (lot.length >= 25) { await lliura(lot); lot = []; }
    await new Promise(r => setTimeout(r, pausa));
  }
  if (lot.length) await lliura(lot);
  return n;
}

// ───────── la secció ─────────
// Un toc a un nom el posa. «Un altre…» obre la fulla de sempre i, en desar, torna aquí.
export function html(db, max, { esc, inicials, img, escoltes }) {
  const l = senseSegell(db); if (!l.length) return '';
  const amb = l.filter(x => x.noms.length).length;
  return `<h2 class="ag-cap">Sense segell ${l.length}</h2><p class="subtitol">${amb ? `${amb === 1 ? 'Un té' : amb + ' tenen'} el segell proposat per MusicBrainz: un toc el posa. Mira'l abans, que l'edició pot ser una altra.` : 'Tria el segell de cada disc.'}</p>`
    + l.slice(0, max).map(x => `<div class="afi-segell${x.noms.length ? '' : ' curta'}" data-senseg="${x.id}"><button class="ar-fila" data-fitxa="${x.id}"><span class="hcob">${esc(inicials(x.art))}${x.portada ? img(x.portada) : ''}</span>
        <span class="htxt"><span class="htit">${esc(x.titol)}</span><span class="hart">${esc(x.art)}${x.n_edicions > 1 && x.nom_edicio ? ' · ' + esc(x.nom_edicio) : ''}</span><span class="hmeta">${escoltes(x.escoltes)}</span></span></button>
      <div class="sf-chips">${x.noms.map(n => `<button class="principal" data-posasegell="${x.id}|${esc(n)}">${esc(n)}</button>`).join('')}<button class="mes" data-segellfitxa="${x.id}" data-dellista="1">${x.noms.length ? 'Un altre…' : 'Tria\'l'}</button></div></div>`).join('')
    + (l.length > max ? `<div class="canals"><button data-messegells="1">Mostra'n més <small>en queden ${l.length - max}</small></button></div>` : '');
}

// «Projekt Records» passa a «Projekt», el nom de MusicBrainz, d'on surten les propostes: amb els dos noms, el mateix segell sortiria dues vegades.
// Ricard: «Pon lo que vaya a dar menos problemas en el futuro». Un sol cop, i sense res a canviar no escriu.
const VELL = 'Projekt Records', NOU = 'Projekt';
export const calProjekt = db => !meta(db, AJUST_PROJEKT) && files(db, 'SELECT 1 AS x FROM edicio WHERE segell = ? LIMIT 1', [VELL]).length > 0;
export const ajustaProjekt = db => {
  db.run('UPDATE edicio SET segell = ? WHERE segell = ?', [NOU, VELL]);
  posaMeta(db, AJUST_PROJEKT, JSON.stringify({ data: new Date().toISOString() }));
};
export { esEstat };
