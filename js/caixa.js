// Obra XXXII (30-12): «És el disc 49 de la caixa». Un disc nou de l'artista d'una caixa EN ROTACIÓ arriba amb el seu títol, com si fos solt; aquest
// botó de la targeta diu quin disc és i l'hi porta d'un toc, sense fer cap fitxa. Val per a qualsevol caixa en rotació, menys les que van per
// actes, que arriben amb un sol nom.
//  · EL NÚMERO QUE PROPOSA: el de la part viva si encara no ha sonat mai; si no, el primer de després que no s'ha escoltat; si no n'hi ha,
//    el primer sense escoltar. Es pot canviar.
//  · QUÈ FA: el nom que arriba passa a Part.nom (canvia l'ACT-665 per a aquest camí: aquí Ricard ha dit quin disc és), perquè les pistes hi
//    vagin sempre soles, i a Edició.Emparellaments. La part passa a viva si és la viva o ve després, i l'anterior en surt sola (§7.1, v1.33);
//    tornar a escoltar-ne una d'abans no mou res (ACT-667).
//  · Un àlbum doble que té els dos discos amb el mateix nom a l'streaming («— disc 1 de 2») conserva el seu: les pistes van a la part viva.
// Camps: Àlbum.artista_id, Edició.rotacio_actual, Part.numero, Part.nom, Part.rotacio_actual, Part.data_darrera_escolta, Escolta.part_id.
import { trobaArtista, posaPart } from './dades.js?v=25';
import { confirma, clauNom } from './sondisc.js?v=1';
import { numeroDActe } from './actes.js?v=1';

const files = (db, sql, p = []) => { const s = db.prepare(sql), out = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()); } finally { s.free(); } return out; };
const DOBLE = /\bdisc \d de \d\b/i;
// El que busca el ▶ d'una caixa: el disc viu, i no la caixa sencera. Un nom genèric («Vol. 3», «CD 2 - …») no es pot buscar sol: llavors, la caixa.
const GENERIC = /^(part|parte|vol|volume|cd|sacd|disc|cara|acte)\b/i, senseDisc = n => n.replace(/ — disc \d de \d$/, '');
export const titPlay = d => d.viva?.nom && !GENERIC.test(d.viva.nom) ? senseDisc(d.viva.nom) : d.titol;
// Obra XXXIII (ACT-1133): la portada d'un disc d'una caixa es busca pel seu nom; un nom genèric («Vol. 3»), amb el de la caixa al davant.
export const titCerca = (d, p) => p.nom && !GENERIC.test(p.nom) ? senseDisc(p.nom) : d.titol + ' ' + (p.nom || p.numero);
// El títol de la fulla «Canvia la portada» d'una caixa: diu sempre de què és la portada que es canvia. Un acte és una part, no un disc.
export const titPortada = p => 'La portada ' + (!p ? 'de la caixa' : /^(acte|part|parte)\b/i.test(p.nom || '') ? 'de la part ' + p.numero : 'del disc ' + p.numero);
export function proposa(db, artista) {
  const a = trobaArtista(db, artista); if (!a) return null;
  for (const e of files(db, 'SELECT e.id, a.titol FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.artista_id = ? AND e.rotacio_actual = 1 ORDER BY e.id', [a.id])) {
    const ps = files(db, `SELECT id, numero, nom, durada, rotacio_actual, data_darrera_escolta, EXISTS (SELECT 1 FROM escolta s WHERE s.part_id = part.id) AS sonat
                          FROM part WHERE edicio_id = ? ORDER BY numero`, [e.id]);
    if (!ps.length || ps.every(p => numeroDActe(p.nom) !== null)) continue;
    const verge = p => !p.data_darrera_escolta && !p.sonat, viva = ps.find(p => p.rotacio_actual);
    const seg = viva && verge(viva) ? viva : ps.find(p => verge(p) && (!viva || p.numero > viva.numero)) || ps.find(verge);
    if (seg) return { edicio: e.id, titol: e.titol, numero: seg.numero, parts: ps };
  }
  return null;
}
export const posa = ({ edicio, numero, album, minuts }) => db => {
  const n = Math.round(Number(numero)); if (!(n > 0)) throw new Error('Cal el número del disc.');
  if (!album) throw new Error('Aquest disc arriba sense nom d\'àlbum.');
  const ps = files(db, 'SELECT id, numero, nom, durada, rotacio_actual FROM part WHERE edicio_id = ?', [edicio]), p = ps.find(x => x.numero === n), viva = ps.find(x => x.rotacio_actual);
  if (!p) db.run('INSERT INTO part (edicio_id, numero, nom, durada) VALUES (?, ?, ?, ?)', [edicio, n, album, minuts || null]);
  else { if (!DOBLE.test(p.nom || '')) db.run('UPDATE part SET nom = ? WHERE id = ?', [album, p.id]); if (!p.durada && minuts) db.run('UPDATE part SET durada = ? WHERE id = ?', [minuts, p.id]); }
  if (!viva || n > viva.numero) posaPart(edicio, n)(db);
  confirma(edicio, [{ clau: clauNom({ album }), album, recording_msid: null }])(db);
  return { numero: n, abans: viva && n > viva.numero ? viva.numero : null };
};
// El bloc de la targeta. n: el número que ha escrit ell, si l'ha canviat.
export function bloc(x, c, n, obert, esc) {
  const num = parseInt(n, 10) || c.numero, p = c.parts.find(y => y.numero === num);
  return `<div class="sf-caixa"><div class="sf-chips sf-eds"><button class="principal" data-sfcaixa="${esc(x.clau)}|${c.edicio}">És el disc ${num} de la caixa</button></div>
    <p class="sf-pre">${esc(c.titol)}${p ? `. El ${num}: ${esc(p.nom || 'sense nom')}${p.durada ? ` · ${p.durada}′` : ''}` : `. El ${num} encara no hi és`}</p>
    ${obert ? `<label class="camp"><span>Quin disc de la caixa?</span><input data-sfcaixan="${esc(x.clau)}" type="number" inputmode="numeric" min="1" value="${num}"></label>`
            : `<button class="sf-link" data-sfcaixaobre="${esc(x.clau)}">És un altre número</button>`}</div>`;
}
