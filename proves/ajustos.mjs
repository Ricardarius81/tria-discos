// Les comprovacions dels ajustos únics de l'arxiu (js/arreglos.js) posteriors a l'obra XXVI. Fitxer propi (ACT-756).
// Camps: Edició.Emparellaments, Scrobble.album, Scrobble.escolta_id, Escolta.completitud, Escolta.unio, meta.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);

const prova = (pagina, ambAltra) => pagina.evaluate(async ambAltra => {
  const A = await import('./js/arxiu.js?v=21'), J = await import('./js/arreglos.js?v=1'); if (!J.calLongTrax) return null;
  const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f }), d = new SQL.Database(A.estat.db.export()), v = q => d.exec(q)[0]?.values ?? [];
  const net = J.calLongTrax(d);
  d.run("INSERT INTO artista (id, nom_canonic) VALUES (9100, 'Will Long')");
  d.run("INSERT INTO album (id, titol, artista_id) VALUES (9100, 'Long Trax 2,5', 9100), (9101, 'Do That', 9100)");
  d.run('INSERT INTO edicio (id, album_id, durada_total, rotacio_actual) VALUES (9100, 9100, 90, 1)');
  if (ambAltra) d.run('INSERT INTO edicio (id, album_id, durada_total, emparellaments) VALUES (9101, 9101, 10, ?)', ['["Do That"]']);
  const t0 = Date.now() - 5 * 864e5;
  J.LONGTRAX.forEach((n, i) => d.run("INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid) VALUES ('crimsonnnnfeina', ?, 'Will Long', ?, ?, 600000, ?)",
    [new Date(t0 + i * 600e3).toISOString(), n, n, 'banc-lt-' + i]));
  const abans = v('SELECT COUNT(*) FROM edicio')[0][0], cal = J.calLongTrax(d);
  J.ajustaLongTrax(d);
  const out = { net, cal, despres: J.calLongTrax(d), noms: JSON.parse(v('SELECT emparellaments FROM edicio WHERE id = 9100')[0][0]).length,
    escoltes: v('SELECT COUNT(DISTINCT unio), ROUND(SUM(completitud), 2) FROM escolta WHERE edicio_id = 9100')[0],
    soltes: v("SELECT COUNT(*) FROM scrobble WHERE recording_msid LIKE 'banc-lt-%' AND escolta_id IS NULL")[0][0], edicions: v('SELECT COUNT(*) FROM edicio')[0][0] - abans };
  d.close(); return out;
}, ambAltra);

export const AJUSTOS = [
  { bloc: 'ajustos únics: Long Trax 2,5 (ACT-1103)' },
  { nom: 'ajust únic (ACT-1103): els nou singles són de Long Trax 2,5 i fan una sola escolta sencera; un sol cop, i sense aquest disc no hi ha res a escriure', sintetic: true, async fes({ pagina }) {
    igual(await prova(pagina, false), { net: false, cal: true, despres: false, noms: 9, escoltes: [1, 1], soltes: 0, edicions: 0 }, 'l\'ajust');
  } },
  { nom: 'ajust únic (ACT-1103): un nom que ja és d\'una altra edició no es toca', sintetic: true, async fes({ pagina }) {
    igual(await prova(pagina, true), { net: false, cal: true, despres: false, noms: 8, escoltes: [1, 0.89], soltes: 0, edicions: 0 }, 'l\'ajust');
  } },
];
