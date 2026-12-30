// Obra XXXII (30-12): «Tens X en rotació. El traiem?». Quan entra en rotació un disc d'un artista que ja en té un altre, la màquina ho pregunta un
// sol cop, en aquell moment: primer entra el nou, i el vell surt després. Sense camp nou: la pregunta viu només a la pantalla.
// No pregunta si són del mateix grup (Àlbum.conjunt), si l'altre és una caixa amb parts (té el seu propi relleu), ni per a Various Artists.
// Camps: Edició.rotacio_actual, Àlbum.artista_id, Àlbum.conjunt. SÍMPTOMA: contesta sempre «tots dos»; llavors es treu.
const files = (db, sql, p = []) => { const s = db.prepare(sql), out = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()); } finally { s.free(); } return out; };
export function dubtes(db, nous, abans) {
  const Q = `SELECT e.id, a.titol, a.artista_id, a.conjunt, ar.nom_canonic AS art, (SELECT COUNT(*) FROM part p WHERE p.edicio_id = e.id) AS parts
             FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id WHERE e.rotacio_actual = 1 AND `, out = [];
  for (const id of nous) {
    const x = files(db, Q + 'e.id = ?', [id])[0]; if (!x || x.parts || x.art === 'Various Artists') continue;
    const altres = files(db, Q + 'a.artista_id = ? AND e.id <> ? ORDER BY e.id', [x.artista_id, id]).filter(y => abans.has(y.id) && !y.parts && !(x.conjunt && y.conjunt === x.conjunt));
    if (altres.length) out.push({ id: x.id, titol: x.titol, art: x.art, altres: altres.map(y => ({ id: y.id, titol: y.titol })) });
  }
  return out;
}
export const full = (x, esc) => x.altres.length === 1
  ? `<h3>Tens «${esc(x.altres[0].titol)}» en rotació. El traiem?</h3><p>Ara hi ha entrat «${esc(x.titol)}», també de ${esc(x.art)}.</p>
    <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-treure="${x.altres[0].id}">Sí</button>
      <button class="bt" data-tornafull="1">No, els mantenim tots dos</button></div>`
  : `<h3>Tens ${x.altres.length} discos més de ${esc(x.art)} en rotació. En traiem algun?</h3><p>Ara hi ha entrat «${esc(x.titol)}».</p>
    <div class="canals mes-ll">${x.altres.map(y => `<button data-treure="${y.id}">Treu «${esc(y.titol)}»</button>`).join('')}</div>
    <div class="barra-accions" style="position:static;padding:8px 0 0"><button class="bt" data-tornafull="1">No, els mantenim tots</button></div>`;
