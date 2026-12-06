// Les comprovacions de l'obra XI — la botonera «Si no trobes res» al final d'En Rotació: Historial i els dos pòdcasts
// (ACT-984). Fitxer propi (ACT-756).
import { readFileSync } from 'node:fs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const tancaFull = pagina => pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
const aFaristol = async (pagina, sub) => {
  await tancaFull(pagina);
  await pagina.evaluate(s => { document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector(`[data-sub="${s}"]`)?.click(); }, sub);
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
};

const BECK = 'https://music.amazon.com/podcasts/ba207eb1-e2c1-4dc0-8c94-92cc9b7abc2b/beck-did-it-better';
const FOTIMER = 'https://music.amazon.com/podcasts/bffbf5b1-f84d-4996-82df-5c353af2f8a0/el-fotimer';

export const OBRA_XI = [
  { bloc: 'obra XI: la botonera «Si no trobes res» (ACT-984)' },
  { nom: 'Si no trobes res (ACT-984): tres icones en fila al final d\'En Rotació, cadascun un terç de l\'ample, amb el rètol a sota', sintetic: true, async fes({ pagina }) {
    await aFaristol(pagina, 'rot');
    const r = await pagina.evaluate(() => {
      const caixa = document.getElementById('noTrobo'), reixa = document.getElementById('reixa');
      if (!caixa) return null;
      const ics = [...caixa.querySelectorAll('.nt-ic')];
      const fila = caixa.querySelector('.nt-fila').getBoundingClientRect();
      return {
        despres: !!(reixa.compareDocumentPosition(caixa) & Node.DOCUMENT_POSITION_FOLLOWING),
        dins: !!caixa.closest('#p-rot'),
        rotol: caixa.querySelector('.nt-rotol')?.textContent.trim(),
        filet: getComputedStyle(caixa).borderTopStyle,
        noms: ics.map(i => i.querySelector('span')?.innerText.trim()),
        imgs: ics.map(i => i.querySelector('img')?.getAttribute('src')),
        amples: ics.map(i => i.getBoundingClientRect().width / fila.width),
        tops: ics.map(i => Math.round(i.getBoundingClientRect().top)),
        quadrades: ics.map(i => { const b = i.querySelector('img').getBoundingClientRect(); return Math.abs(b.width - b.height) < 2; }),
      };
    });
    cal(r, 'no hi ha la botonera #noTrobo');
    cal(r.dins && r.despres, 'la botonera no és a En Rotació, després de la llista de discos');
    igual(r.rotol, 'Si no trobes res', 'el rètol petit de dalt');
    cal(r.filet !== 'none', 'no hi ha la línia fina de separació a dalt');
    igual(JSON.stringify(r.noms), JSON.stringify(['Historial', 'Beck Did It Better', 'El fotimer']), 'els tres rètols, en ordre');
    igual(JSON.stringify(r.imgs), JSON.stringify(['icones/inici/hist.jpg', 'icones/podcasts/beck-did-it-better.jpg', 'icones/podcasts/el-fotimer.jpg']), 'les tres imatges');
    cal(r.amples.every(a => a > 0.28 && a < 0.36), `cada icona no fa un terç de l'ample: ${r.amples.map(a => a.toFixed(2))}`);
    cal(new Set(r.tops).size === 1, 'les tres icones no van en una sola fila');
    cal(r.quadrades.every(Boolean), 'les imatges no són quadrades, com les portades');
  } },
  { nom: 'Si no trobes res (ACT-984): Historial porta a l\'Historial i els pòdcasts obren la seva pàgina d\'Amazon Music, fora de l\'app', sintetic: true, async fes({ pagina }) {
    await aFaristol(pagina, 'rot');
    const enllacos = await pagina.evaluate(() => [...document.querySelectorAll('#noTrobo a.nt-ic')].map(a => ({ href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel') })));
    igual(JSON.stringify(enllacos.map(e => e.href)), JSON.stringify([BECK, FOTIMER]), 'les adreces dels pòdcasts');
    cal(enllacos.every(e => e.target === '_blank' && /noopener/.test(e.rel || '')), 'els pòdcasts no s\'obren fora de l\'app');
    await pagina.click('#noTrobo .nt-ic[data-sub="hist"] img'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#s-faristol.activa #p-hist.activa').count(), 1, 'tocar la imatge de l\'Historial no porta a l\'Historial');
    await aFaristol(pagina, 'rot');
  } },
  { nom: 'Si no trobes res (ACT-984): les tres imatges es guarden per veure-les sense connexió', sintetic: true, async fes() {
    const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
    for (const f of ['icones/inici/hist.jpg', 'icones/podcasts/beck-did-it-better.jpg', 'icones/podcasts/el-fotimer.jpg'])
      cal(sw.includes(`'${f}'`), `${f} no és a FITXERS de sw.js`);
  } },
];
