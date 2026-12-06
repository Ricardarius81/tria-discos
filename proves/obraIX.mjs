// Les comprovacions de l'obra IX — MusicBrainz amb reintent i iTunes de respald, el OPPO, la Info, «En Rotació» i la
// capçalera de la Maqueta 4 (v1.64 §7.7, ACT-856 b i c, ACT-857, ACT-918, ACT-929, ACT-941 3, ACT-953 a ACT-957).
// Fitxer propi (ACT-756).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const tancaFull = pagina => pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
const visible = (pagina, sel) => pagina.evaluate(s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.hidden; }, sel);
const alInici = async pagina => { await tancaFull(pagina); await pagina.evaluate(() => { if (!document.querySelector('#s-inici.activa')) document.getElementById('btInici').click(); }); await pagina.waitForSelector('#s-inici.activa'); };
const aFaristol = async (pagina, sub) => {
  await tancaFull(pagina);
  await pagina.evaluate(s => { document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector(`[data-sub="${s}"]`)?.click(); }, sub);
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
};
const obreDesDeTots = async (pagina, id) => {
  await alInici(pagina);
  await pagina.click('#s-inici [data-menu="prestatgeria:tots"]'); await pagina.waitForTimeout(150);
  if (await pagina.locator('[data-rajola="tots"]').count()) { await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(150); }
  await pagina.locator(`#arxiu [data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert .fitxa-cap');
};
const obreArtistaDelDisc = async (pagina, ed, aid) => {
  await obreDesDeTots(pagina, ed);
  await pagina.click(`#full .cap-art [data-fitxaartista="${aid}"]`); await pagina.waitForSelector('#s-artista.activa');
};
const reobre = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
};
const grup = (id, title, data) => ({ id, title, 'first-release-date': data, 'primary-type': 'Album', 'secondary-types': [] });
const pantallaDesada = pagina => pagina.evaluate(() => JSON.parse(localStorage.getItem('tria-pantalla') || 'null'));
// Les crides a MusicBrainz d'artistes: les primeres n fallen (avortades, com «Failed to fetch»), la resta va al fals.
const fallaMB = async (pagina, n) => {
  const comptes = { mb: 0 };
  await pagina.route('**/musicbrainz.org/ws/2/artist/**', route => { comptes.mb++; return comptes.mb <= n ? route.abort('failed') : route.fallback(); });
  return comptes;
};
const itunes = async (pagina, results) => {
  const comptes = { it: 0 };
  await pagina.route('**/itunes.apple.com/**', route => { comptes.it++; return results ? route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ resultCount: results.length, results }) }) : route.abort('failed'); });
  return comptes;
};

export const OBRA_IX = [
  { bloc: 'obra IX: MusicBrainz, el OPPO, la Info, «En Rotació» i la capçalera (ACT-856, ACT-857, ACT-929, ACT-941, ACT-953 a ACT-957)' },
  { nom: 'Tornar (ACT-955): no es dibuixa quan portaria a Inici; un pas més endins, sí', sintetic: true, async fes({ pagina }) {
    await alInici(pagina);
    await pagina.click('#s-inici [data-menu="faristol:hist"]'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#s-faristol.activa #p-hist.activa').count(), 1, 'Historial des del menú');
    cal(!(await visible(pagina, '#btTornar')), 'Tornar surt quan portaria a Inici');
    await alInici(pagina);
    await pagina.click('#s-inici #btAjustos'); await pagina.waitForTimeout(250);
    cal(!(await visible(pagina, '#btTornar')), 'a La Cabina, oberta des d\'Inici, Tornar surt');
    await pagina.click('#s-cabina [data-ignorats]'); await pagina.waitForTimeout(250);
    cal(await visible(pagina, '#btTornar'), 'a la subpantalla de La Cabina, Tornar no surt (portaria a La Cabina, no a Inici)');
    await pagina.click('#btTornar'); await pagina.waitForTimeout(250);
    igual(await pagina.locator('#s-cabina.activa h2').count(), 5, 'Tornar de la llista, a La Cabina');
    cal(!(await visible(pagina, '#btTornar')), 'de tornada a La Cabina, Tornar portaria a Inici i surt');
    await aFaristol(pagina, 'rot');
  } },
  { nom: 'OPPO (ACT-957 3, ACT-856 c): la pantalla es desa a cada canvi (tria-pantalla a localStorage), sense esperar pagehide', sintetic: true, async fes({ pagina }) {
    await aFaristol(pagina, 'rot');
    await pagina.click('[data-sub="hist"]'); await pagina.waitForTimeout(450);
    let p = await pantallaDesada(pagina);
    cal(p && p.sup === 'faristol' && p.sub === 'hist', 'canviar a l\'Historial no es desa: ' + JSON.stringify(p));
    cal(Date.now() - p.t < 5000, 'l\'hora desada no és d\'ara');
    await pagina.click('[data-sub="rot"]'); await pagina.waitForTimeout(150);
    const id = await pagina.evaluate(() => +document.querySelector('#reixa [data-fitxa]')?.dataset.fitxa || null);
    cal(id, 'cap disc a En Rotació');
    await pagina.locator(`#reixa [data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert .fitxa-cap'); await pagina.waitForTimeout(450);
    p = await pantallaDesada(pagina);
    cal(p && p.sub === 'rot' && p.fitxa, 'obrir la fitxa no es desa: ' + JSON.stringify(p));
    await tancaFull(pagina); await pagina.waitForTimeout(450);
    p = await pantallaDesada(pagina);
    igual(p?.fitxa ?? null, null, 'tancar la fitxa no es desa');
  } },
  { nom: 'En Rotació (ACT-957 1, 2): el nom curt en una línia i, al final, «No trobo res: ves a l\'Historial»', sintetic: true, async fes({ pagina }) {
    await aFaristol(pagina, 'rot');
    const t = await pagina.evaluate(() => { const b = document.getElementById('tab-rot'); return { txt: b.innerText.trim(), linies: b.innerHTML.includes('<br') }; });
    igual(t.txt, 'En Rotació', 'el nom de la pestanya');
    cal(!t.linies, 'el nom encara va en dues línies');
    const ini = await pagina.evaluate(async () => (await import('./js/inici.js?v=3')).htmlInici());
    cal(ini.includes('>En Rotació<') && !ini.includes('Discos en rotació'), 'a Inici, la secció no diu «En Rotació»');
    cal(await visible(pagina, '#p-rot #btVesHist'), 'el botó del final no surt');
    const ordre = await pagina.evaluate(() => { const r = document.getElementById('reixa'), b = document.getElementById('btVesHist'); return !!(r.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); });
    cal(ordre, 'el botó no és després de la llista');
    // Obra XI (ACT-984): el botó ara és la icona Historial de la botonera «Si no trobes res»; el rètol diu només «Historial».
    igual((await pagina.locator('#btVesHist').innerText()).trim(), 'Historial', 'el text del botó');
    await pagina.click('#btVesHist'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#s-faristol.activa #p-hist.activa').count(), 1, 'el botó no porta a l\'Historial');
    await aFaristol(pagina, 'rot');
  } },
  { nom: 'MusicBrainz (ACT-856 b): si el primer intent falla, es torna a provar sol i la discografia surt', sintetic: true, async fes({ pagina, fonts }) {
    fonts.actiu = true;
    fonts.mb.artistes['Steve Roach'] = [{ id: 'mb-sr', name: 'Steve Roach', disambiguation: 'ambient' }];
    fonts.mb.grups['mb-sr'] = [grup('sr1', 'Structures from Silence', '1984-01-01'), grup('sr2', 'Dreamtime Return', '1988-01-01')];
    const c = await fallaMB(pagina, 1);
    try {
      await obreArtistaDelDisc(pagina, 4, 3);
      await pagina.click('#s-artista [data-properde="3"]'); await pagina.waitForSelector('#full.obert #veins [data-triavei]', { timeout: 15000 });
      cal(c.mb >= 2, 'MusicBrainz no es torna a provar després de la fallida: ' + c.mb + ' crides');   // la sonda de la foto també en fa
      igual(await pagina.locator('#full #veins [data-triavei]').count(), 2, 'la discografia');
      igual(await pagina.locator('#full #veins [data-reintentavei]').count(), 0, 'amb la llista de MusicBrainz no cal «Reintenta»');
    } finally { fonts.actiu = false; await pagina.unroute('**/musicbrainz.org/ws/2/artist/**'); }
  } },
  { nom: 'MusicBrainz no respon (ACT-941 3, ACT-954): iTunes de respald; si tampoc, «Reintenta» i «Escriu-lo tu», també amb connexió, i «Reintenta» torna a buscar', sintetic: true, async fes({ pagina, fonts }) {
    fonts.actiu = true;
    fonts.mb.artistes['Steve Roach'] = [{ id: 'mb-sr', name: 'Steve Roach', disambiguation: 'ambient' }];
    fonts.mb.grups['mb-sr'] = [grup('sr1', 'Structures from Silence', '1984-01-01'), grup('sr2', 'Dreamtime Return', '1988-01-01')];
    let c = await fallaMB(pagina, 99);
    const it = await itunes(pagina, [
      { artistName: 'Steve Roach', collectionName: 'Dreamtime Return', releaseDate: '1988-01-01T08:00:00Z' },
      { artistName: 'Steve Roach', collectionName: 'Structures from Silence', releaseDate: '1984-01-01T08:00:00Z' },
      { artistName: 'Steve Roach', collectionName: 'Dreamtime Return', releaseDate: '2005-01-01T08:00:00Z' },
      { artistName: 'Steve Roach', collectionName: 'Live Edit - Single', releaseDate: '2010-01-01T08:00:00Z' },
      { artistName: 'Robert Rich', collectionName: 'Rainforest', releaseDate: '1989-01-01T08:00:00Z' }]);
    try {
      await obreArtistaDelDisc(pagina, 4, 3);
      await pagina.click('#s-artista [data-properde="3"]'); await pagina.waitForSelector('#full.obert #veins [data-triavei]', { timeout: 15000 });
      cal(c.mb >= 3, 'crides a MusicBrainz (la primera i dos reintents): ' + c.mb);
      igual(it.it, 1, 'una crida a iTunes');
      const txt = await pagina.locator('#full #veins').innerText();
      igual(await pagina.locator('#full #veins [data-triavei]').count(), 2, 'la llista d\'iTunes, només de l\'artista, sense repetits ni senzills');
      cal(txt.includes('Segons iTunes') && txt.includes('la llista és d\'iTunes'), 'no diu que la llista és d\'iTunes: ' + txt.slice(0, 200));
      cal(txt.indexOf('Structures from Silence') < txt.indexOf('Dreamtime Return'), 'la llista d\'iTunes no va per data');
      igual(await pagina.locator('#full #veins [data-reintentavei]').count(), 1, '«Reintenta» amb la llista d\'iTunes');
      igual(await pagina.locator('#full #veins [data-triaproper="3"]').count(), 1, '«Escriu-lo tu»');
      // Ara iTunes tampoc.
      await pagina.unroute('**/itunes.apple.com/**'); await itunes(pagina, null);
      await pagina.click('#full #veins [data-reintentavei]'); await pagina.waitForSelector('#full #veins .subtitol:has-text("no respon")', { timeout: 15000 });
      igual(await pagina.locator('#full #veins [data-triavei]').count(), 0, 'sense cap font, cap disc');
      igual(await pagina.locator('#full #veins [data-reintentavei]').count(), 1, '«Reintenta», amb connexió i tot');
      igual(await pagina.locator('#full #veins [data-triaproper="3"]').count(), 1, '«Escriu-lo tu», amb connexió i tot (ACT-954)');
      // MusicBrainz torna: «Reintenta» porta la discografia.
      await pagina.unroute('**/musicbrainz.org/ws/2/artist/**'); c = await fallaMB(pagina, 0);
      await pagina.click('#full #veins [data-reintentavei]'); await pagina.waitForSelector('#full.obert #veins [data-triavei]', { timeout: 15000 });
      cal((await pagina.locator('#full #veins').innerText()).includes('Segons MusicBrainz'), '«Reintenta» no torna a buscar a MusicBrainz');
    } finally { fonts.actiu = false; await pagina.unroute('**/musicbrainz.org/ws/2/artist/**'); await pagina.unroute('**/itunes.apple.com/**'); }
  } },
  { nom: 'Info (ACT-857, ACT-929): sense tracklist; el context i la recepció de la Wikipedia en anglès per nom de secció, i les frases d\'Escolta', sintetic: true, async fes({ pagina, esperaDesat, fonts }) {
    fonts.actiu = true;
    fonts.wp.cerques['banc nou info'] = ['Banc Nou Info (album)'];
    fonts.wp.extractes['Banc Nou Info (album)'] = 'Banc Nou Info is the third studio album by Banc Nou.\n\n== Background ==\nIt was recorded in a lighthouse during one winter.\n\n=== Studio ===\nThe tapes were analogue.\n\n== Track listing ==\n1. Una\n2. Dues\n\n== Critical reception ==\nCritics called it a quiet triumph.\n\n== Personnel ==\nSomebody.';
    fonts.mb.cerquesRelease['Banc Nou Info'] = [{ id: 'rel-banc-nou', title: 'Banc Nou Info' }];
    fonts.mb.releases['rel-banc-nou'] = { date: '2021-03-01', 'label-info': [{ label: { name: 'Home Normal' }, 'catalog-number': 'HN9' }],
      media: [{ tracks: [{ title: 'Una pista', length: 300000 }, { title: 'Dues pistes', length: 240000 }] }] };
    try {
      const id = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
        let r; await A.canvia(db => { r = D.posaEnRotacio({ art: 'Banc Nou', tit: 'Banc Nou Info', min: 9, canal: 'amazon' })(db); }); return r.id; });
      await esperaDesat(); await reobre(pagina); await aFaristol(pagina, 'rot');
      await pagina.locator(`#reixa [data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert [data-info]');
      await pagina.click('#full [data-info]'); await pagina.waitForSelector('#full [data-buscainfo]');
      // Obra X (ACT-968 4): les frases d'Escolta, en català; abans esperava «You have».
    cal((await pagina.locator('#full .info-escolta').innerText()).includes('Has escoltat') || (await pagina.locator('#full .info-escolta').innerText()).includes('Encara no has escoltat'), 'les frases d\'Escolta, abans de buscar res');
      await pagina.click('#full [data-buscainfo]');
      await pagina.waitForSelector('#full .info-seccio', { timeout: 10000 }); await esperaDesat();
      const t = await pagina.locator('#full').innerText();
      cal(t.includes('third studio album') && t.includes('lighthouse') && t.includes('quiet triumph'), 'falta el resum, el context o la recepció: ' + t.slice(0, 400));
      cal(/background/i.test(t) && /critical reception/i.test(t), 'els noms de les seccions');
      cal(!t.includes('Dues pistes') && !t.includes('Personnel'), 'surt el tracklist o una secció que no toca');
      igual(await pagina.locator('#full .info-pistes').count(), 0, 'la llista de pistes');
      cal(t.includes('Home Normal'), 'el segell de MusicBrainz');
      const m = await pagina.evaluate(async id => { const A = await import('./js/arxiu.js?v=21');
        const al = A.estat.db.exec('SELECT album_id FROM edicio WHERE id = ' + id)[0].values[0][0];
        return A.estat.db.exec("SELECT valor FROM meta WHERE clau = 'info:A" + al + "'")[0]?.values[0][0] || null; }, id);
      const j = JSON.parse(m || 'null');
      cal(j?.wiki?.context?.text.includes('lighthouse') && j.wiki.recepcio?.nom === 'Critical reception', 'meta «info:A…» no porta el context i la recepció: ' + String(m).slice(0, 300));
      cal(j.wiki.resum.startsWith('Banc Nou Info is') && !j.wiki.resum.includes('=='), 'el resum és la introducció');
    } finally { fonts.actiu = false; }
  } },
  { nom: 'capçalera (ACT-956): artista, segell i disc amb la foto centrada i el fons difuminat; els botons de la foto no la trepitgen', sintetic: true, async fes({ pagina, fonts }) {
   try {
    const cap = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      const r = A.estat.db.exec("SELECT e.id, a.artista_id FROM edicio e JOIN album a ON a.id = e.album_id WHERE e.rotacio_actual = 1 LIMIT 1")[0].values[0];
      return { ed: r[0], aid: r[1] }; });
    fonts.actiu = true; fonts.caa['release/fals-retrat-ix'] = 'imatge';
    await pagina.evaluate(async aid => { const A = await import('./js/arxiu.js?v=21');
      await A.canvia(db => db.run("UPDATE artista SET retrat = 'release/fals-retrat-ix' WHERE id = ?", [aid])); }, cap.aid);
    await obreArtistaDelDisc(pagina, cap.ed, cap.aid);
    await pagina.waitForSelector('#s-artista .cap-fons img[src]', { timeout: 8000 }).catch(() => {});
    igual(await pagina.locator('#s-artista .cap-artista.centrada').count(), 1, 'la capçalera de l\'artista, centrada');
    if (process.argv.includes('--captures')) await pagina.screenshot({ path: 'proves/sortida/ix-artista.png' });
    const ar = await pagina.evaluate(() => { const f = document.querySelector('#s-artista .retrat-gran').getBoundingClientRect(), e = document.querySelector('#s-artista .cap-artista [data-estrella], #s-artista .cap-artista .estrella, #s-artista .cap-artista h1 + *')?.getBoundingClientRect(), w = innerWidth;
      const fons = document.querySelector('#s-artista .cap-fons img'), fs = fons ? getComputedStyle(fons) : null;
      return { centre: Math.abs((f.left + f.right) / 2 - w / 2), solapa: e ? !(e.top >= f.bottom || e.bottom <= f.top || e.left >= f.right || e.right <= f.left) : null, fons: !!fons, filtre: fs?.filter || '', op: fs?.opacity || '' }; });
    cal(ar.centre < 24, 'la foto de l\'artista no és centrada: ' + JSON.stringify(ar));
    cal(ar.solapa === false, 'el botó del costat trepitja la foto: ' + JSON.stringify(ar));
    cal(ar.fons && ar.filtre.includes('blur(38px)') && ar.filtre.includes('saturate(1.5)') && ar.op === '0.55', 'el fons difuminat: ' + JSON.stringify(ar));
    // La fitxa del disc.
    await obreDesDeTots(pagina, cap.ed);
    await pagina.waitForTimeout(300); if (process.argv.includes('--captures')) await pagina.screenshot({ path: 'proves/sortida/ix-disc.png' });
    const dc = await pagina.evaluate(() => { const c = document.querySelector('#full .fitxa-cap'), p = c.querySelector('.fitxa-portada').getBoundingClientRect(), i = c.querySelector('.info-i').getBoundingClientRect(), f = document.getElementById('full').getBoundingClientRect();
      return { centrada: c.classList.contains('centrada'), centre: Math.abs((p.left + p.right) / 2 - (f.left + f.right) / 2), solapa: !(i.top >= p.bottom || i.bottom <= p.top || i.left >= p.right || i.right <= p.left) }; });
    cal(dc.centrada && dc.centre < 24, 'la portada del disc no és centrada: ' + JSON.stringify(dc));
    cal(!dc.solapa, 'la «i» trepitja la portada: ' + JSON.stringify(dc));
    await tancaFull(pagina);
   } finally { fonts.actiu = false; }
  } },
];
