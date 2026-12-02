// Les comprovacions de l'obra dels retocs del 29-11: Inici amb fotos, La Cabina pantalla i obrir l'app (v1.61 §7.7, ACT-901,
// ACT-902, ACT-907 a ACT-911, ACT-917; i, del 29-11 al vespre, ACT-918 i ACT-919). Fitxer propi (ACT-756).
// Tot és pantalla, sense camp del model (§13.3), menys on es diu: tria-pantalla (amb la seva hora, t), C.caducada(),
// meta copia-alarma, meta ignora-sempre.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const tancaFull = pagina => pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
const alInici = async pagina => { await tancaFull(pagina); await pagina.evaluate(() => { if (!document.querySelector('#s-inici.activa')) document.getElementById('btInici').click(); }); await pagina.waitForSelector('#s-inici.activa'); };
const visible = (pagina, sel) => pagina.isVisible(sel);

export const OBRA_CABINA = [
  { bloc: 'obra dels retocs del 29-11: Inici amb fotos, La Cabina pantalla i obrir l\'app (ACT-901, ACT-902, ACT-909 a ACT-911, ACT-917 a ACT-919)' },
  { nom: 'obrir (ACT-918): la finestra és de 30 minuts (tria-pantalla.t); abans torna on era, després obre a Inici', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const N = await import('./js/navegacio.js?v=2'); const ara = Date.now();
      return { m: N.TRENTA_MINUTS, a: N.recent({ t: ara - 29 * 60e3 }, ara), b: N.recent({ t: ara - 31 * 60e3 }, ara), c: N.recent(null, ara) }; });
    igual(r.m, 30 * 60e3, 'la finestra (ACT-918, «Mejor 30 minutos para todo»)');
    cal(r.a && !r.b && !r.c, 'recent() amb 29 minuts, 31 minuts i sense res: ' + JSON.stringify(r));
    const prova = async (minuts, esperat, msg) => {
      await pagina.evaluate(m => { const p = { sup: 'faristol', sub: 'hist', psub: 'tots', asub: 'pref', y: 0, fitxa: null, t: Date.now() - m * 60e3 };
        for (const s of [localStorage, sessionStorage]) s.setItem('tria-pantalla', JSON.stringify(p)); }, minuts);
      const nova = await pagina.context().newPage();
      try {
        await nova.goto(new URL(pagina.url()).origin + '/index.html');
        await nova.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 }).catch(async e => { throw new Error(`als ${minuts} minuts no obre: ` + (await nova.evaluate(() => [document.querySelector('.superficie.activa')?.id, document.getElementById('entradaTxt')?.textContent, location.href].join(' | ')))); });
        await nova.waitForTimeout(400);
        igual(await nova.locator(esperat).count(), 1, msg);
      } finally { await nova.close(); }
    };
    await prova(20, '#s-faristol.activa #p-hist.activa', 'obrir de nou als 20 minuts torna a l\'Historial');
    await prova(31, '#s-inici.activa', 'obrir de nou als 31 minuts obre a Inici');
  } },
  { nom: 'inici (ACT-901, ACT-907, ACT-917): nou fotos quadrades (icones/inici/*.jpg) que carreguen, radi 12, tres per fila, nom en Archivo; el sw les guarda', sintetic: true, async fes({ pagina }) {
    await alInici(pagina);
    const r = await pagina.evaluate(async () => {
      const imgs = [...document.querySelectorAll('#s-inici .ini-tile img')];
      await Promise.all(imgs.map(i => i.complete ? null : new Promise(ok => { i.onload = i.onerror = ok; })));
      const t = document.querySelector('#s-inici .ini-cols .ini-tile');
      return { n: imgs.length, srcs: imgs.map(i => i.getAttribute('src')), carregades: imgs.filter(i => i.naturalWidth > 0).length,
        svg: document.querySelectorAll('#s-inici .ini-tile svg').length, radi: getComputedStyle(t).borderTopLeftRadius,
        quadrat: Math.abs(t.getBoundingClientRect().width - t.getBoundingClientRect().height) < 1.5,
        cols: getComputedStyle(document.querySelector('#s-inici .ini-cols')).gridTemplateColumns.split(' ').length,
        lletra: getComputedStyle(document.querySelector('#s-inici .ini-nom')).fontFamily };
    });
    igual(r.n, 9, 'fotos a Inici (set seccions, Afinació i Cabina)');
    igual(r.svg, 0, 'il·lustracions dibuixades que queden');
    igual(r.carregades, 9, 'fotos que carreguen');
    cal(r.srcs.every(s => /^icones\/inici\/(tots|agr|llis|rot|apa|hist|gram|afi|cab)\.jpg$/.test(s)), 'les adreces: ' + r.srcs.join(', '));
    igual(r.radi, '12px', 'el radi de les fotos (com les portades)');
    cal(r.quadrat, 'les fotos no són quadrades');
    igual(r.cols, 3, 'columnes per fila');
    cal(r.lletra.includes('Archivo'), 'el nom no és en Archivo: ' + r.lletra);
    const { readFileSync } = await import('node:fs');
    const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
    const falten = r.srcs.filter(s => !sw.includes(`'${s}'`));
    igual(falten.length, 0, 'fotos que el service worker no guarda: ' + falten.join(', '));
  } },
  { nom: 'inici (ACT-901): sense Tornar ni títol petit, «La Meva Discoteca» en una línia que cap; anar a Inici des d\'una secció buida el camí', sintetic: true, async fes({ pagina }) {
    await alInici(pagina);
    await pagina.click('#s-inici [data-menu="faristol:hist"]'); await pagina.waitForTimeout(200);
    cal(!(await visible(pagina, '#btTornar')), 'Tornar surt a una secció del menú, i portaria a Inici (obra IX, ACT-955)');
    await pagina.click('#btInici'); await pagina.waitForTimeout(300);
    igual(await pagina.locator('#s-inici.activa').count(), 1, 'el títol petit porta a Inici');
    cal(!(await visible(pagina, '#btTornar')), 'a Inici hi ha Tornar');
    cal(!(await visible(pagina, '#btInici')), 'a Inici hi ha el títol petit');
    const h = await pagina.evaluate(() => { const e = document.querySelector('#s-inici .ini-cap h1'), cs = getComputedStyle(e);
      return { txt: e.innerText.replace(/\s+/g, ' ').trim(), h: e.getBoundingClientRect().height, lh: parseFloat(cs.fontSize) * 1.25, sw: e.scrollWidth, cw: e.clientWidth }; });
    igual(h.txt, 'La Meva Discoteca', 'el títol d\'Inici');
    cal(h.h <= h.lh, 'el títol d\'Inici fa més d\'una línia: ' + JSON.stringify(h));
    cal(h.sw <= h.cw + 1, 'el títol d\'Inici no cap a l\'amplada: ' + JSON.stringify(h));
    const cami = await pagina.evaluate(async () => (await import('./js/inici.js?v=3')).hiHaEnrere());
    cal(!cami, 'a Inici queda camí enrere');
  } },
  { nom: 'exclamació (ACT-902, ACT-919): una icona pròpia a la capçalera, a l\'esquerra del Lloc, pels tres motius; ja no al títol ni a Cabina; porta a la fila del motiu', sintetic: true, async fes({ pagina }) {
    const m = await pagina.evaluate(async () => { const CB = await import('./js/cabina.js?v=1');
      return [CB.motiuAlerta({}), CB.motiuAlerta({ caducada: true }), CB.motiuAlerta({ error: true, caducada: true }), CB.motiuAlerta({ alarma: true, error: true, caducada: true })]; });
    igual(JSON.stringify(m), JSON.stringify([null, 'copia', 'error-copia', 'alarma']), 'el motiu (el més greu primer)');
    await alInici(pagina);
    igual(await pagina.locator('#btInici .alerta, #s-inici .alerta').count(), 0, 'exclamacions que queden al títol o a Cabina');
    cal(!(await visible(pagina, '#btAlerta')), 'sense motiu, la icona es veu');
    const pos = await pagina.evaluate(() => { document.body.classList.add('sense-copia'); document.body.dataset.alerta = 'copia';
      const a = document.getElementById('btAlerta'), l = document.getElementById('btLloc'); return { seguent: a.nextElementSibling === l, ab: a.getBoundingClientRect().right <= l.getBoundingClientRect().left + 1 }; });
    cal(pos.seguent && pos.ab, 'la icona no és just a l\'esquerra del Lloc: ' + JSON.stringify(pos));
    cal(await visible(pagina, '#btAlerta'), 'amb motiu, la icona no es veu');
    for (const [motiu, fila] of [['copia', 'copia'], ['alarma', 'copia'], ['error-copia', 'copia']]) {
      await pagina.evaluate(x => { document.body.dataset.alerta = x; document.body.classList.add('sense-copia'); }, motiu);
      await pagina.click('#btAlerta'); await pagina.waitForSelector('#s-cabina.activa'); await pagina.waitForTimeout(250);
      const r = await pagina.evaluate(f => { const e = document.querySelector(`#s-cabina [data-fila="${f}"]`); if (!e) return null; const b = e.getBoundingClientRect(); return { top: b.top, v: innerHeight }; }, motiu === 'copia' ? fila : motiu);
      if (motiu === 'copia') cal(r && r.top >= 0 && r.top < r.v - 40, 'la fila de la còpia no queda a la vista: ' + JSON.stringify(r));
      else cal(r === null || (r.top >= 0 && r.top < r.v - 40), `la fila de «${motiu}» hi és però no queda a la vista: ` + JSON.stringify(r));
      await alInici(pagina);
    }
    await pagina.evaluate(() => { document.body.classList.remove('sense-copia'); document.body.dataset.alerta = ''; });
  } },
  { nom: 'cabina (ACT-909, ACT-910, ACT-911): és una pantalla amb títol gran i cinc seccions amb subtítol, en ordre; les pistes de ListenBrainz, només a la seva fila', sintetic: true, async fes({ pagina }) {
    await alInici(pagina);
    await pagina.click('#s-inici #btAjustos'); await pagina.waitForSelector('#s-cabina.activa'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#full.obert').count(), 0, 'La Cabina encara s\'obre com una fulla');
    const r = await pagina.evaluate(() => ({ h1: document.querySelector('#s-cabina h1')?.innerText.trim(), lletra: getComputedStyle(document.querySelector('#s-cabina h1')).fontFamily,
      h2: [...document.querySelectorAll('#s-cabina h2')].map(e => e.innerText.trim()), txt: document.querySelector('#s-cabina').innerText }));
    igual(r.h1, 'Cabina', 'el títol');
    cal(r.lletra.includes('Archivo'), 'el títol no és en Archivo: ' + r.lletra);
    igual(JSON.stringify(r.h2), JSON.stringify(['L\'arxiu', 'La safata', 'Còpies de seguretat', 'Connexions', 'Manteniment']), 'les seccions');
    cal(!r.txt.includes('Pistes de ListenBrainz'), 'el duplicat de les pistes de ListenBrainz encara hi és');
    cal(/ListenBrainz[\s\S]{0,120}pistes/.test(r.txt), 'la fila de ListenBrainz no diu les pistes');
    cal(r.txt.includes('Pistes que s\'ignoren sempre'), 'la fila de «Pistes que s\'ignoren sempre» no hi és');
    for (const sel of ['[data-desaara], [data-connecta]', '[data-copiaara]', '[data-excel]', '[data-ignorats]', 'a[href="privadesa.html"]', '.linia-pes'])
      cal(await pagina.locator('#s-cabina ' + sel.split(', ').join(', #s-cabina ')).count() > 0, 'falta a La Cabina: ' + sel);
    cal(!(await visible(pagina, '#btTornar')), 'La Cabina oberta des d\'Inici porta Tornar, i portaria a Inici (obra IX, ACT-955)');
    await pagina.click('#btInici'); await pagina.waitForTimeout(250);
    igual(await pagina.locator('#s-inici.activa').count(), 1, '«La Meva Discoteca» de La Cabina, a Inici');
  } },
  { nom: 'cabina (ACT-909 1): entra a la memòria de navegació (tria-pantalla.sup = cabina): recarregar hi torna', sintetic: true, async fes({ pagina }) {
    await alInici(pagina);
    await pagina.click('#s-inici #btAjustos'); await pagina.waitForSelector('#s-cabina.activa');
    await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 }); await pagina.waitForTimeout(500);
    igual(await pagina.locator('#s-cabina.activa').count(), 1, 'recarregar a La Cabina');
    cal(await pagina.locator('#s-cabina h2').count() === 5, 'La Cabina tornada no està pintada');
    await alInici(pagina);
  } },
  { nom: 'pistes que s\'ignoren sempre (ACT-911): subpantalla de La Cabina amb Tornar; els noms són meta ignora-sempre', sintetic: true, async fes({ pagina, esperaDesat }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      await A.canvia(db => db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('ignora-sempre', ?)", [JSON.stringify(['Prova Ignorada'])])); });
    await esperaDesat();
    await alInici(pagina);
    await pagina.click('#s-inici #btAjustos'); await pagina.waitForSelector('#s-cabina.activa');
    await pagina.click('#s-cabina [data-ignorats]'); await pagina.waitForTimeout(250);
    igual(await pagina.locator('#full.obert').count(), 0, 'la llista s\'obre com una fulla');
    const t = await pagina.locator('#s-cabina').innerText();
    cal(t.includes('Pistes que s\'ignoren sempre') && t.includes('Prova Ignorada'), 'la subpantalla no diu el títol o el nom: ' + t.slice(0, 200));
    cal(await visible(pagina, '#btTornar'), 'la subpantalla no porta Tornar');
    igual(await pagina.locator('#s-cabina [data-cabina]').count(), 0, 'el botó «← Cabina» encara hi és');
    await pagina.click('#btTornar'); await pagina.waitForTimeout(250);
    igual(await pagina.locator('#s-cabina.activa h2').count(), 5, 'Tornar de la llista, a La Cabina');
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      await A.canvia(db => db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('ignora-sempre', '[]')")); });
    await esperaDesat(); await alInici(pagina);
  } },
  { nom: 'retocs (ACT-901): títols de les subpantalles centrats i en Archivo; el títol petit en Archivo; el punt d\'Afinació sencer; el botó de preferent més avall', sintetic: true, async fes({ pagina }) {
    await alInici(pagina);
    const p = await pagina.evaluate(() => { const t = document.querySelector('#s-inici #btAfinacio .ini-tile').getBoundingClientRect(), d = document.getElementById('afiPunt');
      d.hidden = false; const b = d.getBoundingClientRect(); d.hidden = true; return { dins: b.left >= t.left && b.right <= t.right && b.top >= t.top && b.bottom <= t.bottom, b: [b.left, b.top, b.right, b.bottom], t: [t.left, t.top, t.right, t.bottom] }; });
    cal(p.dins, 'el punt taronja d\'Afinació es talla: ' + JSON.stringify(p));
    await pagina.click('#s-inici [data-menu="faristol:rot"]'); await pagina.waitForTimeout(200);
    const s = await pagina.evaluate(() => [...document.querySelectorAll('#s-faristol .subpestanyes button, #s-prestatgeria .subpestanyes button:not([hidden])')].map(b => { const cs = getComputedStyle(b); return [b.id, cs.textAlign, cs.fontFamily.includes('Archivo')]; }));
    cal(s.length >= 6 && s.every(x => x[1] === 'center' && x[2]), 'títols de les subpantalles: ' + JSON.stringify(s));
    cal((await pagina.evaluate(() => getComputedStyle(document.getElementById('btInici')).fontFamily)).includes('Archivo'), 'el títol petit no és en Archivo');
    await pagina.locator('#reixa .coberta[data-fitxa]').first().click(); await pagina.waitForSelector('#full.obert'); await pagina.waitForTimeout(150);
    const f = await pagina.evaluate(() => { const b = document.querySelector('#full .pref-cap'), a = document.querySelector('#full .cap-art'); if (!b || !a) return null;
      return b.getBoundingClientRect().top - a.getBoundingClientRect().bottom; });
    cal(f === null || f >= 10, 'el botó de preferent no ha baixat: ' + f + ' px sota el nom');
    await tancaFull(pagina); await alInici(pagina);
  } },
];
