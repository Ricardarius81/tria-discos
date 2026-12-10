// Les comprovacions de l'obra XVI b — la pàgina de l'artista llegeix el proper per l'abast (feedback de Ricard del 10/12,
// sobre l'ACT-1058 2: el proper de Richard Skelton desat a la fitxa de The Inward Circles sortia a la fila del preferent i no a
// la seva pàgina, que encara deia «L'últim que ha sonat»), i un sol proper per Persona: triar-ne un en una fitxa esborra el de
// les altres fitxes de la mateixa Persona, com promet la fulla («Substitueix X»). Fitxer propi (ACT-756).
// Camps: Artista.proper_titol, Artista.persona, Preferent.artista_id. Cap de nou.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const fes = (pagina, codi, arg) => pagina.evaluate(async ([codi, arg]) => {
  const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), PR = await import('./js/proper.js?v=1');
  let r; await A.canvia(db => { r = new Function('D', 'PR', 'db', 'arg', codi)(D, PR, db, arg); }); return r; }, [codi, arg]);
const reobre = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
};
const ids = consulta => {
  const id = n => consulta('SELECT id FROM artista WHERE nom_canonic = ?', [n])[0]?.id;
  return { a: id('Banc Skelton XVIb'), b: id('Banc Cercles XVIb'),
           pid: consulta("SELECT pr.id FROM preferent pr JOIN artista ar ON ar.id = pr.artista_id WHERE ar.nom_canonic = 'Banc Skelton XVIb'")[0]?.id };
};
const obrePagina = async (pagina, pid) => {
  await pagina.evaluate(p => { const b = document.createElement('button'); b.dataset.artista = p; document.body.appendChild(b); b.click(); b.remove(); }, pid);
  await pagina.waitForSelector('#s-artista.activa', { timeout: 5000 });
};

export const OBRA_XVI_B = [
  { bloc: 'obra XVI b: la pàgina de l\'artista llegeix el proper per l\'abast, i un sol proper per Persona (ACT-1058 2)',
    async prepara({ pagina, esperaDesat }) {
      await fes(pagina, `
        db.run("INSERT INTO artista (nom_canonic, persona) VALUES ('Banc Skelton XVIb', 'Banc Músic XVIb')"); const a = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO artista (nom_canonic, persona) VALUES ('Banc Cercles XVIb', 'Banc Músic XVIb')"); const b = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        D.afegeixPreferentId(a)(db);
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Sonat XVIb', ?)", [a]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 40, 0, 'amazon', '[]')", [al]);`);
      await esperaDesat();
    } },
  { nom: 'pàgina de l\'artista (ACT-1058 2): el proper desat a l\'altra fitxa de la Persona surt a la pàgina del preferent, amb el seu projecte, «Escoltar ara» i «Treu-lo» de la fitxa on viu', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const k = ids(consulta); cal(k.a && k.b && k.pid, 'el prepara no ha creat els artistes: ' + JSON.stringify(k));
    await fes(pagina, "PR.posaProper(arg, 'Proper Cercle XVIb')(db);", k.b); await esperaDesat();
    await reobre(pagina); await obrePagina(pagina, k.pid);
    const t = await pagina.locator('#s-artista').innerText();
    cal(t.includes('El proper: Proper Cercle XVIb'), 'la pàgina del preferent no diu el proper: ' + JSON.stringify(t.slice(0, 300)));
    cal(t.includes('Banc Cercles XVIb'), 'la pàgina ha de dir de quin projecte és el proper: ' + JSON.stringify(t.slice(0, 300)));
    cal(!t.includes('L\'últim que ha sonat') && !t.includes('Encara no ha sonat res'), 'amb proper, la marca de l\'últim que ha sonat no surt');
    igual(await pagina.locator(`#s-artista [data-escproper="${k.b}"]`).count(), 1, '«Escoltar ara» busca el proper amb la fitxa on viu');
    igual(await pagina.locator(`#s-artista [data-properde="${k.a}"]`).count(), 1, '«Canvia\'l» obre «El proper de» del preferent');
    await pagina.click(`#s-artista [data-treuproper="${k.b}"]`); await esperaDesat();
    igual(consulta('SELECT proper_titol AS p FROM artista WHERE id = ?', [k.b])[0].p, null, '«Treu-lo» esborra el proper de la fitxa on viu (Artista.proper_titol)');
  } },
  // ACT-1062 (obra XVII) canvia la (a) de l'ACT-1060: un proper per àlies. Aquesta comprovació mirava que s'esborrés el de
  // l'altra fitxa; ara mira el contrari, i la fila diu el de la fitxa del preferent (el seu primer).
  { nom: 'un proper per àlies (ACT-1062): triar-ne un en una fitxa no esborra el de les altres fitxes de la mateixa Persona (Artista.proper_titol)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const k = ids(consulta);
    await fes(pagina, "PR.posaProper(arg, 'Vell Skelton XVIb')(db);", k.a); await esperaDesat();
    await fes(pagina, "PR.posaProper(arg, 'Nou Cercle XVIb')(db);", k.b); await esperaDesat();
    igual(consulta('SELECT proper_titol AS p FROM artista WHERE id = ?', [k.b])[0].p, 'Nou Cercle XVIb', 'el nou, a la fitxa del seu projecte');
    igual(consulta('SELECT proper_titol AS p FROM artista WHERE id = ?', [k.a])[0].p, 'Vell Skelton XVIb', 'el de l\'altra fitxa de la Persona, sense tocar');
    const fila = await pagina.evaluate(async a => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      return D.preferents(A.estat.db).find(x => x.artista_id === a)?.proper_titol; }, k.a);
    igual(fila, 'Vell Skelton XVIb', 'la fila del preferent diu el de la seva fitxa');
    await fes(pagina, 'PR.posaProper(arg, null)(db);', k.b); await fes(pagina, 'PR.posaProper(arg, null)(db);', k.a); await esperaDesat();
  } },
];
