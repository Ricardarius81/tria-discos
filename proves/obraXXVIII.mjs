// Les comprovacions de l'obra XXVIII: la cara de la safata (ACT-1107). Fitxer propi (ACT-756).
// Camps: Scrobble.context, Scrobble.estat, Scrobble.resposta_de. La resta és pantalla: cap camp nou.
import { obreSessio, obreIgnora } from './cara.mjs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const MIN = 60e3;
// Una sessió: discos sencers d'una pista de `min` minuts, l'un darrere l'altre. Els noms són d'edicions que ja hi ha.
const sessio = (lb, hores, discos, compte = 'crimsonnnn') => { let t = Date.now() - hores * 3600e3;
  for (const [nom, min, art] of discos) { lb.escoltes.push({ compte, listened_at: Math.floor(t / 1000), recording_msid: `msid-xxviii-${hores}-${nom}`,
    track_metadata: { artist_name: art || 'Banc Cara', track_name: nom, release_name: nom, additional_info: { duration_ms: min * MIN } } }); t += min * MIN; } };
const contestades = (consulta, hores) => consulta(`SELECT album AS a, estat AS e, context AS c, resposta_de AS r FROM scrobble WHERE recording_msid LIKE 'msid-xxviii-${hores}-%' ORDER BY listened_at`).map(x => [x.a, x.c, x.r]);
const targeta = pagina => pagina.locator('#safataCos [data-sftg]:not(.sf-oberta)').first();
// El contrast del text amb el fons que té a sota (WCAG); el fons és el primer color opac pujant per l'arbre.
const contrast = (pagina, sel) => pagina.evaluate(sel => {
  const nums = c => c.match(/[\d.]+/g).map(Number), lum = ([r, g, b]) => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  return [...document.querySelectorAll(sel)].filter(e => e.offsetParent).map(e => { let p = e, f; while (p) { const c = nums(getComputedStyle(p).backgroundColor); if (c.length < 4 || c[3] === 1) { f = c; break; } p = p.parentElement; }
    const a = lum(nums(getComputedStyle(e).color)), b = lum(f || [0, 0, 0]), r = e.getBoundingClientRect();
    return { t: e.innerText.trim(), c: +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(1), px: parseFloat(getComputedStyle(e).fontSize), alt: Math.round(r.height), ample: Math.round(r.width), talla: e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 }; });
}, sel);

export const OBRA_XXVIII = [
  { bloc: 'obra XXVIII: la cara de la safata (ACT-1107)', async prepara({ pagina, lb, esperaDesat, obreSafata }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (2000, 'Banc Cara')");
        ['Cara U', 'Cara Dos', 'Cara Tres', 'Cara Quatre'].forEach((t, i) => { const id = 2001 + i; db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, 2000)', [id, t]);
          db.run("INSERT INTO edicio (id, album_id, durada_total, app_escolta, emparellaments) VALUES (?, ?, 20, 'amazon', ?)", [id, id, JSON.stringify([t])]); }); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    sessio(lb, 9, [['Cara U', 20], ['Cara Dos', 20], ['Cara Tres', 20]]); sessio(lb, 12, [['Cara Quatre', 20]]); sessio(lb, 15, [['Cara U', 20], ['Cara Dos', 20]]);
    await obreSafata(); await pagina.waitForFunction(() => /Cara Quatre/.test(document.querySelector('#safataCos').innerText), null, { timeout: 15000 }); await esperaDesat();
  } },
  { nom: 'la cara: una sola sessió oberta i les altres en lloms; les portades, de tres en tres i totes a la vista', sintetic: true, async fes({ pagina }) {
    await obreSessio(pagina, 'Cara Tres');
    igual(await pagina.locator('#safataCos [data-sftg]:not(.sf-oberta)').count(), 1, 'targetes obertes'); cal(await pagina.locator('#safataCos .sf-llom[data-sfobre]').count() >= 2, 'les altres sessions no són lloms');
    const q = await targeta(pagina).locator('.sf-cob').evaluateAll(l => l.map(x => { const r = x.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.left), Math.round(r.right)]; }));
    igual(q.length, 3, 'portades'); igual(new Set(q.map(x => x[0])).size, 1, 'files de portades'); cal(q[2][2] <= 390, 'la tercera portada surt de la pantalla: ' + q[2]);
    igual(await pagina.locator('[data-sfsepara]').count(), 0, '«Separa»');
  } },
  { nom: 'la cara: els llocs, «Ignora», «Més» i els lloms es llegeixen (contrast de 4,5 o més, a Manacor i a Lleida), no es tallen i es poden tocar; «Ignora» és a la vista i no sembla un lloc', sintetic: true, async fes({ pagina }) {
    const abans = await pagina.evaluate(() => document.body.dataset.lloc);
    for (const amplada of [390, 360]) { await pagina.setViewportSize({ width: amplada, height: 844 }); for (const lloc of ['Fora', 'Lleida']) {
      await pagina.evaluate(l => { document.body.dataset.lloc = l; }, lloc); await pagina.waitForTimeout(600);
      const ll = await contrast(pagina, '[data-sftg] .sf-llocs button'); cal(ll.length >= 6, 'llocs a la vista: ' + ll.length);
      const mal = [...ll, ...await contrast(pagina, '[data-sftg] .sf-peu button, [data-sftg] .sf-cap b, [data-sftg] .sf-cap span, [data-sftg] .sf-tile .t, [data-sftg] .sf-tile .a, [data-sftg] .sf-q')].filter(x => !x.t || x.c < 4.5);
      igual(mal, [], `${lloc}, ${amplada} px: text que no es llegeix`); igual(ll.filter(x => x.alt < 44 || x.talla || x.px < 14), [], `${lloc}, ${amplada} px: botons de lloc petits o tallats`);
    } }
    await pagina.setViewportSize({ width: 390, height: 844 }); await pagina.evaluate(l => { document.body.dataset.lloc = l; }, abans);
    // ACT-1108 (obra XXIX): «Ignora» es desplega.
    const ig = targeta(pagina).locator('[data-sfignoramenu]'); igual((await ig.innerText()).replace(/\s+/g, ' ').trim(), '✕ Ignora ▾', 'el botó'); igual(await targeta(pagina).locator('.sf-llocs [data-sfignoramenu]').count(), 0, '«Ignora» entre els llocs');
    // ACT-1115 (obra XXX): «Ignora» ja és de la mida d'un lloc; el que el distingeix és que només té la vora, sense fons.
    const fons = l => l.evaluate(e => getComputedStyle(e).backgroundColor); cal(await fons(ig) === 'rgba(0, 0, 0, 0)' && await fons(targeta(pagina).locator('.sf-llocs button').nth(1)) !== 'rgba(0, 0, 0, 0)', '«Ignora» sembla un lloc');
  } },
  { nom: 'la cara: tocar una portada la deixa fora; la resposta és només de les marcades (resposta_de «disc») i la resta es torna a preguntar', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await obreSessio(pagina, 'Cara Tres'); const t = targeta(pagina); igual(await t.locator('[data-sfq]').innerText(), 'On ho escoltaves?', 'la pregunta, amb totes');
    await t.locator('.sf-tile', { hasText: 'Cara Dos' }).click(); igual(await t.locator('[data-sfq]').innerText(), 'On escoltaves Cara U i Cara Tres?', 'la pregunta, amb dues');
    await t.locator('[data-sfctx$="|Casa"]').click(); await esperaDesat();
    igual(contestades(consulta, 9), [['Cara U', 'Casa', 'disc'], ['Cara Dos', null, null], ['Cara Tres', 'Casa', 'disc']], 'Scrobble després de la primera resposta');
    igual(await targeta(pagina).locator('.sf-tile.fet em').allInnerTexts(), ['Casa', 'Casa'], 'el lloc, damunt de les contestades'); igual(await targeta(pagina).locator('[data-sfq]').innerText(), 'On escoltaves la resta?', 'la pregunta per a la que queda');
  } },
  { nom: 'la cara: tocar una portada ja contestada la torna a preguntar només a ella', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await targeta(pagina).locator('.sf-tile.fet', { hasText: 'Cara Tres' }).click(); await esperaDesat();
    igual(contestades(consulta, 9).map(x => x[1]), ['Casa', null, null], 'Scrobble.context');
  } },
  { nom: 'la cara: en contestar-ne una s\'obre la que venia després; amb totes marcades, resposta_de «targeta»', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await targeta(pagina).locator('[data-sfctx$="|Casa"]').click(); await esperaDesat(); igual(contestades(consulta, 9).map(x => x[1]), ['Casa', 'Casa', 'Casa'], 'la primera sessió');
    igual(await targeta(pagina).locator('.t').allInnerTexts(), ['Cara Quatre'], 'la sessió que s\'obre');
    await targeta(pagina).locator('[data-sfctx$="|Casa"]').click(); await esperaDesat(); await targeta(pagina).locator('[data-sfctx$="|Casa"]').click(); await esperaDesat();
    igual([contestades(consulta, 12), contestades(consulta, 15)], [[['Cara Quatre', 'Casa', 'targeta']], [['Cara U', 'Casa', 'targeta'], ['Cara Dos', 'Casa', 'targeta']]], 'les altres dues');
  } },
  { nom: 'la cara: «Ignora» també respecta les portades que s\'han deixat fora', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    sessio(lb, 18, [['Cara Tres', 20], ['Cara Quatre', 20]]); await pagina.click('[data-tornasafata]'); await obreSafata();
    await pagina.waitForFunction(() => document.querySelectorAll('#safataCos [data-sftg]:not(.sf-oberta), #safataCos [data-sfobre]').length > 0, null, { timeout: 15000 }); await esperaDesat(); await obreSessio(pagina, 'Cara Tres');
    await targeta(pagina).locator('.sf-tile', { hasText: 'Cara Quatre' }).click(); await obreIgnora(targeta(pagina)); await targeta(pagina).locator('[data-sfignora]').click(); await esperaDesat();
    igual(consulta("SELECT album AS a, estat AS e FROM scrobble WHERE recording_msid LIKE 'msid-xxviii-18-%' ORDER BY listened_at").map(x => [x.a, x.e]), [['Cara Tres', 'ignorat'], ['Cara Quatre', 'pendent']], 'Scrobble.estat');
  } },
  { nom: 'la cara: el disc nou té la seva targeta i la seva sessió es plega com les altres; la pregunta de la durada, el canal i «Desa\'l i posa\'l en rotació» és la de sempre', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    const t = Date.now() - 21 * 3600e3; for (let i = 0; i < 6; i++) lb.escoltes.push({ compte: 'crimsonnnn', listened_at: Math.floor((t + i * 5 * MIN) / 1000), recording_msid: 'msid-xxviii-nou-' + i,
      track_metadata: { artist_name: 'Banc Cara Nou', track_name: 'Pista ' + i, release_name: 'Cara Nova', additional_info: { duration_ms: 5 * MIN } } });
    await pagina.click('[data-tornasafata]'); await obreSafata(); await pagina.waitForSelector('[data-nou="caranova"]', { timeout: 15000 }); await esperaDesat();
    // ACT-1109 (obra XXIX): el disc nou surt de la sessió; abans, la seva sessió no es plegava mai.
    igual(await pagina.locator('#safataCos [data-sftg]:not(.sf-oberta)').count(), 1, 'sessions desplegades');
    const nou = pagina.locator('[data-nou="caranova"]'); igual((await nou.locator('[data-sfnou]').allInnerTexts()).map(x => x.trim()), ['Desa\'l', 'Desa\'l i posa\'l en rotació'], 'els botons');
    await nou.locator('[data-sfnou$="|rotacio"]').click(); await esperaDesat();
    igual(consulta("SELECT e.rotacio_actual AS r FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Cara Nova'")[0]?.r, 1, 'Edició.rotacio_actual');
  } },
];
