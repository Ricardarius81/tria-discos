// Les comprovacions de l'obra VIII b — el proper en un sol lloc (ACT-912 a ACT-915, estructura 16). Fitxer propi (ACT-756).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const tancaFull = pagina => pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
const fes = (pagina, codi, arg) => pagina.evaluate(async ([codi, arg]) => {
  const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), PR = await import('./js/proper.js?v=1'), SG = await import('./js/segells.js?v=1');
  let r; await A.canvia(db => { r = new Function('D', 'PR', 'SG', 'db', 'arg', codi)(D, PR, SG, db, arg); }); return r; }, [codi, arg]);
const reobre = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
};
const aFaristol = async (pagina, sub) => {
  await tancaFull(pagina);
  await pagina.evaluate(s => { document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector(`[data-sub="${s}"]`)?.click(); }, sub);
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
};
const obreDesDeTots = async (pagina, id) => {
  await tancaFull(pagina);
  await pagina.evaluate(() => { if (!document.querySelector('#s-inici.activa')) document.getElementById('btInici').click(); }); await pagina.waitForSelector('#s-inici.activa');
  await pagina.click('#s-inici [data-menu="prestatgeria:tots"]'); await pagina.waitForTimeout(150);
  if (await pagina.locator('[data-rajola="tots"]').count()) { await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(150); }
  await pagina.locator(`#arxiu [data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert .fitxa-cap');
};
const obreArtistaDelDisc = async (pagina, ed, aid) => {
  await obreDesDeTots(pagina, ed);
  await pagina.click(`#full .cap-art [data-fitxaartista="${aid}"]`); await pagina.waitForSelector('#s-artista.activa');
};
const grup = (id, title, data) => ({ id, title, 'first-release-date': data, 'primary-type': 'Album', 'secondary-types': [] });
const properDe = (consulta, aid) => consulta('SELECT proper_titol AS p FROM artista WHERE id = ?', [aid])[0]?.p ?? null;

export const OBRA_VIIIb = [
  { bloc: 'obra VIII b: el proper en un sol lloc (ACT-912 a ACT-915, estructura 16)' },
  { nom: 'estructura 16 (ACT-914): Artista.proper_titol; en migrar, els propers de Preferent passen a Artista i Preferent.proper_titol es buida', sintetic: true, async fes({ pagina, consulta }) {
    cal(consulta('PRAGMA user_version')[0].user_version >= 16, 'estructura de l\'arxiu del Drive, 16 o més');
    igual(properDe(consulta, 4), 'Kind of Blue', 'el proper de Miles Davis (Artista.proper_titol)');
    igual(consulta('SELECT COUNT(*) AS n FROM preferent WHERE proper_titol IS NOT NULL')[0].n, 0, 'Preferent.proper_titol ja no es fa servir');
    const r = await pagina.evaluate(async () => { const { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }); const d = new SQL.Database();
      MIGRACIONS.slice(0, 15).forEach((m, i) => { d.exec(m); d.exec(`PRAGMA user_version = ${i + 1}`); });
      d.run("INSERT INTO artista (id, nom_canonic) VALUES (1, 'X'), (2, 'Y')");
      d.run("INSERT INTO preferent (artista_id, ordre, proper_titol) VALUES (1, 1, 'Disc X'), (2, 2, NULL)");
      d.exec(MIGRACIONS[15]);
      return { a: d.exec('SELECT id, proper_titol FROM artista ORDER BY id')[0].values, p: d.exec('SELECT COUNT(*) FROM preferent WHERE proper_titol IS NOT NULL')[0].values[0][0] }; });
    igual(JSON.stringify(r.a), JSON.stringify([[1, 'Disc X'], [2, null]]), 'Artista.proper_titol després de migrar');
    igual(r.p, 0, 'Preferent.proper_titol després de migrar');
  } },
  { nom: 'proper d\'un no preferent (ACT-912, ACT-914): «Tria el proper» obre «El proper de X» amb la discografia; triar-ne un el desa a Artista.proper_titol i no el fa preferent', sintetic: true, async fes({ pagina, consulta, esperaDesat, fonts }) {
    fonts.actiu = true;
    fonts.mb.artistes['Steve Roach'] = [{ id: 'mb-sr', name: 'Steve Roach', disambiguation: 'ambient' }];
    fonts.mb.grups['mb-sr'] = [grup('sr1', 'Structures from Silence', '1984-01-01'), grup('sr2', 'Dreamtime Return', '1988-01-01')];
    try {
      igual(consulta('SELECT COUNT(*) AS n FROM preferent WHERE artista_id = 3')[0].n, 0, 'Steve Roach no és preferent al sintètic');
      await obreArtistaDelDisc(pagina, 4, 3);
      igual(await pagina.locator('#s-artista [data-vei], #s-artista [data-discografia]').count(), 0, 'cap botó d\'anterior, següent ni «Tria de la discografia»');
      await pagina.click('#s-artista [data-properde="3"]'); await pagina.waitForSelector('#full.obert #veins [data-triavei]', { timeout: 15000 });
      cal((await pagina.locator('#full h3').first().innerText()).includes('El proper de Steve Roach'), 'el títol de la fulla');
      igual(await pagina.locator('#full #veins [data-triaproper="3"]').count(), 1, '«Escriu-lo tu» a la fulla');
      await pagina.locator('#full [data-triavei]', { hasText: 'Dreamtime Return' }).click(); await esperaDesat();
      igual(properDe(consulta, 3), 'Dreamtime Return', 'Artista.proper_titol de Steve Roach');
      igual(consulta('SELECT COUNT(*) AS n FROM preferent WHERE artista_id = 3')[0].n, 0, 'triar un proper no el fa preferent (Preferent)');
    } finally { fonts.actiu = false; }
  } },
  { nom: 'la marca (ACT-913): al preferent, «El proper de X» marca l\'últim disc que ha sonat (Escolta.data_hora) i no hi ha anterior ni següent', sintetic: true, async fes({ pagina, consulta, esperaDesat, fonts }) {
    const darrer = consulta(`SELECT al.titol FROM escolta s JOIN edicio e ON e.id = s.edicio_id JOIN album al ON al.id = e.album_id
                             WHERE al.artista_id = 4 ORDER BY s.data_hora DESC LIMIT 1`)[0]?.titol;
    cal(darrer, 'el sintètic no té cap escolta de Miles Davis');
    fonts.actiu = true;
    fonts.mb.artistes['Miles Davis'] = [{ id: 'mb-md', name: 'Miles Davis', disambiguation: 'jazz' }];
    fonts.mb.grups['mb-md'] = [grup('md1', 'Kind of Blue', '1959-08-17'), grup('md2', darrer, '1969-07-30'), grup('md3', 'Bitches Brew', '1970-03-30')];
    try {
      const pid = consulta('SELECT id FROM preferent WHERE artista_id = 4')[0].id;
      await aFaristol(pagina, 'pref'); await pagina.locator(`[data-artista="${pid}"]`).first().click(); await pagina.waitForSelector('#s-artista.activa');
      igual(await pagina.locator('#s-artista [data-vei], #s-artista [data-discografia], #s-artista [data-veides]').count(), 0, 'cap botó d\'anterior ni següent (ACT-912)');
      cal((await pagina.locator('#s-artista').innerText()).includes('El proper: Kind of Blue'), 'el proper a la fitxa');
      await pagina.click('#s-artista [data-properde="4"]'); await pagina.waitForSelector('#full.obert #veins [data-triavei]', { timeout: 15000 });
      const m = pagina.locator('#full #veins [data-darrer]');
      igual(await m.count(), 1, 'una sola marca');
      cal((await m.innerText()).includes(darrer), 'la marca no és a «' + darrer + '»');
      cal((await pagina.locator('#full .substitueix').innerText()).includes('Kind of Blue'), 'avisa que substitueix el proper d\'ara');
      await pagina.locator('#full [data-triavei]', { hasText: 'Bitches Brew' }).click(); await esperaDesat();
      igual(properDe(consulta, 4), 'Bitches Brew', 'Artista.proper_titol de Miles Davis');
    } finally { fonts.actiu = false; }
  } },
  { nom: 'sense connexió (ACT-912): «El proper de X» només ofereix «Escriu-lo tu», i el que escrius va a Artista.proper_titol', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const pid = consulta('SELECT id FROM preferent WHERE artista_id = 4')[0].id;
    await aFaristol(pagina, 'pref'); await pagina.locator(`[data-artista="${pid}"]`).first().click(); await pagina.waitForSelector('#s-artista.activa');
    await pagina.evaluate(() => Object.defineProperty(navigator, 'onLine', { get: () => false, configurable: true }));
    try {
      await pagina.click('#s-artista [data-properde="4"]'); await pagina.waitForSelector('#full.obert #veins [data-triaproper]', { timeout: 5000 });
      igual(await pagina.locator('#full #veins [data-triavei]').count(), 0, 'sense connexió, cap disc de la discografia');
    } finally { await pagina.evaluate(() => { delete navigator.onLine; }); }
    await pagina.click('#full #veins [data-triaproper]');
    await pagina.waitForFunction(() => document.activeElement?.id === 'inProper', null, { timeout: 5000 });
    await pagina.fill('#inProper', 'Tutu'); await pagina.click('#full [data-desaproper]'); await esperaDesat();
    igual(properDe(consulta, 4), 'Tutu', 'Artista.proper_titol escrit a mà');
  } },
  { nom: 'sortir de rotació (ACT-915): la nota no tanca la fulla, surt «El proper de X» a sota i, en tancar, la sortida queda feta', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await fes(pagina, "D.posaIdEnRotacio(5)(db); PR.posaProper(4, 'Tutu')(db);"); await esperaDesat();
    await reobre(pagina); await aFaristol(pagina, 'rot');
    await pagina.locator('[data-fitxa="5"]').first().click(); await pagina.waitForSelector('#full.obert');
    await pagina.click('#full [data-treure]'); await pagina.waitForSelector('#full [data-punt]');
    await pagina.locator('#full [data-punt]').first().click();
    await pagina.waitForSelector('#full.obert .bloc-proper-sortida', { timeout: 5000 });
    cal((await pagina.locator('#full .bloc-proper-sortida').innerText()).includes('Tutu'), 'el bloc no porta el proper (Artista.proper_titol)');
    igual(await pagina.locator('#full .escala [data-punt].triat').count(), 1, 'la nota tocada queda marcada');
    cal(!(await pagina.locator('#full').innerText()).includes('I ara, de'), '«I ara, de X?» ja no hi ha de ser');
    await tancaFull(pagina); await esperaDesat();
    igual(consulta('SELECT rotacio_actual AS r FROM edicio WHERE id = 5')[0].r, 0, 'tancar amb nota deixa la sortida feta (Edició.rotacio_actual)');
    cal(consulta('SELECT COUNT(*) AS n FROM puntuacio WHERE edicio_id = 5')[0].n >= 1, 'la nota desada (Puntuació)');
  } },
  { nom: 'sortir de rotació (ACT-915, 5): un no preferent sense proper, la fulla de sempre; amb proper, també el bloc', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await fes(pagina, "PR.posaProper(5, null)(db);"); await esperaDesat();
    const ed = consulta('SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.artista_id = 5 AND e.rotacio_actual = 1')[0]?.id;
    cal(ed, 'Phase90 no té disc en rotació al sintètic');
    await reobre(pagina); await aFaristol(pagina, 'rot');
    await pagina.locator(`[data-fitxa="${ed}"]`).first().click(); await pagina.waitForSelector('#full.obert');
    await pagina.click('#full [data-treure]'); await pagina.waitForSelector('#full [data-punt]');
    await pagina.locator('#full [data-punt]').first().click(); await pagina.waitForTimeout(400);
    igual(await pagina.locator('#full.obert').count(), 0, 'sense proper i sense ser preferent, la nota tanca la fulla com sempre');
    await esperaDesat();
    igual(consulta('SELECT rotacio_actual AS r FROM edicio WHERE id = ?', [ed])[0].r, 0, 'la sortida feta');
    // Ara amb proper: el bloc surt també per a un no preferent (ACT-914, 2).
    await fes(pagina, "D.posaIdEnRotacio(arg)(db); PR.posaProper(5, 'Un Altre')(db);", ed); await esperaDesat();
    await reobre(pagina); await aFaristol(pagina, 'rot');
    await pagina.locator(`[data-fitxa="${ed}"]`).first().click(); await pagina.waitForSelector('#full.obert');
    await pagina.click('#full [data-treure]'); await pagina.waitForSelector('#full [data-punt]');
    await pagina.click('#full [data-puntencara]');
    await pagina.waitForSelector('#full.obert .bloc-proper-sortida', { timeout: 5000 });
    cal((await pagina.locator('#full .bloc-proper-sortida').innerText()).includes('Un Altre'), 'amb «Encara no», el bloc del proper d\'un no preferent');
    await tancaFull(pagina); await esperaDesat();
  } },
  { nom: 'proper de tots (ACT-914, 2): el proper reconegut a la safata i esborrat en entrar en rotació, també per a un no preferent', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await fes(pagina, "PR.posaProper(6, 'Stankonia')(db);"); await esperaDesat();
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), PR = await import('./js/proper.js?v=1'); return PR.properDelDisc(A.estat.db, 'Outkast', 'Stankonia'); });
    igual(r?.aid, 6, 'la safata reconeix el proper d\'Outkast (Artista.proper_titol)');
    await fes(pagina, 'D.posaIdEnRotacio(7)(db);'); await esperaDesat();
    igual(properDe(consulta, 6), null, 'el proper s\'esborra quan entra en rotació (Artista.proper_titol)');
  } },
  { nom: 'segell (ACT-912, ACT-913): sense anterior ni següent; «El proper de X» amb tot el catàleg pel número, i triar-ne un el desa', sintetic: true, async fes({ pagina, consulta, esperaDesat, fonts }) {
    fonts.actiu = true;
    const rel = (t, a, c) => ({ title: t, 'artist-credit': [{ name: a }], 'label-info': [{ label: { id: 'lab-bk' }, 'catalog-number': c }] });
    fonts.mb.segells['Banc Kranky VIIIb'] = { id: 'lab-bk', releases: [rel('Primer', 'Grup A', 'KRANK 001'), rel('Segon', 'Grup B', 'KRANK 002'), rel('Tercer', 'Grup C', 'KRANK 003')] };
    try {
      await fes(pagina, "db.run(\"UPDATE edicio SET segell = 'Banc Kranky VIIIb' WHERE id = 4\"); SG.afegeixSegell('Banc Kranky VIIIb')(db);"); await esperaDesat();
      await obreDesDeTots(pagina, 4);
      await pagina.click('#full .fitxa-dades [data-fitxasegell]'); await pagina.waitForSelector('#s-artista.activa');
      await pagina.click('#s-artista [data-segell]'); await pagina.waitForSelector('#full.obert [data-segproperde]');
      igual(await pagina.locator('#full [data-segvei]').count(), 0, 'cap botó d\'anterior i següent al segell');
      await pagina.click('#full [data-segproperde]'); await pagina.waitForSelector('#full #segcat [data-segtriacat]', { timeout: 15000 });
      igual(await pagina.locator('#full #segcat [data-segtriacat]').count(), 3, 'tot el catàleg');
      igual(await pagina.locator('#full #segcat [data-segpropma]').count(), 1, '«Escriu-lo tu»');
      await pagina.locator('#full [data-segtriacat]', { hasText: 'Segon' }).click(); await esperaDesat();
      igual(consulta("SELECT proper_titol AS t FROM segell_preferent WHERE nom = 'Banc Kranky VIIIb'")[0]?.t, 'Segon', 'segell_preferent.proper_titol');
    } finally { fonts.actiu = false; }
  } },
];
