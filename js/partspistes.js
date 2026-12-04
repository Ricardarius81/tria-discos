// Obra IX b (v1.64, §8.4, §8.5, §8.1, §8.3): les pistes de cada Part, «Divideix en parts», els membres d'una col·laboració
// i el format «streaming». Fitxer nou (ACT-756).
//  · ACT-946, ACT-947: Part.pistes (estructura 17), el nom i la durada de cada pista d'una Part, disc per disc. Al càlcul de
//    les escoltes (escoltes.js), just darrere del nom de la Part: una pista va a la Part on casen el seu nom normalitzat i la
//    seva durada (±2 s, la regla de «la mateixa pista», ACT-694); si casa en dues, no decideix i segueix la cadena.
//    Decisió de construcció, PER RATIFICAR (ACT-947): en comparar títols s'ignoren els afegits de remasterització al final
//    («– Remastered 2011», «(2009 Remaster)»…).
//  · ACT-948, ACT-949: «Divideix en parts», a la fitxa de tota edició sense Parts: «una per disc» per defecte, editable, amb
//    les pistes per disc de MusicBrainz (iTunes de respald). Nom i durada de cada Part sense escriure res.
//  · ACT-959: Artista.membres (estructura 17), la llista dels artistes de l'arxiu que formen una col·laboració. El disc de la
//    col·laboració surt a la fitxa de cada membre, i el preferent i el proper el veuen.
//  · ACT-952, ACT-961 (3): una edició guanya el format «streaming» quan una escolta de ListenBrainz s'hi emparella; la màquina
//    no suposa res més. Decisió de construcció, PER RATIFICAR: no si el canal de l'edició és AIMP (fitxers baixats, no streaming).
const files = (db, sql, p = []) => {
  const st = db.prepare(sql); st.bind(p);
  const out = []; let cols = null;
  while (st.step()) { const v = st.get(); cols ||= st.getColumnNames(); const o = {}; for (let i = 0; i < cols.length; i++) o[cols[i]] = v[i]; out.push(o); }
  st.free(); return out;
};
const un = (db, sql, p = []) => files(db, sql, p)[0] || null;
const llista = s => { try { const v = s ? JSON.parse(s) : []; return Array.isArray(v) ? v : []; } catch { return []; } };
const norm0 = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

export const MARGE_PISTA_MS = 2000;   // ACT-694, ACT-947: ±2 s
// «Song – Remastered 2011», «Song (2009 Remaster)», «Song - 2011 Remastered Version», «Song [Remastered]».
const REMASTER = /\s*(?:[-–—]\s*|[([]\s*)(?:\d{4}\s+)?(?:digital(?:ly)?\s+)?remaster(?:ed|izado)?(?:\s+(?:version|edition|\d{4}))*\s*[)\]]?\s*$/i;
export const senseRemaster = t => String(t ?? '').replace(REMASTER, '').trim() || String(t ?? '');
export const normPista = t => norm0(senseRemaster(t));

export const pistesDe = p => llista(p?.pistes).filter(x => x && x.titol);

// La Part d'una pista pel seu nom i la seva durada. parts: [{ id, pistes }]. Torna l'id o null (cap, o més d'una).
export function partPerPista(parts, pista, durMs) {
  const n = normPista(pista); if (!n || !(durMs > 0)) return null;
  const casen = parts.filter(p => pistesDe(p).some(x => x.ms > 0 && normPista(x.titol) === n && Math.abs(x.ms - durMs) <= MARGE_PISTA_MS));
  return casen.length === 1 ? casen[0].id : null;
}

// ───────── «Divideix en parts» ─────────
// Els discos d'una edició, de MusicBrainz (el release desat, o el primer de la cerca amb el mateix títol que porta pistes) o,
// si no respon o no el té, d'iTunes. Torna { font, discos: [{ n, titol, pistes: [{ titol, ms }] }] } o { error } o { sense }.
// Obra X b (ACT-973): amb el release dels scrobbles (deEscoltes), es tria entre els de MusicBrainz del mateix títol amb les
// mateixes pistes el de més mitjans, i en empat el CD (obraXb.js). Les consultes a MusicBrainz, amb el tall i els reintents de
// la IX (ACT-965 1); iTunes només després, avisat. El release desat a la fitxa (ACT-841 4) es fa servir tal qual.
import { jsonMB } from './discografia.js?v=3';
import { triaRelease, pistesDelRelease } from './obraXb.js?v=1';
const MB = 'https://musicbrainz.org/ws/2', IT = 'https://itunes.apple.com';
async function json(u, ms = 20e3) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(u, { headers: { Accept: 'application/json' }, signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
const espera = ms => new Promise(f => setTimeout(f, ms));
const discosMB = rel => (rel.media || []).map((m, i) => ({ n: m.position || i + 1, titol: m.title || '', pistes: (m.tracks || []).map(t => ({ titol: t.title, ms: t.length || null })) }))
  .filter(d => d.pistes.length);
export async function discosDeLEdicio({ art, titol, release = null, deEscoltes = false }) {
  if (!navigator.onLine) return { sense: true };
  let errMB = null;
  const q = `release:"${String(titol).replace(/"/g, '')}" AND artist:"${String(art).replace(/"/g, '')}"`;
  try {
    let id = release;
    if (id && deEscoltes) {
      // ACT-973: el release dels scrobbles només diu quantes pistes té; els discos, el de més mitjans amb les mateixes pistes.
      const ref = await jsonMB(`${MB}/release/${encodeURIComponent(id)}?inc=recordings&fmt=json`);
      const n = pistesDelRelease(ref);
      let tria = null;
      if (n) { try { await espera(1100); tria = triaRelease((await jsonMB(`${MB}/release/?query=${encodeURIComponent(q)}&fmt=json&limit=25`)).releases, titol, n); } catch {} }
      if (tria && tria.id !== id && (tria.media || []).length > (ref.media || []).length) {
        await espera(1100);
        const d = discosMB(await jsonMB(`${MB}/release/${encodeURIComponent(tria.id)}?inc=recordings&fmt=json`));
        if (d.length) return { font: 'MusicBrainz', release: tria.id, discos: d };
      }
      const d = discosMB(ref);
      if (d.length) return { font: 'MusicBrainz', release: id, discos: d };
      id = null;
    }
    if (!id) {
      const r = await jsonMB(`${MB}/release/?query=${encodeURIComponent(q)}&fmt=json&limit=10`);
      const rels = (r.releases || []).filter(x => norm0(x.title) === norm0(titol));
      id = (rels.find(x => (x['track-count'] || 0) > 0 && (x.media || []).length > 1) || rels[0])?.id || null;
      if (id) await espera(1100);
    }
    if (id) {
      const d = discosMB(await jsonMB(`${MB}/release/${encodeURIComponent(id)}?inc=recordings&fmt=json`));
      if (d.length) return { font: 'MusicBrainz', release: id, discos: d };
    }
  } catch (e) { errMB = e.message; }
  try {
    const s = await json(`${IT}/search?term=${encodeURIComponent(art + ' ' + titol)}&entity=album&limit=10`);
    const al = (s.results || []).find(x => norm0(x.collectionName) === norm0(titol)) || null;
    if (al) {
      const l = await json(`${IT}/lookup?id=${al.collectionId}&entity=song`);
      const per = new Map();
      for (const t of (l.results || []).filter(x => x.wrapperType === 'track')) {
        const n = t.discNumber || 1; if (!per.has(n)) per.set(n, []);
        per.get(n).push({ i: t.trackNumber || 0, titol: t.trackName, ms: t.trackTimeMillis || null });
      }
      const d = [...per.keys()].sort((a, b) => a - b).map(n => ({ n, titol: '', pistes: per.get(n).sort((a, b) => a.i - b.i).map(({ titol, ms }) => ({ titol, ms })) }));
      if (d.length) return { font: 'iTunes', discos: d, avis: errMB ? `MusicBrainz no respon (${errMB}).` : 'MusicBrainz no el té.' };
    }
  } catch {}
  return { error: errMB ? `MusicBrainz no respon (${errMB}) i iTunes no el troba.` : 'Ni MusicBrainz ni iTunes no el troben.' };
}
// La proposta per defecte, «una per disc» (ACT-949): cada disc, una Part, amb el seu nom (el del disc a MusicBrainz o «CD n»).
export const unaPerDisc = discos => discos.map((d, i) => ({ grup: i + 1, nom: d.titol || 'CD ' + d.n }));
// Les Parts que surten d'una proposta: els discos amb el mateix grup, junts (en ordre). [{ numero, nom, durada, pistes }].
export function partsDeLaProposta(discos, prop) {
  const grups = [];
  discos.forEach((d, i) => {
    const g = prop[i]?.grup ?? i + 1;
    let x = grups.find(y => y.grup === g);
    if (!x) { x = { grup: g, nom: prop[i]?.nom || d.titol || 'CD ' + d.n, pistes: [] }; grups.push(x); }
    x.pistes.push(...d.pistes.map(t => ({ disc: d.n, titol: t.titol, ms: t.ms })));
  });
  return grups.map((g, i) => {
    const ms = g.pistes.reduce((s, t) => s + (t.ms || 0), 0);
    return { numero: i + 1, nom: String(g.nom || '').trim() || 'Part ' + (i + 1), durada: ms > 0 ? Math.max(1, Math.round(ms / 60000)) : null, pistes: g.pistes };
  });
}
// Desa les Parts a una edició que no en té. La viva, la primera si l'edició és en rotació (com les òperes, ACT-777).
export const divideix = (edicioId, parts) => db => {
  if (un(db, 'SELECT 1 AS x FROM part WHERE edicio_id = ?', [edicioId])) return { error: 'Aquesta edició ja té parts.' };
  if (!parts?.length || parts.length < 2) return { error: 'Calen dues parts o més.' };
  const e = un(db, 'SELECT rotacio_actual FROM edicio WHERE id = ?', [edicioId]); if (!e) return { error: 'No trobo l\'edició.' };
  parts.forEach((p, i) => db.run('INSERT INTO part (edicio_id, numero, nom, durada, rotacio_actual, pistes) VALUES (?, ?, ?, ?, ?, ?)',
    [edicioId, p.numero, p.nom, p.durada ?? null, e.rotacio_actual && i === 0 ? 1 : 0, JSON.stringify(p.pistes || [])]));
  return { n: parts.length };
};

// ───────── els membres d'una col·laboració (ACT-959) ─────────
// Els artistes que són col·laboracions on surt aquest artista com a membre.
export function colaboracionsDe(db, artistaId) {
  const id = Number(artistaId);
  return files(db, "SELECT id, membres FROM artista WHERE membres IS NOT NULL AND TRIM(membres) NOT IN ('', '[]')")
    .filter(a => llista(a.membres).map(Number).includes(id)).map(a => Number(a.id));
}
// L'artista i les col·laboracions on és membre: els id per buscar «els seus discos».
export const ambColaboracions = (db, artistaId) => [Number(artistaId), ...colaboracionsDe(db, artistaId)];
export const membresDe = (db, artistaId) => llista(un(db, 'SELECT membres FROM artista WHERE id = ?', [artistaId])?.membres).map(Number);
export const posaMembres = (artistaId, ids) => db => db.run('UPDATE artista SET membres = ? WHERE id = ?', [ids?.length ? JSON.stringify(ids.map(Number)) : null, artistaId]);

// ───────── «streaming» quan s'hi emparella una escolta de ListenBrainz (ACT-961 3) ─────────
// Una sola ordre, i només toca les edicions que no el tenen: si no n'hi ha cap, no canvia res.
export function marcaStreaming(db) {
  db.run(`UPDATE edicio SET formats = CASE WHEN formats IS NULL OR TRIM(formats) IN ('', '[]') THEN '["streaming"]'
                                           ELSE substr(TRIM(formats), 1, length(TRIM(formats)) - 1) || ',"streaming"]' END
          WHERE COALESCE(app_escolta, '') <> 'aimp' AND COALESCE(formats, '') NOT LIKE '%"streaming"%'
            AND (formats IS NULL OR TRIM(formats) IN ('', '[]') OR TRIM(formats) LIKE '[%]')
            AND id IN (SELECT edicio_id FROM escolta WHERE origen = 'listenbrainz')`);
  return db.getRowsModified();
}
