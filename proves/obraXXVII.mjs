// Les comprovacions de l'obra XXVII: les cançons que són d'un disc que ja tinc (ACT-1105). Fitxer propi (ACT-756).
// Camps: Edició.darrera_obertura, Edició.Emparellaments, Edició.durada_total, Scrobble.album, Scrobble.listened_at, Scrobble.compte,
// Scrobble.escolta_id, Escolta.unio, Escolta.completitud, meta (play-no, emparellaments-rebutjats, es-un-disc).
import { obreSessio } from './cara.mjs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const MIN = 60e3;
// Cançons de deu minuts que van arribar una darrere l'altra, fa `hores`; noms: el nom d'àlbum de cadascuna.
const sona = (lb, hores, noms, art = 'Banc Llarg', compte = 'crimsonnnnfeina') => { const t = Date.now() - hores * 3600e3;
  noms.forEach((n, i) => lb.escoltes.push({ compte, listened_at: Math.floor((t + i * 10 * MIN) / 1000), recording_msid: `msid-xxvii-${hores}-${i}`,
    track_metadata: { artist_name: art, track_name: n, release_name: n, additional_info: { duration_ms: 10 * MIN } } })); };
const obert = (pagina, id, hores, abansSeg = 30) => pagina.evaluate(async ({ id, o }) => { const A = await import('./js/arxiu.js?v=21');
  return A.canvia(db => db.run('UPDATE edicio SET darrera_obertura = ? WHERE id = ?', [o, id])); }, { id, o: new Date(Date.now() - hores * 3600e3 - abansSeg * 1000).toISOString() });
const noms = (consulta, id) => JSON.parse(consulta(`SELECT emparellaments AS e FROM edicio WHERE id = ${id}`)[0].e || '[]');
const escolta = (consulta, id) => consulta(`SELECT COUNT(DISTINCT unio) AS n, ROUND(SUM(completitud), 2) AS c FROM escolta WHERE edicio_id = ${id}`)[0];

// La regla sola, sobre una còpia de l'arxiu. eds: [id, minuts, ▶ (minuts des de t0) o null, emparellaments]; pistes: [minut, àlbum, compte?]
const regla = (pagina, eds, pistes, no = null) => pagina.evaluate(async ({ eds, pistes, no }) => {
  const S = await import('./js/sondisc.js?v=1').catch(() => null); if (!S) return 'falta';
  const A = await import('./js/arxiu.js?v=21'), SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }), d = new SQL.Database(A.estat.db.export());
  const t0 = Date.now() - 40 * 864e5, iso = m => new Date(t0 + m * 60e3).toISOString();
  d.run('DELETE FROM scrobble'); d.run('DELETE FROM escolta'); d.run('UPDATE edicio SET darrera_obertura = NULL');
  d.run("INSERT INTO artista (id, nom_canonic) VALUES (9200, 'Banc R')");
  for (const [id, min, o, em] of eds) { d.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, 9200)', [id, 'R' + id]);
    d.run('INSERT INTO edicio (id, album_id, durada_total, darrera_obertura, emparellaments) VALUES (?, ?, ?, ?, ?)', [id, id, min, o === null ? null : iso(o), JSON.stringify(em || [])]); }
  pistes.forEach(([m, al, c], i) => d.run('INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid) VALUES (?, ?, ?, ?, ?, 600000, ?)', [c || 'crimsonnnnfeina', iso(m), 'Banc R', al, al, 'r' + i]));
  if (no) S.noHoSon(no + '|' + iso(eds.find(e => e[0] === no)[2]))(d);
  const out = S.propostes(d).map(p => [p.id, p.noms.map(x => x.album).join('+'), p.n, p.minuts]); d.close(); return out;
}, { eds, pistes, no });

export const OBRA_XXVII = [
  { bloc: 'obra XXVII: són d\'un disc que ja tinc (ACT-1105)', async prepara({ pagina, esperaDesat }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (1900, 'Banc Llarg'), (1901, 'Banc Curt')");
        [[1901, 'Banc Recull', 1900, 40, 1], [1902, 'Banc Altre Recull', 1900, 30, 1], [1903, 'Banc Lluny', 1901, 20, 0]].forEach(([a, t, ar, min, rot]) => {
          db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, ?)', [a, t, ar]);
          db.run("INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_ordre_rotacio) VALUES (?, ?, ?, ?, 'amazon', ?)", [a, a, min, rot, new Date().toISOString()]); }); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    await esperaDesat();
  } },
  { nom: 'el ▶ com a pista: proposa les cançons desconegudes que sonen dins dels 5 minuts, fins que sona un disc conegut, es toca un altre ▶ o la durada ja és coberta; després dels 5 minuts, d\'una altra compte o si ja s\'ha dit que no, res', sintetic: true, async fes({ pagina }) {
    igual(await regla(pagina, [[9201, 60, 0], [9202, 30, null, ['K']]], [[1, 'a'], [11, 'b'], [21, 'K'], [31, 'c']]), [[9201, 'a+b', 2, 20]], 'fins al disc conegut');
    igual(await regla(pagina, [[9201, 60, 0]], [[1, 'a'], [43, 'b']]), [[9201, 'a+b', 2, 20]], 'una pausa de més de mitja hora no talla');
    igual(await regla(pagina, [[9201, 20, 0]], [[1, 'a'], [11, 'b'], [21, 'c']]), [[9201, 'a+b', 2, 20]], 'fins que la durada és coberta');
    igual(await regla(pagina, [[9201, 60, 0], [9202, 60, 20]], [[1, 'a'], [11, 'b'], [21, 'c']]), [[9202, 'c', 1, 10], [9201, 'a+b', 2, 20]], 'cada ▶, les seves');
    igual(await regla(pagina, [[9201, 60, 0]], [[6, 'a'], [16, 'b']]), [], 'més de 5 minuts');
    igual(await regla(pagina, [[9201, 60, 0]], [[1, 'a'], [11, 'x', 'crimsonnnn'], [12, 'b']]), [[9201, 'a+b', 2, 20]], 'una altra compte');
    igual(await regla(pagina, [[9201, 60, 0]], [[1, 'a'], [11, 'b']], 9201), [], 'ja s\'ha dit que no');
  } },
  { nom: 'el ▶ com a pista: un disc conegut deixat a mitges no pregunta pel que sona després; un recopilatori, amb dos noms ja seus, sí', sintetic: true, async fes({ pagina }) {
    igual(await regla(pagina, [[9201, 60, 0, ['R9201']]], [[1, 'R9201'], [11, 'nou']]), [], 'un disc a mitges');
    igual(await regla(pagina, [[9201, 60, 0, ['a', 'b']]], [[1, 'a'], [11, 'b'], [21, 'c']]), [[9201, 'c', 3, 30]], 'un recopilatori');
  } },
  { nom: 'safata: una sola pregunta per a quatre cançons amb quatre noms; a la targeta surten en una sola fila, i «Sí, totes» les desa a Emparellaments i fa una escolta sencera', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    await obert(pagina, 1901, 20); sona(lb, 20, ['Banc U1', 'Banc U2', 'Banc U3', 'Banc U4']);
    await obreSafata(); await pagina.waitForSelector('.sf-play', { timeout: 15000 });
    igual(await pagina.locator('.sf-play').count(), 1, 'una pregunta'); cal(/4 cançons · 40′ de 40′/.test(await pagina.locator('.sf-play').innerText()), 'els números');
    igual(await pagina.locator('#safataCos .sf-disc .t', { hasText: 'Banc U' }).count(), 0, 'cap single a la vista');
    igual(await pagina.locator('#safataCos [data-sfdisc^="bancu"]').count(), 0, 'cap «És un disc»');
    igual(noms(consulta, 1901), [], 'sense tocar no s\'empareja res');
    await pagina.click('.sf-play [data-sdplay^="si|"]'); await esperaDesat();
    igual(noms(consulta, 1901), ['Banc U1', 'Banc U2', 'Banc U3', 'Banc U4'], 'Emparellaments'); igual(escolta(consulta, 1901), { n: 1, c: 1 }, 'l\'escolta');
    igual(await pagina.locator('.sf-play').count(), 0, 'la pregunta se\'n va');
  } },
  { nom: 'safata: «No» es recorda per a aquell ▶ i les cançons tornen a la targeta', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    await obert(pagina, 1902, 14); sona(lb, 14, ['Banc V1', 'Banc V2', 'Banc V3']);
    await obreSafata(); await pagina.waitForSelector('.sf-play', { timeout: 15000 });
    await pagina.click('.sf-play [data-sdplay^="no|"]'); await esperaDesat();
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'Banc V1');
    igual([await pagina.locator('.sf-play').count(), await pagina.locator('#safataCos .sf-disc .t', { hasText: 'Banc V' }).count()], [0, 3], 'preguntes i files');
    igual([noms(consulta, 1902), JSON.parse(consulta("SELECT valor AS v FROM meta WHERE clau = 'play-no'")[0].v).length], [[], 1], 'els camps');
  } },
  { nom: '«Són d\'un disc que ja tinc»: només les marcades van al disc triat, que pot ser de qualsevol artista, i un «No és cap d\'aquestes» d\'abans deixa de comptar', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16'); return A.canvia(db => { E.declaraDisc('bancv1')(db); E.rebutjaEmparellament({ album: 'Banc V1' })(db); }); });
    await esperaDesat();
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'Banc V2');
    const targeta = pagina.locator('#safataCos .sf-card', { hasText: 'Banc V2' }); await targeta.locator('[data-sdobre]').first().click();
    await pagina.waitForSelector('#full.obert .sd-nom'); igual(await pagina.locator('#full .sd-nom.triat').count(), 3, 'marcades d\'entrada');
    igual((await pagina.locator('#full .sd-disc b').allInnerTexts()).slice(0, 2).sort(), ['Banc Altre Recull', 'Banc Recull'], 'primer, els del mateix artista');
    await pagina.click('#full .sd-nom[data-sdnom="bancv3"]'); await pagina.fill('#inSonDisc', 'banc lluny');
    igual(await pagina.locator('#full .sd-disc').count(), 1, 'la cerca'); await pagina.click('#full [data-sddisc="1903"]'); await esperaDesat();
    igual(noms(consulta, 1903), ['Banc V1', 'Banc V2'], 'Emparellaments'); igual(escolta(consulta, 1903), { n: 1, c: 1 }, 'l\'escolta');
    cal(!/bancv1/.test(consulta("SELECT GROUP_CONCAT(valor) AS v FROM meta WHERE clau IN ('emparellaments-rebutjats', 'es-un-disc')")[0].v || ''), 'el rebuig d\'abans continua');
    igual(consulta("SELECT COUNT(*) AS n FROM scrobble WHERE album = 'Banc V3' AND escolta_id IS NULL")[0].n, 1, 'la que no s\'ha marcat');
  } },
];
