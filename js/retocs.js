// Els retocs del 28-11 al vespre (ACT-894 a ACT-896), abans de l'obra VIII. Fitxer propi (ACT-756).
//  · ACT-896 (a), ACT-883 (g): «Afegeix un disc a l'arxiu», a dalt de Tots els discos. Com «Posa un disc en rotació», però
//    sense entrar en rotació: Edició.rotacio_actual = 0. Cap disc entra sense durada (regla de l'11-10): Edició.durada_total.
//    Si el disc ja és a l'arxiu (mateix artista i títol normalitzats, Àlbum.Títol i Artista.Nom canònic), no se'n fa cap de nou.
//  · ACT-896 (b): la fitxa d'una Pila, on es canvia el nom (Pila.nom) o es treu.
import { norm } from './escoltes.js?v=15';

const files = (db, sql, p = []) => {
  const st = db.prepare(sql); st.bind(p);
  const out = []; let cols = null;
  while (st.step()) { const v = st.get(); cols ||= st.getColumnNames(); const o = {}; for (let i = 0; i < cols.length; i++) o[cols[i]] = v[i]; out.push(o); }
  st.free(); return out;
};
const un = (db, sql, p = []) => files(db, sql, p)[0] || null;
const FISICS = ['cd', 'vinil'];

// Torna { nou, id } (l'id de l'edició). Un disc que ja hi era torna la seva edició més nova, sense tocar-la.
export const afegeixAlArxiu = ({ art, tit, min, canal }) => db => {
  const nomA = norm(art);
  let a = files(db, 'SELECT id, nom_canonic, persona FROM artista').find(x => norm(x.nom_canonic) === nomA || (x.persona && norm(x.persona) === nomA));
  if (!a) { db.run('INSERT INTO artista (nom_canonic) VALUES (?)', [art.trim()]); a = { id: un(db, 'SELECT last_insert_rowid() AS id').id }; }
  const alb = files(db, 'SELECT id, titol FROM album WHERE artista_id = ?', [a.id]).find(x => norm(x.titol) === norm(tit));
  if (alb) {
    const e = un(db, 'SELECT id FROM edicio WHERE album_id = ? ORDER BY id DESC LIMIT 1', [alb.id]);
    if (e) return { nou: false, id: e.id };
  }
  let albumId = alb?.id;
  if (!albumId) { db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [tit.trim(), a.id]); albumId = un(db, 'SELECT last_insert_rowid() AS id').id; }
  const fisic = FISICS.includes(canal);
  db.run(`INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, formats, lot_carrega) VALUES (?, ?, 0, ?, ?, 'ARXIU')`,
         [albumId, min, fisic ? null : canal, fisic ? JSON.stringify([canal]) : JSON.stringify(['streaming'])]);   // obra IX b (ACT-952)
  return { nou: true, id: un(db, 'SELECT last_insert_rowid() AS id').id };
};

export const reanomenaPila = (id, nom) => db => { db.run('UPDATE pila SET nom = ? WHERE id = ?', [String(nom).trim(), id]); };
