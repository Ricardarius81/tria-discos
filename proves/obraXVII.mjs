// Les comprovacions de l'obra XVII — un proper per àlies (ACT-1062, que canvia la (a) de l'ACT-1060) i els desplegables amb
// l'aspecte de l'app (ACT-1063). Fitxer propi (ACT-756).
// Camps: Artista.proper_titol de cada fitxa de la Persona, Artista.persona, Preferent.artista_id; cap de nou.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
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
const prem = (pagina, attr, val) => pagina.evaluate(([a, v]) => { const b = document.createElement('button'); b.dataset[a] = v; document.body.appendChild(b); b.click(); b.remove(); }, [attr, val]);
const proper = (consulta, id) => consulta('SELECT proper_titol AS p FROM artista WHERE id = ?', [id])[0].p;
const ids = consulta => {
  const id = n => consulta('SELECT id FROM artista WHERE nom_canonic = ?', [n])[0]?.id;
  return { a: id('Banc Skelton XVII'), b: id('Banc Cercles XVII'),
           pid: consulta("SELECT pr.id FROM preferent pr JOIN artista ar ON ar.id = pr.artista_id WHERE ar.nom_canonic = 'Banc Skelton XVII'")[0]?.id,
           ed: consulta("SELECT e.id FROM edicio e JOIN album al ON al.id = e.album_id WHERE al.titol = 'Cercle XVII'")[0]?.id };
};

export const OBRA_XVII = [
  { bloc: 'obra XVII: un proper per àlies (ACT-1062) i els desplegables amb l\'aspecte de l\'app (ACT-1063)',
    async prepara({ pagina, esperaDesat }) {
      await fes(pagina, `
        db.run("INSERT INTO artista (nom_canonic, persona) VALUES ('Banc Skelton XVII', 'Banc Músic XVII')"); const a = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO artista (nom_canonic, persona) VALUES ('Banc Cercles XVII', 'Banc Músic XVII')"); const b = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        D.afegeixPreferentId(a)(db);
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Cercle XVII', ?)", [b]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 40, 1, 'amazon', '[]')", [al]);`);
      await esperaDesat();
    } },
  { nom: 'un proper per àlies (ACT-1062): triar-ne un en una fitxa no esborra el de l\'altra; la fila del preferent diu el de la seva fitxa i «+1»; la pàgina els ensenya tots dos', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const k = ids(consulta); cal(k.a && k.b && k.pid && k.ed, 'el prepara no ha creat els artistes o el disc: ' + JSON.stringify(k));
    await fes(pagina, "PR.posaProper(arg, 'Proper Skelton XVII')(db);", k.a); await esperaDesat();
    await fes(pagina, "PR.posaProper(arg, 'Proper Cercle XVII')(db);", k.b); await esperaDesat();
    igual(proper(consulta, k.a), 'Proper Skelton XVII', 'el de la fitxa del preferent es queda (Artista.proper_titol)');
    igual(proper(consulta, k.b), 'Proper Cercle XVII', 'el de l\'altre àlies, a la seva fitxa');
    // «Ara estudies» mana sobre el proper a la fila: el disc de l'altre àlies surt de rotació mentre es mira, i hi torna.
    await fes(pagina, 'db.run("UPDATE edicio SET rotacio_actual = 0 WHERE id = ?", [arg]);', k.ed); await esperaDesat();
    await reobre(pagina); await aFaristol(pagina, 'pref');
    await pagina.evaluate(() => document.querySelector('[data-asub="pref"]')?.click());
    const fila = await pagina.locator(`[data-fila="${k.pid}"]`).first().innerText();
    cal(fila.includes('El proper: Proper Skelton XVII') && fila.includes('+1'), 'la fila del preferent: ' + JSON.stringify(fila));
    await prem(pagina, 'artista', String(k.pid)); await pagina.waitForSelector('#s-artista.activa', { timeout: 5000 });
    const t = await pagina.locator('#s-artista').innerText();
    cal(t.includes('El proper: Proper Skelton XVII') && t.includes('El proper: Proper Cercle XVII · Banc Cercles XVII'), 'la pàgina ha d\'ensenyar els dos propers: ' + JSON.stringify(t.slice(0, 400)));
    igual(await pagina.locator(`#s-artista [data-escproper="${k.a}"]`).count(), 1, '«Escoltar ara» del de Skelton');
    igual(await pagina.locator(`#s-artista [data-escproper="${k.b}"]`).count(), 1, '«Escoltar ara» del de l\'altre àlies');
    await fes(pagina, 'db.run("UPDATE edicio SET rotacio_actual = 1 WHERE id = ?", [arg]);', k.ed); await esperaDesat();
  } },
  { nom: 'sortir de rotació (ACT-1062 2): el bloc porta el proper del mateix àlies que el disc que surt; si no en té, el de l\'altre', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const k = ids(consulta);
    const surt = async () => {
      await reobre(pagina); await aFaristol(pagina, 'rot');
      await pagina.locator(`[data-fitxa="${k.ed}"]`).first().click(); await pagina.waitForSelector('#full.obert');
      await pagina.click('#full [data-treure]'); await pagina.waitForSelector('#full [data-punt]');
      await pagina.locator('#full [data-punt]').first().click();
      await pagina.waitForSelector('#full.obert .bloc-proper-sortida', { timeout: 5000 });
      const t = await pagina.locator('#full .bloc-proper-sortida').innerText();
      await tancaFull(pagina); await esperaDesat(); return t;
    };
    const t1 = await surt();
    cal(t1.includes('Proper Cercle XVII') && !t1.includes('Proper Skelton XVII'), 'amb tots dos, el del mateix àlies que el disc: ' + JSON.stringify(t1.slice(0, 300)));
    await fes(pagina, 'db.run("UPDATE edicio SET rotacio_actual = 1 WHERE id = ?", [arg]); PR.posaProper(' + k.b + ', null)(db);', k.ed); await esperaDesat();
    const t2 = await surt();
    cal(t2.includes('Proper Skelton XVII'), 'sense el del seu àlies, el de l\'altre: ' + JSON.stringify(t2.slice(0, 300)));
  } },
  { nom: '«Escriu-lo tu» (ACT-1062 3): els botons dels àlies de la Persona, amb el de la pàgina marcat; el títol es desa a l\'àlies triat', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const k = ids(consulta);
    await reobre(pagina);
    await prem(pagina, 'triaproper', String(k.a));
    await pagina.waitForSelector('#full [data-aliesproper]', { timeout: 5000 });
    igual(await pagina.locator('#full [data-aliesproper]').count(), 2, 'un botó per àlies');
    igual(await pagina.locator(`#full [data-aliesproper="${k.a}"].triat`).count(), 1, 'marcat, el de la pàgina');
    await pagina.waitForFunction(() => document.activeElement?.id === 'inProper', null, { timeout: 5000 });
    await pagina.click(`#full [data-aliesproper="${k.b}"]`);
    igual(await pagina.locator(`#full [data-aliesproper="${k.b}"].triat`).count(), 1, 'marcat, l\'àlies triat');
    await pagina.fill('#inProper', 'A Ma Cercle XVII');
    await pagina.click('#full [data-desaproper]'); await esperaDesat();
    igual(proper(consulta, k.b), 'A Ma Cercle XVII', 'desat a l\'àlies triat (Artista.proper_titol)');
    igual(proper(consulta, k.a), 'Proper Skelton XVII', 'el de la pàgina, sense tocar');
  } },
  { nom: 'desplegables (ACT-1063): en tocar-los s\'obre una llista de l\'app, no la del sistema; triar canvia el valor i avisa (change); un desplegable que neix després també es vesteix', sintetic: true, async fes({ pagina }) {
    await reobre(pagina); await aFaristol(pagina, 'pref');
    await pagina.evaluate(() => document.querySelector('[data-asub="pref"]')?.click());
    await pagina.waitForSelector('.despl:has(#ordrePref) .despl-toc', { state: 'attached', timeout: 5000 });
    await pagina.click('.despl:has(#ordrePref) .despl-toc');
    await pagina.waitForSelector('.despl-llista', { timeout: 3000 });
    igual(await pagina.locator('.despl-llista [role="option"]').count(), 6, 'les sis opcions de l\'ordre');
    await pagina.locator('.despl-llista [role="option"]', { hasText: 'A-Z' }).click();
    igual(await pagina.locator('.despl-llista').count(), 0, 'la llista es tanca en triar');
    igual(await pagina.inputValue('#ordrePref'), 'az', 'el valor del desplegable');
    igual(await pagina.evaluate(async () => (await import('./js/rajoles.js?v=1')).ordrePref()), 'az', 'l\'ordre desat (el change ha arribat)');
    await pagina.selectOption('#ordrePref', 'manual'); await pagina.waitForTimeout(150);
    const vestit = await pagina.evaluate(async () => {
      const s = document.createElement('select'); s.id = 'bancSelXVII'; s.innerHTML = '<option>u</option><option>dos</option>';
      document.body.appendChild(s); await new Promise(r => setTimeout(r, 300));
      const ok = s.dataset.vestit === '1' && !!s.parentElement.querySelector('.despl-toc'); s.parentElement.remove(); return ok;
    });
    cal(vestit, 'un desplegable que neix després no s\'ha vestit');
  } },
];
