// Obra XXVIII (ACT-1107): la cara de la safata. Només HTML: cap camp nou i cap regla de càlcul.
//  · una sola sessió oberta; les altres, plegades com els lloms de l'Historial. Un disc per identificar (la pregunta 2 o un disc
//    nou) té la seva targeta, a sobre de les sessions, i no depèn de cap (obra XXIX, ACT-1109; abans, dins de la seva sessió);
//  · els discos, en portades de tres en tres. Tocar-ne una la deixa fora de la resposta: substitueix «Separa». Si la resposta és per
//    a alguns, Scrobble.resposta_de és «disc»; si és per a tots, «targeta», com sempre;
//  · els llocs, en botons grans de dos en dos; al peu, «Més» (tots els llocs, amb «No ho sé» l'últim) i «Ignora», que es desplega:
//    només aquesta vegada o sempre; des de l'obra XXX (ACT-1115), tots dos de la mida d'un lloc (obra XXIX, ACT-1108; abans hi havia un «···», amb el canal: ara es canvia a la fitxa i a «Canvia»).
export const rajola = (x, t, clau, { esc, IMG, inicials }) => {
  const marca = t.fet ? `<em>${esc(t.fet)}</em>` : t.sonant ? '<em>sonant</em>' : (t.triable ? '<i class="sf-ok" aria-hidden="true"></i>' : '') + (t.nou ? `<em>${esc(t.nou)}</em>` : '');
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
export const cap = (titol, dreta, esc) => `<div class="sf-cap"><div><b>${esc(titol)}</b><span>${dreta}</span></div></div>`;
export const seccio = (nom, n) => `<p class="sf-seccio">${nom} · ${n}</p>`;
// «Ignora», que es desplega (ACT-1108 3 i 5). opcions: els botons de dins; el primer toc no ignora res.
export const ignora = (clau, obert) => `<button class="sf-descarta" data-sfignoramenu="${clau}" aria-expanded="${obert}"><span aria-hidden="true">✕</span> Ignora <span aria-hidden="true">${obert ? '▴' : '▾'}</span></button>`;
export const menu = files => `<div class="sf-menu">${files.join('')}</div>`;
// Un disc per identificar: la portada, el títol i on ha sonat; a sota, la seva pregunta.
export const disc = (x, on, cos, { esc, IMG, inicials }, tipus = '') => `<div class="sf-card sf-nou">${tipus ? `<span class="sf-tipus">${tipus}</span>` : ''}
    <div class="sf-cobs un"><span class="sf-disc sf-tile"><span class="sf-cob">${esc(inicials(x.art))}${x.portada ? IMG(x.portada) : ''}</span>
      <span class="sf-txt"><span class="t">${esc(x.titol || '')}</span><span class="a">${esc(x.art || '')}</span><span class="a">${on}</span></span></span></div>${cos}</div>`;
export const llocs = (ll, pre, clau, tots, ign, esc) => `<div class="sf-llocs">${ll.map(x => `<button class="${x === pre ? 'principal' : x === 'No ho sé' ? 'nose' : ''}" data-sfctx="${clau}|${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <div class="sf-peu gran"><button class="mes" data-sftots="${clau}" aria-expanded="${!!tots}">${tots ? 'Menys' : 'Més'}</button>${ignora(clau, !!ign)}</div>${ign ? menu(ign) : ''}`;
