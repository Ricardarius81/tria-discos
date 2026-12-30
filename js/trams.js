// Obra XXXII (30-12): els TRAMS, les pauses d'una sola obra (els actes d'una òpera, les parts d'una Passió). «Part» feia dues feines: un
// disc d'una caixa (Gould, una obra darrere l'altra) i una pausa dins d'una obra (Parsifal). Una obra sola entra sencera, sense Parts, duri
// el que duri, i les sessions de dies diferents sumen una escolta amb la regla dels 7 dies (ACT-701); els trams només diuen on es pot parar.
//  · Edició.trams (estructura 21), JSON [{ numero, nom, durada }]. Surten de les pistes de MusicBrainz quan entra l'obra per la safata, o a mà.
//  · Els actes, com sempre (actes.js). «Teil», «Part», «Parte» i «Pars», només si ho diuen TOTES les pistes i l'obra passa de 160′: una
//    cançó que es digui «Part 2» no ha de fer trams.
//  · El filtre de temps (ACT-1046) i, un dia, La Gramola: una obra per començar val sencera o pel seu primer tram; una de començada fa menys de
//    7 dies, pel que en queda o pel tram que ve. Un tram solt d'una obra que no s'ha començat no surt mai.
import { numeroDActe, partsPerActe } from './actes.js?v=1';
import { LLINDAR, ENTERA, FINESTRA_COMPLETAR, OBRA_LLARGA, mateixaPista } from './escoltes.js?v=16';

const files = (db, sql, p = []) => { const s = db.prepare(sql), out = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()); } finally { s.free(); } return out; };
export const ROMANS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const PARAULES = { first: 1, second: 2, third: 3, one: 1, two: 2, three: 3, erster: 1, zweiter: 2, dritter: 3, vierter: 4, funfter: 5, sechster: 6,
  prima: 1, seconda: 2, terza: 3, primera: 1, segunda: 2, tercera: 3, segona: 2, premiere: 1, deuxieme: 2, seconde: 2, troisieme: 3 };
const RE = /\b(?:teil|part|parte|pars|partie)\.?\s+(\d|viii|vii|vi|iv|ix|v|i{1,3}|one|two|three|prima|seconda|terza|primera|segunda|tercera)\b|\b([a-z]+|\d\.)\s+(?:teil|part|parte|partie)\b/g;
const net = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function numeroDeTeil(pista) {
  for (const m of net(pista).matchAll(RE)) {
    const w = m[1] || m[2].replace('.', ''), r = ROMANS.indexOf(w.toUpperCase());
    if (/^\d$/.test(w) && +w > 0) return +w;
    if (r > 0) return r;
    if (PARAULES[w]) return PARAULES[w];
  }
  return null;
}
const nomActe = n => 'Acte ' + (ROMANS[n] || n);
// pistes: [{ title, length (ms) }], com les dona MusicBrainz. Torna els trams o null.
export function tramsDe(pistes) {
  const actes = partsPerActe(pistes);
  if (actes) return deActes(actes);
  if (!pistes?.length || !pistes.every(p => p.length > 0) || pistes.reduce((a, p) => a + p.length, 0) <= OBRA_LLARGA * 60e3) return null;
  const ns = pistes.map(p => numeroDeTeil(p.title)); if (ns.some(n => n === null)) return null;
  const per = new Map(); ns.forEach((n, i) => per.set(n, (per.get(n) || 0) + pistes[i].length));
  return per.size < 2 ? null : [...per].sort((a, b) => a[0] - b[0]).map(([numero, ms]) => ({ numero, nom: 'Part ' + (ROMANS[numero] || numero), durada: Math.round(ms / 60e3) }));
}
export const deActes = actes => actes?.length ? actes.map(a => ({ numero: a.numero, nom: nomActe(a.numero), durada: a.durada })) : null;
export const llegeix = t => { if (Array.isArray(t)) return t; try { const v = t ? JSON.parse(t) : []; return Array.isArray(v) ? v : []; } catch { return []; } };
const numeroDe = (trams, pista) => /^Acte/.test(trams[0]?.nom || '') ? numeroDActe(pista) : numeroDeTeil(pista);

// El que està en marxa: per a cada edició i part, l'última unió si la seva última pista és de fa menys de 7 dies. cob: el que ha sonat, de 0 a 1.
// Camps: Escolta.unio, Escolta.completitud, Escolta.part_id, Scrobble.listened_at, Scrobble.pista, Scrobble.duration_ms.
export function enMarxa(db, ara = Date.now()) {
  const des = new Date(ara - FINESTRA_COMPLETAR).toISOString(), per = new Map(), out = new Map();
  for (const f of files(db, `SELECT s.id, s.edicio_id, s.part_id, COALESCE(s.unio, s.id) AS u, s.completitud, p.pista, p.duration_ms, p.recording_msid, p.listened_at
      FROM escolta s JOIN scrobble p ON p.escolta_id = s.id WHERE COALESCE(s.unio, s.id) IN
        (SELECT COALESCE(e.unio, e.id) FROM escolta e JOIN scrobble q ON q.escolta_id = e.id WHERE q.listened_at >= ?)`, [des])) {
    const x = per.get(f.u) || per.set(f.u, { clau: f.edicio_id + '|' + (f.part_id ?? ''), tn: '', trossos: new Map(), pistes: [] }).get(f.u);
    x.trossos.set(f.id, f.completitud || 0); if (f.listened_at > x.tn) x.tn = f.listened_at;
    if (!x.pistes.some(p => mateixaPista(p, f))) x.pistes.push(f);
  }
  for (const x of per.values()) { x.cob = [...x.trossos.values()].reduce((a, b) => a + b, 0); const v = out.get(x.clau); if (!v || x.tn > v.tn) out.set(x.clau, x); }
  return out;
}
// Els números amb què un disc es pot triar, de més gran a més petit: [{ m, txt }]. txt null: el disc sencer, com sempre.
export function opcions(d, marxa) {
  if (!d || d.esperant || !d.min) return [];
  const trams = d.viva ? [] : llegeix(d.trams), x = marxa.get(d.id + '|' + (d.viva?.id ?? '')), out = [];
  if (x && x.cob > 0 && x.cob < (trams.length ? ENTERA : LLINDAR) - 1e-9) {
    const queda = Math.max(1, Math.round(d.min * (1 - x.cob))); out.push({ m: queda, txt: `Et queden ${queda}′` });
    const sonat = new Map(); for (const p of x.pistes) { const n = numeroDe(trams, p.pista); if (n !== null) sonat.set(n, (sonat.get(n) || 0) + (p.duration_ms || 0)); }
    const seg = sonat.size ? trams.find(t => (sonat.get(t.numero) || 0) < LLINDAR * t.durada * 60e3) : null;
    if (seg && seg.durada < queda) out.push({ m: seg.durada, txt: `Continua · ${seg.nom} · ${seg.durada}′` });
  } else {
    out.push({ m: d.min, txt: null });
    if (trams.length > 1) out.push({ m: trams[0].durada, txt: `Comença · ${trams[0].nom} · ${trams[0].durada}′` });
  }
  return out;
}
// ───────── el que es pinta ─────────
export const llista = (trams, esc) => trams.map(t => `${esc(t.nom)} · ${t.durada}′`).join('<br>');
export const blocSafata = (clau, trams, esc, font) => `<p class="sf-q" data-sftrams="${esc(clau)}">Una sola obra, en ${trams.length} trams <small class="gris">· ${font}</small></p><p class="sf-pre">${llista(trams, esc)}</p>`;
export const blocFitxa = (d, esc) => { const t = llegeix(d.trams); return t.length ? `<h3 style="margin:18px 0 4px">Els trams</h3><p class="fitxa-trams">${llista(t, esc)}</p><p class="gris" style="font-size:12.5px">És una sola obra: compta una escolta quan l'has sentida sencera, encara que sigui en dies diferents, si entre un i l'altre no passen més de 7 dies.</p>` : ''; };
