// Obra E (ACT-815, 6): el botó «Info» de la fitxa. Fitxer nou (ACT-756).
//  · A: enllaços a MusicBrainz (l'edició emparellada si se'n sap, o una cerca), Discogs, Wikipedia, RateYourMusic i AllMusic.
//  · B: una fitxa pintada a l'app amb el resum de la Wikipedia SEMPRE EN ANGLÈS i sense traduir, i la data, el segell i les
//    pistes de MusicBrainz, desada per veure-la sense connexió i amb l'enllaç a la Wikipedia.
// On es desa (decisió de construcció de Claude, per ratificar): a l'arxiu, taula meta, una fila per àlbum («info:A12»), com
// les nits de Bandcamp. Va amb l'arxiu i passa d'un mòbil a l'altre; el resum es talla a 3.000 caràcters perquè la fila
// càpiga a l'Excel de la còpia (32.767 per cel·la). Cap estructura nova. Camps: Àlbum.Títol, Artista.Nom canònic,
// Scrobble.caa_release_mbid (l'edició emparellada, si alguna escolta la porta).
const WP = 'https://en.wikipedia.org/w/api.php', MB = 'https://musicbrainz.org/ws/2';
const files = (db, sql, p = []) => {
  const st = db.prepare(sql); st.bind(p); const r = [];
  while (st.step()) r.push(st.getAsObject());
  st.free(); return r;
};
const un = (db, sql, p = []) => files(db, sql, p)[0] || null;
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const CLAU = id => 'info:A' + id;
const MAX_RESUM = 3000;
// Obra IX (d), ACT-857 i ACT-929: el context i la recepció de la Wikipedia en anglès, per NOM DE SECCIÓ, i en anglès; sense
// el tracklist. Cada Info desada passa de unes 3.000 a unes 6.000 lletres (només les que s'obren). Com es troba l'article
// correcte: obra XII (b), ACT-995 A, a busca().
const MAX_SECCIO = 1500;
export const SECCIONS = {
  context: /^(background|background and (recording|production|development|composition)|recording|recording and production|production|composition|conception|development|history)\b/i,
  recepcio: /^(reception|critical reception|critical response|reception and legacy|release and reception|legacy)\b/i,
};
// El text pla de l'article (exsectionformat=wiki) en trossos: la introducció, i cada secció de primer nivell amb el seu nom.
export function seccions(text) {
  const parts = String(text || '').split(/\n*^==\s*([^=].*?)\s*==\s*$\n*/m);
  const out = { intro: parts[0].trim(), context: null, recepcio: null };
  for (let i = 1; i < parts.length; i += 2) {
    const nom = parts[i].trim(), cos = String(parts[i + 1] || '').replace(/^===+.*?===+\s*$/gm, '').replace(/\n{2,}/g, '\n').trim();
    if (!cos) continue;
    for (const k of ['context', 'recepcio']) if (!out[k] && SECCIONS[k].test(nom)) out[k] = { nom, text: cos.slice(0, MAX_SECCIO) };
  }
  return out;
}
// Les frases d'Escolta (ACT-857): quants discos de l'artista ha escoltat i quan va ser l'últim. Es munten al moment, no es desen.
// En català (obra X, ACT-968 4: «prefiero catalan para esa parte introductoria»); la resta de la Info, en anglès.
// Camps: Escolta.data_hora, Àlbum.artista_id.
const VOCAL = /^[aeiouàèéíïòóúüh]/i;
const de = nom => (VOCAL.test(nom) ? "d'" : 'de ') + nom;
export function frasesEscolta(db, albumId) {
  const a = un(db, 'SELECT a.artista_id AS aid, ar.nom_canonic AS nom FROM album a JOIN artista ar ON ar.id = a.artista_id WHERE a.id = ?', [albumId]); if (!a) return [];
  const n = un(db, `SELECT COUNT(DISTINCT e.album_id) AS n FROM escolta s JOIN edicio e ON e.id = s.edicio_id JOIN album al ON al.id = e.album_id WHERE al.artista_id = ?`, [a.aid])?.n || 0;
  const aquest = un(db, `SELECT COUNT(*) AS n, MAX(s.data_hora) AS d FROM escolta s JOIN edicio e ON e.id = s.edicio_id WHERE e.album_id = ?`, [albumId]) || { n: 0 };
  const darrer = un(db, `SELECT al.titol, s.data_hora AS d FROM escolta s JOIN edicio e ON e.id = s.edicio_id JOIN album al ON al.id = e.album_id
                         WHERE al.artista_id = ? AND al.id <> ? ORDER BY s.data_hora DESC LIMIT 1`, [a.aid, albumId]);
  const dia = d => new Date(d).toLocaleDateString('ca-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  const out = [];
  out.push(n ? `Has escoltat ${n} disc${n === 1 ? '' : 's'} ${de(a.nom)} des que va arrencar la màquina.` : `Encara no has escoltat res ${de(a.nom)} des que va arrencar la màquina.`);
  out.push(aquest.n ? `Aquest, ${aquest.n} ${aquest.n === 1 ? 'vegada' : 'vegades'}; l'última, el ${dia(aquest.d)}.` : 'Aquest, encara no.');
  if (darrer) out.push(`L'últim altre disc seu que vas escoltar va ser ${darrer.titol}, el ${dia(darrer.d)}.`);
  return out;
}

// L'edició de MusicBrainz que porten les escoltes d'aquest àlbum (la més recent), si n'hi ha.
export const releaseDeLAlbum = (db, albumId) => un(db, `SELECT p.caa_release_mbid AS m FROM scrobble p JOIN escolta x ON x.id = p.escolta_id
  JOIN edicio e ON e.id = x.edicio_id WHERE e.album_id = ? AND p.caa_release_mbid IS NOT NULL ORDER BY p.listened_at DESC LIMIT 1`, [albumId])?.m
  || un(db, `SELECT release_mbid AS m FROM edicio WHERE album_id = ? AND release_mbid IS NOT NULL
             ORDER BY COALESCE(darrer_scrobble, '') DESC LIMIT 1`, [albumId])?.m || null;   // ACT-841 (4): el desat a la fitxa

// A: els enllaços.
export function enllacos({ art, titol, release = null }) {
  const q = encodeURIComponent(art + ' ' + titol);
  return [
    { nom: 'MusicBrainz', url: release ? `https://musicbrainz.org/release/${release}` : `https://musicbrainz.org/search?query=${encodeURIComponent(`release:"${titol}" AND artist:"${art}"`)}&type=release&method=advanced`, nota: release ? 'l\'edició de les teves escoltes' : 'cerca' },
    { nom: 'Discogs', url: `https://www.discogs.com/search/?q=${q}&type=all`, nota: 'cerca' },
    { nom: 'Wikipedia', url: `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(`${titol} ${art} album`)}`, nota: 'cerca, en anglès' },
    { nom: 'RateYourMusic', url: `https://rateyourmusic.com/search?searchterm=${q}&searchtype=l`, nota: 'cerca' },
    { nom: 'AllMusic', url: `https://www.allmusic.com/search/albums/${q}`, nota: 'cerca' },
  ];
}

// Els compositors de l'àlbum (Àlbum.Compositors, una llista JSON), per a la comprovació de la clàssica.
export const compositorsDe = (db, albumId) => { try { const v = JSON.parse(un(db, 'SELECT compositors FROM album WHERE id = ?', [albumId])?.compositors || '[]'); return Array.isArray(v) ? v.map(String) : []; } catch { return []; } };
export const desada = (db, albumId) => { try { return JSON.parse(un(db, 'SELECT valor FROM meta WHERE clau = ?', [CLAU(albumId)])?.valor || 'null'); } catch { return null; } };
export const desa = (albumId, info) => db => db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [CLAU(albumId), JSON.stringify(info)]);

async function json(u) { const r = await fetch(u, { headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }
const espera = ms => new Promise(f => setTimeout(f, ms));

// B: la fitxa. Obra XII (b), ACT-995 A: com es troba l'article de la Wikipedia (cierra la IX d).
//  1. LA VIA EXACTA: si el disc té edició de MusicBrainz (Scrobble.caa_release_mbid, o la desada a la fitxa), de l'edició al
//     seu grup, del grup a Wikidata i de Wikidata a l'article en anglès. Sense endevinar.
//  2. SENSE VIA EXACTA: la cerca de sempre («títol artista album», 5 resultats, els que porten el títol) amb una
//     comprovació: la introducció ha de nomenar l'artista, o el compositor a la clàssica (Àlbum.Compositors). Es proven
//     en ordre els resultats que porten el títol i es queda el primer que passa (decisió de construcció, per ratificar);
//     si cap no passa, «no l'he trobada» (noTrobada) en lloc d'un altre disc. Consequència dita: es perdrà algun article
//     bo que no nomeni l'artista a la introducció.
//  3. «No és aquest article»: Ricard tria entre els 5 resultats; la tria es desa a meta «info:A» (triat) i no es torna a
//     buscar: «Torna-la a buscar» va directe a l'article triat.
// MusicBrainz: l'edició emparellada o la primera de la cerca amb el mateix títol (la data i el segell, com sempre).
// Torna { wiki: { titol, resum, context, recepcio, url, via } | null, mb, quan, noTrobada?, candidats?, triat? }.
// Obra XIII, ACT-1001: «Cap d'aquests». Ricard diu que cap dels 5 resultats és el disc; es desa a meta «info:A» amb
// triat = CAP i sense article. Un títol de la Wikipedia no pot portar «#», així que CAP no topa mai amb un article.
export const CAP = '#cap';
const WD = 'https://www.wikidata.org/w/api.php';
const urlWiki = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(String(t).replace(/ /g, '_'));
async function article(titol, via) {
  const e = await json(`${WP}?action=query&prop=extracts&explaintext=1&exsectionformat=wiki&redirects=1&titles=${encodeURIComponent(titol)}&format=json&formatversion=2&origin=*`);
  const p = (e.query?.pages || [])[0];
  if (!p?.extract) return null;
  const sc = seccions(p.extract);
  return { titol: p.title || titol, resum: sc.intro.slice(0, MAX_RESUM), context: sc.context, recepcio: sc.recepcio, url: urlWiki(p.title || titol), via };
}
// Els 5 resultats de la cerca, tal com surten (per a «No és aquest article»).
export async function resultats({ art, titol }) {
  const s = await json(`${WP}?action=query&list=search&srsearch=${encodeURIComponent(`${titol} ${art} album`)}&srlimit=5&srprop=&format=json&formatversion=2&origin=*`);
  return (s.query?.search || []).map(x => x.title);
}
// La comprovació: la introducció nomena l'artista (el nom sencer, o un dels noms d'un crèdit compartit) o un compositor
// (el nom sencer o el cognom). Camps: Artista.Nom canònic, Àlbum.Compositors.
export function nomena(intro, art, compositors = []) {
  const t = norm(intro); if (!t) return false;
  const noms = [art, ...String(art || '').split(/\s*(?:,|&|\band\b|\/|\+)\s*/i)];
  for (const c of compositors || []) { noms.push(c); const cog = String(c).trim().split(/\s+/).pop(); if (norm(cog).length >= 4) noms.push(cog); }
  return noms.map(norm).filter(n => n.length >= 3).some(n => t.includes(n));
}
// De l'edició de MusicBrainz a l'article en anglès, per Wikidata. Torna el títol de l'article o null.
async function titolExacte(d) {
  const rg = d?.['release-group']?.id; if (!rg) return null;
  await espera(1100);
  const g = await json(`${MB}/release-group/${rg}?inc=url-rels&fmt=json`);
  const rels = g.relations || [];
  const wp = rels.find(r => r.type === 'wikipedia' && /^https?:\/\/en\.wikipedia\.org\/wiki\//.test(r.url?.resource || ''));
  if (wp) return decodeURIComponent(wp.url.resource.split('/wiki/')[1]).replace(/_/g, ' ');
  const wd = rels.find(r => r.type === 'wikidata')?.url?.resource?.match(/(Q\d+)$/)?.[1];
  if (!wd) return null;
  const w = await json(`${WD}?action=wbgetentities&ids=${wd}&props=sitelinks&sitefilter=enwiki&format=json&origin=*`);
  return w.entities?.[wd]?.sitelinks?.enwiki?.title || null;
}
export async function busca({ art, titol, release = null, compositors = [], triat = null }) {
  const out = { wiki: null, mb: null, quan: new Date().toISOString() };
  let rel = null;
  try {
    let id = release;
    if (!id) {
      const q = `release:"${String(titol).replace(/"/g, '')}" AND artist:"${String(art).replace(/"/g, '')}"`;
      const r = await json(`${MB}/release/?query=${encodeURIComponent(q)}&fmt=json&limit=5`);
      id = ((r.releases || []).find(x => norm(x.title) === norm(titol)) || {}).id || null;
      if (id) await espera(1100);
    }
    if (id) {
      rel = await json(`${MB}/release/${id}?inc=recordings+labels+release-groups&fmt=json`);
      const pistes = (rel.media || []).flatMap(m => m.tracks || []).map((t, i) => ({ n: i + 1, titol: t.title, min: t.length ? Math.round(t.length / 6000) / 10 : null }));
      const li = (rel['label-info'] || [])[0];
      out.mb = { release: id, data: rel.date || null, segell: li?.label?.name || null, cataleg: li?.['catalog-number'] || null, pistes };
    }
  } catch {}
  try {
    // 3: la que va triar Ricard, sense buscar.
    // «Cap d'aquests» (ACT-1001): tampoc no es torna a buscar (decisió de construcció, per ratificar).
    if (triat === CAP) { out.triat = CAP; return out; }
    if (triat) { out.triat = triat; out.wiki = await article(triat, 'triada'); return out; }
    // 1: la via exacta, només amb l'edició de les escoltes o de la fitxa (mai amb la trobada per la cerca de MusicBrainz).
    if (release && rel) {
      const t = await titolExacte(rel).catch(() => null);
      if (t) { out.wiki = await article(t, 'exacta'); if (out.wiki) return out; }
    }
    // 2: la cerca, amb la comprovació de la introducció.
    const llista = await resultats({ art, titol });
    out.candidats = llista;
    const amb = llista.filter(t => norm(t).includes(norm(titol)));
    for (const t of amb) {
      const a = await article(t, 'cerca');
      if (a && nomena(a.resum, art, compositors)) { out.wiki = a; return out; }
    }
    if (amb.length) out.noTrobada = true;
  } catch {}
  return out;
}
