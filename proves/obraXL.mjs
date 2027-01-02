// Les comprovacions de l'obra XL (02-01-2027): la vista ampla del portàtil (ACT-523) a Inici, a la safata, a la fitxa de l'artista i a
// l'avís (ACT-1178). Fitxer propi (ACT-756). Camps: cap; es mira la mida de les fotos i de les portades, i el mòbil, com estava.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const mida = async (pagina, width, height) => { await pagina.setViewportSize({ width, height }); await pagina.waitForTimeout(250); };
const caixes = (pagina, sel) => pagina.evaluate(s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect()).filter(b => b.width).map(b => ({ x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), dreta: Math.round(b.right) })), sel);
const files = q => new Set(q.map(b => b.y)).size, columnes = q => new Set(q.map(b => b.x)).size;
const PORTATILS = [[1366, 650], [1280, 585], [900, 600]], MOBILS = [[390, 844], [360, 780]];

export const OBRA_XL = [
  { bloc: 'obra XL: la vista ampla del portàtil, també a les pantalles que van venir després (ACT-523, ACT-1178)' },
  { nom: 'Inici, al portàtil: tot en una pantalla i les set fotos en una fila, de la mateixa mida; al mòbil, tres columnes com sempre', sintetic: true, async fes({ pagina }) {
    await pagina.evaluate(() => document.getElementById('btInici').click()); await pagina.waitForSelector('#s-inici.activa');
    for (const [w, h] of PORTATILS) { await mida(pagina, w, h);
      const q = await caixes(pagina, '#s-inici .ini-col .ini-tile'), alt = await pagina.evaluate(() => document.documentElement.scrollHeight), on = `a ${w}×${h}: `;
      cal(alt <= h, on + `Inici fa ${alt} px i no cap a la pantalla`);
      cal(q.length === 7 && files(q) === 1, on + `les fotos no són en una fila: ` + JSON.stringify(q));
      cal(Math.max(...q.map(b => b.w)) - Math.min(...q.map(b => b.w)) <= 1 && q.at(-1).dreta <= w, on + 'les fotos no són iguals o surten de la pantalla: ' + JSON.stringify(q)); }
    for (const [w, h] of MOBILS) { await mida(pagina, w, h);
      const q = await caixes(pagina, '#s-inici .ini-col .ini-tile'), alt = await pagina.evaluate(() => document.documentElement.scrollHeight), toca = (w - 28 - 24) / 3;
      cal(columnes(q) === 3 && files(q) === 3 && q.every(b => Math.abs(b.w - toca) <= 1) && alt <= h, `al mòbil, a ${w} px, Inici ha canviat (${alt} px d'alt): ` + JSON.stringify(q)); }
    await mida(pagina, 390, 844);
  } },
  { nom: 'la safata, al portàtil: quatre portades per fila i la targeta a 760 px com a màxim; al mòbil, tres per fila i a tot l\'ample', sintetic: true, async fes({ pagina, obreSafata }) {
    await obreSafata(); await pagina.waitForSelector('#safataCos .sf-cobs:not(.un) .sf-cob');
    const cols = () => pagina.evaluate(() => getComputedStyle(document.querySelector('#safataCos .sf-cobs:not(.un)')).gridTemplateColumns.split(' ').length);
    await mida(pagina, 1366, 650);
    const q = await caixes(pagina, '#safataCos .sf-cob'), t = await caixes(pagina, '#safataCos .sf-card');
    cal(await cols() === 4 && q.every(b => b.w < 190) && t.length && t.every(b => b.w <= 760), 'al portàtil: ' + JSON.stringify([await cols(), q, t]));
    for (const [w, h] of MOBILS) { await mida(pagina, w, h); const m = await caixes(pagina, '#safataCos .sf-card');
      cal(await cols() === 3 && m.every(b => b.x === m[0].x && Math.abs(b.x + b.dreta - w) <= 1), `al mòbil, a ${w} px, la safata ha canviat: ` + JSON.stringify([await cols(), m])); }
    await mida(pagina, 390, 844);
  } },
  { nom: 'l\'avís, al portàtil, no travessa la capçalera (520 px com a màxim)', sintetic: true, async fes({ pagina }) {
    await mida(pagina, 1366, 650);
    await pagina.evaluate(async () => { document.getElementById('avis').classList.add('obert'); (await import('./js/avis.js?v=1')).colloca(); });
    const [a] = await caixes(pagina, '#avis'); cal(a.w > 150 && a.w <= 520, 'l\'avís fa ' + a.w + ' px');
    await pagina.evaluate(() => document.getElementById('avis').classList.remove('obert')); await mida(pagina, 390, 844);
  } },
  { nom: 'la fitxa de l\'artista, al portàtil: les tres portades de mida normal; al mòbil, a tot l\'ample', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('pref'); await pagina.evaluate(() => document.querySelector('#s-faristol [data-artista]').click()); await pagina.waitForSelector('#s-artista.activa .tp-cob');
    await mida(pagina, 1366, 650);
    const q = await caixes(pagina, '#s-artista .tp-cob'); cal(q.length && q.every(b => b.w < 190), 'al portàtil: ' + JSON.stringify(q));
    await mida(pagina, 390, 844);
    const [g] = await caixes(pagina, '#s-artista .tres-port'), [s] = await caixes(pagina, '#s-artista'); cal(g.w >= s.w - 40, 'al mòbil, la filera s\'ha estret: ' + JSON.stringify([g, s]));
  } },
];
