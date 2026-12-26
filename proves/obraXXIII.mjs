// Les comprovacions de l'obra XXIII (ACT-1087, ACT-1090): la pregunta 15, «[nom del tag]?», a la safata. Fitxer propi (ACT-756).
// Camps: Escolta.context, Escolta.completitud, Escolta.unio; Àlbum.Tags, Edició.Tags; Suggeriments descartats (àlbum i edició).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
// Una còpia de l'arxiu amb els discos i les escoltes que es diguin; torna les preguntes dels discos de la prova (àlbums 1400 i amunt).
// eds: [edició, àlbum, tags d'edició, tags d'àlbum, descartats d'edició, descartats d'àlbum]; esc: [edició, context, completitud, unió]
const mira = (pagina, eds, escoltes) => pagina.evaluate(async ({ eds, escoltes }) => {
  const A = await import('./js/arxiu.js?v=21'), S = await import('./js/suggereix.js?v=2').catch(() => null); if (!S) return { falta: true };
  const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }), d = new SQL.Database(A.estat.db.export()), j = v => v ? JSON.stringify(v) : null;
  d.run("INSERT INTO artista (id, nom_canonic) VALUES (1400, 'Banc XXIII')");
  for (const [e, a, te, ta, de, da] of eds) {
    d.run('INSERT OR IGNORE INTO album (id, titol, artista_id, tags, suggeriments_descartats) VALUES (?, ?, 1400, ?, ?)', [a, 'Disc ' + a, j(ta), j(da)]);
    d.run('INSERT INTO edicio (id, album_id, durada_total, tags, suggeriments_descartats) VALUES (?, ?, 40, ?, ?)', [e, a, j(te), j(de)]);
  }
  escoltes.forEach(([e, c, k, u], i) => d.run("INSERT INTO escolta (id, edicio_id, data_hora, context, atencio, completitud, unio) VALUES (?, ?, ?, ?, 'Efectes plens', ?, ?)", [99100 + i, e, new Date(Date.UTC(2026, 10, 2 + i)).toISOString(), c, k, u == null ? null : 99100 + u]));
  const out = S.preguntes(d).filter(x => x.titol.startsWith('Disc 14')).map(x => [x.titol, x.tag, x.n, x.contextos]); d.close(); return out;
}, { eds, escoltes });
const tres = (e, c) => [[e, c, 1], [e, c, 1], [e, c, 1]];

export const OBRA_XXIII = [
  { bloc: 'obra XXIII: la pregunta 15, «Apte per dormir?» i els altres quatre tags, a la safata (ACT-1090)', async prepara({ pagina, esperaDesat }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (1380, 'Banc Tags XXIII')");
        [[1381, 'Banc Coixí'], [1382, 'Banc Manuella']].forEach(([a, t]) => { db.run('INSERT INTO album (id, titol, artista_id, tags) VALUES (?, ?, 1380, ?)', [a, t, '["Absorbeix"]']); db.run('INSERT INTO edicio (id, album_id, durada_total) VALUES (?, ?, 40)', [a + 10, a]); });
        // Obra XXVI (ACT-1101): les escoltes al Gimnàs d'un disc sense nota ara també fan sortir la pregunta 12. Aquí es mira la 15: la nota ja s'ha preguntat.
        db.run('UPDATE edicio SET data_darrera_pregunta_puntuacio = ? WHERE id IN (1391, 1392)', [new Date().toISOString()]);
        [1, 2, 3].forEach(i => { db.run("INSERT INTO escolta (edicio_id, data_hora, context, atencio, completitud, origen) VALUES (1391, ?, 'Llit', 'Dormir', 1, 'a mà')", [new Date(Date.now() - i * 864e5).toISOString()]);
                                 db.run("INSERT INTO escolta (edicio_id, data_hora, context, atencio, completitud, origen) VALUES (1392, ?, 'Gimnàs', 'Efectes plens', 1, 'a mà')", [new Date(Date.now() - (i + 5) * 864e5).toISOString()]); }); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    await esperaDesat();
  } },
  { nom: 'pregunta 15: tres escoltes que compten en un context que exigeix el tag; els cinc tags, i els contextos d\'un mateix tag se sumen', sintetic: true, async fes({ pagina }) {
    const r = await mira(pagina, [[1501, 1401], [1502, 1402], [1503, 1403], [1504, 1404], [1505, 1405], [1506, 1406]],
      [...tres(1501, 'Llit'), [1502, 'Cotxe (acompanyat)', 1], [1502, 'Cotxe (acompanyat)', 1], [1502, 'Dinar / sopar familiar', 1], ...tres(1503, 'Amor'),
       [1504, 'Gimnàs', 1], [1504, 'Dutxa', 1], [1504, 'Platja', 1], ...tres(1505, 'Cotxe (sol)'), ...tres(1506, 'Lectura'), ...tres(1506, 'Casa'), ...tres(1506, 'Feina')]);
    cal(!r.falta, 'no hi ha js/suggereix.js');
    igual([...r].sort((a, b) => a[0] < b[0] ? -1 : 1), [['Disc 1401', 'Apte per dormir', 3, ['Llit']], ['Disc 1402', 'Apte per acompanyat', 3, ['Cotxe (acompanyat)', 'Dinar / sopar familiar']],
      ['Disc 1403', 'Apte per «Amor»', 3, ['Amor']], ['Disc 1404', 'Resisteix soroll', 3, ['Gimnàs', 'Dutxa', 'Platja']], ['Disc 1405', 'Recompensa bon equip', 3, ['Cotxe (sol)']]], 'les preguntes');
    igual(r[0][0], 'Disc 1405', 'la de l\'escolta més recent, primera');
  } },
  { nom: 'pregunta 15: una escolta que no arriba al 75 % no compta; una en dues nits compta com una; dues escoltes no pregunten', sintetic: true, async fes({ pagina }) {
    const r = await mira(pagina, [[1511, 1411], [1512, 1412], [1513, 1413], [1514, 1414]],
      [[1511, 'Llit', 1], [1511, 'Llit', 1], [1511, 'Llit', 0.6], [1512, 'Llit', 1], [1512, 'Llit', 1], [1512, 'Llit', 0.4, 5], [1512, 'Llit', 0.4, 5],
       [1513, 'Llit', 1], [1513, 'Llit', 0.4, 8], [1513, 'Llit', 0.4, 8], [1514, 'Llit', 1], [1514, 'Llit', 1]]);
    cal(!r.falta, 'no hi ha js/suggereix.js'); igual(r, [['Disc 1412', 'Apte per dormir', 3, ['Llit']]], 'només el que suma tres escoltes senceres');
  } },
  { nom: 'pregunta 15: no surt si el disc ja porta el tag ni si s\'hi va dir que no; un tag d\'àlbum suma edicions, un d\'edició no', sintetic: true, async fes({ pagina }) {
    const D = 'Apte per dormir', S = 'Resisteix soroll';
    const r = await mira(pagina, [[1521, 1421, null, [D]], [1522, 1422, null, null, null, [D]], [1523, 1423, [S]], [1524, 1424, null, null, [S]], [1525, 1425], [1526, 1425], [1527, 1427], [1528, 1427]],
      [...tres(1521, 'Llit'), ...tres(1522, 'Llit'), ...tres(1523, 'Dutxa'), ...tres(1524, 'Dutxa'), [1525, 'Llit', 1], [1525, 'Llit', 1], [1526, 'Llit', 1], [1527, 'Dutxa', 1], [1527, 'Dutxa', 1], [1528, 'Dutxa', 1]]);
    cal(!r.falta, 'no hi ha js/suggereix.js'); igual(r, [['Disc 1425', D, 3, ['Llit']]], 'només el que suma tres amb les dues edicions');
  } },
  { nom: 'safata: la pregunta surt a la franja, «1 de 2», i el número la compta; «Sí» escriu el tag i «No» l\'apunta a Suggeriments descartats, per sempre', sintetic: true, async fes({ pagina, consulta, esperaDesat, obreSafata }) {
    const num = async () => +(await pagina.locator('#safataNum').innerText());
    await pagina.evaluate(async () => { (await import('./js/arxiu.js?v=21')); }); await obreSafata();
    const f = pagina.locator('#safataCos #franjaTags'); await f.waitFor({ timeout: 5000 });
    const n0 = await num(), t0 = await f.innerText();
    cal(/Apte per dormir\?/.test(t0) && /Banc Coixí/.test(t0) && /1 de 2/.test(t0) && /3 escoltes/i.test(t0), 'la franja no diu el que toca: ' + t0);
    igual(await f.locator('.fr-bt button').allInnerTexts(), ['Sí', 'No'], 'els botons');
    await f.locator('[data-q15mou="1"]').click(); cal(/Resisteix soroll\?/.test(await f.innerText()) && /2 de 2/.test(await f.innerText()), 'la fletxa no passa a la segona');
    await f.locator('[data-q15mou="-1"]').click(); await f.locator('[data-sfq15$="|si"]').click(); await esperaDesat();
    igual(consulta('SELECT tags, suggeriments_descartats AS d FROM album WHERE id = 1381')[0], { tags: '["Absorbeix","Apte per dormir"]', d: null }, '«Sí»: Àlbum.Tags');
    igual(await num(), n0 - 1, 'el número de la safata baixa'); cal(/Resisteix soroll\?/.test(await f.innerText()) && !/de 2/.test(await f.innerText()), 'la segona no surt sola');
    await f.locator('[data-sfq15$="|no"]').click(); await esperaDesat();
    igual(consulta('SELECT tags, suggeriments_descartats AS d FROM edicio WHERE id = 1392')[0], { tags: null, d: '["Resisteix soroll"]' }, '«No»: Suggeriments descartats de l\'edició');
    igual(await f.count(), 0, 'sense preguntes, la franja no hi és'); igual(await num(), n0 - 2, 'el número, un altre menys');
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run("INSERT INTO escolta (edicio_id, data_hora, context, atencio, completitud, origen) VALUES (1392, ?, 'Gimnàs', 'Efectes plens', 1, 'a mà')", [new Date(Date.now() - 4 * 864e5).toISOString()])); });
    await esperaDesat(); await pagina.click('[data-tornasafata]'); await obreSafata(); igual(await f.count(), 0, 'una quarta escolta torna a preguntar');
  } },
];
