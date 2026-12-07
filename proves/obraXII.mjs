// Les comprovacions de l'obra XII — (a) les portades per Bandcamp (la bústia) i iTunes (de respald), ACT-994; (b) la Info
// amb la via exacta, la comprovació de la introducció i «No és aquest article», ACT-995 A. Fitxer propi (ACT-756).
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
const IT_IMG = 'https://is1-ssl.mzstatic.com/image/thumb/Music/v4/ab/cd/ef/banc/source/100x100bb.jpg';
const IT_600 = 'https://is1-ssl.mzstatic.com/image/thumb/Music/v4/ab/cd/ef/banc/source/600x600bb.jpg';
const BC_IMG = 'https://f4.bcbits.com/img/a1234567890_10.jpg';
// iTunes fals: compta les crides i contesta els àlbums de `per` quan el terme porta la clau.
async function itunes(pagina, per) {
  const c = { n: 0 };
  await pagina.route('**/itunes.apple.com/**', route => { c.n++; const term = decodeURIComponent(new URL(route.request().url()).searchParams.get('term') || '');
    const k = Object.keys(per).find(k => term.includes(k)); return json(route, { resultCount: k ? per[k].length : 0, results: k ? per[k] : [] }); });
  return c;
}
const nouDisc = (pagina, { art, titol, rot = 0, portada = null, origen = null, app = 'amazon', release = null, compositors = null }) => pagina.evaluate(async x => {
  const A = await import('./js/arxiu.js?v=21'); let id = null;
  const r = await A.canvia(db => {
    db.run('INSERT INTO artista (nom_canonic) VALUES (?)', [x.art]); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
    db.run('INSERT INTO album (titol, artista_id, compositors) VALUES (?, ?, ?)', [x.titol, ar, x.compositors]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
    db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments, portada, portada_origen, release_mbid) VALUES (?, 40, ?, ?, '[]', ?, ?, ?)", [al, x.rot, x.app, x.portada, x.origen, x.release]);
    id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
  });
  return { ...r, id };
}, { art, titol, rot, portada, origen, app, release, compositors: compositors ? JSON.stringify(compositors) : null });
const valor = (pagina, sql, p = []) => pagina.evaluate(async ([sql, p]) => { const A = await import('./js/arxiu.js?v=21'); const r = A.estat.db.exec(sql, p); return r.length ? r[0].values[0] : null; }, [sql, p]);

export const OBRA_XII = [
  { bloc: 'obra XII a: les portades per Bandcamp i iTunes (ACT-994)' },
  { nom: 'portades XII (ACT-994 2): MusicBrainz no respon → la sonda la troba a iTunes, a 600 px, del mateix artista i títol; d\'un altre artista, res', sintetic: true, async fes({ pagina }) {
    await pagina.route('**/musicbrainz.org/ws/2/release-group/**', route => route.abort('failed'));
    const c = await itunes(pagina, { 'Banc Itunes': [
      { artistName: 'Un Altre', collectionName: 'Disc Respald', artworkUrl100: IT_IMG.replace('banc', 'altre'), releaseDate: '2001-01-01T00:00:00Z' },
      { artistName: 'Banc Itunes', collectionName: 'Disc Respald - EP', artworkUrl100: IT_IMG, releaseDate: '2010-01-01T00:00:00Z' }] });
    try {
      const r = await pagina.evaluate(async () => { const PT = await import('./js/portades.js?v=1');
        const bo = await PT.sondaPortadaAmbRespald({ art: 'Banc Itunes', titol: 'Disc Respald' });
        let altre = 'cap error'; try { altre = await PT.sondaPortadaAmbRespald({ art: 'Ningú', titol: 'Disc Respald' }); } catch (e) { altre = 'error: ' + e.message; }
        return { bo, altre }; });
      igual(r.bo, IT_600, 'la portada d\'iTunes');
      cal(/^error/.test(String(r.altre)), 'sense MusicBrainz i sense res a iTunes ha de tornar l\'error (la sonda no l\'apunta com a provat): ' + r.altre);
      cal(c.n >= 2, 'no s\'ha preguntat a iTunes');
    } finally { await pagina.unroute('**/musicbrainz.org/ws/2/release-group/**'); await pagina.unroute('**/itunes.apple.com/**'); }
  } },
  { nom: 'portades XII (ACT-994 2): MusicBrainz respon però no té portada → iTunes; i si MusicBrainz la té, iTunes ni es pregunta', sintetic: true, async fes({ pagina, fonts }) {
    let mb = [];
    await pagina.route('**/musicbrainz.org/ws/2/release-group/**', route => json(route, { 'release-groups': mb }));
    const c = await itunes(pagina, { 'Banc Sense': [{ artistName: 'Banc Sense', collectionName: 'Sense Portada', artworkUrl100: IT_IMG, releaseDate: '2010' }] });
    fonts.actiu = true; fonts.caa['release-group/rg-banc-amb'] = 'imatge';
    try {
      const r1 = await pagina.evaluate(async () => (await import('./js/portades.js?v=1')).sondaPortadaAmbRespald({ art: 'Banc Sense', titol: 'Sense Portada' }));
      igual(r1, IT_600, 'sense grup a MusicBrainz, la d\'iTunes');
      const abans = c.n;
      mb = [{ id: 'rg-banc-amb', title: 'Sense Portada', 'artist-credit': [{ name: 'Banc Sense' }], 'first-release-date': '2010' }];
      const r2 = await pagina.evaluate(async () => (await import('./js/portades.js?v=1')).sondaPortadaAmbRespald({ art: 'Banc Sense', titol: 'Sense Portada' }));
      igual(r2, 'release-group/rg-banc-amb', 'amb portada a MusicBrainz, la de MusicBrainz');
      igual(c.n, abans, 'crides a iTunes quan MusicBrainz ja la té');
    } finally { fonts.actiu = false; delete fonts.caa['release-group/rg-banc-amb']; await pagina.unroute('**/musicbrainz.org/ws/2/release-group/**'); await pagina.unroute('**/itunes.apple.com/**'); }
  } },
  { nom: 'portades XII (ACT-994 2): la sonda de l\'app fa servir el respald: un disc en rotació sense portada rep la d\'iTunes com a endevinada (Edició.portada_origen = sonda)', sintetic: true, async fes({ pagina }) {
    const r = await nouDisc(pagina, { art: 'Banc Sonda Itunes', titol: 'Disc De La Sonda', rot: 1 });
    cal(r.desat, 'no s\'ha desat: ' + r.motiu);
    await pagina.route('**/musicbrainz.org/ws/2/release-group/**', route => route.abort('failed'));
    await itunes(pagina, { 'Banc Sonda Itunes': [{ artistName: 'Banc Sonda Itunes', collectionName: 'Disc De La Sonda', artworkUrl100: IT_IMG, releaseDate: '2012' }] });
    try {
      await pagina.evaluate(() => { try { localStorage.removeItem('tria-sonda-provats-2'); } catch {} });
      await reobre(pagina);
      await espera(async () => (await valor(pagina, 'SELECT portada FROM edicio WHERE id = ?', [r.id]))?.[0] === IT_600, 'la sonda no ha posat la portada d\'iTunes', 45000);
      igual((await valor(pagina, 'SELECT portada_origen FROM edicio WHERE id = ?', [r.id]))[0], 'sonda', 'Edició.portada_origen de la d\'iTunes');
    } finally { await pagina.unroute('**/musicbrainz.org/ws/2/release-group/**'); await pagina.unroute('**/itunes.apple.com/**'); }
  } },
  { nom: 'portades XII (ACT-994 1): la portada que la tasca anota a la sisena columna del full de codis arriba a Edició.portada amb portada_origen = bandcamp; mai trepitja la triada', sintetic: true, async fes({ pagina, drive, esperaDesat }) {
    const troba = nom => [...drive.fitxers.values()].find(f => f.name === nom && !f.trashed);
    await espera(async () => !!troba('tria-discos-bustia-codis'), 'no hi ha el full de codis');
    const a = await nouDisc(pagina, { art: 'Banc Bandcamp', titol: 'Disc Amb Imatge', app: 'bandcamp' });
    const b = await nouDisc(pagina, { art: 'Banc Bandcamp', titol: 'Disc Triat', app: 'bandcamp', portada: 'release-group/rg-triada', origen: 'triada' });
    cal(a.desat && b.desat, 'no s\'han desat els discos');
    await esperaDesat();
    const full = troba('tria-discos-bustia-codis');
    full.bytes = Buffer.concat([full.bytes, Buffer.from(`E${a.id},1112223,2026-12-07T02:40:00Z,https://banc.bandcamp.com/album/amb-imatge,,${BC_IMG}\nE${b.id},4445556,2026-12-07T02:40:00Z,https://banc.bandcamp.com/album/triat,Banc Segell,${BC_IMG.replace('1234567890', '999')}\n`)]);
    await reobre(pagina);
    await espera(async () => (await valor(pagina, 'SELECT portada FROM edicio WHERE id = ?', [a.id]))?.[0] === BC_IMG, 'la portada de Bandcamp no ha arribat a Edició.portada', 15000);
    igual((await valor(pagina, 'SELECT portada_origen FROM edicio WHERE id = ?', [a.id]))[0], 'bandcamp', 'Edició.portada_origen');
    igual((await valor(pagina, 'SELECT codi_bandcamp FROM edicio WHERE id = ?', [a.id]))[0], '1112223', 'el codi arriba igual');
    const t = await valor(pagina, 'SELECT portada, portada_origen FROM edicio WHERE id = ?', [b.id]);
    igual(JSON.stringify(t), JSON.stringify(['release-group/rg-triada', 'triada']), 'la portada triada per Ricard');
    await esperaDesat();
  } },
  { nom: 'portades XII (ACT-994 1): cada edició la rep una vegada (meta bcportada); si Ricard la treu no torna, i una segona passada sense res de nou no escriu', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async img => {
      const A = await import('./js/arxiu.js?v=21'), PT = await import('./js/portades.js?v=1'), D = await import('./js/dades.js?v=25');
      const db = A.estat.db;
      db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Una Vegada')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      db.run("INSERT INTO album (titol, artista_id) VALUES ('Una Vegada', ?)", [ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, emparellaments, portada, portada_origen) VALUES (?, 30, 0, '[]', 'release-group/rg-sonda', 'sonda')", [al]);
      const id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      const files_ = [{ clau: 'E' + id, codi: '1', portada: img }, { clau: 'P1', codi: '2', portada: img }, { clau: 'E' + id + '9', codi: '3', portada: 'https://exemple.com/x.jpg' }];
      const n1 = PT.aplicaPortadesBC(files_)(db);
      const p1 = db.exec('SELECT portada, portada_origen FROM edicio WHERE id = ?', [id])[0].values[0];
      D.rebutjaPortada(id)(db);
      const canvis = db.exec('SELECT total_changes()')[0].values[0][0];
      const n2 = PT.aplicaPortadesBC(files_)(db);
      const canvis2 = db.exec('SELECT total_changes()')[0].values[0][0];
      const p2 = db.exec('SELECT portada, portada_origen FROM edicio WHERE id = ?', [id])[0].values[0];
      const m = db.exec('SELECT valor FROM meta WHERE clau = ?', ['bcportada:E' + id])[0]?.values[0][0];
      // la treu de l'arxiu de la prova: no és res que hagi de quedar
      db.run('DELETE FROM meta WHERE clau = ?', ['bcportada:E' + id]); db.run('DELETE FROM edicio WHERE id = ?', [id]); db.run('DELETE FROM album WHERE id = ?', [al]); db.run('DELETE FROM artista WHERE id = ?', [ar]);
      return { n1, p1, n2, p2, m, escrit: canvis2 - canvis };
    }, BC_IMG);
    igual(r.n1, 1, 'portades posades la primera vegada (només la clau E amb imatge de bcbits)');
    igual(JSON.stringify(r.p1), JSON.stringify([BC_IMG, 'bandcamp']), 'la de Bandcamp substitueix l\'endevinada');
    igual(r.m, BC_IMG, 'meta bcportada');
    igual(r.n2, 0, 'portades posades la segona vegada, després de «Treu-la»');
    igual(JSON.stringify(r.p2), JSON.stringify([null, 'rebutjada']), 'la que Ricard ha tret es queda treta');
    igual(r.escrit, 0, 'files escrites en una passada sense res de nou');
  } },

  { bloc: 'obra XII b: la Info, via exacta i comprovació (ACT-995 A)' },
  { nom: 'Info XII (ACT-995 A 1): amb l\'edició de les escoltes, de MusicBrainz a Wikidata i a l\'article en anglès, sense cercar', sintetic: true, async fes({ pagina }) {
    const c = { cerca: 0 };
    await pagina.route('**/musicbrainz.org/ws/2/**', route => { const u = new URL(route.request().url());
      if (u.pathname === '/ws/2/release/rel-banc-exacte') return json(route, { id: 'rel-banc-exacte', title: 'Unmasked', date: '2019', 'release-group': { id: 'rg-banc-exacte' }, media: [] });
      if (u.pathname === '/ws/2/release-group/rg-banc-exacte') return json(route, { relations: [{ type: 'wikidata', url: { resource: 'https://www.wikidata.org/wiki/Q900001' } }] });
      return route.abort('failed'); });
    await pagina.route('**/www.wikidata.org/**', route => json(route, { entities: { Q900001: { sitelinks: { enwiki: { title: 'Unmasked (James Murray album)' } } } } }));
    await pagina.route('**/en.wikipedia.org/w/api.php**', route => { const q = new URL(route.request().url()).searchParams;
      if (q.get('list') === 'search') { c.cerca++; return json(route, { query: { search: [{ title: 'Unmasked (Kiss album)' }] } }); }
      const t = q.get('titles'); return json(route, { query: { pages: [{ title: t, extract: t.includes('Murray') ? 'Unmasked is an album by James Murray.' : 'Unmasked is an album by Kiss.' }] } }); });
    try {
      const r = await pagina.evaluate(async () => (await import('./js/info.js?v=2')).busca({ art: 'James Murray', titol: 'Unmasked', release: 'rel-banc-exacte' }));
      igual(r.wiki?.titol, 'Unmasked (James Murray album)', 'l\'article de la via exacta');
      igual(r.wiki?.via, 'exacta', 'la via');
      igual(c.cerca, 0, 'cerques a la Wikipedia amb la via exacta');
    } finally { await pagina.unroute('**/musicbrainz.org/ws/2/**'); await pagina.unroute('**/www.wikidata.org/**'); await pagina.unroute('**/en.wikipedia.org/w/api.php**'); }
  } },
  { nom: 'Info XII (ACT-995 A 2): sense via exacta, la introducció ha de nomenar l\'artista (o el compositor a la clàssica); si cap dels que surten no ho fa, «no l\'he trobada»', sintetic: true, async fes({ pagina }) {
    await pagina.route('**/musicbrainz.org/ws/2/**', route => route.abort('failed'));
    const intro = { 'Unmasked (Kiss album)': 'Unmasked is the eighth studio album by Kiss.', 'Unmasked (album)': 'Unmasked is a 2019 album by the ambient composer James Murray.',
      'The 6 String Quartets': 'The six string quartets by Béla Bartók are among his finest works.', 'Wish You Were Here': 'Wish You Were Here is an album by Pink Floyd.' };
    await pagina.route('**/en.wikipedia.org/w/api.php**', route => { const q = new URL(route.request().url()).searchParams;
      if (q.get('list') === 'search') { const s = q.get('srsearch');
        return json(route, { query: { search: (s.includes('Unmasked') ? ['Unmasked (Kiss album)', 'Unmasked (album)'] : s.includes('Quartets') ? ['The 6 String Quartets'] : ['Wish You Were Here']).map(title => ({ title })) } }); }
      const t = q.get('titles'); return json(route, { query: { pages: [{ title: t, extract: intro[t] }] } }); });
    try {
      const r = await pagina.evaluate(async () => { const I = await import('./js/info.js?v=2');
        return { murray: await I.busca({ art: 'James Murray', titol: 'Unmasked' }),
                 bartok: await I.busca({ art: 'Keller Quartet', titol: 'The 6 String Quartets', compositors: ['Béla Bartók'] }),
                 cap: await I.busca({ art: 'Banc Ningú', titol: 'Wish You Were Here' }) }; });
      igual(r.murray.wiki?.titol, 'Unmasked (album)', 'el de James Murray, no el de Kiss que surt primer');
      igual(r.bartok.wiki?.titol, 'The 6 String Quartets', 'el de la clàssica, pel compositor');
      igual(r.cap.wiki, null, 'cap article quan la introducció no nomena l\'artista');
      igual(r.cap.noTrobada, true, 'noTrobada');
      igual(JSON.stringify(r.cap.candidats), JSON.stringify(['Wish You Were Here']), 'els resultats es guarden per triar');
    } finally { await pagina.unroute('**/musicbrainz.org/ws/2/**'); await pagina.unroute('**/en.wikipedia.org/w/api.php**'); }
  } },
  { nom: 'Info XII (ACT-995 A 3): «No és aquest article» ensenya els 5 resultats; la tria es desa a meta info:A i «Torna-la a buscar» no torna a cercar', sintetic: true, async fes({ pagina, esperaDesat }) {
    const d = await nouDisc(pagina, { art: 'Banc Info Tria', titol: 'Disc Triable', rot: 1 });
    cal(d.desat, 'no s\'ha desat: ' + d.motiu);
    const c = { cerca: 0 };
    const titols = ['Disc Triable (song)', 'Disc Triable (Banc album)', 'Triable', 'Disc', 'Banc'];
    await pagina.route('**/musicbrainz.org/ws/2/**', route => route.abort('failed'));
    await pagina.route('**/en.wikipedia.org/w/api.php**', route => { const q = new URL(route.request().url()).searchParams;
      if (q.get('list') === 'search') { c.cerca++; return json(route, { query: { search: titols.map(title => ({ title })) } }); }
      const t = q.get('titles'); return json(route, { query: { pages: [{ title: t, extract: `${t} is something else.` }] } }); });
    try {
      await reobre(pagina);
      // la Info, com la obre el botó «i» de la fitxa (data-info)
      await pagina.evaluate(id => { const b = document.createElement('button'); b.dataset.info = id; document.body.appendChild(b); b.click(); b.remove(); }, d.id);
      await pagina.waitForSelector('#full [data-buscainfo]', { timeout: 8000 });
      await pagina.click(`#full [data-buscainfo="${d.id}"]`);
      await espera(async () => (await pagina.locator('#full #infoNoTrobada').count()) > 0, 'la Info no diu «No l\'he trobada»', 15000);
      await pagina.click(`#full [data-infonoes="${d.id}"]`);
      await pagina.waitForSelector('#infoTria [data-infotria]', { timeout: 8000 });
      igual(await pagina.locator('#infoTria [data-infotria]').count(), 5, 'resultats per triar');
      await pagina.click('#infoTria [data-infotria="1"]');
      await espera(async () => (await pagina.locator('#full .info-wiki').count()) > 0, 'la tria no ha pintat l\'article', 10000);
      await esperaDesat();
      const m = JSON.parse((await valor(pagina, 'SELECT valor FROM meta WHERE clau = (SELECT \'info:A\' || album_id FROM edicio WHERE id = ?)', [d.id]))[0]);
      igual(m.triat, 'Disc Triable (Banc album)', 'meta info:A, triat');
      igual(m.wiki?.titol, 'Disc Triable (Banc album)', 'meta info:A, l\'article');
      const abans = c.cerca;
      await pagina.click(`#full [data-buscainfo="${d.id}"]`);
      await espera(async () => !(await pagina.locator('#full [data-buscainfo][disabled]').count()), 'la cerca no acaba', 10000);
      await esperaDesat();
      igual(c.cerca, abans, 'cerques a la Wikipedia en tornar-la a buscar després de triar');
      igual(JSON.parse((await valor(pagina, 'SELECT valor FROM meta WHERE clau = (SELECT \'info:A\' || album_id FROM edicio WHERE id = ?)', [d.id]))[0]).wiki?.titol, 'Disc Triable (Banc album)', 'l\'article després de tornar-la a buscar');
    } finally { await pagina.unroute('**/musicbrainz.org/ws/2/**'); await pagina.unroute('**/en.wikipedia.org/w/api.php**');
      await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); }); }
  } },
];
