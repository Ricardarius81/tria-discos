// Les comprovacions de l'obra XXI (ACT-1077). Fitxer propi (ACT-756).
// La fulla de sortida de rotació canvia d'ordre: a dalt la franja «Surt de rotació» amb el títol, l'artista i les escoltes;
// després «Els tags»; al final «Quina nota li poses?» amb l'escala i els botons. A les dues fulles: fullPuntuar i la de
// l'última part d'una caixa (fullPart). Camps: cap, és l'ordre. Contradiu la ACT-426 («els tags surten desplegats sota l'escala»).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
async function reobre(pagina) {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector('[data-sub="rot"]')?.click(); });
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
}
// Obre la fitxa d'una edició des de Tots els discos i toca «Treu-lo de rotació».
async function treu(pagina, id) {
  await pagina.evaluate(() => document.querySelector('[data-anar="prestatgeria"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click());
  await pagina.click('[data-rajola="tots"]');
  await pagina.locator(`#arxiu [data-fitxa="${id}"]`).click(); await pagina.waitForTimeout(250);
  await pagina.click('#full [data-treure]'); await pagina.waitForTimeout(250);
  await pagina.waitForSelector('#full.nota-sortida', { timeout: 5000 });
}
// L'ordre dels trossos de la fulla, tal com surten al document: cada clau, la posició del seu primer element (-1 si no hi és).
const ordre = pagina => pagina.evaluate(() => {
  const f = document.querySelector('#full'), tots = [...f.querySelectorAll('*')];
  const pos = el => el ? tots.indexOf(el) : -1;
  const h3nota = [...f.querySelectorAll('h3')].find(h => /quina nota li poses/i.test(h.textContent));
  const h3tags = [...f.querySelectorAll('h3')].find(h => /els tags/i.test(h.textContent));
  return { etiq: pos(f.querySelector('.etiq-sortida')), h3tags: pos(h3tags), tags: pos(f.querySelector('.bloc-tags')), h3nota: pos(h3nota),
    escala: pos(f.querySelector('.escala')), encara: pos(f.querySelector('[data-puntencara]')), torna: pos(f.querySelector('[data-torna]')) };
});

export const OBRA_XXI = [
  { bloc: 'obra XXI: la fulla de sortida, primer els tags i la nota al final (ACT-1077)', async prepara({ pagina, esperaDesat }) {
    // Un disc en rotació i una caixa de dues parts amb l'última en rotació, totes dues de 2 artistes nous.
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), fa = new Date(Date.now() - 3 * 864e5).toISOString();
      return A.canvia(db => {
        db.run("INSERT INTO artista (id, nom_canonic) VALUES (1180, 'Banc Sortida XXI'), (1181, 'Banc Caixa XXI')");
        db.run("INSERT INTO album (id, titol, artista_id) VALUES (1182, 'Banc Disc XXI', 1180), (1183, 'Banc Caixa XXI', 1181)");
        db.run('INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_referencia_rotacio) VALUES (1184, 1182, 44, 1, \'amazon\', ?), (1185, 1183, 120, 1, \'amazon\', ?)', [fa, fa]);
        db.run("INSERT INTO part (id, edicio_id, numero, nom, durada, rotacio_actual) VALUES (1186, 1185, 1, 'CD 1', 60, 0), (1187, 1185, 2, 'CD 2', 60, 1)");
      });
    });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    await esperaDesat(); await reobre(pagina);
  } },
  { nom: 'Sortida (ACT-1077): a dalt la franja amb el títol, l\'artista i les escoltes; després «Els tags»; al final «Quina nota li poses?», l\'escala, «Encara no» i «Torna\'l a la rotació»', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await treu(pagina, 1184);
    const o = await ordre(pagina);
    cal(Object.values(o).every(x => x >= 0), 'falta algun tros de la fulla: ' + JSON.stringify(o));
    cal(o.etiq < o.h3tags && o.h3tags < o.tags, 'la franja va a dalt i després «Els tags»: ' + JSON.stringify(o));
    cal(o.tags < o.h3nota && o.h3nota < o.escala, 'el bloc de tags va abans de «Quina nota li poses?» i de l\'escala: ' + JSON.stringify(o));
    cal(o.escala < o.encara && o.encara < o.torna, '«Encara no» i «Torna\'l a la rotació», després de l\'escala: ' + JSON.stringify(o));
    const capcal = await pagina.evaluate(() => { const f = document.querySelector('#full'), p = f.querySelector('.etiq-sortida').nextElementSibling; return p?.textContent || ''; });
    cal(/Banc Disc XXI/.test(capcal) && /Banc Sortida XXI/.test(capcal) && /escolt/.test(capcal), 'sota la franja, el títol, l\'artista i les escoltes: ' + capcal);
    await pagina.click('#full [data-torna="1184"]'); await esperaDesat();
    igual(consulta('SELECT rotacio_actual FROM edicio WHERE id = 1184')[0].rotacio_actual, 1, 'torna a la rotació');
    await reobre(pagina);
  } },
  { nom: 'Sortida d\'una caixa (ACT-1077): a l\'última part, «Els tags» abans de la nota, i només «Encara no»', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await treu(pagina, 1185);
    const o = await ordre(pagina);
    cal(o.etiq >= 0 && o.tags >= 0 && o.h3nota >= 0 && o.escala >= 0 && o.encara >= 0, 'falta algun tros de la fulla: ' + JSON.stringify(o));
    cal(o.etiq < o.h3tags && o.h3tags < o.tags && o.tags < o.h3nota && o.h3nota < o.escala && o.escala < o.encara, 'l\'ordre: franja, tags, nota, escala, «Encara no»: ' + JSON.stringify(o));
    igual(o.torna, -1, 'la fulla de la caixa no porta «Torna\'l a la rotació»');
    await pagina.click('#full [data-puntencara="1185"]'); await esperaDesat();
    igual(consulta('SELECT rotacio_actual FROM edicio WHERE id = 1185')[0].rotacio_actual, 0, 'la caixa surt de rotació');
    await reobre(pagina);
  } }
];
