// Obra XVI (ACT-1057, ACT-1058): l'abast d'un artista, un de sol per a tota l'app. Fitxer propi (ACT-756).
// La v1.29 (§7.7, F4-22) ja ho escrivia: un preferent arriba a les fitxes que comparteixen Persona; el marc daurat ho feia i
// quatre peces no (el bloc «El proper de X» en sortir de rotació, la pàgina de l'artista, la fulla «El proper de X» i
// l'«Ara estudies» de la fila del preferent). Ara totes passen per aquí: la fitxa, les fitxes amb la mateixa Persona
// (COALESCE(persona, nom_canonic), normalitzat) i les col·laboracions on alguna d'elles és membre (ACT-959).
// Camps: Artista.persona, Artista.nom_canonic, Artista.membres, Artista.proper_titol, Preferent.artista_id. Cap de nou.
import { norm } from './escoltes.js?v=15';

const files = (db, sql, p = []) => {
  const st = db.prepare(sql); st.bind(p); const out = [];
  while (st.step()) out.push(st.getAsObject());
  st.free(); return out;
};
const llista = s => { try { const v = JSON.parse(s || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };

// Una sola lectura de la taula d'artistes per crida: { persona: Map(clau → [id]), clau: Map(id → clau), colab: Map(membre → [id]) }.
export function taula(db) {   // es pot passar a les funcions de sota per no llegir la taula a cada preferent
  const persona = new Map(), clau = new Map(), colab = new Map(), nom = new Map();
  for (const a of files(db, 'SELECT id, nom_canonic, COALESCE(persona, nom_canonic) AS p, membres FROM artista')) {
    const id = Number(a.id), k = norm(a.p); clau.set(id, k); nom.set(id, a.nom_canonic);
    if (!persona.has(k)) persona.set(k, []); persona.get(k).push(id);
    for (const m of llista(a.membres)) { const n = Number(m); if (!colab.has(n)) colab.set(n, []); colab.get(n).push(id); }
  }
  return { persona, clau, colab, nom };
}
const abastDe = (t, artistaId) => {
  const id = Number(artistaId), k = t.clau.get(id);
  const base = k === undefined ? [id] : t.persona.get(k);
  const out = new Set([id, ...base]);
  for (const b of base) for (const c of t.colab.get(b) || []) out.add(c);
  return [...out];
};

// Els id d'artista que compten com a «seus»: ell, els altres noms seus (Persona) i les col·laboracions on és membre.
export const abast = (db, artistaId, t = taula(db)) => abastDe(t, artistaId);

// Les fitxes de la mateixa Persona (sense les col·laboracions): de les que es busca la discografia a «El proper de X».
// Primer la pròpia. [{ id, nom }].
export function projectes(db, artistaId) {
  const t = taula(db), id = Number(artistaId), k = t.clau.get(id);
  const ids = k === undefined ? [id] : t.persona.get(k);
  return [id, ...ids.filter(x => x !== id)].map(x => ({ id: x, nom: t.nom.get(x) }));
}

// El preferent que té aquest artista dins del seu abast (el seu primer, si en té). { id, artista_id, nom } o null.
export function preferentDelAbast(db, artistaId) {
  const t = taula(db), id = Number(artistaId);
  const ps = files(db, `SELECT pr.id, pr.artista_id, ar.nom_canonic AS nom FROM preferent pr JOIN artista ar ON ar.id = pr.artista_id
                        ORDER BY pr.artista_id = ? DESC, pr.ordre, pr.id`, [id]);
  return ps.find(p => abastDe(t, p.artista_id).includes(id)) || null;
}

// Els artistes que compten com a preferents (el marc daurat): l'abast de cada preferent.
export function artistesPreferents(db) {
  const t = taula(db), out = new Set();
  for (const p of files(db, 'SELECT artista_id FROM preferent')) for (const x of abastDe(t, p.artista_id)) out.add(x);
  return out;
}

// El proper d'un artista: el seu o, si no en té, el d'una altra fitxa de la Persona (les col·laboracions no en porten).
// El proper viu a la fitxa del projecte al qual pertany (ACT-1058 2), perquè el ▶ el busqui amb el nom bo.
// { aid, id, nom, proper_titol } o null.
export function properDelAbast(db, artistaId, t = taula(db)) { return propersDelAbast(db, artistaId, t)[0] || null; }

// Obra XVII (ACT-1062): un proper per àlies. Tots els de la Persona, primer el de la fitxa i després els altres en l'ordre de
// projectes(). No hi ha camp de data del proper: l'ordre no pot ser «el més recent». [{ aid, id, nom, proper_titol }].
export function propersDelAbast(db, artistaId, t = taula(db)) {
  const id = Number(artistaId), k = t.clau.get(id);
  const ids = k === undefined ? [id] : t.persona.get(k), ordre = [id, ...ids.filter(x => x !== id)];
  const tots = files(db, "SELECT id, nom_canonic AS nom, proper_titol FROM artista WHERE proper_titol IS NOT NULL AND TRIM(proper_titol) <> ''");
  return ordre.map(x => tots.find(y => Number(y.id) === x)).filter(Boolean).map(x => ({ aid: Number(x.id), id: Number(x.id), nom: x.nom, proper_titol: x.proper_titol }));
}
