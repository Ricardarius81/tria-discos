// Les comprovacions dels retocs del 28-11 al vespre (ACT-894 a ACT-898), abans de l'obra VIII. Fitxer propi (ACT-756).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const tancaFull = pagina => pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
const alInici = async pagina => { await tancaFull(pagina); await pagina.evaluate(() => { if (!document.querySelector('#s-inici.activa')) document.getElementById('btInici').click(); }); await pagina.waitForSelector('#s-inici.activa'); };
const menu = async (pagina, on) => { await alInici(pagina); await pagina.click(`#s-inici [data-menu="${on}"]`); await pagina.waitForTimeout(200); };

export const RETOCS = [
  { bloc: 'retocs del 28-11: pantalles fixes, capçalera, menú de vinils, Llistes, Piles, la fitxa i tornar a començar (ACT-894 a ACT-898)' },
  { nom: 'pantalla fixa (ACT-894 a): el menú i Gramola no es desplacen més enllà del que tenen dins', sintetic: true, async fes({ pagina }) {
    await alInici(pagina);
    const m = await pagina.evaluate(() => ({ h: document.scrollingElement.scrollHeight, v: innerHeight }));
    cal(m.h <= m.v + 1, `el menú es desplaça: ${m.h} px de document en una pantalla de ${m.v}`);
    await menu(pagina, 'gramola:');
    const g = await pagina.evaluate(() => ({ h: document.scrollingElement.scrollHeight, v: innerHeight }));
    cal(g.h <= g.v + 1, `Gramola es desplaça: ${g.h} px en ${g.v}`);
  } },
  { nom: 'el dit també on no hi ha res (ACT-894 e): la secció arriba fins a baix de la pantalla encara que sigui gairebé buida', sintetic: true, async fes({ pagina }) {
    await menu(pagina, 'prestatgeria:agr');
    const b = await pagina.evaluate(() => ({ b: document.querySelector('#s-prestatgeria').getBoundingClientRect().bottom, v: innerHeight }));
    cal(b.b >= b.v - 30, `la secció acaba a ${Math.round(b.b)} px en una pantalla de ${b.v}: el dit no hi arriba`);
  } },
  { nom: 'capçalera (ACT-894 c, d): sense la casa; «La Meva Discoteca» és Inici, sencera també amb Tornar, i porta l\'exclamació de les còpies', sintetic: true, async fes({ pagina }) {
    igual(await pagina.locator('header.barra .icona-btn#btInici').count(), 0, 'la casa encara és a la capçalera');
    igual(await pagina.locator('header.barra button.marca#btInici').count(), 1, 'el títol no és el botó d\'Inici');
    // Obra IX (c), ACT-955: una secció del menú ja no porta Tornar (portaria a Inici); un pas més endins, sí.
    await alInici(pagina); await pagina.click('#s-inici #btAjustos'); await pagina.waitForTimeout(200);
    await pagina.click('#s-cabina [data-ignorats]'); await pagina.waitForTimeout(200);
    cal(await pagina.isVisible('#btTornar'), 'Tornar no surt');
    const t = await pagina.evaluate(() => { const e = document.querySelector('#btInici'); const r = e.getBoundingClientRect(); return { vis: r.width > 0, sw: e.scrollWidth, cw: e.clientWidth, txt: e.innerText.replace('!', '').trim(), dreta: r.right, ample: innerWidth }; });
    cal(t.vis && t.sw <= t.cw + 1 && t.dreta <= t.ample, 'el títol no es veu sencer amb Tornar: ' + JSON.stringify(t));
    igual(t.txt, 'La Meva Discoteca', 'el títol');
    await pagina.evaluate(() => document.body.classList.add('sense-copia'));
    cal(await pagina.isVisible('header.barra #btAlerta'), 'l\'exclamació de les còpies no surt a la capçalera (ACT-902; abans, al costat del títol)');
    await pagina.evaluate(() => document.body.classList.remove('sense-copia'));
    await pagina.click('#btInici'); await pagina.waitForSelector('#s-inici.activa');
  } },
  { nom: 'menú (ACT-895): vinils rodons; Prestatgeria amb Llistes de reproducció; Afinació i Cabina a baix; noms sense article', sintetic: true, async fes({ pagina }) {
    await alInici(pagina);
    igual(JSON.stringify((await pagina.locator('#s-inici .ini-cols .ini-nom').allInnerTexts()).map(s => s.trim())),
      JSON.stringify(['Tots els discos', 'Agrupacions', 'Llistes de reproducció', 'En Rotació', 'Aparador', 'Historial', 'aviat']), 'les seccions de les columnes');
    igual(await pagina.locator('#s-inici .ini-peu #btAfinacio, #s-inici .ini-peu #btAjustos').count(), 2, 'Afinació i Cabina a baix');
    const r = await pagina.evaluate(() => [...document.querySelectorAll('#s-inici .ini-tile')].map(e => getComputedStyle(e).borderTopLeftRadius));
    cal(r.length === 9 && r.every(x => parseFloat(x) >= 10), 'les il·lustracions no tenen el radi de les portades (quadrades des de la ACT-901): ' + r.join(','));
    igual((await pagina.locator('#s-faristol h1').innerText()).trim(), 'Faristol', 'el títol del Faristol, sense article');
    igual((await pagina.locator('#tab-pref').innerText()).replace(/\s+/g, ' ').trim(), 'Aparador', 'la pestanya Aparador, sense article');
  } },
  { nom: 'Llistes de reproducció (ACT-895 d): secció pròpia, i Agrupacions sense subpantalles', sintetic: true, async fes({ pagina }) {
    await menu(pagina, 'prestatgeria:llis');
    igual(await pagina.locator('#s-prestatgeria.activa #q-llis.activa').count(), 1, 'Llistes de reproducció des del menú');
    await menu(pagina, 'prestatgeria:agr');
    igual(await pagina.locator('#agrupacions .ag-tabs, #agrupacions [data-agsub]').count(), 0, 'Agrupacions encara té subpantalles');
  } },
  { nom: 'Afinació (ACT-895 c, e): des de baix del menú, amb el seu títol i sense les pestanyes de la Prestatgeria', sintetic: true, async fes({ pagina }) {
    await alInici(pagina); await pagina.click('#s-inici #btAfinacio'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#s-prestatgeria.activa.es-afi #q-afi.activa').count(), 1, 'Afinació');
    igual((await pagina.locator('#s-prestatgeria h1').innerText()).trim(), 'Afinació', 'el títol');
    cal(!(await pagina.isVisible('#s-prestatgeria .subpestanyes')), 'les pestanyes de la Prestatgeria encara surten a Afinació');
    await menu(pagina, 'prestatgeria:tots');
    cal(!(await pagina.locator('#s-prestatgeria.es-afi').count()), 'Tots els discos encara porta el títol d\'Afinació');
  } },
  { nom: 'afegeix un disc a l\'arxiu (ACT-896 a, ACT-883 g): a dalt de Tots els discos; entra sense rotació (Edició.rotacio_actual 0) i mai sense durada', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await menu(pagina, 'prestatgeria:tots');
    await pagina.click('#btAfegeixArxiu'); await pagina.waitForSelector('#full.obert #inArt');
    // El focus arriba a #inArt 50 ms després d'obrir: s'espera, o el títol pot anar a l'artista (29-11).
    await pagina.waitForFunction(() => document.activeElement?.id === 'inArt', null, { timeout: 5000 });
    await pagina.fill('#inArt', 'Hania Rani'); await pagina.fill('#inTit', 'Esja');
    await pagina.click('#full [data-desaama="arxiu"]'); await pagina.waitForTimeout(200);
    igual(consulta("SELECT COUNT(*) AS n FROM album WHERE titol = 'Esja'")[0].n, 0, 'àlbums que entren sense durada');
    await pagina.fill('#inMin', '39'); await pagina.click('#full [data-desaama="arxiu"]'); await esperaDesat();
    const e = consulta("SELECT e.rotacio_actual AS r, e.durada_total AS d FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Esja'");
    igual(e.length, 1, 'edicions d\'Esja'); igual(e[0].r, 0, 'Edició.rotacio_actual'); igual(e[0].d, 39, 'Edició.durada_total');
    await pagina.waitForSelector('#full.obert .fitxa-cap'); await tancaFull(pagina);
  } },
  { nom: 'la fitxa del disc (ACT-896 d): durada, edició i segell, una fila a tot l\'ample per dada, de 44 px o més', sintetic: true, async fes({ pagina }) {
    await tancaFull(pagina); await pagina.evaluate(() => document.querySelector('[data-anar="faristol"]').click());
    await pagina.click('[data-sub="rot"]'); await pagina.locator('#reixa .coberta[data-fitxa="1"]').click(); await pagina.waitForSelector('#full.obert .fitxa-dades');
    const f = await pagina.evaluate(() => [...document.querySelectorAll('#full .fitxa-dades .fd-fila')].map(b => { const r = b.getBoundingClientRect(); return { h: r.height, w: r.width, a: Object.keys(b.dataset)[0] || (b.querySelector('[data-segellfitxa]') ? 'segellfitxa' : '') }; }));   // obra VIII: el segell, porta + llapis
    igual(f.map(x => x.a).join(','), 'durada,canviaedicio,segellfitxa', 'les tres files');
    cal(f.every(x => x.h >= 44 && x.w >= 300), 'files massa petites: ' + JSON.stringify(f));
    igual(await pagina.locator('#full .cap-ed .sf-link').count(), 0, 'encara hi ha els enllaços petits de sota el títol');
    await pagina.click('#full .fitxa-dades [data-durada]'); await pagina.waitForTimeout(150);
    await tancaFull(pagina);
  } },
  { nom: 'Piles (ACT-896 b): «＋ Nova pila» a dalt; el nom de la Pila obre la seva fitxa, on es canvia el nom (Pila.nom)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await tancaFull(pagina); await pagina.evaluate(() => document.querySelector('[data-anar="faristol"]').click());
    await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]'); await pagina.waitForTimeout(150);
    const primer = await pagina.evaluate(() => document.querySelector('#piles')?.firstElementChild?.dataset.novapila);
    igual(primer, '1', '«＋ Nova pila» no és el primer de Piles');
    if (!(await pagina.locator('#piles [data-fitxapila]').count())) {   // sense cap Pila a l'arxiu sintètic: se'n fa una
      await pagina.click('#piles [data-novapila]'); await pagina.fill('#inNovaPila', 'Prova'); await pagina.click('#full [data-ctxnovapila]'); await pagina.click('#full [data-desanovapila]'); await esperaDesat();
    }
    const id = +(await pagina.locator('#piles [data-fitxapila]').getAttribute('data-fitxapila'));
    await pagina.click('#piles [data-fitxapila]'); await pagina.waitForSelector('#full.obert #inNomPila');
    cal(await pagina.locator('#full [data-treupila]').count() === 1, 'la fitxa de la Pila no permet treure-la');
    await pagina.fill('#inNomPila', 'Gimnàs nou'); await pagina.click('#full [data-desanompila]'); await esperaDesat();
    igual(consulta('SELECT nom FROM pila WHERE id = ?', [id])[0]?.nom, 'Gimnàs nou', 'Pila.nom');
    cal((await pagina.locator('#piles .pila-nom').innerText()).includes('Gimnàs nou'), 'el nom nou no surt a Piles');
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'tornar a començar (ACT-898, In Moll del 27-11): sencer al gimnàs després d\'un matí a mitges és una escolta nova i entera, no la continuació', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => {
      const E = await import('./js/escoltes.js?v=15'), { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f });
      const d = new SQL.Database(); MIGRACIONS.forEach((m, i) => { d.exec(m); d.exec(`PRAGMA user_version = ${i + 1}`); });
      d.run("INSERT INTO artista (id, nom_canonic) VALUES (1, 'Markus Guentner')");
      d.run("INSERT INTO album (id, titol, artista_id) VALUES (1, 'In Moll', 1)");
      d.run(`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (1, 1, 61, 0, 'amazon', '["In Moll (25th Anniversary Edition)"]')`);
      const S = [524, 404, 600, 400, 368, 413, 969];
      const posa = (compte, t0, n, ctx) => { let t = t0; S.slice(0, n).forEach((sg, i) => {
        d.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio)
               VALUES (?, ?, 'Markus Guentner', ?, 'In Moll (25th Anniversary Edition)', ?, ?, 'resolt', ?, 'Efectes plens')`,
               [compte, new Date(t * 1000).toISOString(), `In Moll ${i + 1} (25th Anniversary Edition)`, sg * 1000, 'msid-im-' + (i + 1), ctx]); t += sg; }); };
      posa('crimsonnnnfeina', 1795763118, 6, 'Feina');   // el matí: la 7 no va arribar a ListenBrainz
      posa('crimsonnnn', 1795798674, 7, 'Gimnàs');            // el gimnàs: les set
      E.recalcula(d);
      return d.exec('SELECT unio, context, ROUND(completitud, 2) FROM escolta ORDER BY data_hora')[0]?.values || [];
    });
    const unions = new Set(r.map(x => x[0]));
    igual(unions.size, 2, 'escoltes (Escolta.unio) del matí i del gimnàs');
    const g = r.filter(x => x[1] === 'Gimnàs');
    igual(g.length, 1, 'trossos Gimnàs'); cal(g[0][2] >= 0.95, 'el tros Gimnàs (Escolta.completitud) no és sencer: ' + g[0][2]);
    const m = r.filter(x => x[1] === 'Feina');
    cal(m.length === 1 && m[0][2] < 0.75, 'el matí hauria de quedar a mitges: ' + JSON.stringify(m));
  } },
];
