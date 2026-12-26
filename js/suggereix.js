// Obra XXIII (ACT-1087, ACT-1090): la pregunta 15 (§8.10), «[nom del tag]?». Una sola plantilla per als cinc tags que algun
// context exigeix. Surt quan el mateix disc suma tres escoltes que compten en contextos que demanen el tag, si no el porta i no s'hi
// ha dit que no. Viu a la safata, amb l'aspecte de la franja de Discos en Rotació (franja.js), i una pregunta cada vegada.
// Camps: Escolta.context, Escolta.completitud i Escolta.unio (el disparador); Àlbum.Tags o Edició.Tags («Sí»);
// Suggeriments descartats, de l'àlbum o de l'edició («No», per sempre: el tag es pot posar sempre a mà a la fitxa).
import * as E from './escoltes.js?v=16';
import * as T from './tags.js?v=1';

export const QUANTES = 3;
// El tag i els contextos que l'exigeixen (§8.10). El nivell el diu el vocabulari (tags.js, §6.3).
export const EXIGEIX = [
  ['Apte per dormir', ['Llit']],
  ['Apte per acompanyat', ['Cotxe (acompanyat)', 'Lectura acompanyada', 'Dinar / sopar familiar']],
  ['Apte per «Amor»', ['Amor']],
  ['Resisteix soroll', ['Gimnàs', 'Dutxa', 'Platja']],
  ['Recompensa bon equip', ['Cotxe (sol)']]
].map(([nom, contextos]) => ({ nom, contextos, nivell: T.SI_NO.find(x => x.nom === nom).nivell }));
const DE = new Map(EXIGEIX.flatMap((x, i) => x.contextos.map(c => [c, i])));
const CTX_SQL = [...DE.keys()].map(c => `'${c.replace(/'/g, "''")}'`).join(', ');

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const llista = t => { try { const v = JSON.parse(t || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const files = (db, sql, p = []) => { const s = db.prepare(sql), out = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()); } finally { s.free(); } return out; };
const taula = nivell => nivell === 'album' ? 'album' : 'edicio';

// Les preguntes obertes, la de l'escolta més recent al davant (la que s'acaba de contestar). Una escolta en diversos dies és una
// de sola (Escolta.unio). Un tag d'àlbum suma les escoltes de totes les edicions; un d'edició, només les seves.
export function preguntes(db) {
  // Tots els trossos amb un context que exigeix un tag, comptin o no: el llindar es mira després, i només dels discos que hi arriben.
  const trossos = files(db, `SELECT s.id, COALESCE(s.unio, s.id) AS u, s.edicio_id, e.album_id, s.context, s.data_hora
                             FROM escolta s JOIN edicio e ON e.id = s.edicio_id WHERE s.context IN (${CTX_SQL})`);
  const grups = new Map();
  for (const t of trossos) {
    const i = DE.get(t.context), id = EXIGEIX[i].nivell === 'album' ? t.album_id : t.edicio_id, k = i + '|' + id;
    const g = grups.get(k) || grups.set(k, { i, id, us: new Map() }).get(k);
    const u = g.us.get(t.u) || g.us.set(t.u, { un: t.id, ctx: new Set(), hora: '', ed: t.edicio_id }).get(t.u);
    u.ctx.add(t.context); if (t.data_hora > u.hora) { u.hora = t.data_hora; u.ed = t.edicio_id; }
  }
  const out = [];
  for (const g of grups.values()) {
    if (g.us.size < QUANTES) continue;
    const x = EXIGEIX[g.i];
    const fets = files(db, `SELECT s.id FROM escolta s WHERE s.id IN (${[...g.us.values()].map(u => u.un).join(',')}) AND ${E.SQL_COMPTA}`).map(r => r.id);
    const si = [...g.us.values()].filter(u => fets.includes(u.un)); if (si.length < QUANTES) continue;
    if (llista(files(db, `SELECT suggeriments_descartats AS d FROM ${taula(x.nivell)} WHERE id = ?`, [g.id])[0]?.d).includes(x.nom)) continue;
    const ult = si.reduce((a, b) => a.hora >= b.hora ? a : b);
    const d = files(db, `SELECT e.id, e.album_id, e.tags, e.portada, a.titol, a.tags AS atags, ar.nom_canonic AS art FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id WHERE e.id = ?`, [ult.ed])[0];
    if (!d) continue;
    const eds = x.nivell === 'album' ? files(db, 'SELECT tags FROM edicio WHERE album_id = ?', [d.album_id]).flatMap(r => llista(r.tags)) : llista(d.tags);
    if (T.llegeix(llista(d.atags), eds).si.has(x.nom)) continue;
    out.push({ clau: `${g.i}|${g.id}`, i: g.i, id: g.id, tag: x.nom, nivell: x.nivell, n: si.length, contextos: x.contextos.filter(c => si.some(u => u.ctx.has(c))),
               titol: d.titol, art: d.art, portada: d.portada, hora: ult.hora });
  }
  return out.sort((a, b) => a.hora < b.hora ? 1 : a.hora > b.hora ? -1 : a.i - b.i);
}

// La resposta. «Sí» afegeix el tag al seu nivell; «No» l'apunta a Suggeriments descartats. Res més no canvia de lloc.
export const respon = (clau, si) => db => {
  const [i, id] = clau.split('|').map(Number), x = EXIGEIX[i], camp = si ? 'tags' : 'suggeriments_descartats';
  const ara = llista(files(db, `SELECT ${camp} AS v FROM ${taula(x.nivell)} WHERE id = ?`, [id])[0]?.v);
  if (!ara.includes(x.nom)) db.run(`UPDATE ${taula(x.nivell)} SET ${camp} = ? WHERE id = ?`, [JSON.stringify([...ara, x.nom]), id]);
};

let actual = null;   // la pregunta que es veu
export function mou(n, l) { if (l.length) actual = l[(Math.max(0, l.findIndex(x => x.clau === actual)) + n + l.length) % l.length].clau; }
// Una pregunta d'un altre mòdul (la 12, oferta.js) porta ja fetes la línia de dalt, la pregunta i els botons.
export function html(l, img) {
  if (!l.length) { actual = null; return ''; }
  const x = l.find(y => y.clau === actual) || l[0], i = l.indexOf(x); actual = x.clau;
  const nav = l.length > 1 ? `<span class="fr-nav"><button data-q15mou="-1" aria-label="Anterior">‹</button><span>${i + 1} de ${l.length}</span><button data-q15mou="1" aria-label="Següent">›</button></span>` : '';
  return `<div class="franja-rot franja-tags" id="franjaTags" role="region" aria-label="Pregunta d'un disc"><div class="fr-cap"><span class="fr-cob">${x.portada ? img(x.portada) : ''}</span>
      <span class="fr-txt"><small>${esc(x.linia || `${x.n} escoltes · ${x.contextos.join(', ')}`)}</small><b>${esc(x.titol)}</b><i>${esc(x.art)}</i></span>${nav}</div>
    <p class="fr-q">${esc(x.pregunta || x.tag + '?')}</p>
    <div class="fr-bt">${x.botons || `<button class="principal" data-sfq15="${x.clau}|si">Sí</button><button data-sfq15="${x.clau}|no">No</button>`}</div></div>`;
}
