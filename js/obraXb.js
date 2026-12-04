// Obra X b (v1.65, §7.7, §8.1, §8.4): «Divideix en parts» pel nombre de pistes i la casella «Membres» de la fitxa de
// l'artista. Fitxer nou (ACT-756).
//  · ACT-973: «Release» feia dues feines: d'on va sonar i quants discos té. El release dels scrobbles (sovint digital, tot en
//    un sol mitjà) només diu quantes pistes té; entre els releases de MusicBrainz del mateix títol i artista amb el MATEIX
//    NOMBRE DE PISTES, guanya el que té més mitjans; en empat, el CD. Un CD amb una pista de més queda fora (consequència
//    dita): torna una sola part, editable. Camps: Scrobble.caa_release_mbid; el track-count i els media de MusicBrainz.
//  · ACT-977: una casella «Membres» a la fitxa de l'artista per editar artista.membres (buscar entre els artistes de l'arxiu,
//    afegir i treure, com el segell). Plena només a les col·laboracions; als altres, un enllaç discret «És una col·laboració?».
//    No a la fitxa del disc: el dada és de l'artista (ACT-959). Camp: Artista.membres (estructura 17, cap camp nou).
const files = (db, sql, p = []) => {
  const st = db.prepare(sql); st.bind(p);
  const out = []; let cols = null;
  while (st.step()) { const v = st.get(); cols ||= st.getColumnNames(); const o = {}; for (let i = 0; i < cols.length; i++) o[cols[i]] = v[i]; out.push(o); }
  st.free(); return out;
};
const un = (db, sql, p = []) => files(db, sql, p)[0] || null;
const llista = s => { try { const v = s ? JSON.parse(s) : []; return Array.isArray(v) ? v : []; } catch { return []; } };
export const norm0 = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

// ───────── «Divideix en parts» (ACT-973) ─────────
// El release dels scrobbles d'aquesta edició, el més recent (no el desat a la fitxa, ACT-841 4: aquell es fa servir tal qual).
export const releaseDeLesEscoltes = (db, edicioId) => un(db, `SELECT p.caa_release_mbid AS m FROM scrobble p JOIN escolta x ON x.id = p.escolta_id
  WHERE x.edicio_id = ? AND p.caa_release_mbid IS NOT NULL ORDER BY p.listened_at DESC LIMIT 1`, [edicioId])?.m || null;
// Les pistes d'un release de MusicBrainz, totes juntes.
export const pistesDelRelease = rel => (rel?.media || []).reduce((s, m) => s + ((m.tracks || []).length || m['track-count'] || 0), 0);
const esCD = r => (r.media || []).some(m => /\bCD\b/i.test(String(m.format || '')));
// Entre els releases d'una cerca, els del mateix títol amb el mateix nombre de pistes; el de més mitjans, i en empat el CD.
export function triaRelease(rels, titol, nPistes) {
  const c = (rels || []).filter(x => norm0(x.title) === norm0(titol) && Number(x['track-count'] || 0) === nPistes);
  c.sort((a, b) => (b.media || []).length - (a.media || []).length || esCD(b) - esCD(a));
  return c[0] || null;
}

// ───────── La casella «Membres» (ACT-977) ─────────
const nomDe = (db, id) => un(db, 'SELECT nom_canonic AS n FROM artista WHERE id = ?', [id])?.n || null;
export const membres = (db, artistaId) => llista(un(db, 'SELECT membres FROM artista WHERE id = ?', [artistaId])?.membres).map(Number)
  .map(id => ({ id, nom: nomDe(db, id) })).filter(m => m.nom);
// Els artistes de l'arxiu que casen amb el que s'escriu (nom canònic o variant), sense ell mateix ni els que ja hi són.
export function cercaMembres(db, artistaId, q, max = 12) {
  const k = norm0(q); if (k.length < 2) return [];
  const ja = new Set([Number(artistaId), ...membres(db, artistaId).map(m => m.id)]);
  return files(db, 'SELECT id, nom_canonic, variants FROM artista ORDER BY nom_canonic COLLATE NOCASE')
    .filter(a => !ja.has(Number(a.id)) && [a.nom_canonic, ...llista(a.variants)].some(n => norm0(n).includes(k)))
    .slice(0, max).map(a => ({ id: Number(a.id), nom: a.nom_canonic }));
}
export const afegeixMembre = (artistaId, id) => db => {
  const ids = membres(db, artistaId).map(m => m.id); if (!ids.includes(Number(id))) ids.push(Number(id));
  db.run('UPDATE artista SET membres = ? WHERE id = ?', [JSON.stringify(ids), artistaId]);
};
export const treuMembre = (artistaId, id) => db => {
  const ids = membres(db, artistaId).map(m => m.id).filter(x => x !== Number(id));
  db.run('UPDATE artista SET membres = ? WHERE id = ?', [ids.length ? JSON.stringify(ids) : null, artistaId]);
};
// El bloc de la fitxa de l'artista: plena només si és una col·laboració; si no, l'enllaç discret.
export function blocMembres(db, a, esc) {
  const ms = membres(db, a.id);
  if (!ms.length) return `<p class="membres-enllac"><button class="sf-link" data-membres="${a.id}">És una col·laboració?</button></p>`;
  return `<div class="membres"><p class="subtitol">Membres</p><span class="chips">${ms.map(m => `<button class="xip" data-fitxaartista="${m.id}">${esc(m.nom)}</button>`).join('')}</span>
    <button class="sf-link" data-membres="${a.id}">Canvia els membres</button></div>`;
}
// La fulla: els que hi són (amb «treu») i la cerca entre els artistes de l'arxiu.
export function fullaMembres(db, aid, esc) {
  const nom = nomDe(db, aid) || '';
  return `<h3>Membres de ${esc(nom)}</h3><p>Si ${esc(nom)} és una col·laboració, els artistes de l'arxiu que la formen. El seu disc surt a la fitxa de cada membre.</p>
    <div id="mbActuals">${actualsMembres(db, aid, esc)}</div>
    <label class="camp"><span>Busca un artista de l'arxiu</span><input id="inMembre" type="text" autocomplete="off"></label>
    <div id="mbResultats" class="canals"></div>`;
}
export function actualsMembres(db, aid, esc) {
  const ms = membres(db, aid);
  return ms.length ? `<div class="canals">${ms.map(m => `<button data-membretreu="${aid}:${m.id}">${esc(m.nom)} <small>treu-lo</small></button>`).join('')}</div>`
                   : '<p class="gris">Encara no hi ha cap membre.</p>';
}
export function resultatsMembres(db, aid, q, esc) {
  if (norm0(q).length < 2) return '';
  const r = cercaMembres(db, aid, q);
  return r.length ? r.map(x => `<button data-membreafegeix="${aid}:${x.id}">${esc(x.nom)} <small>afegeix-lo</small></button>`).join('')
                  : '<p class="gris">Cap artista de l\'arxiu amb aquest nom.</p>';
}
