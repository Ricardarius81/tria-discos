// Les comprovacions de l'obra XXXIX (31-12): els segells proposats, amb MusicBrainz fallant més de la meitat de les vegades (ACT-1163 a ACT-1165).
// Fitxer propi (ACT-756). Camps: Edició.portada, Edició.release_mbid, Edició.segell, scrobble.caa_release_mbid, meta (segells-proposats).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const canvia = (pagina, sqls) => pagina.evaluate(async s => { const A = await import('./js/arxiu.js?v=21'); const r = await A.canvia(db => { for (const [q, p] of s) db.run(q, p || []); }); if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu); }, sqls);
const REL = 'ba0c0039-0000-0000-0000-00000000000';
// Una passada amb un MusicBrainz que falla les primeres vegades que diu «falla» (per identificador); torna les crides de cada un i els lots.
const passada = (pagina, falla, opcions = {}) => pagina.evaluate(async ([falla, op]) => {
  const A = await import('./js/arxiu.js?v=21'), SA = await import('./js/segellsafi.js?v=1'), vell = window.fetch, crides = {}, lots = []; let total = 0;
  window.fetch = async u => { const k = Object.keys(falla).find(x => String(u).includes(x)); if (!k) return String(u).includes('musicbrainz') ? new Response('{}') : vell(u);
    total++; crides[k] = (crides[k] || 0) + 1; return crides[k] <= falla[k] ? new Response('', { status: 503 }) : new Response(JSON.stringify({ 'label-info': [{ label: { name: 'Segell ' + k.slice(-1) } }] })); };
  try { await SA.busca(A.estat.db, async l => { lots.push(l.map(([id, x]) => [id, x])); if (op.desa) await A.canvia(SA.desaPropostes(l)); }, { pausa: 1, ...(op.cada === undefined ? {} : { cada: op.cada }) }); } finally { window.fetch = vell; }
  return { crides, lots, total };
}, [falla, opcions]);

export const OBRA_XXXIX = [
  { bloc: 'obra XXXIX: els segells proposats, amb un MusicBrainz que falla (ACT-1163 a ACT-1165)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["DELETE FROM meta WHERE clau = 'segells-proposats'"], ["UPDATE edicio SET segell = 'Banc Altres' WHERE TRIM(COALESCE(segell, '')) = ''"],
      ["INSERT INTO artista (id, nom_canonic) VALUES (4000, 'Banc Insistent')"], ["INSERT INTO album (id, titol, artista_id) VALUES (4001, 'Respon A La Setena', 4000), (4002, 'Portada De Release', 4000), (4003, 'Mai Respon', 4000), (4004, 'Portada A Ma', 4000), (4005, 'No En Diu Cap', 4000), (4008, 'Caixa Sense Portada', 4000)"],
      [`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, portada, portada_origen, release_mbid) VALUES (4001, 4001, 40, 1, 'amazon', NULL, NULL, '${REL}1'),
        (4002, 4002, 40, 1, 'amazon', 'release/${REL}2', 'escolta', NULL), (4003, 4003, 40, 1, 'amazon', NULL, NULL, '${REL}3'), (4004, 4004, 40, 1, 'amazon', 'drive:banc', 'pujada', NULL), (4005, 4005, 40, 1, 'amazon', NULL, NULL, '${REL}5'), (4008, 4008, 40, 0, 'amazon', NULL, NULL, NULL)`],
      ["INSERT INTO part (edicio_id, numero, nom, durada, rotacio_actual, portada) VALUES (4008, 1, 'Disc u', 40, 1, 'release/ba0c0039-0000-0000-0000-000000000009')"],
      ["INSERT INTO meta (clau, valor) VALUES ('segells-proposats', ?)", [JSON.stringify({ 4005: { r: REL + '5', n: [] } })]]]); await esperaDesat();
  } },
  { nom: 'portada «release/…»: el segell es demana a aquesta edició, i no surt com a segell de l\'àlbum (Edició.portada)', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), SA = await import('./js/segellsafi.js?v=1'); return SA.perPreguntar(A.estat.db).map(x => [x.id, x.release]).sort((a, b) => a[0] - b[0]); });
    igual(r, [[4001, REL + '1'], [4002, REL + '2'], [4003, REL + '3']], 'els que es pregunten');
  } },
  { nom: 'errors: insisteix fins a vuit vegades per disc dins de la mateixa passada, i el que no respon queda per a la propera (meta segells-proposats)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const r = await passada(pagina, { [REL + '1']: 6, [REL + '2']: 0, [REL + '3']: 99 }, { desa: true }); await esperaDesat();
    igual(Object.fromEntries(Object.entries(r.crides).sort()), { [REL + '1']: 7, [REL + '2']: 1, [REL + '3']: 8 }, 'les crides');
    const p = JSON.parse(consulta("SELECT valor AS v FROM meta WHERE clau = 'segells-proposats'")[0].v);
    igual([p[4001], p[4002], p[4003] ?? null], [{ r: REL + '1', n: ['Segell 1'] }, { r: REL + '2', n: ['Segell 2'] }, null], 'les propostes');
    igual(consulta('SELECT COUNT(*) AS n FROM edicio WHERE id BETWEEN 4001 AND 4008 AND segell IS NOT NULL')[0].n, 0, 'Edició.segell, sense tocar');
  } },
  { nom: 'L\'Afinació: cada disc sense proposta diu per què, i els que en tenen no (meta segells-proposats, Edició.portada, Edició.release_mbid)', sintetic: true, async fes({ pagina }) {
    await pagina.evaluate(() => { document.querySelector('[data-anar="prestatgeria"]').click(); document.querySelector('[data-psub="afi"]')?.click(); }); await pagina.waitForSelector('#afiSegells .afi-segell');
    const t = async id => (await pagina.locator(`#afiSegells [data-senseg="${id}"] .hmeta`).innerText()).replace(/\s+/g, ' ').replace(/^.*?· /, '');
    igual([await t(4003), await t(4004), await t(4005)], ['MusicBrainz encara no ha respost', 'sense enllaç a MusicBrainz', 'MusicBrainz no en diu cap'], 'els motius');
    igual(await t(4008), 'sense enllaç a MusicBrainz', 'la caixa que ensenya la portada del disc viu');
    cal(!/MusicBrainz|àlbum/.test(await t(4001) + await t(4002)), 'motiu de més: ' + await t(4001) + ' / ' + await t(4002));
    for (const w of [390, 360]) { await pagina.setViewportSize({ width: w, height: 844 }); await pagina.waitForTimeout(100);
      const g = await pagina.evaluate(() => [...document.querySelectorAll('#afiSegells .afi-segell.curta')].map(f => { const m = f.querySelector('.hmeta').getBoundingClientRect(), b = f.querySelector('.sf-chips button').getBoundingClientRect(); return m.right <= b.left + 1 && b.right <= innerWidth && f.getBoundingClientRect().height < 110; }));
      cal(g.length === 4 && g.every(Boolean), w + ' px, trepitjat: ' + JSON.stringify(g)); }
    await pagina.setViewportSize({ width: 390, height: 844 }); await pagina.locator('#afiSegells').evaluate(x => x.scrollIntoView());
  } },
  { nom: 'el que ha arribat es desa pel camí i no només al final; amb MusicBrainz caigut, plega (meta segells-proposats)', sintetic: true, async fes({ pagina, esperaDesat }) {
    await canvia(pagina, [["DELETE FROM meta WHERE clau = 'segells-proposats'"]]); await esperaDesat();
    const r = await passada(pagina, { [REL + '1']: 0, [REL + '2']: 0, [REL + '3']: 0, [REL + '5']: 0 }, { cada: 0 }); igual(r.lots.map(l => l.length), [1, 1, 1, 1], 'un lot per resposta');
    await canvia(pagina, [["INSERT INTO album (id, titol, artista_id) VALUES (4006, 'Caigut 6', 4000), (4007, 'Caigut 7', 4000)"], [`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, release_mbid) VALUES (4006, 4006, 40, 1, 'amazon', '${REL}6'), (4007, 4007, 40, 1, 'amazon', '${REL}7')`]]); await esperaDesat();
    const c = await passada(pagina, Object.fromEntries([1, 2, 3, 5, 6, 7].map(i => [REL + i, 99]))); igual([c.total, c.lots.length], [20, 0], 'vint errors seguits i prou');
  } },
];
