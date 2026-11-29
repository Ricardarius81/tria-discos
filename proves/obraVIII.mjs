// Les comprovacions de l'obra VIII — la fitxa d'artista i de segell per a tots (ACT-884 b i c, ACT-887 b, ACT-888). Fitxer propi (ACT-756).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const tancaFull = pagina => pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
const obreDesDeTots = async (pagina, id) => {
  await tancaFull(pagina);
  await pagina.evaluate(() => { if (!document.querySelector('#s-inici.activa')) document.getElementById('btInici').click(); }); await pagina.waitForSelector('#s-inici.activa');
  await pagina.click('#s-inici [data-menu="prestatgeria:tots"]'); await pagina.waitForTimeout(150);
  if (await pagina.locator('[data-rajola="tots"]').count()) { await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(150); }
  await pagina.locator(`#arxiu [data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert .fitxa-cap');
};
const noPreferent = consulta => consulta(`SELECT e.id, ar.id AS aid, ar.nom_canonic AS nom FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
  WHERE ar.id NOT IN (SELECT artista_id FROM preferent) ORDER BY e.id LIMIT 1`)[0];

export const OBRA_VIII = [
  { bloc: 'obra VIII: la fitxa d\'artista i de segell per a tots (ACT-884 c, ACT-887 b, ACT-888)' },
  { nom: 'artista (ACT-884 c, ACT-888): a la fitxa del disc, el nom de l\'artista obre la seva fitxa, també d\'un no preferent; «← Tornar» torna a la fitxa del disc', sintetic: true, async fes({ pagina, consulta }) {
    const x = noPreferent(consulta); cal(x, 'cap artista no preferent amb disc al sintètic');
    await obreDesDeTots(pagina, x.id);
    igual(await pagina.locator('#full [data-vesartista]').count(), 0, '«Ves a l\'artista» encara hi és');
    await pagina.click(`#full .cap-art [data-fitxaartista="${x.aid}"]`); await pagina.waitForSelector('#s-artista.activa');
    igual((await pagina.locator('#s-artista h1').innerText()).trim(), x.nom, 'el nom de l\'artista (Artista.nom_canonic)');
    igual(await pagina.locator('#s-artista [data-estrella][aria-pressed="false"]').count(), 1, 'l\'estrella d\'un no preferent');
    cal(await pagina.locator('#s-artista .tres-port .tp').count() >= 1, 'les portades dels seus discos');
    igual(await pagina.locator('#s-artista [data-vei], #s-artista [data-discografia]').count(), 0, 'un no preferent no porta el proper ni els veïns (ACT-884 b)');
    await pagina.click('#s-artista [data-tornar]'); await pagina.waitForSelector('#full.obert .fitxa-cap');
    igual(await pagina.locator(`#full [data-fitxaartista="${x.aid}"]`).count(), 1, 'Tornar no torna a la fitxa del disc');
    await tancaFull(pagina);
  } },
  { nom: 'estrella (ACT-887 b): a la fitxa de l\'artista, l\'estrella el posa a Preferent i el treu', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const x = noPreferent(consulta); await obreDesDeTots(pagina, x.id);
    await pagina.click(`#full .cap-art [data-fitxaartista="${x.aid}"]`); await pagina.waitForSelector('#s-artista.activa');
    await pagina.click('#s-artista [data-estrella]'); await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM preferent WHERE artista_id = ?', [x.aid])[0].n, 1, 'Preferent amb l\'estrella');
    await pagina.waitForSelector('#s-artista [data-estrella][aria-pressed="true"]');
    // obra VIII b: la porta al proper és data-properde («El proper de X»)
    cal(await pagina.locator('#s-artista [data-properde], #s-artista [data-triaproper], #s-artista [data-discografia], #s-artista [data-vei]').count() >= 1, 'el preferent no porta el seu proper');
    await pagina.click('#s-artista [data-estrella]'); await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM preferent WHERE artista_id = ?', [x.aid])[0].n, 0, 'Preferent després de treure l\'estrella');
  } },
  { nom: 'tots els seus discos (ACT-887 b, filtre nou): Tots els discos només amb les edicions de l\'artista, i «← Tornar» treu el filtre', sintetic: true, async fes({ pagina, consulta }) {
    const x = noPreferent(consulta); await obreDesDeTots(pagina, x.id);
    await pagina.click(`#full .cap-art [data-fitxaartista="${x.aid}"]`); await pagina.waitForSelector('#s-artista.activa');
    await pagina.click('#s-artista [data-seusdiscos]'); await pagina.waitForSelector('#s-prestatgeria.activa #q-tots.activa');
    const vistos = (await pagina.locator('#arxiu [data-fitxa]').evaluateAll(l => l.map(e => +e.dataset.fitxa))).sort((a, b) => a - b);
    const seus = consulta('SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.artista_id = ? ORDER BY e.id', [x.aid]).map(r => r.id);
    igual(JSON.stringify(vistos), JSON.stringify(seus), 'les edicions de Tots els seus discos (Àlbum.artista_id)');
    cal((await pagina.locator('#rajolaCap').innerText()).includes(x.nom), 'la capçalera del filtre no diu el nom de l\'artista');
    await pagina.click('#rajolaCap [data-treufiltre]'); await pagina.waitForTimeout(150);
    cal((await pagina.locator('#arxiu [data-fitxa], #rajoles [data-rajola]').count()) > vistos.length, 'el filtre no s\'ha tret');
  } },
  { nom: 'segell (ACT-887 b, ACT-888): a la fitxa del disc el segell obre la fitxa del segell (inicials en rodó sense ser preferent) i el llapis, a part, el canvia', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const x = noPreferent(consulta);
    await pagina.evaluate(async id => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run("UPDATE edicio SET segell = 'Banc Kranky' WHERE id = ?", [id])); }, x.id);
    await esperaDesat(); await obreDesDeTots(pagina, x.id);
    igual(await pagina.locator('#full .fitxa-dades [data-segellfitxa]').count(), 1, 'el llapis del segell');
    await pagina.click('#full .fitxa-dades [data-fitxasegell]'); await pagina.waitForSelector('#s-artista.activa');
    igual((await pagina.locator('#s-artista h1').innerText()).trim(), 'Banc Kranky', 'el nom del segell (Edició.segell)');
    igual(await pagina.locator('#s-artista .retrat-gran.segell img').count(), 0, 'un segell no preferent sense logo');
    igual(await pagina.locator('#s-artista [data-estrellaseg][aria-pressed="false"]').count(), 1, 'l\'estrella d\'un segell no preferent');
    await pagina.click('#s-artista [data-estrellaseg]'); await esperaDesat();
    igual(consulta("SELECT COUNT(*) AS n FROM segell_preferent WHERE nom = 'Banc Kranky'")[0].n, 1, 'segell_preferent amb l\'estrella');
    await pagina.click('#s-artista [data-tornar]'); await pagina.waitForSelector('#full.obert'); await tancaFull(pagina);
  } },
  { nom: 'la foto (ACT-887 b): tocar-la la canvia, a la fitxa de qualsevol artista', sintetic: true, async fes({ pagina, consulta }) {
    const x = noPreferent(consulta); await obreDesDeTots(pagina, x.id);
    await pagina.click(`#full .cap-art [data-fitxaartista="${x.aid}"]`); await pagina.waitForSelector('#s-artista.activa');
    await pagina.click('#s-artista .retrat-gran[data-fotoartista]'); await pagina.waitForSelector('#full.obert #inFNom');
    igual(await pagina.locator('#full #inFNom').inputValue(), x.nom, 'el nom per cercar la foto');
    await tancaFull(pagina); await pagina.click('#s-artista [data-tornar]'); await tancaFull(pagina);
  } },
];
