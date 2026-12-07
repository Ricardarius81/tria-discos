// Obra XII (a), ACT-994: dues fonts noves de portades per als discos nous. Fitxer nou (ACT-756).
//  1. BANDCAMP, EXACTA: la tasca de la bústia ja obre la pàgina de l'àlbum per treure'n el codi; des d'ara n'anota també la
//     imatge a la sisena columna del full de codis («portada»). La màquina la recull com el codi. Es desa amb
//     portada_origen = 'bandcamp'.
//  2. ITUNES, DE RESPALD: quan MusicBrainz no respon o no té portada, la sonda la busca a iTunes (accepta crides des de
//     l'app, ACT-941). És una endevinada pel títol, com la de MusicBrainz: es desa amb portada_origen = 'sonda' i
//     l'escolta exacta la substitueix; «Treu-la» de «Canvia la portada» és el «No és aquesta».
// Camps: Edició.portada, Edició.portada_origen, meta «bcportada:E<id>», full tria-discos-bustia-codis (columna F).
import { sondaPortada } from './imatges.js?v=5';

const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const IT = 'https://itunes.apple.com/search';

// ───────── iTunes ─────────
// Un àlbum d'iTunes és el bo si el títol coincideix (tal com és, sense el que va entre parèntesis, i sense « - EP» o
// « - Single», que iTunes hi enganxa) i l'artista és el mateix (el nom sencer o un dels noms d'un crèdit compartit).
// Si n'hi ha uns quants, el més antic, com a MusicBrainz. Torna l'adreça de la imatge a 600 px, o null.
const sensePar = t => String(t || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s*\[[^\]]*\]\s*/g, ' ').trim();
const senseSufix = t => String(t || '').replace(/\s+-\s+(EP|Single)$/i, '').trim();
const titolsDe = t => new Set([norm(t), norm(sensePar(t))].filter(Boolean));
export function artistaEs(nomItunes, art) {
  const n = norm(art); if (!n) return false;
  if (norm(nomItunes) === n) return true;
  return String(nomItunes || '').split(/\s*(?:,|&|\band\b|\/|\+)\s*/i).some(x => norm(x) === n);
}
export async function sondaItunes({ art, titol }) {
  const t = sensePar(titol) || titol;
  const r = await fetch(`${IT}?term=${encodeURIComponent(`${art} ${t}`)}&entity=album&limit=25`, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error('iTunes HTTP ' + r.status);
  const j = await r.json(), bons = titolsDe(titol);
  const l = (j.results || [])
    .filter(x => x.artworkUrl100 && artistaEs(x.artistName, art))
    .filter(x => { const c = senseSufix(x.collectionName); return bons.has(norm(c)) || bons.has(norm(sensePar(c))); })
    .sort((a, b) => String(a.releaseDate || '9').localeCompare(String(b.releaseDate || '9')));
  return l.length ? l[0].artworkUrl100.replace(/\/\d+x\d+(bb)?\.(jpg|png|webp)$/i, '/600x600bb.$2') : null;
}
export const esPortadaItunes = ref => /^https:\/\/[^/]*mzstatic\.com\//.test(ref || '');

// La sonda amb el respald (ACT-994 2): primer MusicBrainz, com sempre; si no respon o no troba portada, iTunes.
// Si MusicBrainz no ha respost i iTunes tampoc no troba res, es torna l'error de MusicBrainz: la sonda no apunta el disc
// com a «provat» i ho torna a provar la propera vegada, com abans (decisió de construcció, per ratificar).
export async function sondaPortadaAmbRespald(x) {
  let errMB = null;
  try { const r = await sondaPortada(x); if (r) return r; } catch (e) { errMB = e; }
  let it = null;
  try { it = await sondaItunes(x); } catch (e) { if (!errMB) throw e; }
  if (it) return it;
  if (errMB) throw errMB;
  return null;
}

// ───────── Bandcamp, per la bústia ─────────
// La imatge de la pàgina de l'àlbum: només una adreça de les imatges de Bandcamp (bcbits.com), mai qualsevol cosa del full.
export const esPortadaBandcamp = ref => /^https:\/\/[a-z0-9-]+\.bcbits\.com\/img\/[^\s,"']+$/i.test(ref || '');
const META_BC = id => 'bcportada:E' + id;
// Les files del full de codis amb portada → Edició.portada. Regles (ACT-994 1):
//  · Només claus d'edició (E…): les parts tenen la portada només a mà (ACT-624).
//  · Mai trepitja la que ha triat o pujat Ricard, ni la de l'escolta (l'exacta de MusicBrainz, que també és bona):
//    entra si no n'hi ha cap, si n'hi ha una d'endevinada ('sonda') o si Ricard va treure l'endevinada ('rebutjada').
//  · Cada edició la rep UNA vegada: es recorda a meta «bcportada:E<id>». Si després Ricard la treu, el full (que només
//    creix) no la torna a posar a cada obertura (decisió de construcció, per ratificar).
// Torna quantes ha posat. Si no hi ha res a canviar, no escriu res.
export const aplicaPortadesBC = files_ => db => {
  let n = 0;
  for (const f of files_ || []) {
    const m = String(f.clau || '').match(/^E(\d+)(?:\.\d+)?$/), url = String(f.portada || '').trim();
    if (!m || !esPortadaBandcamp(url)) continue;
    const id = +m[1];
    const ja = db.exec('SELECT 1 FROM meta WHERE clau = ?', [META_BC(id)]);
    if (ja.length && ja[0].values.length) continue;
    const e = db.exec('SELECT portada_origen FROM edicio WHERE id = ?', [id]);
    if (!e.length || !e[0].values.length) continue;
    const o = e[0].values[0][0];
    if (o === null || o === 'sonda' || o === 'rebutjada') {
      db.run("UPDATE edicio SET portada = ?, portada_origen = 'bandcamp' WHERE id = ?", [url, id]);
      n++;
    }
    db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [META_BC(id), url]);
  }
  return n;
};
