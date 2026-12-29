// Les comprovacions de l'obra XXVI: la pregunta 12 del §8.10, «Quina nota li poses?», l'oferta que surt a la safata (ACT-1101). Fitxer propi (ACT-756).
// Camps: Escolta.context, Escolta.atencio, Escolta.completitud i Escolta.unio (el disparador); Edició.rotacio_actual; Puntuació;
// Edició.data_darrera_pregunta_puntuacio («Encara no»); Part.data_darrera_escolta (una caixa, només sencera).
import { obreSessio, obreLlocs } from './cara.mjs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const fa = dies => new Date(Date.now() - dies * 864e5).toISOString();

// Posa edicions i escoltes en una còpia de l'arxiu (es desfà en acabar) i torna els títols de les preguntes 12.
// eds: [id, { rot, nota, dp, parts: [data o null, …] }]; esc: [edició, context, atenció, completitud, dies, unió]
const mira = (pagina, eds, esc, menys = []) => pagina.evaluate(async ({ eds, esc, menys }) => {
  const O = await import('./js/oferta.js?v=1').catch(() => null); if (!O) return { falta: true };
  const A = await import('./js/arxiu.js?v=21'), db = A.estat.db;
  db.run('SAVEPOINT banc26');
  try {
    db.run('UPDATE edicio SET data_darrera_pregunta_puntuacio = ? WHERE id < 9000', [new Date(Date.now() + 864e5).toISOString()]);   // només es miren les del banc
    db.run("INSERT INTO artista (id, nom_canonic) VALUES (9000, 'Banc XXVI')");
    for (const [id, x] of eds) {
      db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, 9000)', [id, 'D' + id]);
      db.run('INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, data_darrera_pregunta_puntuacio) VALUES (?, ?, 40, ?, ?)', [id, id, x.rot ? 1 : 0, x.dp || null]);
      if (x.nota) db.run('INSERT INTO puntuacio (edicio_id, valor, data) VALUES (?, ?, ?)', [id, x.nota, new Date().toISOString()]);
      (x.parts || []).forEach((d, i) => db.run('INSERT INTO part (edicio_id, numero, durada, data_darrera_escolta) VALUES (?, ?, 40, ?)', [id, i + 1, d]));
    }
    for (const [ed, ctx, at, c, dies, unio] of esc) db.run("INSERT INTO escolta (edicio_id, data_hora, context, atencio, completitud, unio, origen) VALUES (?, ?, ?, ?, ?, ?, 'a mà')",
      [ed, new Date(Date.now() - dies * 864e5).toISOString(), ctx, at, c, unio || null]);
    return O.preguntes(db, menys).map(x => x.titol);
  } finally { db.run('ROLLBACK TO banc26'); db.run('RELEASE banc26'); }
}, { eds, esc, menys });
const P = 'Efectes plens';

export const OBRA_XXVI = [
  { bloc: 'obra XXVI: la pregunta 12, «Quina nota li poses?», a la safata (ACT-1101)', async prepara({ pagina, esperaDesat }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), fa = d => new Date(Date.now() - d * 864e5).toISOString();
      return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (1880, 'Banc Oferta XXVI')");
        [[1881, 'Banc Tardor'], [1882, 'Banc Hivern'], [1883, 'Banc Nit']].forEach(([a, t]) => { db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, 1880)', [a, t]); db.run('INSERT INTO edicio (id, album_id, durada_total) VALUES (?, ?, 40)', [a + 10, a]); });
        const esc = (e, c, at, d) => db.run("INSERT INTO escolta (edicio_id, data_hora, context, atencio, completitud, origen) VALUES (?, ?, ?, ?, 1, 'a mà')", [e, fa(d), c, at]);
        esc(1891, 'Gimnàs', 'Efectes plens', 1); esc(1892, 'Cotxe (sol)', 'Efectes plens', 2); [3, 4, 5].forEach(d => esc(1893, 'Llit', 'Dormir', d)); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    await esperaDesat();
  } },
  { nom: 'pregunta 12: una escolta que compta, desperta i en un context fort, d\'un disc sense nota i fora de rotació; ni Feina, ni Llit, ni a mitges, ni en rotació, ni amb nota', sintetic: true, async fes({ pagina }) {
    const r = await mira(pagina, [[9001, {}], [9002, {}], [9003, {}], [9004, {}], [9005, { rot: 1 }], [9006, { nota: 3 }], [9007, {}], [9008, {}]],
      [[9001, 'Gimnàs', P, 1, 3], [9002, 'Feina', P, 1, 1], [9003, 'Llit', 'Dormir', 1, 1], [9004, 'Gimnàs', P, 0.6, 1], [9005, 'Gimnàs', P, 1, 1], [9006, 'Gimnàs', P, 1, 1],
       [9007, 'Passeig', P, 0.4, 2, 88001], [9007, 'Passeig', P, 0.4, 1, 88001], [9008, 'Escolta activa', P, 1, 0.5], [9008, 'Escolta activa', P, 1, 5]]);
    cal(!r.falta, 'no hi ha js/oferta.js'); igual(r, ['D9008', 'D9007', 'D9001'], 'els discos que pregunten, el més recent primer i cada un una vegada');
  } },
  { nom: 'pregunta 12: «Encara no» calla fins a la pròxima escolta que ho compleixi; una caixa pregunta només quan han sonat totes les parts; si el disc ja té la pregunta 7, no surt', sintetic: true, async fes({ pagina }) {
    const r = await mira(pagina, [[9011, { dp: fa(2) }], [9012, { dp: fa(2) }], [9013, { parts: [fa(1), null] }], [9014, { parts: [fa(9), fa(4)] }], [9015, {}]],
      [[9011, 'Gimnàs', P, 1, 3], [9012, 'Gimnàs', P, 1, 3], [9012, 'Cotxe (sol)', P, 1, 1], [9013, 'Gimnàs', P, 1, 1], [9014, 'Gimnàs', P, 1, 4], [9015, 'Gimnàs', P, 1, 1]], [9015]);
    cal(!r.falta, 'no hi ha js/oferta.js'); igual(r, ['D9012', 'D9014'], 'els discos que pregunten');
  } },
  { nom: 'safata: la 12 i la 15 surten a la mateixa franja, una cada vegada, i el número les compta; «Encara no» escriu la data i cap nota', sintetic: true, async fes({ pagina, consulta, esperaDesat, obreSafata }) {
    await obreSafata(); const f = pagina.locator('#safataCos #franjaTags'); await f.waitFor({ timeout: 5000 });
    igual(await pagina.locator('#safataCos .franja-rot').count(), 1, 'una sola franja');
    const num = async () => +(await pagina.locator('#safataNum').innerText()), n0 = await num(), vist = [];
    for (let i = 0; i < 3; i++) { vist.push(await f.innerText()); await f.locator('[data-q15mou="1"]').click(); }
    const de = t => ['Banc Tardor', 'Banc Hivern', 'Banc Nit'].find(x => t.includes(x));
    igual(vist.map(de), ['Banc Tardor', 'Banc Hivern', 'Banc Nit'], 'l\'ordre, l\'escolta més recent primera'); cal(/1 de 3/.test(vist[0]), 'no diu «1 de 3»: ' + vist[0]);
    cal(/Quina nota li poses\?/.test(vist[0]) && /Gimnàs/i.test(vist[0]) && /Apte per dormir\?/.test(vist[2]), 'les preguntes no diuen el que toca: ' + vist.join(' | '));
    igual(await f.locator('.fr-bt button').allInnerTexts(), ['Posa-li nota', 'Encara no'], 'els botons');
    await f.locator('[data-sfq12$="|no"]').click(); await esperaDesat();
    const e = consulta('SELECT data_darrera_pregunta_puntuacio AS dp, (SELECT COUNT(*) FROM puntuacio p WHERE p.edicio_id = e.id) AS n FROM edicio e WHERE id = 1891')[0];
    cal(e.dp && e.n === 0, '«Encara no» ha d\'escriure la data i cap nota: ' + JSON.stringify(e));
    igual(await num(), n0 - 1, 'el número de la safata'); cal(!/Banc Tardor/.test(await f.innerText()), 'encara pregunta per Banc Tardor');
  } },
  { nom: 'safata: «Posa-li nota» obre l\'escala amb els tags plegats; tancar-la no toca res; la nota s\'escriu i «Desfés» la treu', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const f = pagina.locator('#safataCos #franjaTags'), notes = () => consulta('SELECT valor FROM puntuacio WHERE edicio_id = 1892').map(r => r.valor), dp = () => consulta('SELECT data_darrera_pregunta_puntuacio AS d FROM edicio WHERE id = 1892')[0].d;
    cal(/Banc Hivern/.test(await f.innerText()), 'no toca Banc Hivern'); await f.locator('[data-sfq12$="|nota"]').click();
    const full = pagina.locator('#full.obert'); await full.waitFor({ timeout: 5000 });
    cal(/Banc Hivern/.test(await full.innerText()) && /Vols repassar els tags\?/.test(await full.innerText()), 'el full no diu el disc o no ofereix els tags');
    cal(!(await full.locator('#blocTags').isVisible()), 'els tags han de sortir plegats'); igual(await full.locator('.escala button').count(), 6, 'els sis valors');
    await full.locator('summary').click(); cal(await full.locator('#blocTags').isVisible(), 'els tags no es despleguen');
    await full.locator('#blocTags [data-tag="Absorbeix"]').click(); await esperaDesat();
    cal(/Absorbeix/.test(consulta('SELECT tags FROM album WHERE id = 1882')[0].tags || '') && await full.locator('#blocTags').isVisible(), 'el tag no s\'escriu o el bloc es torna a plegar');
    await full.locator('[data-tornafull]').first().click(); await pagina.waitForFunction(() => !document.querySelector('#full.obert'));
    igual([notes(), dp()], [[], null], 'tancar el full sense nota'); cal(/Banc Hivern/.test(await f.innerText()), 'la pregunta ha de continuar oberta');
    igual(consulta('SELECT rotacio_actual AS r FROM edicio WHERE id = 1892')[0].r, 0, 'tancar no el posa en rotació');
    await f.locator('[data-sfq12$="|nota"]').click(); await full.waitFor(); await full.locator('.escala button', { hasText: /^Bo$/ }).click(); await esperaDesat();
    igual(notes().length, 1, 'la nota s\'escriu una vegada'); cal(dp(), 'falta la data de la pregunta'); cal(!/Banc Hivern/.test(await f.innerText()), 'encara pregunta');
    await pagina.locator('button', { hasText: 'Desfés' }).first().click(); await esperaDesat(); igual(notes(), [], '«Desfés» treu la nota');
  } },
  { nom: 'safata: un disc nou no pregunta la nota abans que es decideixi si entra en rotació, encara que ja s\'hagi dit on s\'escoltava; en rotació no la pregunta, i només a l\'arxiu, sí (ACT-1101)', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    for (const [hores, album] of [[20, 'Banc Nou Rotacio'], [23, 'Banc Nou Arxiu']]) { const t = Date.now() - hores * 3600e3, m = 60e3;
      for (let i = 0; i < 6; i++) lb.escoltes.push({ compte: 'crimsonnnnfeina', listened_at: Math.floor((t + i * 5 * m) / 1000), recording_msid: `msid-xxvi-${hores}-${i}`,
        track_metadata: { artist_name: album + ' Trio', track_name: 'Pista ' + (i + 1), release_name: album, additional_info: { duration_ms: 5 * m } } }); }
    await pagina.evaluate(() => { document.querySelector('[data-tornasafata]')?.click(); }); await obreSafata();
    // Tot el que la franja pregunta ara, passant-les totes.
    const pregunten = async () => { const f = pagina.locator('#safataCos #franjaTags'), out = []; if (!await f.count()) return out;
      const n = +((await f.innerText()).match(/de (\d+)/)?.[1] || 1); for (let i = 0; i < n; i++) { out.push(await f.locator('.fr-txt b').innerText()); if (n > 1) await f.locator('[data-q15mou="1"]').click(); } return out; };
    for (const [clau, titol, boto] of [['bancnourotacio', 'Banc Nou Rotacio', 'rotacio'], ['bancnouarxiu', 'Banc Nou Arxiu', 'arxiu']]) {
      const nou = `[data-nou="${clau}"]`, card = pagina.locator('#safataCos [data-sftg]:not(.sf-oberta)', { hasText: titol }); await pagina.waitForSelector(nou, { timeout: 15000 });
      // ACT-1109 (obra XXIX): el lloc es contesta a la sessió i el disc nou té la seva targeta, a part.
      await obreSessio(pagina, titol); await card.waitFor({ timeout: 5000 });
      if (!await card.locator('[data-sfctx$="|Gimnàs"]').count()) await obreLlocs(card);
      await card.locator('[data-sfctx$="|Gimnàs"]').click(); await esperaDesat();
      igual(consulta(`SELECT COUNT(*) AS n FROM scrobble WHERE album = '${titol}' AND context = 'Gimnàs'`)[0].n, 6, titol + ': el context ja és contestat');
      await pagina.waitForSelector(nou, { timeout: 3000 }); cal(!(await pregunten()).includes(titol), titol + ': pregunta la nota abans de decidir la rotació');
      await pagina.click(`${nou} [data-sfnou$="|${boto}"]`); await esperaDesat();
      const e = consulta(`SELECT e.rotacio_actual AS r, (SELECT COUNT(*) FROM escolta s WHERE s.edicio_id = e.id AND s.context = 'Gimnàs' AND s.completitud >= 0.75) AS n FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = '${titol}'`)[0];
      igual(e, { r: boto === 'rotacio' ? 1 : 0, n: 1 }, titol + ': Edició.rotacio_actual i l\'escolta');
      igual((await pregunten()).includes(titol), boto === 'arxiu', titol + ': la pregunta, un cop decidit');
    }
  } },
];
