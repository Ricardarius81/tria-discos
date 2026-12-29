// Obra XXVIII (ACT-1107): la cara de la safata. Només HTML: cap camp nou i cap regla de càlcul.
//  · una sola sessió oberta; les altres, plegades com els lloms de l'Historial. Una sessió amb un disc per identificar (la pregunta 2
//    o un disc nou, amb «Desa'l i posa'l en rotació») no es plega mai: la seva pregunta ha de ser a la vista;
//  · els discos, en portades de tres en tres. Tocar-ne una la deixa fora de la resposta: substitueix «Separa». Si la resposta és per
//    a alguns, Scrobble.resposta_de és «disc»; si és per a tots, «targeta», com sempre;
//  · els llocs, en botons grans de dos en dos; «Ignora», a la vista però a part, com a descart; la resta, al «···».
export const rajola = (x, t, clau, { esc, IMG, inicials }) => {
  const marca = t.fet ? `<em>${esc(t.fet)}</em>` : t.sonant ? '<em>sonant</em>' : t.triable ? '<i class="sf-ok" aria-hidden="true"></i>' : '';
  const classe = 'sf-disc sf-tile ' + (t.fet ? 'fet' : t.sonant ? 'sf-sonant' : t.triable ? (t.triat ? 'triat' : 'fora') : 'fix');
  const dins = `<span class="sf-cob">${esc(inicials(x.art))}${x.portada ? IMG(x.portada) : ''}${marca}</span>
    <span class="sf-txt"><span class="t">${esc(x.titol || '')}</span><span class="a">${esc(x.art || '')}${x.partNom ? ' · ' + esc(x.partNom) : ''}${t.nota || ''}${t.min ? ` · <b class="m">${t.min}′</b>` : ''}</span></span>`;
  return t.toca ? `<button class="${classe}" data-sftria="${clau}|${esc(x.clau)}" ${t.triable ? `aria-pressed="${!!t.triat}"` : 'aria-label="' + esc(x.titol || '') + ': torna a preguntar-ho"'}>${dins}</button>` : `<span class="${classe}">${dins}</span>`;
};
// Les rajoles, amb els discos d'un mateix grup junts sota el seu nom (3-11).
export function portades(ds, rajolaDe, nomGrup, esc) {
  const n = {}; for (const d of ds) if (d.conjunt) n[d.conjunt] = (n[d.conjunt] || 0) + 1;
  const fets = new Set(); let h = '';
  for (const d of ds) {
    const g = d.conjunt && n[d.conjunt] > 1 ? d.conjunt : null;
    if (!g) { h += rajolaDe(d); continue; }
    if (fets.has(g)) continue; fets.add(g);
    const ms = ds.filter(x => x.conjunt === g);
    h += `<div class="sf-grup g${Math.min(ms.length, 3)}">${ms.map(rajolaDe).join('')}<p class="sf-grupcap">Grup · <b>${esc(nomGrup(g, ms))}</b></p></div>`;
  }
  return `<div class="sf-cobs${ds.length === 1 ? ' un' : ''}">${h}</div>`;
}
const llista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' i ' + l.at(-1);
// La pregunta diu per a quins discos és la resposta.
export function pregunta(triats, perFer, parcial) {
  if (!triats.length) return 'Toca una portada';
  if (perFer.length === 1 && !parcial) return 'On ho escoltaves?';
  if (triats.length === perFer.length) return parcial ? 'On escoltaves la resta?' : 'On ho escoltaves?';
  return triats.length > 3 ? `On escoltaves aquests ${triats.length}?` : `On escoltaves ${llista(triats.map(x => x.titol))}?`;
}
const pila = (ds, { esc, IMG, inicials }) => { const u = [...new Map(ds.map(d => [d.portada || d.titol, d])).values()].slice(0, 3);
  return `<span class="sf-pila n${u.length}">${u.map(d => `<span class="hcob">${esc(inicials(d.art))}${d.portada ? IMG(d.portada) : ''}</span>`).join('')}</span>`; };
const titols = (ds, esc) => esc([...new Set(ds.map(d => (d.titol || '') + (d.partNom ? ' · ' + d.partNom : '')))].join(' + '));
export const llom = (c, ds, { franja, compte, fons, ...e }) => `<button class="sf-card sf-llom" data-sfobre="${c.clau}" style="${fons(ds)}" aria-expanded="false">${pila(ds, e)}
    <span class="sf-txt"><b>${titols(ds, e.esc)}</b><small>${e.esc(franja)} · ${compte}</small></span><span class="sf-fletxa" aria-hidden="true">›</span></button>`;
export const resolta = (c, ds, { franja, ctx, fons, poc, ...e }) => `<div class="sf-resolta sf-llom" style="${fons(ds)}">${pila(ds, e)}
    <span class="sf-txt"><b>${titols(ds, e.esc)}</b><small>${e.esc(franja)}${poc ? ' · <i>sonant fa poc</i>' : ''}</small><small>${ctx}</small></span><button data-sfresolta="${c.clau}">Canvia</button></div>`;
export const cap = (titol, dreta, clau, obert, esc) => `<div class="sf-cap"><div><b>${esc(titol)}</b><span>${dreta}</span></div>
    <button class="sf-mes" data-sfmenu="${clau}" aria-label="Més opcions" aria-expanded="${obert}">···</button></div>`;
export const menu = files => `<div class="sf-menu">${files.join('')}</div>`;
export const llocs = (ll, pre, clau, tots, esc) => `<div class="sf-llocs">${ll.map(x => `<button class="${x === pre ? 'principal' : ''}" data-sfctx="${clau}|${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <div class="sf-peu">${tots ? '<span></span>' : `<button class="mes" data-sftots="${clau}">Veure'ls tots</button>`}
      <button class="sf-descarta" data-sfignora="${clau}"><span aria-hidden="true">✕</span> Ignora</button></div>`;
