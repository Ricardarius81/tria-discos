// Les comprovacions de l'obra XXIV (ACT-1092): «d'un altre artista». Fitxer propi (ACT-756).
// Camps: Àlbum.artista_id, Artista.nom_canonic, Artista.variants, Scrobble.artista per Scrobble.album.
async function reobre(pagina) {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector('[data-sub="rot"]')?.click(); });
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
}
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const deQui = (consulta, ed) => consulta(`SELECT ar.nom_canonic AS n FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id WHERE e.id = ${ed}`)[0]?.n;
const obreFitxa = async (pagina, id) => {
  await pagina.evaluate(() => document.querySelector('[data-anar="faristol"]')?.click()); await reobre(pagina);
  await pagina.locator(`[data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert [data-canvianoms]');
};
const obreNoms = async (pagina, id) => { await obreFitxa(pagina, id); await pagina.click('#full [data-canvianoms]'); await pagina.waitForSelector('#inNomArt'); };
// Un disc de sis pistes a la safata, fa `hores`; qui: l'artista de cada pista.
const sona = (lb, hores, album, qui) => { const t = Date.now() - hores * 3600e3, m = 60e3;
  qui.forEach((art, i) => lb.escoltes.push({ compte: 'crimsonnnnfeina', listened_at: Math.floor((t + i * 5 * m) / 1000), recording_msid: `msid-xxiv-${hores}-${i}`,
    track_metadata: { artist_name: art, track_name: 'Pista ' + (i + 1), release_name: album, additional_info: { duration_ms: 5 * m } } })); };

export const OBRA_XXIV = [
  { bloc: 'obra XXIV: d\'un altre artista (ACT-1092)', async prepara({ pagina, esperaDesat }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => { [[1601, 'Banc Tenor'], [1602, 'Banc Recopilatori'], [1603, 'Banc Solista']].forEach(x => db.run('INSERT INTO artista (id, nom_canonic) VALUES (?, ?)', x));
        [[1611, 'Banc Nadal', 1601], [1612, 'Banc Àries', 1601], [1613, 'Banc Repetit', 1602], [1614, 'Banc Repetit', 1601], [1615, 'Banc Duet', 1603], [1616, 'Banc Sol', 1603]].forEach(([a, t, ar]) => {
          db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, ?)', [a, t, ar]);
          db.run("INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_ordre_rotacio) VALUES (?, ?, 40, 1, 'amazon', ?)", [a + 100, a, new Date().toISOString()]); });
        db.run("INSERT INTO escolta (edicio_id, data_hora, context, completitud, origen) VALUES (1711, ?, 'Casa', 1, 'a mà')", [new Date(Date.now() - 9 * 864e5).toISOString()]); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    await esperaDesat();
  } },
  { nom: 'fitxa: «Aquest disc és d\'un altre artista» canvia Àlbum.artista_id i prou: l\'artista vell conserva el nom, els altres discos i cap variant nova, i el disc les escoltes', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await obreNoms(pagina, 1711);
    await pagina.click('#full [data-altreartista]', { timeout: 3000 }); await pagina.waitForSelector('#inAltreArt');
    await pagina.waitForFunction(() => document.activeElement?.id === 'inAltreArt', null, { timeout: 5000 });
    await pagina.fill('#inAltreArt', 'banc recop'); await pagina.locator('#aaResultats [data-altrenom="Banc Recopilatori"]').click(); await esperaDesat();
    igual(deQui(consulta, 1711), 'Banc Recopilatori', 'l\'artista del disc');
    igual(deQui(consulta, 1712), 'Banc Tenor', 'l\'altre disc de l\'artista vell');
    igual(consulta('SELECT nom_canonic AS n, variants AS v FROM artista WHERE id IN (1601, 1602) ORDER BY id'), [{ n: 'Banc Tenor', v: null }, { n: 'Banc Recopilatori', v: null }], 'els noms i les variants');
    igual(consulta('SELECT COUNT(*) AS n FROM escolta WHERE edicio_id = 1711')[0].n, 1, 'les escoltes del disc');
    cal((await pagina.locator('#full.obert').innerText()).includes('Banc Recopilatori'), 'no torna a la fitxa amb l\'artista nou');
  } },
  { nom: 'noms: escriure el nom d\'un artista que ja existeix pregunta si el disc és seu, i no toca cap nom', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await obreNoms(pagina, 1712); await pagina.fill('#inNomArt', 'Banc Recopilatori'); await pagina.click('#full [data-desanoms]');
    await pagina.waitForSelector('#full [data-altrenom="Banc Recopilatori"]', { timeout: 3000 });
    igual(await pagina.locator('#full [data-nombo]').count(), 0, 'amb un artista que ja existeix no s\'ofereix canviar el nom');
    igual(deQui(consulta, 1712), 'Banc Tenor', 'abans de contestar no canvia res');
    await pagina.click('#full [data-altrenom="Banc Recopilatori"]'); await esperaDesat();
    igual(deQui(consulta, 1712), 'Banc Recopilatori', 'després de contestar');
  } },
  { nom: 'noms: un nom que no és a l\'arxiu pregunta què és (cas Gibson): «el disc és seu» crea l\'artista; «és el seu nom bo» canvia Artista.nom_canonic i desa la variant', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await obreNoms(pagina, 1715); await pagina.fill('#inNomArt', 'Banc Duo Nou'); await pagina.click('#full [data-desanoms]');
    await pagina.waitForSelector('#full [data-nombo]', { timeout: 3000 });
    await pagina.click('#full [data-altrenom="Banc Duo Nou"]'); await esperaDesat();
    igual([deQui(consulta, 1715), deQui(consulta, 1716)], ['Banc Duo Nou', 'Banc Solista'], 'el disc canvia i l\'altre no');
    igual(consulta('SELECT variants AS v FROM artista WHERE id = 1603')[0].v, null, 'cap variant');
    await obreNoms(pagina, 1716); await pagina.fill('#inNomArt', 'Banc Nom Bo'); await pagina.click('#full [data-desanoms]');
    await pagina.waitForSelector('#full [data-nombo]'); await pagina.click('#full [data-nombo]'); await esperaDesat();
    igual(consulta('SELECT nom_canonic AS n, variants AS v FROM artista WHERE id = 1603')[0], { n: 'Banc Nom Bo', v: '["Banc Solista"]' }, 'el nom bo i la variant');
  } },
  { nom: 'fitxa: si l\'artista nou ja té un disc amb aquest títol, no se\'n fan dos: s\'ofereix juntar-los', sintetic: true, async fes({ pagina, consulta }) {
    await obreNoms(pagina, 1714); await pagina.click('#full [data-altreartista]', { timeout: 3000 }); await pagina.waitForSelector('#inAltreArt');
    await pagina.waitForFunction(() => document.activeElement?.id === 'inAltreArt', null, { timeout: 5000 });
    await pagina.fill('#inAltreArt', 'Banc Recopilatori'); await pagina.locator('#aaResultats [data-altrenom="Banc Recopilatori"]').click();
    await pagina.waitForSelector('#full [data-juntasi="1714|1713"]', { timeout: 3000 });
    igual(deQui(consulta, 1714), 'Banc Tenor', 'sense confirmar no canvia');
    await pagina.evaluate(() => document.querySelector('#fons')?.click());
  } },
  { nom: 'safata: un recopilatori (cap artista no passa de la meitat de les pistes) proposa Various Artists, i en desar-lo no neix l\'artista de la primera pista', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    sona(lb, 20, 'Banc Nadal Selecte', ['Banc Pavarot', 'Banc Cor', 'Banc Price', 'Banc Cor', 'Banc Way', 'Banc Pavarot']);
    sona(lb, 23, 'Banc Un Sol', ['Banc U', 'Banc U', 'Banc U feat. Banc Dos', 'Banc U', 'Banc U', 'Banc U']);
    await obreSafata(); const s = '[data-nou="bancnadalselecte"]', u = '[data-nou="bancunsol"]'; await pagina.waitForSelector(s, { timeout: 15000 });
    igual(await pagina.locator(s + ' [data-sfart].triat').allInnerTexts(), ['Various Artists'], 'la proposta');
    igual(await pagina.locator(u + ' [data-sfart]').count(), 0, 'un disc d\'un sol artista no pregunta de qui és');
    await pagina.click(s + ' [data-sfnou$="|arxiu"]'); await esperaDesat();
    igual(consulta("SELECT ar.nom_canonic AS n FROM album a JOIN artista ar ON ar.id = a.artista_id WHERE a.titol = 'Banc Nadal Selecte'"), [{ n: 'Various Artists' }], 'Àlbum.artista_id');
    igual(consulta("SELECT COUNT(*) AS n FROM artista WHERE nom_canonic = 'Banc Pavarot'")[0].n, 0, 'l\'artista de la primera pista');
  } },
  { nom: 'safata: l\'artista es pot escriure abans de desar, i el que s\'ha escrit es queda encara que la safata es torni a pintar', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const u = '[data-nou="bancunsol"]'; await pagina.click(u + ' [data-sfartobre]', { timeout: 3000 });
    await pagina.fill(u + ' [data-sfartescrit]', 'Banc Escrit'); await pagina.click(u + ' [data-sfcanal$="|youtube"]');
    igual(await pagina.locator(u + ' [data-sfartescrit]').inputValue(), 'Banc Escrit', 'després de tornar a pintar');
    await pagina.click(u + ' [data-sfnou$="|arxiu"]'); await esperaDesat();
    igual(consulta("SELECT ar.nom_canonic AS n FROM album a JOIN artista ar ON ar.id = a.artista_id WHERE a.titol = 'Banc Un Sol'"), [{ n: 'Banc Escrit' }], 'Àlbum.artista_id');
  } },
  { nom: 'safata: si un artista predomina, el proposa encara que la primera pista sigui d\'un convidat (ACT-960); dos artistes no fan un recopilatori', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const X = await import('./js/altreartista.js?v=1').catch(() => null); if (!X) return null;
      const p = (...qui) => X.proposa(qui.map((artista, i) => ({ artista, recording_msid: 'm' + i })), qui[0]).nom;
      return [p('Lisa', 'Hans', 'Hans', 'Hans & Tim', 'Hans'), p('A', 'B', 'A', 'B'), p('A', 'B', 'C', 'D'), p('Outkast [feat. X]', 'Outkast', 'Outkast', 'Outkast [feat. Y]'), p('A', 'A', 'A', 'B', 'C')]; });
    igual(r, ['Hans', 'A', 'Various Artists', 'Outkast', 'A'], 'les propostes');
  } },
  { nom: 'ajust únic: Kenneth James Gibson deixa de ser una variant de Various Artists i torna a tenir fitxa; sense aquesta variant no hi ha res a escriure', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), J = await import('./js/arreglos.js?v=1'); if (!J.calGibson) return null;
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }), d = new SQL.Database(A.estat.db.export()), net = J.calGibson(d);
      d.run("DELETE FROM artista WHERE nom_canonic = 'Various Artists'");
      d.run("INSERT INTO artista (id, nom_canonic, variants) VALUES (1699, 'Various Artists', '[\"Kenneth James Gibson\",\"VA\"]')");
      const cal = J.calGibson(d); J.ajustaGibson(d);
      const out = { net, cal, despres: J.calGibson(d), va: d.exec('SELECT variants FROM artista WHERE id = 1699')[0].values[0][0], kjg: d.exec("SELECT COUNT(*), MAX(variants) FROM artista WHERE nom_canonic = 'Kenneth James Gibson'")[0].values[0] }; d.close(); return out; });
    igual(r, { net: false, cal: true, despres: false, va: '["VA"]', kjg: [1, null] }, 'l\'ajust');
  } },
  { nom: 'ajust únic (ACT-1093): Wil Bolton i Michael Grigoni deixen de ser una variant del seu duet, tenen fitxa i en són membres; els discos i l\'altre membre no es toquen', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), J = await import('./js/arreglos.js?v=1'); if (!J.calDuets) return null;
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }), d = new SQL.Database(A.estat.db.export()), net = J.calDuets(d), v = q => d.exec(q)[0]?.values;
      d.run("INSERT INTO artista (id, nom_canonic, variants, membres) VALUES (1690, 'Wil Bolton & David Cordero', '[\"Wil Bolton\"]', '[1692]'), (1691, 'Michael Grigoni & Pan American', '[\"Michael Grigoni\",\"MG\"]', NULL), (1692, 'David Cordero', NULL, NULL)");
      d.run("INSERT INTO album (id, titol, artista_id) VALUES (1690, 'Downtime', 1690)");
      const cal = J.calDuets(d); J.ajustaDuets(d);
      const id = n => v(`SELECT id FROM artista WHERE nom_canonic = '${n}'`)?.map(x => x[0]) || [];
      const b = id('Wil Bolton'), g = id('Michael Grigoni'), out = { net, cal, despres: J.calDuets(d), un: [b.length, g.length], variants: v('SELECT variants FROM artista WHERE id IN (1690, 1691) ORDER BY id').map(x => x[0]),
        membres: v('SELECT membres FROM artista WHERE id IN (1690, 1691) ORDER BY id').map(x => x[0]) , esperats: [JSON.stringify([b[0], 1692]), JSON.stringify([g[0]])], disc: v('SELECT artista_id FROM album WHERE id = 1690')[0][0] }; d.close(); return out; });
    cal(r, 'no hi ha l\'ajust'); igual(r.membres, r.esperats, 'els membres'); igual({ net: r.net, cal: r.cal, despres: r.despres, un: r.un, variants: r.variants, disc: r.disc }, { net: false, cal: true, despres: false, un: [1, 1], variants: [null, '["MG"]'], disc: 1690 }, 'l\'ajust');
  } },
];
