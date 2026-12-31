// Les comprovacions de l'obra XXXVIII (31-12): les durades i els noms de la caixa de Gould (ACT-1151, ACT-1155), els quatre botons del proper
// (ACT-1156), els segells proposats per l'àlbum (ACT-1157), el desplegable dels segells (ACT-1158) i el botó de la targeta de disc nou (ACT-1159).
// Fitxer propi (ACT-756). Camps: Part.durada, Part.nom, Edició.durada_total, Edició.portada, Edició.segell, segell_preferent.nom, meta (segells-proposats).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const canvia = (pagina, sqls) => pagina.evaluate(async s => { const A = await import('./js/arxiu.js?v=21'); const r = await A.canvia(db => { for (const [q, p] of s) db.run(q, p || []); }); if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu); }, sqls);
const obreAfi = async pagina => { await pagina.evaluate(() => { document.querySelector('[data-anar="prestatgeria"]').click(); document.querySelector('[data-psub="afi"]')?.click(); }); await pagina.waitForSelector('#afiSegells .afi-segell'); };
const toca = (pagina, clau, valor) => pagina.evaluate(([c, v]) => { const b = document.createElement('button'); b.dataset[c] = v; document.body.appendChild(b); b.click(); b.remove(); }, [clau, String(valor)]);
const caixes = (pagina, sel) => pagina.locator(sel).evaluateAll(l => l.map(b => { const r = b.getBoundingClientRect(), s = getComputedStyle(b); return { t: b.innerText.trim(), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vora: s.borderTopWidth !== '0px' && !/, 0\)$|transparent/.test(s.borderTopColor) }; }));

export const OBRA_XXXVIII = [
  { bloc: 'obra XXXVIII: la caixa de Gould, del 79 al 81 (ACT-1151, ACT-1155)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (3900, 'Glenn Gould')"], ["INSERT INTO album (id, titol, artista_id) VALUES (3901, 'Bach: The French Suites', 3900)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_ordre_rotacio) VALUES (3901, 3901, 39, 1, 'amazon', '2026-10-26')"]]);
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), G = await import('./js/gould.js?v=1'); await A.canvia(db => G.ajustaGould(db)); }); await esperaDesat();
  } },
  { nom: 'Gould: el 80 i el 81 amb els minuts del llibret, la caixa amb la suma i els noms que l\'streaming troba; el que Ricard ha canviat no es toca, i un sol cop (Part.durada, Part.nom, Edició.durada_total)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const ed = consulta('SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.artista_id = 3900')[0].id, p = n => consulta('SELECT nom, durada FROM part WHERE edicio_id = ? AND numero = ?', [ed, n])[0];
    await canvia(pagina, [["UPDATE part SET nom = 'Sibelius, a mà' WHERE edicio_id = ? AND numero = 63", [ed]]]); const v52 = p(52);
    const corre = () => pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), G = await import('./js/gould.js?v=1'); const c = G.calFinalGould(A.estat.db); if (c) await A.canvia(db => G.ajustaFinalGould(db)); return c; });
    igual([await corre(), await corre()], [true, false], 'un sol cop'); await esperaDesat();
    igual([p(79), p(80), p(81)], [{ nom: 'Glenn Gould: Concert Dropout', durada: 54 }, { nom: 'Glenn Gould Discusses His Goldberg Variations with Tim Page', durada: 51 }, { nom: 'Glenn Gould über Johann Sebastian Bach', durada: 37 }], 'els tres darrers');
    igual([consulta('SELECT durada_total AS d FROM edicio WHERE id = ?', [ed])[0].d, consulta('SELECT COUNT(*) AS n FROM part WHERE edicio_id = ? AND durada IS NULL', [ed])[0].n], [3647, 0], 'la caixa');
    igual([p(63).nom, p(52), p(62).nom], ['Sibelius, a mà', v52, 'Bach: The English Suites Nos. 1-6, BWV 806-811 — disc 2 de 2'], 'els altres');
  } },

  { bloc: 'obra XXXVIII: els quatre botons del proper (ACT-1156)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic, proper_titol) VALUES (3950, 'Banc Quatre', 'El Que Ve')"], ["INSERT INTO preferent (id, artista_id, ordre) VALUES (3950, 3950, 90)"], ["INSERT INTO album (id, titol, artista_id) VALUES (3951, 'Un De Quatre', 3950)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta) VALUES (3951, 3951, 40, 0, 'amazon')"], ["INSERT INTO segell_preferent (id, nom, ordre, proper_artista, proper_titol) VALUES (3960, 'Banc Segell Q', 90, 'Banc Quatre', 'Del Segell')"]]); await esperaDesat();
  } },
  { nom: 'artista: dues columnes iguals i alineades, i «Canvia\'l» i «Treu-lo» amb vora de botó (artista.proper_titol)', sintetic: true, async fes({ pagina }) {
    await toca(pagina, 'artista', 3950); await pagina.waitForSelector('#s-artista [data-treuproper="3950"]');
    const b = await caixes(pagina, '#s-artista .marcador .proper-botons > *');
    igual(b.map(x => x.t), ['Escoltar ara', 'Posa\'l en rotació', 'Canvia\'l', 'Treu-lo'], 'els botons');
    cal(b[0].x === b[2].x && b[1].x === b[3].x && b[0].y === b[1].y && b[2].y === b[3].y && new Set(b.map(x => x.w)).size === 1 && b.every(x => x.h >= 38), 'alineats: ' + JSON.stringify(b));
    cal(b[2].vora && b[3].vora, 'amb vora: ' + JSON.stringify(b));
  } },
  { nom: 'segell: «Treu-lo», sol, a tota l\'amplada (segell_preferent.proper_titol)', sintetic: true, async fes({ pagina }) {
    await toca(pagina, 'segell', 3960); await pagina.waitForSelector('#full.obert [data-segtreuproper="3960"]'); await pagina.waitForTimeout(250);
    const b = await caixes(pagina, '#full .marcador .proper-botons > *'); igual(b.length, 3, 'els botons');
    cal(b[0].y === b[1].y && b[0].w === b[1].w && b[0].h === b[1].h && b[2].x === b[0].x && b[2].x + b[2].w === b[1].x + b[1].w && b[2].vora, 'alineats: ' + JSON.stringify(b));
  } },

  { bloc: 'obra XXXVIII: els segells per l\'àlbum, i el desplegable (ACT-1157, ACT-1158)', async prepara({ pagina, esperaDesat, fonts }) {
    fonts.actiu = true; const l = (...n) => n.map(name => ({ label: { name } }));
    fonts.mb.perGrup['ba0c0000-0000-0000-0000-000000000001'] = [{ date: '2011', 'label-info': l('Reedicions Banc') }, { date: '1996-09', 'label-info': l('Original Banc', 'Quart Banc') }, { date: '1990', status: 'Bootleg', 'label-info': l('Pirata Banc') }, { 'label-info': l('Sense Data Banc') }];
    fonts.mb.perGrup['ba0c0000-0000-0000-0000-000000000002'] = [{ date: '2026', 'label-info': l('[no label]') }];
    fonts.mb.releases['banc-rel-x1'] = { 'label-info': l('Exacte Banc') };
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (3980, 'Banc Per Album')"], ["INSERT INTO album (id, titol, artista_id) VALUES (3981, 'Reeditat', 3980), (3982, 'Autoeditat A', 3980), (3983, 'Exacte', 3980), (3984, 'Falla Primer', 3980), (3985, 'Portada A Ma', 3980)"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, portada, release_mbid) VALUES (3981, 3981, 40, 1, 'amazon', 'release-group/ba0c0000-0000-0000-0000-000000000001', NULL), (3982, 3982, 40, 1, 'amazon', 'release-group/ba0c0000-0000-0000-0000-000000000002', NULL), (3983, 3983, 40, 1, 'amazon', 'release-group/ba0c0000-0000-0000-0000-000000000001', 'banc-rel-x1'), (3984, 3984, 40, 1, 'amazon', NULL, 'banc-rel-x4'), (3985, 3985, 40, 1, 'amazon', 'drive:banc', NULL)"]]); await esperaDesat();
  } },
  { nom: 'proposta: sense edició exacta, els segells de l\'àlbum, del més antic al més nou; amb edició exacta, mana ella (Edició.portada, Edició.release_mbid, meta segells-proposats)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), SA = await import('./js/segellsafi.js?v=1'); await SA.busca(A.estat.db, lot => A.canvia(SA.desaPropostes(lot)), { pausa: 1 }); }); await esperaDesat();
    const p = JSON.parse(consulta("SELECT valor AS v FROM meta WHERE clau = 'segells-proposats'")[0].v);
    igual([3981, 3982, 3983, 3985].map(i => p[i]?.n ?? null), [['Original Banc', 'Quart Banc', 'Reedicions Banc'], ['Autoeditat'], ['Exacte Banc'], null], 'les propostes');
    igual(consulta('SELECT COUNT(*) AS n FROM edicio WHERE id BETWEEN 3981 AND 3985 AND segell IS NOT NULL')[0].n, 0, 'Edició.segell, sense tocar');
  } },
  { nom: 'errors: el que falla es torna a provar un cop al final de la mateixa passada (meta segells-proposats)', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), SA = await import('./js/segellsafi.js?v=1'), vell = window.fetch, lots = []; let n = 0;
      window.fetch = u => String(u).includes('banc-rel-x4') ? Promise.resolve(++n === 1 ? new Response('', { status: 503 }) : new Response(JSON.stringify({ 'label-info': [{ label: { name: 'A La Segona' } }] }))) : vell(u);
      try { await SA.busca(A.estat.db, async l => { lots.push(...l); }, { pausa: 1 }); } finally { window.fetch = vell; } return [n, lots.find(([id]) => id === 3984)?.[1].n]; });
    igual(r, [2, ['A La Segona']], 'dues crides i la proposta');
  } },
  { nom: 'L\'Afinació: diu quan el segell és de l\'àlbum i no de l\'edició exacta', sintetic: true, async fes({ pagina }) {
    await obreAfi(pagina); const t = async id => (await pagina.locator(`#afiSegells [data-senseg="${id}"]`).innerText()).replace(/\s+/g, ' ');
    cal(/segells de l'àlbum/.test(await t(3981)), 'sense avís: ' + await t(3981)); cal(!/de l'àlbum/.test(await t(3983)), 'avís de més: ' + await t(3983));
  } },
  { nom: 'desplegable: els preferents primer, A-Z i amb ★; el valor que es desa va sense ★, i des de L\'Afinació es veu sencer, com des de la fitxa (segell_preferent.nom, Edició.segell)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const prefs = consulta('SELECT nom FROM segell_preferent').map(r => r.nom).sort((a, b) => a.localeCompare(b, 'ca', { sensitivity: 'base' }));
    await pagina.click('#afiSegells [data-senseg="3981"] [data-segellfitxa]'); await pagina.waitForSelector('#full.obert #selSegFitxa'); await pagina.waitForTimeout(300);
    igual((await pagina.locator('#selSegFitxa option').allInnerTexts()).slice(1, 1 + prefs.length), prefs.map(n => '★ ' + n), 'els preferents'); igual(await pagina.locator('#full.complet').count(), 1, 'a pantalla completa');
    await pagina.click('#full .despl:has(#selSegFitxa) .despl-toc'); await pagina.waitForSelector('#full .despl-llista');
    const g = await pagina.evaluate(() => { const l = document.querySelector('#full .despl-llista').getBoundingClientRect(), f = document.querySelector('#full').getBoundingClientRect(); return { dins: l.top >= f.top && l.bottom <= f.bottom && l.left >= f.left && l.right <= f.right, h: Math.round(l.height) }; });
    cal(g.dins && g.h > 200, 'la llista, tallada: ' + JSON.stringify(g));
    await pagina.locator('#full .despl-llista [role="option"]', { hasText: prefs[0] }).first().click(); await pagina.click('#full [data-desasegellfitxa]'); await esperaDesat(); await pagina.waitForTimeout(300);
    igual([consulta('SELECT segell AS s FROM edicio WHERE id = 3981')[0].s, await pagina.locator('#full.obert').count(), await pagina.locator('#afiSegells .afi-segell').count() > 0], [prefs[0], 0, true], 'desat, i de tornada a la llista');
  } },

  { bloc: 'obra XXXVIII: la targeta de disc nou (ACT-1159)', async prepara({ pagina, lb, esperaDesat, obreSafata }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (3990, 'Banc Boto')"], ["INSERT INTO album (id, titol, artista_id) VALUES (3991, 'Un Que Ja Tinc', 3990)"], ["INSERT INTO edicio (id, album_id, durada_total, app_escolta) VALUES (3991, 3991, 30, 'amazon')"]]);
    const t = Date.now() - 20 * 3600e3; for (let i = 0; i < 6; i++) lb.escoltes.push({ compte: 'crimsonnnn', listened_at: Math.floor((t + i * 300e3) / 1000), recording_msid: 'msid-xxxviii-' + i, track_metadata: { artist_name: 'Banc Boto', track_name: 'Pista ' + (i + 1), release_name: 'Tot Un Altre Nom', additional_info: { duration_ms: 300e3 } } });
    await obreSafata(); await pagina.waitForSelector('#safataCos [data-nou="totunaltrenom"]', { timeout: 15000 }); await esperaDesat();
  } },
  { nom: '«És d\'un disc que ja tinc» és un botó, amb la mateixa cara que els altres de la targeta, i «Ignora» hi cap al costat', sintetic: true, async fes({ pagina }) {
    for (const w of [390, 360]) { await pagina.setViewportSize({ width: w, height: 844 }); await pagina.waitForTimeout(100);
      const r = await pagina.evaluate(() => { const c = document.querySelector('[data-nou="totunaltrenom"]'), v = b => { const s = getComputedStyle(b); return [s.backgroundColor, s.borderTopColor, s.borderTopWidth, s.textDecorationLine].join('|'); }, b = c.querySelector('[data-sdobre]'), n = c.querySelector('[data-sfnou$="|rotacio"]'), i = c.querySelector('[data-sfignoramenu]'), R = x => x.getBoundingClientRect();
        return { iguals: v(b) === v(n), junts: Math.abs(R(b).y + R(b).height / 2 - R(i).y - R(i).height / 2) < 3 && R(i).right <= R(c).right + 1 && R(b).right < R(i).left, alt: Math.round(R(b).height), cara: v(b) }; });
      cal(r.iguals && r.junts && r.alt >= 38, w + ' px: ' + JSON.stringify(r)); }
    await pagina.setViewportSize({ width: 390, height: 844 });
  } },
];
