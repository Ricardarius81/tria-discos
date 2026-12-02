// Les comprovacions de l'obra IX b — estructura 17: les pistes de cada Part, «Divideix en parts», Streaming explícit, SACD
// amb CD i els membres d'una col·laboració (v1.64 §8.1, §8.3, §8.4, §8.5; ACT-946 a ACT-949, ACT-952, ACT-959, ACT-961 3,
// ACT-962). Fitxer propi (ACT-756).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const tancaFull = pagina => pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
const reobre = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
};
const obreDesDeTots = async (pagina, id) => {
  await tancaFull(pagina);
  await pagina.evaluate(() => { if (!document.querySelector('#s-inici.activa')) document.getElementById('btInici').click(); }); await pagina.waitForSelector('#s-inici.activa');
  await pagina.click('#s-inici [data-menu="prestatgeria:tots"]'); await pagina.waitForTimeout(150);
  if (await pagina.locator('[data-rajola="tots"]').count()) { await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(150); }
  await pagina.locator(`#arxiu [data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert .fitxa-cap');
};
// Un canvi a l'arxiu des de la pàgina, amb els mòduls de la màquina.
const fes = (pagina, codi, arg) => pagina.evaluate(async ([codi, arg]) => {
  const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), E = await import('./js/escoltes.js?v=15'), PP = await import('./js/partspistes.js?v=1'), RA = await import('./js/artista.js?v=1');
  let r; await A.canvia(db => { r = new Function('D', 'E', 'PP', 'RA', 'db', 'arg', codi)(D, E, PP, RA, db, arg); }); return r; }, [codi, arg]);
const fa = dies => new Date(Date.now() - dies * 864e5).toISOString().replace(/\.\d+Z$/, 'Z');

export const OBRA_IXb = [
  { bloc: 'obra IX b: estructura 17, les pistes de cada Part, «Divideix en parts», Streaming i els membres (ACT-946 a ACT-949, ACT-952, ACT-959, ACT-961, ACT-962)' },
  { nom: 'estructura 17 (ACT-947, ACT-952, ACT-959): Part.pistes i Artista.membres; en migrar, les edicions sense format passen a «streaming»', sintetic: true, async fes({ pagina, consulta }) {
    cal(consulta('PRAGMA user_version')[0].user_version >= 17, 'estructura de l\'arxiu del Drive, 17 o més');
    cal(consulta('PRAGMA table_info(part)').some(c => c.name === 'pistes'), 'Part.pistes');
    cal(consulta('PRAGMA table_info(artista)').some(c => c.name === 'membres'), 'Artista.membres');
    // L'arxiu sintètic es fa amb l'estructura d'ara (fixture.mjs) i les seves dades entren després: la migració es prova a sota.
    const r = await pagina.evaluate(async () => { const { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }); const d = new SQL.Database();
      MIGRACIONS.slice(0, 16).forEach((m, i) => { d.exec(m); d.exec(`PRAGMA user_version = ${i + 1}`); });
      d.run("INSERT INTO artista (id, nom_canonic) VALUES (1, 'X')"); d.run("INSERT INTO album (id, titol, artista_id) VALUES (1, 'A', 1), (2, 'B', 1)");
      d.run("INSERT INTO edicio (id, album_id, durada_total, formats) VALUES (1, 1, 40, NULL), (2, 2, 40, '[\"CD\"]')");
      d.exec(MIGRACIONS[16]);
      const f = d.exec('SELECT id, formats FROM edicio ORDER BY id')[0].values; d.close(); return f; });
    igual(JSON.stringify(r), JSON.stringify([[1, '["streaming"]'], [2, '["CD"]']]), 'la migració: sense format → streaming; amb CD, es queda (ACT-961 3)');
  } },
  { nom: 'formats (ACT-952, ACT-962): la fitxa ofereix la llista del §8.3; marcar el CD no esborra l\'streaming; un SACD porta també CD', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const id = await fes(pagina, "return D.posaEnRotacio({ art: 'Banc Format', tit: 'Banc Format Disc', min: 50, canal: 'amazon' })(db).id;");
    await esperaDesat();
    igual(consulta('SELECT formats FROM edicio WHERE id = ?', [id])[0].formats, '["streaming"]', 'un disc nou d\'streaming porta «streaming», explícit');
    await reobre(pagina); await obreDesDeTots(pagina, id);
    await pagina.click(`#full [data-formatsfitxa="${id}"]`); await pagina.waitForSelector('#full [data-formatfitxa]');
    const xips = await pagina.locator('#full [data-formatfitxa]').allInnerTexts();
    igual(JSON.stringify(xips.map(s => s.trim())), JSON.stringify(['CD', 'CD 5.1', 'SACD', 'Vinil', 'Digital', 'Streaming', 'DVD/Blu-ray']), 'la llista del §8.3');
    await pagina.click(`#full [data-formatfitxa="${id}|CD"]`); await esperaDesat();
    igual(consulta('SELECT formats FROM edicio WHERE id = ?', [id])[0].formats, '["streaming","CD"]', 'marcar el CD no esborra l\'streaming (cas Bartók)');
    await pagina.click(`#full [data-formatfitxa="${id}|CD"]`); await esperaDesat();
    await pagina.click(`#full [data-formatfitxa="${id}|SACD"]`); await esperaDesat();
    igual(consulta('SELECT formats FROM edicio WHERE id = ?', [id])[0].formats, '["streaming","SACD","CD"]', 'un SACD porta també CD (ACT-962)');
    await tancaFull(pagina);
  } },
  { nom: 'streaming (ACT-961 3): una edició guanya «streaming» quan s\'hi emparella una escolta de ListenBrainz; per AIMP, no; sense res a fer, no escriu', sintetic: true, async fes({ pagina }) {
    // Sobre una còpia de l'arxiu: unes escoltes sense pistes, inventades, no han de quedar a l'arxiu del banc.
    const r = await pagina.evaluate(async ([codi, arg]) => { const A = await import('./js/arxiu.js?v=21'), PP = await import('./js/partspistes.js?v=1');
      const db = new A.estat.db.constructor(A.estat.db.export()); try { return new Function('PP', 'db', 'arg', codi)(PP, db, arg); } finally { db.close(); } }, [`
      db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Stream')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?), (?, ?)', ['Banc Stream CD', ar, 'Banc Stream AIMP', ar]);
      const al = db.exec("SELECT id FROM album WHERE artista_id = " + ar + " ORDER BY id")[0].values.map(v => v[0]);
      db.run("INSERT INTO edicio (album_id, durada_total, formats, app_escolta) VALUES (?, 40, '[\\"CD\\"]', NULL), (?, 40, '[\\"digital\\"]', 'aimp')", [al[0], al[1]]);
      const eds = db.exec("SELECT id FROM edicio WHERE album_id IN (" + al.join(',') + ") ORDER BY id")[0].values.map(v => v[0]);
      for (const e of eds) db.run("INSERT INTO escolta (edicio_id, data_hora, completitud, origen) VALUES (?, ?, 1, 'listenbrainz')", [e, arg]);
      const n1 = PP.marcaStreaming(db), n2 = PP.marcaStreaming(db);
      return { n1, n2, f: eds.map(e => db.exec('SELECT formats FROM edicio WHERE id = ' + e)[0].values[0][0]) };`, fa(30)]);
    igual(r.f[0], '["CD","streaming"]', 'el CD escoltat en streaming');
    igual(r.f[1], '["digital"]', 'l\'edició d\'AIMP no guanya streaming');
    igual(r.n2, 0, 'la segona vegada, cap fila canviada');
  } },
  { nom: 'pistes (ACT-947): una pista va a la Part on casen el nom i la durada (±2 s), sense fer cas de «– Remastered 2011»; si casa en dues, no decideix', sintetic: true, async fes({ pagina }) {
    const r = await fes(pagina, `
      db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Doble')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', ['Banc Doble Disc', ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, emparellaments, formats) VALUES (?, 200, 1, ?, '[\\"streaming\\"]')", [al, JSON.stringify(['Banc Doble Disc'])]);
      const ed = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      const p1 = [{ disc: 1, titol: 'Obertura', ms: 600000 }, { disc: 1, titol: 'Interludi', ms: 120000 }];
      const p2 = [{ disc: 2, titol: 'Tempesta', ms: 300000 }, { disc: 2, titol: 'Final', ms: 400000 }, { disc: 2, titol: 'Interludi', ms: 121000 }];
      db.run('INSERT INTO part (edicio_id, numero, nom, durada, rotacio_actual, pistes) VALUES (?, 1, ?, 12, 1, ?), (?, 2, ?, 14, 0, ?)', [ed, 'CD 1', JSON.stringify(p1), ed, 'CD 2', JSON.stringify(p2)]);
      const ps = db.exec('SELECT id FROM part WHERE edicio_id = ' + ed + ' ORDER BY numero')[0].values.map(v => v[0]);
      const t0 = Date.parse(arg); const ins = (min, pista, ms, k) => db.run("INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat) VALUES ('crimsonnnnfeina', ?, 'Banc Doble', ?, 'Banc Doble Disc', ?, ?, 'resolt')",
        [new Date(t0 + min * 60e3).toISOString().replace(/\\.\\d+Z$/, 'Z'), pista, ms, 'banc-doble-' + k]);
      ins(0, 'Tempesta - Remastered 2011', 301000, 1); ins(5, 'Final', 399000, 2);
      ins(300, 'Interludi', 120500, 3);
      E.recalcula(db);
      const de = k => db.exec("SELECT e.part_id FROM scrobble s JOIN escolta e ON e.id = s.escolta_id WHERE s.recording_msid = 'banc-doble-" + k + "'")[0]?.values[0][0] ?? null;
      return { ps, t: de(1), f: de(2), i: de(3) };`, fa(21));
    igual(r.t, r.ps[1], '«Tempesta - Remastered 2011» a la Part 2 (Escolta.part_id)');
    igual(r.f, r.ps[1], '«Final» a la Part 2');
    igual(r.i, r.ps[0], '«Interludi» casa en les dues: no decideix i va a la viva, la Part 1');
  } },
  { nom: 'divideix (ACT-948, ACT-949): «Divideix en parts» proposa una per disc amb les pistes de MusicBrainz; es pot juntar i canviar el nom; desa Part.nom, durada i pistes', sintetic: true, async fes({ pagina, consulta, esperaDesat, fonts }) {
    fonts.actiu = true;
    fonts.mb.cerquesRelease['Banc Partit'] = [{ id: 'rel-partit', title: 'Banc Partit', 'track-count': 4, media: [{}, {}] }];
    fonts.mb.releases['rel-partit'] = { media: [{ position: 1, title: '', tracks: [{ title: 'U', length: 600000 }, { title: 'Dos', length: 600000 }] },
                                                { position: 2, title: 'Live', tracks: [{ title: 'Tres', length: 900000 }, { title: 'Quatre', length: 300000 }] }] };
    try {
      const id = await fes(pagina, "return D.posaEnRotacio({ art: 'Banc Partidor', tit: 'Banc Partit', min: 40, canal: 'amazon' })(db).id;");
      await esperaDesat(); await reobre(pagina); await obreDesDeTots(pagina, id);
      igual(await pagina.locator(`#full [data-divideix="${id}"]`).count(), 1, 'el botó, a la fitxa d\'una edició sense Parts');
      await pagina.click(`#full [data-divideix="${id}"]`); await pagina.waitForSelector('#full #divCaixa [data-divdesa]', { timeout: 15000 });
      if (process.argv.includes('--captures')) await pagina.screenshot({ path: 'proves/sortida/ixb-divideix.png' });
      const t = await pagina.locator('#full #divCaixa').innerText();
      cal(t.includes('2 parts') && t.includes('CD 1') && t.includes('Live') && t.includes('20′'), 'la proposta, una per disc: ' + t.slice(0, 300));
      await pagina.click('#full [data-divjunta="1"]');
      cal(await pagina.locator('#full [data-divdesa]').isDisabled(), 'amb tot junt, una sola part, el botó no es pot tocar');
      await pagina.click('#full [data-divjunta="1"]');
      await pagina.fill('#full [data-divnom="0"]', 'Estudi');
      await pagina.click('#full [data-divdesa]'); await esperaDesat();
      const ps = consulta('SELECT numero, nom, durada, rotacio_actual, pistes FROM part WHERE edicio_id = ? ORDER BY numero', [id]);
      igual(ps.length, 2, 'Parts desades');
      igual(JSON.stringify(ps.map(p => [p.numero, p.nom, p.durada, p.rotacio_actual])), JSON.stringify([[1, 'Estudi', 20, 1], [2, 'Live', 20, 0]]), 'Part.numero, nom, durada i la viva');
      const pi = JSON.parse(ps[1].pistes);
      igual(JSON.stringify(pi.map(x => [x.disc, x.titol, x.ms])), JSON.stringify([[2, 'Tres', 900000], [2, 'Quatre', 300000]]), 'Part.pistes de la segona');
      await pagina.waitForSelector('#full .fitxa-cap');
      igual(await pagina.locator(`#full [data-divideix="${id}"]`).count(), 0, 'amb Parts, el botó ja no hi és');
      await tancaFull(pagina);
    } finally { fonts.actiu = false; }
  } },
  { nom: 'membres (ACT-959): el disc d\'una col·laboració surt a la fitxa de cada membre, el preferent el veu en rotació i el proper el reconeix', sintetic: true, async fes({ pagina }) {
    const r = await fes(pagina, `
      db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Membre U'), ('Banc Membre Dos'), ('Banc U & Dos')");
      const [u, dos, col] = db.exec("SELECT id FROM artista WHERE nom_canonic LIKE 'Banc %' AND (nom_canonic LIKE 'Banc Membre%' OR nom_canonic LIKE 'Banc U &%') ORDER BY id")[0].values.map(v => v[0]);
      PP.posaMembres(col, [u, dos])(db);
      db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', ['Banc Junts', col]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, formats) VALUES (?, 44, 1, '[\\"streaming\\"]')", [al]); const ed = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      db.run('INSERT INTO preferent (artista_id, ordre) VALUES (?, 999)', [dos]);
      db.run('UPDATE artista SET proper_titol = ? WHERE id = ?', ['Banc Junts', u]);
      const fu = RA.artista(db, u), pref = D.preferents(db).find(p => p.artista_id === dos);
      E.esborraProperSiEsAquest(db, ed);
      return { n: fu.n, tit: fu.tres.map(e => e.titol), rot: pref?.rot?.titol || null, proper: db.exec('SELECT proper_titol FROM artista WHERE id = ' + u)[0].values[0][0], eds: RA.edicionsDeLArtista(db, dos).includes(ed) };`);
    igual(r.n, 1, 'discos a la fitxa del membre');
    cal(r.tit.includes('Banc Junts'), 'el disc de la col·laboració no surt a la fitxa del membre');
    igual(r.rot, 'Banc Junts', 'el preferent veu el disc de la col·laboració en rotació');
    igual(r.proper, null, 'el proper del membre, esborrat en entrar el disc de la col·laboració');
    cal(r.eds, '«Tots els seus discos» del membre no porta el de la col·laboració');
  } },
];
