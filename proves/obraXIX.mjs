// Les comprovacions de l'obra XIX — les preguntes 8 i 9 a una franja de Discos en Rotació (ACT-1070). Fitxer propi (ACT-756).
// Camps: Edició.rotacio_actual, Edició.data_referencia_rotacio i l'última Escolta (els de sempre de la 8 i la 9, §8.10);
// el disparador és E.preguntesRotacio, que no canvia: canvia on es veu. La 7 es queda a la safata.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const espera = async (cond, msg, max = 10000) => { const t = Date.now(); while (!(await cond())) { if (Date.now() - t > max) throw new Error(msg); await new Promise(r => setTimeout(r, 150)); } };
async function reobre(pagina) {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector('[data-sub="rot"]')?.click(); });
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
}
// Les preguntes 8 i 9 tal com les calcula la màquina, per id.
const preguntes = pagina => pagina.evaluate(async () => {
  const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=15');
  return E.preguntesRotacio(A.estat.db).filter(x => x.q === 8 || x.q === 9).map(x => ({ id: x.id, q: x.q, titol: x.titol }));
});

export const OBRA_XIX = [
  { bloc: 'obra XIX: les preguntes 8 i 9 a Discos en Rotació (ACT-1070)', async prepara({ pagina, esperaDesat }) {
    // Fa un mes i deu dies que van començar les escoltes, i la data de referència de tota la rotació és d'aleshores:
    // els discos de la rotació que no han sonat aquest mes reben la 9 (el grup de James Murray, entre ells).
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      const fa = new Date(Date.now() - 40 * 864e5).toISOString();
      return A.canvia(db => { db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('arrencada-escoltes', ?)", [fa]);
        db.run('UPDATE edicio SET data_referencia_rotacio = ? WHERE rotacio_actual = 1', [fa]); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    await esperaDesat(); await reobre(pagina);
  } },
  { nom: 'Rotació (ACT-1070 2): la 9 surt a la franja de baix de Discos en Rotació, amb la marca a la portada (també a la del grup), i ja no a la safata', sintetic: true, async fes({ pagina }) {
    const p = await preguntes(pagina);
    cal(p.length >= 2 && p.every(x => x.q === 9), 'el banc havia de tenir almenys dues preguntes 9: ' + JSON.stringify(p));
    await pagina.waitForSelector('#p-rot #franjaRot:not([hidden])', { timeout: 5000 });
    const f = await pagina.locator('#franjaRot').innerText();
    cal(f.includes('Encara l\'estàs estudiant?'), 'la franja no diu «Encara l\'estàs estudiant?»: ' + f);
    cal(f.includes('1 de ' + p.length), `la franja no diu «1 de ${p.length}»: ` + f);
    cal(!(await pagina.locator('#franjaRot [aria-label="Tanca"], #franjaRot .tanca').count()), 'la franja té una ✕: només ha de marxar contestant');
    const marques = await pagina.evaluate(() => [...document.querySelectorAll('#reixa .marca-preg')].map(m => m.dataset.franja));
    for (const x of p) cal(marques.some(m => m.split(',').includes(String(x.id))), `«${x.titol}» no porta la marca a la seva portada`);
    cal(await pagina.locator('#reixa .disc.grup .marca-preg').count() === 1, 'el grup no porta la marca a la seva rajola');
    // La marca no pot trepitjar res de la portada: ni la icona de les Piles (a dalt a l'esquerra), ni el ▶, ni la durada.
    const xoc = await pagina.evaluate(() => [...document.querySelectorAll('#reixa .marca-preg')].map(m => {
      const disc = m.closest('.disc'), c = disc.querySelector('.coberta').getBoundingClientRect(), r = m.getBoundingClientRect();
      const talla = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const zona = { left: c.left + 8, top: c.top + 8, right: c.left + 8 + 3 * 24, bottom: c.top + 8 + 24 };   // on van les icones de les Piles
      const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
      const res = [];
      if (cx < c.left + c.width / 2 || cy < c.top + c.height / 2) res.push('no és a baix a la dreta de la portada');
      if (talla(r, zona)) res.push('trepitja la icona de les Piles');
      for (const s of ['.escoltar', '.coberta .durada']) { const e = disc.querySelector(s); if (e && talla(r, e.getBoundingClientRect())) res.push('trepitja ' + s); }
      return res.join(', ');
    }).filter(Boolean));
    cal(!xoc.length, 'la marca xoca: ' + xoc.join(' · '));
    const posicio = await pagina.evaluate(() => getComputedStyle(document.getElementById('franjaRot')).position);
    igual(posicio, 'sticky', 'la franja no es queda fixa a baix (position)');
    await pagina.click('#btSafata'); await pagina.waitForTimeout(400);
    const s = await pagina.locator('#safataCos').innerText();
    cal(!s.includes('Un mes sense sonar') && !s.includes('Encara l\'estàs estudiant?'), 'la 9 encara surt a la safata');
  } },
  { nom: 'Rotació (ACT-1070 2): tocar la marca porta la seva pregunta a la franja; «Sí» reescriu Edició.data_referencia_rotacio, el disc segueix en rotació i la franja passa a la següent', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await reobre(pagina);
    const p = await preguntes(pagina), x = p[p.length - 1];
    await pagina.locator(`#reixa .marca-preg[data-franja~="${x.id}"], #reixa .marca-preg[data-franja*=",${x.id}"], #reixa .marca-preg[data-franja^="${x.id},"]`).first().click();
    await espera(async () => (await pagina.locator('#franjaRot').innerText()).includes(x.titol), `tocar la marca no porta «${x.titol}» a la franja`, 4000);
    await pagina.click(`#franjaRot [data-sfq9="${x.id}|si"]`);
    await esperaDesat();
    const [f] = consulta(`SELECT rotacio_actual, data_referencia_rotacio FROM edicio WHERE id = ${x.id}`);
    igual(f.rotacio_actual, 1, '«Sí» ha tret el disc de la rotació');
    cal(Date.now() - Date.parse(f.data_referencia_rotacio) < 120e3, '«Sí» no reescriu Edició.data_referencia_rotacio: ' + f.data_referencia_rotacio);
    const ara = await preguntes(pagina);
    igual(ara.length, p.length - 1, 'preguntes 8 i 9 que queden');
    await espera(async () => { const t = await pagina.locator('#franjaRot').innerText().catch(() => '');
      return !t.includes(x.titol) && (ara.length < 2 || t.includes('1 de ' + ara.length)); }, 'la franja no passa a la pregunta següent', 4000);
  } },
  { nom: 'Rotació (ACT-1070 3): la 7 es queda a la safata i no surt a la franja', sintetic: true, async fes({ pagina, esperaDesat }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      const dia = n => new Date(Date.now() - n * 864e5).toISOString();
      return A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Obra XIX')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Cinc Escoltes XIX', ?)", [ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, formats, data_referencia_rotacio) VALUES (?, 40, 0, '[\"CD\"]', ?)", [al, dia(60)]);
        const id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        for (const n of [25, 24, 23, 22, 21]) db.run("INSERT INTO escolta (edicio_id, data_hora, canal, context, atencio, completitud) VALUES (?, ?, 'CD', 'Escolta activa', 'Efectes plens', 1)", [id, dia(n)]);
      }); });
    cal(r.desat, 'no s\'ha desat: ' + r.motiu); await esperaDesat();
    await reobre(pagina);
    cal(!(await pagina.locator('#franjaRot').innerText().catch(() => '')).includes('Cinc Escoltes XIX'), 'la 7 surt a la franja de Discos en Rotació');
    await pagina.click('#btSafata'); await pagina.waitForTimeout(400);
    const s = await pagina.locator('#safataCos').innerText();
    cal(s.includes('Cinc Escoltes XIX') && s.includes('El poso en rotació?'), 'la 7 ja no surt a la safata');
  } },
];
