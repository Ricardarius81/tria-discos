// Ajustos únics de l'arxiu que no són estructura (cap migració, CALCUL no es toca): cadascun es marca a meta i no torna a
// passar en cap mòbil. Viu aquí perquè els fitxers grans no creixin (ACT-756).

import { confirmaEdicio, recalcula } from './escoltes.js?v=16';

// ACT-793 a (decisió de Ricard, 19-11): els discos que han estat en rotació i ja no hi són prenen la data d'ara a
// Edició.data_referencia_rotacio, perquè l'oferta d'entrar (cinc escoltes des d'aquesta data) no surti amb escoltes
// d'abans de treure'ls (cas Cobham). «Han estat en rotació» = no hi són i tenen data: els que entren només a l'arxiu
// per la safata la tenen buida (decisió de construcció de Claude, per ratificar).
export const AJUST_793 = 'ajust-ref-rotacio-793a';
export const ajust793Fet = db => {
  const st = db.prepare('SELECT 1 FROM meta WHERE clau = ?'); st.bind([AJUST_793]); const fet = st.step(); st.free(); return fet;
};
export const ajusta793 = db => {
  const ara = new Date().toISOString();
  db.run('UPDATE edicio SET data_referencia_rotacio = ? WHERE rotacio_actual = 0 AND data_referencia_rotacio IS NOT NULL', [ara]);
  const n = db.getRowsModified();
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [AJUST_793, JSON.stringify({ data: ara, discos: n })]);
  return n;
};

// ACT-1092 (decisió de Ricard, 25-12): en corregir l'artista de Pop Ambient 2027, l'app va rebatejar Kenneth James Gibson com a
// Various Artists i va desar el seu nom com a variant: qualsevol disc seu hauria entrat com a Various Artists. Es treu la
// variant i torna a tenir fitxa. Només mira si la variant hi és, i un sol cop (marca a meta): sense res a canviar no escriu.
export const AJUST_GIBSON = 'ajust-gibson-1092';
const GIBSON = 'Kenneth James Gibson';
const varisAmbGibson = db => {
  const st = db.prepare("SELECT id, variants FROM artista WHERE nom_canonic = 'Various Artists' AND variants LIKE ?"); st.bind(['%"' + GIBSON + '"%']);
  const r = st.step() ? st.getAsObject() : null; st.free(); return r;
};
export const calGibson = db => {
  const st = db.prepare('SELECT 1 FROM meta WHERE clau = ?'); st.bind([AJUST_GIBSON]); const fet = st.step(); st.free();
  return !fet && !!varisAmbGibson(db);
};
export const ajustaGibson = db => {
  const v = varisAmbGibson(db); if (!v) return;
  const q = JSON.parse(v.variants).filter(x => x !== GIBSON);
  db.run('UPDATE artista SET variants = ? WHERE id = ?', [q.length ? JSON.stringify(q) : null, v.id]);
  db.run('INSERT INTO artista (nom_canonic) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM artista WHERE nom_canonic = ?)', [GIBSON, GIBSON]);
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [AJUST_GIBSON, JSON.stringify({ data: new Date().toISOString() })]);
};

// ACT-1093 (decisió de Ricard, 25-12, «dales ficha propia»): el mateix cas en dos duets. El disc va entrar amb el primer nom, es
// va corregir a duet i el primer nom va quedar com a variant. Es treu la variant, el primer torna a tenir fitxa i és membre del
// duet (Artista.membres, ACT-959), on només hi havia el segon. Un sol cop (marca a meta), i sense res a canviar no escriu.
export const AJUST_DUETS = 'ajust-duets-1093';
const DUETS = [['Wil Bolton & David Cordero', 'Wil Bolton'], ['Michael Grigoni & Pan American', 'Michael Grigoni']];
const fila = (db, sql, p) => { const st = db.prepare(sql); st.bind(p); const r = st.step() ? st.getAsObject() : null; st.free(); return r; };
const duetsPerFer = db => DUETS.map(([duet, sol]) => ({ sol, d: fila(db, 'SELECT id, variants, membres FROM artista WHERE nom_canonic = ? AND variants LIKE ?', [duet, '%"' + sol + '"%']) })).filter(x => x.d);
export const calDuets = db => !fila(db, 'SELECT 1 AS x FROM meta WHERE clau = ?', [AJUST_DUETS]) && duetsPerFer(db).length > 0;
export const ajustaDuets = db => {
  for (const { sol, d } of duetsPerFer(db)) {
    const q = JSON.parse(d.variants).filter(x => x !== sol), troba = () => fila(db, 'SELECT id FROM artista WHERE nom_canonic = ?', [sol])?.id;
    if (!troba()) db.run('INSERT INTO artista (nom_canonic) VALUES (?)', [sol]);
    const id = troba(), m = d.membres ? JSON.parse(d.membres).map(Number) : [];
    db.run('UPDATE artista SET variants = ?, membres = ? WHERE id = ?', [q.length ? JSON.stringify(q) : null, JSON.stringify([id, ...m.filter(x => x !== id)]), d.id]);
  }
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [AJUST_DUETS, JSON.stringify({ data: new Date().toISOString() })]);
};

// ACT-1103 (petició de Ricard, 28-12, «pots arreglar-me tu el cas de Long Trax 2,5»): un recopilatori seu, fet amb una llista
// d'Amazon. Cada cançó arriba amb el nom del seu single com a àlbum, i la màquina en feia nou discos. Els nou noms passen a
// Edició.Emparellaments del recopilatori, com si els hagués confirmat a la safata (pregunta 2), i es torna a calcular des de la
// primera pista. Un nom que ja és d'una altra edició no es toca. Un sol cop (marca a meta), i sense res a canviar no escriu.
export const AJUST_LONGTRAX = 'ajust-longtrax-1103';
export const LONGTRAX = ['You Should Recognize', 'Make It That Way', 'That Dream', 'That\'s Enough!', 'The Only Difference', 'Pay It No Mind',
  'We Have To Find Some Way', 'It\'s Always The Same', 'Do That'];
const longTraxPerFer = db => {
  const e = fila(db, `SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
                      WHERE a.titol = 'Long Trax 2,5' AND ar.nom_canonic = 'Will Long' ORDER BY e.id LIMIT 1`, []);
  if (!e) return null;
  const noms = LONGTRAX.filter(n => !fila(db, `SELECT 1 AS x FROM edicio, json_each(edicio.emparellaments) j WHERE lower(j.value) = lower(?)`, [n]));
  return noms.length ? { id: e.id, noms } : null;
};
export const calLongTrax = db => !fila(db, 'SELECT 1 AS x FROM meta WHERE clau = ?', [AJUST_LONGTRAX]) && !!longTraxPerFer(db);
export const ajustaLongTrax = db => {
  const x = longTraxPerFer(db); if (!x) return;
  for (const n of x.noms) confirmaEdicio(x.id, { album: n })(db);
  const desDe = fila(db, `SELECT MIN(listened_at) AS m FROM scrobble WHERE album IN (${x.noms.map(() => '?').join(',')})`, x.noms)?.m;
  if (desDe) recalcula(db, { desDe });
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [AJUST_LONGTRAX, JSON.stringify({ data: new Date().toISOString(), noms: x.noms.length })]);
};
