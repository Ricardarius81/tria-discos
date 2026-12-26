// Obra XXVI (ACT-1101): la pregunta 12 (§8.10), «Quina nota li poses?», l'oferta que surt després d'una escolta. Surt quan un disc
// sense nota i fora de rotació té una escolta que compta, desperta (Efectes plens) i en un context de refredament fort, posterior a
// l'última vegada que se'n va preguntar la nota. Viu a la franja de la safata, amb la pregunta 15 (suggereix.js), una cada vegada.
// Un disc nou no té edició fins que Ricard toca «Desa'l» o «Desa'l i posa'l en rotació»: abans de decidir-ho, no pot sortir.
// Camps: Escolta.context, Escolta.atencio, Escolta.completitud i Escolta.unio; Edició.rotacio_actual; Puntuació;
// Edició.data_darrera_pregunta_puntuacio, que callen i comparteixen la 11 i la 12; Part.data_darrera_escolta (una caixa).
import * as E from './escoltes.js?v=16';

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const files = (db, sql, p = []) => { const s = db.prepare(sql), out = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()); } finally { s.free(); } return out; };
const FORT_SQL = [...E.FORT].map(c => `'${c.replace(/'/g, "''")}'`).join(', ');

// Les preguntes obertes, la de l'escolta més recent al davant. menys: les edicions que ja tenen oberta la pregunta 7 (entrar en
// rotació), que va primer. Una caixa pregunta només quan n'han sonat totes les parts: la nota viu a l'edició sencera.
// Només la que es veu necessita el títol, l'artista i la portada: es llegeixen en demanar-los (la safata es pinta a cada canvi).
export function preguntes(db, menys = []) {
  const vistes = new Set(menys), out = [];
  const r = db.exec(`SELECT s.edicio_id, s.data_hora, s.context FROM escolta s
      WHERE s.context IN (${FORT_SQL}) AND s.atencio = 'Efectes plens'
        AND s.edicio_id IN (SELECT id FROM edicio WHERE rotacio_actual = 0)
        AND s.edicio_id NOT IN (SELECT edicio_id FROM puntuacio)
        AND s.edicio_id NOT IN (SELECT edicio_id FROM part WHERE data_darrera_escolta IS NULL)
        AND s.data_hora > COALESCE((SELECT data_darrera_pregunta_puntuacio FROM edicio WHERE id = s.edicio_id), '')
        AND ${E.SQL_COMPTA}
      ORDER BY s.data_hora DESC, s.id DESC`)[0]?.values || [];
  for (const [id, hora, context] of r) if (!vistes.has(id)) { vistes.add(id); out.push(pregunta(db, id, hora, context)); }
  return out;
}
function pregunta(db, id, hora, context) {
  let d = null; const disc = () => d ||= files(db, 'SELECT a.titol, ar.nom_canonic AS art, e.portada FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id WHERE e.id = ?', [id])[0] || {};
  return { clau: 'q12|' + id, id, hora, get titol() { return disc().titol; }, get art() { return disc().art; }, get portada() { return disc().portada; },
    get linia() { return `${context} · ${dia(hora)}`; }, pregunta: 'Quina nota li poses?',
    botons: `<button class="principal" data-sfq12="${id}|nota">Posa-li nota</button><button data-sfq12="${id}|no">Encara no</button>` };
}
const dia = iso => new Date(iso).toLocaleDateString('ca-ES', { day: 'numeric', month: 'long' });

// El full de la nota: els tags plegats darrere d'una línia (§8.10, v1.21), perquè aquesta pregunta arriba sense que ningú la cridi, i
// la nota al final (ACT-1077). Tancar-lo no toca res: la pregunta continua a la safata.
export const full = (d, n, escala, tags) => `<h3>Quina nota li poses?</h3><p>${esc(d.titol)} · ${esc(d.art)} · ${n === 1 ? 'una escolta' : n + ' escoltes'}</p>
    <details class="tags-plegats"><summary>Vols repassar els tags?</summary>${tags}</details>
    <div class="escala">${escala.map(([nom, v]) => `<button data-sfq12="${d.id}|${v}">${esc(nom)}</button>`).join('')}</div>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt" data-sfq12="${d.id}|no">Encara no</button></div>`;
