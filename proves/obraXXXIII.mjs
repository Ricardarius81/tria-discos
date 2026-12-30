// Les comprovacions de l'obra XXXIII: la portada gran d'una caixa és la del disc viu, la caixa de Gould recupera la seva, i «El proper de X» en
// sortir de rotació es tanca (ACT-1133 a ACT-1135). Fitxer propi (ACT-756). Camps: Part.portada, Part.rotacio_actual, Edició.portada,
// Edició.portada_origen, Edició.rotacio_actual, Puntuació, Artista.proper_titol, meta (ajust-gould-portada-xxxiii).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const canvia = (pagina, sqls) => pagina.evaluate(async s => { const A = await import('./js/arxiu.js?v=21'); const r = await A.canvia(db => { for (const [q, p] of s) db.run(q, p || []); }); if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu); }, sqls);
const tanca = async pagina => { await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); }); await pagina.waitForTimeout(450); };
const toca = (pagina, clau, valor) => pagina.evaluate(([k, v]) => { const b = document.createElement('button'); b.dataset[k] = v; document.body.append(b); b.click(); b.remove(); }, [clau, valor]);
// Tria una portada com si la cerca l'hagués trobada (la cerca de debò va a MusicBrainz).
const tria = (pagina, ref) => pagina.evaluate(r => { const b = document.createElement('button'); b.dataset.triaportada = r; document.querySelector('#full').append(b); b.click(); }, ref);
const cobs = consulta => ({ ed: consulta('SELECT portada AS p FROM edicio WHERE id = 2701')[0].p, parts: consulta('SELECT portada AS p FROM part WHERE edicio_id = 2701 ORDER BY numero').map(x => x.p) });
const MOZART = 'release-group/020cd496-4b3b-49c3-86c5-08adee3ada46';

export const OBRA_XXXIII = [
  { bloc: 'obra XXXIII: la portada gran d\'una caixa (ACT-1133)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (2700, 'Banc Caixa P')"], ["INSERT INTO album (id, titol, artista_id) VALUES (2701, 'Banc Integral', 2700)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, portada, portada_origen, data_ordre_rotacio) VALUES (2701, 2701, 150, 1, 'amazon', 'release/banc-caixa', 'triada', '2026-01-01')"],
      ["INSERT INTO part (id, edicio_id, numero, nom, durada, rotacio_actual) VALUES (2711, 2701, 1, 'Banc: Suites', 50, 0), (2712, 2701, 2, 'Banc: Sonates', 50, 1), (2713, 2701, 3, 'Vol. 3', 50, 0)"]]); await esperaDesat();
  } },
  { nom: 'caixa: la portada gran canvia la del disc viu i ho diu; la de la caixa no es toca (Part.portada, Edició.portada)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await toca(pagina, 'fitxa', '2701'); await pagina.waitForSelector('#full.obert .fitxa-cap'); await pagina.click('#full [data-canviaportada="2701"]'); await pagina.waitForSelector('#full #inPTit');
    cal(/La portada del disc 2/.test(await pagina.locator('#full h3').first().innerText()), 'el títol de la fulla: ' + await pagina.locator('#full h3').first().innerText());
    igual(await pagina.locator('#inPTit').inputValue(), 'Sonates', 'es busca pel nom del disc, no pel de la caixa');
    await tria(pagina, 'release/banc-sonates'); await esperaDesat();
    igual(cobs(consulta), { ed: 'release/banc-caixa', parts: [null, 'release/banc-sonates', null] }, 'les portades');
    await pagina.waitForSelector('#full.obert .parts-caixa', { timeout: 5000 });
  } },
  { nom: 'caixa: «La portada de la caixa» és un botó a part, i només canvia la de la caixa', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.click('#full [data-canviaportada="2701"]'); await pagina.click('#full [data-portadacaixa="2701"]'); await pagina.waitForTimeout(200);
    igual((await pagina.locator('#full h3').first().innerText()).trim(), 'La portada de la caixa', 'el títol de la fulla'); igual(await pagina.locator('#inPTit').inputValue(), 'Banc Integral', 'es busca la caixa');
    igual(await pagina.locator('#full [data-portadacaixa]').count(), 0, 'dins de la de la caixa no es repeteix el botó');
    await tria(pagina, 'release/banc-caixa-2'); await esperaDesat();
    igual(cobs(consulta), { ed: 'release/banc-caixa-2', parts: [null, 'release/banc-sonates', null] }, 'les portades');
  } },
  { nom: 'caixa: des de la llista, cada disc la seva, i «Vol. 3» es busca amb el nom de la caixa; sense disc viu, la gran és la de la caixa', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.click('#full [data-portadapart="2701:2713"]'); await pagina.waitForTimeout(200); igual(await pagina.locator('#inPTit').inputValue(), 'Banc Integral Vol. 3', 'el que es busca');
    cal(/La portada del disc 3/.test(await pagina.locator('#full h3').first().innerText()), 'el títol de la fulla del 3'); await tria(pagina, 'release/banc-vol3'); await esperaDesat();
    igual(cobs(consulta), { ed: 'release/banc-caixa-2', parts: [null, 'release/banc-sonates', 'release/banc-vol3'] }, 'les portades');
    await canvia(pagina, [['UPDATE part SET rotacio_actual = 0 WHERE edicio_id = 2701']]); await esperaDesat(); await tanca(pagina);
    await toca(pagina, 'fitxa', '2701'); await pagina.waitForSelector('#full.obert .fitxa-cap'); await pagina.click('#full [data-canviaportada="2701"]'); await pagina.waitForTimeout(200);
    igual((await pagina.locator('#full h3').first().innerText()).trim(), 'La portada de la caixa', 'sense disc viu'); await tanca(pagina);
  } },
  { nom: 'disc sense parts: la fulla de la portada és la de sempre', sintetic: true, async fes({ pagina }) {
    await toca(pagina, 'fitxa', '5'); await pagina.waitForSelector('#full.obert .fitxa-cap'); await pagina.click('#full [data-canviaportada="5"]'); await pagina.waitForTimeout(200);
    cal(/^La portada de (?!la caixa)/.test((await pagina.locator('#full h3').first().innerText()).trim()), 'el títol'); igual(await pagina.locator('#full [data-portadacaixa]').count(), 0, 'cap botó de caixa'); await tanca(pagina);
  } },

  { bloc: 'obra XXXIII: la portada de la caixa de Gould (ACT-1134)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (2500, 'Glenn Gould')"], ["INSERT INTO album (id, titol, artista_id) VALUES (2501, 'Bach: The French Suites', 2500)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, portada, portada_origen, data_ordre_rotacio) VALUES (2501, 2501, 39, 1, 'amazon', 'release-group/banc-french', 'triada', '2026-10-26')"]]);
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), G = await import('./js/gould.js?v=1'); await A.canvia(db => G.ajustaGould(db)); }); await esperaDesat();
  } },
  { nom: 'Gould: el Mozart passa al 49 i la caixa recupera la seva, un sol cop; les altres parts no es toquen (Part.portada, Edició.portada, meta)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const ed = consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.artista_id = 2500")[0].id;
    const corre = () => pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), G = await import('./js/gould.js?v=1'); const c = G.calPortadaGould(A.estat.db); if (c) await A.canvia(db => G.ajustaPortadaGould(db)); return c; });
    igual(await corre(), false, 'amb la caixa bé, no fa res');
    await canvia(pagina, [["UPDATE edicio SET portada = ?, portada_origen = 'triada' WHERE id = ?", [MOZART, ed]]]);
    igual(await corre(), true, 'amb el Mozart a la caixa, sí'); await esperaDesat();
    igual(consulta('SELECT portada, portada_origen AS o FROM edicio WHERE id = ?', [ed])[0], { portada: 'release/9bbb41de-00f1-43ba-a699-27c9df94b543', o: 'triada' }, 'la caixa');
    igual(consulta('SELECT numero AS n, portada AS p FROM part WHERE edicio_id = ? AND portada IS NOT NULL ORDER BY 1', [ed]), [{ n: 48, p: 'release-group/banc-french' }, { n: 49, p: MOZART }], 'les parts amb portada pròpia');
    await canvia(pagina, [["UPDATE edicio SET portada = ? WHERE id = ?", [MOZART, ed]]]); igual(await corre(), false, 'no torna a passar'); await esperaDesat();
  } },

  { bloc: 'obra XXXIII: «El proper de X» en sortir de rotació es tanca (ACT-1135)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic, proper_titol) VALUES (2800, 'Banc Pref', NULL), (2801, 'Banc Amb Proper', 'El Que Ve')"], ['INSERT INTO preferent (artista_id, ordre) VALUES (2800, 99)'],
      ["INSERT INTO album (id, titol, artista_id) VALUES (2801, 'Surt Un', 2800), (2802, 'Surt Dos', 2801), (2803, 'Surt Tres', 2800)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_ordre_rotacio) VALUES (2801, 2801, 40, 1, 'amazon', '2026-01-01'), (2802, 2802, 40, 1, 'amazon', '2026-01-01'), (2803, 2803, 40, 1, 'amazon', '2026-01-01')"]]); await esperaDesat();
  } },
  { nom: 'sortida: amb nota, el bloc «El proper de X» es veu sencer sense baixar, i «Ara no» tanca amb la nota i la sortida fetes (Puntuació, Edició.rotacio_actual)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await toca(pagina, 'treure', '2801'); await pagina.waitForSelector('#full.nota-sortida [data-punt]'); await pagina.locator('#full [data-punt]').first().click();
    await pagina.waitForSelector('#full.obert .bloc-proper-sortida', { timeout: 5000 }); await pagina.waitForTimeout(900);
    const v = await pagina.evaluate(() => { const r = document.querySelector('.bloc-proper-sortida').getBoundingClientRect(); return [r.top >= 0, r.bottom <= innerHeight + 1]; }); igual(v, [true, true], 'el bloc és a la vista');
    cal(!/rgba\(.*, 0\)|transparent/.test(await pagina.evaluate(() => getComputedStyle(document.querySelector('#full')).backgroundColor)), 'el fons de la fulla no és opac');
    await pagina.click('#full .bloc-proper-sortida [data-aranoproper]'); await pagina.waitForTimeout(300); igual(await pagina.locator('#full.obert').count(), 0, 'la fulla es tanca'); await esperaDesat();
    igual([consulta('SELECT rotacio_actual AS r FROM edicio WHERE id = 2801')[0].r, consulta('SELECT COUNT(*) AS n FROM puntuacio WHERE edicio_id = 2801')[0].n], [0, 1], 'la sortida i la nota');
  } },
  { nom: 'sortida: amb «Encara no», «Escoltar ara» també la tanca, i el proper es conserva (Artista.proper_titol)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await toca(pagina, 'treure', '2802'); await pagina.waitForSelector('#full.nota-sortida [data-puntencara]'); await pagina.click('#full [data-puntencara]');
    await pagina.waitForSelector('#full.obert .bloc-proper-sortida [data-escproper]', { timeout: 5000 }); igual(await pagina.locator('#full [data-aranoproper]').count(), 1, '«Ara no» també hi és');
    await pagina.evaluate(() => { const a = document.querySelector('#full .bloc-proper-sortida [data-escproper]'); a.removeAttribute('target'); a.setAttribute('href', '#'); a.click(); }); await pagina.waitForTimeout(300);
    igual(await pagina.locator('#full.obert').count(), 0, 'la fulla es tanca'); await esperaDesat();
    igual([consulta('SELECT rotacio_actual AS r FROM edicio WHERE id = 2802')[0].r, consulta('SELECT proper_titol AS p FROM artista WHERE id = 2801')[0].p], [0, 'El Que Ve'], 'la sortida i el proper');
  } },
  { nom: 'sortida: sense tocar la nota, tancar torna el disc a la rotació, com sempre', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await toca(pagina, 'treure', '2803'); await pagina.waitForSelector('#full.nota-sortida [data-punt]'); igual(await pagina.locator('#full [data-aranoproper]').count(), 0, 'abans de la nota, «Ara no» no hi és');
    await tanca(pagina); await esperaDesat(); igual(consulta('SELECT rotacio_actual AS r FROM edicio WHERE id = 2803')[0].r, 1, 'continua en rotació');
  } },
];
