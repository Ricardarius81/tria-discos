// Les comprovacions de l'obra XXXVII: els discos sense segell, a L'Afinació, amb el segell de MusicBrainz proposat i confirmat d'un toc (ACT-1147).
// Fitxer propi (ACT-756). Camps: Edició.segell, Edició.release_mbid, segell_preferent.nom, meta (segells-proposats, ajust-projekt-xxxvii).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const canvia = (pagina, sqls) => pagina.evaluate(async s => { const A = await import('./js/arxiu.js?v=21'); const r = await A.canvia(db => { for (const [q, p] of s) db.run(q, p || []); }); if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu); }, sqls);
const segell = (consulta, id) => consulta('SELECT segell AS s FROM edicio WHERE id = ?', [id])[0].s;
const obreAfi = async pagina => { await pagina.evaluate(() => { document.querySelector('[data-anar="prestatgeria"]').click(); document.querySelector('[data-psub="afi"]')?.click(); }); await pagina.waitForSelector('#afiSegells .afi-segell'); };
const botons = (pagina, id) => pagina.locator(`#afiSegells [data-senseg="${id}"] .sf-chips button`).evaluateAll(l => l.map(b => b.innerText.trim()));

export const OBRA_XXXVII = [
  { bloc: 'obra XXXVII: els discos sense segell, a L\'Afinació', async prepara({ pagina, esperaDesat, fonts }) {
    fonts.actiu = true;
    fonts.mb.releases['banc-rel-1'] = { 'label-info': [{ label: { name: 'quiet details' } }, { label: { name: 'Banc Records' } }, { label: { name: 'Banc Records' } }] };
    fonts.mb.releases['banc-rel-2'] = { 'label-info': [{ label: { name: '[no label]' } }] };
    fonts.mb.releases['banc-rel-6'] = { 'label-info': [] };
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (3700, 'Banc Sense Segell')"],
      ["INSERT INTO album (id, titol, artista_id) VALUES (3701, 'Amb Proposta', 3700), (3702, 'Sense Cap', 3700), (3703, 'Sense Edicio', 3700), (3704, 'Del Projekt', 3700), (3705, 'No Respon', 3700), (3706, 'Buit', 3700)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, segell, release_mbid) VALUES (3701, 3701, 40, 1, 'amazon', NULL, 'banc-rel-1'), (3702, 3702, 40, 1, 'amazon', '', 'banc-rel-2'), (3703, 3703, 40, 1, 'amazon', NULL, NULL), (3704, 3704, 40, 0, 'amazon', 'Projekt Records', NULL), (3705, 3705, 40, 1, 'amazon', NULL, 'banc-rel-5'), (3706, 3706, 40, 1, 'amazon', NULL, 'banc-rel-6')"]]); await esperaDesat();
  } },
  { nom: 'proposta: MusicBrainz diu el segell de l\'edició exacta i es desa com a proposta, mai a Edició.segell; el que no respon es torna a provar (meta segells-proposats)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), SA = await import('./js/segellsafi.js?v=1');
      await SA.busca(A.estat.db, lot => A.canvia(SA.desaPropostes(lot)), { pausa: 1 }); return SA.perPreguntar(A.estat.db).map(x => x.id).filter(x => x >= 3700); }); await esperaDesat();
    igual(r, [3705], 'el que queda per preguntar');
    const p = JSON.parse(consulta("SELECT valor AS v FROM meta WHERE clau = 'segells-proposats'")[0].v);
    igual([p[3701], p[3702], p[3703], p[3705], p[3706]], [{ r: 'banc-rel-1', n: ['quiet details', 'Banc Records'] }, { r: 'banc-rel-2', n: ['Autoeditat'] }, undefined, undefined, { r: 'banc-rel-6', n: [] }].map(x => x), 'les propostes');
    igual([3701, 3702, 3703, 3705].map(id => segell(consulta, id) || null), [null, null, null, null], 'Edició.segell, sense tocar');
  } },
  { nom: 'noms: «[no label]» és Autoeditat, un altre nom entre claudàtors no és un segell, i de MusicBrainz no n\'entra cap entre claudàtors (Edició.segell)', sintetic: true, async fes({ pagina }) {
    igual(await pagina.evaluate(async () => { const SA = await import('./js/segellsafi.js?v=1'), SG = await import('./js/segells.js?v=1'), A = await import('./js/arxiu.js?v=21'), l = (...n) => n.map(name => ({ label: { name } }));
      const db = A.estat.db; db.run('SAVEPOINT banc'); SG.segellDeMB(3703, 'x', { release: 'x', segell: '[no label]' })(db); const s = SG.segellDe(db, 3703); db.run('ROLLBACK TO banc'); db.run('RELEASE banc');
      return [SA.nomsDe(l('CBS', '[no label]')), SA.nomsDe(l('[unknown]')), SA.nomsDe(l('A', 'B', 'C', 'D')), SA.nomsDe(null), s]; }), [['CBS'], [], ['A', 'B', 'C'], [], 'Autoeditat'], 'els noms');
  } },
  { nom: 'L\'Afinació: primer els que tenen proposta, amb la grafia de l\'arxiu; un toc el posa i el disc marxa de la secció (Edició.segell)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await obreAfi(pagina); const ids = await pagina.locator('#afiSegells .afi-segell').evaluateAll(l => l.map(x => +x.dataset.senseg));
    igual(ids.slice(0, 2).sort(), [3701, 3702], 'els dos primers'); igual(ids.length, Math.min(40, consulta("SELECT COUNT(*) AS n FROM edicio WHERE TRIM(COALESCE(segell, '')) = ''")[0].n), 'totes les que no en tenen');
    igual([await botons(pagina, 3701), await botons(pagina, 3702), await botons(pagina, 3703)], [['Quiet Details', 'Banc Records', 'Un altre…'], ['Autoeditat', 'Un altre…'], ['Tria\'l']], 'els botons');
    await pagina.click('#afiSegells [data-senseg="3701"] [data-posasegell]'); await esperaDesat(); igual(segell(consulta, 3701), 'Quiet Details', 'el segell'); igual(await pagina.locator('#afiSegells [data-senseg="3701"]').count(), 0, 'ja no hi és');
    await pagina.click('#afiSegells [data-senseg="3702"] [data-posasegell]'); await esperaDesat(); igual(segell(consulta, 3702), 'Autoeditat', 'l\'autoeditat');
  } },
  { nom: 'L\'Afinació: «Tria\'l» obre la fulla amb «Autoeditat» i «Desconegut»; en desar es queda a la llista, i cap dels dos no pot ser preferent (Edició.segell, segell_preferent.nom)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.click('#afiSegells [data-senseg="3703"] [data-segellfitxa]'); await pagina.waitForSelector('#full.obert #selSegFitxa');
    const ops = await pagina.locator('#selSegFitxa option').allInnerTexts(); igual([ops[0], ...ops.slice(-3)], ['— falta —', 'Autoeditat', 'Desconegut', 'Un altre…'], 'les opcions'); igual(ops.filter(o => o === 'Autoeditat').length, 1, 'Autoeditat, un sol cop');
    await pagina.selectOption('#selSegFitxa', 'Desconegut'); igual(await pagina.locator('#segPref').isVisible(), false, 'sense «i fes-lo preferent»');
    await pagina.click('#full [data-desasegellfitxa]'); await esperaDesat(); await pagina.waitForTimeout(450);
    igual([segell(consulta, 3703), await pagina.locator('#full.obert').count(), await pagina.locator('#afiSegells [data-senseg="3703"]').count(), await pagina.locator('#afiSegells .afi-segell').count() > 0], ['Desconegut', 0, 0, true], 'desat, sense fulla i a la llista');
    igual(await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), SG = await import('./js/segells.js?v=1'); return !!SG.afegeixSegell('Desconegut')(A.estat.db).error; }), true, 'no pot ser preferent');
  } },
  { nom: 'Per Segell: «Autoeditat» i «Desconegut», al final en tots dos ordres i sense comptar com a segells', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), R = await import(performance.getEntriesByType('resource').map(x => x.name).find(n => n.includes('/js/rajoles.js'))), db = A.estat.db;
      const ss = R.seccions(db, 'segell'), t = o => R.ordena(ss, 'segell', o).map(s => s.titol).slice(-2).sort(); return { asc: t('asc'), desc: t('desc'), n: ss.length - R.comptes(db).segell }; });
    igual(r, { asc: ['Autoeditat', 'Desconegut'], desc: ['Autoeditat', 'Desconegut'], n: 2 }, 'l\'ordre i el compte');
  } },
  { nom: 'punt de L\'Afinació: encès també si només falta un segell, i apagat si no en falta cap', sintetic: true, async fes({ pagina }) {
    igual(await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), N = await import(performance.getEntriesByType('resource').map(x => x.name).find(n => n.includes('/js/navegacio.js'))), db = A.estat.db;
      db.run('SAVEPOINT banc'); db.run("UPDATE album SET generes = '[\"Rock\"]'"); db.run("UPDATE edicio SET per_afinar = NULL, segell = 'X'"); db.run('DELETE FROM scrobble'); const a = N.hiHaPerAfinar(db);
      db.run('UPDATE edicio SET segell = NULL WHERE id = 3703'); const b = N.hiHaPerAfinar(db); db.run('ROLLBACK TO banc'); db.run('RELEASE banc'); return [a, b]; }), [false, true], 'el punt');
  } },
  { nom: 'Projekt Records passa a Projekt, un sol cop (Edició.segell, meta)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const corre = () => pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), SA = await import('./js/segellsafi.js?v=1'); const c = SA.calProjekt(A.estat.db); if (c) await A.canvia(db => SA.ajustaProjekt(db)); return c; });
    igual([await corre(), await corre()], [true, false], 'un sol cop'); await esperaDesat(); igual(segell(consulta, 3704), 'Projekt', 'el nom');
  } },
  { nom: 'L\'Afinació: amb molts discos sense segell se\'n pinten 40, i «Mostra\'n més» n\'afegeix', sintetic: true, async fes({ pagina, esperaDesat }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => { for (let i = 0; i < 60; i++) { db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, 3700)', [3800 + i, 'Munt ' + i]); db.run("INSERT INTO edicio (id, album_id, durada_total, app_escolta) VALUES (?, ?, 40, 'amazon')", [3800 + i, 3800 + i]); } }); }); await esperaDesat();
    await obreAfi(pagina); igual(await pagina.locator('#afiSegells .afi-segell').count(), 40, 'al principi'); await pagina.click('#afiSegells [data-messegells]'); cal(await pagina.locator('#afiSegells .afi-segell').count() > 60, 'després, més');
  } },
];
