// Obra XIX (ACT-1070): les preguntes 8 («Ja el dones per estudiat?») i 9 («Encara l'estàs estudiant?») surten de la safata
// i van a una franja fixa a baix de Discos en Rotació, on Ricard va quan va a escoltar alguna cosa i on «posa'l ara» té sentit.
// Fitxer nou (ACT-756). Cap camp nou: el disparador és E.preguntesRotacio (Edició.rotacio_actual, Edició.data_referencia_rotacio,
// l'última Escolta), i les respostes són les de sempre (els data-sfq8 / data-sfq9 que ja escolta faristol.js).
// Una pregunta cada vegada, «1 de N» si n'hi ha més, sense ✕: només marxa contestant. La 7 es queda a la safata.
import * as E from './escoltes.js?v=16';

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let actual = null;   // l'id del disc de la pregunta que es veu (es recorda mentre la pàgina és oberta)

// Les preguntes 8 i 9, en l'ordre de les rajoles de la reixa (de dalt a baix): la primera de la franja és la més amunt.
export function preguntes(db, ordre = []) {
  const pos = new Map(ordre.map((id, i) => [id, i]));
  return E.preguntesRotacio(db).filter(x => x.q === 8 || x.q === 9)
    .sort((a, b) => (pos.get(a.id) ?? 1e9) - (pos.get(b.id) ?? 1e9) || a.id - b.id);
}
// La safata es queda només amb la 7.
export const nomesSafata = rot => rot.filter(x => x.q === 7);

export const tria = id => { actual = id; };
export function mou(n, llista) {
  if (!llista.length) return;
  const i = Math.max(0, llista.findIndex(x => x.id === actual));
  actual = llista[(i + n + llista.length) % llista.length].id;
}

// La marca d'una rajola: els ids de les preguntes que hi viuen (un disc o els membres d'un grup), separats per comes.
export const marca = ids => ids.length
  ? `<button class="marca-preg" data-franja="${ids.join(',')}" aria-label="Té una pregunta: porta-la a la franja">?</button>` : '';

// enllac (ACT-1110): els atributs del ▶ d'un disc amb canal, per anar-hi directe; sense canal, null, i es pregunta com sempre.
export function html(llista, img, enllac = () => null) {
  if (!llista.length) { actual = null; return ''; }
  const x = llista.find(y => y.id === actual) || llista[0]; actual = x.id;
  const i = llista.indexOf(x), n = llista.length;
  const q8 = x.q === 8;
  const text = q8 ? 'Ja el dones per estudiat?' : 'Encara l\'estàs estudiant?';
  const tipus = q8 ? 'Cinc escoltes' : 'Fa un mes que no sona';
  const e = enllac(x.id), ara = (q, t) => e ? `<a ${e} data-sfq${q}="${x.id}|ara">${t}</a>` : `<button data-sfq${q}="${x.id}|ara">${t}</button>`;
  const bt = q8
    ? `<button class="principal" data-sfq8="${x.id}|si">Sí</button><button data-sfq8="${x.id}|encara">Encara no</button>${ara(8, 'No, i posa\'l ara')}`
    : `<button class="principal" data-sfq9="${x.id}|si">Sí</button><button data-sfq9="${x.id}|no">No</button>${ara(9, 'Sí, i posa\'l ara')}`;
  const nav = n > 1 ? `<span class="fr-nav"><button data-franjamou="-1" aria-label="Anterior">‹</button><span>${i + 1} de ${n}</span><button data-franjamou="1" aria-label="Següent">›</button></span>` : '';
  return `<div class="fr-cap"><span class="fr-cob">${x.portada ? img(x.portada) : ''}</span>
      <span class="fr-txt"><small>${tipus}</small><b>${esc(x.titol)}</b><i>${esc(x.art)}</i></span>${nav}</div>
    <p class="fr-q">${text}</p>
    <div class="fr-bt">${bt}</div>`;
}
