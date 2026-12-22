// Les comprovacions de l'obra X — estructura 18: els contextos dels últims 14 dies, la pregunta d'atenció que desapareix
// («Estudi cant» context propi), les frases d'Escolta en català i la guarda contra versions velles (ACT-968 4, ACT-970,
// ACT-971, ACT-972). Fitxer propi (ACT-756).
import { MIGRACIONS } from '../js/esquema.js';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const reobre = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
};
// Un canvi a l'arxiu des de la pàgina, amb els mòduls de la màquina.
const fes = (pagina, codi, arg) => pagina.evaluate(async ([codi, arg]) => {
  const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=15'), INF = await import('./js/info.js?v=2');
  let r; await A.canvia(db => { r = new Function('E', 'INF', 'db', 'arg', codi)(E, INF, db, arg); }); return r; }, [codi, arg]);
const llegeix = (pagina, codi, arg) => pagina.evaluate(async ([codi, arg]) => {
  const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=15'), INF = await import('./js/info.js?v=2');
  return new Function('E', 'INF', 'db', 'arg', codi)(E, INF, A.estat.db, arg); }, [codi, arg]);
const fa = dies => new Date(Date.now() - dies * 864e5).toISOString();
// Tornar a primer pla (com el test «primer pla»): si el Drive ha canviat, la màquina torna a obrir l'arxiu.
const primerPla = pagina => pagina.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const versioNova = pagina => pagina.waitForFunction(() => /versió nova de l'app/.test(document.getElementById('entradaTxt')?.textContent || ''), null, { timeout: 10000 });
// Esperar a la pàgina sense waitForFunction asíncron (H1, ACT-754): es pregunta en un bucle des del node.
const arxiuObert = async (pagina, vol = true) => { for (let i = 0; i < 50; i++) {
  if (await pagina.evaluate(async () => !!(await import('./js/arxiu.js?v=21')).estat.db) === vol) return; await pagina.waitForTimeout(200); }
  throw new Error(vol ? 'l\'arxiu no s\'ha tornat a obrir' : 'l\'arxiu continua obert'); };
// L'arxiu del Drive fals, tocat «des d'un altre dispositiu».
const tocaDrive = (drive, arxiuDrive, sql) => {
  const f = drive.per('la-meva-discoteca.sqlite'), d = arxiuDrive();
  // Buffer: el Drive fals el serveix amb route.fulfill, que no accepta un Uint8Array (la connexió es quedava penjada).
  try { d.exec(sql); f.bytes = Buffer.from(d.export()); f.modifiedTime = drive.hora(); } finally { d.close(); }
  return f;
};

export const OBRA_X = [
  { bloc: 'obra X: estructura 18, els contextos dels últims 14 dies, sense pregunta d\'atenció i les frases en català (ACT-968, ACT-971, ACT-972)' },
  { nom: 'estructura 18 (ACT-972): en migrar, «A casa» + Estudi cant passa al context Estudi cant, a scrobble i a escolta', sintetic: true, async fes({ pagina, consulta }) {
    cal(consulta('PRAGMA user_version')[0].user_version >= 18, 'estructura de l\'arxiu del Drive, 18 o més');
    const r = await pagina.evaluate(async () => { const { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }); const d = new SQL.Database();
      MIGRACIONS.slice(0, 17).forEach((m, i) => { d.exec(m); d.exec(`PRAGMA user_version = ${i + 1}`); });
      d.run("INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio) VALUES ('c', '2026-11-01T10:00:00Z', 'a', 'p', 'x', 1000, 'm1', 'resolt', 'A casa', 'Estudi cant'), ('c', '2026-11-01T11:00:00Z', 'a', 'q', 'x', 1000, 'm2', 'resolt', 'A casa', 'Efectes plens')");
      d.run("INSERT INTO escolta (edicio_id, data_hora, context, atencio, completitud, origen) VALUES (1, '2026-11-01T10:00:00Z', 'A casa', 'Estudi cant', 1, 'a mà'), (1, '2026-11-01T11:00:00Z', 'A casa', 'Efectes plens', 1, 'a mà')");
      d.exec(MIGRACIONS[17]);
      const s = d.exec('SELECT context, atencio FROM scrobble ORDER BY listened_at')[0].values, e = d.exec('SELECT context, atencio FROM escolta ORDER BY data_hora')[0].values;
      d.close(); return { s, e }; });
    const esperat = JSON.stringify([['Estudi cant', 'Estudi cant'], ['A casa', 'Efectes plens']]);
    igual(JSON.stringify(r.s), esperat, 'Scrobble.context després de migrar');
    igual(JSON.stringify(r.e), esperat, 'Escolta.context després de migrar');
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'contextos (ACT-971): els sis habituals compten només els últims 14 dies (Escolta.context, data_hora)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const ed = consulta('SELECT id FROM edicio ORDER BY id LIMIT 1')[0].id;
    // Platja, moltes fa 20 dies; Al gimnàs, poques fa 2 dies.
    await fes(pagina, `const ins = (d, c) => db.run("INSERT INTO escolta (edicio_id, data_hora, context, atencio, completitud, origen) VALUES (?, ?, ?, 'Efectes plens', 1, 'a mà')", [arg.ed, d, c]);
      for (let i = 0; i < 30; i++) ins(arg.vell, 'Platja'); for (let i = 0; i < 2; i++) ins(arg.nou, 'Gimnàs');`, { ed, vell: fa(20), nou: fa(2) });
    await esperaDesat();
    const h = await llegeix(pagina, 'return E.habituals(db);');
    igual(h.length, 6, 'quants habituals');
    cal(h.includes('Gimnàs'), 'Gimnàs (2 escoltes fa 2 dies) hi ha de ser: ' + h.join(', '));
    cal(!h.includes('Platja'), 'Platja (30 escoltes fa 20 dies) no hi ha de ser: ' + h.join(', '));
    igual(await llegeix(pagina, 'return E.FINESTRA_HABITUALS;'), 14, 'la finestra, en dies');
    await fes(pagina, "db.run(\"DELETE FROM escolta WHERE origen = 'a mà' AND context IN ('Platja', 'Gimnàs') AND edicio_id = ?\", [arg]);", ed);
    await esperaDesat();
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'atenció (ACT-972): ja no es pregunta; Estudi cant és context de la safata, no de petició, i dona l\'atenció Estudi cant', sintetic: true, async fes({ pagina }) {
    const r = await llegeix(pagina, `return { casa: E.preguntaAtencio('Casa'), nose: E.preguntaAtencio('No ho sé'), safata: E.CONTEXTOS.includes('Estudi cant'),
      peticio: E.CONTEXTOS_PETICIO.includes('Estudi cant'), at: ['Estudi cant', 'Llit', 'Casa', 'No ho sé'].map(E.atencioDe), n: E.CONTEXTOS.length - E.CONTEXTOS_PETICIO.length };`);
    igual(r.casa, false, '«Casa» pregunta l\'atenció'); igual(r.nose, false, '«No ho sé» pregunta l\'atenció');
    igual(r.safata, true, 'Estudi cant a la llista de la safata'); igual(r.peticio, false, 'Estudi cant a la llista de petició'); igual(r.n, 1, 'diferència entre les dues llistes');
    igual(JSON.stringify(r.at), JSON.stringify(['Estudi cant', 'Dormir', 'Efectes plens', 'Efectes plens']), 'Escolta.Atenció que surt del context');
  } },
  { nom: 'Info (ACT-968 4): les frases d\'Escolta, en català, amb «d\'» davant de vocal', sintetic: true, async fes({ pagina, esperaDesat }) {
    const id = await fes(pagina, `db.run("INSERT INTO artista (nom_canonic) VALUES ('Arvo Banc X')"); const a = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      db.run("INSERT INTO album (titol, artista_id) VALUES ('Banc Frases', ?)", [a]); return db.exec('SELECT last_insert_rowid()')[0].values[0][0];`);
    await esperaDesat();
    const f = await llegeix(pagina, 'return INF.frasesEscolta(db, arg);', id);
    igual(f[0], 'Encara no has escoltat res d\'Arvo Banc X des que va arrencar la màquina.', 'la primera frase');
    igual(f[1], 'Aquest, encara no.', 'la segona frase');
    const g = await llegeix(pagina, "const al = db.exec(\"SELECT e.album_id FROM escolta s JOIN edicio e ON e.id = s.edicio_id LIMIT 1\")[0].values[0][0]; return INF.frasesEscolta(db, al);");
    cal(/^Has escoltat \d+ discs? d(e |')/.test(g[0]), 'la frase d\'un artista escoltat: ' + g[0]);
    cal(/vegad(a|es); l'última, el /.test(g[1]), 'la segona frase d\'un disc escoltat: ' + g[1]);
    await fes(pagina, "db.run(\"DELETE FROM album WHERE titol = 'Banc Frases'\"); db.run(\"DELETE FROM artista WHERE nom_canonic = 'Arvo Banc X'\");");
    await esperaDesat();
  } },

  { bloc: 'obra X: la guarda contra versions velles (ACT-970)' },
  { nom: 'guarda (ACT-970): un arxiu d\'una estructura més nova que el codi no s\'obre, ni es recalcula ni es puja, i es demana tornar a obrir', sintetic: true, async fes({ pagina, drive, arxiuDrive, esperaDesat }) {
    await esperaDesat();
    const f = tocaDrive(drive, arxiuDrive, `PRAGMA user_version = ${MIGRACIONS.length + 1}`);
    const mt = f.modifiedTime, pujades = () => drive.peticions.filter(x => /upload|PATCH/i.test(x) && x.includes(f.id)).length, n0 = pujades(), fitxers0 = drive.fitxers.size;
    await primerPla(pagina); await versioNova(pagina); await pagina.waitForTimeout(800);
    igual(f.modifiedTime, mt, 'l\'arxiu del Drive no ha canviat'); igual(pujades(), n0, 'pujades de l\'arxiu'); igual(drive.fitxers.size, fitxers0, 'fitxers nous al Drive (cap còpia «abans de l\'estructura»)');
    igual(await pagina.evaluate(async () => (await import('./js/arxiu.js?v=21')).estat.db === null), true, 'cap arxiu obert');
    cal(await pagina.locator('#actualitza').count() === 1, 'el botó «Actualitza ara»');
    tocaDrive(drive, arxiuDrive, `PRAGMA user_version = ${MIGRACIONS.length}`);
    // Amb l'arxiu tancat per la guarda, tornar a primer pla no fa res (és el que toca): «Actualitza ara» recarrega.
    await reobre(pagina); await arxiuObert(pagina); await esperaDesat();
  } },
  { nom: 'guarda (ACT-970): un arxiu amb un CALCUL més nou que el del codi tampoc s\'obre (meta calcul-escoltes)', sintetic: true, async fes({ pagina, drive, arxiuDrive, consulta, esperaDesat }) {
    const abans = consulta("SELECT valor FROM meta WHERE clau = 'calcul-escoltes'")[0]?.valor;
    const codi = await pagina.evaluate(async () => (await import('./js/escoltes.js?v=15')).CALCUL);
    const f = tocaDrive(drive, arxiuDrive, `INSERT OR REPLACE INTO meta (clau, valor) VALUES ('calcul-escoltes', '${codi + 1}')`), mt = f.modifiedTime;
    await primerPla(pagina); await versioNova(pagina); await pagina.waitForTimeout(800);
    igual(f.modifiedTime, mt, 'l\'arxiu del Drive no ha canviat');
    igual(consulta("SELECT valor FROM meta WHERE clau = 'calcul-escoltes'")[0].valor, String(codi + 1), 'la marca del càlcul, intacta (no s\'ha tornat a calcular amb la regla vella)');
    tocaDrive(drive, arxiuDrive, abans == null ? "DELETE FROM meta WHERE clau = 'calcul-escoltes'" : `INSERT OR REPLACE INTO meta (clau, valor) VALUES ('calcul-escoltes', '${abans}')`);
    // Amb l'arxiu tancat per la guarda, tornar a primer pla no fa res (és el que toca): «Actualitza ara» recarrega.
    await reobre(pagina); await arxiuObert(pagina); await esperaDesat();
  } },
];
