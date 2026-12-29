// Les comprovacions de l'obra XX (ACT-1073). Fitxer propi (ACT-756).
// (1) La marca «?» de la franja, dins de la portada, a 6 px del racó de baix a la dreta (abans en sortia 6 px per cada banda).
// (2) La llista sencera de contextos en l'ordre de la plegada: els sis d'habituals iguals i al mateix lloc; la resta per usos
//     dels últims 14 dies, desempat per usos de sempre, i sense cap ús l'ordre del §4.5. A la safata («Veure'ls tots»), a
//     «Apunta una escolta», a «Corregeix l'escolta» i a «Una Pila nova». Camps: Escolta.context, Escolta.data_hora.
import { obreSessio } from './cara.mjs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
async function reobre(pagina) {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector('[data-sub="rot"]')?.click(); });
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
}
// L'ordre esperat, calculat aquí des del camp (no amb la funció de l'app): els sis d'E.habituals i la resta per la regla.
const esperat = (pagina, peticio = false) => pagina.evaluate(async peticio => {
  const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
  const ll = peticio ? E.CONTEXTOS_PETICIO : E.CONTEXTOS, des = new Date(Date.now() - 14 * 864e5).toISOString();
  const n14 = {}, tot = {};
  for (const [c, n, r] of (A.estat.db.exec(`SELECT context, COUNT(*), SUM(data_hora >= '${des}') FROM escolta WHERE context IS NOT NULL GROUP BY context`)[0]?.values || [])) { tot[c] = n; n14[c] = r || 0; }
  const cap = E.habituals(A.estat.db).filter(c => ll.includes(c) || !E.CONTEXTOS.includes(c));
  const resta = ll.filter(c => !cap.includes(c)).sort((a, b) => (n14[b] || 0) - (n14[a] || 0) || (tot[b] || 0) - (tot[a] || 0) || E.CONTEXTOS.indexOf(a) - E.CONTEXTOS.indexOf(b));
  return { cap, ordre: [...cap, ...resta], tot, n14 };
}, peticio);

export const OBRA_XX = [
  { bloc: 'obra XX: la marca dins la portada i l\'ordre dels contextos (ACT-1073)', async prepara({ pagina, esperaDesat }) {
    // Com a l'obra XIX: la rotació fa un mes i deu dies que no sona, i hi ha preguntes 9 amb la seva marca.
    // I tres escoltes a mà amb context: Platja dues vegades fa un mes (només usos de sempre) i Amor fa tres dies.
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), EM = await import('./js/escoltama.js?v=1');
      const fa = new Date(Date.now() - 40 * 864e5).toISOString();
      const ed = A.estat.db.exec('SELECT id FROM edicio WHERE rotacio_actual = 1 ORDER BY id LIMIT 1')[0].values[0][0];
      const dia = d => new Date(Date.now() - d * 864e5).toISOString();
      return A.canvia(db => { db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('arrencada-escoltes', ?)", [fa]);
        db.run('UPDATE edicio SET data_referencia_rotacio = ? WHERE rotacio_actual = 1', [fa]);
        for (const [d, context] of [[30, 'Platja'], [31, 'Platja'], [3, 'Amor']]) EM.apunta({ edicioId: ed, canal: 'CD', inici: dia(d), context, forca: true })(db); });
    });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    await esperaDesat(); await reobre(pagina);
  } },
  { nom: 'Rotació (ACT-1073 1): la marca «?» queda sencera dins de la portada, a 6 px del racó de baix a la dreta, com la durada a l\'esquerra', sintetic: true, async fes({ pagina }) {
    await pagina.waitForSelector('#reixa .marca-preg', { timeout: 5000 });
    const fora = await pagina.evaluate(() => [...document.querySelectorAll('#reixa .marca-preg')].map(m => {
      const c = m.closest('.disc').querySelector('.coberta').getBoundingClientRect(), r = m.getBoundingClientRect();
      const res = [];
      if (r.left < c.left || r.top < c.top || r.right > c.right + 0.5 || r.bottom > c.bottom + 0.5) res.push(`surt de la portada (dreta ${Math.round(r.right - c.right)}, baix ${Math.round(r.bottom - c.bottom)})`);
      if (Math.abs(c.right - r.right - 6) > 1.5 || Math.abs(c.bottom - r.bottom - 6) > 1.5) res.push(`no és a 6 px del racó (${Math.round(c.right - r.right)}, ${Math.round(c.bottom - r.bottom)})`);
      return res.join(', ');
    }).filter(Boolean));
    cal(!fora.length, 'la marca: ' + fora.join(' · '));
  } },
  { nom: 'Safata (ACT-1073 2): «Veure\'ls tots» manté els sis de la llista plegada al mateix lloc i ordena la resta per usos (Escolta.context, data_hora)', sintetic: true, async fes({ pagina, lb, esperaDesat }) {
    // una sessió tancada de fa quatre hores, d'un sol disc, per contestar
    const t0 = Math.floor((Date.now() - 4 * 3600e3) / 1000);
    lb.escoltes.push({ compte: 'crimsonnnn', listened_at: t0, recording_msid: 'msid-banc-xx1', track_metadata: { artist_name: 'Miles Davis', track_name: 'Shhh / Peaceful', release_name: 'In a Silent Way', additional_info: { duration_ms: 283e3 } } });
    await pagina.click('#btSafata'); await pagina.waitForTimeout(1200); await esperaDesat();
    const card = () => pagina.locator('#safataCos .sf-card', { hasText: 'In a Silent Way' }).first();
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'In a Silent Way');
    await card().locator('[data-sftots]').first().waitFor({ timeout: 5000 });
    const xips = () => card().locator('[data-sfctx]').evaluateAll(b => b.map(x => x.dataset.sfctx.split('|').slice(1).join('|')).filter(x => x !== 'No ho sé'));
    const plegada = await xips();
    await card().locator('[data-sftots]').first().click(); await pagina.waitForTimeout(300);
    const oberta = await xips(), e = await esperat(pagina);
    // «Treballant» al davant quan ve del compte de feina: aquí la sessió és del personal, no n'hi ha
    igual(oberta.slice(0, plegada.length), plegada, 'en desplegar, els de la llista plegada no queden iguals i al mateix lloc');
    igual(oberta, e.ordre, `la llista sencera no segueix l'ordre dels usos (usos de sempre ${JSON.stringify(e.tot)}, de 14 dies ${JSON.stringify(e.n14)})`);
    cal(e.tot.Platja === 2 && !e.n14.Platja, 'el banc havia de tenir Platja amb dos usos de fa un mes: ' + JSON.stringify(e.tot));
    const resta = oberta.slice(e.cap.length);
    cal(resta.indexOf('Platja') < resta.indexOf('Escolta activa') || e.cap.includes('Escolta activa'), 'Platja (dos usos de sempre) havia d\'anar abans que un context sense usos');
  } },
  { nom: 'Contextos (ACT-1073 3): «Apunta una escolta», «Corregeix l\'escolta» i «Una Pila nova» porten el mateix ordre (la Pila, sense Estudi cant)', sintetic: true, async fes({ pagina, esperaDesat }) {
    await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
    await reobre(pagina);
    const id = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); return A.estat.db.exec('SELECT id FROM edicio WHERE rotacio_actual = 1 ORDER BY id LIMIT 1')[0].values[0][0]; });
    const e = await esperat(pagina);
    await pagina.locator(`[data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert');
    await pagina.click(`#full [data-escoltesfitxa="${id}"]`); await pagina.waitForSelector('#full .esc-fila .modifica', { timeout: 5000 });
    await pagina.locator('#full .esc-fila .modifica').first().click(); await pagina.waitForSelector('#full [data-corrctx]', { timeout: 5000 });
    const corr = await pagina.locator('#full .corr-tros').first().locator('[data-corrctx]').evaluateAll(b => b.map(x => x.dataset.corrctx.split('|').slice(3).join('|')).filter(x => x !== 'No ho sé'));
    igual(corr, e.ordre, '«Corregeix l\'escolta» no porta l\'ordre dels usos');
    await reobre(pagina);
    await pagina.locator(`[data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert');
    await pagina.click(`#full [data-escoltesfitxa="${id}"]`); await pagina.click(`#full [data-escoltama="${id}"]`); await pagina.waitForSelector('#selCtxMa');
    const ma = await pagina.locator('#selCtxMa option').evaluateAll(o => o.map(x => x.value).filter(v => v && v !== 'No ho sé'));
    igual(ma, e.ordre, '«Apunta una escolta» no porta l\'ordre dels usos');
    await reobre(pagina);
    await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]').catch(() => {}); await pagina.waitForSelector('#piles [data-novapila]', { timeout: 5000 });
    await pagina.click('#piles [data-novapila]'); await pagina.waitForSelector('#inNovaPila');
    const pila = await pagina.locator('#full [data-ctxnovapila]').evaluateAll(b => b.map(x => x.dataset.ctxnovapila));
    igual(pila, (await esperat(pagina, true)).ordre, '«Una Pila nova» no porta l\'ordre dels usos');
    cal(!pila.includes('Estudi cant'), '«Una Pila nova» no ha de portar Estudi cant');
    await pagina.evaluate(() => document.querySelector('#fons')?.click());
  } },
];
