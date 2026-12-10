// Les comprovacions de l'obra XVI — un sol abast del preferent (ACT-1057, ACT-1058) i «Cap d'aquests» a la fila de l'últim
// article (ACT-1056 2). Fitxer propi (ACT-756). Cas de The Inward Circles: dues fitxes amb la mateixa Persona, una de preferent,
// i una col·laboració on és membre.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const espera = async (cond, msg, max = 10000) => { const t = Date.now(); while (!(await cond())) { if (Date.now() - t > max) throw new Error(msg); await new Promise(r => setTimeout(r, 150)); } };
const tancaFull = pagina => pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
const fes = (pagina, codi, arg) => pagina.evaluate(async ([codi, arg]) => {
  const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), PR = await import('./js/proper.js?v=1');
  let r; await A.canvia(db => { r = new Function('D', 'PR', 'db', 'arg', codi)(D, PR, db, arg); }); return r; }, [codi, arg]);
const reobre = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
};
const aFaristol = async (pagina, sub) => {
  await tancaFull(pagina);
  await pagina.evaluate(s => { document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector(`[data-sub="${s}"]`)?.click(); }, sub);
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
};
const json = (route, o) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(o) });
const grup = (id, title, data) => ({ id, title, 'first-release-date': data, 'primary-type': 'Album', 'secondary-types': [] });
const ids = consulta => {
  const id = n => consulta('SELECT id FROM artista WHERE nom_canonic = ?', [n])[0]?.id;
  return { a: id('Banc Skelton XVI'), b: id('Banc Cercles XVI'), c: id('Banc Skelton i Amic XVI'),
           ed: consulta("SELECT e.id FROM edicio e JOIN album al ON al.id = e.album_id WHERE al.titol = 'Cercle XVI'")[0]?.id };
};

export const OBRA_XVI = [
  { bloc: 'obra XVI: un sol abast del preferent (ACT-1057, ACT-1058) i «Cap d\'aquests» a la fila de l\'últim article (ACT-1056)',
    async prepara({ pagina, esperaDesat }) {
      await fes(pagina, `
        db.run("INSERT INTO artista (nom_canonic, persona) VALUES ('Banc Skelton XVI', 'Banc Músic XVI')"); const a = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO artista (nom_canonic, persona) VALUES ('Banc Cercles XVI', 'Banc Músic XVI')"); const b = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO artista (nom_canonic, membres) VALUES ('Banc Skelton i Amic XVI', ?)", [JSON.stringify([a])]); const c = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        D.afegeixPreferentId(a)(db);
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Cercle XVI', ?)", [b]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 40, 1, 'amazon', '[]')", [al]);
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Amics XVI', ?)", [c]); const al2 = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 50, 0, 'amazon', '[]')", [al2]);`);
      await esperaDesat();
    } },
  { nom: 'abast (ACT-1058): la fitxa, les que comparteixen Persona i les col·laboracions; el preferent, la fila «Ara estudies», la pàgina de l\'artista i el bloc de sortida el fan servir', sintetic: true, async fes({ pagina, consulta }) {
    const k = ids(consulta); cal(k.a && k.b && k.c && k.ed, 'el prepara no ha creat els artistes o el disc: ' + JSON.stringify(k));
    const r = await pagina.evaluate(async k => {
      const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), PR = await import('./js/proper.js?v=1'),
            FX = await import('./js/fitxa.js?v=1'), RA = await import('./js/artista.js?v=1'), AB = await import('./js/abast.js?v=1');
      const db = A.estat.db, p = D.preferents(db).find(x => x.artista_id === k.a);
      return { abast: AB.abast(db, k.a).sort(), deB: AB.abast(db, k.b).sort(), rot: p?.rot?.id ?? null,
               n: RA.artista(db, k.a)?.n, tots: RA.edicionsDeLArtista(db, k.a).includes(k.ed),
               bloc: PR.portaBlocProper(db, k.b), prefB: FX.preferentDe(db, k.b), prefC: FX.preferentDe(db, k.c), pid: p?.id,
               daurat: [...D.artistesPreferents(db)].includes(k.c), nomPref: AB.preferentDelAbast(db, k.b)?.nom };
    }, k);
    igual(JSON.stringify(r.abast), JSON.stringify([k.a, k.b, k.c].sort()), 'l\'abast del preferent (Artista.persona, Artista.membres)');
    cal(r.deB.includes(k.a) && r.deB.includes(k.b), 'l\'abast de l\'altra fitxa de la mateixa Persona: ' + JSON.stringify(r.deB));
    igual(r.rot, k.ed, '«Ara estudies» del preferent: el disc de l\'altra fitxa de la Persona');
    igual(r.n, 2, 'la pàgina de l\'artista compta els discos de tot l\'abast');
    cal(r.tots, '«Tots els seus discos» no porta el disc de l\'altra fitxa');
    cal(r.bloc, 'en sortir de rotació un disc de l\'altra fitxa, el bloc «El proper» no surt (portaBlocProper)');
    igual(r.prefB, r.pid, 'el preferent de l\'altra fitxa de la Persona');
    igual(r.prefC, r.pid, 'el preferent de la col·laboració');
    cal(r.daurat, 'el disc de la col·laboració no surt daurat');
    igual(r.nomPref, 'Banc Skelton XVI', 'el nom del preferent de l\'abast');
  } },
  { nom: 'el proper (ACT-1058 2): es desa a la fitxa del seu projecte i la fila del preferent el llegeix per l\'abast, amb el nom bo per al ▶', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const k = ids(consulta);
    await fes(pagina, "PR.posaProper(arg, 'Proper Cercle XVI')(db);", k.b); await esperaDesat();
    const r = await pagina.evaluate(async k => {
      const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      const p = D.preferents(A.estat.db).find(x => x.artista_id === k.a); return { t: p?.proper_titol, art: p?.proper_art, aid: p?.proper_aid };
    }, k);
    igual(r.t, 'Proper Cercle XVI', 'el proper a la fila del preferent');
    igual(r.art, 'Banc Cercles XVI', 'l\'artista amb què el ▶ busca el proper');
    igual(r.aid, k.b, 'la fitxa on viu el proper (Artista.proper_titol)');
    await fes(pagina, 'PR.posaProper(arg, null)(db);', k.b); await esperaDesat();
  } },
  { nom: 'sortir de rotació (ACT-1058 B): un disc de l\'altra fitxa de la Persona porta el bloc «El proper de» amb el nom del preferent', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const k = ids(consulta);
    await reobre(pagina); await aFaristol(pagina, 'rot');
    await pagina.locator(`[data-fitxa="${k.ed}"]`).first().click(); await pagina.waitForSelector('#full.obert');
    await pagina.click('#full [data-treure]'); await pagina.waitForSelector('#full [data-punt]');
    await pagina.locator('#full [data-punt]').first().click();
    await pagina.waitForSelector('#full.obert .bloc-proper-sortida', { timeout: 5000 });
    const t = await pagina.locator('#full .bloc-proper-sortida').innerText();
    cal(t.includes('El proper de Banc Skelton XVI'), 'el bloc no porta el nom del preferent: ' + JSON.stringify(t.slice(0, 200)));
    igual(await pagina.locator(`#full .bloc-proper-sortida [data-properde="${k.a}"]`).count(), 1, '«Tria el proper» obre el del preferent');
    await tancaFull(pagina); await esperaDesat();
    igual(consulta('SELECT rotacio_actual AS r FROM edicio WHERE id = ?', [k.ed])[0].r, 0, 'la sortida feta (Edició.rotacio_actual)');
  } },
  { nom: '«El proper de X» (ACT-1058 1): junta la discografia de cada fitxa de la Persona, amb el projecte a cada títol; triar-ne un de l\'altre projecte el desa a la seva fitxa', sintetic: true, async fes({ pagina, consulta, esperaDesat, fonts }) {
    const k = ids(consulta);
    fonts.actiu = true;
    fonts.mb.artistes['Banc Skelton XVI'] = [{ id: 'mb-sk16', name: 'Banc Skelton XVI', disambiguation: '' }];
    fonts.mb.artistes['Banc Cercles XVI'] = [{ id: 'mb-ce16', name: 'Banc Cercles XVI', disambiguation: '' }];
    fonts.mb.grups['mb-sk16'] = [grup('sk1', 'Landings XVI', '2009-01-01'), grup('sk2', 'Verses XVI', '2012-01-01')];
    fonts.mb.grups['mb-ce16'] = [grup('ce1', 'Delirious XVI', '2010-06-01')];
    try {
      await reobre(pagina);
      await pagina.evaluate(a => { const b = document.createElement('button'); b.dataset.properde = a; document.body.appendChild(b); b.click(); b.remove(); }, k.a);
      await espera(async () => (await pagina.locator('#full #veins [data-triavei]').count()) === 3, 'la discografia junta havia de tenir 3 discos i en té ' + await pagina.locator('#full #veins [data-triavei]').count(), 20000);
      const txt = await pagina.locator('#full #veins').innerText();
      cal(txt.includes('Banc Cercles XVI') && txt.includes('Banc Skelton XVI'), 'cada títol ha de dir el seu projecte: ' + JSON.stringify(txt.slice(0, 400)));
      const titols = await pagina.locator('#full #veins [data-triavei]').allInnerTexts();
      cal(titols[1].startsWith('Delirious XVI'), 'per data, Delirious (2010) va entre Landings (2009) i Verses (2012): ' + JSON.stringify(titols));
      await pagina.locator('#full #veins [data-triavei]').nth(1).click(); await esperaDesat();
      igual(consulta('SELECT proper_titol AS p FROM artista WHERE id = ?', [k.b])[0].p, 'Delirious XVI', 'el proper, a la fitxa del seu projecte');
      igual(consulta('SELECT proper_titol AS p FROM artista WHERE id = ?', [k.a])[0].p, null, 'la fitxa del preferent no s\'ha tocat');
    } finally { fonts.actiu = false; await tancaFull(pagina); }
  } },
  { nom: '«Cap d\'aquests» (ACT-1056 2): a la mateixa fila que l\'últim article quan hi caben tots dos', sintetic: true, async fes({ pagina }) {
    const d = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'); let id = null;
      const r = await A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Cap XVI')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Disc Cap XVI', ?)", [ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 40, 1, 'amazon', '[]')", [al]);
        id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      });
      return { ...r, id };
    });
    cal(d.desat, 'no s\'ha desat: ' + d.motiu);
    const titols = ['Disc Cap XVI (song)', 'Disc Cap XVI (film)', 'Cap', 'Disc', 'Celer (group)'];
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
      const r = await pagina.evaluate(() => { const c = document.querySelector('#infoTria [data-infocap]'), l = [...document.querySelectorAll('#infoTria [data-infotria]')];
        const u = l[l.length - 1].getBoundingClientRect(), p = l[l.length - 2].getBoundingClientRect(), cc = c.getBoundingClientRect();
        return { ultim: l[l.length - 1].innerText.trim(), uTop: u.top, cTop: cc.top, pTop: p.top, cDreta: cc.left >= u.right - 1, pAmple: p.width, uAmple: u.width + cc.width };
      });
      igual(r.ultim, 'Celer (group)', 'l\'últim article');
      cal(Math.abs(r.uTop - r.cTop) <= 2, `«Cap d'aquests» no és a la fila de l'últim article: ${r.cTop} i ${r.uTop}`);
      cal(r.cDreta, '«Cap d\'aquests» ha d\'anar a la dreta de l\'últim article');
      cal(r.pTop < r.uTop - 2, 'els altres articles han de seguir un per fila');
    } finally { await pagina.unroute('**/musicbrainz.org/ws/2/**'); await pagina.unroute('**/en.wikipedia.org/w/api.php**'); await pagina.evaluate(() => document.querySelector('#fons')?.click()); }
  } },
];
