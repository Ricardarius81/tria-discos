// Les escoltes (blocs 3.3 + 3.4 + 3.5, v1.44). Aquí no hi ha pantalla ni xarxa: només el que es calcula
// sobre l'arxiu a partir dels scrobbles. La lectura de ListenBrainz és a listenbrainz.js.
//
// Les regles que aquest fitxer fa complir, i d'on surten:
//  · Scrobble és la pista; Escolta és l'escolta d'una edició o d'una part, calculada (§8.3, ACT-451 i ACT-452).
//  · Una escolta compta si sona el 75 % de la durada dins d'una finestra de 15 hores; dormir, el 50 % (§8.5).
//  · El que va sonar una pista és el temps fins al scrobble següent DE LA MATEIXA COMPTE (ACT-456); l'última
//    pista d'una tanda es compta sencera (v1.3), de fiat, i des de la ACT-730 es pot reprendre 7 dies.
//  · Una «tirada» són dos o més discos del mateix Conjunt que compten dins d'una finestra fixa de 24 hores,
//    oberta per la primera escolta de qualsevol d'ells; res del que soni enmig la trenca (§7.5, ACT-446).
//  · No s'empareja res sense confirmar: el release_name confirmat viu a Edició.Emparellaments (§8.8, ACT-469).
//
// Decisions de construcció que no són al pla, i que van a la v1.45 per ratificar:
//  (a) el que va sonar una pista no passa mai de la seva duration_ms: una pausa llarga no infla l'escolta;
//  (b) una mateixa pista que torna a sonar dins la finestra de 15 h: des de la ACT-695 (8-11, Ricard, cas Chuck Berry),
//      només obre una escolta nova si l'escolta en curs ja ha sonat sencera (cobertura de la unió ≥ 0,95, ENTERA);
//      si no, és reprendre el disc: compta un sol cop (la que més va sonar) i no talla. Abans (ACT-585) n'obria una de
//      nova en quant la unió comptava (75 %), i tornar a començar una cançó en reprendre el disc el partia en dos.
//      «La mateixa pista» (ACT-694): el mateix recording_msid, o el mateix nom (normalitzat) i la mateixa durada ±2 s,
//      perquè ListenBrainz dona un msid nou a la mateixa pista en una altra sessió (In Moll, Glass Menagerie);
//  (c) un release_name confirmat a dues edicions va a la que és en rotació, i si no, a la més recent (la pregunta 3
//      no entra en aquesta construcció);
//  (d) una escolta nova d'una caixa va a la part viva en aquell moment, i ja no es mou.
//      Des de l'ACT-625 (6-11): si el nom de l'àlbum diu el número de la part («vol / volume / CD / disc» + número),
//      la pista va a aquella part, i en tornar a calcular hi torna sola encara que abans hagués anat a la viva;
//      si no el diu, (d) com abans. Camps: Scrobble.album, Part.numero.
//      Des de la ACT-665 (v1.49), abans del número: si el nom de l'àlbum és, normalitzat, el Part.Nom d'una part, hi va.

import { numeroDActe } from './actes.js?v=1';
import { partPerPista, marcaStreaming } from './partspistes.js?v=1';   // obra IX b
import { actesDesats } from './actespregunta.js?v=1';
const files = (db, sql, p = []) => {
  const st = db.prepare(sql); st.bind(p);
  // ACT-738: els noms de les columnes, un sol cop; getAsObject els torna a demanar a cada fila i, amb anys d'escoltes,
  // llegir era la meitat del temps de la màquina. Mateix resultat que getAsObject.
  const out = []; let cols = null;
  while (st.step()) { const v = st.get(); cols ||= st.getColumnNames(); const o = {}; for (let i = 0; i < cols.length; i++) o[cols[i]] = v[i]; out.push(o); }
  st.free(); return out;
};
const un = (db, sql, p = []) => files(db, sql, p)[0] || null;
const llista = s => { try { return s ? JSON.parse(s) : []; } catch { return []; } };
// ACT-625: el número de part que porta el nom de l'àlbum: «The Italian Chronicles volume 1» → 1, «… (CD 2)» → 2.
// Els números que ja porta el títol de l'àlbum de l'arxiu no compten («Jazz Masters Vol. 3», caixa de dos CD:
// «Jazz Masters Vol. 3 CD 2» → 2; «Jazz Masters Vol. 3» sol → cap, i va a la viva). Si n'hi queda més d'un, mana l'últim.
const RE_PART = /\b(?:vol(?:ume)?|cd|dis[ck])\.?\s*(\d{1,2})\b/gi;
const numeros = t => [...String(t ?? '').matchAll(RE_PART)].map(m => Number(m[1]));
export const numeroDePart = (album, titol = '') => {
  const ns = numeros(album);
  for (const n of numeros(titol)) { const i = ns.indexOf(n); if (i >= 0) ns.splice(i, 1); }
  return ns.length ? ns[ns.length - 1] : null;
};
export const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

// ACT-619 (opció B de Ricard, 5-11): el «proper» d'un preferent només s'esborra quan entra en rotació el disc que diu,
// amb el mateix títol (la normalització de la ACT-557) i d'aquest artista o d'un altre nom seu (Persona). Si entra un altre
// disc seu, el proper es queda: no es pinta mentre l'artista té disc en rotació, i torna quan se'n queda sense.
// Camps: artista.proper_titol (estructura 16, ACT-914: per a tots els artistes; abans preferent.proper_titol), album.titol,
// artista.persona.
export function esborraProperSiEsAquest(db, edicioId) {
  const e = un(db, `SELECT a.titol, COALESCE(ar.persona, ar.nom_canonic) AS p FROM edicio e JOIN album a ON a.id = e.album_id
                    JOIN artista ar ON ar.id = a.artista_id WHERE e.id = ?`, [edicioId]);
  if (!e || !norm(e.titol)) return 0;
  const ps = files(db, `SELECT ar.id, ar.proper_titol, COALESCE(ar.persona, ar.nom_canonic) AS p FROM artista ar WHERE ar.proper_titol IS NOT NULL`)
    .filter(x => norm(x.p) === norm(e.p) && norm(x.proper_titol) === norm(e.titol));
  for (const x of ps) db.run('UPDATE artista SET proper_titol = NULL WHERE id = ?', [x.id]);
  // Obra IX b (ACT-959): el disc d'una col·laboració també és el proper dels seus membres (Artista.membres).
  const col = un(db, 'SELECT a.artista_id AS aid, ar.membres FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id WHERE e.id = ?', [edicioId]);
  let mem = []; try { mem = JSON.parse(col?.membres || '[]') || []; } catch {}
  for (const m of mem) { const x = un(db, 'SELECT proper_titol FROM artista WHERE id = ?', [Number(m)]); if (x && norm(x.proper_titol) === norm(e.titol)) db.run('UPDATE artista SET proper_titol = NULL WHERE id = ?', [Number(m)]); }
  // Obra G (7.1): el proper d'un Segell Preferent, igual: el mateix títol normalitzat i, si en té, el mateix artista.
  try {
    for (const s of files(db, 'SELECT id, proper_artista, proper_titol FROM segell_preferent WHERE proper_titol IS NOT NULL'))
      if (norm(s.proper_titol) === norm(e.titol) && (!norm(s.proper_artista) || norm(s.proper_artista) === norm(e.p)))
        db.run('UPDATE segell_preferent SET proper_artista = NULL, proper_titol = NULL WHERE id = ?', [s.id]);
  } catch {}
  return ps.length;
}
// ACT-738: el que es calcula sobre tot l'arxiu i es demana moltes vegades seguides (cada pintat de la safata ho feia deu
// vegades) es recorda mentre l'arxiu no canvia. total_changes() puja amb qualsevol fila escrita en aquesta connexió, i
// cada arxiu obert (també el que torna «Desfés») és un objecte nou: un canvi qualsevol ho torna a calcular.
const memories = new WeakMap();
const memo = (db, clau, f) => {
  const n = (db.canvis || 0) + db.exec('SELECT total_changes()')[0].values[0][0];   // canvis: els d'abans de l'últim export (motor(), a arxiu.js)
  let m = memories.get(db); if (!m || m.n !== n) { m = { n, v: new Map() }; memories.set(db, m); }
  if (!m.v.has(clau)) m.v.set(clau, f());
  return m.v.get(clau);
};
const ms = iso => Date.parse(iso);
const H = 3600e3, MIN = 60e3;

export const COMPTES = [{ nom: 'crimsonnnn', feina: false }, { nom: 'crimsonnnnfeina', feina: true }];
export const FINESTRA_ESCOLTA = 15 * H;   // §8.5
export const FINESTRA_TIRADA = 24 * H;    // §7.5, ACT-446 — dues finestres, dos números (ACT-447)
export const SILENCI_TARGETA = 30 * MIN;  // §8.7, ACT-455 — sense calibrar
export const ESPERA_DISC = 5 * MIN;       // ACT-528: un disc d'una sessió que sona es pot contestar 5 minuts després de la seva última pista

// La darrera lectura bona de ListenBrainz d'aquest dispositiu (3-11, opció A de Ricard). «Ha acabat» vol dir dues coses:
// que ha passat el temps i que sabem que no ha sonat res més. El rellotge només diu la primera; la segona la diu la
// lectura. Per això els 5 minuts d'un disc i els 30 d'una targeta es compten fins a la darrera lectura bona, no fins
// ara: el que encara no s'ha llegit no es dona per acabat. Cada dispositiu té la seva (es guarda al mòbil o al
// navegador, no a l'arxiu): cap dispositiu dona res per acabat amb el que va llegir un altre.
// undefined = ningú no l'ha fixada (el banc en node, les proves): mana el rellotge, com abans. null = encara cap lectura.
let darreraLectura;
export const fixaLectura = t => { darreraLectura = Number.isFinite(t) && t > 0 ? t : null; };
const finsA = (ara, llegit) => llegit === undefined ? ara : Math.min(ara, llegit ?? -Infinity);
export const LLINDAR = 0.75;   // un de sol, també en mode Dormir (ACT-1081, obra XXII); abans, Dormir comptava amb el 50 %
// ACT-695 i ACT-696 (8-11, Ricard): una escolta és sencera quan la seva cobertura (la suma d'Escolta.completitud dels seus
// trossos, sense dividir pel llindar) arriba a 0,95; passa de 1,05, la durada de la fitxa és sospitosa de curta.
// Mesurat a l'arxiu el 8-11: les escoltes senceres de veritat donen entre 0,984 i 1,018 (durades en minuts arrodonits).
export const ENTERA = 0.95, SOSPITOSA = 1.05;
export const REPAS = 0.5;   // ACT-815: el 50 % de Ricard (l'únic número de la regla del «repàs»)
// ACT-701 (8-11, Ricard, cas Glass Menagerie): una escolta «a mitges» es completa amb la següent del mateix disc encara que
// sigui fora de les 15 hores, si comença dins dels 7 dies següents a l'última pista de la primera. Veure recalcula.
export const FINESTRA_COMPLETAR = 7 * 24 * H;
// Obra XXXII (30-12): una obra llarga. Per sobre d'aquests minuts, repetir un tros no obre una altra escolta (vegeu «reinicia»). És la
// línia de 160′ de l'ACT-948, amb una altra feina: allà diu quan una caixa de diverses obres porta Parts.
export const OBRA_LLARGA = 160;
// «La mateixa pista» (ACT-694): mateix recording_msid, o mateix nom normalitzat i mateixa duration_ms amb ±2 s.
// Campos: Scrobble.recording_msid, Scrobble.pista, Scrobble.duration_ms.
export const MARGE_PISTA = 2000;
export const mateixaPista = (a, b) => a.recording_msid === b.recording_msid
  || (!!norm(a.pista) && norm(a.pista) === norm(b.pista) && a.duration_ms > 0 && b.duration_ms > 0
      && Math.abs(a.duration_ms - b.duration_ms) <= MARGE_PISTA);

// ───────── l'Arrencada (ACT-453) ─────────
const ARRENCADA = 'arrencada-escoltes';
export const arrencada = db => un(db, 'SELECT valor FROM meta WHERE clau = ?', [ARRENCADA])?.valor || null;
// S'escriu una sola vegada. Retorna la data, nova o la que ja hi era.
export const fixaArrencada = (ara = new Date().toISOString()) => db => {
  const ja = arrencada(db); if (ja) return ja;
  db.run('INSERT INTO meta (clau, valor) VALUES (?, ?)', [ARRENCADA, ara]);
  return ara;
};

// ───────── desar el que arriba ─────────
// Fins on s'ha llegit una compte no necessita camp: és el listened_at més recent (§3.3).
export const darrerLlegit = (db, compte) => un(db, 'SELECT MAX(listened_at) AS m FROM scrobble WHERE compte = ?', [compte])?.m || null;

// Rellegir no duplica: la clau única és compte + listened_at + recording_msid. Retorna quants han canviat: els nous i els
// que ara porten el lligam amb MusicBrainz que abans no tenien.
// ListenBrainz lliga cada pista amb MusicBrainz (mbid_mapping) una estona després de rebre-la. Una pista llegida abans
// d'aquest lligam es desava sense release_mbid ni caa_release_mbid, i rellegir-la no l'omplia mai: el disc es quedava
// sense la portada de l'escolta (4-11, Infinitati, escoltat a l'avió i llegit en aterrar). Ara rellegir l'omple, sense
// tocar res més de la pista (ni la resposta de Ricard).
export const desaScrobbles = llistaS => db => {
  let canvis = 0;
  const st = db.prepare(`INSERT OR IGNORE INTO scrobble (compte, listened_at, artista, pista, album, duration_ms,
                         recording_msid, release_mbid, caa_release_mbid) VALUES (?,?,?,?,?,?,?,?,?)`);
  const lliga = db.prepare(`UPDATE scrobble SET release_mbid = COALESCE(release_mbid, ?), caa_release_mbid = COALESCE(caa_release_mbid, ?)
                            WHERE compte = ? AND listened_at = ? AND recording_msid = ?
                              AND ((release_mbid IS NULL AND ? IS NOT NULL) OR (caa_release_mbid IS NULL AND ? IS NOT NULL))`);
  for (const s of llistaS) {
    st.run([s.compte, s.listened_at, s.artista, s.pista, s.album, s.duration_ms, s.recording_msid, s.release_mbid, s.caa_release_mbid]);
    if (db.getRowsModified()) { canvis++; continue; }
    if (!s.release_mbid && !s.caa_release_mbid) continue;
    lliga.run([s.release_mbid, s.caa_release_mbid, s.compte, s.listened_at, s.recording_msid, s.release_mbid, s.caa_release_mbid]);
    canvis += db.getRowsModified();
  }
  st.free(); lliga.free();
  return canvis;
};

// ───────── l'emparellament (§8.8) ─────────
// Una entrada d'Edició.Emparellaments és un release_name confirmat, o «msid:<recording_msid>» per a l'1 % que arriba
// sense álbum (§3.3): aquest s'agafa a la pista, no al nom.
export const clauMsid = msid => 'msid:' + msid;
const mapaEmparellaments = db => memo(db, 'mapa', () => mapaEmparellaments_(db));
function mapaEmparellaments_(db) {
  const m = new Map(), vistes = new Map();
  // m.ambigues (ACT-738): les edicions d'un nom confirmat a dues edicions o més. Quina guanya depèn de la rotació (c), i la
  // rotació canvia sense tornar a calcular: el càlcul per trossos les torna a calcular sempre, com feia el càlcul sencer.
  m.ambigues = new Set();
  for (const e of files(db, 'SELECT id, emparellaments, rotacio_actual FROM edicio WHERE emparellaments IS NOT NULL ORDER BY id')) {
    for (const nom of llista(e.emparellaments)) {
      const k = nom.startsWith('msid:') ? nom : norm(nom);
      const v = vistes.get(k); if (v !== undefined && v !== e.id) { m.ambigues.add(v); m.ambigues.add(e.id); } else vistes.set(k, e.id);
      const ja = m.get(k);
      // (c) dues edicions amb el mateix nom: mana la que és en rotació, i si no, la més recent
      if (!ja || (e.rotacio_actual && !ja.rot) || (!!e.rotacio_actual === ja.rot)) m.set(k, { id: e.id, rot: !!e.rotacio_actual });
    }
  }
  return m;
}
const edicioDe = (mapa, s) => (s.album ? mapa.get(norm(s.album)) : null)?.id ?? mapa.get(clauMsid(s.recording_msid))?.id ?? null;
// Per al banc (velocitat, ACT-738): l'edició amb què casa una pista, amb els emparellaments d'ara.
export const casaAmbEdicio = db => { const m = mapaEmparellaments(db); return s => edicioDe(m, s); };

// Confirmar la pregunta 2: el nom queda recordat a l'edició i ja no es torna a preguntar.
export const confirmaEdicio = (edicioId, { album, recording_msid }) => db => {
  const e = un(db, 'SELECT emparellaments FROM edicio WHERE id = ?', [edicioId]); if (!e) return;
  const k = album ? album : clauMsid(recording_msid);
  const l = llista(e.emparellaments);
  if (!l.some(x => (x.startsWith('msid:') ? x : norm(x)) === (k.startsWith('msid:') ? k : norm(k)))) l.push(k);
  db.run('UPDATE edicio SET emparellaments = ? WHERE id = ?', [JSON.stringify(l), edicioId]);
};

// L'emparellament sol quan no hi ha dubte (opció B de Ricard, 3-11; revisa la confirmació d'un a un del 31-10):
// el release_name és exactament el títol (normalitzat), l'artista coincideix, només hi ha un àlbum així i aquest àlbum
// té una sola edició a l'arxiu. S'escriu a Edició.Emparellaments com si l'hagués confirmat Ricard: cap regla no els
// distingeix, i «Canvia l'edició» ho corregeix. La pregunta 2 queda per als casos amb dubte. Retorna quants n'ha fet.
export const emparellaSols = (db, cal = null) => {
  let n = 0; const idx = indexArtistes(db);
  for (const q of preguntes2(db)) {
    if (!q.album) continue;
    const aid = artistaDe(db, q.artista, idx); if (!aid) continue;
    const ok = files(db, `SELECT e.id, a.titol, a.id AS album_id, (SELECT COUNT(*) FROM edicio x WHERE x.album_id = a.id) AS n_eds
                          FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.artista_id = ?`, [aid])
      .filter(e => norm(e.titol) === norm(q.album));
    if (ok.length !== 1 || ok[0].n_eds !== 1) continue;
    confirmaEdicio(ok[0].id, { album: q.album })(db); n++; anota(cal, q.primera);
  }
  return n;
};

// «No és cap d'aquestes»: es recorda per al nom, perquè la pregunta 2 no torni i el disc passi a ser candidat a nou
// (§8.10, pregunta 2). Es desa a meta, que viatja amb l'arxiu. Camp de la construcció, per ratificar.
const REBUTJATS = 'emparellaments-rebutjats';
export const rebutjats = db => { try { return JSON.parse(un(db, 'SELECT valor FROM meta WHERE clau = ?', [REBUTJATS])?.valor || '[]'); } catch { return []; } };
export const rebutjaEmparellament = ({ album, recording_msid }) => db => {
  const l = rebutjats(db), k = album ? norm(album) : clauMsid(recording_msid);
  if (!l.includes(k)) l.push(k);
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [REBUTJATS, JSON.stringify(l)]);
};

// Treu del nom el que sol ser l'edició: «Stankonia (25th Anniversary Edition)» → «Stankonia».
const sensEdicio = t => String(t || '')
  .replace(/\s*[\(\[][^)\]]*(edition|edició|edicion|deluxe|remaster|anniversary|expanded|version|bonus|reissue|live|en directe)[^)\]]*[\)\]]\s*$/i, '')
  .replace(/\s+-\s+(\d{4}\s+)?remaster(ed)?(\s+\d{4})?\s*$/i, '').trim();

// ACT-738: l'índex dels noms d'artista es fa un cop per consulta, no un cop per nom. Abans, cada nom per identificar
// recorria tots els artistes, i la pregunta 2 i el disc nou tornaven a llegir totes les edicions per a cada nom: amb deu
// mil discos, set segons a cada toc. Mateix resultat: el primer artista (per id) que porta el nom, sigui el canònic,
// la persona o una variant.
const indexArtistes = db => memo(db, 'artistes', () => indexArtistes_(db));
function indexArtistes_(db) {
  const m = new Map();
  for (const a of files(db, 'SELECT id, nom_canonic, variants, persona FROM artista ORDER BY id'))
    for (const n of [a.nom_canonic, a.persona, ...llista(a.variants)]) { const k = norm(n); if (k && !m.has(k)) m.set(k, a.id); }
  return m;
}
function artistaDe(db, nom, idx = indexArtistes(db)) {
  const n = norm(nom); if (!n) return null;
  return idx.get(n) ?? null;
}
// El que necessiten les candidates, llegit un sol cop per a totes les preguntes d'una passada.
const contextCandidates = db => memo(db, 'candidates', () => contextCandidates_(db));
function contextCandidates_(db) {
  return { idx: indexArtistes(db), eds: files(db, `SELECT e.id, e.nom_edicio, e.durada_total, e.rotacio_actual, a.titol, a.artista_id, ar.nom_canonic AS art
                                                    FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id`)
                                     .map(e => ({ ...e, nt: norm(e.titol), ne: norm(e.nom_edicio) })) };
}

// Les edicions candidates per a un release_name (pregunta 2), de la més probable a la menys.
// La més probable: el títol coincideix; després, l'artista; després, si el nom de l'edició hi surt; i la durada desempata.
// perArtista (opció A de Ricard, 5-11, cas Bartók): quan el que ha sonat té cara de disc i el títol no casa amb cap,
// les edicions del mateix artista també són candidates, per sota de les del títol. Abans, sense títol igual no hi havia
// pregunta 2 i la safata ho donava per «Disc nou», i desar-lo duplicava l'àlbum. Camps: Artista (nom, persona, variants)
// i Àlbum.artista_id. Una cançó solta d'un artista conegut no hi entra (no té cara de disc): seguiria preguntant a cada llista.
// Obra XXIX (ACT-1111, Ricard: «quan no té res a veure, em sembla estrany»): del mateix artista, només els títols que s'assemblen;
// si cap no s'hi assembla, és un disc nou, i «És d'un disc que ja tinc» hi és per si el títol de l'arxiu és un altre.
// Dos títols s'assemblen si comparteixen com a mínim la meitat de les paraules del més curt, sense comptar les de menys de tres
// lletres, les que no diuen res i les del nom de l'artista. La meitat és una xifra de Claude, sense calibrar. SÍMPTOMA: torna a
// preguntar per discos que no hi tenen res a veure, o entra com a nou un disc que ja hi era amb un títol gairebé igual.
const BUIDES = new Set('the and for with from los las del els les des der die das und une por para con per amb live vol volume part disc album edition deluxe remaster remastered anniversary'.split(' '));
const paraules = (t, fora = new Set()) => new Set(String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !BUIDES.has(w) && !fora.has(w)));
export const sAssemblen = (a, b, artista = '') => { const f = paraules(artista), x = paraules(a, f), y = paraules(b, f), n = [...x].filter(w => y.has(w)).length;
  return n > 0 && n >= Math.min(x.size, y.size) / 2; };
export function candidates(db, { album, artista, minuts, perArtista = false }, cx = contextCandidates(db)) {
  const nt = norm(album), nb = norm(sensEdicio(album)), aid = artistaDe(db, artista, cx.idx);
  const out = [];
  for (const e of cx.eds) {
    const t = e.nt, ne = e.ne;
    let p = 0;
    if (nt && t === nt) p += 100; else if (nb && t === nb) p += 80; else if (aid && e.artista_id === aid && (!nt || (perArtista && sAssemblen(album, e.titol, e.art + ' ' + artista)))) p += 10; else continue;
    if (aid && e.artista_id === aid) p += 30;
    if (e.nom_edicio && nt.includes(ne)) p += 20;
    if (minuts && e.durada_total) p += 10 - Math.min(10, Math.abs(minuts - e.durada_total) / 3);
    if (e.rotacio_actual) p += 1;
    const { nt: _t, ne: _e, ...fila } = e;   // només de les que hi entren: fer-ho per a totes les edicions era el lent
    out.push({ ...fila, punts: p });
  }
  return out.sort((x, y) => y.punts - x.punts);
}

// ───────── el que va sonar cada pista ─────────
// Retorna els scrobbles en ordre amb `sonat` (ms). La següent es busca a la mateixa compte (ACT-456).
function cronologia(scr) {
  const perCompte = {};
  for (const s of scr) (perCompte[s.compte] ||= []).push(s);
  for (const l of Object.values(perCompte)) {
    l.sort((a, b) => a.t - b.t);
    l.forEach((s, i) => {
      const seg = l[i + 1];
      const fi = s.t + (s.duration_ms || 0);
      // Dins la mateixa tanda (el silenci no passa de 30 minuts) el que va sonar és el temps fins a la següent;
      // l'última de la tanda es compta sencera (v1.3). (a) Mai més que la seva durada.
      // ACT-730 (v1.52, cas Cobham): «sonó» feia dues feines. Amb pista següent és una mesura; sense, és un supòsit:
      // s.fiat marca la pista comptada sencera de fiat, que recalcula deixa reprendre (veure RETOMAR).
      if (seg && seg.t - fi <= SILENCI_TARGETA) { s.sonat = s.duration_ms ? Math.min(seg.t - s.t, s.duration_ms) : Math.max(0, seg.t - s.t); s.fiat = false; }
      else { s.sonat = s.duration_ms || 0; s.fiat = s.sonat > 0; }
    });
  }
  return scr;
}

// Un sol llindar, el 75 %, en tots els modes d'atenció (ACT-1081, obra XXII; §8.5, §4.6). Fins a CALCUL 9, el mode Dormir
// comptava amb el 50 %, pel temporitzador, que Ricard gairebé no fa servir.
// Des de l'estructura 6 (ACT-585), el que compta és l'escolta sencera (la unió), no el tros: cada tros pesa la seva
// completitud dividida pel llindar, i la unió compta si la suma arriba a 1. Una escolta física (sense unió) es mira sola.
const PES = x => `(${x}.completitud / ${LLINDAR})`;
const PROU = 1 - 1e-9;                     // la suma de quocients pot quedar a una milionèsima d'1 per l'arrodoniment
// Una escolta apuntada a mà (ACT-837, estructura 13): Escolta.origen 'a mà'. Una fila sense origen (escrita per codi d'abans
// de l'estructura 13, o a mà a la base) es jutja com abans: sense cap pista lligada. Així cap fila vella queda òrfena.
export const SQL_A_MA = `(origen = 'a mà' OR (origen IS NULL AND id NOT IN (SELECT escolta_id FROM scrobble WHERE escolta_id IS NOT NULL)))`;
export const SQL_COMPTA = `(CASE WHEN s.unio IS NULL THEN (s.completitud >= ${LLINDAR})
  ELSE (SELECT SUM(${PES('x')}) FROM escolta x WHERE x.unio = s.unio) >= ${PROU} END)`;
// La marca del càlcul (ACT-700, 8-11): les escoltes es van calcular amb aquesta estructura i aquestes regles.
// Abans, només es tornaven a calcular quan arribaven pistes noves, en confirmar un emparellament o en canviar una durada:
// en publicar regles noves (5050801, estructura 9), les escoltes ja fetes es quedaven amb les velles fins a la pista
// següent, i el Chuck Berry va sortir «a mitges» a la prova. Ara, si la marca de l'arxiu no és la d'aquest codi, la
// lectura de ListenBrainz les torna a calcular totes un cop, encara que no n'arribi cap de nova.
// Des de la ACT-750 (d), la marca és només CALCUL: abans era «estructura·CALCUL» i feia dos treballs, de manera que cada
// estructura nova tornava a calcular tota la història encara que no toqués res del càlcul. Ara CALCUL s'ha de pujar quan
// canviï una regla de recalcula, i també quan una migració canviï alguna cosa que recalcula llegeix (la migració el puja
// ella mateixa, al mateix canvi). El banc ho vigila: migra una foto de l'arxiu sintètic feta amb l'estructura anterior,
// ho torna a calcular tot i, si surt diferent i CALCUL no ha pujat, falla.
export const CALCUL = 11;  // 11: obra XXXII, en una obra de més de 160′ repetir un tros no obre una altra escolta, i l'acte de la pista només mana en una caixa per actes · 10: ACT-1081, un sol llindar del 75 %, i els contextos de l'estructura 19 (obra XXII) · 9: ACT-947, la Part per les seves pistes (obra IX b) · 8: ACT-898, tornar a començar el disc obre escolta nova · 7: ACT-787 (a), l'acte contestat · 6: ACT-815, el «repàs»   // 2: ACT-701, completar una escolta a mitges · 3: ACT-719, la que ja compta sense ser sencera
                           // 4: ACT-730, l'última pista comptada de fiat es pot reprendre 7 dies · 5: ACT-777, l'acte del nom de la pista
const MARCA = 'calcul-escoltes';
const marcaDelCodi = () => String(CALCUL);
export const marcaDeLArxiu = db => un(db, 'SELECT valor FROM meta WHERE clau = ?', [MARCA])?.valor ?? null;
// Una marca d'abans de la ACT-750 («10·4») val pel seu CALCUL: canviar la forma de la marca no ha de recalcular res.
export const calculDeLaMarca = m => m == null ? null : String(m).split('·').pop();

// Que cal tornar a calcular les escoltes sense que arribin pistes noves: falta la unió (un arxiu que acaba de passar a
// l'estructura 6) o la marca del càlcul no és la d'aquest codi (ACT-700). Només si hi ha scrobbles: sense, no hi ha res a calcular.
export const calRecalcular = db => !!un(db, 'SELECT 1 AS x FROM scrobble LIMIT 1') && (
  calculDeLaMarca(marcaDeLArxiu(db)) !== marcaDelCodi() ||
  !!un(db, `SELECT 1 AS x FROM escolta s WHERE s.unio IS NULL
            AND EXISTS (SELECT 1 FROM scrobble p WHERE p.escolta_id = s.id) LIMIT 1`));

// ───────── els fitxers d'any (obra III, ACT-841 1) ─────────
// «anys-limit»: el límit del darrer moviment (tota pista d'un fitxer d'any és d'abans). Un recàlcul sencer, o des d'una pista
// d'abans d'aquest límit, deixa «anys-per-recalcular» (la més antiga, o «tot»): anys.js obre els fitxers quan hi ha connexió.
const ANYS_LIMIT = 'anys-limit', ANYS_OBRIR = 'anys-per-recalcular';
export const posaLimitAnys = (db, lim) => db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [ANYS_LIMIT, lim]);
export const anysPerRecalcular = db => un(db, 'SELECT valor FROM meta WHERE clau = ?', [ANYS_OBRIR])?.valor ?? null;
export const netejaAnysPerRecalcular = db => db.run('DELETE FROM meta WHERE clau = ?', [ANYS_OBRIR]);
function marcaAnys(db, desDe) {
  const lim = un(db, 'SELECT valor FROM meta WHERE clau = ?', [ANYS_LIMIT])?.valor; if (!lim) return;
  if (desDe && desDe >= lim) return;
  const ja = anysPerRecalcular(db), nou = !desDe || ja === 'tot' ? 'tot' : [ja, desDe].filter(Boolean).sort()[0];
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [ANYS_OBRIR, nou]);
}

// ───────── tornar a calcular les escoltes ─────────
// Les escoltes que vénen de scrobbles es tornen a calcular senceres des dels scrobbles cada vegada que n'arriben
// de nous o que es confirma un emparellament. El que Ricard hi ha contestat (context, atenció) i la part de la caixa
// es conserven: viatgen amb els scrobbles de cada escolta. Les escoltes físiques, sense scrobble, no es toquen.
// Retorna { escoltes, portades } amb el que ha canviat.
//
// LA VELOCITAT (ACT-738, 14-11, Ricard: «Si vemos algo que con el tiempo causara problemas, aunque no sea hoy, lo
// prevenimos desde ya»). Abans es tornaven a calcular totes les escoltes des del primer scrobble a cada pista nova i a
// cada resposta de la safata: amb cinc anys d'escoltes, uns sis segons al portàtil. Ara, qui crida diu des de quan ha
// canviat alguna cosa (desDe: el listened_at més antic de les pistes tocades) i només es torna a calcular el que pot
// canviar: les pistes de desDe endavant i les escoltes senceres (unions) que encara podien rebre'n alguna, que són les
// que tenen una pista a menys de 7 dies de desDe (FINESTRA_COMPLETAR, el màxim que una unió pot quedar oberta: la
// ACT-701, la ACT-719 i la ACT-730). Cada una es torna a calcular sencera, des de la seva primera pista. La resta de
// pistes d'abans de desDe es queda amb la seva escolta: la decisió de cada pista només depèn de les d'abans del mateix
// disc i del que va sonar (la pista següent de la mateixa compte), i res d'això ha canviat. Dues unions del mateix disc
// mai no s'encavalquen, així que les que es tornen a calcular són les últimes de cada disc, i la primera d'elles torna
// a néixer com a unió nova, com va néixer la primera vegada. El resultat és el mateix que tornant-ho a calcular tot: el
// banc ho comprova amb l'arxiu gran (velocitat: el càlcul per trossos dona el mateix que el sencer). Sense desDe, o si cal
// tornar-ho a calcular tot (calRecalcular, ACT-700), es calcula tot, com abans.
const ISO = t => new Date(t).toISOString();
function obertesA(db, desDe) {
  const t = ms(desDe);
  if (!Number.isFinite(t)) return null;
  const us = files(db, `SELECT DISTINCT x.unio AS u FROM scrobble p JOIN escolta x ON x.id = p.escolta_id
                        WHERE p.listened_at >= ? AND x.unio IS NOT NULL`, [ISO(t - FINESTRA_COMPLETAR)]).map(r => r.u);
  const llista_ = us.map(() => '?').join(',');
  const primera = us.length ? ms(un(db, `SELECT MIN(p.listened_at) AS m FROM scrobble p JOIN escolta x ON x.id = p.escolta_id
                                         WHERE x.unio IN (${llista_})`, us)?.m) : t;
  return { desDe: ISO(t), unions: new Set(us), llista: llista_, us, des: ISO(Math.min(t, primera)) };
}
// El listened_at més antic d'unes pistes (ids), o de totes les pistes de les escoltes d'unes edicions: el desDe de recalcula.
export const desDePistes = (db, ids) => ids.length ? un(db, `SELECT MIN(listened_at) AS m FROM scrobble WHERE id IN (${ids.map(() => '?').join(',')})`, ids)?.m ?? null : null;
export const desDeEdicions = (db, eds) => {
  const r = un(db, `SELECT MIN(p.listened_at) AS m FROM scrobble p JOIN escolta x ON x.id = p.escolta_id
                    WHERE x.edicio_id IN (${eds.map(() => '?').join(',')})`, eds);
  return r?.m ?? null;
};
export const recalcula = (db, { desDe = null, ambAnys = false } = {}) => {
  const mapa = mapaEmparellaments(db);
  if (desDe && mapa.ambigues.size) { const d = desDeEdicions(db, [...mapa.ambigues]); if (d && d < desDe) desDe = d; }
  const ob = desDe && !calRecalcular(db) ? obertesA(db, desDe) : null;   // null: tot
  const des = ob ? ob.des : '';   // '' és abans de qualsevol data
  const llegides = files(db, `SELECT s.id, s.compte, s.listened_at, s.duration_ms, s.recording_msid, s.pista, s.album, s.caa_release_mbid,
                                s.estat, s.escolta_id, s.context, s.atencio, e.part_id, e.unio
                         FROM scrobble s LEFT JOIN escolta e ON e.id = s.escolta_id
                         WHERE s.estat != 'ignorat' AND s.listened_at >= ?`, [des])
    .map(s => ({ ...s, t: ms(s.listened_at) }));
  cronologia(llegides);   // el que va sonar, amb totes les pistes: la següent de la mateixa compte pot ser d'un altre disc
  // Les que es tornen a calcular: totes, o les de desDe endavant i les de les unions obertes.
  const scr = ob ? llegides.filter(s => s.listened_at >= ob.desDe || ob.unions.has(s.unio)) : llegides;
  scr.sort((a, b) => a.t - b.t || a.id - b.id);

  // Les edicions amb les seves durades i parts.
  const eds = new Map(files(db, 'SELECT e.id, e.durada_total, e.app_escolta, a.titol FROM edicio e JOIN album a ON a.id = e.album_id').map(e => [e.id, e]));
  const parts = new Map(), acteDe = actesDesats(db);   // ACT-787 (a): els actes contestats a la safata
  for (const p of files(db, 'SELECT id, edicio_id, numero, nom, durada, rotacio_actual, pistes FROM part')) (parts.get(p.edicio_id) || parts.set(p.edicio_id, []).get(p.edicio_id)).push(p);

  // Agrupar (ACT-585, opció B de Ricard del 4-11; abans: mateix context o res).
  // La unió és l'escolta sencera: mateixa edició (i part), dins de 15 hores des del seu primer tros (c).
  // Dins de la unió, cada context i atenció és un tros, i cada tros és la seva pròpia Escolta.
  // Pistes repetides (b, ACT-695): mentre la unió no ha sonat sencera (cobertura < ENTERA), una pista repetida compta un
  // sol cop —la que més va sonar— i no talla; quan ja és sencera, repetir-ne una obre una escolta nova.
  // La pista repetida es reconeix amb mateixaPista (ACT-694); cada pista de la unió té la seva clau, s.kp.
  const durDe = (ed, part) => part ? (parts.get(ed) || []).find(p => p.id === part)?.durada : eds.get(ed).durada_total;
  const sonatDe = (u, t) => t.s.reduce((x, s) => x + (u.millor.get(s.kp) === s ? s.sonat : 0), 0);
  const complDe = (u, t) => u.durada ? Math.round(sonatDe(u, t) / (u.durada * MIN) * 1000) / 1000 : null;
  const cobertura = u => [...u.trossos.values()].reduce((x, t) => x + (complDe(u, t) ?? 0), 0);
  const clauDe = (u, s) => { const i = u.pistes.findIndex(p => mateixaPista(p, s)); return i; };
  const compta = u => [...u.trossos.values()].reduce((x, t) => x + (complDe(u, t) ?? 0) / LLINDAR, 0) >= PROU;
  // Completar (ACT-701, 8-11, Ricard: OK a la proposta de Claude i als 7 dies): quan la finestra de 15 hores ja ha passat,
  // una unió que no compta (suma de completitud/llindar < 1, com SQL_COMPTA) no es tanca si la pista nova arriba dins dels
  // 7 dies (FINESTRA_COMPLETAR) des de la seva última pista: la pista hi entra, sense repetir pista (mateixaPista), i la
  // finestra de 15 hores torna a començar amb ella. Els trossos de la represa són trossos nous (porten la seva hora), i
  // la unió pren l'id del primer d'ells: la data de l'escolta completada és la de la primera pista de la segona meitat
  // (decisió de construcció de Claude, OK de Ricard). Fora de la finestra de 15 hores no hi ha res a fer amb la pista
  // repetida: una unió que no compta tampoc no és sencera. Camps: Escolta.unio, Escolta.completitud, Scrobble.listened_at,
  // Scrobble.recording_msid/pista/duration_ms. Si la unió ja compta, o han passat més de 7 dies, s'obre una escolta nova.
  // La que ja compta sense ser sencera (ACT-719, 12-11, Ricard: «OK», cas Billy Cobham, que va arribar al 75 % i l'última
  // pista, escoltada després, va obrir una escolta nova «a mitges»): una unió que no és sencera (cobertura < ENTERA)
  // continua oberta els mateixos 7 dies per a les pistes que encara no hi han sonat; una pista que ja hi va sonar obre
  // escolta nova si la unió ja compta, i és reprendre si no (ACT-701, com abans). La data de l'escolta és la del tram en
  // què va arribar a comptar (u.arriba): canvia la ACT-702 només quan hi ha tres trams (el segon la fa comptar i el
  // tercer la completa: la data és la del segon). Una unió que no arriba a comptar porta la del seu últim tram, com abans.
  // «Totes les pistes» i «en ordre» no tenen camp (§11): la màquina no sap quines pistes té una edició.
  // RETOMAR (ACT-730, 13-11, Ricard: «Si», cas Cobham: Brooze, l'última pista del 9-11, es va comptar sencera perquè no en
  // va sonar cap altra en 30 minuts, i l'endemà, posada per escoltar-la sencera, va obrir una escolta nova del 13 %):
  // «La última pista que sonó, si se contó de fiado, se puede retomar durante 7 días: entra en la misma escucha y no abre
  // otra.» Excepció: si aquesta pista pesa el 75 % del disc o més (Scrobble.duration_ms ≥ LLINDAR × la durada), repetir-la
  // és escolta nova: un disc d'una sola peça. «L'última que va sonar» és l'última pista de la unió (u.ultima), i «de fiat»
  // és s.fiat de la cronologia. Dins la unió, la pista compta un sol cop, la que més va sonar (com la ACT-695): la represa
  // no treu ni afegeix cobertura; només evita l'escolta nova. Passades les 15 hores, la represa és un tram nou, com la ACT-701.
  // Camps: Scrobble.listened_at, Scrobble.duration_ms, mateixaPista (ACT-694), Edició.durada_total, Escolta.unio.
  // Conseqüències dites i acceptades: l'última pista posada per gust als tres dies se suma en silenci a l'escolta anterior;
  // tornar a començar el disc per la seva última pista deixa aquesta pista a l'escolta vella.
  const retoma = (u, s) => !!u && !!u.ultima && u.ultima.fiat && mateixaPista(u.ultima, s) && s.t - u.tn <= FINESTRA_COMPLETAR
    && !(u.durada && (u.ultima.duration_ms || 0) >= LLINDAR * u.durada * MIN);
  const trossos = [], oberta = new Map();
  for (const s of scr) {
    const ed = edicioDe(mapa, s);
    if (!ed || !eds.has(ed)) continue;
    const ctx = s.context ?? null, at = s.atencio ?? null;
    const ps = parts.get(ed) || [];
    const viva = ps.find(p => p.rotacio_actual);
    // ACT-665 (v1.49): primer, la part que es diu com l'àlbum que arriba (Part.Nom, normalitzat); després, el número
    // del nom (ACT-625); després, la viva. És el que fa que «És part d'un que ja tinc» no es desfaci a la pista següent.
    const perNomPart = s.album && ps.length ? ps.find(p => p.nom && norm(p.nom) === norm(s.album)) : null;
    // ACT-777 (Obra 4, òperes per actes): després del nom de la part, l'acte que diu el nom de la pista (Scrobble.pista →
    // Part.numero), abans que el número del nom de l'àlbum: la caixa va per actes i el CD no hi mana.
    // Obra IX b (ACT-947): just darrere del nom de la Part, la pista que casa per nom i durada (±2 s) amb una pista d'una
    // sola Part (Part.pistes). Si casa en dues o en cap, segueix la cadena com abans: mai empitjora res.
    const idPista = ps.length > 1 && !perNomPart ? partPerPista(ps, s.pista, s.duration_ms) : null;
    const perPista = idPista !== null ? ps.find(p => p.id === idPista) : null;
    // Obra XXXII: només si la caixa va per actes. En una caixa per òperes (la Wagner de Solti), «Act 2» no és la segona òpera.
    const perActes = ps.length > 1 && ps.every(p => numeroDActe(p.nom) !== null);
    const nActe = perActes && !perNomPart && !perPista ? (numeroDActe(s.pista) ?? acteDe.get(s.id) ?? null) : null;   // ACT-787 (a)
    const perActe = nActe !== null ? ps.find(p => p.numero === nActe) || null : null;
    const nPart = ps.length && !perNomPart && !perPista && !perActe ? numeroDePart(s.album, eds.get(ed).titol) : null;
    const perNom = perNomPart || perPista || perActe || (nPart !== null ? ps.find(p => p.numero === nPart) : null);       // ACT-625
    const part = perNom ? perNom.id : (s.escolta_id ? (s.part_id ?? null) : (viva?.id ?? null));   // (d)
    const ku = ed + '|' + part;
    let u = oberta.get(ku);
    const completa = u && s.t - u.t0 >= FINESTRA_ESCOLTA && s.t - u.tn <= FINESTRA_COMPLETAR
      && cobertura(u) < ENTERA - 1e-9 && (!compta(u) || clauDe(u, s) < 0);   // ACT-701, ACT-719
    // TORNAR A COMENÇAR (ACT-898, 28-11, Ricard: «ok metela», cas In Moll del 27-11): després de més de 30 minuts de silenci
    // (SILENCI_TARGETA, des del final de l'última pista de la unió), una pista que ja va sonar en una escolta a mitges obre
    // una escolta nova: és tornar a posar el disc, no acabar el d'abans. «Repetir una pista» feia dues feines: repetir-la
    // dins la mateixa escolta (ACT-695, segueix igual) i tornar a començar el disc un altre rato. Les dues excepcions d'abans
    // es queden: acabar un altre dia el que faltava sense repetir cap pista (ACT-701) i reprendre l'última pista de fiat
    // (ACT-730, es mira abans). Camps: Scrobble.listened_at, Scrobble.duration_ms, mateixaPista, Escolta.unio.
    // Dany dit i acceptat: parar més de mitja hora, tornar a començar des del principi i deixar-lo abans de la meitat: cap
    // dels dos trossos compta.
    const reinicia = !!u && !((u.durada || 0) > OBRA_LLARGA) && !!u.ultima && s.t - (u.ultima.t + (u.ultima.duration_ms || 0)) > SILENCI_TARGETA && clauDe(u, s) >= 0;
    if (retoma(u, s)) { if (s.t - u.t0 >= FINESTRA_ESCOLTA) { u.t0 = s.t; u.represa++; } }   // ACT-730
    else if (completa && !reinicia) { u.t0 = s.t; u.represa++; }
    else if (!u || reinicia || s.t - u.t0 >= FINESTRA_ESCOLTA || (clauDe(u, s) >= 0 && cobertura(u) >= ENTERA - 1e-9)) {
      // ACT-815: l'escolta que compta d'abans, si aquesta comença dins de les 15 hores següents a la seva última pista
      const prev = u && compta(u) && s.t - u.tn <= FINESTRA_ESCOLTA ? u : null;
      u = { ed, part, t0: s.t, tn: s.t, represa: 0, inicis: [], arriba: null, durada: durDe(ed, part), trossos: new Map(), millor: new Map(), pistes: [], id: null, prev };
      oberta.set(ku, u);
    }
    u.tn = s.t; u.ultima = s;
    let kp = clauDe(u, s); if (kp < 0) { kp = u.pistes.length; u.pistes.push(s); }
    s.kp = kp;
    const kt = ctx + '|' + at + '|' + u.represa;
    let t = u.trossos.get(kt);
    if (!t) { t = { u, ctx, at, t0: s.t, s: [], comptes: new Set() }; u.trossos.set(kt, t); trossos.push(t); if (!u.inicis[u.represa]) u.inicis[u.represa] = t; }
    t.s.push(s); t.comptes.add(s.compte);
    const m = u.millor.get(kp);
    if (!m || s.sonat > m.sonat) u.millor.set(kp, s);
    if (u.arriba === null && compta(u)) u.arriba = u.represa;   // ACT-719: el tram en què arriba a comptar
  }

  // EL «REPÀS» (ACT-815, 20-11, Ricard: «OK, si vemos que da problemas, lo revisamos de nuevo», cas del gimnàs i la dutxa
  // del 19-11): després d'una escolta que compta, si en les 15 hores següents a la seva última pista sonen només pistes que
  // ja van sonar en ella i no arriben al 50 % (REPAS) de la Durada total, és un repàs i s'ignora: ni escolta «a mitges» ni
  // Historial. Les seves pistes s'afegeixen a l'escolta d'abans (com reprendre: cada pista compta un sol cop, la que més va
  // sonar), perquè cap pista quedi sense escolta. Si passa del 50 %, compta com sempre. Camps: Escolta.unio,
  // Escolta.completitud, Scrobble.recording_msid/pista/duration_ms (mateixaPista), Scrobble.listened_at, Edició.durada_total.
  // DANY DIT: reempezar el disc el mateix dia, tallar-lo abans de la meitat i acabar-lo l'endemà pot no comptar.
  for (const u2 of new Set(trossos.map(t => t.u))) {
    const p = u2.prev;
    if (!p || compta(u2) || cobertura(u2) >= REPAS - 1e-9 || !u2.pistes.every(x => p.pistes.some(y => mateixaPista(y, x)))) continue;
    const desti = [...p.trossos.values()].pop();
    for (const t of u2.trossos.values()) {
      trossos.splice(trossos.indexOf(t), 1);
      for (const x of t.s) {
        x.kp = clauDe(p, x); desti.s.push(x); desti.comptes.add(x.compte);
        const m = p.millor.get(x.kp); if (!m || x.sonat > m.sonat) p.millor.set(x.kp, x);
      }
    }
  }

  // Esborrar les escoltes que vénen de scrobbles i tornar-les a escriure.
  // Les físiques, registrades a mà, no tenen cap scrobble lligat i no es toquen.
  // Per trossos (ACT-738): només les escoltes de les unions obertes, i les pistes de desDe endavant (també les ignorades).
  if (ob) {
    if (ob.us.length) {
      db.run(`UPDATE scrobble SET escolta_id = NULL WHERE escolta_id IN (SELECT id FROM escolta WHERE unio IN (${ob.llista}))`, ob.us);
      db.run(`DELETE FROM escolta WHERE unio IN (${ob.llista})`, ob.us);
    }
    db.run('UPDATE scrobble SET escolta_id = NULL WHERE escolta_id IS NOT NULL AND listened_at >= ?', [ob.desDe]);
  } else {
    db.run('DELETE FROM escolta WHERE id IN (SELECT DISTINCT escolta_id FROM scrobble WHERE escolta_id IS NOT NULL)');
    db.run('UPDATE scrobble SET escolta_id = NULL WHERE escolta_id IS NOT NULL');
  }

  const ins = db.prepare(`INSERT INTO escolta (edicio_id, part_id, data_hora, canal, context, atencio, completitud, compte, unio, origen)
                          VALUES (?, ?, ?, 'App', ?, ?, ?, ?, ?, 'listenbrainz')`);   // origen: estructura 13 (ACT-840 2)
  const lliga = db.prepare('UPDATE scrobble SET escolta_id = ? WHERE id = ?');
  let n = 0;
  for (const t of trossos) {
    const u = t.u;
    ins.run([u.ed, u.part, new Date(t.t0).toISOString(), t.ctx, t.at, complDe(u, t), [...t.comptes].sort().join(','), u.id]);
    const id = un(db, 'SELECT last_insert_rowid() AS id').id;
    t.id = id;
    if (u.id === null) { u.id = id; db.run('UPDATE escolta SET unio = ? WHERE id = ?', [id, id]); }   // la unió porta l'id del seu primer tros
    for (const s of t.s) lliga.run([id, s.id]);
    n++;
  }
  ins.free(); lliga.free();
  // Una unió completada (ACT-701) porta l'id del primer tros del tram en què va arribar a comptar (ACT-719), o del seu
  // últim tram si no hi arriba: la seva data és la d'aquest tros.
  for (const u of new Set(trossos.map(t => t.u))) {
    const cap = u.inicis[u.arriba ?? u.represa];
    if (cap && cap.id !== u.id) db.run('UPDATE escolta SET unio = ? WHERE unio = ?', [cap.id, u.id]);
  }

  // La data de la darrera escolta de cada part (§8.5): la mou només una escolta que compta.
  // Per trossos (ACT-738), només les parts que podien canviar: les de les escoltes esborrades i les de les noves. Escolta no
  // té índex per part, i fer-ho per a totes les parts era el més lent del càlcul per trossos.
  const partsTocades = ob ? [...new Set([...scr.map(s => s.part_id), ...trossos.map(t => t.u.part)].filter(x => x != null))] : null;
  if (!partsTocades || partsTocades.length)
    db.run(`UPDATE part SET data_darrera_escolta = (SELECT MAX(s.data_hora) FROM escolta s WHERE s.part_id = part.id AND ${SQL_COMPTA})
            WHERE EXISTS (SELECT 1 FROM escolta s WHERE s.part_id = part.id)${partsTocades ? ` AND part.id IN (${partsTocades.map(() => '?').join(',')})` : ''}`,
           partsTocades || []);

  // La portada que arriba amb l'escolta (bloc 3.2): mana sobre la de la sonda i sobre un rebuig, mai sobre la que ha
  // triat o pujat Ricard. Es fa servir la de l'escolta més recent que en porta.
  // Des de la ACT-738 es llegeix de l'arxiu, i no dels trossos calculats ara: calculant per trossos, una edició pot tenir la
  // portada en una escolta que no s'ha tornat a calcular. Només les edicions que la poden rebre (sense portada, sonda o rebuig).
  let portades = 0;
  const cobs = files(db, `SELECT e.id, (SELECT p.caa_release_mbid FROM escolta x JOIN scrobble p ON p.escolta_id = x.id
                                        WHERE x.edicio_id = e.id AND p.caa_release_mbid IS NOT NULL ORDER BY p.listened_at DESC, p.id DESC LIMIT 1) AS mbid
                          FROM edicio e WHERE e.portada_origen IS NULL OR e.portada_origen IN ('sonda', 'rebutjada')`);
  for (const { id: ed, mbid } of cobs) {
    if (!mbid) continue;
    db.run(`UPDATE edicio SET portada = ?, portada_origen = 'escolta'
            WHERE id = ? AND (portada_origen IS NULL OR portada_origen IN ('sonda', 'rebutjada')) `, ['release/' + mbid, ed]);
    portades += db.getRowsModified();
  }
  marcaStreaming(db);   // obra IX b (ACT-961 3): una edició amb una escolta de ListenBrainz guanya «streaming» (només si no el té)
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [MARCA, marcaDelCodi()]);   // ACT-700, ACT-750 (d)
  if (!ambAnys) marcaAnys(db, desDe);   // obra III (ACT-841 1): si toca pistes que són als fitxers d'any, cal obrir-los
  return { escoltes: n, portades, des: des || null };
};

// ───────── el que la màquina sap de les escoltes ─────────
// Les escoltes que compten, en ordre de temps, amb l'àlbum i el grup. Una per escolta sencera (ACT-585): els trossos
// d'una unió que compta són una sola escolta, amb l'hora del tros que porta l'id de la unió: el primer, o el primer de la
// represa si és una escolta completada (ACT-701). u: l'id de la unió (o de l'escolta física).
export function escoltesQueCompten(db) {
  return files(db, `SELECT MIN(s.id) AS id, s.edicio_id, (SELECT y.data_hora FROM escolta y WHERE y.id = COALESCE(s.unio, s.id)) AS data_hora, e.album_id, a.conjunt, COALESCE(s.unio, s.id) AS u
                    FROM escolta s JOIN edicio e ON e.id = s.edicio_id JOIN album a ON a.id = e.album_id
                    WHERE ${SQL_COMPTA} GROUP BY COALESCE(s.unio, s.id) ORDER BY data_hora, id`);
}

// Les finestres de 24 hores d'un grup (§7.5, ACT-446). La primera l'obre la primera escolta de qualsevol disc del grup;
// tot el que compta dins seu hi queda, sigui del disc que sigui i en l'ordre que sigui; el que arriba quan s'ha tancat
// n'obre una altra. Una finestra amb dos discos o més és una tirada.
export function finestres(escoltes) {
  const out = []; let f = null;
  for (const e of escoltes) {
    const t = ms(e.data_hora);
    if (!f || t >= f.t0 + FINESTRA_TIRADA) { f = { t0: t, darrera: t, escoltes: [], albums: new Set() }; out.push(f); }
    f.escoltes.push(e); f.albums.add(e.album_id); f.darrera = t;
  }
  for (const x of out) x.tirada = x.albums.size >= 2;
  return out;
}

// Per a cada grup: les seves finestres. Per a la rotació i per a l'Historial.
export function grupsAmbEscoltes(db) {
  const per = new Map();
  for (const e of escoltesQueCompten(db)) if (e.conjunt) (per.get(e.conjunt) || per.set(e.conjunt, []).get(e.conjunt)).push(e);
  const out = new Map();
  for (const [g, l] of per) out.set(g, finestres(l));
  // El mosaic de Discos en Rotació (ACT-583, opció B de Ricard del 4-11): un disc del grup que ha sonat dins la finestra
  // de 24 hores de l'última tirada s'hi ajunta encara que no arribi al 75 %. Camps: Escolta.data_hora (l'inici de cada
  // tros) i Escolta.completitud. El que compta com a escoltes (l'Historial) no canvia: per això va a part, a «sonats».
  const sonats = files(db, `SELECT s.data_hora, e.album_id, a.conjunt FROM escolta s JOIN edicio e ON e.id = s.edicio_id
                            JOIN album a ON a.id = e.album_id WHERE a.conjunt IS NOT NULL`);
  for (const [g, fs] of out) {
    const u = fs[fs.length - 1]; if (!u?.tirada) continue;
    u.sonats = new Set(u.albums);
    for (const x of sonats) { const t = ms(x.data_hora); if (x.conjunt === g && t >= u.t0 && t < u.t0 + FINESTRA_TIRADA) u.sonats.add(x.album_id); }
  }
  return out;
}

// Com surt un grup a Discos en Rotació (§7.5, ACT-443 i ACT-444): sense escoltes, junts; si no, com van sonar
// l'última vegada. Retorna el conjunt d'àlbums que van junts (pot ser buit: tots solts).
export function juntsARotacio(finestresGrup) {
  if (!finestresGrup || !finestresGrup.length) return null;     // null = cap escolta: junts tots
  const u = finestresGrup[finestresGrup.length - 1];
  return u.tirada ? (u.sonats || u.albums) : new Set();
}

// L'Historial (§7.7, v1.34 i ACT-448): una fila per grup amb tirades i una per disc amb escoltes soltes.
// La fila del grup compta les tirades i porta els àlbums de l'última; la del disc compta només les soltes.
// Totes s'ordenen per l'última vegada que van sonar.
// «A mitges» (ACT-578, opció B de Ricard del 4-11): un disc puja a dalt tan bon punt sona, i la fila porta «a mitges»
// mentre l'última escolta seva no compta; el número d'escoltes compta només les que compten. L'ordre surt de l'últim
// Scrobble.listened_at lligat a una Escolta de l'edició; «a mitges», de la unió d'aquesta última escolta (completitud).
// Llegit així per Claude: «a mitges» és l'escolta en curs, no el disc. Un disc amb tres escoltes que tornes a començar
// surt «3 escoltes · a mitges»; un disc que no has acabat mai, «0 escoltes · a mitges».
export function historial(db) {
  const totes = escoltesQueCompten(db), compten = new Set(totes.map(e => e.u));
  // L'última pista de cada escolta sencera, i l'última escolta de cada edició.
  const sons = files(db, `SELECT x.edicio_id, COALESCE(x.unio, x.id) AS u, MAX(p.listened_at) AS darrer, (SELECT y.data_hora FROM escolta y WHERE y.id = COALESCE(x.unio, x.id)) AS inici,
                                 a.id AS album_id, a.conjunt
                          FROM escolta x JOIN scrobble p ON p.escolta_id = x.id JOIN edicio e ON e.id = x.edicio_id
                          JOIN album a ON a.id = e.album_id GROUP BY x.edicio_id, COALESCE(x.unio, x.id)`);
  const darrerU = new Map(sons.map(r => [r.u, r.darrer])), darreraEd = new Map();
  for (const r of sons) { const ja = darreraEd.get(r.edicio_id); if (!ja || r.darrer > ja.darrer) darreraEd.set(r.edicio_id, r); }
  const quanSona = e => darrerU.get(e.u) || e.data_hora;     // una escolta física no té pistes: la seva hora
  const perGrup = new Map(), soltes = [];
  for (const e of totes) if (e.conjunt) (perGrup.get(e.conjunt) || perGrup.set(e.conjunt, []).get(e.conjunt)).push(e); else soltes.push(e);
  const files_ = [], tiradesDe = new Map(), filaDe = new Map();
  for (const [g, l] of perGrup) {
    const fs = finestres(l);
    const tir = fs.filter(f => f.tirada);
    tiradesDe.set(g, tir);
    if (tir.length) {
      const u = tir[tir.length - 1];
      const fila = { grup: g, n: tir.length, darrera: u.escoltes.map(quanSona).sort().pop(), albums: [...u.albums],
                     edicions: [...new Set(u.escoltes.map(e => e.edicio_id))] };
      files_.push(fila); filaDe.set(g, { fila, u });
    }
    for (const f of fs) if (!f.tirada) soltes.push(...f.escoltes);
  }
  const perEd = new Map();
  for (const e of soltes) { const x = perEd.get(e.edicio_id) || { edicio_id: e.edicio_id, n: 0, darrera: '', mitges: false };
    x.n++; const d = quanSona(e); if (d > x.darrera) x.darrera = d; perEd.set(e.edicio_id, x); }
  // L'escolta en curs que encara no compta: fa pujar el disc i el marca. Si l'última compta i és d'una tirada, ja surt
  // a la fila del grup; si és solta, ja és a perEd.
  // ACT-592 (Ricard, 5-11: «el historial también debe absorber»): un disc d'un grup sonat a mitges dins la finestra de
  // 24 hores d'una tirada s'ajunta a la fila del grup, com al mosaic de la rotació (ACT-583), i no fa fila solta. Si és
  // la finestra de l'última tirada, la fila del grup el porta i puja amb ell. El número d'escoltes no canvia: compta
  // tirades. Camps: Escolta.data_hora (l'inici del tros), Escolta.completitud, Àlbum.Conjunt.
  const dinsTirada = r => {
    const tir = r.conjunt ? tiradesDe.get(r.conjunt) : null; if (!tir || !tir.length) return null;
    const t = ms(r.inici);
    return tir.find(f => t >= f.t0 && t < f.t0 + FINESTRA_TIRADA) || null;
  };
  // ACT-696 (8-11, Ricard: «si escucho el disco entero y luego repito una canción o dos, no quiero que me salga otra
  // escucha a mitges»): una escolta que comença dins les 15 hores d'una escolta sencera (cobertura ≥ ENTERA) del mateix
  // disc no porta «a mitges»; el disc puja igual. Camps: Escolta.unio, Escolta.data_hora del primer tros, i la suma
  // d'Escolta.completitud de l'escolta d'abans. Consequència dita: un disc tornat a començar i deixat a mitges dins
  // aquestes 15 hores no surt «a mitges».
  const senceres = files(db, `SELECT edicio_id, (SELECT y.data_hora FROM escolta y WHERE y.id = escolta.unio) AS inici FROM escolta WHERE unio IS NOT NULL
                              GROUP BY unio HAVING SUM(completitud) >= ${ENTERA - 1e-9}`);
  const propina = r => senceres.some(x => x.edicio_id === r.edicio_id && x.inici < r.inici && ms(r.inici) - ms(x.inici) < FINESTRA_ESCOLTA);
  for (const [ed, r] of darreraEd) {
    if (compten.has(r.u)) continue;
    if (propina(r)) {
      const x = perEd.get(ed); if (x && r.darrer > x.darrera) x.darrera = r.darrer;
      const q = r.conjunt ? filaDe.get(r.conjunt) : null;
      if (q && q.fila.edicions.includes(ed) && r.darrer > q.fila.darrera) q.fila.darrera = r.darrer;
      continue;
    }
    const f = dinsTirada(r);
    if (f) {
      const q = filaDe.get(r.conjunt);
      if (q && q.u === f) {
        if (!q.fila.edicions.includes(ed)) q.fila.edicions.push(ed);
        if (!q.fila.albums.includes(r.album_id)) q.fila.albums.push(r.album_id);
        if (r.darrer > q.fila.darrera) q.fila.darrera = r.darrer;
      }
      continue;
    }
    const x = perEd.get(ed) || { edicio_id: ed, n: 0, darrera: '', mitges: false };
    x.mitges = true; if (r.darrer > x.darrera) x.darrera = r.darrer; perEd.set(ed, x);
  }
  files_.push(...perEd.values());
  return files_.sort((a, b) => b.darrera.localeCompare(a.darrera));
}

// ───────── les escoltes d'un disc, a la fitxa (v1.52, ACT-736) ─────────
// «Escoltes»: els totals a dalt i la llista, de la més recent a la més antiga. Una fila per escolta sencera (la unió,
// ACT-585), amb els seus trossos: cada tros té el seu context i la seva atenció, i és el que es corregeix.
// Compta: la mateixa regla que SQL_COMPTA (llindar mixt de la unió; l'escolta física, sola). Sencera: cobertura ≥ ENTERA.
// «A mitges» a la fitxa és una unió que no compta. Diferència dita: l'Historial no posa «a mitges» a la que torna dins les
// 15 hores d'una escolta sencera (ACT-696); aquí sí que surt, perquè és la llista de totes, no l'estat del disc.
// Camps: Escolta.data_hora, Escolta.completitud, Escolta.unio, Escolta.context, Escolta.atencio (calculats dels scrobbles).
export function escoltesDeLEdicio(db, edicioId) {
  const fs = files(db, `SELECT s.id, s.data_hora, s.context, s.atencio, s.completitud, s.unio, s.canal, s.part_id, s.origen,
                               (SELECT COUNT(*) FROM scrobble p WHERE p.escolta_id = s.id) AS pistes
                        FROM escolta s WHERE s.edicio_id = ? ORDER BY s.data_hora, s.id`, [edicioId]);
  const per = new Map();
  for (const f of fs) { const u = f.unio ?? f.id; (per.get(u) || per.set(u, []).get(u)).push(f); }
  const out = [...per.entries()].map(([u, tr]) => {
    const cap = tr.find(t => t.id === u) || tr[0];
    // ACT-837 (dues feines d'una paraula): «física» és Escolta.canal CD o vinil; «a mà» (Escolta.origen) és la que compta sola.
    const fisica = tr.every(t => t.canal === 'CD' || t.canal === 'vinil'), ama = tr.every(t => t.origen === 'a mà' || (t.origen == null && !t.pistes));
    const cob = tr.reduce((x, t) => x + (t.completitud ?? 0), 0);
    const compta = f => (f.completitud ?? 0) / LLINDAR;
    const comptaU = ama && tr.length === 1 && cap.unio === null
      ? (cap.completitud ?? 0) >= LLINDAR
      : tr.reduce((x, t) => x + compta(t), 0) >= PROU;
    return { u, data: cap.data_hora, trossos: tr, fisica, ama, cobertura: Math.round(cob * 1000) / 1000, compta: comptaU, sencera: cob >= ENTERA - 1e-9 };
  });
  out.sort((a, b) => b.data.localeCompare(a.data) || b.u - a.u);
  const compten = out.filter(x => x.compta);
  const primera = (compten.length ? compten : out).map(x => x.data).sort()[0] || null;
  // La darrera (ACT-742, 5): l'escolta més recent de l'edició, compti o no («Aunque sea a mitges, consta»). Consequència dita:
  // la fitxa pot dir «darrera: ahir» mentre la màquina tracta el disc com a no escoltat, perquè una escolta a mitges no
  // refreda el rellotge. Camps: Escolta.data_hora (la del primer tros de la unió) i si compta (SQL_COMPTA).
  const darrera = out[0] ? { data: out[0].data, compta: out[0].compta } : null;
  return { escoltes: out, compten: compten.length, mitges: out.length - compten.length, primera, darrera };
}
// Corregir el context i l'atenció d'un tros des de la fitxa (ACT-736): «Lo corregido se escribe en los scrobbles de ese
// tramo, que es como viaja lo contestado en la safata, y se recalcula». És contesta() sobre les pistes del tros, com un
// disc sol ('disc', ACT-537). Una escolta física, sense pistes,
// es corregeix a la mateixa Escolta. Després de recalcular, els id de les escoltes canvien: la pantalla torna a llegir.
export const corregeixEscolta = (escoltaId, context, atencioBoto = null) => db => {
  const ids = files(db, 'SELECT id FROM scrobble WHERE escolta_id = ?', [escoltaId]).map(r => r.id);
  if (ids.length) return contesta(ids, context, atencioBoto, 'disc')(db);
  let ctx = context, at = atencioBoto ? (ATENCIONS.find(([b]) => b === atencioBoto)?.[1] || atencioBoto) : atencioDe(context);
  if (ctx === 'Casa' && at === 'Dormir') ctx = 'Llit';
  db.run('UPDATE escolta SET context = ?, atencio = ? WHERE id = ?', [ctx, at, escoltaId]);
  return { ctx, at };
};

// ───────── la durada sospitosa (ACT-696, 8-11, Ricard) ─────────
// Una escolta d'una edició (no d'una part) que ha sonat més del que diu la fitxa: cobertura (suma d'Escolta.completitud de
// la unió) per sobre de SOSPITOSA. La proposta és la suma de les duration_ms de les pistes diferents de l'escolta
// (mateixaPista), en minuts. Callat si Edició.durada_confirmada és igual a la durada d'ara: «La durada és bona» guarda els
// minuts confirmats, i si la durada canvia la confirmació ja no val. Retorna Map edicio_id → { unio, cobertura, proposta,
// escoltes (els ids dels trossos) }, la més recent de cada edició. S'ensenya a la safata (a la targeta del disc on hi ha
// algun tros) i a L'Afinació amb el motiu «durada?», calculat i no guardat: «Per afinar» continua sent només de Ricard.
export function duradesSospitoses(db) {
  const us = files(db, `SELECT x.unio AS u, x.edicio_id, SUM(x.completitud) AS c, (SELECT y.data_hora FROM escolta y WHERE y.id = COALESCE(x.unio, x.id)) AS inici, e.durada_total
                        FROM escolta x JOIN edicio e ON e.id = x.edicio_id
                        WHERE x.unio IS NOT NULL AND x.part_id IS NULL
                          AND (e.durada_confirmada IS NULL OR e.durada_confirmada != e.durada_total)
                        GROUP BY x.unio HAVING SUM(x.completitud) > ${SOSPITOSA} ORDER BY inici`);
  const out = new Map();
  for (const r of us) {
    const scr = files(db, `SELECT p.recording_msid, p.pista, p.duration_ms, p.escolta_id FROM scrobble p JOIN escolta x ON x.id = p.escolta_id
                           WHERE x.unio = ? AND p.estat != 'ignorat'`, [r.u]);
    const dif = [];
    for (const p of scr) { const i = dif.findIndex(q => mateixaPista(q, p)); if (i < 0) dif.push(p); else if (p.duration_ms > dif[i].duration_ms) dif[i] = p; }
    const proposta = Math.max(1, Math.round(dif.reduce((a, p) => a + (p.duration_ms || 0), 0) / MIN));
    out.set(r.edicio_id, { unio: r.u, cobertura: Math.round(r.c * 1000) / 1000, proposta, durada: r.durada_total,
                           escoltes: new Set(scr.map(p => p.escolta_id)) });
  }
  return out;
}
// «La durada és bona»: queden recordats els minuts d'ara (Edició.durada_confirmada, estructura 9).
export const confirmaDurada = id => db => db.run('UPDATE edicio SET durada_confirmada = durada_total WHERE id = ?', [id]);

// Té cara de disc (el mateix llindar que fa néixer un disc nou, ACT-461): «És un disc», dues pistes o més, o 15 minuts sonats.
// Les cançons d'una Llista de reproducció no compten per fer néixer un disc (opció C de Ricard, 7-11): el que sona amb una
// llista no és escoltar un disc. Es calcula amb llista_canco.recording_msid: si una pista és a alguna llista, no compta ni
// pel nombre de pistes ni pel temps sonat. Si totes les pistes del nom són de llistes, queden com a cançons soltes.
const pistesDeLlista = db => new Set(files(db, 'SELECT DISTINCT recording_msid FROM llista_canco').map(r => r.recording_msid));
const propies = (x, enLlista) => [...x.pistes.entries()].filter(([m]) => !enLlista.has(m)).map(([, d]) => d);
const caraDeDisc = (x, forcats, enLlista = new Set()) => { const p = propies(x, enLlista);
  return forcats.has(x.clau) || p.length >= 2 || p.reduce((a, b) => a + b, 0) >= 15 * MIN; };

// ───────── la pregunta 2, per a la safata ─────────
// Els noms d'àlbum que han sonat des de l'Arrencada, no estan confirmats ni rebutjats, i tenen alguna edició candidata.
// Cada un, una sola vegada (no es repeteix: §8.10). Els que no tenen cap candidata són discos nous (§8.7 bis).
// ACT-738: només les pistes sense escolta. Una pista emparellada sempre en té després de recalcula (els quatre llocs que
// canvien Edició.Emparellaments tornen a calcular dins del mateix canvi), així que les altres no poden ser de la pregunta 2
// ni d'un disc nou; i les que acaben d'arribar, encara sense calcular, passen pel filtre de sempre (edicioDe). Abans es
// llegien totes les pistes de la història a cada toc.
// Una pista mai no apunta a una escolta esborrada: recalcula buida Scrobble.escolta_id de les que esborra, dins del mateix
// canvi. El banc ho comprova (velocitat: cap pista emparellada sense escolta, cap escolta perduda).
const SENSE_ESCOLTA = `estat != 'ignorat' AND escolta_id IS NULL`;
export function preguntes2(db) {
  const mapa = mapaEmparellaments(db), rebs = new Set(rebutjats(db));
  const scr = files(db, `SELECT id, compte, listened_at, artista, pista, album, duration_ms, recording_msid FROM scrobble
                         WHERE ${SENSE_ESCOLTA} ORDER BY listened_at`);
  const per = new Map();
  for (const s of scr) {
    if (edicioDe(mapa, s)) continue;
    const k = s.album ? norm(s.album) : clauMsid(s.recording_msid);
    if (rebs.has(k)) continue;
    const x = per.get(k) || { clau: k, album: s.album || null, recording_msid: s.album ? null : s.recording_msid,
                              artista: s.artista, pista: s.pista, pistes: new Map(), primera: s.listened_at, darrera: s.listened_at, hores: [] };
    x.pistes.set(s.recording_msid, s.duration_ms || 0); x.darrera = s.listened_at; x.hores.push(s.listened_at);
    per.set(k, x);
  }
  const out = [], forcats = new Set(esUnDisc(db)), enLlista = pistesDeLlista(db), cx = per.size ? contextCandidates(db) : null;
  for (const x of per.values()) {
    const minuts = Math.round([...x.pistes.values()].reduce((a, b) => a + b, 0) / MIN) || null;
    const disc = caraDeDisc(x, forcats, enLlista), c = candidates(db, { album: x.album, artista: x.artista, minuts, perArtista: disc }, cx);
    if (!c.length) continue;
    out.push({ ...x, n: x.pistes.size, minuts, disc, candidates: c.slice(0, 6) });
  }
  return out;
}

// ═════════ Pas dos: la safata viva (bloc 3.4) ═════════

// Els contextos del §4.5, i els que refreden fort (columna Refredament), per a la pregunta 8.
// Obra XXII (ACT-1080): tots són substantius. «Llit» és l'escena d'anar-se'n al llit (posar un disc, llegir una estona i
// adormir-se, i també estar malalt): hereta les regles de Dormir i substitueix Dormir i Malalt al llit. «Dormir» queda
// només com a mode d'atenció (Escolta.atencio). Els noms vells desats els canvia l'estructura 19.
export const CONTEXTOS = ['Casa', 'Escolta activa', 'Cotxe (sol)', 'Cotxe (acompanyat)', 'Lectura', 'Lectura acompanyada',
  'Dinar / sopar familiar', 'Feina', 'Gimnàs', 'Passeig', 'Neteja / Cuina', 'Dutxa', 'Amor', 'Platja',
  'Avió / Tren / Bus', 'Llit', 'Estudi cant'];
// El que la safata proposa quan la sessió ve del compte de feina: surt de la llista, per no quedar enrere si canvia de nom.
export const CONTEXT_FEINA = CONTEXTOS.find(c => c === 'Feina');
// Obra X (ACT-972): «Estudi cant» és un context només de la safata (contestar què va passar): no té fila al §4.5 i no es
// demana mai (§4.3). Les Piles i, quan torni, La Gramola fan servir aquesta llista, la de petició, sense ell.
export const CONTEXTOS_PETICIO = CONTEXTOS.filter(c => c !== 'Estudi cant');
export const FORT = new Set(['Escolta activa', 'Cotxe (sol)', 'Gimnàs', 'Passeig', 'Neteja / Cuina', 'Avió / Tren / Bus']);
const HABITUALS_INICI = ['Feina', 'Casa', 'Passeig', 'Avió / Tren / Bus', 'Llit', 'Escolta activa'];  // maqueta v13
// Els sis que més fa servir (v1.34): el recompte d'Escolta.Context. Mentre no n'hi ha prou, els de la maqueta.
// Obra X (ACT-971): només els últims 14 dies (FINESTRA_HABITUALS), perquè s'adapti a l'ús d'ara: el viatge a St. Louis
// deixava fora el gimnàs. SÍMPTOMA: un context que fa servir cada setmana surt dels sis. Camps: Escolta.context, data_hora.
export const FINESTRA_HABITUALS = 14;
export function habituals(db, ara = Date.now()) {
  const des = new Date(ara - FINESTRA_HABITUALS * 864e5).toISOString();
  const r = files(db, `SELECT context, COUNT(*) AS n FROM escolta WHERE context IS NOT NULL AND context != 'No ho sé' AND data_hora >= ?
                       GROUP BY context ORDER BY n DESC, MAX(data_hora) DESC`, [des]).map(x => x.context);
  return [...new Set([...r, ...HABITUALS_INICI])].slice(0, 6);
}
// Obra XX (ACT-1073): la llista sencera, en l'ordre de la plegada. Primer els sis d'habituals, iguals i al mateix lloc;
// després la resta, per usos dels últims 14 dies, desempat per usos de sempre i, sense cap ús, l'ordre del §4.5.
// La fan servir «Més» de la safata, «Corregeix l'escolta», «Apunta una escolta» i «Una Pila nova» (amb
// CONTEXTOS_PETICIO). Camps: Escolta.context, Escolta.data_hora. SÍMPTOMA: en desplegar, un dels sis canvia de lloc.
export function ordreContextos(db, llista = CONTEXTOS, ara = Date.now()) {
  const des = new Date(ara - FINESTRA_HABITUALS * 864e5).toISOString(), n14 = new Map(), tot = new Map();
  files(db, `SELECT context, COUNT(*) AS n, SUM(data_hora >= ?) AS r FROM escolta WHERE context IS NOT NULL GROUP BY context`, [des])
    .forEach(x => { tot.set(x.context, x.n); n14.set(x.context, x.r || 0); });
  // dels sis, fora només els que aquesta llista deixa fora expressament (Estudi cant a la de petició)
  const cap = habituals(db, ara).filter(c => llista.includes(c) || !CONTEXTOS.includes(c));
  const resta = llista.filter(c => !cap.includes(c)).sort((a, b) => (n14.get(b) || 0) - (n14.get(a) || 0)
    || (tot.get(b) || 0) - (tot.get(a) || 0) || CONTEXTOS.indexOf(a) - CONTEXTOS.indexOf(b));
  return [...cap, ...resta];
}
// Els botons d'atenció i els seus valors no es diuen igual, i és expressament (pregunta 4).
export const ATENCIONS = [['Despert', 'Efectes plens'], ['Dormint', 'Dormir'], ['Estudi cant', 'Estudi cant']];
// L'atenció es deriva del context (pregunta 1). Obra X (ACT-972): ja no es pregunta mai. «Casa» és «a casa, despert»;
// Llit (que dona el mode Dormir) i Estudi cant són contextos propis; «No ho sé» és Efectes plens. Abans, «A casa» i «No ho sé» la preguntaven.
export const preguntaAtencio = () => false;
export const atencioDe = ctx => ctx === 'Llit' ? 'Dormir' : ctx === 'Estudi cant' ? 'Estudi cant' : 'Efectes plens';

// ───────── les targetes (§8.7, ACT-455 i ACT-456) ─────────
// Una targeta acaba quan passen més de 30 minuts de silenci entre el final d'una pista (listened_at + duration_ms) i
// l'inici de la següent, sigui de la compte que sigui: canviar de mòbil no obre targeta. Sense duration_ms, d'inici a inici.
// Dins de cada targeta, els discos: els emparellats, per edició; els altres, pel nom de l'àlbum (o per la pista).
//
// Des de l'1-11 (petició de Ricard: «esperar a resoldre les coses quan cada escolta ha finalitzat»), les targetes es
// tallen sobre TOTES les pistes no ignorades, contestades o no, i una targeta té tres estats:
//   'oberta'  · encara sona: no han passat 30 minuts des del final de l'última pista. No es pot contestar.
//   'pendent' · tancada i amb alguna pista sense contestar.
//   'resolta' · tancada i tota contestada.
// Abans es tallaven només les pendents, i una targeta contestada mentre sonava tornava a sortir amb les pistes que
// arribaven després (la «mateixa cosa dues vegades» de la prova de l'1-11, Glass Menagerie).
// desDe (ACT-738): només les targetes que acaben a partir d'aquesta hora, senceres. Abans es tallava tota la història a
// cada toc de la safata. Les targetes es tallen igual: una targeta comença on una pista arrenca més de 30 minuts després
// del final (listened_at + duration_ms) de totes les d'abans. Per començar a tallar en un lloc segur es busca enrere el
// començament d'una targeta, amb una finestra prou ampla perquè hi càpiga la pista més llarga de l'arxiu: si no se'n troba
// cap, la finestra creix fins al principi. Sense desDe, totes, com abans.
function iniciTargetes(db, desDe) {
  const fi = ms(desDe); if (!Number.isFinite(fi)) return '';
  const llarga = un(db, "SELECT MAX(duration_ms) AS m FROM scrobble WHERE estat != 'ignorat'")?.m || 0;
  const primera = un(db, "SELECT MIN(listened_at) AS m FROM scrobble WHERE estat != 'ignorat'")?.m;
  if (!primera || primera >= desDe) return '';
  for (let w = 864e5 + llarga; ; w *= 4) {
    const des = ISO(fi - w);
    const l = files(db, `SELECT listened_at, duration_ms FROM scrobble WHERE estat != 'ignorat' AND listened_at >= ? AND listened_at <= ?
                         ORDER BY listened_at, id`, [des, ISO(fi)]);
    let maxFi = -Infinity, inici = null;
    for (const s of l) {
      const t = ms(s.listened_at);
      if (t - llarga >= fi - w && t - maxFi > SILENCI_TARGETA) inici = s.listened_at;   // segur: no queda fora cap pista que encara soni
      maxFi = Math.max(maxFi, t + (s.duration_ms || 0));
    }
    if (inici) return inici;
    if (des <= primera) return '';
  }
}
// On acaba la targeta que comença a «inici» i conté l'hora h: l'inici de la targeta següent (exclòs), o null si és l'última.
// Tallar endavant des d'un començament segur és exacte: totes les pistes d'abans de cada una ja hi són.
function fiTargeta(db, inici, h) {
  let maxFi = -Infinity;
  for (let des = inici, w = 864e5; ; w *= 4) {
    const fins = ISO(Math.max(ms(des), ms(h)) + w);
    const l = files(db, `SELECT listened_at, duration_ms FROM scrobble WHERE estat != 'ignorat' AND listened_at >= ? AND listened_at < ?
                         ORDER BY listened_at, id`, [des, fins]);
    for (const s of l) {
      const t = ms(s.listened_at);
      if (s.listened_at > h && t - maxFi > SILENCI_TARGETA) return s.listened_at;
      maxFi = Math.max(maxFi, t + (s.duration_ms || 0));
    }
    if (!un(db, "SELECT 1 AS x FROM scrobble WHERE estat != 'ignorat' AND listened_at >= ? LIMIT 1", [fins])) return null;
    des = fins;
  }
}
// hores (ACT-738): a més de les de desDe endavant, les targetes que contenen aquestes hores (per exemple, les d'un disc per
// identificar que va sonar fa mesos). Cada una, sencera.
export function targetes(db, { estat = 'pendent', limit = null, ara = Date.now(), llegit = darreraLectura, desDe = null, hores = [] } = {}) {
  const ref = finsA(ara, llegit);
  const mapa = mapaEmparellaments(db);
  const trams = [[desDe ? iniciTargetes(db, desDe) : '', null]];
  for (const h of [...hores].sort()) {
    if (trams.some(([a, b]) => h >= a && (b === null || h < b))) continue;
    const a = iniciTargetes(db, h); trams.push([a, fiTargeta(db, a, h)]);
  }
  const on = trams.map(([, b]) => b === null ? '(s.listened_at >= ?)' : '(s.listened_at >= ? AND s.listened_at < ?)').join(' OR ');
  const scr = files(db, `SELECT s.id, s.compte, s.listened_at, s.duration_ms, s.artista, s.pista, s.album, s.recording_msid,
                                s.release_mbid, s.escolta_id, s.context, s.atencio, s.estat, s.resposta_de
                         FROM scrobble s WHERE s.estat != 'ignorat' AND (${on}) ORDER BY s.listened_at, s.id`,
                        trams.flat().filter(x => x !== null)).map(s => ({ ...s, t: ms(s.listened_at) }));
  const out = []; let cur = null, fi = 0;
  for (const s of scr) {
    if (!cur || s.t - fi > SILENCI_TARGETA) { cur = { scr: [], fiMs: 0 }; out.push(cur); fi = 0; }
    cur.scr.push(s); fi = Math.max(fi, s.t + (s.duration_ms || 0)); cur.fiMs = fi;
  }
  // ACT-738: només les edicions i les escoltes de les pistes llegides (abans, totes les de l'arxiu a cada crida).
  const idsEd = [...new Set(scr.map(s => edicioDe(mapa, s)).filter(Boolean))], idsEsc = [...new Set(scr.map(s => s.escolta_id).filter(Boolean))];
  const enLlista = l => l.map(() => '?').join(',');
  const eds = new Map(idsEd.length ? files(db, `SELECT e.id, a.titol, a.conjunt, ar.nom_canonic AS art, e.durada_total, e.portada, e.app_escolta
                                 FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id WHERE e.id IN (${enLlista(idsEd)})`, idsEd).map(e => [e.id, e]) : []);
  const partDe = new Map(idsEsc.length ? files(db, `SELECT e.id AS escolta, p.id, p.numero, p.nom, p.durada FROM escolta e JOIN part p ON p.id = e.part_id
                                                   WHERE e.id IN (${enLlista(idsEsc)})`, idsEsc).map(x => [x.escolta, x]) : []);
  for (const c of out) {
    c.clau = c.scr[0].id;                         // la targeta es reconeix per la seva primera pista
    c.inici = c.scr[0].listened_at;
    c.fi = new Date(c.fiMs).toISOString();
    c.estat = ref - c.fiMs <= SILENCI_TARGETA ? 'oberta' : c.scr.some(s => s.estat === 'pendent') ? 'pendent' : 'resolta';
    c.comptes = [...new Set(c.scr.map(s => s.compte))];
    c.feina = c.scr.some(s => COMPTES.find(k => k.nom === s.compte)?.feina);
    const r = c.scr.find(s => s.estat === 'resolt');
    c.context = r?.context ?? null; c.atencio = r?.atencio ?? null;
    const discos = new Map();
    for (const s of c.scr) {
      const ed = edicioDe(mapa, s);
      const k = ed ? 'e' + ed : (s.album ? 'n' + norm(s.album) : 'm' + s.recording_msid);
      const d = discos.get(k) || { clau: k, edicio_id: ed, ...(ed ? eds.get(ed) : { titol: s.album || s.pista, art: s.artista }), scr: [] };
      d.scr.push(s); discos.set(k, d);
    }
    c.discos = [...discos.values()];
    // La part que ha sonat d'una caixa (6-11, The Italian Chronicles): el nom i la durada de la part, no els de la caixa
    // sencera. Dos volums seguits a la mateixa targeta fan una sola línia, «Vol. 1 + Vol. 2», amb la suma de durades.
    // Camps: Escolta.part_id → Part.nom, Part.numero, Part.durada. Sense durada en alguna part, no se n'ensenya cap.
    for (const d of c.discos) {
      if (!d.edicio_id) continue;
      const ps = [...new Map(d.scr.map(s => partDe.get(s.escolta_id)).filter(Boolean).map(p => [p.id, p])).values()].sort((a, b) => a.numero - b.numero);
      if (!ps.length) continue;
      d.parts = ps;
      d.partNom = ps.map(p => p.nom || 'Part ' + p.numero).join(' + ');
      d.min = ps.every(p => p.durada) ? ps.reduce((x, p) => x + p.durada, 0) : null;
      d.durada_total = null;
    }
    // Cada disc, el seu estat (ACT-528). Dins d'una sessió que encara sona, un disc es pot contestar quan fa 5 minuts que
    // ha acabat la seva última pista (listened_at + duration_ms) o quan ja ha començat una pista d'un altre disc.
    // Pano envia cada pista al 50 % o als 4 minuts (ACT-529): la següent sempre arriba abans dels 5 minuts.
    // Els 5 minuts es compten fins a la darrera lectura bona (ref), no fins ara (3-11, Porgy and Bess).
    for (const d of c.discos) {
      const fiD = Math.max(...d.scr.map(s => s.t + (s.duration_ms || 0))), iniciDarrera = Math.max(...d.scr.map(s => s.t));
      d.fiMs = fiD;
      d.contestat = d.scr.every(s => s.estat === 'resolt');
      d.llest = c.estat !== 'oberta' || ref - fiD >= ESPERA_DISC || c.scr.some(s => s.t > iniciDarrera && !d.scr.includes(s));
      d.context = d.scr.find(s => s.estat === 'resolt')?.context ?? null;
    }
    c.contextos = [...new Set(c.scr.filter(s => s.estat === 'resolt').map(s => s.context))];
  }
  out.reverse();                                  // la més recent primer
  const triades = estat === 'totes' ? out : out.filter(c => c.estat === (estat === 'resolt' ? 'resolta' : estat));
  return limit ? triades.slice(0, limit) : triades;
}
// La targeta que comença amb aquesta pista (la clau d'una targeta és la seva primera pista), i les que la segueixen.
export const targetesDes = (db, idPista) => targetes(db, { estat: 'totes',
  desDe: un(db, 'SELECT listened_at FROM scrobble WHERE id = ?', [idPista])?.listened_at ?? null });
export const hiHaAbans = (db, iso) => !!un(db, "SELECT 1 AS x FROM scrobble WHERE estat != 'ignorat' AND listened_at < ? LIMIT 1", [iso]);
// La pista contestada o no més antiga que encara espera resposta: d'aquí endavant hi ha totes les targetes pendents.
export const primeraPendent = db => un(db, "SELECT MIN(listened_at) AS m FROM scrobble WHERE estat = 'pendent'")?.m ?? null;
// Una pista que arriba tard a una targeta ja contestada (un mòbil sense cobertura que envia després) hereta la resposta
// de la targeta: la del mateix disc si n'hi ha, i si no, la de la pista contestada més propera. Retorna quantes.
// Una targeta amb respostes diferents per disc és una targeta separada: per això es mira primer el disc.
// Des de la v1.46 (ACT-537, opció B): d'un altre disc només s'hereta una resposta donada a la targeta sencera
// (Scrobble.resposta_de 'targeta' o buit). Un disc que no s'ha contestat i que comparteix sessió amb un disc contestat
// sol no hereta res: es pregunta.
function herencies(db, ara) {
  const out = [], desDe = primeraPendent(db);
  if (!desDe) return out;   // cap pista per contestar: res a heretar (ACT-738: abans es tallava tota la història igualment)
  for (const c of targetes(db, { estat: 'totes', ara, llegit: ara, desDe })) {   // només es crida just després d'una lectura bona
    if (c.estat === 'oberta') continue;
    const deTargeta = c.scr.filter(s => s.estat === 'resolt' && s.resposta_de !== 'disc');
    for (const s of c.scr.filter(x => x.estat === 'pendent')) {
      const d = c.discos.find(x => x.scr.includes(s));
      const mateix = d.scr.filter(x => x.estat === 'resolt');
      const pool = mateix.length ? mateix : deTargeta;
      if (!pool.length) continue;
      const m = pool.reduce((a, b) => Math.abs(b.t - s.t) < Math.abs(a.t - s.t) ? b : a);
      out.push([m.context, m.atencio, m.resposta_de || 'targeta', s.id]);
    }
  }
  return out;
}
export const calHeretar = (db, ara = Date.now()) => herencies(db, ara).length > 0;
// cal (ACT-738): si es passa, s'hi anota des de quan cal tornar a calcular (cal.desDe), per a recalcula.
const anota = (cal, iso) => { if (cal && iso && (!cal.desDe || iso < cal.desDe)) cal.desDe = iso; };
export const heretaRespostes = (ara = Date.now(), cal = null) => db => {
  const h = herencies(db, ara);
  const st = db.prepare("UPDATE scrobble SET context = ?, atencio = ?, resposta_de = ?, estat = 'resolt' WHERE id = ? AND estat = 'pendent'");
  for (const x of h) st.run(x);
  st.free();
  if (h.length) anota(cal, desDePistes(db, h.map(x => x[3])));
  return h.length;
};

// El veredicte de la prova de la safata (ACT-453, ACT-463 i ACT-499): més d'un terç de targetes contestades «No ho sé»,
// o més d'una de cada deu ignorada, en un mes. Es compta per targetes tancades des de l'Arrencada, amb les ignorades
// incloses (aquí sí: són el segon símptoma). Camps: Scrobble.context i Scrobble.estat. Es veu a La Cabina a partir del dia 30.
export function veredicte(db, ara = Date.now()) {
  const ref = finsA(ara, darreraLectura);
  const arr = arrencada(db); if (!arr) return null;
  // El que «Ignora sempre» treu sol no entra al compte: ni obre targetes ni les fa ignorades (ACT-524).
  const isem = ignoraSempre(db), idis = ignoraDiscs(db);
  const scr = files(db, 'SELECT listened_at, duration_ms, estat, context, artista, album, recording_msid FROM scrobble ORDER BY listened_at, id')
    .filter(s => !(s.estat === 'ignorat' && (esIgnoratSempre(isem, s.artista) || esDiscIgnorat(idis, s)))).map(s => ({ ...s, t: ms(s.listened_at) }));
  const tg = []; let cur = null, fi = 0;
  for (const s of scr) { if (!cur || s.t - fi > SILENCI_TARGETA) { cur = []; tg.push(cur); fi = 0; } cur.push(s); fi = Math.max(fi, s.t + (s.duration_ms || 0)); }
  const tancades = tg.filter(c => ref - Math.max(...c.map(s => s.t + (s.duration_ms || 0))) > SILENCI_TARGETA);
  const ignorades = tancades.filter(c => c.every(s => s.estat === 'ignorat')).length;
  const contestades = tancades.filter(c => c.some(s => s.estat === 'resolt'));
  const nose = contestades.filter(c => c.some(s => s.estat === 'resolt' && s.context === 'No ho sé')).length;
  const dies = Math.floor((ara - ms(arr)) / 864e5);
  return { dies, llest: dies >= 30, dataLlesta: new Date(ms(arr) + 30 * 864e5).toISOString(), targetes: tancades.length,
           contestades: contestades.length, nose, ignorades,
           pctNose: contestades.length ? nose / contestades.length : 0, pctIgnorades: tancades.length ? ignorades / tancades.length : 0,
           falla: (contestades.length && nose / contestades.length > 1 / 3) || (tancades.length && ignorades / tancades.length > 0.1) };
}

// Contestar una targeta (o un disc d'una targeta separada): la resposta va a cada pista, i l'escolta es torna a calcular.
// «Casa» + «Dormint» es reescriu a Llit (pregunta 4, v1.10; noms de l'obra XXII).
// de: 'targeta' si es contesta la targeta sencera, 'disc' si es contesta un disc sol (ACT-528, ACT-537).
export const contesta = (ids, context, atencioBoto = null, de = 'targeta') => db => {
  let ctx = context, at = atencioBoto ? (ATENCIONS.find(([b]) => b === atencioBoto)?.[1] || atencioBoto) : atencioDe(context);
  if (ctx === 'Casa' && at === 'Dormir') ctx = 'Llit';
  const desDe = desDePistes(db, ids);   // ACT-738
  const st = db.prepare("UPDATE scrobble SET context = ?, atencio = ?, resposta_de = ?, estat = 'resolt' WHERE id = ? AND estat != 'ignorat'");
  for (const id of ids) st.run([ctx, at, de, id]);
  st.free();
  return { ctx, at, ...recalcula(db, { desDe }) };
};
// «Canvia»: la targeta torna a la safata, sense resposta.
export const reobre = ids => db => {
  const desDe = desDePistes(db, ids);   // ACT-738
  const st = db.prepare("UPDATE scrobble SET context = NULL, atencio = NULL, resposta_de = NULL, estat = 'pendent' WHERE id = ?");
  for (const id of ids) st.run([id]); st.free();
  return recalcula(db, { desDe });
};
// «Ignora sempre» (v1.46, ACT-524): els noms d'artista a meta, clau 'ignora-sempre'. Tot el que arriba amb un artista que
// COMENÇA per un d'aquests noms es marca ignorat sol («Outkast [feat. Killer Mike]» comença per «Outkast»). Camps:
// Scrobble.artista i Scrobble.estat. No compta al veredicte: si comptés, els pòdcasts farien saltar el símptoma.
// Només toca pistes pendents: una de contestada no es desfà. Treure un nom de la llista val per al que arribi després;
// el que ja es va ignorar sol es queda ignorat (decisió de construcció de Claude, per ratificar).
const IGNORA_SEMPRE = 'ignora-sempre';
export const ignoraSempre = db => { try { return JSON.parse(un(db, 'SELECT valor FROM meta WHERE clau = ?', [IGNORA_SEMPRE])?.valor || '[]'); } catch { return []; } };
export const esIgnoratSempre = (llistaNoms, artista) => { const a = norm(artista); return !!a && llistaNoms.some(n => norm(n) && a.startsWith(norm(n))); };
// «Sempre aquest disc» (obra XXIX, ACT-1108 5): els discos nous que no han d'entrar mai, a meta, clau 'ignora-discs': { clau, titol,
// artista }. Casa pel nom de l'àlbum i per l'artista, tots dos (un «Greatest Hits» d'un altre no s'ignora); sense artista, un
// recopilatori de diversos: només el nom. Si el disc entra algun dia a l'arxiu, deixa d'ignorar-se: mana l'edició.
const IGNORA_DISCS = 'ignora-discs', nomNet = s => norm(s) || String(s ?? '').trim().toLowerCase();
const clauDeDisc = s => s.album ? 'a:' + nomNet(s.album) : clauMsid(s.recording_msid);
export const ignoraDiscs = db => { try { return JSON.parse(un(db, 'SELECT valor FROM meta WHERE clau = ?', [IGNORA_DISCS])?.valor || '[]'); } catch { return []; } };
const esDiscIgnorat = (l, s) => l.length > 0 && l.some(x => x.clau === clauDeDisc(s) && (!x.artista || nomNet(s.artista).includes(nomNet(x.artista))));
const desaDiscs = (db, l) => db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [IGNORA_DISCS, JSON.stringify(l)]);
export const afegeixIgnoraDisc = (x, artista = null) => db => {
  const l = ignoraDiscs(db), nou = { clau: clauDeDisc(x), titol: x.album || x.pista, artista };
  if (!l.some(y => y.clau === nou.clau && y.artista === artista)) desaDiscs(db, [...l, nou]);
  return ignora(x.scr)(db);
};
export const treuIgnoraDisc = i => db => desaDiscs(db, ignoraDiscs(db).filter((_, j) => j !== i));
export const aplicaIgnoraSempre = (db, cal = null) => {
  const l = ignoraSempre(db), ld = ignoraDiscs(db); if (!l.length && !ld.length) return 0;
  // «Mana l'arxiu» (obra XXXI, ACT-1118): el que és a l'arxiu no s'ignora mai sol, ni per l'artista ni pel disc. Hi és si el nom ja
  // està confirmat a una edició o, sense confirmar, si el títol i l'artista són els d'un disc de l'arxiu.
  const mapa = mapaEmparellaments(db), cx = contextCandidates(db), rebs = new Set(rebutjats(db)), vist = new Map();
  const aLArxiu = s => { if (edicioDe(mapa, s)) return true; if (!s.album || rebs.has(norm(s.album))) return false;
    const k = s.artista + '|' + s.album; if (!vist.has(k)) { const aid = artistaDe(db, s.artista, cx.idx); vist.set(k, !!aid && candidates(db, { album: s.album, artista: s.artista }, cx).some(c => c.artista_id === aid)); }
    return vist.get(k); };
  let n = 0;
  const st = db.prepare("UPDATE scrobble SET estat = 'ignorat', context = NULL, atencio = NULL WHERE id = ?");
  for (const s of files(db, "SELECT id, artista, album, recording_msid, listened_at FROM scrobble WHERE estat = 'pendent'")) if ((esIgnoratSempre(l, s.artista) || esDiscIgnorat(ld, s)) && !aLArxiu(s)) { st.run([s.id]); n++; anota(cal, s.listened_at); }
  st.free();
  return n;
};
export const afegeixIgnoraSempre = nom => db => {
  const l = ignoraSempre(db), net = String(nom || '').trim(); if (!net) return { n: 0 };
  if (!l.some(x => norm(x) === norm(net))) l.push(net);
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [IGNORA_SEMPRE, JSON.stringify(l)]);
  const cal = {}, n = aplicaIgnoraSempre(db, cal);
  return { n, ...(n ? recalcula(db, { desDe: cal.desDe }) : { escoltes: 0, portades: 0 }) };
};
export const treuIgnoraSempre = nom => db => {
  const l = ignoraSempre(db).filter(x => norm(x) !== norm(nom));
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [IGNORA_SEMPRE, JSON.stringify(l)]);
};

// «Ignora» (ACT-462): un estat del Scrobble, no un esborrat. Rellegir ListenBrainz el reconeix i no torna.
export const ignora = ids => db => {
  const desDe = desDePistes(db, ids);   // ACT-738
  const st = db.prepare("UPDATE scrobble SET estat = 'ignorat', context = NULL, atencio = NULL WHERE id = ?");
  for (const id of ids) st.run([id]); st.free();
  return recalcula(db, { desDe });
};

// ───────── el disc nou (§8.7 bis, ACT-457, ACT-458 i ACT-461) ─────────
// Els noms d'àlbum que han sonat i no casen amb res: sense cap edició candidata, o amb «No és cap d'aquestes».
// infoMB: Map de release_mbid → { titol, pistes, minuts } que porta qui crida (es consulta, no es desa).
export function discosNous(db, infoMB = new Map()) {
  const mapa = mapaEmparellaments(db), rebs = new Set(rebutjats(db)), forcats = new Set(esUnDisc(db)), enLlista = pistesDeLlista(db);
  const scr = files(db, `SELECT id, listened_at, artista, pista, album, duration_ms, recording_msid, release_mbid FROM scrobble
                         WHERE ${SENSE_ESCOLTA} ORDER BY listened_at`);
  const per = new Map();
  for (const s of scr) {
    if (edicioDe(mapa, s)) continue;
    const k = s.album ? norm(s.album) : clauMsid(s.recording_msid);
    const x = per.get(k) || { clau: k, album: s.album, artista: s.artista, pista: s.pista, recording_msid: s.recording_msid,
                              pistes: new Map(), mbids: new Map(), scr: [], primera: s.listened_at, darrera: s.listened_at, hores: [] };
    if (!x.pistes.has(s.recording_msid) || !x.pistes.get(s.recording_msid)) x.pistes.set(s.recording_msid, s.duration_ms || 0);
    if (s.release_mbid) x.mbids.set(s.release_mbid, (x.mbids.get(s.release_mbid) || 0) + 1);
    x.scr.push(s.id); x.darrera = s.listened_at; x.hores.push(s.listened_at); per.set(k, x);
  }
  const nous = [], soltes = [], cx = per.size ? contextCandidates(db) : null;
  for (const x of per.values()) {
    if (!rebs.has(x.clau) && candidates(db, { album: x.album, artista: x.artista, perArtista: caraDeDisc(x, forcats, enLlista) }, cx).length) continue;   // espera la pregunta 2
    const mbid = [...x.mbids.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    const mb = mbid ? infoMB.get(mbid) : null;
    // El nombre de pistes de MusicBrainz només es creu si el seu títol és el release_name (ACT-461): si no, el mapeig
    // ha lligat una cançó solta al seu single.
    const mbBo = mb && x.album && norm(mb.titol) === norm(x.album);
    const durs = [...x.pistes.values()];
    const totes = mbBo && mb.pistes && x.pistes.size >= mb.pistes;
    const sonat = durs.reduce((a, b) => a + b, 0);
    const neix = totes || caraDeDisc(x, forcats, enLlista);
    // La durada proposada (ACT-457): la de MusicBrainz si l'escolta ve identificada; si no, la suma del que ha sonat,
    // sense la pista que dura com totes les altres juntes (l'alarma de resolucio-durades).
    let suma = sonat;
    const gran = Math.max(0, ...durs);
    if (durs.length > 2 && Math.abs(gran - (sonat - gran)) <= Math.max(60e3, 0.05 * gran)) suma = sonat - gran;
    const prop = mbBo && mb.minuts ? { minuts: mb.minuts, font: 'segons MusicBrainz' } : { minuts: Math.max(1, Math.round(suma / MIN)), font: 'el que ha sonat' };
    // Obra XXXII (canvia l'ACT-777): una òpera entra sencera, sense Parts; els seus actes són trams (Edició.trams, trams.js).
    if (mbBo && mb.trams?.length) prop.trams = mb.trams;
    (neix ? nous : soltes).push({ ...x, n: x.pistes.size, mbid, proposta: prop });
  }
  return { nous, soltes };
}
// «És un disc» (ACT-461): una cançó solta que Ricard declara disc. Es recorda a meta, amb la seva clau.
const FORCATS = 'es-un-disc';
const esUnDisc = db => { try { return JSON.parse(un(db, 'SELECT valor FROM meta WHERE clau = ?', [FORCATS])?.valor || '[]'); } catch { return []; } };
export const declaraDisc = clau => db => {
  const l = esUnDisc(db); if (!l.includes(clau)) l.push(clau);
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [FORCATS, JSON.stringify(l)]);
};
// Crear la fitxa del disc nou. Per defecte només entra a l'arxiu i a l'Historial (ACT-458); la rotació i els preferents
// són dues opcions a part. Cap disc entra sense durada (§2). El nom de l'àlbum queda com a emparellament confirmat.
export const creaDiscNou = ({ album, artista, recording_msid, minuts, canal, rotacio = false, trams = null }) => db => {
  if (!(minuts > 0)) throw new Error('Cap disc entra sense durada.');
  // ACT-738: des de quan tornar a calcular: la primera pista d'aquest nom, que encara no té escolta.
  const k = album ? norm(album) : null;
  const desDe = files(db, `SELECT listened_at, album, recording_msid FROM scrobble WHERE ${SENSE_ESCOLTA} ORDER BY listened_at`)
    .find(s => k ? norm(s.album) === k : s.recording_msid === recording_msid)?.listened_at ?? null;
  const n = norm(artista);
  let a = files(db, 'SELECT id, nom_canonic, variants FROM artista').find(x => norm(x.nom_canonic) === n || llista(x.variants).some(v => norm(v) === n));
  if (!a) { db.run('INSERT INTO artista (nom_canonic) VALUES (?)', [String(artista || 'Desconegut').trim()]); a = { id: un(db, 'SELECT last_insert_rowid() AS id').id }; }
  db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [String(album || 'Sense títol').trim(), a.id]);
  const albumId = un(db, 'SELECT last_insert_rowid() AS id').id;
  const ara = new Date().toISOString();
  // ACT-856 (a): si entra a la rotació des de la safata, l'ordre és el de la seva escolta, no el de contestar ('' = que l'ordeni l'escolta).
  db.run(`INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments, data_referencia_rotacio, data_ordre_rotacio, trams, lot_carrega, formats)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'SAFATA', '["streaming"]')`, [albumId, minuts, rotacio ? 1 : 0, canal, JSON.stringify([album ? album : clauMsid(recording_msid)]), rotacio ? ara : null, rotacio ? '' : null, trams?.length ? JSON.stringify(trams) : null]);   // obra IX b (ACT-952)
  const id = un(db, 'SELECT last_insert_rowid() AS id').id;
  if (rotacio) esborraProperSiEsAquest(db, id);
  if (desDe) recalcula(db, { desDe });
  return { id, artista_id: a.id };
};

// ───────── les preguntes 7, 8 i 9 (§8.10, ACT-464 i ACT-465) ─────────
// La moneda (v1.18): escoltes d'Efectes plens que arriben al llindar, dins d'una finestra de sis mesos i des de la Data de
// referència de rotació. Només les de targetes contestades: una de pendent pot ser de dormir. Les de part no són de l'edició.
const SIS_MESOS = 182 * 864e5, UN_MES = 30 * 864e5;
export const ESCOLTES_ENTRAR = 5;   // ACT-764: l'oferta d'entrar, de 3 a 5 escoltes (Ricard: 3 «és massa poc»)
export function preguntesRotacio(db, ara = Date.now()) {
  const arr = arrencada(db); if (!arr) return [];
  const desDe = new Date(ara - SIS_MESOS).toISOString();
  // ACT-738: les edicions que poden tenir pregunta: les de la rotació (8 i 9) i les que tenen alguna escolta dins dels sis
  // mesos (7, que en demana cinc des de la ACT-764). Abans, totes. Mateix resultat.
  const eds = files(db, `SELECT e.id, e.rotacio_actual, e.data_referencia_rotacio AS ref, a.titol, ar.nom_canonic AS art, e.durada_total, e.portada,
                                (SELECT COUNT(*) FROM part p WHERE p.edicio_id = e.id) AS n_parts
                         FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
                         WHERE e.rotacio_actual = 1 OR e.id IN (SELECT edicio_id FROM escolta WHERE data_hora >= ?)`, [desDe]);
  // Una moneda per escolta sencera que compta i que té algun tros d'Efectes plens (ACT-585; decisió de construcció de
  // Claude, per ratificar). Els contextos de la pregunta 8 són els dels seus trossos d'Efectes plens.
  const esc = [...files(db, `SELECT s.edicio_id, (SELECT y.data_hora FROM escolta y WHERE y.id = COALESCE(s.unio, s.id)) AS data_hora, GROUP_CONCAT(s.context, '|') AS contextos FROM escolta s
                         WHERE s.part_id IS NULL AND s.atencio = 'Efectes plens' AND s.data_hora >= ? AND ${SQL_COMPTA}
                         GROUP BY COALESCE(s.unio, s.id)`, [desDe])]
    .map(x => ({ ...x, contextos: String(x.contextos || '').split('|') }));
  const darrera = new Map(files(db, `SELECT s.edicio_id, MAX(s.data_hora) AS d FROM escolta s WHERE ${SQL_COMPTA} GROUP BY s.edicio_id`).map(r => [r.edicio_id, r.d]));
  const out = [];
  for (const e of eds) {
    const meves = esc.filter(x => x.edicio_id === e.id && (!e.ref || x.data_hora > e.ref));
    if (!e.rotacio_actual && meves.length >= ESCOLTES_ENTRAR) out.push({ q: 7, ...e });
    else if (e.rotacio_actual && !e.n_parts && meves.length >= 5 && meves.some(x => x.contextos.some(c => FORT.has(c)))) out.push({ q: 8, ...e });
    else if (e.rotacio_actual) {
      const base = [darrera.get(e.id), arr].filter(Boolean).sort().pop();
      if (ara - ms(base) >= UN_MES && (!e.ref || ara - ms(e.ref) >= UN_MES)) out.push({ q: 9, ...e });
    }
  }
  return out;
}
// Les respostes. A la 7, el sí i el no reescriuen la data (ACT-764: entrar també, perquè «ja el dones per estudiat?» no
// surti el mateix dia amb les mateixes cinc escoltes); a la 8 i a la 9, qualsevol resposta (§8.10).
// ACT-856 (a): entrar des de la safata compta l'hora de l'última escolta, no la de contestar.
export const respon7 = (id, si) => db => si ? (db.run(`UPDATE edicio SET rotacio_actual = 1, data_referencia_rotacio = ?,
                                            data_ordre_rotacio = COALESCE((SELECT MAX(data_hora) FROM escolta WHERE edicio_id = edicio.id), '') WHERE id = ?`, [new Date().toISOString(), id]), esborraProperSiEsAquest(db, id))
                                          : db.run('UPDATE edicio SET data_referencia_rotacio = ? WHERE id = ?', [new Date().toISOString(), id]);
export const tocaReferencia = id => db => db.run('UPDATE edicio SET data_referencia_rotacio = ? WHERE id = ?', [new Date().toISOString(), id]);

// ═════════ Pas tres: la bústia de Bandcamp (bloc 3.5, §3.1) ═════════
// Els discos de Bandcamp sense codi: «E<edició>» o «P<part>» per a cada part d'una caixa. Una línia per disc, sense
// claudàtors (ACT-297), i res més: la tasca de nit llegeix només això (ACT-468, condició de Ricard).
export function pendentsBandcamp(db) {
  const eds = files(db, `SELECT e.id, a.titol, ar.nom_canonic AS art, e.nom_edicio, e.codi_bandcamp,
                                (SELECT COUNT(*) FROM part p WHERE p.edicio_id = e.id) AS n_parts
                         FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
                         WHERE e.app_escolta = 'bandcamp' ORDER BY e.id`);
  const out = [];
  for (const e of eds) {
    if (!e.n_parts) { if (!e.codi_bandcamp) out.push({ clau: 'E' + e.id, art: e.art, titol: e.titol + (e.nom_edicio ? ' (' + e.nom_edicio + ')' : '') }); continue; }
    for (const p of files(db, 'SELECT id, numero, nom FROM part WHERE edicio_id = ? AND codi_bandcamp IS NULL ORDER BY numero', [e.id]))
      out.push({ clau: 'P' + p.id, art: e.art, titol: e.titol + ' — ' + (p.nom || 'part ' + p.numero) });
  }
  return out;
}
const net = s => String(s || '').replace(/[|\r\n]+/g, ' ').trim();
export const textPendents = l => l.map(x => `${x.clau} | ${net(x.art)} | ${net(x.titol)}`).join('\n') + (l.length ? '\n' : '');
// Les files del full: si n'hi ha dues per al mateix disc, mana la més recent (ACT-294). Mai trepitja un codi que ja hi és.
export const aplicaCodis = files_ => db => {
  const darrera = new Map();
  for (const f of files_) { if (!/^\d{4,}$/.test(f.codi) || !/^[EP]\d+$/.test(f.clau)) continue;
    const ja = darrera.get(f.clau); if (!ja || f.data >= ja.data) darrera.set(f.clau, f); }
  const fets = [];
  for (const [clau, f] of darrera) {
    const [t, id] = [clau[0], +clau.slice(1)];
    if (t === 'E') db.run('UPDATE edicio SET codi_bandcamp = ? WHERE id = ? AND codi_bandcamp IS NULL', [f.codi, id]);
    else db.run('UPDATE part SET codi_bandcamp = ? WHERE id = ? AND codi_bandcamp IS NULL', [f.codi, id]);
    if (db.getRowsModified()) fets.push(clau);
  }
  return fets;
};

// ═════════ «Canvia l'edició» (ACT-308, ACT-466 i ACT-467) ═════════
// Les edicions del mateix àlbum, per triar-ne una altra.
export const altresEdicions = (db, id) => files(db, `SELECT x.id, x.nom_edicio, x.durada_total, x.rotacio_actual FROM edicio x
  WHERE x.album_id = (SELECT album_id FROM edicio WHERE id = ?) AND x.id != ? ORDER BY x.id`, [id, id]);
// Si l'edició ja té alguna cosa que es podria moure: escoltes, emparellaments o nota.
export function teRastre(db, id) {
  const e = un(db, 'SELECT emparellaments FROM edicio WHERE id = ?', [id]);
  return !!(llista(e?.emparellaments).length || un(db, 'SELECT 1 AS x FROM escolta WHERE edicio_id = ? LIMIT 1', [id]) || un(db, 'SELECT 1 AS x FROM puntuacio WHERE edicio_id = ? LIMIT 1', [id]));
}
// «Una altra edició»: una edició nova del mateix àlbum, que com tot disc demana durada (§2).
export const creaEdicio = (deId, { nom, minuts, canal }) => db => {
  if (!(minuts > 0)) throw new Error('Cap disc entra sense durada.');
  const e = un(db, 'SELECT album_id, app_escolta FROM edicio WHERE id = ?', [deId]);
  db.run(`INSERT INTO edicio (album_id, nom_edicio, durada_total, app_escolta, lot_carrega) VALUES (?, ?, ?, ?, 'CANVIA-EDICIO')`,
    [e.album_id, nom || null, minuts, canal || e.app_escolta]);
  return un(db, 'SELECT last_insert_rowid() AS id').id;
};
// La mateixa operació per les dues portes (ACT-466). correccio = «sí, les escoltes d'abans eren d'aquesta»: es mouen els
// emparellaments recordats —i amb ells les escoltes, que se'n calculen— i la nota. Sense correcció, només canvia quina
// edició és en rotació. En tots dos casos la rotació passa a la nova si la vella hi era.
export const canviaEdicio = ({ de, a, correccio }) => db => {
  const desDe = desDeEdicions(db, [de, a]);   // ACT-738: abans de moure res, les pistes de les dues edicions
  if (correccio) {
    const v = un(db, 'SELECT emparellaments FROM edicio WHERE id = ?', [de]), n = un(db, 'SELECT emparellaments FROM edicio WHERE id = ?', [a]);
    const junts = [...llista(n?.emparellaments)];
    for (const x of llista(v?.emparellaments)) if (!junts.some(y => norm(y) === norm(x))) junts.push(x);
    db.run('UPDATE edicio SET emparellaments = ? WHERE id = ?', [junts.length ? JSON.stringify(junts) : null, a]);
    db.run('UPDATE edicio SET emparellaments = NULL WHERE id = ?', [de]);
    db.run('UPDATE puntuacio SET edicio_id = ? WHERE edicio_id = ?', [a, de]);
    db.run(`UPDATE edicio SET data_darrera_pregunta_puntuacio = COALESCE(data_darrera_pregunta_puntuacio,
              (SELECT data_darrera_pregunta_puntuacio FROM edicio WHERE id = ?)) WHERE id = ?`, [de, a]);
    // les escoltes físiques, sense scrobble, es mouen a mà; les altres es tornen a calcular
    db.run(`UPDATE escolta SET edicio_id = ? WHERE edicio_id = ? AND ${SQL_A_MA}`, [a, de]);   // ACT-837: les apuntades a mà (Escolta.origen), no «sense pistes»
  }
  const v = un(db, 'SELECT rotacio_actual, data_referencia_rotacio, darrera_obertura, data_ordre_rotacio FROM edicio WHERE id = ?', [de]);
  if (v?.rotacio_actual) {
    db.run('UPDATE edicio SET rotacio_actual = 0 WHERE id = ?', [de]);
    db.run('UPDATE edicio SET rotacio_actual = 1, data_referencia_rotacio = ?, darrera_obertura = COALESCE(darrera_obertura, ?), data_ordre_rotacio = COALESCE(?, data_ordre_rotacio) WHERE id = ?',
      [v.data_referencia_rotacio || new Date().toISOString(), v.darrera_obertura, v.data_ordre_rotacio, a]);
  }
  return desDe ? recalcula(db, { desDe }) : { escoltes: 0, portades: 0 };
};
