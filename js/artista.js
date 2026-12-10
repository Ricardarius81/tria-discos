// L'obra VIII: la fitxa d'artista i de segell per a tots, i el proper en un sol lloc (v1.59 §7.7; ACT-884 b i c, ACT-887 b i f,
// ACT-888). Fitxer propi (ACT-756). Aquí només el que es pregunta a l'arxiu; la pantalla és a faristol.js.
//  · ACT-884 c: tots els artistes de l'arxiu tenen fitxa, igual per a tots; el preferent porta l'estrella i el seu proper
//    (ACT-884 b: el disc propi només als preferents). Camps: Artista.id, Artista.nom_canonic, Artista.retrat, Artista.retrat_origen,
//    Preferent.artista_id, Artista.proper_titol (estructura 16, ACT-914).
//  · ACT-888: les tres portades «por escucha»: les tres edicions de l'artista (o del segell) amb l'escolta més recent
//    (MAX(Escolta.data_hora) de cada edició). Si n'hi ha menys de tres amb escoltes, s'omple amb les entrades més noves (Edició.id).
//  · El segell (ACT-887 b): la fitxa d'un nom de segell (Edició.segell, comparat normalitzat); el preferent (segell_preferent)
//    porta el logo i el seu proper.
import { norm } from './escoltes.js?v=15';
import { ambColaboracions } from './partspistes.js?v=1';   // obra IX b (ACT-959)
import * as AB from './abast.js?v=1';   // obra XVI (ACT-1058): un sol abast

const files = (db, sql, p = []) => {
  const st = db.prepare(sql); st.bind(p);
  const out = []; let cols = null;
  while (st.step()) { const v = st.get(); cols ||= st.getColumnNames(); const o = {}; for (let i = 0; i < cols.length; i++) o[cols[i]] = v[i]; out.push(o); }
  st.free(); return out;
};
const un = (db, sql, p = []) => files(db, sql, p)[0] || null;
const taula = (db, t) => !!un(db, "SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = ?", [t]);

const EDS = `SELECT e.id, e.portada, a.titol, ar.nom_canonic AS art, e.rotacio_actual,
                    (SELECT MAX(s.data_hora) FROM escolta s WHERE s.edicio_id = e.id) AS darrera
             FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id`;
const tres = eds => {
  const amb = eds.filter(e => e.darrera).sort((x, y) => (y.darrera > x.darrera) - (y.darrera < x.darrera));
  const sense = eds.filter(e => !e.darrera).sort((x, y) => y.id - x.id);
  return [...amb, ...sense].slice(0, 3);
};

export function artista(db, id) {
  const a = un(db, 'SELECT id, nom_canonic AS nom, retrat, retrat_origen, proper_titol FROM artista WHERE id = ?', [id]); if (!a) return null;
  const p = un(db, 'SELECT id FROM preferent WHERE artista_id = ?', [id]);
  // Obra IX b (ACT-959): també els discos de les col·laboracions on és membre (Artista.membres).
  const ids = AB.abast(db, id);   // obra XVI (ACT-1058): també els altres noms seus (Persona)
  const eds = files(db, EDS + ` WHERE a.artista_id IN (${ids.map(() => '?').join(',')})`, ids);
  const rot = eds.find(e => e.rotacio_actual) || null;
  const darrer = tres(eds.filter(e => e.darrera))[0] || null;
  return { ...a, artista_id: a.id, pid: p?.id ?? null, proper_titol: a.proper_titol ?? null, n: eds.length, tres: tres(eds), rot, darrer,
           // la imatge (regla del 10-10): la foto de l'artista i, si no n'hi ha, la portada de l'últim que ha sonat
           imatge: a.retrat || darrer?.portada || null };
}

export function segell(db, nom) {
  const k = norm(nom); if (!k) return null;
  const eds = files(db, EDS + ' WHERE e.segell IS NOT NULL').filter(e => true);
  const dels = files(db, 'SELECT id, segell FROM edicio WHERE segell IS NOT NULL').filter(e => norm(e.segell) === k).map(e => e.id);
  const meus = eds.filter(e => dels.includes(e.id));
  const sp = taula(db, 'segell_preferent') ? files(db, 'SELECT id, nom, retrat, proper_titol, proper_artista FROM segell_preferent').find(s => norm(s.nom) === k) || null : null;
  const darrer = tres(meus.filter(e => e.darrera))[0] || null;
  return { nom: sp?.nom || nom, sid: sp?.id ?? null, logo: sp?.retrat || null, proper_titol: sp?.proper_titol || null, proper_artista: sp?.proper_artista || null,
           n: meus.length, tres: tres(meus), rot: meus.find(e => e.rotacio_actual) || null, darrer, edicions: dels };
}

// Tots els seus discos (ACT-887 b, filtre nou): els id d'edició d'un artista o d'un segell, per filtrar Tots els discos.
export const edicionsDeLArtista = (db, id) => { const ids = AB.abast(db, id); return files(db, `SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.artista_id IN (${ids.map(() => '?').join(',')})`, ids).map(r => r.id); };
