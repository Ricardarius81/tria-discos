// Les comprovacions de l'obra XXXIV: la rajola «Per Segell» de Tots els discos (ACT-1136). Fitxer propi (ACT-756).
// Camps: Edició.segell i segell_preferent.nom.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const canvia = (pagina, sqls) => pagina.evaluate(async s => { const A = await import('./js/arxiu.js?v=21'); const r = await A.canvia(db => { for (const [q, p] of s) db.run(q, p || []); }); if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu); }, sqls);
const aTots = async pagina => { await pagina.evaluate(() => { document.querySelector('[data-anar="prestatgeria"]').click(); document.querySelector('[data-psub="tots"]').click(); }); await pagina.waitForTimeout(250); };
const caps = pagina => pagina.locator('#arxiu h2.rj-cap').evaluateAll(hs => hs.map(h => h.textContent.replace(/\s+/g, ' ').trim()));

const toca = (pagina, clau, valor) => pagina.evaluate(([k, v]) => { const b = document.createElement('button'); b.dataset[k] = v; document.body.append(b); b.click(); b.remove(); }, [clau, valor]);
const escriuProper = async (pagina, titol) => { await pagina.waitForSelector('#full.obert #inProper', { timeout: 5000 }); await pagina.waitForTimeout(150); await pagina.fill('#inProper', titol); await pagina.click('#full [data-desaproper]'); };
// Treu el disc 2951 amb «Encara no», i tria el proper amb «Escriu-lo tu» (la cerca de debò va a fora).
const surtITria = async (pagina, titol) => {
  await toca(pagina, 'treure', '2951'); await pagina.waitForSelector('#full.nota-sortida [data-puntencara]'); await pagina.click('#full [data-puntencara]'); await pagina.waitForSelector('#full .bloc-proper-sortida [data-properde]', { timeout: 5000 });
  await pagina.click('#full .bloc-proper-sortida [data-properde]'); await pagina.waitForSelector('#veins [data-triaproper]', { timeout: 30000 }); await pagina.click('#veins [data-triaproper]'); await escriuProper(pagina, titol);
  await pagina.waitForSelector('#full.obert .bloc-proper-sortida', { timeout: 5000 });
};

export const OBRA_XXXIV = [
  { bloc: 'obra XXXIV: «Per Segell», a La Prestatgeria (ACT-1136)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [['DELETE FROM segell_preferent'], ['UPDATE edicio SET segell = NULL'],
      ["INSERT INTO segell_preferent (nom, ordre, data_alta) VALUES ('Banc Preferit', 1, '2026-01-01'), ('Banc Buit', 2, '2026-01-01')"],
      ["INSERT INTO artista (id, nom_canonic) VALUES (2900, 'Banc Segells')"], ["INSERT INTO album (id, titol, artista_id) VALUES (2901, 'Disc U', 2900), (2902, 'Disc Dos', 2900), (2903, 'Disc Tres', 2900), (2904, 'Disc Quatre', 2900), (2905, 'Disc Cinc', 2900)"],
      ["INSERT INTO edicio (id, album_id, durada_total, segell) VALUES (2901, 2901, 40, 'banc preferit'), (2902, 2902, 40, 'Zeta Rècords'), (2903, 2903, 40, 'Zeta Records'), (2904, 2904, 40, 'Zeta Records'), (2905, 2905, 40, ' ')"]]); await esperaDesat();
  } },
  { nom: 'Per Segell: hi surten tots, preferents o no, A-Z; dues grafies en són un, i un preferent sense discos també hi és (Edició.segell, segell_preferent)', sintetic: true, async fes({ pagina }) {
    await aTots(pagina); igual((await pagina.locator('#rajoles [data-rajola="segell"] .rj-n').innerText()).trim(), '3 segells', 'el compte de la rajola');
    await pagina.click('#rajoles [data-rajola="segell"]'); await pagina.waitForTimeout(200);
    igual(await caps(pagina), ['Banc Buit ★ · cap disc encara', 'Banc Preferit ★ 1', 'Zeta Records 3'], 'les seccions'); igual(await pagina.locator('#arxiu .ar-fila').count(), 4, 'les files: els discos sense segell no hi surten');
    cal(/^3 segells · 4 de \d+ discos tenen el segell posat$/.test((await pagina.locator('#arxiuCompte').innerText()).trim()), 'el compte: ' + await pagina.locator('#arxiuCompte').innerText());
  } },
  { nom: 'Per Segell: l\'ordre es gira, i cercar el nom d\'un segell en treu els discos', sintetic: true, async fes({ pagina }) {
    await pagina.click('#rajolaCap [data-ordre-rj="segell"]'); await pagina.waitForTimeout(200); igual((await caps(pagina)).map(x => x.split(' ')[0] + ' ' + x.split(' ')[1]), ['Zeta Records', 'Banc Preferit', 'Banc Buit'], 'de la Z a la A'); await pagina.click('#rajolaCap [data-ordre-rj="segell"]');
    await pagina.fill('#cercaArxiu', 'zeta'); await pagina.waitForTimeout(400); igual(await caps(pagina), ['Zeta Records 3'], 'cercant «zeta»'); await pagina.fill('#cercaArxiu', ''); await pagina.waitForTimeout(400);
  } },
  { nom: 'Per Segell: tocar el nom obre la fitxa del segell, i «Tornar» torna a la llista', sintetic: true, async fes({ pagina }) {
    await pagina.click('#arxiu [data-fitxasegell="Zeta Records"]'); await pagina.waitForSelector('#s-artista.activa', { timeout: 5000 }); cal(/Zeta Records/.test(await pagina.locator('#s-artista').innerText()), 'la fitxa del segell');
    await pagina.click('#s-artista [data-tornar]'); await pagina.waitForTimeout(500); cal((await caps(pagina)).includes('Zeta Records 3') && await pagina.locator('#s-prestatgeria.activa').count() === 1, 'torna a la llista Per Segell');
  } },

  { bloc: 'obra XXXIV: el proper que es tria en sortir s\'ofereix per posar-lo en rotació (ACT-1137)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (2950, 'Banc Tria')"], ['INSERT INTO preferent (artista_id, ordre) VALUES (2950, 98)'], ["INSERT INTO album (id, titol, artista_id) VALUES (2951, 'Surt Ara', 2950), (2952, 'Ve Després', 2950)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_ordre_rotacio) VALUES (2951, 2951, 40, 1, 'amazon', '2026-01-01'), (2952, 2952, 45, 0, 'amazon', NULL)"]]); await esperaDesat();
  } },
  { nom: 'proper en sortir: triar-lo ofereix posar-lo en rotació o escoltar-lo; «Ara no» el deixa apuntat (Artista.proper_titol)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await surtITria(pagina, 'Un Altre Disc'); const t = await pagina.locator('#full.obert').innerText();
    cal(/El proper: Un Altre Disc/.test(t) && !/havies decidit/.test(t), 'el text: ' + t.slice(0, 200)); igual(await pagina.locator('#full [data-posaproper], #full [data-escproper], #full [data-aranoproper]').count(), 3, 'els tres botons');
    await pagina.click('#full [data-aranoproper]'); await pagina.waitForTimeout(300); igual(await pagina.locator('#full.obert').count(), 0, 'es tanca'); await esperaDesat();
    igual([consulta('SELECT proper_titol AS p FROM artista WHERE id = 2950')[0].p, consulta('SELECT rotacio_actual AS r FROM edicio WHERE id = 2951')[0].r], ['Un Altre Disc', 0], 'el proper i la sortida');
  } },
  { nom: 'proper en sortir: «Posa\'l en rotació» l\'hi posa i la nota del proper s\'esborra (Edició.rotacio_actual, Artista.proper_titol)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await canvia(pagina, [['UPDATE edicio SET rotacio_actual = 1 WHERE id = 2951'], ['UPDATE artista SET proper_titol = NULL WHERE id = 2950']]); await esperaDesat();
    await surtITria(pagina, 'Ve Després'); await pagina.click('#full [data-posaproper="2950"]'); await pagina.waitForSelector('#full #inTit'); await pagina.waitForFunction(() => document.activeElement?.id === 'inArt', null, { timeout: 5000 });
    igual(await pagina.locator('#inTit').inputValue(), 'Ve Després', 'el títol ja escrit'); await pagina.click('#full [data-desaama]'); await esperaDesat();
    igual([consulta('SELECT rotacio_actual AS r FROM edicio WHERE id = 2952')[0].r, consulta('SELECT proper_titol AS p FROM artista WHERE id = 2950')[0].p], [1, null], 'en rotació, i sense proper pendent');
  } },
  { nom: 'proper fora de la sortida: triar-lo des de la pàgina de l\'artista no pregunta res, com sempre', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(() => { const f = document.querySelector('#full.obert'); if (f) document.querySelector('#fons')?.click(); }); await toca(pagina, 'triaproper', '2950'); await escriuProper(pagina, 'Un Tercer');
    await esperaDesat(); await pagina.waitForTimeout(400); igual(await pagina.locator('#full.obert').count(), 0, 'cap fulla oberta'); igual(consulta('SELECT proper_titol AS p FROM artista WHERE id = 2950')[0].p, 'Un Tercer', 'el proper');
  } },
];
