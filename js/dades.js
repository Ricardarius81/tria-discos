// Les dades del Faristol, llegides i escrites sobre l'arxiu (tram 3, bloc 3.1).
// Aquí no hi ha pantalla: només el que es pregunta a l'arxiu i el que s'hi escriu.
// Cada escriptura és una funció (db) => … que la pantalla passa a arxiu.canvia().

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
const json = v => (v && v.length ? JSON.stringify(v) : null);
const ara = () => new Date().toISOString();
import * as PP from './partspistes.js?v=1';   // obra IX b
import * as AB from './abast.js?v=1';   // obra XVI (ACT-1058): un sol abast
import * as T from './tags.js?v=1';
import { SQL_COMPTA, esborraProperSiEsAquest } from './escoltes.js?v=16';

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
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

// La puntuació (§5.1): de 5 a 0. «Sense puntuar» no és un valor: és no tenir-ne.
export const ESCALA = [['Mític', 5], ['Discàs', 4], ['Bo', 3], ['Normal', 2], ['Fluix', 1], ['Ignorar', 0]];
export const FISICS = ['CD', 'CD 5.1', 'SACD', 'vinil', 'DVD/Blu-ray'];   // obra IX b (§8.3, ACT-952): els formats que són un objecte a Lleida

// ───────── Discos en Rotació ─────────
// Una edició és a la rotació si té Rotació actual. Si té parts i cap no és viva, la caixa espera (§7.1, v1.33).
// L'ordre (§7.7, v1.37, opció C): el més recent entre l'últim «Escoltar ara», l'última escolta real, l'última pista
// que ha sonat (3-11, opció B) i el dia que va entrar a la rotació. Si empaten —la llavor va entrar tota alhora—, l'ordre de càrrega (ACT-356).
export function rotacio(db) {
  return carrega(db, 'e.rotacio_actual = 1').sort((x, y) => (y.clau.localeCompare(x.clau)) || (x.id - y.id));
}
// La fitxa d'una edició, sigui o no a la rotació: és la que es pinta després de treure-la (pregunta 11).
export const fitxa = (db, id) => carrega(db, 'e.id = ?', [id])[0] || null;
function carrega(db, on, params = []) {
  const eds = files(db, `
    SELECT e.id, e.album_id, e.nom_edicio, e.durada_total, e.rotacio_actual, e.app_escolta, e.codi_bandcamp, e.enllac_bandcamp, e.formats, e.tags,
           e.darrera_obertura, e.data_referencia_rotacio, e.data_ordre_rotacio, e.portada, e.portada_origen, e.data_darrera_pregunta_puntuacio, e.per_afinar, e.trams,
           a.titol, a.artista_id, a.tags AS album_tags, a.conjunt, a.posicio, ar.nom_canonic AS art,
           a.generes, a.llenguatge, a.formacio, a.instrument_solista, a.subgeneres,
           (SELECT COUNT(*) FROM edicio x WHERE x.album_id = e.album_id) AS n_edicions,
           (SELECT MAX(s.data_hora) FROM escolta s WHERE s.edicio_id = e.id AND ${SQL_COMPTA}) AS darrera_escolta,
           MAX(COALESCE((SELECT MAX(p.listened_at) FROM scrobble p JOIN escolta x ON x.id = p.escolta_id WHERE x.edicio_id = e.id), ''),
               COALESCE(e.darrer_scrobble, '')) AS darrer_scrobble   -- ACT-841 (4): també la desada a la fitxa (resums.js)
    FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
    WHERE ${on}`, params);
  for (const e of eds) {
    e.parts = files(db, 'SELECT id, numero, nom, durada, rotacio_actual, codi_bandcamp, portada, data_darrera_escolta FROM part WHERE edicio_id = ? ORDER BY numero', [e.id]);
    e.viva = e.parts.find(p => p.rotacio_actual) || null;
    // La portada que es pinta (ACT-624): la de la part viva si en té, i si no, la de l'edició. La de l'edició es
    // conserva a part, perquè «Canvia la portada» de l'edició no ha de confondre-la amb la de la part.
    e.portada_edicio = e.portada;
    if (e.viva?.portada) e.portada = e.viva.portada;
    e.esperant = e.parts.length > 0 && !e.viva;
    e.formats = llista(e.formats); e.tags = llista(e.tags); e.album_tags = llista(e.album_tags);
    e.generes = llista(e.generes); e.llenguatge = llista(e.llenguatge); e.formacio = llista(e.formacio);   // ACT-684
    e.subgeneres = llista(e.subgeneres);   // ACT-733
    // L'historial sencer de notes (§5.2): la vigent és l'última.
    e.notes = files(db, 'SELECT id, valor, data FROM puntuacio WHERE edicio_id = ? ORDER BY data, id', [e.id]);
    e.nota = e.notes[e.notes.length - 1] || null;
    e.fisic = e.formats.some(f => FISICS.includes(f));
    e.min = e.viva ? (e.viva.durada || null) : e.durada_total;
    e.bc = e.viva ? e.viva.codi_bandcamp : e.codi_bandcamp;
    e.bce = e.parts.length ? null : (e.enllac_bandcamp || null);   // ACT-767: l'enllaç enganxat, mentre no arriba el codi
    // + l'última pista que ha sonat d'aquesta edició, encara que no arribi al 75 % (opció B de Ricard, 3-11: com el
    // «escoltat recentment» d'Amazon, puja també el que només has començat). Només si el nom ja és emparellat.
    // ACT-856 (a): l'ordre el mouen un toc de ▶, una escolta real i l'entrada a la rotació (Edició.data_ordre_rotacio);
    // mai la data de referència (treure i cancel·lar, «Encara no»), que és de l'oferta d'entrar.
    // Un disc sense data d'ordre (entrat abans de l'estructura 15 per un camí que no la porta) pren la de referència.
    e.clau = [e.darrera_obertura, e.darrera_escolta, e.darrer_scrobble, e.data_ordre_rotacio ?? e.data_referencia_rotacio].filter(Boolean).sort().pop() || '';
    // La línia «Grup» de la fitxa (ACT-449): tots els discos del grup que són a l'arxiu, en el seu ordre, en rotació o no.
    e.discosGrup = e.conjunt ? files(db, 'SELECT id, titol, posicio FROM album WHERE conjunt = ? ORDER BY COALESCE(posicio, 99), id', [e.conjunt]) : [];
  }
  return eds;
}

// Posar en rotació una edició que ja és a l'arxiu (des de l'Historial): té durada per força (ACT-188).
export const posaIdEnRotacio = id => db => {
  const t = ara(); db.run('UPDATE edicio SET rotacio_actual = 1, data_referencia_rotacio = ?, data_ordre_rotacio = ? WHERE id = ?', [t, t, id]);
  esborraProperSiEsAquest(db, id); // ACT-619
};

export function edicio(db, id) {
  return rotacio(db).find(e => e.id === id) || null;
}

// ───────── Artistes Preferents ─────────
export function preferents(db) {
  const ps = files(db, `
    SELECT p.id, p.ordre, ar.proper_titol, ar.id AS artista_id, ar.nom_canonic AS nom, ar.retrat, ar.retrat_origen, ar.variants
    FROM preferent p JOIN artista ar ON ar.id = p.artista_id ORDER BY p.ordre, p.id`);
  const rot = rotacio(db);
  // Obra IX b (ACT-959): el disc d'una col·laboració on és membre també és «el seu» en rotació (Artista.membres).
  // Obra XVI (ACT-1058): l'abast sencer (Persona i col·laboracions), i el proper llegit per l'abast, amb la fitxa on viu.
  const t = AB.taula(db);
  for (const p of ps) { const ids = new Set(AB.abast(db, p.artista_id, t)); p.rot = rot.find(e => e.artista_id === p.artista_id) || rot.find(e => ids.has(e.artista_id)) || null;
    const prs = AB.propersDelAbast(db, p.artista_id, t), pr = prs[0];   // obra XVII (ACT-1062 1): el de la seva fitxa i «+N»
    p.proper_titol = pr?.proper_titol || null; p.proper_art = pr?.nom || null; p.proper_aid = pr?.aid ?? null; p.propers_n = prs.length; }
  return ps;
}

// D'on compten el disc anterior i el següent d'un preferent (ACT-626, ACT-648, ACT-649). L'abast és el de la F4-22:
// l'artista i les fitxes que comparteixen Persona amb ell. Per ordre: els discos en rotació (si n'hi ha més d'un, la
// pantalla pregunta «Des de quin?»), si no el proper, si no l'última Escolta d'una edició seva que no espera a la safata
// (una escolta amb alguna pista pendent encara no està resolta; les cançons de les llistes no fan escolta, ACT-640).
// Cada disc porta els noms de l'artista (nom canònic i variants, normalitzats) per reconèixer-lo a fora.
export function partidesVei(db, preferentId) {
  const p = un(db, `SELECT pr.id, ar.proper_titol, ar.id AS artista_id, ar.nom_canonic AS nom, COALESCE(ar.persona, ar.nom_canonic) AS pers
                    FROM preferent pr JOIN artista ar ON ar.id = pr.artista_id WHERE pr.id = ?`, [preferentId]);
  if (!p) return null;
  const dins = new Set(AB.abast(db, p.artista_id));   // obra XVI (ACT-1058): l'abast sencer
  const abast = files(db, 'SELECT id, nom_canonic, variants FROM artista').filter(a => dins.has(Number(a.id)));
  const nomsDe = id => { const a = abast.find(x => x.id === id); return new Set([a?.nom_canonic, ...llista(a?.variants)].map(norm).filter(Boolean)); };
  const ids = new Set(abast.map(a => a.id));
  p.proper_titol = AB.properDelAbast(db, p.artista_id)?.proper_titol || null;   // obra XVI b: el proper, per l'abast
  const base = { preferent: p.id, art: p.nom, noms: nomsDe(p.artista_id), proper: p.proper_titol || null };
  const rot = rotacio(db).filter(e => ids.has(e.artista_id)).map(e => ({ titol: e.titol, art: e.art, noms: nomsDe(e.artista_id) }));
  if (rot.length) return { ...base, de: 'rotacio', discos: rot };
  if (p.proper_titol) return { ...base, de: 'proper', discos: [{ titol: p.proper_titol, art: p.nom, noms: base.noms }] };
  const e = un(db, `SELECT a.titol, ar.id AS artista_id, ar.nom_canonic AS art FROM escolta s
                    JOIN edicio e ON e.id = s.edicio_id JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
                    WHERE ar.id IN (${[...ids].map(Number).join(',')})
                      AND NOT EXISTS (SELECT 1 FROM scrobble x WHERE x.escolta_id = s.id AND x.estat = 'pendent')
                    ORDER BY s.data_hora DESC, s.id DESC LIMIT 1`);
  if (e) return { ...base, de: 'escolta', discos: [{ titol: e.titol, art: e.art, noms: nomsDe(e.artista_id) }] };
  return { ...base, de: null, discos: [] };
}

// Els artistes que compten com a preferents: els de la llista i les fitxes que comparteixen Persona amb algun d'ells
// (l'abast del §7.7, F4-22). Així The Inward Circles compta com a Richard Skelton. Per al marc daurat de la rotació (31-10).
export function artistesPreferents(db) {
  return AB.artistesPreferents(db);   // obra XVI (ACT-1058): l'abast sencer, també les col·laboracions
}

// El canal que la màquina proposa per a un disc nou: el del darrer disc del mateix artista, o Amazon (ACT-349).
export function canalPerDefecte(db, artistaId) {
  if (!artistaId) return 'amazon';
  const r = un(db, `SELECT e.app_escolta FROM edicio e JOIN album a ON a.id = e.album_id
                    WHERE a.artista_id = ? AND e.app_escolta IS NOT NULL ORDER BY e.id DESC LIMIT 1`, [artistaId]);
  return r?.app_escolta || 'amazon';
}

// Busca un artista pel nom o per una variant d'escriptura. No en crea cap.
// ACT-738: un índex dels noms, recordat mentre l'arxiu no canvia (abans, cada nom recorria tots els artistes). El mateix
// resultat: el primer artista, per ordre de la taula, amb aquest nom canònic o aquesta variant.
export function trobaArtista(db, nom) {
  const n = norm(nom);
  if (!n) return null;
  const idx = memo(db, 'artistes', () => {
    const m = new Map();
    for (const a of files(db, 'SELECT id, nom_canonic, variants FROM artista'))
      for (const v of [a.nom_canonic, ...llista(a.variants)]) { const k = norm(v); if (k && !m.has(k)) m.set(k, a); }
    return m;
  });
  const a = idx.get(n);
  return a ? { ...a } : null;
}

// Si el disc ja té fitxa a l'arxiu (mateix artista i títol), la seva edició. Llavors no cal tornar a escriure la durada.
export function trobaEdicio(db, art, tit) {
  const a = trobaArtista(db, art); if (!a) return null;
  const al = files(db, 'SELECT id, titol FROM album WHERE artista_id = ?', [a.id]).find(x => norm(x.titol) === norm(tit));
  return al ? un(db, 'SELECT id, durada_total FROM edicio WHERE album_id = ? ORDER BY id DESC LIMIT 1', [al.id]) : null;
}

// ───────── escriptures ─────────
// Totes reben db i el que calgui, i no pinten res.

// «Escoltar ara»: queda la data, que mou el disc al capdavant (opció C). No és una escolta: l'escolta la porta ListenBrainz.
export const obre = id => db => db.run('UPDATE edicio SET darrera_obertura = ? WHERE id = ?', [ara(), id]);

// Corregir la durada: de la part viva si n'hi ha, si no de l'edició. Mai buida (ACT-188).
export const canviaDurada = (id, min, partId) => db => partId
  ? db.run('UPDATE part SET durada = ? WHERE id = ?', [min, partId])
  : db.run('UPDATE edicio SET durada_total = ? WHERE id = ?', [min, id]);
export const canviaCanal = (id, canal) => db => db.run('UPDATE edicio SET app_escolta = ? WHERE id = ?', [canal, id]);

// La fitxa d'un grup (2-11, proposta de Ricard): tots els discos del grup que són a l'arxiu, en el seu ordre, en rotació o no.
// Per a cada àlbum, l'edició que es pinta és la que és en rotació, i si no, la més recent.
export function grup(db, conjunt) {
  return files(db, 'SELECT id, posicio FROM album WHERE conjunt = ? ORDER BY COALESCE(posicio, 99), id', [conjunt]).map(a => {
    const e = un(db, 'SELECT id FROM edicio WHERE album_id = ? ORDER BY rotacio_actual DESC, id DESC LIMIT 1', [a.id]);
    return e ? fitxa(db, e.id) : null;
  }).filter(Boolean);
}

// El nom d'un grup posat per Ricard (v1.46, ACT-520 i ACT-521). Àlbum.Conjunt identifica el grup i el títol curt
// es calcula amb ell, així que no es toca: el nom que posa Ricard viu a meta, clau 'noms-grups', com { conjunt: nom }.
// Si hi és, surt en lloc del títol automàtic a Discos en Rotació, a l'Historial i a la fitxa. Buit = el de la màquina.
const NOMS_GRUPS = 'noms-grups';
export const nomsGrups = db => { try { return JSON.parse(un(db, 'SELECT valor FROM meta WHERE clau = ?', [NOMS_GRUPS])?.valor || '{}'); } catch { return {}; } };
export const posaNomGrup = (conjunt, nom) => db => {
  const m = nomsGrups(db), net = String(nom || '').trim();
  if (net) m[conjunt] = net; else delete m[conjunt];
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [NOMS_GRUPS, JSON.stringify(m)]);
  return net || null;
};

// Els canals escrits a mà (v1.35, «Altre»): entren a la llista i la propera vegada surten com a opció.
// Viuen a meta, clau 'canals-propis' (camp de la construcció, per ratificar), i viatgen amb l'arxiu.
// A Edició.App d'escolta s'hi escriu 'propi:<nom>'. No tenen adreça: el ▶ no pot obrir res.
const CANALS_PROPIS = 'canals-propis';
export const canalsPropis = db => llista(un(db, 'SELECT valor FROM meta WHERE clau = ?', [CANALS_PROPIS])?.valor);
export const afegeixCanalPropi = nom => db => {
  const l = canalsPropis(db);
  if (!l.some(x => norm(x) === norm(nom))) l.push(nom);
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [CANALS_PROPIS, JSON.stringify(l)]);
  return 'propi:' + l.find(x => norm(x) === norm(nom));
};

// Treure una edició sencera de la rotació (amb totes les seves parts). La sortida, a mà o per les preguntes 8 i 9,
// reescriu la Data de referència de rotació (v1.18, ACT-763): les escoltes velles ja no tornen a oferir d'entrar.
export const treu = id => db => {
  db.run('UPDATE edicio SET rotacio_actual = 0, data_referencia_rotacio = ? WHERE id = ?', [ara(), id]);
  db.run('UPDATE part SET rotacio_actual = 0 WHERE edicio_id = ?', [id]);
};

// La part viva surt i la caixa es queda esperant.
export const deixaEsperant = id => db => db.run('UPDATE part SET rotacio_actual = 0 WHERE edicio_id = ?', [id]);

// Posa viva una part concreta de la caixa (la següent, o qualsevol amb «Reprèn»).
export const posaPart = (id, numero) => db => {
  db.run('UPDATE part SET rotacio_actual = 0 WHERE edicio_id = ?', [id]);
  db.run('UPDATE part SET rotacio_actual = 1 WHERE edicio_id = ? AND numero = ?', [id, numero]);
  // ACT-856 (a): una caixa que ja era en rotació no es mou; si hi entra, sí.
  db.run('UPDATE edicio SET data_ordre_rotacio = ? WHERE id = ? AND rotacio_actual = 0', [ara(), id]);
  db.run('UPDATE edicio SET rotacio_actual = 1, data_referencia_rotacio = ? WHERE id = ?', [ara(), id]);
  esborraProperSiEsAquest(db, id); // ACT-619
};

export const puntua = (id, valor) => db => {
  db.run('INSERT INTO puntuacio (edicio_id, valor, data) VALUES (?, ?, ?)', [id, valor, ara()]);
  db.run('UPDATE edicio SET data_darrera_pregunta_puntuacio = ? WHERE id = ?', [ara(), id]);
};
// Canviar la nota des de la fitxa (bloc 3.2 bis, ACT-392 i decisió de Ricard del 31-10, opció A).
// «Substitueix la nota actual» (m'havia equivocat): canvia el valor de l'última fila i en CONSERVA la data,
// perquè l'error es corregeix al moment en què es va cometre i la pregunta 13 segueix comptant des d'aquell judici.
// «Afegeix una nota nova» és puntua(): una fila nova amb la data d'avui. «Posa-li nota», quan no n'hi ha cap, també.
export const substitueixNota = (id, valor) => db => {
  const u = un(db, 'SELECT id FROM puntuacio WHERE edicio_id = ? ORDER BY data DESC, id DESC LIMIT 1', [id]);
  if (u) db.run('UPDATE puntuacio SET valor = ? WHERE id = ?', [valor, u.id]);
  else puntua(id, valor)(db);
};

// Els tags (bloc 3.2 bis): s'escriuen les dues llistes, la de l'àlbum i la de l'edició (§6.3).
export const desaTags = (edicioId, albumId, { album, edicio }) => db => {
  db.run('UPDATE album SET tags = ? WHERE id = ?', [json(album), albumId]);
  db.run('UPDATE edicio SET tags = ? WHERE id = ?', [json(edicio), edicioId]);
};
// Els idiomes que ja fa servir l'arxiu, perquè es puguin tocar sense escriure'ls.
export function idiomesUsats(db) {
  const s = new Set(T.IDIOMES_BASE);
  for (const r of files(db, 'SELECT tags FROM album WHERE tags IS NOT NULL'))
    for (const t of llista(r.tags)) if (t.startsWith(T.IDIOMA.nom + ':')) s.add(t.slice(T.IDIOMA.nom.length + 1).trim());
  return [...s];
}

// «Encara no»: no hi ha nota; queda la data de la pregunta perquè torni més endavant (§5.1, v1.7).
export const encaraNo = id => db => db.run('UPDATE edicio SET data_darrera_pregunta_puntuacio = ? WHERE id = ?', [ara(), id]);

// Torna a la rotació una edició que s'acaba de treure.
export const tornaARotacio = id => db => db.run('UPDATE edicio SET rotacio_actual = 1 WHERE id = ?', [id]);

// Posar un disc en rotació a mà. Cap disc entra sense durada (ACT-188).
// Si l'àlbum ja existeix per a aquest artista, no se'n fa un de duplicat: torna a entrar la seva edició.
// Retorna el que ha passat, per poder-ho dir.
export const posaEnRotacio = ({ art, tit, min, canal }) => db => {
  let a = trobaArtista(db, art);
  if (!a) { db.run('INSERT INTO artista (nom_canonic) VALUES (?)', [art.trim()]); a = { id: un(db, 'SELECT last_insert_rowid() AS id').id }; }
  const albums = files(db, 'SELECT id, titol FROM album WHERE artista_id = ?', [a.id]).filter(x => norm(x.titol) === norm(tit));
  const fisic = FISICS.includes(canal);
  let res = { nou: true };
  if (albums.length) {
    const e = un(db, 'SELECT id FROM edicio WHERE album_id = ? ORDER BY id DESC LIMIT 1', [albums[0].id]);
    if (e) {
      const t = ara(); db.run('UPDATE edicio SET rotacio_actual = 1, data_referencia_rotacio = ?, data_ordre_rotacio = ? WHERE id = ?', [t, t, e.id]);
      res = { nou: false, id: e.id };
    }
  }
  if (res.nou) {
    let albumId = albums[0]?.id;
    if (!albumId) { db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [tit.trim(), a.id]); albumId = un(db, 'SELECT last_insert_rowid() AS id').id; }
    const t = ara();
    db.run(`INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, formats, data_referencia_rotacio, data_ordre_rotacio, lot_carrega)
            VALUES (?, ?, 1, ?, ?, ?, ?, 'FARISTOL')`, [albumId, min, fisic ? null : canal, fisic ? json([canal]) : json(['streaming']), t, t]);   // obra IX b (ACT-952): «streaming», explícit
    res.id = un(db, 'SELECT last_insert_rowid() AS id').id;
  }
  // El «proper» només s'esborra si el disc que entra és el mateix (ACT-619; abans, qualsevol disc seu).
  esborraProperSiEsAquest(db, res.id);
  return res;
};

// Afegeix un artista a preferents, al capdavant de la llista (ACT de la v1.37, opció A).
export const afegeixPreferent = nom => db => {
  let a = trobaArtista(db, nom);
  if (!a) { db.run('INSERT INTO artista (nom_canonic) VALUES (?)', [nom.trim()]); a = { id: un(db, 'SELECT last_insert_rowid() AS id').id }; }
  if (un(db, 'SELECT id FROM preferent WHERE artista_id = ?', [a.id])) return { jaHiEra: true };
  const min = un(db, 'SELECT MIN(ordre) AS m FROM preferent')?.m ?? 1;
  db.run('INSERT INTO preferent (artista_id, ordre) VALUES (?, ?)', [a.id, min - 1]);
  return { jaHiEra: false };
};
export const afegeixPreferentId = artistaId => db => {
  if (un(db, 'SELECT id FROM preferent WHERE artista_id = ?', [artistaId])) return;
  const min = un(db, 'SELECT MIN(ordre) AS m FROM preferent')?.m ?? 1;
  db.run('INSERT INTO preferent (artista_id, ordre) VALUES (?, ?)', [artistaId, min - 1]);
};
export const treuPreferent = id => db => db.run('DELETE FROM preferent WHERE id = ?', [id]);
export const ordenaPreferents = ids => db => ids.forEach((id, i) => db.run('UPDATE preferent SET ordre = ? WHERE id = ?', [i + 1, id]));
// El proper d'un artista, sigui preferent o no (estructura 16, ACT-914): id és Artista.id. Triar-lo no el fa preferent.
export const posaProper = (artistaId, titol) => db => db.run('UPDATE artista SET proper_titol = ? WHERE id = ?', [String(titol ?? '').trim() || null, artistaId]);

// ───────── portades i retrats (bloc 3.2) ─────────
// edicio.portada: la referència a Cover Art Archive, «release-group/<mbid>» o «release/<mbid>».
// artista.retrat: l'adreça de la miniatura de Wikimedia Commons, o «drive:<id>» si l'ha pujada Ricard.

// Els discos en rotació sense portada que la sonda pot provar. Els rebutjats esperen l'escolta (3.3).
function senseportada(db) {
  return files(db, `SELECT e.id, a.titol, ar.nom_canonic AS art FROM edicio e JOIN album a ON a.id = e.album_id
                    JOIN artista ar ON ar.id = a.artista_id
                    WHERE e.rotacio_actual = 1 AND e.portada IS NULL AND e.portada_origen IS NULL ORDER BY e.id DESC`);
  // Els més nous primer: són els que es miren ara, i si la sonda es talla, que no siguin sempre ells els que esperen.
}
export const discosSensePortada = senseportada;
// Els preferents sense foto que la sonda pot provar.
export function artistesSenseRetrat(db) {
  return files(db, `SELECT ar.id, ar.nom_canonic AS nom FROM preferent p JOIN artista ar ON ar.id = p.artista_id
                    WHERE ar.retrat IS NULL AND ar.retrat_origen IS NULL ORDER BY p.ordre, p.id`);
}
// La sonda només escriu on encara no hi ha res: mai trepitja una imatge que ja hi és, ni un rebuig.
export const posaPortadaSonda = llistaRes => db => llistaRes.forEach(([id, ref]) =>
  db.run("UPDATE edicio SET portada = ?, portada_origen = 'sonda' WHERE id = ? AND portada IS NULL AND portada_origen IS NULL", [ref, id]));
export const posaRetratSonda = llistaRes => db => llistaRes.forEach(([id, url]) =>
  db.run("UPDATE artista SET retrat = ?, retrat_origen = 'sonda' WHERE id = ? AND retrat IS NULL AND retrat_origen IS NULL", [url, id]));
// «No és aquesta»: la imatge marxa i es recorda que no era, perquè la sonda no la torni a posar.
export const rebutjaPortada = id => db => db.run("UPDATE edicio SET portada = NULL, portada_origen = 'rebutjada' WHERE id = ?", [id]);
export const rebutjaRetrat = id => db => db.run("UPDATE artista SET retrat = NULL, retrat_origen = 'rebutjat' WHERE id = ?", [id]);
// La portada que tria o puja Ricard: mana sobre tot, també sobre la de l'escolta (3.3). origen: 'triada' · 'pujada'.
export const posaPortada = (id, ref, origen) => db => db.run('UPDATE edicio SET portada = ?, portada_origen = ? WHERE id = ?', [ref, origen, id]);
// La portada d'una part (ACT-624). Només a mà: triada, pujada o treta.
export const posaPortadaPart = (partId, ref) => db => db.run('UPDATE part SET portada = ? WHERE id = ?', [ref || null, partId]);

// ───────── «Esborra aquest disc» (7-11, cas Savall) ─────────
// Només es pot esborrar un disc que no ha deixat cap rastre. Torna els motius que ho impedeixen (buit: es pot):
// Edició.Rotació actual, una part viva, Escolta.edicio_id (i amb ella els scrobbles), Puntuació, Preferent.proper_edicio_id
// o edicio_actual_id, i Àlbum.Conjunt. Els tags no ho impedeixen.
export function rastre(db, id) {
  const n = (sql, p = [id]) => un(db, sql, p)?.n || 0, m = [];
  const e = un(db, 'SELECT e.rotacio_actual, a.conjunt FROM edicio e JOIN album a ON a.id = e.album_id WHERE e.id = ?', [id]);
  if (!e) return ['no existeix'];
  if (e.rotacio_actual || n('SELECT COUNT(*) AS n FROM part WHERE edicio_id = ? AND rotacio_actual = 1')) m.push('és en rotació');
  const esc = n('SELECT COUNT(*) AS n FROM escolta WHERE edicio_id = ?');
  if (esc) m.push(esc === 1 ? 'té una escolta' : `té ${esc} escoltes`);
  if (n('SELECT COUNT(*) AS n FROM puntuacio WHERE edicio_id = ?')) m.push('té nota');
  if (n('SELECT COUNT(*) AS n FROM preferent WHERE proper_edicio_id = ? OR edicio_actual_id = ?', [id, id])) m.push('és el proper d\'un preferent');
  if (e.conjunt) m.push('és d\'un grup');
  return m;
}
// Esborra l'edició i les seves parts (i amb ella els seus Edició.emparellaments), i l'àlbum si no li queden edicions.
// L'artista es queda: pot ser preferent o tenir altres discos.
export const esborraEdicio = id => db => {
  const motius = rastre(db, id);
  if (motius.length) throw new Error('No es pot esborrar: ' + motius.join(', ') + '.');
  const a = un(db, 'SELECT album_id FROM edicio WHERE id = ?', [id]).album_id;
  db.run('DELETE FROM part WHERE edicio_id = ?', [id]);
  db.run('DELETE FROM edicio WHERE id = ?', [id]);
  if (!un(db, 'SELECT COUNT(*) AS n FROM edicio WHERE album_id = ?', [a]).n) db.run('DELETE FROM album WHERE id = ?', [a]);
};

// ───────── La Prestatgeria · Tots els discos (ACT-622, ACT-636 i ACT-637) ─────────
// Una fila per edició (ACT-637, opció A), amb la seva portada i la seva durada, ordenades per artista (Artista.nom_canonic),
// títol i edició. Sense filtres (ACT-636). La portada d'una caixa és aquí la de la caixa, i només si no
// en té, la de la part viva; a la reixa és al revés (ACT-1139, canvia l'ACT-624 a La Prestatgeria).
// Una consulta sola, sense la fitxa sencera de cada disc: la fitxa es carrega en tocar la fila.
// ACT-738: un sol comparador (localeCompare amb opcions en crea un a cada comparació: deu vegades més lent). Mateix ordre.
const CA = new Intl.Collator('ca', { sensitivity: 'base' });
export function totsElsDiscos(db) {
  return files(db, `
    SELECT e.id, e.album_id, e.nom_edicio, e.durada_total, e.rotacio_actual,
           COALESCE(e.portada, (SELECT p.portada FROM part p WHERE p.edicio_id = e.id AND p.rotacio_actual = 1)) AS portada,
           (SELECT COUNT(*) FROM part p WHERE p.edicio_id = e.id) AS n_parts,
           (SELECT COUNT(*) FROM edicio x WHERE x.album_id = e.album_id) AS n_edicions,
           a.titol, ar.nom_canonic AS art, ar.variants
    FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id`)
    .map(e => ({ ...e, cerca: norm([e.art, ...llista(e.variants), e.titol, e.nom_edicio].join(' ')) }))
    .sort((x, y) => CA.compare(x.art, y.art) || CA.compare(x.titol, y.titol) || x.id - y.id);
}

// ───────── La Prestatgeria · Agrupacions: els grups (§7.5) ─────────
// Tots els grups de l'arxiu (Àlbum.Conjunt amb dos àlbums o més), en rotació o no. L'ordre és el mateix que el de les
// llistes (ACT-635): el que ha sonat o s'ha obert més recentment, primer (decisió de construcció de Claude, per ratificar).
// La portada d'un disc a La Prestatgeria (ACT-1139): la de l'edició, i si no en té, la que es pinta a la reixa.
export const portadaColleccio = d => d.portada_edicio || d.portada;
export function grupsArxiu(db) {
  const noms = files(db, 'SELECT conjunt, COUNT(*) AS n FROM album WHERE conjunt IS NOT NULL GROUP BY conjunt HAVING n > 1').map(r => r.conjunt);
  // ACT-792: per l'última escolta de qualsevol dels seus discos (Escolta.data_hora), no per la Data de referència de rotació
  // (treure un disc del grup ja no el puja). Un grup sense cap escolta va al final, per nom.
  return noms.map(nom => { const m = grup(db, nom); return { nom, membres: m, clau: m.map(x => x.darrera_escolta).filter(Boolean).sort().pop() || '' }; })
    .filter(g => g.membres.length > 1)
    .sort((a, b) => b.clau.localeCompare(a.clau) || a.nom.localeCompare(b.nom, 'ca'));
}
// La foto triada per Ricard entre les candidates ('triat'): mana com la pujada.
export const posaRetrat = (id, ref, origen) => db => db.run('UPDATE artista SET retrat = ?, retrat_origen = ? WHERE id = ?', [ref, origen, id]);
// La foto pujada a mà: mana sobre tot.
export const posaRetratMa = (id, ref) => db => db.run("UPDATE artista SET retrat = ?, retrat_origen = 'ma' WHERE id = ?", [ref, id]);

// ───────── ajust únic: el «car pendent» del 30-10-2026 (decisió de Ricard, opció B) ─────────
// No es recarrega l'arxiu: s'aplica només la diferència amb la llavor del 26-10, i es conserva tot el que s'ha fet a l'app.
// Es marca a meta perquè no es repeteixi mai, ni en aquest mòbil ni en cap altre.
export const AJUST_CP = 'ajust-car-pendent-30-10';
export const ajustFet = db => !!un(db, 'SELECT valor FROM meta WHERE clau = ?', [AJUST_CP]);
export const ajustaCarPendent3010 = db => {
  const fets = [];
  const edicioDe = (art, tit) => { const a = trobaArtista(db, art); if (!a) return null;
    const al = files(db, 'SELECT id, titol FROM album WHERE artista_id = ?', [a.id]).find(x => norm(x.titol) === norm(tit));
    return al ? un(db, 'SELECT id, rotacio_actual FROM edicio WHERE album_id = ? ORDER BY id DESC LIMIT 1', [al.id]) : null; };
  // 1. Les dues notes de prova (Animation i Weasels Ripped My Flesh) eren inventades: fora, i sense data de pregunta.
  //    Al «car pendent» tots dos discos segueixen marcats *R*: si van sortir de la rotació per la prova, hi tornen.
  for (const [art, tit] of [['Jon Anderson', 'Animation'], ['The Mothers of Invention', 'Weasels Ripped My Flesh']]) {
    const e = edicioDe(art, tit); if (!e) { fets.push('no trobat: ' + tit); continue; }
    const n = un(db, 'SELECT COUNT(*) AS n FROM puntuacio WHERE edicio_id = ?', [e.id]).n;
    db.run('DELETE FROM puntuacio WHERE edicio_id = ?', [e.id]);
    db.run('UPDATE edicio SET data_darrera_pregunta_puntuacio = NULL, rotacio_actual = 1 WHERE id = ?', [e.id]);
    fets.push(`${tit}: ${n} nota${n === 1 ? '' : 's'} de prova esborrada${n === 1 ? '' : 's'}${e.rotacio_actual ? '' : ', torna a la rotació'}`);
  }
  // 2. Patience surt de la rotació (al «car pendent» ja no porta *R*). Sense nota: es podrà posar des de la fitxa.
  const pat = edicioDe('Peter Hammill', 'Patience');
  if (pat) { db.run('UPDATE edicio SET rotacio_actual = 0 WHERE id = ?', [pat.id]); fets.push('Patience surt de la rotació'); }
  // 3. Entren cinc discos, en l'ordre del «car pendent»: l'últim anotat queda primer. Canal: Amazon Music per a tots
  //    (la regla de la llavor; The Love Songs l'hereta de Patience). Steve Roach & Serena Gabriel, artista apart i sense Persona.
  const nous = [['Steve Roach & Serena Gabriel', 'Temple of the Melting Dawn', 71], ['William Basinski', 'Passing the Cup of Sorrows', 37],
                ['The Avalanches', 'No Bad Memories', 52], ['Tom Petty', 'Full Moon Fever', 40], ['Peter Hammill', 'The Love Songs', 43]];
  const t0 = Date.now() - nous.length * 1000;
  nous.forEach(([art, tit, min], i) => {
    if (edicioDe(art, tit)?.rotacio_actual) { fets.push(tit + ' ja hi era'); return; }
    const r = posaEnRotacio({ art, tit, min, canal: 'amazon' })(db);
    { const t = new Date(t0 + i * 1000).toISOString(); db.run('UPDATE edicio SET data_referencia_rotacio = ?, data_ordre_rotacio = ?, lot_carrega = ? WHERE id = ?', [t, t, 'CP-30-10', r.id]); }
    fets.push(tit + ' entra');
  });
  db.run('INSERT INTO meta (clau, valor) VALUES (?, ?)', [AJUST_CP, ara() + ' · ' + fets.join(' · ')]);
  return fets;
};

// ───────── ajust únic del bloc 3.2 bis (31-10-2026) ─────────
// 1. Els tags de la llavor, al seu lloc: amb el nom complet, i els d'àlbum a l'àlbum (§6.3). Fallada de Claude a la llavor.
// 2. Els set codis de Bandcamp que faltaven, llegits el 31-10 de la pàgina de cada disc (item_id). Només on no n'hi ha cap.
export const AJUST_3_2_BIS = 'ajust-3-2-bis-31-10';
export const ajust32bisFet = db => !!un(db, 'SELECT valor FROM meta WHERE clau = ?', [AJUST_3_2_BIS]);
export const ajusta32bis = db => {
  const fets = [];
  let moguts = 0;
  for (const e of files(db, 'SELECT e.id, e.tags, a.id AS album_id, a.tags AS album_tags FROM edicio e JOIN album a ON a.id = e.album_id')) {
    const abans = { a: llista(e.album_tags), e: llista(e.tags) };
    const r = T.normalitza(abans.a, abans.e);
    if (JSON.stringify(r.album) !== JSON.stringify(abans.a) || JSON.stringify(r.edicio) !== JSON.stringify(abans.e)) {
      db.run('UPDATE album SET tags = ? WHERE id = ?', [json(r.album), e.album_id]);
      db.run('UPDATE edicio SET tags = ? WHERE id = ?', [json(r.edicio), e.id]);
      moguts++;
    }
  }
  fets.push(`Tags de la llavor posats al seu lloc: ${moguts} disc${moguts === 1 ? '' : 's'}`);
  const edicioDe = (art, tit) => { const a = trobaArtista(db, art); if (!a) return null;
    const al = files(db, 'SELECT id, titol FROM album WHERE artista_id = ?', [a.id]).find(x => norm(x.titol) === norm(tit));
    return al ? un(db, 'SELECT id, codi_bandcamp FROM edicio WHERE album_id = ? ORDER BY id DESC LIMIT 1', [al.id]) : null; };
  for (const [art, tit, codi, alt] of [['Øystein Skar', 'Hem', '3495443710'], ['James Murray', 'Careful Now', '3810550386'],
                                       ['James Murray', 'Careful Now Unmasked', '1431708919', 'Careful Now (Unmasked)']]) {
    const e = edicioDe(art, tit) || (alt && edicioDe(art, alt));
    if (!e) { fets.push('No trobat: ' + tit); continue; }
    if (e.codi_bandcamp) { fets.push(tit + ': ja tenia codi'); continue; }
    db.run('UPDATE edicio SET codi_bandcamp = ? WHERE id = ?', [codi, e.id]); fets.push(tit + ': codi de Bandcamp posat');
  }
  const ic = edicioDe('D York', 'The Italian Chronicles');
  if (!ic) fets.push('No trobat: The Italian Chronicles');
  else {
    let n = 0;
    for (const [num, codi] of [[2, '2526469990'], [3, '2113399248'], [4, '1029541982'], [5, '1492360063']]) {
      const p = un(db, 'SELECT id, codi_bandcamp FROM part WHERE edicio_id = ? AND numero = ?', [ic.id, num]);
      if (p && !p.codi_bandcamp) { db.run('UPDATE part SET codi_bandcamp = ? WHERE id = ?', [codi, p.id]); n++; }
    }
    fets.push(`The Italian Chronicles: ${n} codi${n === 1 ? '' : 's'} de volum posat${n === 1 ? '' : 's'} (del 2 al 5)`);
  }
  db.run('INSERT INTO meta (clau, valor) VALUES (?, ?)', [AJUST_3_2_BIS, ara() + ' · ' + fets.join(' · ')]);
  return fets;
};

// ───────── agrupar des de la fitxa (1-11, adelanta una part de la pestanya Agrupacions) ─────────
// Àlbum.Conjunt és el nom del grup i Àlbum.Posició l'ordre (§7.5). Un àlbum és d'un sol grup.
// L'ordre és el d'afegir-los: el disc de la fitxa d'on es parteix és el primer d'un grup nou; un disc que s'hi suma va al final.
// El nom d'un grup nou és el títol del primer disc, com els de la llavor («Careful Now», «Infinitati»).
export const albumsPerAgrupar = (db, albumId) => files(db, `
  SELECT a.id, a.titol, a.conjunt, ar.nom_canonic AS art, (SELECT MIN(e.id) FROM edicio e WHERE e.album_id = a.id) AS edicio_id
  FROM album a JOIN artista ar ON ar.id = a.artista_id WHERE a.id != ? ORDER BY ar.nom_canonic, a.titol`, [albumId]);
export const agrupa = (deId, ambId) => db => {
  const de = un(db, 'SELECT id, titol, conjunt FROM album WHERE id = ?', [deId]), amb = un(db, 'SELECT id, titol, conjunt FROM album WHERE id = ?', [ambId]);
  if (!de || !amb) throw new Error('No trobo el disc.');
  if (de.conjunt && amb.conjunt) {
    if (de.conjunt === amb.conjunt) return { grup: de.conjunt, res: true };
    throw new Error(`«${amb.titol}» ja és al grup «${amb.conjunt}». Un disc només pot ser d'un grup: treu-lo'n primer.`);
  }
  const seguent = g => (un(db, 'SELECT MAX(posicio) AS m FROM album WHERE conjunt = ?', [g])?.m || 0) + 1;
  if (de.conjunt || amb.conjunt) {
    const g = de.conjunt || amb.conjunt, nou = de.conjunt ? amb : de;
    db.run('UPDATE album SET conjunt = ?, posicio = ? WHERE id = ?', [g, seguent(g), nou.id]);
    return { grup: g };
  }
  let g = de.titol, i = 2;
  while (un(db, 'SELECT 1 AS x FROM album WHERE conjunt = ?', [g])) g = `${de.titol} (${i++})`;
  db.run('UPDATE album SET conjunt = ?, posicio = 1 WHERE id = ?', [g, de.id]);
  db.run('UPDATE album SET conjunt = ?, posicio = 2 WHERE id = ?', [g, amb.id]);
  return { grup: g };
};
// Treure un disc del grup. Si només en queda un, el grup es desfà: un grup d'un sol disc no és un grup.
// Els que queden es tornen a numerar sense forats, en el mateix ordre.
export const treuDelGrup = albumId => db => {
  const a = un(db, 'SELECT conjunt FROM album WHERE id = ?', [albumId]); if (!a?.conjunt) return null;
  db.run('UPDATE album SET conjunt = NULL, posicio = NULL WHERE id = ?', [albumId]);
  const resta = files(db, 'SELECT id FROM album WHERE conjunt = ? ORDER BY COALESCE(posicio, 99), id', [a.conjunt]);
  // Un grup que es desfà perd el nom que li havia posat Ricard (consequència dita, ACT-520).
  if (resta.length < 2) { db.run('UPDATE album SET conjunt = NULL, posicio = NULL WHERE conjunt = ?', [a.conjunt]); posaNomGrup(a.conjunt, null)(db); return { grup: a.conjunt, desfet: true }; }
  resta.forEach((x, i) => db.run('UPDATE album SET posicio = ? WHERE id = ?', [i + 1, x.id]));
  return { grup: a.conjunt, desfet: false };
};
