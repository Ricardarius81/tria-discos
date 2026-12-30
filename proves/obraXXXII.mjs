// Les comprovacions de l'obra XXXII: les obres d'un sol cos i els seus trams, la caixa de Gould i el seu botó, «El traiem?» i el filtre
// (ACT-1121 a ACT-1127). Fitxer propi (ACT-756). Camps: Edició.trams, Edició.durada_total, Edició.rotacio_actual, Part.numero, Part.nom,
// Part.rotacio_actual, Part.data_darrera_escolta, Escolta.unio, Escolta.part_id, Escolta.completitud, Àlbum.conjunt, meta (ajust-gould-xxxii).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const MIN = 60e3, MOZART = 'Mozart: Piano Sonatas Nos. 11, 15 & 16 & Fantasia in D Minor, K. 397';
const sona = (lb, hores, album, art, n = 6, min = 8) => { const t = Date.now() - hores * 3600e3;
  for (let i = 0; i < n; i++) lb.escoltes.push({ compte: 'crimsonnnn', listened_at: Math.floor((t + i * min * MIN) / 1000), recording_msid: `msid-xxxii-${album}-${i}`,
    track_metadata: { artist_name: art, track_name: 'Pista ' + (i + 1), release_name: album, additional_info: { duration_ms: min * MIN } } }); };
const canvia = (pagina, sqls) => pagina.evaluate(async s => { const A = await import('./js/arxiu.js?v=21'); const r = await A.canvia(db => { for (const [q, p] of s) db.run(q, p || []); }); if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu); }, sqls);
const tanca = async pagina => { await pagina.evaluate(() => document.querySelector('#full.obert [data-tornafull]')?.click()); await pagina.waitForTimeout(450); };

// El motor sol, sobre una còpia de l'arxiu. sessions: [dia, hora, acte, des de, fins a]; parts: [nom, minuts, viva]
const motor = (pagina, sessions, parts = null) => pagina.evaluate(async ({ sessions, parts }) => {
  const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16'), SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }), d = new SQL.Database(A.estat.db.export());
  const ACTES = [110, 68, 72], t0 = Date.now() - 40 * 864e5; d.run('DELETE FROM scrobble'); d.run('DELETE FROM escolta');
  d.run("INSERT INTO artista (id, nom_canonic) VALUES (9300, 'Banc M')"); d.run("INSERT INTO album (id, titol, artista_id) VALUES (9300, 'Banc Obra', 9300)");
  d.run("INSERT INTO edicio (id, album_id, durada_total, emparellaments) VALUES (9300, 9300, ?, '[\"Banc Obra\"]')", [parts ? 750 : 250]);
  (parts || []).forEach(([n, m, v], i) => d.run('INSERT INTO part (id, edicio_id, numero, nom, durada, rotacio_actual) VALUES (?, 9300, ?, ?, ?, ?)', [9300 + i, i + 1, n, m, v ? 1 : 0]));
  for (const [dia, h, k, a = 0, b = 1] of sessions) { let t = t0 + dia * 864e5 + h * 3600e3; const m = ACTES[k] / 10;
    for (let i = a * 10; i < b * 10; i++) { d.run("INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat) VALUES ('crimsonnnn', ?, 'Banc M', ?, 'Banc Obra', ?, ?, 'pendent')",
      [new Date(t).toISOString(), `Act ${k + 1}: escena ${i + 1}`, m * 60e3, `m-${k}-${i}`]); t += m * 60e3; } }
  E.recalcula(d); const r = E.escoltesDeLEdicio(d, 9300), p = d.exec('SELECT DISTINCT p.numero FROM escolta s JOIN part p ON p.id = s.part_id WHERE s.edicio_id = 9300')[0]?.values.flat() || []; d.close();
  return { compten: r.compten, mitges: r.mitges, parts: p };
}, { sessions, parts });

export const OBRA_XXXII = [
  { bloc: 'obra XXXII: una obra sola va sencera, i els seus trams (ACT-1124 a ACT-1126)' },
  { nom: 'obra llarga: una òpera de 250′ sense parts és una sola escolta, del tirón o un acte cada cinc dies; l\'acte III nou dies després, no', sintetic: true, async fes({ pagina }) {
    igual(await motor(pagina, [[0, 0, 0], [0, 2, 1], [0, 3.5, 2]]), { compten: 1, mitges: 0, parts: [] }, 'del tirón');
    igual(await motor(pagina, [[0, 0, 0], [5, 0, 1], [10, 0, 2]]), { compten: 1, mitges: 0, parts: [] }, 'un acte cada cinc dies');
    igual((await motor(pagina, [[0, 0, 0], [1, 0, 1], [11, 0, 2]])).compten, 0, 'nou dies entre l\'acte II i el III');
  } },
  { nom: 'obra llarga: deixar l\'acte II a mitges i tornar-lo a començar l\'endemà continua la mateixa escolta (Edició.durada_total > 160)', sintetic: true, async fes({ pagina }) {
    igual(await motor(pagina, [[0, 0, 0], [0, 2, 1, 0, .5], [1, 0, 1], [1, 1.5, 2]]), { compten: 1, mitges: 0, parts: [] }, 'l\'acte II repetit');
    igual((await motor(pagina, [[0, 0, 0], [0, 2, 1], [0, 3.5, 2], [1, 0, 0], [1, 2, 1], [1, 3.5, 2]])).compten, 2, 'dues vegades sencera són dues escoltes');
  } },
  { nom: 'caixa per òperes: «Act 2» no és la segona òpera; les pistes van a la part viva. En una caixa per actes, l\'acte segueix manant', sintetic: true, async fes({ pagina }) {
    igual((await motor(pagina, [[0, 0, 0], [0, 2, 1], [0, 3.5, 2]], [['Banc Tann', 250], ['Banc Loh', 250], ['Banc Pars', 250, 1]])).parts, [3], 'la caixa per òperes');
    igual((await motor(pagina, [[0, 0, 1]], [['Acte 1', 110, 1], ['Acte 2', 68], ['Acte 3', 72]])).parts, [2], 'la caixa per actes');
  } },
  { nom: 'trams: els actes; «Teil» i «Part» només si ho diuen totes les pistes i l\'obra passa de 160′', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const T = await import('./js/trams.js?v=1'), p = (title, m) => ({ title, length: m * 60e3 }), c = t => t && t.map(x => x.nom + ' ' + x.durada).join(', ');
      return [T.tramsDe([p('Parsifal: Erster Aufzug. Vorspiel', 50), p('Parsifal: Zweiter Aufzug. Klingsor', 40)]),
        T.tramsDe([p('BWV 248: Teil I, I. Coro', 60), p('BWV 248: Teil I, II. Recitativo', 40), p('BWV 248: Teil VI, LXIV. Choral', 70)]),
        T.tramsDe([p('Teil I: Coro', 60), p('Teil II: Coro', 40)]), T.tramsDe([p('Shine On, Part 1', 100), p('Wish You Were Here', 90)]), T.tramsDe([p('Erbarme dich', 100), p('Kommt, ihr Töchter', 90)])].map(c); });
    igual(r, ['Acte I 50, Acte II 40', 'Part I 100, Part VI 70', null, null, null], 'els trams');
  } },
  { nom: 'filtre: una òpera per començar surt pel seu acte I; a mitges, pel que en queda o l\'acte que ve; sencera si hi cap, i mai un acte solt (Edició.trams)', sintetic: true, async fes({ pagina, esperaDesat }) {
    const t0 = Date.now() - 2 * 864e5, T = JSON.stringify([{ numero: 1, nom: 'Acte I', durada: 110 }, { numero: 2, nom: 'Acte II', durada: 68 }, { numero: 3, nom: 'Acte III', durada: 72 }]);
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (2400, 'Banc Òpera')"], ["INSERT INTO album (id, titol, artista_id) VALUES (2401, 'Òpera Verge', 2400), (2402, 'Òpera Començada', 2400), (2403, 'Disc Començat', 2400)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, trams, data_ordre_rotacio, emparellaments) VALUES (2401, 2401, 250, 1, 'amazon', ?, '2026-01-01', '[\"Òpera Verge\"]'), (2402, 2402, 250, 1, 'amazon', ?, '2026-01-01', '[\"Òpera Començada\"]'), (2403, 2403, 100, 1, 'amazon', NULL, '2026-01-01', '[\"Disc Començat\"]')", [T, T]],
      ...Array.from({ length: 11 }, (_, i) => ["INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context) VALUES ('crimsonnnnfeina', ?, 'Banc Òpera', ?, 'Òpera Començada', 600000, ?, 'resolt', 'Feina')", [new Date(t0 + i * 6e5).toISOString(), 'Act 1: ' + i, 'xxxii-oc' + i]]),
      ...Array.from({ length: 4 }, (_, i) => ["INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context) VALUES ('crimsonnnnfeina', ?, 'Banc Òpera', ?, 'Disc Començat', 600000, ?, 'resolt', 'Feina')", [new Date(t0 + 864e5 + i * 6e5).toISOString(), 'Pista ' + i, 'xxxii-dc' + i]])]);
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16'), D = await import('./js/dades.js?v=25'), T = await import('./js/trams.js?v=1'), F = await import('./js/filtretemps.js?v=1');
      await A.canvia(db => E.recalcula(db)); const db = A.estat.db, m = T.enMarxa(db), ds = [2401, 2402, 2403].map(id => D.fitxa(db, id));
      return [300, 145, 120, 70, 60, 50].map(n => F.filtra(ds, n, x => T.opcions(x, m)).map(x => x.titol + ': ' + (x.encaix?.txt || 'sencer')).sort()); });
    await esperaDesat();
    igual(r, [['Disc Començat: Et queden 60′', 'Òpera Començada: Et queden 140′', 'Òpera Verge: sencer'], ['Disc Començat: Et queden 60′', 'Òpera Començada: Et queden 140′', 'Òpera Verge: Comença · Acte I · 110′'],
      ['Disc Començat: Et queden 60′', 'Òpera Començada: Continua · Acte II · 68′', 'Òpera Verge: Comença · Acte I · 110′'], ['Disc Començat: Et queden 60′', 'Òpera Començada: Continua · Acte II · 68′'], ['Disc Començat: Et queden 60′'], []], 'què encaixa amb 300, 145, 120, 70, 60 i 50 minuts');
  } },
  { nom: 'filtre: la rajola diu què és, i el número és el del tram', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('rot'); const i = pagina.locator('#minRot'); await i.fill('120'); await pagina.waitForTimeout(400);
    const t = (await pagina.locator('#reixa .disc', { hasText: 'Òpera Verge' }).innerText()).replace(/\s+/g, ' ');
    cal(/Comença · Acte I · 110′/i.test(t) && /110′/.test(t) && !/250′/.test(t), 'la rajola: ' + t);
    await i.fill(''); await pagina.waitForTimeout(300); cal(/250′/.test(await pagina.locator('#reixa .disc', { hasText: 'Òpera Verge' }).innerText()), 'sense filtre, la durada sencera');
  } },

  { bloc: 'obra XXXII: la caixa de Gould i el seu botó (ACT-1121, ACT-1122)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic, variants) VALUES (2500, 'Glenn Gould', '[\"Gould\"]')"], ["INSERT INTO album (id, titol, artista_id) VALUES (2501, 'Bach: The French Suites', 2500)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_ordre_rotacio) VALUES (2501, 2501, 39, 1, 'amazon', '2026-10-26T17:57:15.773Z')"]]); await esperaDesat();
  } },
  { nom: 'Gould: la integral entra sencera un sol cop; les French Suites en són el disc 48, viu, i la fitxa solta desapareix (Part.*, meta)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), G = await import('./js/gould.js?v=1'); const cal1 = G.calGould(A.estat.db); await A.canvia(db => G.ajustaGould(db)); return [cal1, G.calGould(A.estat.db)]; });
    await esperaDesat(); igual(r, [true, false], 'cal abans i després');
    igual(consulta(`SELECT COUNT(*) AS n, SUM(p.data_darrera_escolta IS NOT NULL) AS e, SUM(p.durada IS NULL) AS s, SUM(p.rotacio_actual) AS v, MAX(CASE WHEN p.rotacio_actual THEN p.numero END) AS viva, ed.durada_total AS d, ed.rotacio_actual AS r, ed.data_ordre_rotacio AS o
      FROM part p JOIN edicio ed ON ed.id = p.edicio_id JOIN album a ON a.id = ed.album_id WHERE a.artista_id = 2500`)[0], { n: 81, e: 48, s: 2, v: 1, viva: 48, d: 3559, r: 1, o: '2026-10-26T17:57:15.773Z' }, 'la caixa');
    igual(consulta('SELECT COUNT(*) AS n FROM edicio WHERE id = 2501')[0].n, 0, 'la fitxa solta');
  } },
  { nom: 'botó: un disc nou de Gould surt com a «És el disc 49 de la caixa»; d\'un toc hi va, el 49 entra i el 48 surt sol, sense cap fitxa nova (Part.nom, Escolta.part_id)', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    const n = consulta('SELECT COUNT(*) AS n FROM edicio')[0].n; sona(lb, 20, MOZART, 'Glenn Gould'); await obreSafata();
    const b = pagina.locator('#safataCos [data-sfcaixa]'); await b.waitFor({ timeout: 15000 }); igual((await b.innerText()).trim(), 'És el disc 49 de la caixa', 'el botó');
    cal(/El 49: Mozart/.test(await pagina.locator('#safataCos .sf-caixa').innerText()), 'el botó diu quin disc és'); await b.click(); await esperaDesat();
    igual(consulta("SELECT p.numero, p.nom, p.rotacio_actual AS v, (SELECT COUNT(*) FROM escolta s WHERE s.part_id = p.id) > 0 AS sonat FROM part p JOIN edicio e ON e.id = p.edicio_id JOIN album a ON a.id = e.album_id WHERE a.artista_id = 2500 AND p.numero IN (48, 49) ORDER BY 1"),
      [{ numero: 48, nom: 'Bach: French Suites Nos. 1-4', v: 0, sonat: 0 }, { numero: 49, nom: MOZART, v: 1, sonat: 1 }], 'les parts 48 i 49');
    const q = await pagina.evaluate(async () => { const C = await import('./js/caixa.js?v=1'); return [{ titol: 'Caixa', viva: { nom: 'Mozart: Piano Sonatas' } }, { titol: 'Caixa', viva: { nom: 'Vol. 3' } }, { titol: 'Solt' }].map(C.titPlay); });
    igual(q, ['Mozart: Piano Sonatas', 'Caixa', 'Solt'], 'el que busca el ▶'); cal(decodeURIComponent(await pagina.locator('#reixa .disc', { hasText: 'Complete Columbia' }).locator('.escoltar').getAttribute('href')).includes('Piano Sonatas Nos. 11'), 'el ▶ de la rajola busca el disc viu');
    igual(consulta('SELECT COUNT(*) AS n FROM edicio')[0].n, n, 'cap edició nova'); cal(!await pagina.locator('#full.obert').count(), 'no pregunta res més');
  } },
  { nom: 'botó: el número es canvia; tornar a un disc d\'abans no mou la part viva (Part.rotacio_actual)', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    sona(lb, 15, 'Banc Brahms Intermezzi', 'Glenn Gould'); await pagina.click('[data-tornasafata]').catch(() => {}); await obreSafata();
    const b = pagina.locator('#safataCos [data-sfcaixa]'); await b.waitFor({ timeout: 15000 }); igual((await b.innerText()).trim(), 'És el disc 50 de la caixa', 'el que ve ara');
    await pagina.click('#safataCos [data-sfcaixaobre]'); await pagina.fill('#safataCos [data-sfcaixan]', '11'); await pagina.dispatchEvent('#safataCos [data-sfcaixan]', 'change'); await pagina.waitForTimeout(200);
    igual((await b.innerText()).trim(), 'És el disc 11 de la caixa', 'el número escrit'); await b.click(); await esperaDesat();
    igual(consulta("SELECT p.numero AS n, p.nom FROM part p JOIN edicio e ON e.id = p.edicio_id JOIN album a ON a.id = e.album_id WHERE a.artista_id = 2500 AND (p.rotacio_actual = 1 OR p.numero = 11) ORDER BY 1").map(x => x.n + ' ' + x.nom), ['11 Banc Brahms Intermezzi', '49 ' + MOZART], 'l\'11 amb el seu nom, i el 49 viu');
  } },
  { nom: 'botó: el disc nou d\'un artista sense cap caixa en rotació no el porta', sintetic: true, async fes({ pagina, lb, obreSafata }) {
    sona(lb, 11, 'Disc Sense Caixa', 'Artista Sense Caixa'); await pagina.click('[data-tornasafata]').catch(() => {}); await obreSafata();
    await pagina.waitForSelector('#safataCos [data-nou="discsensecaixa"]', { timeout: 15000 }); igual(await pagina.locator('#safataCos [data-sfcaixa]').count(), 0, 'el botó');
  } },

  { nom: 'memòria: desar entremig no fa que un artista acabat de crear no es trobi (el compte de canvis torna a zero en exportar)', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), db = A.estat.db, out = []; db.run('SAVEPOINT prova'); db.run('RELEASE prova');
      const SQL = await A.motorSql(), c = new SQL.Database(db.export()); c.run("INSERT INTO artista (nom_canonic) VALUES ('Memòria U')"); out.push(!!D.trobaArtista(c, 'Memòria U')); c.export();
      c.run("INSERT INTO artista (nom_canonic) VALUES ('Memòria Dos')"); out.push(!!D.trobaArtista(c, 'Memòria Dos')); c.close(); return out; });
    igual(r, [true, true], 'els dos artistes acabats de crear');
  } },

  { bloc: 'obra XXXII: «Tens X en rotació. El traiem?» (ACT-1123)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (2600, 'Banc Relleu')"], ["INSERT INTO album (id, titol, artista_id, conjunt) VALUES (2601, 'Relleu Vell', 2600, NULL), (2602, 'Relleu Nou', 2600, 'Grup R'), (2603, 'Relleu Germà', 2600, 'Grup R')"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_ordre_rotacio) VALUES (2601, 2601, 40, 1, 'amazon', '2026-01-01'), (2602, 2602, 40, 0, 'amazon', NULL), (2603, 2603, 40, 0, 'amazon', NULL)"]]); await esperaDesat();
  } },
  { nom: 'relleu: en entrar el segon disc d\'un artista ho pregunta; «No, els mantenim tots dos» els deixa', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(async () => { const b = document.createElement('button'); b.dataset.hrot = '2602'; document.querySelector('main, body').append(b); b.click(); b.remove(); });
    await pagina.waitForSelector('#full.obert [data-treure="2601"]', { timeout: 5000 }); const t = await pagina.locator('#full').innerText();
    cal(/Tens «Relleu Vell» en rotació\. El traiem\?/.test(t) && /No, els mantenim tots dos/.test(t), 'el text: ' + t.slice(0, 200));
    await pagina.click('#full .barra-accions [data-tornafull]'); await esperaDesat(); igual(consulta('SELECT id FROM edicio WHERE id IN (2601, 2602) AND rotacio_actual = 1').length, 2, 'tots dos en rotació');
  } },
  { nom: 'relleu: un disc del mateix grup no compta, i «Sí» obre la fulla de sortida del vell (Àlbum.conjunt, Edició.rotacio_actual)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const d = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), R = await import('./js/relleu.js?v=1'); let r; await A.canvia(db => { db.run('UPDATE edicio SET rotacio_actual = 1 WHERE id = 2603'); r = R.dubtes(db, [2603], new Set([2601, 2602])); }); return r; });
    igual(d.map(x => x.altres.map(y => y.id)), [[2601]], 'només el que no és del grup');
    await canvia(pagina, [['UPDATE edicio SET rotacio_actual = 0 WHERE id IN (2602, 2603)']]);
    await pagina.evaluate(() => { const b = document.createElement('button'); b.dataset.hrot = '2602'; document.body.append(b); b.click(); b.remove(); });
    await pagina.waitForSelector('#full.obert [data-treure="2601"]', { timeout: 5000 }); await pagina.click('#full [data-treure="2601"]'); await pagina.waitForSelector('#full.nota-sortida [data-puntencara]', { timeout: 5000 });
    await pagina.click('#full [data-puntencara]'); await esperaDesat(); await tanca(pagina);
    igual(consulta('SELECT id FROM edicio WHERE id IN (2601, 2602) AND rotacio_actual = 1').map(x => x.id), [2602], 'el vell surt i el nou s\'hi queda');
  } },
];
