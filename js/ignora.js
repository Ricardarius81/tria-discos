// Obra XXXI (ACT-1118): què ofereix «Ignora», amb la mateixa regla a la sessió i al disc nou. Fitxer nou (ACT-756).
//  · «Només aquesta vegada»: sempre.
//  · «Sempre aquest disc»: només un disc que no és a l'arxiu (ni confirmat, ni esperant «Quina edició és?»). Camp: Scrobble.album
//    contra Edició.Emparellaments; es desa a meta, ignora-discs.
//  · «Sempre, tot el de…»: només un artista que no és a l'arxiu. Camp: Scrobble.artista contra Artista.nom_canonic i variants; es desa
//    a meta, ignora-sempre.
// Abans, «tot el de» sortia també amb artistes de l'arxiu, i els seus discos haurien deixat de comptar sense dir res.
import * as E from './escoltes.js?v=16';
import * as AA from './altreartista.js?v=1';

const llista = s => { try { const v = s ? JSON.parse(s) : []; return Array.isArray(v) ? v : []; } catch { return []; } };
// Els artistes que no són a l'arxiu. «Outkast [feat. X]» és Outkast.
export function deFora(db, noms) {
  const st = db.prepare('SELECT nom_canonic, variants FROM artista'), hi = new Set();
  while (st.step()) { const a = st.getAsObject(); for (const n of [a.nom_canonic, ...llista(a.variants)]) hi.add(E.norm(n)); }
  st.free();
  return noms.filter(n => n && !hi.has(E.norm(n)) && !hi.has(AA.primerNom(n)));
}
// Els noms d'àlbum que no són de l'arxiu, amb totes les seves pistes per contestar, de totes les sessions.
const senseArxiu = (db, mb) => { const { nous, soltes } = E.discosNous(db, mb); return [...nous, ...soltes].filter(x => x.album); };
export const disc = (db, mb, clau) => senseArxiu(db, mb).find(x => x.clau === clau) || null;
export const discsDe = (db, mb, claus) => { const s = new Set(claus); return senseArxiu(db, mb).filter(x => s.has(x.clau)); };

const UNA = 'Només aquesta vegada';
// Una sessió. n: quants discos hi ha marcats; discs i artistes: els que no són a l'arxiu.
export const deSessio = (clau, n, discs, artistes, esc) => [`<button data-sfignora="${clau}">${UNA}</button>`,
  ...(discs.length ? [`<button data-sfignoradisc="${clau}">${discs.length > 1 ? 'Sempre un d\'aquests discos…' : n > 1 ? `Sempre el disc ${esc(discs[0].album)}` : 'Sempre aquest disc'}</button>`] : []),
  ...(artistes.length ? [`<button data-sfignorasempre="${clau}">Sempre, ${artistes.length === 1 ? `tot el de ${esc(artistes[0])}` : 'tot el d\'un d\'aquests artistes…'}</button>`] : [])];
// Un disc nou. art: l'artista proposat; «tot el de» només surt si totes les pistes són seves: si no, el disc tornaria a mitges.
export function deNou(db, x, art, esc) {
  const ids = x.scr.map(Number).filter(Number.isInteger), st = db.prepare(`SELECT DISTINCT artista FROM scrobble WHERE id IN (${ids.join(',') || 0})`), arts = [];
  while (st.step()) arts.push(st.getAsObject().artista); st.free();
  const seu = art && art !== AA.VARIOUS && deFora(db, [art]).length && arts.every(a => E.esIgnoratSempre([art], a));
  return [`<button data-sfnouignora="${esc(x.clau)}">${UNA}</button>`, `<button data-sfnouignorasempre="${esc(x.clau)}">Sempre aquest disc</button>`,
    ...(seu ? [`<button data-ignoraart="${esc(art)}">Sempre, tot el de ${esc(art)}</button>`] : [])];
}
