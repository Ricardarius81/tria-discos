// Obra XXXVI (31-12): les portades d'una caixa que encara no s'ha escoltat sencera hi són, però tancades. Ricard: «me encanta tener puestas todas las
// portadas ya escuchadas y "descubiertas" respecto a las que faltan por abrir, que mantienen la portada de la caja genérica».
//  · ON VIUEN: a meta, a la clau TANCADES: { Edició.id: { Part.numero: referència } }. Mentre són allà, Part.portada és buida, i totes les pantalles
//    i l'Excel ensenyen la de la caixa sense saber res d'aquesta regla.
//  · QUAN S'OBRE: quan la part passa a viva (Part.rotacio_actual) o ja s'ha escoltat (Part.data_darrera_escolta), la portada passa a Part.portada i
//    surt de la llista. Un cop i prou: si Ricard després la treu o la canvia, no torna. Si la part ja en té una de seva, no es toca.
//  · ES MIRA dins de cada canvi (fes, faristol.js), en el mateix desat: «Desfés» també la torna a tancar. Sense res a obrir, no escriu.
//  · LES DE GOULD (ajustaFundes, un sol cop): les fundes escanejades a la fitxa de MusicBrainz de la mateixa caixa (RELEASE), numerades pel número
//    del disc, de l'1 al 78. Els discos dobles comparteixen funda. El 79, el 80 i el 81 no en tenen: hi queda la de la caixa.
// Camps: Part.portada, Part.rotacio_actual, Part.data_darrera_escolta, meta (TANCADES, AJUST_FUNDES).
import { RELEASE, TITOL } from './gould.js?v=1';

export const TANCADES = 'portades-tancades', AJUST_FUNDES = 'ajust-gould-fundes-xxxvi';
const files = (db, sql, p = []) => { const s = db.prepare(sql), out = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()); } finally { s.free(); } return out; };
const meta = (db, clau) => files(db, 'SELECT valor FROM meta WHERE clau = ?', [clau])[0]?.valor ?? null;
const posaMeta = (db, clau, valor) => db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [clau, valor]);
export const tancades = db => { try { return JSON.parse(meta(db, TANCADES) || '{}'); } catch { return {}; } };

export function descobreix(db) {
  const t = tancades(db); let obertes = 0, canvi = false;
  for (const ed of Object.keys(t)) {
    const parts = files(db, 'SELECT id, numero, portada, rotacio_actual AS viva, data_darrera_escolta AS escoltada FROM part WHERE edicio_id = ?', [Number(ed)]);
    for (const p of parts) {
      const ref = t[ed][p.numero]; if (!ref || !(p.viva || p.escoltada)) continue;
      if (!p.portada) { db.run('UPDATE part SET portada = ? WHERE id = ?', [ref, p.id]); obertes++; }
      delete t[ed][p.numero]; canvi = true;
    }
    if (!parts.length || !Object.keys(t[ed]).length) { delete t[ed]; canvi = true; }
  }
  if (canvi) posaMeta(db, TANCADES, JSON.stringify(t));
  return obertes;
}

// Número del disc → número de la imatge a Cover Art Archive. Un doble porta els seus dos números.
const FUNDES = `1:43322385322 2:43322386491 3:43322387485 4:43322388446 5:43322389623 6:43322390613 7:43322392298 8:43322393245 9:43322394155
10:43322395500 11:43322396278 12:43322397446 13:43322398493 14:43322399511 15:43322400892 16:43322402121 17:43322403046 18:43322404298
19:43322405487 20:43322406969 21:43322408010 22,23:43322409179 24:43322410563 25,26:43322411706 27:43322412836 28:43322413682 29:43322415216
30:43322416536 31:43322417493 32:43322418375 33:43322419286 34:43322420164 35:43322421409 36:43322422603 37:43322423571 38:43322424820
39:43322425924 40:43322426867 41:43322428039 42:43322428901 43:43322430100 44:43322431037 45:43322432276 46:43322433239 47:43322434429
48:43322435595 49:43322436953 50:43322438650 51:43322439619 52:43322440747 53:43322441717 54:43322442800 55:43322444211 56:43322445440
57,58:43322446521 59,60:43322448145 61,62:43322449238 63:43322450760 64,65:43322452138 66:43322453463 67:43322454488 68:43322455463
69,70:43322456528 71,72:43322458231 73,74:43322459596 75:43322460794 76:43322461900 77:43322462770 78:43322464372`;
export const fundes = () => Object.fromEntries(FUNDES.split(/\s+/).flatMap(x => { const [ns, img] = x.split(':');
  return ns.split(',').map(n => [n, `https://coverartarchive.org/release/${RELEASE}/${img}-500.jpg`]); }));

const caixaGould = db => files(db, `SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
  WHERE ar.nom_canonic = 'Glenn Gould' AND a.titol = ? AND (SELECT COUNT(*) FROM part p WHERE p.edicio_id = e.id) = 81 LIMIT 1`, [TITOL])[0]?.id;
export const calFundes = db => !meta(db, AJUST_FUNDES) && !!caixaGould(db);
export const ajustaFundes = db => {
  const id = caixaGould(db); if (!id) return 0;
  posaMeta(db, TANCADES, JSON.stringify({ ...tancades(db), [id]: fundes() }));
  posaMeta(db, AJUST_FUNDES, JSON.stringify({ data: new Date().toISOString(), edicio: id }));
  return descobreix(db);
};
