// Obra XXVII (ACT-1105): les cançons que són d'un disc que ja tinc. Neix de Long Trax 2,5 (ACT-1103): un recopilatori fet amb una
// llista d'Amazon arriba amb el nom de cada single, i la safata hi veia nou discos. Dues portes, una sola escriptura:
//  · EL ▶ COM A PISTA: si després de «Escoltar ara» sonen noms que la màquina no coneix, pregunta un sol cop si són d'aquell disc.
//  · «SÓN D'UN DISC QUE JA TINC»: Ricard marca les cançons d'una targeta i tria el disc. També és la sortida del «No és cap d'aquestes».
// Totes dues escriuen Edició.Emparellaments, com la pregunta 2 (§8.8): el nom queda recordat i no es torna a preguntar.
//
// De quin ▶ parla (camps: Edició.darrera_obertura, Scrobble.listened_at, Scrobble.compte, Scrobble.album, Edició.durada_total):
//  · la primera pista ha de començar dins dels 5 minuts següents al ▶ (OBERTURA, sense calibrar; mesurat el 28-12: en 49 de 50 casos
//    el que sona és el disc del ▶, i el que falta és Long Trax 2,5);
//  · la tanda són les pistes següents de la mateixa compte, desconegudes o ja d'aquest disc. S'acaba quan sona un altre disc
//    conegut, quan es toca el ▶ d'un altre, quan la durada del disc ja és coberta (E.ENTERA) o a les 15 hores;
//  · si la primera pista ja és d'aquest disc, només es pregunta si a la tanda ja hi ha dos noms d'àlbum diferents: el disc es comporta
//    com un recopilatori. Si no, un disc deixat a mitges faria preguntar per qualsevol altre disc nou que sonés després.
// El ▶ és una pista i no una prova: mai no s'empareja sol (§8.8). «No» es recorda per a aquell ▶ (meta, «play-no»).
// Límit dit: només es recorda l'últim ▶ de cada edició, i si la música s'obre fora de l'app no n'hi ha cap; per això hi ha la segona porta.
import * as E from './escoltes.js?v=16';

const files = (db, sql, p = []) => { const s = db.prepare(sql), out = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()); } finally { s.free(); } return out; };
const meta = (db, k) => { try { return JSON.parse(files(db, 'SELECT valor FROM meta WHERE clau = ?', [k])[0]?.valor || '[]'); } catch { return []; } };
const desaMeta = (db, k, v) => db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [k, JSON.stringify(v)]);
export const OBERTURA = 5 * 60e3;
const NO = 'play-no';
export const clauNom = s => s.album ? E.norm(s.album) : E.clauMsid(s.recording_msid);
const ISO = t => new Date(t).toISOString();

// Les cançons diferents d'unes pistes, i els seus minuts.
export function mida(scr) {
  const u = []; for (const s of scr) if (!u.some(x => E.mateixaPista(x, s))) u.push(s);
  return { n: u.length, ms: u.reduce((a, s) => a + (s.duration_ms || 0), 0) };
}
const noms = scr => [...new Map(scr.map(s => [clauNom(s), { clau: clauNom(s), album: s.album || null, recording_msid: s.recording_msid }])).values()];

export function propostes(db) {
  const soltes = files(db, "SELECT MIN(listened_at) AS a, MAX(listened_at) AS b FROM scrobble WHERE estat != 'ignorat' AND escolta_id IS NULL AND llista_id IS NULL")[0];
  if (!soltes?.a) return [];
  const obertes = files(db, `SELECT e.id, e.darrera_obertura AS o, e.durada_total, e.portada, a.titol, ar.nom_canonic AS art FROM edicio e JOIN album a ON a.id = e.album_id
                             JOIN artista ar ON ar.id = a.artista_id WHERE e.darrera_obertura >= ? AND e.darrera_obertura <= ? ORDER BY e.darrera_obertura DESC`,
                        [ISO(Date.parse(soltes.a) - E.FINESTRA_ESCOLTA), soltes.b]);
  if (!obertes.length) return [];
  const casa = E.casaAmbEdicio(db), no = new Set(meta(db, NO)), out = [], agafats = new Set();
  obertes.forEach((e, i) => {
    const clau = e.id + '|' + e.o; if (no.has(clau)) return;
    const t0 = Date.parse(e.o), fi = Math.min(t0 + E.FINESTRA_ESCOLTA, i ? Date.parse(obertes[i - 1].o) : Infinity);   // fins al ▶ següent
    const scr = files(db, `SELECT id, compte, listened_at, artista, pista, album, duration_ms, recording_msid, llista_id FROM scrobble
                           WHERE estat != 'ignorat' AND listened_at >= ? AND listened_at < ? ORDER BY listened_at, id`, [e.o, ISO(fi)]);
    const cap = scr[0]; if (!cap || Date.parse(cap.listened_at) - t0 > OBERTURA) return;
    const tanda = [];
    for (const s of scr) {
      if (s.compte !== cap.compte) continue;
      const ed = casa(s); if (ed && ed !== e.id) break;
      if (e.durada_total && mida(tanda).ms >= E.ENTERA * e.durada_total * 60e3) break;
      tanda.push({ ...s, ed });
    }
    const noves = tanda.filter(s => !s.ed && !s.llista_id); if (!noves.length) return;
    if (tanda[0].ed && new Set(tanda.filter(s => s.ed).map(clauNom)).size < 2) return;
    const ns = noms(noves).filter(x => !agafats.has(x.clau)); if (!ns.length) return;
    ns.forEach(x => agafats.add(x.clau));
    const m = mida(tanda);
    out.push({ clau, id: e.id, titol: e.titol, art: e.art, portada: e.portada, durada_total: e.durada_total, hora: e.o, noms: ns, n: m.n, minuts: Math.round(m.ms / 60e3), pistes: noves.map(s => s.id) });
  });
  return out;
}
// El títol i l'artista d'un nom, tal com van arribar.
export const propietat = (db, x) => { const s = files(db, `SELECT artista, pista FROM scrobble WHERE ${x.album ? 'album' : 'recording_msid'} = ? LIMIT 1`, [x.album || x.recording_msid])[0] || {}; return { titol: x.album || s.pista, art: s.artista }; };
export const cobertes = ps => new Map(ps.flatMap(p => p.noms.map(x => [x.clau, p])));
export const noHoSon = clau => db => desaMeta(db, NO, [...meta(db, NO).filter(x => x !== clau), clau].slice(-50));

// L'única escriptura: cada nom, a l'edició; surt dels rebutjats i dels «És un disc», perquè cap altra regla no el torni a fer disc nou.
export const confirma = (edicioId, ns) => db => {
  const claus = new Set(ns.map(x => x.clau));
  const desDe = files(db, "SELECT listened_at, album, recording_msid FROM scrobble WHERE estat != 'ignorat' AND escolta_id IS NULL ORDER BY listened_at").find(s => claus.has(clauNom(s)))?.listened_at ?? null;
  for (const x of ns) E.confirmaEdicio(edicioId, x)(db);
  for (const k of ['emparellaments-rebutjats', 'es-un-disc']) { const l = meta(db, k), q = l.filter(x => !claus.has(x)); if (q.length !== l.length) desaMeta(db, k, q); }
  if (desDe) E.recalcula(db, { desDe });
  return ns.length;
};

// ───────── el que es pinta ─────────
const cancons = n => n === 1 ? 'una cançó' : n + ' cançons';
export const etiqueta = n => n === 1 ? 'És d\'un disc que ja tinc' : 'Són d\'un disc que ja tinc';
export const targeta = (p, esc, minDisc, hm) => `<div class="sf-card sf-play" data-play="${esc(p.clau)}"><span class="sf-tipus">Del ▶ de les ${hm(p.hora)}</span>
    ${minDisc(p)}<p class="sf-q">${p.noms.length === 1 ? 'És aquest disc?' : 'Són d\'aquest disc?'}</p>
    <p class="sf-pre">${cancons(p.n)} · ${p.minuts}′ de ${p.durada_total}′: ${p.noms.slice(0, 3).map(x => esc(x.album || 'sense àlbum')).join(', ')}${p.noms.length > 3 ? '…' : ''}</p>
    <div class="sf-chips"><button class="principal" data-sdplay="si|${esc(p.clau)}">${p.noms.length === 1 ? 'Sí, ho és' : 'Sí, totes'}</button>
      ${p.noms.length > 1 ? `<button data-sdplay="tria|${esc(p.clau)}">Només algunes</button>` : ''}<button data-sdplay="no|${esc(p.clau)}">No</button></div></div>`;

// Els discos per triar: primer els de l'artista de les cançons marcades, després els que són en rotació; amb filtre, tot l'arxiu.
// primers: les altres edicions que la pregunta 2 hi trobava semblants (obra XXX, ACT-1115), al davant de tot.
export function discos(db, artistes, filtre = '', primers = []) {
  const f = E.norm(filtre);
  const tots = files(db, `SELECT e.id, e.nom_edicio, e.durada_total, e.rotacio_actual, e.portada, a.titol, ar.nom_canonic AS art FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id`);
  if (f) return tots.filter(x => E.norm(x.art + x.titol + (x.nom_edicio || '')).includes(f) || E.norm(x.titol + x.art).includes(f)).slice(0, 30);
  const seus = new Set(artistes.flatMap(a => E.candidates(db, { album: null, artista: a })).map(x => x.id));
  const semblen = primers.map(id => tots.find(x => x.id === id)).filter(Boolean), resta = tots.filter(x => !primers.includes(x.id));
  return [...semblen, ...resta.filter(x => seus.has(x.id)).sort((a, b) => b.rotacio_actual - a.rotacio_actual), ...resta.filter(x => !seus.has(x.id) && x.rotacio_actual)].slice(0, 30);
}
export const llistaDiscos = (ds, esc, IMG, inicials) => ds.map(x => `<button class="sd-disc" data-sddisc="${x.id}"><span class="hcob">${esc(inicials(x.art))}${x.portada ? IMG(x.portada) : ''}</span>
    <span class="sd-txt"><b>${esc(x.titol)}</b><small>${esc(x.art)}${x.nom_edicio ? ' · ' + esc(x.nom_edicio) : ''}${x.rotacio_actual ? ' · en rotació' : ''}</small></span><span class="sd-min">${x.durada_total}′</span></button>`).join('')
  || '<p class="gris">Cap disc amb aquest nom.</p>';
export const full = (st, esc, llista) => `<h3>${etiqueta(st.noms.length)}</h3>
    <p>${st.noms.length > 1 ? 'Marca les cançons i toca el disc.' : 'Toca el disc.'} El nom queda recordat: la propera vegada hi anirà sol.</p>
    <div class="sd-noms">${st.noms.map(x => `<button class="sd-nom ${st.tria.has(x.clau) ? 'triat' : ''}" data-sdnom="${esc(x.clau)}" aria-pressed="${st.tria.has(x.clau)}">
      <i aria-hidden="true"></i><span><b>${esc(x.titol)}</b><small>${esc(x.art || '')}</small></span></button>`).join('')}</div>
    <label class="camp"><span>Quin disc?</span><input id="inSonDisc" type="search" autocomplete="off" placeholder="busca a tot l'arxiu"></label>
    <div id="sdDiscos">${llista}</div>`;
