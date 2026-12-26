// Les comprovacions de l'obra XXV: les dues franges de preguntes, a la mateixa alçada i amb el mateix marge (ACT-1096, ACT-1098). Fitxer propi (ACT-756).
// Cap camp: és css/faristol.css (.franja-rot). La de Discos en Rotació guardava 58 px per a la barra de baix, que no hi és des de la
// ACT-881, i amb la pantalla baixada fins al final tapava els noms de «Si no trobes res». Es mira on queda cada franja a la pantalla.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
async function reobre(pagina) {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector('[data-sub="rot"]')?.click(); });
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
}
// On és una franja: distància a baix de tot i als costats, i si la pantalla es pot baixar.
// En tornar de la safata, l'app et torna a l'alçada on eres (navegació, dos fotogrames després de pintar): s'espera que la pantalla
// es quedi quieta on la prova la vol, i si no s'hi queda, falla, en lloc de mesurar un altre lloc.
const lloc = (pagina, sel, alFinal) => pagina.evaluate(async ({ sel, alFinal }) => {
  const dos = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), vull = () => alFinal ? document.documentElement.scrollHeight - innerHeight : 0;
  let quieta = 0;
  for (let i = 0; i < 60 && quieta < 6; i++) { if (Math.abs(scrollY - vull()) > 1) { quieta = 0; window.scrollTo(0, vull()); } else quieta++; await dos(); }
  if (quieta < 6) throw new Error('la pantalla no es queda quieta a ' + vull() + ': és a ' + scrollY);
  const b = document.querySelector(sel).getBoundingClientRect(), ample = document.documentElement.clientWidth;
  return { baix: Math.round(innerHeight - b.bottom), esquerra: Math.round(b.left), dreta: Math.round(ample - b.right), dalt: b.top, alt: b.height, esMou: document.documentElement.scrollHeight > innerHeight + 40 };
}, { sel, alFinal });
const net = ({ baix, esquerra, dreta }) => ({ baix, esquerra, dreta });

export const OBRA_XXV = [
  { bloc: 'obra XXV: les dues franges de preguntes, a la mateixa alçada (ACT-1098)', async prepara({ pagina, esperaDesat }) {
    // Una pregunta 9 a Discos en Rotació (tot en rotació des de fa 40 dies) i una pregunta 15 a la safata (tres nits a Llit).
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), fa = new Date(Date.now() - 40 * 864e5).toISOString();
      return A.canvia(db => { db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('arrencada-escoltes', ?)", [fa]);
        db.run('UPDATE edicio SET data_referencia_rotacio = ? WHERE rotacio_actual = 1', [fa]);
        db.run("INSERT INTO artista (id, nom_canonic) VALUES (1790, 'Banc XXV')"); db.run("INSERT INTO album (id, titol, artista_id) VALUES (1790, 'Banc Franja', 1790)"); db.run('INSERT INTO edicio (id, album_id, durada_total) VALUES (1791, 1790, 40)');
        [1, 2, 3].forEach(i => db.run("INSERT INTO escolta (edicio_id, data_hora, context, atencio, completitud, origen) VALUES (1791, ?, 'Llit', 'Dormir', 1, 'a mà')", [new Date(Date.now() - i * 864e5).toISOString()])); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    await esperaDesat(); await reobre(pagina);
  } },
  { nom: 'franges (ACT-1098): la de Discos en Rotació i la de la safata queden a la mateixa distància de baix i dels costats, a dalt de la pantalla i baixada fins al final', sintetic: true, async fes({ pagina, obreSafata }) {
    const mida = pagina.viewportSize();
    for (const width of [390, 360]) {
      await pagina.setViewportSize({ width, height: 844 });
      await pagina.waitForSelector('#p-rot #franjaRot:not([hidden])', { timeout: 5000 });
      const r0 = await lloc(pagina, '#franjaRot', false), r1 = await lloc(pagina, '#franjaRot', true);
      await obreSafata(); await pagina.waitForSelector('#franjaTags', { timeout: 5000 });
      const s0 = await lloc(pagina, '#franjaTags', false), s1 = await lloc(pagina, '#franjaTags', true);
      cal(r0.esMou && s0.esMou, `a ${width} px, una de les dues pantalles no es pot baixar: la prova no mira res`);
      igual(net(r0), net(s0), `a ${width} px, a dalt de la pantalla`); igual(net(r1), net(s1), `a ${width} px, baixada fins al final`);
      igual(r0.baix, 0, `a ${width} px, la franja no toca baix de tot`);
      await pagina.click('[data-tornasafata]'); await pagina.waitForSelector('#s-faristol.activa');
    }
    await pagina.setViewportSize(mida);
  } },
  { nom: 'franges (ACT-1096): amb la pantalla baixada fins al final, la franja no tapa cap icona ni cap nom de «Si no trobes res»', sintetic: true, async fes({ pagina }) {
    await reobre(pagina); await pagina.waitForSelector('#p-rot #franjaRot:not([hidden])', { timeout: 5000 });
    const f = await lloc(pagina, '#franjaRot', true);
    cal(f.esMou && f.alt > 0, 'la franja no es veu o la pantalla no es pot baixar: la prova no mira res');
    // Un nom sense mida (pantalla amagada) no pot passar per bo.
    const baixos = await pagina.evaluate(() => [...document.querySelectorAll('#noTrobo .nt-ic')].map(e => [e.querySelector('span').textContent, e.querySelector('span').getBoundingClientRect().bottom]).filter(x => x[1] > 0));
    igual(baixos.map(x => x[0]), ['Historial', 'Beck Did It Better', 'El fotimer'], 'la fila «Si no trobes res»');
    const tapats = baixos.filter(x => x[1] > f.dalt).map(x => x[0]); igual(tapats, [], 'la franja tapa');
    await pagina.evaluate(() => window.scrollTo(0, 0));
  } },
];
