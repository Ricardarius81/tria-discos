// Les comprovacions de l'obra XXIX: els discos nous fora de les sessions, «Més» i «Ignora», i el ▶ que va directe (ACT-1108 a
// ACT-1110). Fitxer propi (ACT-756). Camps: Scrobble.album, Scrobble.artista, Scrobble.estat, Scrobble.context, Scrobble.escolta_id,
// Edició.App d'escolta, Edició.Formats, Edició.darrera_obertura, Edició.data_referencia_rotacio, meta (ignora-discs).
import { obreSessio, obreLlocs, obreIgnora } from './cara.mjs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const MIN = 60e3;
// n pistes de cinc minuts d'un àlbum, fa `hores`.
const sona = (lb, hores, album, art, n = 6, compte = 'crimsonnnn') => { const t = Date.now() - hores * 3600e3;
  for (let i = 0; i < n; i++) lb.escoltes.push({ compte, listened_at: Math.floor((t + i * 5 * MIN) / 1000), recording_msid: `msid-xxix-${album}-${art}-${i}`,
    track_metadata: { artist_name: art, track_name: 'Pista ' + (i + 1), release_name: album, additional_info: { duration_ms: 5 * MIN } } }); };
const torna = async ({ pagina, obreSafata, esperaDesat }) => { if (await pagina.locator('[data-tornasafata]').isVisible().catch(() => false)) await pagina.click('[data-tornasafata]'); await obreSafata(); await pagina.waitForTimeout(900); await esperaDesat(); };
const targeta = pagina => pagina.locator('#safataCos [data-sftg]:not(.sf-oberta)').first();
const num = async pagina => +(await pagina.locator('#safataNum').innerText());
const estats = (consulta, album) => consulta(`SELECT estat AS e, COUNT(*) AS n FROM scrobble WHERE album = '${album}' GROUP BY estat ORDER BY estat`).map(x => x.e + ' ' + x.n).join(', ');
const fitxa = async (pagina, id) => { await pagina.evaluate(() => document.querySelector('[data-tornafull]')?.click()); await pagina.waitForTimeout(200);
  await pagina.evaluate(id => { const b = document.createElement('button'); b.dataset.fitxa = id; document.body.append(b); b.click(); b.remove(); }, id); await pagina.waitForSelector('#full .fitxa-accions', { timeout: 5000 }); };
// Tocar un enllaç d'escoltar sense sortir de l'app: el que es mira és què apunta i on porta, no l'app de fora.
const senseSortir = pagina => pagina.evaluate(() => { if (window.__sensesortir) return; window.__sensesortir = 1; document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a) { window.__anava = a.getAttribute('href'); e.preventDefault(); } }); });

export const OBRA_XXIX = [
  { bloc: 'obra XXIX: el disc nou, fora de les sessions (ACT-1109)', async prepara({ pagina, lb, esperaDesat, obreSafata }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (2100, 'Banc Moll')"); db.run("INSERT INTO album (id, titol, artista_id) VALUES (2101, 'Moll Vell', 2100)");
        db.run("INSERT INTO edicio (id, album_id, durada_total, app_escolta, emparellaments) VALUES (2101, 2101, 30, 'amazon', '[\"Moll Vell\"]')"); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    sona(lb, 20, 'Moll Reworks', 'Banc Reworks'); sona(lb, 19.5, 'Moll Vell', 'Banc Moll'); sona(lb, 23, 'Moll Reworks', 'Banc Reworks', 3);
    await obreSafata(); await pagina.waitForFunction(() => /Moll Reworks/.test(document.querySelector('#safataCos').innerText), null, { timeout: 15000 }); await esperaDesat();
  } },
  { nom: 'disc nou: una sola targeta, fora de les sessions, que diu en quantes ha sonat; les sessions només pregunten el lloc i es pleguen com les altres', sintetic: true, async fes({ pagina }) {
    igual(await pagina.locator('#safataCos [data-nou="mollreworks"]').count(), 1, 'targetes del disc'); igual(await pagina.locator('#safataCos [data-sftg] [data-nou]').count(), 0, 'dins d\'una sessió');
    const t = await pagina.locator('#safataCos .sf-card', { has: pagina.locator('[data-nou="mollreworks"]') }).innerText(); cal(/Ha sonat en 2 sessions/.test(t), 'no diu en quantes sessions: ' + t.slice(0, 200));
    cal(!/targeta de sobre/.test(await pagina.locator('#safataCos').innerText()), '«Es resol a la targeta de sobre»');
    igual(await pagina.locator('#safataCos [data-sftg]:not(.sf-oberta)').count(), 1, 'sessions obertes'); cal(await pagina.locator('#safataCos .sf-llom[data-sfobre]', { hasText: 'Moll Reworks' }).count() >= 1, 'cap sessió amb el disc nou no és un llom');
    const y = await Promise.all([pagina.locator('[data-nou="mollreworks"]').boundingBox(), targeta(pagina).boundingBox()]); cal(y[0].y < y[1].y, 'el disc nou no és a sobre de les sessions');
  } },
  { nom: 'disc nou: el número compta el disc i cada sessió; es pot dir el lloc sense desar el disc, i desar-lo després; les dues sessions queden amb el disc', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const n0 = await num(pagina); await obreSessio(pagina, 'Moll Vell'); await targeta(pagina).locator('[data-sfctx$="|Casa"]').click(); await esperaDesat();
    igual(consulta("SELECT DISTINCT context AS c FROM scrobble WHERE recording_msid LIKE 'msid-xxix-Moll Vell%'").map(x => x.c), ['Casa'], 'Scrobble.context');
    igual(await num(pagina), n0 - 1, 'contestar la sessió en treu una'); igual(await pagina.locator('[data-nou="mollreworks"]').count(), 1, 'el disc continua per desar'); cal(await pagina.locator('#safataCos .sf-resolta', { hasText: 'Moll Vell' }).count() === 1, 'la sessió contestada no és a Resoltes');
    await pagina.locator('[data-nou="mollreworks"] [data-sfnou$="|rotacio"]').click(); await esperaDesat();
    igual(await num(pagina), n0 - 2, 'desar el disc en treu una altra');
    const e = consulta("SELECT e.id, e.rotacio_actual AS r FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Moll Reworks'")[0]; igual(e.r, 1, 'Edició.rotacio_actual');
    igual(consulta(`SELECT COUNT(*) AS n FROM scrobble s JOIN escolta x ON x.id = s.escolta_id WHERE s.album = 'Moll Reworks' AND x.edicio_id = ${e.id}`)[0].n, 9, 'pistes de les dues sessions amb el disc');
    cal(await pagina.locator('#safataCos', { hasText: 'Moll Reworks' }).count() === 1, 'la sessió que queda no es veu');
  } },
  { nom: 'quina edició: un títol que s\'assembla al d\'un disc de l\'arxiu també té la seva targeta, una sola, encara que soni en dues sessions; «No és cap d\'aquestes» el passa a disc nou', sintetic: true, async fes(ctx) {
    const { pagina, lb, esperaDesat } = ctx; sona(lb, 9, 'Moll Vell Reeditat', 'Banc Moll'); sona(lb, 7, 'Moll Vell Reeditat', 'Banc Moll', 3); await torna(ctx);
    igual(await pagina.locator('#safataCos [data-q2no="mollvellreeditat"]').count(), 1, 'preguntes'); igual(await pagina.locator('#safataCos [data-sftg] [data-q2no]').count(), 0, 'dins d\'una sessió');
    cal(/Ha sonat en 2 sessions/.test(await pagina.locator('#safataCos .sf-card', { has: pagina.locator('[data-q2no="mollvellreeditat"]') }).innerText()), 'no diu en quantes sessions');
    await pagina.locator('#safataCos [data-q2no="mollvellreeditat"]').click(); await esperaDesat(); igual(await pagina.locator('#safataCos [data-nou="mollvellreeditat"]').count(), 1, 'no passa a disc nou');
  } },
  { nom: 'quina edició: un disc nou d\'un artista que ja hi és, amb un títol que no hi té res a veure, és un disc nou i no pregunta l\'edició; diu quants discos seus hi ha, i «És d\'un disc que ja tinc» hi és per si de cas', sintetic: true, async fes(ctx) {
    const { pagina, lb } = ctx; sona(lb, 5, 'Lluna Plena', 'Banc Moll'); await torna(ctx);
    igual([await pagina.locator('#safataCos [data-q2no="llunaplena"]').count(), await pagina.locator('#safataCos [data-nou="llunaplena"]').count()], [0, 1], 'la pregunta de l\'edició i la targeta de disc nou');
    cal(/És d'un disc que ja tinc · en tens 1 d'aquest artista/.test((await pagina.locator('[data-nou="llunaplena"] [data-sdobre]').innerText()).replace(/\s+/g, ' ')), 'no diu quants en té');
    await pagina.setViewportSize({ width: 360, height: 844 }); const alt = (await pagina.locator('[data-nou="llunaplena"] [data-sfignoramenu]').boundingBox()).height; await pagina.setViewportSize({ width: 390, height: 844 }); cal(alt < 45, '«Ignora» es parteix en línies a 360 px: ' + alt);
    const r = await pagina.evaluate(async () => { const E = await import('./js/escoltes.js?v=16'); if (!E.sAssemblen) return null; return [['Bartók: String Quartets Nos. 1 - 6', 'Bartók: The 6 String Quartets', 'Keller Quartet'], ['In Moll Reworks', 'In Moll', 'X'], ['Kind of Blue', 'Sketches of Spain', 'Miles Davis'],
      ['Miles Davis at Newport', 'Miles Smiles', 'Miles Davis'], ['The Infinity Room', 'The North Bend', 'Y'], ['Live', 'Live in Paris', 'Z'], ['音', '楽', 'W']].map(x => E.sAssemblen(...x)); });
    igual(r, [true, true, false, false, false, false, false], 'quins títols s\'assemblen');
  } },
  { nom: 'disc nou: «Ignora» es desplega i no ignora res al primer toc; «Només aquesta vegada» val per al que ha sonat, i si torna a sonar, torna a sortir', sintetic: true, async fes(ctx) {
    const { pagina, lb, consulta, esperaDesat } = ctx; sona(lb, 17, 'Moll Fugisser', 'Banc Fugisser'); await torna(ctx);
    const c = pagina.locator('#safataCos .sf-card', { has: pagina.locator('[data-nou="mollfugisser"]') }); await c.waitFor({ timeout: 15000 });
    // ACT-1118 (obra XXXI): un artista que no és a l'arxiu també es pot ignorar des del disc nou.
    await obreIgnora(c); await esperaDesat(); igual(estats(consulta, 'Moll Fugisser'), 'pendent 6', 'després del primer toc'); igual((await c.locator('.sf-menu button').allInnerTexts()).map(x => x.trim()), ['Només aquesta vegada', 'Sempre aquest disc', 'Sempre, tot el de Banc Fugisser'], 'les opcions');
    await c.locator('[data-sfnouignora]').click(); await esperaDesat(); igual(estats(consulta, 'Moll Fugisser'), 'ignorat 6', 'Scrobble.estat');
    sona(lb, 15, 'Moll Fugisser', 'Banc Fugisser'); await torna(ctx); igual(await pagina.locator('[data-nou="mollfugisser"]').count(), 1, 'ha tornat a sonar');
  } },
  { nom: 'disc nou: «Sempre aquest disc» el desa a meta i l\'ignora quan torna a sonar; el mateix títol d\'un altre artista, no; a La Cabina es veu i es treu', sintetic: true, async fes(ctx) {
    const { pagina, lb, consulta, esperaDesat } = ctx, meta = () => JSON.parse(consulta("SELECT valor AS v FROM meta WHERE clau = 'ignora-discs'")[0]?.v || '[]');
    const c = pagina.locator('#safataCos .sf-card', { has: pagina.locator('[data-nou="mollfugisser"]') }); await obreIgnora(c); await c.locator('[data-sfnouignorasempre]').click(); await esperaDesat();
    igual(meta().map(x => [x.titol, x.artista]), [['Moll Fugisser', 'Banc Fugisser']], 'meta ignora-discs'); igual(estats(consulta, 'Moll Fugisser'), 'ignorat 12', 'el que ja havia sonat');
    sona(lb, 13, 'Moll Fugisser', 'Banc Fugisser'); sona(lb, 11, 'Moll Fugisser', 'Banc Un Altre'); await torna(ctx);
    igual(consulta("SELECT artista AS a, estat AS e, COUNT(*) AS n FROM scrobble WHERE album = 'Moll Fugisser' GROUP BY artista, estat ORDER BY artista").map(x => [x.a, x.e, x.n]), [['Banc Fugisser', 'ignorat', 18], ['Banc Un Altre', 'pendent', 6]], 'Scrobble.estat, per artista');
    igual(await pagina.evaluate(async () => { const E = await import('./js/escoltes.js?v=16'), A = await import('./js/arxiu.js?v=21'); return E.veredicte(A.estat.db).ignorades; }), 0, 'compta al veredicte');
    await pagina.evaluate(() => document.getElementById('btAjustos').click()); await pagina.waitForSelector('#s-cabina.activa'); await pagina.locator('[data-ignorats]').click(); const f = pagina.locator('#s-cabina .membre', { hasText: 'Moll Fugisser' }); await f.waitFor({ timeout: 5000 }); cal(/Banc Fugisser/.test(await f.innerText()), 'no diu de qui és');
    await f.locator('button').click(); await esperaDesat(); igual(meta(), [], '«Treu-lo»');
  } },
  { bloc: 'obra XXIX: «Més» i «Ignora» (ACT-1108)', async prepara({ pagina, lb, esperaDesat, obreSafata }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (2100, 'Banc Moll')"); [2101, 2102].forEach((id, i) => { const t = ['Moll Vell', 'Moll Altre'][i]; db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, 2100)', [id, t]);
        db.run("INSERT INTO edicio (id, album_id, durada_total, app_escolta, emparellaments) VALUES (?, ?, 30, 'amazon', ?)", [id, id, JSON.stringify([t])]); }); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    sona(lb, 20, 'Moll Vell', 'Banc Moll'); sona(lb, 19.5, 'Moll Altre', 'Banc Moll'); await obreSafata(); await pagina.waitForFunction(() => /Moll Altre/.test(document.querySelector('#safataCos').innerText), null, { timeout: 15000 }); await esperaDesat();
  } },
  { nom: 'els botons: ni «···» ni canal; «Més» ensenya tots els contextos amb «No ho sé» l\'últim, en files completes, i «Menys» ho torna a plegar', sintetic: true, async fes({ pagina }) {
    await obreSessio(pagina, 'Moll Vell'); const t = targeta(pagina), ll = () => t.locator('.sf-llocs [data-sfctx]').evaluateAll(b => b.map(x => x.dataset.sfctx.split('|')[1])), mes = t.locator('[data-sftots]');
    igual(await pagina.locator('#safataCos [data-sfmenu], #safataCos [data-sfcanaldisc]').count(), 0, '«···» i canal'); igual(await t.locator('.sf-peu button').count(), 2, 'botons del peu');
    const abans = await ll(); igual([abans.length, abans.includes('No ho sé'), (await mes.innerText()).trim()], [6, false, 'Més'], 'plegada');
    await mes.click(); const tots = await ll(); igual([tots.length, tots.at(-1), (await mes.innerText()).trim()], [18, 'No ho sé', 'Menys'], 'desplegada'); igual(tots.slice(0, 6), abans, 'els sis de sempre, al mateix lloc');
    await mes.click(); igual(await ll(), abans, '«Menys»');
  } },
  { nom: 'els botons: «Més» és blau fora de Lleida i del groc de l\'app a Lleida, i es llegeix a tots dos llocs, a 390 i a 360 px, sense tallar-se', sintetic: true, async fes({ pagina }) {
    const abans = await pagina.evaluate(() => document.body.dataset.lloc);
    for (const amplada of [390, 360]) { await pagina.setViewportSize({ width: amplada, height: 844 }); for (const lloc of ['Fora', 'Lleida']) {
      await pagina.evaluate(l => { document.body.dataset.lloc = l; }, lloc); await pagina.waitForTimeout(600);
      const r = await targeta(pagina).evaluate(c => { const nums = x => x.match(/[\d.]+/g).map(Number), lum = v => { const f = x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(v[0]) + .7152 * f(v[1]) + .0722 * f(v[2]); };
        const s = document.createElement('span'); s.style.color = 'var(--accent)'; c.append(s); const accent = getComputedStyle(s).color; s.remove();
        const b = c.querySelector('[data-sftots]'), q = nums(getComputedStyle(b).color), f = nums(getComputedStyle(c).backgroundColor), [a, z] = [lum(q), lum(f)].sort((x, y) => y - x), k = b.getBoundingClientRect(), i = c.querySelector('[data-sfignoramenu]').getBoundingClientRect();
        return { accent: getComputedStyle(b).color === accent, blau: q[2] > q[0] + 40, c: (a + .05) / (z + .05), alt: k.height, dins: k.left >= 0 && i.right <= innerWidth, fila: Math.abs(k.top - i.top) < 2, talla: b.scrollWidth > b.clientWidth + 1 }; });
      cal(lloc === 'Lleida' ? r.accent : r.blau, `${lloc}: el color de «Més»`); cal(r.c >= 4.5 && r.alt >= 36 && r.dins && r.fila && !r.talla, `${lloc}, ${amplada} px: ` + JSON.stringify(r));
    } }
    await pagina.setViewportSize({ width: 390, height: 844 }); await pagina.evaluate(l => { document.body.dataset.lloc = l; }, abans);
  } },
  { nom: 'els botons: «Ignora» es desplega, amb un disc de l\'arxiu no ofereix «Sempre» i no ignora res al primer toc; «Només aquesta vegada» ignora les portades marcades', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const t = targeta(pagina); await obreIgnora(t); await esperaDesat(); igual(estats(consulta, 'Moll Vell'), 'pendent 6', 'després del primer toc');
    // ACT-1118 (obra XXXI): Banc Moll és a l'arxiu, i el que és a l'arxiu no s'ignora mai sempre: només una opció.
    igual((await t.locator('.sf-menu button').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()), ['Només aquesta vegada'], 'les opcions');
    await t.locator('.sf-tile', { hasText: 'Moll Altre' }).click(); if (!await t.locator('.sf-menu').count()) await obreIgnora(t);
    await t.locator('[data-sfignora]').click(); await esperaDesat(); igual([estats(consulta, 'Moll Vell'), estats(consulta, 'Moll Altre')], ['ignorat 6', 'pendent 6'], 'Scrobble.estat');
    await obreSessio(pagina, 'Moll Altre'); await obreIgnora(targeta(pagina)); igual(await targeta(pagina).locator('[data-sfignorasempre], [data-sfignoradisc]').count(), 0, '«Sempre» amb un artista de l\'arxiu');
  } },
  { bloc: 'obra XXIX: el ▶ va directe (ACT-1110)', async prepara({ pagina, esperaDesat }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); const vell = new Date(Date.now() - 60 * 864e5).toISOString();
      return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (2100, 'Banc Moll')");
        db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('arrencada-escoltes', ?)", [vell]);
        [[2111, 'Moll Amb Canal', 'youtube', null, 0], [2112, 'Moll Sense Canal', null, null, 0], [2113, 'Moll En CD', 'amazon', '["CD"]', 0], [2114, 'Moll Mut', 'youtube', null, 1]].forEach(([id, t, canal, f, rot]) => {
          db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, 2100)', [id, t]); db.run('INSERT INTO edicio (id, album_id, durada_total, app_escolta, formats, rotacio_actual, data_referencia_rotacio, data_ordre_rotacio) VALUES (?, ?, 30, ?, ?, ?, ?, ?)', [id, id, canal, f, rot, rot ? vell : null, rot ? vell : null]); });
        db.run("INSERT INTO preferent (id, artista_id, ordre) VALUES (2100, 2100, 900)"); db.run("UPDATE artista SET proper_titol = 'Moll Futur' WHERE id = 2100"); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu); await esperaDesat(); await senseSortir(pagina);
  } },
  { nom: '▶: «Escoltar ara» de la fitxa obre el canal del disc sense preguntar-lo i apunta l\'obertura', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await fitxa(pagina, 2111); const b = pagina.locator('#full .fitxa-accions .principal'); igual((await b.innerText()).trim(), '▶ Escoltar ara', 'el botó');
    igual(await b.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), c = e.getBoundingClientRect(), k = getComputedStyle(e); return [k.textDecorationLine, Math.abs((t.left + t.right) - (c.left + c.right)) < 6, Math.abs((t.top + t.bottom) - (c.top + c.bottom)) < 6]; }), ['none', true, true], 'el botó ha de semblar un botó: sense subratllar i centrat');
    await b.click(); await esperaDesat(); cal(/^https:\/\/music\.youtube\.com\/search\?q=Banc%20Moll%20Moll%20Amb%20Canal/.test(await pagina.evaluate(() => window.__anava || '')), 'no va al canal del disc: ' + await pagina.evaluate(() => window.__anava));
    igual(await pagina.locator('#full.obert .canals').count(), 0, 'pregunta el canal'); cal(consulta('SELECT darrera_obertura AS o FROM edicio WHERE id = 2111')[0].o, 'Edició.darrera_obertura');
  } },
  { nom: '▶: un disc sense canal el pregunta un sol cop: triar-lo el desa i ja l\'obre', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await fitxa(pagina, 2112); await pagina.locator('#full .fitxa-accions .principal').click(); await pagina.waitForTimeout(300); await pagina.evaluate(() => { window.__anava = null; });
    await pagina.locator('#full.obert .canals', { hasText: 'YouTube Music' }).locator('a,button', { hasText: 'YouTube Music' }).first().click(); await esperaDesat();
    cal(/music\.youtube\.com/.test(await pagina.evaluate(() => window.__anava || '')), 'triar el canal no obre el disc'); igual(consulta('SELECT app_escolta AS c, darrera_obertura IS NOT NULL AS o FROM edicio WHERE id = 2112')[0], { c: 'youtube', o: 1 }, 'Edició.App d\'escolta i l\'obertura');
    await fitxa(pagina, 2112); igual(await pagina.locator('#full .fitxa-accions a.principal').count(), 1, 'el segon cop, directe');
  } },
  { nom: '▶: a Lleida, un disc que hi és en físic encara pregunta si el disc o streaming; fora de Lleida, directe', sintetic: true, async fes({ pagina }) {
    const lloc = async l => { await pagina.evaluate(() => document.querySelector('[data-tornafull]')?.click()); await pagina.evaluate(l => { const b = document.createElement('button'); b.dataset.lloc = l; document.body.append(b); b.click(); b.remove(); }, l); await pagina.waitForTimeout(400); };
    const abans = await pagina.evaluate(() => document.body.dataset.lloc);
    await lloc('Lleida'); await fitxa(pagina, 2113); await pagina.locator('#full .fitxa-accions .principal').click(); await pagina.waitForSelector('#full.obert [data-fisic]', { timeout: 3000 });
    await lloc('Fora'); await fitxa(pagina, 2113); igual(await pagina.locator('#full .fitxa-accions a.principal').count(), 1, 'fora de Lleida'); await lloc(abans);
  } },
  { nom: '▶: el «posa\'l ara» de la franja i el «Escoltar ara» del proper també van directes; la pregunta queda contestada', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(() => document.querySelector('[data-tornafull]')?.click()); await pagina.reload(); await pagina.waitForSelector('#reixa .disc', { timeout: 20000 }); await senseSortir(pagina);
    for (let i = 0; i < 12 && !/Moll Mut/.test(await pagina.locator('#franja, .franja-rot').first().innerText()); i++) await pagina.locator('[data-franjamou="1"]').first().click();
    const ref = consulta('SELECT data_referencia_rotacio AS r FROM edicio WHERE id = 2114')[0].r; const b = pagina.locator('a[data-sfq9="2114|ara"]'); igual(await b.count(), 1, '«posa\'l ara» no és un enllaç');
    await b.click(); await esperaDesat(); cal(/Moll%20Mut/.test(await pagina.evaluate(() => window.__anava || '')), 'no obre el disc'); igual(await pagina.locator('#full.obert').count(), 0, 'obre un full');
    const e = consulta('SELECT data_referencia_rotacio AS r, darrera_obertura AS o FROM edicio WHERE id = 2114')[0]; cal(e.r > ref && e.o, 'Edició.data_referencia_rotacio i darrera_obertura: ' + JSON.stringify(e));
    await pagina.evaluate(() => { const x = document.createElement('button'); x.dataset.artista = 2100; document.body.append(x); x.click(); x.remove(); }); const p = pagina.locator('#s-artista [data-escproper]'); await p.waitFor({ timeout: 5000 });
    cal(/Moll%20Futur/.test(await p.getAttribute('href') || ''), 'el proper no és un enllaç directe');
  } },
];
