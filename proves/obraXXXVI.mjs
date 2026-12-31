// Les comprovacions de l'obra XXXVI: les portades d'una caixa que encara no s'ha obert esperen tancades (meta portades-tancades) i surten quan la
// part passa a viva; i «Posa'l en rotació» a cada «Proper», d'artista i de segell. Fitxer propi (ACT-756).
// Camps: Part.portada, Part.rotacio_actual, Part.data_darrera_escolta, Artista.proper_titol, segell_preferent.proper_*, Edició.rotacio_actual.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const canvia = (pagina, sqls) => pagina.evaluate(async s => { const A = await import('./js/arxiu.js?v=21'); const r = await A.canvia(db => { for (const [q, p] of s) db.run(q, p || []); }); if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu); }, sqls);
const tanca = async pagina => { await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); }); await pagina.waitForTimeout(450); };
const toca = (pagina, clau, valor) => pagina.evaluate(([k, v]) => { const b = document.createElement('button'); b.dataset[k] = v; document.body.append(b); b.click(); b.remove(); }, [clau, String(valor)]);
const caixa = consulta => consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.artista_id = 3600")[0].id;
const cob = (consulta, n) => consulta('SELECT portada AS p FROM part WHERE edicio_id = ? AND numero = ?', [caixa(consulta), n])[0].p;
const tancades = consulta => JSON.parse(consulta("SELECT valor AS v FROM meta WHERE clau = 'portades-tancades'")[0]?.v || '{}');
const imatge = n => `https://coverartarchive.org/release/9bbb41de-00f1-43ba-a699-27c9df94b543/${n}-500.jpg`;
const MOZART = 'release-group/020cd496-4b3b-49c3-86c5-08adee3ada46';
const full = async pagina => { await pagina.waitForSelector('#full.obert #inTit', { timeout: 5000 }); await pagina.waitForFunction(() => document.activeElement?.id === 'inArt', null, { timeout: 5000 }); };

export const OBRA_XXXVI = [
  { bloc: 'obra XXXVI: les portades tancades d\'una caixa', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (3600, 'Glenn Gould')"], ["INSERT INTO album (id, titol, artista_id) VALUES (3601, 'Bach: The French Suites', 3600)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, portada, portada_origen, data_ordre_rotacio) VALUES (3601, 3601, 39, 1, 'amazon', 'release-group/banc-french', 'triada', '2026-10-26')"]]);
    // Com el seu arxiu del 31-12: el 48 escoltat i amb la seva portada, i el 49 viu amb la del Mozart.
    await pagina.evaluate(async m => { const A = await import('./js/arxiu.js?v=21'), G = await import('./js/gould.js?v=1'), D = await import('./js/dades.js?v=25');
      await A.canvia(db => { const id = G.ajustaGould(db); D.posaPart(id, 49)(db); db.run('UPDATE part SET portada = ? WHERE edicio_id = ? AND numero = 49', [m, id]); }); }, MOZART); await esperaDesat();
  } },
  { nom: 'Gould: les 48 escoltades reben la seva funda, el 48 i el 49 conserven la de Ricard, i la resta espera tancada; un sol cop (Part.portada, meta)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const corre = () => pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), DC = await import('./js/descobreix.js?v=1'); const c = DC.calFundes(A.estat.db); if (c) await A.canvia(db => DC.ajustaFundes(db)); return c; });
    igual(await corre(), true, 'cal fer-ho'); await esperaDesat();
    igual(consulta('SELECT numero AS n FROM part WHERE edicio_id = ? AND portada IS NOT NULL ORDER BY 1', [caixa(consulta)]).map(x => x.n), Array.from({ length: 49 }, (_, i) => i + 1), 'les parts amb portada');
    igual([1, 22, 23, 25, 26, 47].map(n => cob(consulta, n)), [43322385322, 43322409179, 43322409179, 43322411706, 43322411706, 43322434429].map(imatge), 'les fundes');
    igual([cob(consulta, 48), cob(consulta, 49)], ['release-group/banc-french', MOZART], 'les que ja hi eren');
    igual(Object.keys(tancades(consulta)[caixa(consulta)]).map(Number), Array.from({ length: 29 }, (_, i) => i + 50), 'les que esperen: del 50 al 78');
    igual(await corre(), false, 'no torna a passar');
  } },
  { nom: 'caixa: la portada d\'una part tancada no surt a la fitxa; quan passa a viva, sí, i cap altra', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const id = caixa(consulta), nota = () => pagina.evaluate(() => [...document.querySelectorAll('#full .parts-caixa .part-fila')][49].innerText.includes('la portada de la caixa'));
    await toca(pagina, 'fitxa', id); await pagina.waitForSelector('#full.obert .parts-caixa'); igual(await nota(), true, 'abans, el 50 porta la de la caixa'); await tanca(pagina);
    await toca(pagina, 'reprenpart', id + ':50'); await esperaDesat();
    igual([cob(consulta, 50), cob(consulta, 51)], [imatge(43322438650), null], 'el 50 obert i el 51 tancat');
    igual(await pagina.evaluate(async i => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'); return D.rotacio(A.estat.db).find(x => x.id === i).portada; }, id), imatge(43322438650), 'a Discos en Rotació');
    await toca(pagina, 'fitxa', id); await pagina.waitForSelector('#full.obert .parts-caixa'); igual(await nota(), false, 'després, la seva'); await tanca(pagina);
  } },
  { nom: 'caixa: una portada oberta i treta no torna; una part que ja en té de seva no es toca', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const id = caixa(consulta);
    await canvia(pagina, [['UPDATE part SET portada = NULL WHERE edicio_id = ? AND numero = 50', [id]], ["UPDATE part SET portada = 'release/banc-meva' WHERE edicio_id = ? AND numero = 52", [id]]]);
    await toca(pagina, 'reprenpart', id + ':52'); await esperaDesat(); igual(cob(consulta, 52), 'release/banc-meva', 'el 52');
    await toca(pagina, 'reprenpart', id + ':50'); await esperaDesat(); igual(cob(consulta, 50), null, 'el 50, tret');
    const t = tancades(consulta)[id]; igual([50, 51, 52].map(n => n in t), [false, true, false], 'el que queda tancat');
  } },

  { bloc: 'obra XXXVI: «Posa\'l en rotació» al Proper', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic, proper_titol) VALUES (3650, 'Banc Artista Proper', 'Banc Disc Proper')"], ['INSERT INTO preferent (id, artista_id, ordre) VALUES (3650, 3650, -9)'],
      ["INSERT INTO segell_preferent (id, nom, ordre, proper_artista, proper_titol) VALUES (3660, 'Banc Segell Proper', -9, 'Banc Altre Artista', 'Banc Disc Segell')"]]); await esperaDesat();
  } },
  { nom: 'artista: «Posa\'l en rotació» obre la fulla amb l\'artista i el títol, i en entrar-hi la nota s\'esborra (Edició.rotacio_actual, Artista.proper_titol)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await toca(pagina, 'artista', 3650); await pagina.waitForSelector('#s-artista [data-escproper="3650"]');
    igual(await pagina.locator('#s-artista .marcador .bt').evaluateAll(l => l.map(b => b.innerText.trim())), ['Escoltar ara', 'Posa\'l en rotació', 'Canvia\'l', 'Treu-lo'], 'els botons');
    const y = await pagina.locator('#s-artista .marcador .bt').evaluateAll(l => l.map(b => Math.round(b.getBoundingClientRect().top))); cal(Math.abs(y[0] - y[1]) < 4 && Math.abs(y[2] - y[3]) < 4 && y[2] > y[0] + 20, 'dues files: ' + y);
    await pagina.click('#s-artista [data-posaproper="3650"]'); await full(pagina);
    igual([await pagina.locator('#inArt').inputValue(), await pagina.locator('#inTit').inputValue()], ['Banc Artista Proper', 'Banc Disc Proper'], 'la fulla');
    await pagina.fill('#inMin', '44'); await pagina.click('#full [data-desaama]'); await esperaDesat();
    igual(consulta('SELECT e.rotacio_actual AS r, e.durada_total AS d FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = ?', ['Banc Disc Proper']), [{ r: 1, d: 44 }], 'l\'edició');
    igual(consulta('SELECT proper_titol AS p FROM artista WHERE id = 3650')[0].p, null, 'la nota');
  } },
  { nom: 'segell: el mateix botó, amb l\'artista del disc, i la nota del segell s\'esborra (segell_preferent.proper_titol)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await tanca(pagina); await toca(pagina, 'segell', 3660); await pagina.waitForSelector('#full.obert [data-segenrotacio="3660"]'); await pagina.click('#full [data-segenrotacio="3660"]'); await full(pagina);
    igual([await pagina.locator('#inArt').inputValue(), await pagina.locator('#inTit').inputValue()], ['Banc Altre Artista', 'Banc Disc Segell'], 'la fulla');
    await pagina.fill('#inMin', '51'); await pagina.click('#full [data-desaama]'); await esperaDesat();
    igual(consulta('SELECT e.rotacio_actual AS r FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = ?', ['Banc Disc Segell']), [{ r: 1 }], 'l\'edició');
    igual(consulta('SELECT proper_titol AS p FROM segell_preferent WHERE id = 3660')[0].p, null, 'la nota');
  } },
];
