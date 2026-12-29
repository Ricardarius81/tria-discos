// Les comprovacions de l'obra XXX: l'avís groc, a dalt a l'esquerra; les tres respostes de «Quina edició és?», i «Més» i «Ignora» de la
// mida d'un context (ACT-1115). Fitxer propi (ACT-756). Camps: Scrobble.album, Edició.Emparellaments, meta emparellaments-rebutjats;
// l'avís i els botons no en tenen cap: es mira on són a la pantalla.
import { obreSessio } from './cara.mjs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const MIN = 60e3;
const sona = (lb, hores, album, art, n = 6) => { const t = Date.now() - hores * 3600e3;
  for (let i = 0; i < n; i++) lb.escoltes.push({ compte: 'crimsonnnn', listened_at: Math.floor((t + i * 5 * MIN) / 1000), recording_msid: `msid-xxx-${album}-${art}-${i}`,
    track_metadata: { artist_name: art, track_name: 'Pista ' + (i + 1), release_name: album, additional_info: { duration_ms: 5 * MIN } } }); };
const toca = (pagina, dades) => pagina.evaluate(d => { const b = document.createElement('button'); Object.assign(b.dataset, d); document.body.append(b); b.click(); b.remove(); }, dades);
// Un avís llarg de debò (110 lletres), sense «Desfés»: desar un enllaç de Bandcamp buit.
const avisLlarg = async pagina => { await toca(pagina, { desaenllac: '1' }); await pagina.waitForSelector('#avis.obert', { timeout: 3000 }); };
const caixes = pagina => pagina.evaluate(() => { const r = s => { const e = document.querySelector(s), b = e?.getBoundingClientRect(); return b && b.width ? { x: b.left, y: b.top, dreta: b.right, baix: b.bottom } : null; };
  return { avis: r('#avis'), franja: r('#btConnecta'), alerta: r('#btAlerta'), lloc: r('#btLloc'), safata: r('#btSafata'), torna: r('#full.obert [data-tornafull]') }; });
const xoquen = (a, b) => !!a && !!b && a.x < b.dreta && b.x < a.dreta && a.y < b.baix && b.y < a.baix;
const targeta = pagina => pagina.locator('#safataCos [data-sftg]:not(.sf-oberta)').first();
const q2 = (pagina, clau) => pagina.locator('#safataCos .sf-card', { has: pagina.locator(`[data-q2no="${clau}"]`) });

export const OBRA_XXX = [
  { bloc: 'obra XXX: l\'avís, a dalt a l\'esquerra (ACT-1115)', async prepara({ pagina, tornaFaristol }) { await tornaFaristol('rot'); } },
  { nom: 'avís: a dalt a l\'esquerra de les icones, sense tapar-ne cap ni la franja del Drive, a 390 i a 360 px, amb l\'exclamació de les còpies i sense', sintetic: true, async fes({ pagina }) {
    for (const width of [390, 360]) for (const alerta of [false, true]) {
      await pagina.setViewportSize({ width, height: 844 });
      await pagina.evaluate(a => { document.body.classList.add('desconnectat'); document.body.classList.toggle('sense-copia', a); }, alerta);
      await avisLlarg(pagina); const c = await caixes(pagina), on = `${width} px${alerta ? ', amb exclamació' : ''}: `;
      cal(c.franja && c.lloc && c.safata && !!c.alerta === alerta, on + 'falta la franja o una icona: la prova no mira res');
      // Un text de 110 lletres (un error) amb l'exclamació encesa o a 360 px pot tocar una mica la franja: dit a Ricard abans de construir (ACT-1115).
      for (const k of [...(alerta || width < 390 ? [] : ['franja']), 'alerta', 'lloc', 'safata']) cal(!xoquen(c.avis, c[k]), on + `l'avís tapa ${k}: ` + JSON.stringify([c.avis, c[k]]));
      cal(c.avis.x >= 0 && c.avis.y >= 0 && c.avis.dreta - c.avis.x > 150, on + 'on és l\'avís: ' + JSON.stringify(c.avis));
      cal(c.avis.baix - c.franja.y < 14, on + `el text llarg tapa ${Math.round(c.avis.baix - c.franja.y)} px de la franja`);
      igual(await pagina.locator('#avis').evaluate(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1), false, on + 'el text es talla');
      // Un avís de cada dia, amb un títol llarg i «Desfés»: no pot tapar mai la franja.
      await pagina.evaluate(async () => { const AV = await import('./js/avis.js?v=1'); document.getElementById('avisTxt').textContent = 'In Moll (25th Anniversary Edition) entra a En Rotació'; document.getElementById('avisBt').style.display = 'inline'; AV.colloca(); });
      const n = await caixes(pagina); for (const k of ['franja', 'alerta', 'lloc', 'safata']) cal(!xoquen(n.avis, n[k]), on + `l'avís de cada dia tapa ${k}: ` + JSON.stringify([n.avis, n[k]]));
    }
    await pagina.evaluate(() => document.body.classList.remove('desconnectat', 'sense-copia')); await pagina.setViewportSize({ width: 390, height: 844 });
  } },
  { nom: 'avís: tocar-lo el tanca i no desfà res; «Desfés» sí que desfà; sol, es tanca als cinc segons', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const id = consulta('SELECT id FROM edicio WHERE rotacio_actual = 0 ORDER BY id LIMIT 1')[0].id, rot = () => consulta(`SELECT rotacio_actual AS r FROM edicio WHERE id = ${id}`)[0].r;
    await toca(pagina, { hrot: String(id) }); await pagina.waitForSelector('#avis.obert'); await pagina.locator('#avisTxt').click(); cal(!(await pagina.locator('#avis').isVisible()), 'tocar-lo no el tanca');
    await esperaDesat(); igual(rot(), 1, 'tocar l\'avís no pot desfer: Edició.rotacio_actual');
    await pagina.evaluate(async id => { const A = await import('./js/arxiu.js?v=21'); return A.canvia(db => db.run('UPDATE edicio SET rotacio_actual = 0 WHERE id = ?', [id])); }, id); await esperaDesat();
    await toca(pagina, { hrot: String(id) }); await pagina.waitForSelector('#avis.obert'); if (await pagina.locator('#avisBt').isVisible()) { await pagina.click('#avisBt'); await esperaDesat(); igual(rot(), 0, '«Desfés»'); }
    await avisLlarg(pagina); const t = Date.now(); await pagina.waitForFunction(() => !document.querySelector('#avis.obert'), null, { timeout: 9000 }); const s = (Date.now() - t) / 1000; cal(s > 4 && s < 6.2, `s'ha tancat als ${s.toFixed(1)} s`);
  } },
  { nom: 'avís: a la fitxa d\'un disc es queda on era, sota «← Tornar»', sintetic: true, async fes({ pagina, consulta }) {
    await toca(pagina, { fitxa: String(consulta('SELECT id FROM edicio ORDER BY id LIMIT 1')[0].id) }); await pagina.waitForSelector('#full.obert.complet [data-tornafull]', { timeout: 5000 });
    await avisLlarg(pagina); const c = await caixes(pagina); cal(c.torna && !xoquen(c.avis, c.torna), 'tapa «← Tornar»: ' + JSON.stringify([c.avis, c.torna])); igual(Math.round(c.avis.y), 54, 'l\'alçada de sempre');
    await pagina.click('#full [data-tornafull]'); const d = await caixes(pagina); cal(d.avis && d.avis.y < 54, 'en tancar la fitxa no torna a dalt: ' + JSON.stringify(d.avis)); await pagina.click('#avisTxt');
  } },
  { bloc: 'obra XXX: les tres respostes de l\'edició, i «Més» i «Ignora» (ACT-1115)', async prepara({ pagina, lb, esperaDesat, obreSafata }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (2200, 'Banc Trenta')");
        [['Prat Vell', 0], ['Prat Vell Viu', 0], ['Zeta', 1]].forEach(([t, rot], i) => { const id = 2201 + i; db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, 2200)', [id, t]);
          db.run("INSERT INTO edicio (id, album_id, durada_total, app_escolta, rotacio_actual, emparellaments) VALUES (?, ?, 30, 'amazon', ?, ?)", [id, id, rot, JSON.stringify(t === 'Zeta' ? [] : [t])]); }); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    // «Zeta» d'un altre artista, una sola pista: casa pel títol, però és una cançó i no un disc.
    sona(lb, 20, 'Prat Vell Reeditat', 'Banc Trenta'); sona(lb, 18, 'Prat Vell Tardor', 'Banc Trenta'); sona(lb, 16, 'Zeta', 'Banc Forani', 1);
    await obreSafata(); await pagina.waitForFunction(() => /Prat Vell Tardor/.test(document.querySelector('#safataCos').innerText), null, { timeout: 15000 }); await esperaDesat();
  } },
  { nom: 'quina edició: tres respostes iguals, una sota l\'altra, i sense «Una altra…» encara que hi hagi més candidates', sintetic: true, async fes({ pagina }) {
    const c = q2(pagina, 'pratvellreeditat'); igual(await c.locator('[data-q2altres]').count(), 0, '«Una altra…»'); igual(await c.locator('.sf-link').count(), 0, 'enllaços a part');
    const b = await c.locator('.sf-eds button').evaluateAll(l => l.map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { t: e.innerText.replace(/\s+/g, ' ').trim(), x: Math.round(r.left), w: Math.round(r.width), y: r.top, baix: r.bottom, h: r.height, f: s.fontSize, v: s.borderTopStyle, r: s.borderTopLeftRadius }; }));
    igual(b.length, 3, 'botons'); cal(/^Sí: Prat Vell/.test(b[0].t), 'el primer: ' + b[0].t); igual([b[1].t, b[2].t], ['És un disc nou', 'És un altre disc que ja tinc'], 'els textos');
    for (const k of ['x', 'w', 'f', 'v', 'r']) igual(new Set(b.map(x => x[k])).size, 1, 'no són iguals en ' + k + ' ' + JSON.stringify(b.map(x => x[k]))); cal(b[0].baix <= b[1].y && b[1].baix <= b[2].y && b.every(x => x.h >= 44), 'no van un sota l\'altre o són petits');
  } },
  { nom: 'quina edició: «És un altre disc que ja tinc» obre l\'arxiu amb les altres candidates al davant, i triar-ne una hi porta el nom', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const primera = +(await q2(pagina, 'pratvellreeditat').locator('[data-q2si]').getAttribute('data-q2si')).split('|')[1], altra = primera === 2201 ? 2202 : 2201;
    await q2(pagina, 'pratvellreeditat').locator('[data-sdobre]').click(); await pagina.waitForSelector('#full.obert .sd-disc');
    igual(+(await pagina.locator('#full .sd-disc').first().getAttribute('data-sddisc')), altra, 'el primer de la llista'); await pagina.click(`#full [data-sddisc="${altra}"]`); await esperaDesat();
    cal(JSON.parse(consulta(`SELECT emparellaments AS e FROM edicio WHERE id = ${altra}`)[0].e).includes('Prat Vell Reeditat'), 'Edició.Emparellaments'); igual(await q2(pagina, 'pratvellreeditat').count(), 0, 'encara ho pregunta');
  } },
  { nom: 'quina edició: «És un disc nou» el passa a disc nou i es recorda; una sola cançó no diu que sigui un disc', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    igual((await q2(pagina, 'zeta').locator('[data-q2no]').innerText()).trim(), 'No és d\'aquest disc', 'una cançó');
    await q2(pagina, 'zeta').locator('[data-q2no]').click(); await esperaDesat(); cal(!/disc nou/.test(await pagina.locator('#avisTxt').innerText()), 'l\'avís diu que la cançó serà un disc nou'); igual(await pagina.locator('[data-nou="zeta"]').count(), 0, 'la cançó surt com a disc nou');
    await q2(pagina, 'pratvelltardor').locator('[data-q2no]').click(); await esperaDesat(); igual(await pagina.locator('[data-nou="pratvelltardor"]').count(), 1, 'no passa a disc nou');
    cal(/pratvelltardor/.test(consulta("SELECT valor AS v FROM meta WHERE clau = 'emparellaments-rebutjats'")[0].v), 'meta emparellaments-rebutjats');
  } },
  { nom: 'els botons: «Més» i «Ignora» són de la mida d\'un context, de costat, i només amb la vora, a 390 i a 360 px', sintetic: true, async fes({ pagina }) {
    await obreSessio(pagina, 'Prat Vell Reeditat');
    for (const width of [390, 360]) { await pagina.setViewportSize({ width, height: 844 }); await pagina.waitForTimeout(200);
      const r = await targeta(pagina).evaluate(c => { const m = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return { x: Math.round(b.left), w: Math.round(b.width), h: Math.round(b.height), y: b.top, f: s.fontSize, fons: s.backgroundColor, vora: s.borderTopWidth, talla: e.scrollWidth > e.clientWidth + 1 }; };
        const l = [...c.querySelectorAll('.sf-llocs [data-sfctx]')].slice(0, 2).map(m); return { l, mes: m(c.querySelector('[data-sftots]')), ign: m(c.querySelector('[data-sfignoramenu]')) }; });
      for (const [b, l] of [[r.mes, r.l[0]], [r.ign, r.l[1]]]) { igual([b.x, b.w, b.f], [l.x, l.w, l.f], `${width} px: posició, amplada i lletra`); cal(b.h >= 50 && b.h <= 54 && !b.talla, `${width} px: ` + JSON.stringify(b)); igual([b.fons, b.vora], ['rgba(0, 0, 0, 0)', '1px'], `${width} px: només la vora`); }
      cal(Math.abs(r.mes.y - r.ign.y) < 1, 'no són de costat'); }
    await pagina.setViewportSize({ width: 390, height: 844 });
  } },
];
