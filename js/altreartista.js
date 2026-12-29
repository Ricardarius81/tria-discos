// Obra XXIV (ACT-1092): «d'un altre artista». Fitxer nou (ACT-756).
//  · «Canviar l'artista» feia dues feines: canviar el NOM de l'artista (Artista.nom_canonic, a tots els seus discos) i canviar
//    DE QUI ÉS el disc (Àlbum.artista_id). Només n'hi havia una, i triava en silenci: Pop Ambient 2027 va rebatejar Kenneth
//    James Gibson com a Various Artists, i Simply Christmas es va quedar encallat a Luciano Pavarotti. Ara es pregunta.
//  · La safata agafava l'artista de la primera pista. Ara el proposa amb totes: si un passa de la meitat de les pistes, és ell
//    (ACT-960, l'autor predominant); si n'hi ha tres o més i cap no hi arriba, Various Artists. Camps: Scrobble.artista i
//    Scrobble.recording_msid, per Scrobble.album. «La meitat» i «tres» són xifres de Claude, SENSE CALIBRAR; símptoma que no
//    van: discos d'un sol artista que surten com a Various Artists, o recopilatoris que segueixen sortint amb un cantant.
import { norm, esborraProperSiEsAquest } from './escoltes.js?v=16';

const files = (db, sql, p = []) => {
  const st = db.prepare(sql); st.bind(p); const r = [];
  while (st.step()) r.push(st.getAsObject());
  st.free(); return r;
};
const un = (db, sql, p = []) => files(db, sql, p)[0] || null;
const llista = s => { try { const v = s ? JSON.parse(s) : []; return Array.isArray(v) ? v : []; } catch { return []; } };
export const VARIOUS = 'Various Artists';
export const MIN_ARTISTES = 3;

// ───────── de qui és un disc nou (la safata) ─────────
// «Outkast [feat. X]» i «Hans Zimmer & Y» compten per al primer nom.
export const primerNom = nom => norm(String(nom ?? '').split(/\s*(?:[[(,;&/]|\bfeat\b|\bft\b|\bfeaturing\b|\bwith\b)/i)[0]) || norm(nom);
export function proposa(pistes, primera) {
  const per = new Map(), vistes = new Set();
  for (const p of pistes) {
    const k = primerNom(p.artista); if (!k || vistes.has(p.recording_msid)) continue;
    vistes.add(p.recording_msid);
    const x = per.get(k) || { n: 0, noms: new Map() }; x.n++; x.noms.set(p.artista, (x.noms.get(p.artista) || 0) + 1); per.set(k, x);
  }
  const total = vistes.size, dalt = [...per.values()].sort((a, b) => b.n - a.n)[0];
  if (!dalt) return { nom: primera, artistes: 0, total, motiu: null };
  // el nom més repetit i, en empat, el més curt: «Outkast» i no «Outkast [feat. X]»
  if (dalt.n * 2 > total) return { nom: [...dalt.noms].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0][0], artistes: per.size, total, motiu: 'predomina' };
  if (per.size >= MIN_ARTISTES) return { nom: VARIOUS, artistes: per.size, total, motiu: 'cap' };
  return { nom: primera, artistes: per.size, total, motiu: null };
}
// x: un disc nou d'escoltes.discosNous. triat: el que ha tocat o escrit Ricard, si n'hi ha.
export function deQui(db, x, triat) {
  const ids = (x.scr || []).map(Number).filter(Number.isInteger);
  const p = proposa(ids.length ? files(db, `SELECT artista, recording_msid FROM scrobble WHERE id IN (${ids.join(',')}) ORDER BY listened_at`) : [], x.artista);
  const net = String(triat ?? '').trim();
  return { ...p, proposta: p.nom, nom: net || p.nom };
}
export function blocDeQui(x, q, obert, escrit, esc) {
  const k = esc(x.clau), casella = obert ? `<label class="camp" style="margin-top:8px"><span>Artista</span><input data-sfartescrit="${k}" type="text" autocomplete="off" value="${esc(escrit ?? '')}" placeholder="${esc(q.proposta)}"></label>` : '';
  const pregunta = q.motiu === 'cap' || norm(q.proposta) !== norm(x.artista);
  if (!pregunta) return obert ? casella : `<p class="sf-pre" style="margin-bottom:10px">Artista: <b>${esc(q.nom || '')}</b> · <button class="sf-link" style="padding:0" data-sfartobre="${k}">canvia'l</button></p>`;
  const noms = [q.proposta, x.artista].filter((n, i, l) => n && l.findIndex(m => norm(m) === norm(n)) === i);
  return `<p class="sf-q">De qui és? ${q.artistes > 1 ? `<small class="gris">· ${q.artistes} artistes en ${q.total} pistes${q.motiu === 'cap' ? ', cap no predomina' : ''}</small>` : ''}</p>
    <div class="sf-chips" style="margin-bottom:10px">${noms.map(n => `<button class="${norm(q.nom) === norm(n) ? 'triat' : ''}" data-sfart="${k}|${esc(n)}">${esc(n)}</button>`).join('')}
      ${obert ? '' : `<button class="mes" data-sfartobre="${k}">Un altre…</button>`}</div>${casella}`;
}

// ───────── canviar de qui és un disc que ja és a l'arxiu (la fitxa) ─────────
// L'artista que porta aquest nom: primer el nom canònic; si no, una variant. menys: l'artista que no compta (el d'ara).
export function perNom(db, nom, menys = null) {
  const n = norm(nom); if (!n) return null;
  const tots = files(db, 'SELECT id, nom_canonic AS nom, variants FROM artista ORDER BY id').filter(a => a.id !== menys);
  return tots.find(a => norm(a.nom) === n) || tots.find(a => llista(a.variants).some(v => norm(v) === n)) || null;
}
const discDe = (db, edicioId) => un(db, `SELECT e.id, e.album_id, a.titol, a.artista_id, ar.nom_canonic AS art,
    (SELECT COUNT(*) FROM edicio x WHERE x.album_id = a.id) AS n_edicions, (SELECT COUNT(*) FROM album x WHERE x.artista_id = a.artista_id) AS n_discos
  FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id WHERE e.id = ?`, [edicioId]);
// Què passaria: { disc, igual, artista (el que ja existeix, o null), xoc (l'edició del mateix títol que ja té, o null) }.
export function mira(db, edicioId, nom) {
  const disc = discDe(db, edicioId); if (!disc || !norm(nom)) return null;
  const igual = norm(nom) === norm(disc.art), artista = igual ? null : perNom(db, nom, disc.artista_id);
  const al = artista && files(db, 'SELECT id, titol FROM album WHERE artista_id = ?', [artista.id]).find(x => norm(x.titol) === norm(disc.titol));
  return { disc, igual, artista, xoc: al ? un(db, 'SELECT id FROM edicio WHERE album_id = ? ORDER BY id DESC LIMIT 1', [al.id])?.id ?? null : null };
}
// Una variant que passa a ser el nom d'un artista de debò deixa de ser variant d'un altre: si no, les escoltes amb aquest nom
// anirien al que la té (cas Gibson).
function treuVariant(db, nom) {
  for (const a of files(db, 'SELECT id, variants FROM artista WHERE variants IS NOT NULL')) {
    const v = llista(a.variants), q = v.filter(x => norm(x) !== norm(nom));
    if (q.length !== v.length) db.run('UPDATE artista SET variants = ? WHERE id = ?', [q.length ? JSON.stringify(q) : null, a.id]);
  }
}
export function creaArtista(db, nom) {
  treuVariant(db, nom);
  db.run('INSERT INTO artista (nom_canonic) VALUES (?)', [String(nom).trim()]);
  return un(db, 'SELECT last_insert_rowid() AS id').id;
}
// Escriu Àlbum.artista_id (totes les edicions de l'àlbum) i res més de l'artista vell, que es queda encara que no tingui cap
// disc. Les escoltes, la nota i el que recorda la safata són de l'edició: no es mouen.
export const canviaArtista = (edicioId, nom) => db => {
  const m = mira(db, edicioId, nom);
  if (!m) throw new Error('Cal un artista.');
  if (m.igual) return { canvi: false, artista: m.disc.art };
  if (m.xoc) throw new Error(`${m.artista.nom} ja té «${m.disc.titol}».`);
  const id = m.artista?.id ?? creaArtista(db, nom);
  db.run('UPDATE album SET artista_id = ? WHERE id = ?', [id, m.disc.album_id]);
  // un preferent no pot tenir com a disc seu el d'un altre
  for (const c of ['proper_edicio_id', 'edicio_actual_id'])
    db.run(`UPDATE preferent SET ${c} = NULL WHERE artista_id = ? AND ${c} IN (SELECT id FROM edicio WHERE album_id = ?)`, [m.disc.artista_id, m.disc.album_id]);
  for (const e of files(db, 'SELECT id FROM edicio WHERE album_id = ? AND rotacio_actual = 1', [m.disc.album_id])) esborraProperSiEsAquest(db, e.id);
  return { canvi: true, artista: m.artista?.nom ?? String(nom).trim(), nou: !m.artista };
};

// ───────── les fulles ─────────
const boto = (id, nom, petit, esc, cls = '') => `<button class="${cls}" data-altreart="${id}" data-altrenom="${esc(nom)}">${esc(nom)}${petit ? ` <small>${esc(petit)}</small>` : ''}</button>`;
export function fulla(db, edicioId, esc) {
  const d = discDe(db, edicioId); if (!d) return '';
  return `<h3>De quin artista és?</h3>
    <p>«${esc(d.titol)}» ara és de ${esc(d.art)}. Canvia aquest disc i prou${d.n_edicions > 1 ? `, amb les seves ${d.n_edicions} edicions` : ''}: el nom de ${esc(d.art)} i els seus altres discos no es toquen.</p>
    <label class="camp"><span>Busca'l o escriu-lo</span><input id="inAltreArt" type="text" autocomplete="off"></label>
    <div id="aaResultats" class="canals">${resultats(db, edicioId, '', esc)}</div>`;
}
export function resultats(db, edicioId, q, esc, max = 10) {
  const d = discDe(db, edicioId), n = norm(q); if (!d) return '';
  if (n.length < 2) return norm(d.art) === norm(VARIOUS) ? '' : boto(edicioId, perNom(db, VARIOUS)?.nom || VARIOUS, 'un recopilatori', esc);
  const l = files(db, 'SELECT id, nom_canonic AS nom, variants FROM artista').filter(a => a.id !== d.artista_id)
    .map(a => ({ ...a, k: norm(a.nom), alies: llista(a.variants).find(v => norm(v).includes(n)) })).filter(a => a.k.includes(n) || a.alies)
    .sort((a, b) => (b.k === n) - (a.k === n) || b.k.startsWith(n) - a.k.startsWith(n) || a.nom.localeCompare(b.nom, 'ca'));
  const exacte = l.some(a => a.k === n) || n === norm(d.art);
  return l.slice(0, max).map(a => boto(edicioId, a.nom, a.k.includes(n) ? '' : 'també «' + a.alies + '»', esc)).join('')
    + (exacte ? '' : boto(edicioId, String(q).trim(), 'artista nou', esc));
}
// Des de «Canvia els noms», amb un nom que no és el mateix escrit d'una altra manera: què ha volgut dir?
export function fullaQuiEs(db, edicioId, nom, esc) {
  const m = mira(db, edicioId, nom), d = m.disc, net = m.artista?.nom ?? String(nom).trim();
  const seu = `<button data-altreart="${edicioId}" data-altrenom="${esc(net)}">Aquest disc és de ${esc(net)} <small>canvia només aquest disc</small></button>`;
  return m.artista
    ? `<h3>${esc(net)} ja és a l'arxiu</h3><p>«${esc(d.titol)}» ara és de ${esc(d.art)}.</p><div class="canals mes-ll">${seu}</div>`
    : `<h3>Qui és ${esc(net)}?</h3><p>Encara no és a l'arxiu. «${esc(d.titol)}» ara és de ${esc(d.art)}.</p><div class="canals mes-ll">${seu}
      <button data-nombo="${edicioId}" data-nomnou="${esc(net)}">És el nom bo de ${esc(d.art)} <small>canvia el nom a ${d.n_discos === 1 ? 'l\'únic disc que té' : `tots els seus ${d.n_discos} discos`}, i el vell queda com a variant</small></button></div>`;
}
