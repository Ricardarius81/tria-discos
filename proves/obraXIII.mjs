// Les comprovacions de l'obra XIII — «Cap d'aquests» a la llista de «No és aquest article» (ACT-1001). Fitxer propi (ACT-756).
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
const nouDisc = (pagina, { art, titol }) => pagina.evaluate(async x => {
  const A = await import('./js/arxiu.js?v=21'); let id = null;
  const r = await A.canvia(db => {
    db.run('INSERT INTO artista (nom_canonic) VALUES (?)', [x.art]); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
    db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [x.titol, ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
    db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 40, 1, 'amazon', '[]')", [al]);
    id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
  });
  return { ...r, id };
}, { art, titol });
const valor = (pagina, sql, p = []) => pagina.evaluate(async ([sql, p]) => { const A = await import('./js/arxiu.js?v=21'); const r = A.estat.db.exec(sql, p); return r.length ? r[0].values[0] : null; }, [sql, p]);
const meta = async (pagina, id) => JSON.parse((await valor(pagina, 'SELECT valor FROM meta WHERE clau = (SELECT \'info:A\' || album_id FROM edicio WHERE id = ?)', [id]))[0]);

export const OBRA_XIII = [
  { bloc: 'obra XIII: «Cap d\'aquests» a la Info (ACT-1001)' },
  { nom: 'Info XIII (ACT-1001): «Cap d\'aquests» deixa la Info sense article, desat a meta info:A (triat = «cap»), i «Torna-la a buscar» no torna a cercar', sintetic: true, async fes({ pagina, esperaDesat }) {
    const d = await nouDisc(pagina, { art: 'Banc Info Cap', titol: 'Disc Sense Article' });
    cal(d.desat, 'no s\'ha desat: ' + d.motiu);
    const c = { cerca: 0 };
    const titols = ['Disc Sense Article (song)', 'Disc Sense Article (film)', 'Sense', 'Article', 'Banc'];
    await pagina.route('**/musicbrainz.org/ws/2/**', route => route.abort('failed'));
    await pagina.route('**/en.wikipedia.org/w/api.php**', route => { const q = new URL(route.request().url()).searchParams;
      if (q.get('list') === 'search') { c.cerca++; return json(route, { query: { search: titols.map(title => ({ title })) } }); }
      const t = q.get('titles'); return json(route, { query: { pages: [{ title: t, extract: `${t} is something else.` }] } }); });
    try {
      await reobre(pagina);
      await pagina.evaluate(id => { const b = document.createElement('button'); b.dataset.info = id; document.body.appendChild(b); b.click(); b.remove(); }, d.id);
      await pagina.waitForSelector('#full [data-buscainfo]', { timeout: 8000 });
      await pagina.click(`#full [data-buscainfo="${d.id}"]`);
      await espera(async () => (await pagina.locator('#full #infoNoTrobada').count()) > 0, 'la Info no diu «No l\'he trobada»', 15000);
      await pagina.click(`#full [data-infonoes="${d.id}"]`);
      await pagina.waitForSelector('#infoTria [data-infotria]', { timeout: 8000 });
      igual(await pagina.locator('#infoTria [data-infotria]').count(), 5, 'resultats per triar');
      igual(await pagina.locator('#infoTria [data-infocap]').count(), 1, 'el botó «Cap d\'aquests» a la llista');
      cal(/Cap d.aquests/.test(await pagina.locator('#infoTria [data-infocap]').innerText()), 'el rètol del botó');
      await pagina.click('#infoTria [data-infocap]');
      await espera(async () => (await pagina.locator('#full #infoCap').count()) > 0, 'la Info no diu que cap article és del disc', 10000);
      await esperaDesat();
      const m = await meta(pagina, d.id);
      igual(m.triat, '#cap', 'meta info:A, triat');
      igual(m.wiki, null, 'meta info:A, sense article');
      igual(await pagina.locator('#full .info-wiki').count(), 0, 'cap article pintat');
      igual(await pagina.locator(`#full [data-infonoes="${d.id}"]`).count(), 1, '«No és aquest article» segueix per poder triar-ne un');
      const abans = c.cerca;
      await pagina.click(`#full [data-buscainfo="${d.id}"]`);
      await espera(async () => !(await pagina.locator('#full [data-buscainfo][disabled]').count()), 'la cerca no acaba', 10000);
      await esperaDesat();
      igual(c.cerca, abans, 'cerques a la Wikipedia en tornar-la a buscar després de «Cap d\'aquests»');
      igual((await meta(pagina, d.id)).triat, '#cap', 'la tria «cap» es manté després de tornar-la a buscar');
      igual(await pagina.locator('#full #infoCap').count(), 1, 'segueix dient que cap article és del disc');
      // i triar-ne un després treu el «cap»
      await pagina.click(`#full [data-infonoes="${d.id}"]`);
      await pagina.waitForSelector('#infoTria [data-infotria]', { timeout: 8000 });
      await pagina.click('#infoTria [data-infotria="0"]');
      await espera(async () => (await pagina.locator('#full .info-wiki').count()) > 0, 'la tria no ha pintat l\'article', 10000);
      await esperaDesat();
      igual((await meta(pagina, d.id)).triat, 'Disc Sense Article (song)', 'triar un article després de «cap»');
    } finally { await pagina.unroute('**/musicbrainz.org/ws/2/**'); await pagina.unroute('**/en.wikipedia.org/w/api.php**');
      await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); }); }
  } },
];
