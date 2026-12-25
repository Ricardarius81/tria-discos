// Ajustos únics de l'arxiu que no són estructura (cap migració, CALCUL no es toca): cadascun es marca a meta i no torna a
// passar en cap mòbil. Viu aquí perquè els fitxers grans no creixin (ACT-756).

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
