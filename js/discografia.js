// La discografia sencera d'un artista, per a «El proper de X» (obra VIII b, ACT-912 a ACT-914): MusicBrainz i, si no
// respon, iTunes de respald (obra IX b). Res no es desa ni es precarrega: es consulta quan Ricard toca el botó i s'oblida.
//
// Quins discos compten (ACT-651): estudi, directes, EP, discos de versions, bandes sonores, enregistraments de camp
// i discos a mitges amb un altre artista. Fora: recopilatoris, remescles, DJ-mix, mixtapes, senzills, demos,
// caixes, vídeos, entrevistes, spoken word, audiollibres i ràdio.
//
// Obra X b (ACT-968 7, ACT-926 7): fora el codi sense ús de l'anterior i el següent (vei, la cerca a la Wikipedia, les
// cronologies de l'infobox), que des de l'obra VIII b ja no cridava ningú.

const MB = 'https://musicbrainz.org/ws/2';
const ESPERA_MB = 1100;                 // MusicBrainz: com a màxim una consulta per segon

export const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const espera = ms => new Promise(r => setTimeout(r, ms));

// Obra IX (b), ACT-856 (b), ACT-928 i ACT-954: MusicBrainz falla sovint al primer intent (lent o caigut des de la connexió de
// Ricard: 11 s, i quatre fallades després de 25 a 80 s). Cada consulta es talla als TALL_MB ms i, si falla (xarxa, 5xx o
// 429), es torna a provar sola després d'una espera, com a molt REINTENTS_MB vegades. Xifres de Claude, sense calibrar.
// Al banc (tria-banc-ritme), les esperes són curtes perquè el banc no s'esperi segons.
const TALL_MB = 20e3;
export const REINTENTS_MB = 2;
const ESPERES_MB = (() => { try { if (localStorage.getItem('tria-banc-ritme')) return [60, 120]; } catch {} return [3000, 8000]; })();
async function json(u, mb) {
  for (let i = 0; ; i++) {
    const c = new AbortController(), tall = setTimeout(() => c.abort(), TALL_MB);
    try {
      const r = await fetch(u, { ...(mb ? { headers: { Accept: 'application/json' } } : {}), signal: c.signal });
      if (!r.ok) { const e = new Error('HTTP ' + r.status); e.reintentable = r.status >= 500 || r.status === 429; throw e; }
      return await r.json();
    } catch (e) {
      const reintentable = e.reintentable !== false && (e.reintentable || c.signal.aborted || e instanceof TypeError);
      if (!mb || !reintentable || i >= REINTENTS_MB) throw c.signal.aborted ? new Error('no respon') : e;
      await espera(ESPERES_MB[i] ?? ESPERES_MB.at(-1));
    } finally { clearTimeout(tall); }
  }
}

// Obra IX (b), ACT-941 (3): quan MusicBrainz no contesta, la discografia d'iTunes, de RESPALD. Accepta crides des de
// ricardarius81.github.io (access-control-allow-origin: *). Només els àlbums de l'artista (nom canònic o variant), un per
// títol, per data. iTunes no distingeix recopilatoris ni senzills: es diu a la pantalla. Camp: cap, és la llista del moment.
// Obra X b (ACT-973): «Divideix en parts» fa servir les mateixes consultes a MusicBrainz, amb el tall i els reintents.
export const jsonMB = u => json(u, true);

const IT = 'https://itunes.apple.com/search';
export async function discografiaITunes(art, noms) {
  const c = new AbortController(), tall = setTimeout(() => c.abort(), TALL_MB);
  try {
    const r = await fetch(`${IT}?term=${encodeURIComponent(art)}&entity=album&attribute=artistTerm&limit=200`, { signal: c.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const vistos = new Set();
    return ((await r.json()).results || [])
      .filter(x => x.collectionName && noms.has(norm(x.artistName)))
      .map(x => ({ titol: x.collectionName.replace(/\s*-\s*(Single|EP)$/i, m => m.includes('EP') ? ' (EP)' : ''), any: (x.releaseDate || '').slice(0, 4), data: (x.releaseDate || '9999').slice(0, 10),
                   tipus: /single$/i.test(x.collectionName) ? 'senzill' : '', font: 'iTunes' }))
      .filter(x => x.tipus !== 'senzill' && !vistos.has(norm(x.titol)) && vistos.add(norm(x.titol)))
      .sort((a, b) => a.data.localeCompare(b.data) || a.titol.localeCompare(b.titol));
  } finally { clearTimeout(tall); }
}

// ───────── els tipus (ACT-651) ─────────
// MusicBrainz: el tipus principal Album o EP, i com a secundaris només Live, Soundtrack o Field recording.
const SEC_MB = { Live: 'directe', Soundtrack: 'banda sonora', 'Field recording': 'enregistrament de camp' };
export function tipusMB(g) {
  const p = g['primary-type'], s = g['secondary-types'] || [];
  if (p !== 'Album' && p !== 'EP') return null;
  if (s.some(x => !SEC_MB[x])) return null;
  return s.length ? s.map(x => SEC_MB[x]).join(', ') : (p === 'EP' ? 'EP' : 'estudi');
}

// ───────── MusicBrainz ─────────
// Els artistes de MusicBrainz que es diuen com el nostre (pel nom o un àlies).
async function artistesMB(art, noms) {
  const j = await json(`${MB}/artist/?query=${encodeURIComponent(`artist:"${art}"`)}&fmt=json&limit=10`, true);
  return (j.artists || []).filter(a => noms.has(norm(a.name)) || (a.aliases || []).some(x => noms.has(norm(x.name))))
    .map(a => ({ id: a.id, nom: a.name, desamb: [a.disambiguation, a.country].filter(Boolean).join(' · ') }));
}
// La discografia d'un artista de MusicBrainz, només amb els tipus que entren, per data (sense data, al final).
export async function discografiaMB(id) {
  const tots = [];
  for (let off = 0, total = 1; off < total && off < 300; off += 100) {
    if (off) await espera(ESPERA_MB);
    const j = await json(`${MB}/release-group?artist=${encodeURIComponent(id)}&type=album|ep&limit=100&offset=${off}&fmt=json`, true);
    total = j['release-group-count'] || 0;
    tots.push(...(j['release-groups'] || []));
  }
  return tots.map(g => ({ g, tipus: tipusMB(g) })).filter(x => x.tipus)
    .map(({ g, tipus }) => ({ titol: g.title, any: (g['first-release-date'] || '').slice(0, 4), data: g['first-release-date'] || '9999', tipus, font: 'MusicBrainz', mbid: g.id }))
    .sort((a, b) => a.data.localeCompare(b.data) || a.titol.localeCompare(b.titol));
}

// La discografia sencera, per a «Tria de la discografia» i quan la partida no es troba (ACT-650).
// Si hi ha homònims a MusicBrainz, torna la llista perquè Ricard triï quin és: no se n'endevina cap.
export async function discografia({ art, noms, mbid = null }) {
  if (!navigator.onLine) return { sense: true };
  try {
    let id = mbid;
    if (!id) {
      const as = await artistesMB(art, noms);
      if (!as.length) return { motiu: 'MusicBrainz no coneix aquest artista', candidats: [] };
      if (as.length > 1) return { homonims: as };
      id = as[0].id; await espera(ESPERA_MB);
    }
    return { candidats: await discografiaMB(id), font: 'MusicBrainz', llista: true, mbid: id };
  } catch (e) {
    // MusicBrainz no ha contestat ni als reintents: iTunes de respald (ACT-941 3). Si tampoc, l'error de MusicBrainz.
    try {
      const l = await discografiaITunes(art, noms);
      if (l.length) return { candidats: l, font: 'iTunes', llista: true, avis: `MusicBrainz no respon (${e.message}): la llista és d'iTunes, que no separa bé els recopilatoris.` };
    } catch {}
    return { error: e.message };
  }
}
