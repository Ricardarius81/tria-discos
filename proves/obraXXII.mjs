// Les comprovacions de l'obra XXII (ACT-1080, ACT-1081, ACT-1082 i ACT-1084). Fitxer propi (ACT-756).
// (1) Estructura 19: els contextos, tots substantius, i Llit en lloc de Dormir i de Malalt al llit, als valors desats
//     (Scrobble.context, Escolta.context, pila.contextos). Les escoltes velles de Llegir de la nit passen a Llit.
// (2) Un sol llindar, el 75 %, també en mode Dormir. Camps: Escolta.completitud, Escolta.atencio, Escolta.unio.
// (3) La fila d'un grup a l'Historial porta el seu estat de rotació. Camps: Edició.rotacio_actual, Àlbum.Conjunt.
import { obreSessio } from './cara.mjs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
async function reobre(pagina) {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector('[data-sub="hist"]')?.click(); });
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
}
// Un arxiu buit a l'estructura 18, amb les files que es diguin, passat per la migració 19.
const migra = (pagina, dades) => pagina.evaluate(async dades => {
  const { MIGRACIONS } = await import('./js/esquema.js?v=10');
  if (!MIGRACIONS[18]) return { falta: true };
  const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }), d = new SQL.Database();
  MIGRACIONS.slice(0, 18).forEach(m => d.exec(m));
  dades.escoltes.forEach(([id, hora, ctx, at, pistes]) => {
    d.run("INSERT INTO escolta (id, edicio_id, data_hora, context, atencio, completitud) VALUES (?, 1, ?, ?, ?, 1)", [id, hora, ctx, at]);
    (pistes || []).forEach((h, i) => d.run("INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio, escolta_id) VALUES ('c', ?, 'a', 'p', 'x', 1000, ?, 'resolt', ?, ?, ?)", [h, `m${id}-${i}`, ctx, at, id]));
  });
  (dades.soltes || []).forEach(([h, ctx], i) => d.run("INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio) VALUES ('c', ?, 'a', 'p', 'x', 1000, ?, 'resolt', ?, 'Efectes plens')", [h, 'solta' + i, ctx]));
  (dades.piles || []).forEach((c, i) => d.run('INSERT INTO pila (nom, contextos, posicio) VALUES (?, ?, ?)', ['banc' + i, JSON.stringify(c), 50 + i]));
  d.exec(MIGRACIONS[18]);
  const q = s => d.exec(s)[0]?.values || [];
  const out = { e: q('SELECT id, context, atencio FROM escolta ORDER BY id'),
    s: q('SELECT escolta_id, context, atencio, COUNT(*) FROM scrobble WHERE escolta_id IS NOT NULL GROUP BY escolta_id, context, atencio ORDER BY escolta_id'),
    soltes: q('SELECT recording_msid, context, atencio FROM scrobble WHERE escolta_id IS NULL ORDER BY recording_msid'),
    piles: q('SELECT nom, contextos FROM pila ORDER BY id').map(([n, c]) => [n, JSON.parse(c)]) };
  d.close(); return out;
}, dades);
const PARELLES = [['A casa', 'Casa'], ['Conduint (sol)', 'Cotxe (sol)'], ['Conduint (acompanyat)', 'Cotxe (acompanyat)'], ['Llegir acompanyat', 'Lectura acompanyada'],
  ['Treballant', 'Feina'], ['Al gimnàs', 'Gimnàs'], ['Netejar / Cuinar', 'Neteja / Cuina'], ['Caminant / pel carrer', 'Passeig'], ['Malalt al llit', 'Llit'],
  ['Escolta activa', 'Escolta activa'], ['Dinar / sopar familiar', 'Dinar / sopar familiar'], ['Dutxa', 'Dutxa'], ['Amor', 'Amor'], ['Platja', 'Platja'], ['Avió / Tren / Bus', 'Avió / Tren / Bus'], ['No ho sé', 'No ho sé']];

export const OBRA_XXII = [
  { bloc: 'obra XXII: contextos en substantius i Llit, un sol llindar i la rotació a la fila d\'un grup (ACT-1080 a ACT-1084)', async prepara({ pagina, esperaDesat }) {
    // Un grup de tres discos sonats d'una tirada, fa dos dies: a mà, sencers, amb una hora entre l'un i l'altre.
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), t0 = Date.now() - 2 * 864e5, h = i => new Date(t0 + i * 3600e3).toISOString();
      return A.canvia(db => {
        db.run("INSERT INTO artista (id, nom_canonic) VALUES (1280, 'Banc Grup XXII')");
        [0, 1, 2].forEach(i => {
          db.run('INSERT INTO album (id, titol, artista_id, conjunt, posicio) VALUES (?, ?, 1280, \'Banc Trio XXII\', ?)', [1281 + i, 'Banc Trio ' + 'ABC'[i], i + 1]);
          db.run("INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_referencia_rotacio) VALUES (?, ?, 45, 1, 'amazon', ?)", [1291 + i, 1281 + i, h(i)]);
          db.run("INSERT INTO escolta (edicio_id, data_hora, context, atencio, completitud, origen) VALUES (?, ?, 'Platja', 'Efectes plens', 1, 'a mà')", [1291 + i, h(i)]);
        });
      });
    });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    await esperaDesat(); await reobre(pagina);
  } },
  { nom: 'estructura 19 (ACT-1080 4): en migrar, cada context vell pren el nom nou a Escolta, a Scrobble i a les Piles; l\'atenció no es toca', sintetic: true, async fes({ pagina, consulta }) {
    cal(consulta('PRAGMA user_version')[0].user_version >= 19, 'estructura de l\'arxiu del Drive, 19 o més');
    const dades = { escoltes: [...PARELLES.map(([v], i) => [i + 1, '2026-12-01T11:00:00.000Z', v, 'Efectes plens', ['2026-12-01T11:00:00.000Z']]), [90, '2026-12-01T22:00:00.000Z', 'Dormir', 'Dormir', ['2026-12-01T22:00:00.000Z']]],
      piles: [['Dormir', 'Malalt al llit'], ['Llegir', 'Platja']] };
    const r = await migra(pagina, dades); cal(!r.falta, 'no hi ha migració 19');
    const esperat = [...PARELLES.map(([, n], i) => [i + 1, n, 'Efectes plens']), [90, 'Llit', 'Dormir']];
    igual(r.e, esperat, 'Escolta.context i atencio'); igual(r.s, esperat.map(x => [...x, 1]), 'Scrobble.context i atencio');
    igual(r.piles, [['Gimnàs', ['Gimnàs']], ['Avió/Tren/Bus', ['Avió / Tren / Bus']], ['Cotxe', ['Cotxe (sol)', 'Cotxe (acompanyat)']], ['banc0', ['Llit']], ['banc1', ['Lectura', 'Platja']]], 'pila.contextos');
  } },
  { nom: 'estructura 19 (ACT-1084): Llegir començat entre les 21:00 i les 6:00, hora d\'Espanya, passa a Llit amb totes les pistes i l\'atenció Dormir; la resta, a Lectura', sintetic: true, async fes({ pagina }) {
    const r = await migra(pagina, { escoltes: [
      [1, '2026-12-19T19:59:00.000Z', 'Llegir', 'Efectes plens', ['2026-12-19T19:59:00.000Z', '2026-12-19T20:30:00.000Z']],   // 20:59 a l'hivern: Lectura, encara que la segona pista soni a les 21:30
      [2, '2026-12-19T20:00:00.000Z', 'Llegir', 'Efectes plens', ['2026-12-19T20:00:00.000Z']],                                 // 21:00: Llit
      [3, '2026-12-20T04:59:00.000Z', 'Llegir', 'Efectes plens', ['2026-12-20T04:59:00.000Z', '2026-12-20T05:40:00.000Z']],   // 5:59: Llit, també la pista de les 6:40
      [4, '2026-12-20T05:00:00.000Z', 'Llegir', 'Efectes plens', ['2026-12-20T05:00:00.000Z']],                                 // 6:00: Lectura
      [5, '2026-07-10T19:00:00.000Z', 'Llegir', 'Efectes plens', ['2026-07-10T19:00:00.000Z']],                                 // 21:00 a l'estiu: Llit
      [6, '2026-07-10T18:59:00.000Z', 'Llegir', 'Efectes plens', ['2026-07-10T18:59:00.000Z']],                                 // 20:59 a l'estiu: Lectura
      [7, '2026-10-25T19:30:00.000Z', 'Llegir', 'Efectes plens', ['2026-10-25T19:30:00.000Z']],                                 // el dia del canvi d'hora, ja a l'hivern: 20:30, Lectura
      [8, '2026-12-19T22:00:00.000Z', 'Llegir acompanyat', 'Efectes plens', ['2026-12-19T22:00:00.000Z']],                     // acompanyat no es mou
    ], soltes: [['2026-12-19T22:00:00.000Z', 'Llegir'], ['2026-12-19T12:00:00.000Z', 'Llegir']] });
    cal(!r.falta, 'no hi ha migració 19');
    const L = ['Lectura', 'Efectes plens'], T = ['Llit', 'Dormir'];
    igual(r.e, [[1, ...L], [2, ...T], [3, ...T], [4, ...L], [5, ...T], [6, ...L], [7, ...L], [8, 'Lectura acompanyada', 'Efectes plens']], 'Escolta.context i atencio');
    igual(r.s, [[1, ...L, 2], [2, ...T, 1], [3, ...T, 2], [4, ...L, 1], [5, ...T, 1], [6, ...L, 1], [7, ...L, 1], [8, 'Lectura acompanyada', 'Efectes plens', 1]], 'les pistes han d\'anar amb la seva escolta');
    igual(r.soltes, [['solta0', ...T], ['solta1', ...L]], 'les pistes sense escolta, per la seva hora');
  } },
  { nom: 'contextos (ACT-1080): cap nom vell a la llista; Llit dona l\'atenció Dormir i Lectura no', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const E = await import('./js/escoltes.js?v=16'), A = await import('./js/arxiu.js?v=21');
      return { ll: E.CONTEXTOS, hab: E.habituals(A.estat.db), at: ['Llit', 'Lectura', 'Casa', 'Estudi cant'].map(E.atencioDe) }; });
    igual([...r.ll].sort(), ['Amor', 'Avió / Tren / Bus', 'Casa', 'Cotxe (acompanyat)', 'Cotxe (sol)', 'Dinar / sopar familiar', 'Dutxa', 'Escolta activa', 'Estudi cant', 'Feina', 'Gimnàs', 'Lectura', 'Lectura acompanyada', 'Llit', 'Neteja / Cuina', 'Passeig', 'Platja'].sort(), 'CONTEXTOS');
    cal(r.hab.every(c => r.ll.includes(c)), 'un dels sis habituals no és a la llista: ' + r.hab.join(', '));
    igual(r.at, ['Dormir', 'Efectes plens', 'Efectes plens', 'Estudi cant'], 'Escolta.atencio que surt del context');
  } },
  { nom: 'Safata: una sessió del compte de feina proposa «Feina», un sol cop i ressaltada; cap botó de context porta un nom que no és a la llista', sintetic: true, async fes({ pagina, lb, esperaDesat }) {
    const t0 = Math.floor((Date.now() - 6 * 3600e3) / 1000);
    lb.escoltes.push({ compte: 'crimsonnnnfeina', listened_at: t0, recording_msid: 'msid-banc-xxii-f', track_metadata: { artist_name: 'Miles Davis', track_name: 'Shhh / Peaceful', release_name: 'In a Silent Way', additional_info: { duration_ms: 283e3 } } });
    await pagina.click('#btSafata'); await pagina.waitForTimeout(1200); await esperaDesat();
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'feina');
    const card = pagina.locator('#safataCos .sf-card', { hasText: 'compte de feina' }).first(); await card.waitFor({ timeout: 5000 });
    const xips = () => card.locator('[data-sfctx]').evaluateAll(b => b.map(x => [x.dataset.sfctx.split('|').slice(1).join('|'), x.classList.contains('principal')]));
    const mira = async quina => {
      const l = await xips(), ll = await pagina.evaluate(async () => (await import('./js/escoltes.js?v=16')).CONTEXTOS);
      igual(l.filter(x => x[1]).map(x => x[0]), ['Feina'], quina + ': el context ressaltat'); igual(l.filter(x => x[0] === 'Feina').length, 1, quina + ': quants cops surt Feina');
      igual(l.map(x => x[0]).filter(c => c !== 'No ho sé' && !ll.includes(c)), [], quina + ': botons amb un nom que no és a CONTEXTOS');
    };
    await mira('plegada'); cal((await card.innerText()).includes('proposa Feina'), 'la frase no diu «proposa Feina»');
    await card.locator('[data-sftots]').first().click(); await pagina.waitForTimeout(300); await mira('desplegada');
    await reobre(pagina);
  } },
  { nom: 'codi (ACT-1080): cap nom vell de context entre cometes o en un text de js/, llevat de les migracions', sintetic: true, async fes() {
    const { readdirSync, readFileSync } = await import('node:fs'), dir = new URL('../js/', import.meta.url);
    const vells = [...PARELLES.filter(([a, b]) => a !== b).map(([a]) => a), 'Llegir'], mal = [];
    for (const f of readdirSync(dir)) { if (!f.endsWith('.js') || f === 'esquema.js') continue;
      readFileSync(new URL(f, dir), 'utf8').split('\n').forEach((l, i) => { const codi = l.replace(/(^|\s)\/\/.*$/, ''); for (const v of vells) if (codi.includes(v)) mal.push(`${f}:${i + 1} «${v}»`); }); }
    igual(mal, [], 'noms vells al codi');
  } },
  { nom: 'estructura 20: una escolta contestada «Treballant» quan l\'arxiu ja era a la 19 passa a Feina (Scrobble.context, Escolta.context)', sintetic: true, async fes({ pagina, consulta }) {
    cal(consulta('PRAGMA user_version')[0].user_version >= 20, 'estructura de l\'arxiu del Drive, 20 o més');
    const r = await pagina.evaluate(async () => { const { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }), d = new SQL.Database(); MIGRACIONS.slice(0, 19).forEach(m => d.exec(m));
      d.run("INSERT INTO escolta (id, edicio_id, data_hora, context, atencio, completitud) VALUES (1, 1, '2026-12-22T15:30:00Z', 'Treballant', 'Efectes plens', 1), (2, 1, '2026-12-22T21:30:00Z', 'Lectura', 'Efectes plens', 1)");
      d.run("INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio, escolta_id) VALUES ('c', '2026-12-22T15:30:00Z', 'a', 'p', 'x', 1000, 'm', 'resolt', 'Treballant', 'Efectes plens', 1)");
      d.exec(MIGRACIONS[19]); const q = s => d.exec(s)[0].values; const o = [q('SELECT context, atencio FROM escolta ORDER BY id'), q('SELECT context, atencio FROM scrobble')]; d.close(); return o; });
    igual(r, [[['Feina', 'Efectes plens'], ['Lectura', 'Efectes plens']], [['Feina', 'Efectes plens']]], 'després de migrar');
  } },
  { nom: 'llindar (ACT-1081): en mode Dormir, el 60 % no compta i el 75 % sí; en unió, cada tros pesa el que ha sonat; CALCUL puja', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }), d = new SQL.Database(A.estat.db.export());
      d.run("INSERT INTO album (id, titol, artista_id) VALUES (1295, 'Banc Llindar', 1280)"); d.run('INSERT INTO edicio (id, album_id, durada_total) VALUES (1296, 1295, 100)');
      const posa = (id, c, u) => d.run("INSERT INTO escolta (id, edicio_id, data_hora, context, atencio, completitud, unio, origen) VALUES (?, 1296, ?, 'Llit', 'Dormir', ?, ?, ?)", [id, new Date(Date.UTC(2026, 10, 1 + id % 100)).toISOString(), c, u, u ? null : 'a mà']);
      posa(99001, 0.6, null); posa(99002, 0.75, null); posa(99003, 0.4, 99003); posa(99004, 0.3, 99003); posa(99005, 0.4, 99005); posa(99006, 0.35, 99005);
      const sql = d.exec(`SELECT s.id, ${E.SQL_COMPTA} FROM escolta s WHERE s.edicio_id = 1296 ORDER BY s.id`)[0].values;
      const fitxa = E.escoltesDeLEdicio(d, 1296).escoltes.map(x => [x.u, x.compta]).sort((a, b) => a[0] - b[0]); d.close();
      return { sql: sql.map(([i, c]) => [i, !!c]), fitxa, calcul: E.CALCUL }; });
    igual(r.sql, [[99001, false], [99002, true], [99003, false], [99004, false], [99005, true], [99006, true]], 'SQL_COMPTA');
    igual(r.fitxa, [[99001, false], [99002, true], [99003, false], [99005, true]], 'la fitxa (escoltesDeLEdicio)');
    cal(r.calcul >= 10, 'CALCUL no ha pujat amb la regla nova: ' + r.calcul);
  } },
  { nom: 'Historial (ACT-1082 1): la fila d\'un grup diu «en rotació» si hi són tots, «2 de 3 en rotació» si només alguns, i res si no n\'hi ha cap; mai «＋ Rotació»', sintetic: true, async fes({ pagina, esperaDesat }) {
    const fila = () => pagina.locator('#hist .hfila', { has: pagina.locator('[data-hgrup="Banc Trio XXII"]') });
    await fila().waitFor({ timeout: 5000 });
    const mira = async rot => {
      await pagina.evaluate(async rot => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => [1291, 1292, 1293].forEach((id, i) => db.run('UPDATE edicio SET rotacio_actual = ? WHERE id = ?', [rot[i], id]))); }, rot);
      await esperaDesat(); await reobre(pagina); await fila().waitFor({ timeout: 5000 });
      // A l'amplada del mòbil (390) i als estrets: la fila no creix ni se surt de la pantalla (la condició de Ricard, «en harmonia»).
      const mides = [];
      for (const w of [390, 360]) { await pagina.setViewportSize({ width: w, height: 844 }); await pagina.waitForTimeout(120);
        mides.push(await fila().evaluate(f => { const altra = [...document.querySelectorAll('#hist .hfila')].find(x => x !== f && !x.querySelector('[data-hgrup]')), r = f.getBoundingClientRect();
          return { alt: Math.round(r.height), altra: altra ? Math.round(altra.getBoundingClientRect().height) : null, surt: r.right > innerWidth + 0.5, dreta: Math.round(f.querySelector('.hdreta').getBoundingClientRect().width), meta: Math.round(f.querySelector('.hmeta').getBoundingClientRect().height) }; })); }
      await pagina.setViewportSize({ width: 390, height: 844 });
      return { t: (await fila().locator('.hja').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()), mes: await fila().locator('[data-hrot]').count(), mides };
    };
    const tots = await mira([1, 1, 1]), dos = await mira([1, 1, 0]), cap = await mira([0, 0, 0]);
    igual(tots.t, ['en rotació'], 'tots tres en rotació'); igual(dos.t, ['2 de 3 en rotació'], 'dos de tres'); igual(cap.t, [], 'cap en rotació');
    // La condició de Ricard: la columna de la dreta no s'eixampla amb «2 de 3» i «1 escolta» queda en una sola línia.
    dos.mides.forEach((x, i) => cal(x.dreta <= tots.mides[i].dreta + 2 && x.meta === cap.mides[i].meta && x.alt <= cap.mides[i].alt + 2, 'amb «2 de 3» la fila no és com les altres: ' + JSON.stringify({ tots: tots.mides, dos: dos.mides, cap: cap.mides })));
    igual([tots.mes, dos.mes, cap.mes], [0, 0, 0], '«＋ Rotació» a la fila d\'un grup');
    for (const x of [...tots.mides, ...dos.mides]) cal(!x.surt && (x.altra === null || x.alt <= x.altra + 2), 'la fila es descompassa: ' + JSON.stringify({ tots: tots.mides, dos: dos.mides, cap: cap.mides }));
    await mira([1, 1, 0]);   // per a la captura
  } },
  { nom: 'Historial (ACT-1093): a 360 px, la fila d\'un grup sonat ahir (la data més llarga, amb l\'hora) té «1 escolta» a la mateixa línia, sigui quina sigui l\'hora del banc', sintetic: true, async fes({ pagina, esperaDesat }) {
    const ahir = new Date(); ahir.setDate(ahir.getDate() - 1); ahir.setHours(12, 0, 0, 0);
    await pagina.evaluate(async t => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => { db.run('UPDATE escolta SET data_hora = ? WHERE edicio_id IN (1291, 1292, 1293)', [t]); db.run('UPDATE edicio SET rotacio_actual = 1 WHERE id IN (1291, 1292, 1293)'); }); }, ahir.toISOString());
    await esperaDesat(); await reobre(pagina);
    const f = pagina.locator('#hist .hfila', { has: pagina.locator('[data-hgrup="Banc Trio XXII"]') }); await f.waitFor({ timeout: 5000 });
    await pagina.setViewportSize({ width: 360, height: 844 }); await pagina.waitForTimeout(150);
    const r = await f.locator('.hmeta').evaluate(m => ({ t: m.textContent, linies: Math.round(m.getBoundingClientRect().height / parseFloat(getComputedStyle(m).fontSize) / 1.2) })); await pagina.setViewportSize({ width: 390, height: 844 });
    cal(/^ahir · 12:00/.test(r.t), 'la fila no diu ahir amb l\'hora: ' + r.t); igual(r.linies, 1, 'les línies de «' + r.t + '»');
  } },
];
