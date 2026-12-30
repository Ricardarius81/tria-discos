// Les comprovacions de l'obra XV — el filtre de temps (ACT-1046, ACT-1048 3), «Cap d'aquests» (ACT-1033), La Cabina
// (ACT-1047, ACT-1048 2) i la línia del pes (ACT-1047). Fitxer propi (ACT-756).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const espera = async (cond, msg, max = 10000) => { const t = Date.now(); while (!(await cond())) { if (Date.now() - t > max) throw new Error(msg); await new Promise(r => setTimeout(r, 150)); } };
const reobre = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector('[data-sub="rot"]')?.click(); });
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
};
const json = (route, o) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(o) });
// ACT-1126 (30-12, «et queden 72′»): un disc a mitges també surt, pel que en queda. Aquí es miren els que surten sencers.
const sencers = pagina => pagina.locator('#reixa .disc:not(:has(.encaix)) .durada').allInnerTexts();
const minuts = t => t.map(x => parseInt(x, 10)).filter(n => !isNaN(n));
const aCabina = async pagina => {
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); if (!document.querySelector('#s-inici.activa')) document.querySelector('#btInici')?.click(); });
  await pagina.waitForSelector('#s-inici.activa', { timeout: 8000 });
  await pagina.click('#btAjustos'); await pagina.waitForSelector('#s-cabina.activa', { timeout: 8000 });
};

export const OBRA_XV = [
  { bloc: 'obra XV: el filtre de temps, «Cap d\'aquests», La Cabina i el pes (ACT-1046 a ACT-1048)' },
  { nom: 'filtre de temps (ACT-1046): 50 a Discos en Rotació deixa Angel\'s Flight (45′) i Infinitati (41′), de més a menys; fora el grup de 100′; Structures (60′), a mitges, pel que en queda (ACT-1126); el número val per a l\'Historial', sintetic: true, async fes({ pagina }) {
    await reobre(pagina);
    const abans = await pagina.locator('#reixa .durada').count();
    await pagina.fill('#minRot', '50');
    await espera(async () => JSON.stringify(minuts(await sencers(pagina))) === '[45,41]', 'Discos en Rotació amb 50: ' + JSON.stringify(await sencers(pagina)), 5000);
    cal(/Et queden/i.test(await pagina.locator('#reixa .disc', { hasText: 'Structures' }).innerText()), 'Structures (60′), a mitges, surt pel que en queda');
    igual(await pagina.locator('#minHist').inputValue(), '50', 'el mateix número a l\'Historial');
    await pagina.click('[data-sub="hist"]'); await pagina.waitForSelector('#p-hist.activa', { timeout: 5000 });
    const h = minuts(await pagina.locator('#hist .hdur').allInnerTexts());
    cal(h.length && h.every(n => n <= 50), 'l\'Historial amb 50 té discos de més: ' + JSON.stringify(h));
    cal(h.every((n, i) => !i || n <= h[i - 1]), 'l\'Historial no va de més a menys: ' + JSON.stringify(h));
    cal((await pagina.locator('#hist .hfila').count()) === (await pagina.locator('#hist .hdur').count()), 'una fila sense durada a l\'Historial filtrat');
    await pagina.click('[data-sub="rot"]'); await pagina.waitForSelector('#p-rot.activa', { timeout: 5000 });
    await pagina.fill('#minRot', '1');
    await espera(async () => (await pagina.locator('#reixa').innerText()).includes('Cap disc de 1 minuts o menys'), 'sense resultats ha de dir «Cap disc de N minuts o menys»', 5000);
    cal(await pagina.locator('#noTrobo').isVisible(), 'la fila «Si no trobes res» ha de quedar-se');
    await pagina.fill('#minRot', '');
    await espera(async () => (await pagina.locator('#reixa .durada').count()) === abans, 'en buidar la casella tornen tots', 5000);
  } },
  { nom: 'filtre de temps (ACT-1046): no es desa enlloc i s\'esborra en tancar l\'app', sintetic: true, async fes({ pagina, consulta }) {
    await reobre(pagina);
    await pagina.fill('#minRot', '44');
    await espera(async () => JSON.stringify(minuts(await sencers(pagina))) === '[41]', 'amb 44, sencer, només Infinitati', 5000);
    const ls = await pagina.evaluate(() => Object.keys(localStorage).filter(k => (localStorage.getItem(k) || '') === '44'));
    igual(ls.length, 0, 'el número desat a localStorage');
    await reobre(pagina);
    igual(await pagina.locator('#minRot').inputValue(), '', 'la casella després de tornar a obrir');
    igual(await pagina.locator('#reixa .durada').count(), 4, 'tots els discos després de tornar a obrir');
  } },
  { nom: '«Cap d\'aquests» (ACT-1033): una sola línia, dins de la llista dels articles, de la seva mida i sense la frase petita', sintetic: true, async fes({ pagina }) {
    const d = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'); let id = null;
      const r = await A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Cap XV')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Disc Cap XV', ?)", [ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 40, 1, 'amazon', '[]')", [al]);
        id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      });
      return { ...r, id };
    });
    cal(d.desat, 'no s\'ha desat: ' + d.motiu);
    const titols = ['Disc Cap XV (song)', 'Disc Cap XV (film)', 'Cap', 'Disc', 'Banc'];
    await pagina.route('**/musicbrainz.org/ws/2/**', route => route.abort('failed'));
    await pagina.route('**/en.wikipedia.org/w/api.php**', route => { const q = new URL(route.request().url()).searchParams;
      if (q.get('list') === 'search') return json(route, { query: { search: titols.map(title => ({ title })) } });
      const t = q.get('titles'); return json(route, { query: { pages: [{ title: t, extract: `${t} is something else.` }] } }); });
    try {
      await reobre(pagina);
      await pagina.evaluate(id => { const b = document.createElement('button'); b.dataset.info = id; document.body.appendChild(b); b.click(); b.remove(); }, d.id);
      await pagina.waitForSelector('#full [data-buscainfo]', { timeout: 8000 });
      await pagina.click(`#full [data-buscainfo="${d.id}"]`);
      await espera(async () => (await pagina.locator('#full #infoNoTrobada').count()) > 0, 'la Info no diu «No l\'he trobada»', 15000);
      await pagina.click(`#full [data-infonoes="${d.id}"]`);
      await pagina.waitForSelector('#infoTria [data-infocap]', { timeout: 8000 });
      const r = await pagina.evaluate(() => { const c = document.querySelector('#infoTria [data-infocap]'), a = document.querySelector('#infoTria [data-infotria]');
        return { mateixa: c.parentElement === a.parentElement, small: !!c.querySelector('small'), hc: c.getBoundingClientRect().height, ha: a.getBoundingClientRect().height, txt: c.innerText.trim() }; });
      cal(r.mateixa, '«Cap d\'aquests» no és a la mateixa llista que els articles');
      cal(!r.small, '«Cap d\'aquests» encara porta la frase petita');
      igual(r.txt, 'Cap d\'aquests', 'el rètol');
      cal(Math.abs(r.hc - r.ha) <= 2, `l'alçada no és la d'un article: ${r.hc} i ${r.ha}`);
    } finally { await pagina.unroute('**/musicbrainz.org/ws/2/**'); await pagina.unroute('**/en.wikipedia.org/w/api.php**'); await pagina.evaluate(() => document.querySelector('#fons')?.click()); }
  } },
  { nom: 'La Cabina (ACT-1047, ACT-1048 2): sense connexió i amb canvis pendents diu «pendent de desar», no «desat»; i es torna a pintar en acabar un desat', sintetic: true, async fes({ pagina, esperaDesat }) {
    await reobre(pagina); await esperaDesat(); await aCabina(pagina);
    const t = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21');
      const repinta = () => { document.querySelector('#btInici')?.click(); document.querySelector('#btAjustos')?.click(); };
      if (A.estat.pendent) return { pendentAbans: true };
      document.body.classList.add('desconnectat'); A.estat.pendent = true; repinta();
      const offline = document.querySelector('#s-cabina').innerText;
      document.body.classList.remove('desconnectat'); repinta();
      const online = document.querySelector('#s-cabina').innerText;
      A.estat.pendent = false; dispatchEvent(new CustomEvent('tria-desat'));
      const despres = document.querySelector('#s-cabina').innerText;
      return { offline, online, despres };
    });
    cal(!t.pendentAbans, 'l\'arxiu encara tenia canvis per desar abans de la prova');
    cal(/pendent de desar/.test(t.offline) && !/Estat\s*desat/.test(t.offline), 'sense connexió, La Cabina diu: ' + JSON.stringify(t.offline.slice(0, 300)));
    cal(/pendent de desar/.test(t.online), 'amb connexió i pendent, «Desa ara»');
    cal(!/pendent de desar/.test(t.despres) && /desat/.test(t.despres), 'en acabar el desat La Cabina no es torna a pintar: ' + JSON.stringify(t.despres.slice(0, 900)));
  } },
  { nom: 'el pes (ACT-1047): la línia de La Cabina dona els MB amb dos decimals i el número de pistes de l\'arxiu (Scrobble)', sintetic: true, async fes({ pagina, consulta }) {
    await reobre(pagina); await aCabina(pagina);
    const t = await pagina.locator('#s-cabina .linia-pes').innerText();
    cal(/\d+,\d\d MB/.test(t), 'els MB amb dos decimals: ' + t);
    const n = consulta('SELECT COUNT(*) AS n FROM scrobble')[0].n;
    cal(t.includes(`${n.toLocaleString('ca')} pistes`), `el número de pistes (${n}): ` + t);
  } },
];
