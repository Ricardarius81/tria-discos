// Les comprovacions de l'obra VI — el menú «La Meva Discoteca», Inici i Tornar (v1.59 §7.7, ACT-880 a ACT-884, ACT-886 a
// ACT-888). Fitxer propi (ACT-756). Sense camp del model: tot és pantalla, i es mira la pantalla.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const visible = (pagina, sel) => pagina.evaluate(s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }, sel);
const anar = (pagina, s) => pagina.evaluate(s => document.querySelector(`[data-anar="${s}"]`).click(), s);

export const OBRA_VI = [
  { bloc: 'obra VI: el menú, Inici i Tornar (ACT-880 a ACT-884, ACT-886 a ACT-888)' },
  { nom: 'menú (ACT-881, ACT-888): Inici a la capçalera obre «La Meva Discoteca» amb tres columnes, set seccions amb il·lustració i La Cabina; la barra de baix ja no es veu', sintetic: true, async fes({ pagina }) {
    await anar(pagina, 'faristol'); await pagina.click('[data-sub="rot"]');
    cal(await visible(pagina, 'header.barra #btInici'), 'Inici no es veu a la capçalera');
    cal(!(await visible(pagina, 'nav.peu')), 'la barra de baix encara es veu');
    await pagina.click('#btInici'); await pagina.waitForSelector('#s-inici.activa');
    igual(JSON.stringify(await pagina.locator('#s-inici .ini-col h2').allInnerTexts()), JSON.stringify(['Prestatgeria', 'Faristol', 'Gramola']), 'els títols de columna');
    igual(JSON.stringify((await pagina.locator('#s-inici .ini-sec .ini-nom').allInnerTexts()).map(s => s.trim())),
      JSON.stringify(['Tots els discos', 'Agrupacions', 'Llistes de reproducció', 'En Rotació', 'Aparador', 'Historial', 'aviat']), 'les seccions, en ordre (retocs, ACT-895)');
    igual(await pagina.locator('#s-inici .ini-sec .ini-tile img').count(), 9, 'una foto per secció, Afinació i Cabina incloses (retocs, ACT-895; fotos des de la ACT-901)');
    cal(await visible(pagina, '#s-inici #btAjustos'), 'La Cabina no és al menú');
    const f = await pagina.evaluate(() => [getComputedStyle(document.querySelector('#s-inici .ini-nom')).fontFamily, getComputedStyle(document.querySelector('#s-inici .ini-col h2')).fontFamily]);
    cal(f.every(x => /Archivo/.test(x)), 'els títols i les seccions, en la lletra del títol (Archivo): ' + f.join(' | '));
  } },
  { nom: 'il·lustracions (ACT-887 c, ACT-888; fotos des de la ACT-901): nou, totes diferents; cap bitllet de fora', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(() => { const v = [...document.querySelectorAll('#s-inici .ini-tile img')].map(i => i.getAttribute('src'));
      return { n: v.length, unics: new Set(v).size, fora: v.some(s => /^https?:/.test(s)) }; });
    igual(r.n, 9, 'il·lustracions'); igual(r.unics, 9, 'il·lustracions diferents');   // retocs (ACT-895): 9, amb Llistes
    cal(!r.fora, 'una il·lustració carrega alguna cosa de fora');
  } },
  { nom: 'Tornar (ACT-883 b, c; ACT-901): una secció del menú porta Tornar, que torna al menú; a Inici no n\'hi ha; l\'«enrere» del mòbil fa el mateix', sintetic: true, async fes({ pagina }) {
    await pagina.evaluate(() => { if (!document.querySelector('#s-inici.activa')) document.getElementById('btInici').click(); });
    await pagina.click('#s-inici [data-menu="faristol:hist"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#s-faristol.activa #p-hist.activa').count(), 1, 'Historial des del menú');
    // Obra IX (c), ACT-955: Tornar no es dibuixa quan portaria a Inici; s'hi torna amb «La Meva Discoteca» (abans, Tornar).
    cal(!(await visible(pagina, '#btTornar')), 'Tornar surt quan portaria a Inici (ACT-955)');
    await pagina.click('#btInici'); await pagina.waitForTimeout(250);
    igual(await pagina.locator('#s-inici.activa').count(), 1, '«La Meva Discoteca», al menú');
    cal(!(await visible(pagina, '#btTornar')), 'a Inici, Tornar no hi ha de ser (ACT-901)');
    // L'enrere del mòbil.
    await pagina.click('#s-inici [data-menu="prestatgeria:agr"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#s-prestatgeria.activa #q-agr.activa').count(), 1, 'Agrupacions des del menú');
    await pagina.goBack(); await pagina.waitForTimeout(300);
    igual(await pagina.locator('#s-inici.activa').count(), 1, 'l\'enrere del mòbil, al menú');
    cal(!(await visible(pagina, '#btTornar')), 'a Inici, després de l\'enrere, Tornar no hi ha de ser (ACT-901)');
    await pagina.evaluate(() => { document.querySelector('[data-anar="faristol"]').click(); document.querySelector('[data-sub="rot"]').click(); });
  } },
  { nom: 'L\'Afinació i La Cabina (ACT-884 d, ACT-883 d): surten de la capçalera; al menú, el punt taronja; l\'exclamació de les còpies, a la capçalera (ACT-902)', sintetic: true, async fes({ pagina }) {
    igual(await pagina.locator('header.barra #btAfinacio, header.barra #btAjustos').count(), 0, 'L\'Afinació o La Cabina encara a la capçalera');
    await pagina.evaluate(() => document.body.classList.add('sense-copia'));
    cal(await visible(pagina, 'header.barra #btAlerta'), 'l\'exclamació no surt a la capçalera (ACT-902)');
    await pagina.evaluate(() => document.getElementById('btInici').click()); await pagina.waitForTimeout(150);
    await pagina.evaluate(() => document.body.classList.remove('sense-copia'));
    cal(await pagina.locator('#s-inici #btAfinacio #afiPunt').count() === 1, 'el punt de L\'Afinació no és a la seva il·lustració');
    await pagina.click('#s-inici #btAfinacio'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#s-prestatgeria.activa #q-afi.activa').count(), 1, 'L\'Afinació des del menú');
    cal(!(await visible(pagina, '#btTornar')), 'des de L\'Afinació, Tornar portaria a Inici i no s\'ha de dibuixar (ACT-955)');
    await pagina.evaluate(() => { document.querySelector('[data-anar="faristol"]').click(); document.querySelector('[data-sub="rot"]').click(); });
  } },
  { nom: 'L\'Aparador (ACT-883 a): Piles, Artistes Preferents i Segells Preferents, en aquest ordre', sintetic: true, async fes({ pagina }) {
    await anar(pagina, 'faristol'); await pagina.click('[data-sub="pref"]');
    igual(JSON.stringify((await pagina.locator('#p-pref > .apar-tabs > button').allInnerTexts()).map(s => s.trim())), JSON.stringify(['Piles', 'Artistes Preferents', 'Segells Preferents']), 'les tres pastilles');
    await pagina.click('[data-sub="rot"]');
  } },
];
