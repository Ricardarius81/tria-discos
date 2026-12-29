// Les comprovacions de l'obra XXXI: «Ignora», amb les opcions a sota del seu botó i del seu vermell (ACT-1117), i una sola regla per a
// «sempre»: el que és a l'arxiu no s'ignora mai sol (ACT-1118). Fitxer propi (ACT-756). Camps: Scrobble.album, Scrobble.artista,
// Scrobble.estat, Edició.Emparellaments, Artista.nom_canonic i variants, meta (ignora-sempre, ignora-discs).
import { obreSessio, obreIgnora } from './cara.mjs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const MIN = 60e3;
const sona = (lb, hores, album, art, n = 6, pista = null) => { const t = Date.now() - hores * 3600e3;
  for (let i = 0; i < n; i++) lb.escoltes.push({ compte: 'crimsonnnn', listened_at: Math.floor((t + i * 5 * MIN) / 1000), recording_msid: `msid-xxxi-${album}-${art}-${pista || i}`,
    track_metadata: { artist_name: art, track_name: pista || 'Pista ' + (i + 1), release_name: album, additional_info: { duration_ms: 5 * MIN } } }); };
const torna = async ({ pagina, obreSafata, esperaDesat }) => { if (await pagina.locator('[data-tornasafata]').isVisible().catch(() => false)) await pagina.click('[data-tornasafata]'); await obreSafata(); await pagina.waitForTimeout(900); await esperaDesat(); };
const targeta = pagina => pagina.locator('#safataCos [data-sftg]:not(.sf-oberta)').first();
const nou = (pagina, clau) => pagina.locator('#safataCos .sf-card', { has: pagina.locator(`[data-nou="${clau}"]`) });
const opcions = async c => (await c.locator('.sf-menu button').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim());
const estats = (consulta, album) => consulta(`SELECT estat AS e, COUNT(*) AS n FROM scrobble WHERE album = '${album}' GROUP BY estat ORDER BY estat`).map(x => x.e + ' ' + x.n).join(', ');
const meta = (consulta, clau) => JSON.parse(consulta(`SELECT valor AS v FROM meta WHERE clau = '${clau}'`)[0]?.v || '[]');
const LLARG = 'Orquestra Banc de la Riera Alta';
const UNA = 'Només aquesta vegada', DISC = 'Sempre aquest disc';

export const OBRA_XXXI = [
  { bloc: 'obra XXXI: «Ignora», a sota del seu botó, i què s\'ignora sempre (ACT-1117, ACT-1118)', async prepara({ pagina, lb, esperaDesat, obreSafata }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic, variants) VALUES (2300, 'Riera Meva', '[\"Riera Variant\"]')"); db.run("INSERT INTO album (id, titol, artista_id) VALUES (2301, 'Riu Vell', 2300)");
        db.run("INSERT INTO edicio (id, album_id, durada_total, app_escolta, emparellaments) VALUES (2301, 2301, 30, 'amazon', '[\"Riu Vell\"]')"); }); });
    if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu);
    sona(lb, 23, 'Riu Vell', 'Riera Meva'); sona(lb, 21.5, 'Riu Solt', LLARG, 1, 'Cançó Solta'); sona(lb, 20, 'Riu Nou', 'Riera Forana'); sona(lb, 18.6, 'Mar Ampla', 'Riera Meva');
    await obreSafata(); await pagina.waitForFunction(() => /Riu Nou/.test(document.querySelector('#safataCos').innerText), null, { timeout: 15000 }); await esperaDesat();
  } },
  { nom: 'ignora: amb un disc de l\'arxiu, a la sessió, només «Només aquesta vegada»', sintetic: true, async fes({ pagina }) {
    await obreSessio(pagina, 'Riu Vell'); const t = targeta(pagina); await obreIgnora(t); igual(await opcions(t), [UNA], 'les opcions');
  } },
  { nom: 'ignora: amb una cançó solta d\'un disc que no és a l\'arxiu, a la sessió, les tres opcions', sintetic: true, async fes({ pagina }) {
    await obreSessio(pagina, 'Riu Solt'); if (!/Riu Solt|Cançó Solta/.test(await targeta(pagina).innerText())) await obreSessio(pagina, 'Cançó Solta');
    const t = targeta(pagina); await obreIgnora(t); igual(await opcions(t), [UNA, DISC, 'Sempre, tot el de ' + LLARG], 'les opcions');
  } },
  { nom: 'ignora: a la sessió, les opcions són a la dreta, a sota del botó, del seu vermell, i es llegeixen a tots dos llocs, a 390 i a 360 px', sintetic: true, async fes({ pagina }) {
    const abans = await pagina.evaluate(() => document.body.dataset.lloc);
    for (const width of [390, 360]) { await pagina.setViewportSize({ width, height: 844 }); for (const lloc of ['Fora', 'Lleida']) {
      await pagina.evaluate(l => { document.body.dataset.lloc = l; }, lloc); await pagina.waitForTimeout(500); mira(await targeta(pagina).evaluate(MESURA), `sessió, ${lloc}, ${width} px`, true); } }
    await pagina.setViewportSize({ width: 390, height: 844 }); await pagina.evaluate(l => { document.body.dataset.lloc = l; }, abans);
  } },
  { nom: 'ignora: a la sessió, «Sempre aquest disc» el desa a meta amb el seu artista i l\'ignora quan torna a sonar; el mateix artista amb un altre disc, no', sintetic: true, async fes(ctx) {
    const { pagina, lb, consulta, esperaDesat } = ctx; await targeta(pagina).locator('[data-sfignoradisc]').click(); await esperaDesat();
    igual(meta(consulta, 'ignora-discs').map(x => [x.titol, x.artista]), [['Riu Solt', LLARG]], 'meta ignora-discs'); igual(estats(consulta, 'Riu Solt'), 'ignorat 1', 'Scrobble.estat');
    sona(lb, 17.2, 'Riu Solt', LLARG); sona(lb, 15.9, 'Riu Diferent', LLARG); await torna(ctx); igual([estats(consulta, 'Riu Solt'), estats(consulta, 'Riu Diferent')], ['ignorat 7', 'pendent 6'], 'quan torna a sonar');
  } },
  { nom: 'ignora: al disc nou, les tres opcions si l\'artista no és a l\'arxiu; si hi és (també per una variant o amb «feat.»), sense «tot el de»', sintetic: true, async fes(ctx) {
    const { pagina, lb } = ctx; let c = nou(pagina, 'riunou'); await obreIgnora(c); igual(await opcions(c), [UNA, DISC, 'Sempre, tot el de Riera Forana'], 'artista de fora');
    for (const width of [390, 360]) { await pagina.setViewportSize({ width, height: 844 }); await pagina.waitForTimeout(200); mira(await c.evaluate(MESURA), `disc nou, ${width} px`, false); } await pagina.setViewportSize({ width: 390, height: 844 });
    c = nou(pagina, 'marampla'); await obreIgnora(c); igual(await opcions(c), [UNA, DISC], 'artista de l\'arxiu');
    sona(lb, 14.6, 'Mar Petita', 'Riera Variant'); sona(lb, 13.3, 'Mar Convidada', 'Riera Meva [feat. Algú]'); await torna(ctx);
    for (const k of ['marpetita', 'marconvidada']) { c = nou(pagina, k); await obreIgnora(c); igual(await opcions(c), [UNA, DISC], k); }
  } },
  { nom: 'ignora: al disc nou, «Sempre, tot el de» desa el nom i treu tot el seu; no demana res més', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const c = nou(pagina, 'riunou'); await obreIgnora(c); await c.locator('[data-ignoraart]').click(); await esperaDesat();
    igual([meta(consulta, 'ignora-sempre'), estats(consulta, 'Riu Nou')], [['Riera Forana'], 'ignorat 6'], 'meta ignora-sempre i Scrobble.estat'); igual(await nou(pagina, 'riunou').count(), 0, 'encara surt'); igual(await pagina.locator('#full.obert').count(), 0, 'obre un full');
  } },
  { nom: 'ignora: un artista ignorat sempre que després té un disc a l\'arxiu: el disc compta, encara que el nom no estigui confirmat; la resta del seu, no', sintetic: true, async fes(ctx) {
    const { pagina, lb, consulta, esperaDesat } = ctx;
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); return A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (2310, 'Riera Forana')");
      [[2311, 'Riu Desat', '["Riu Desat"]'], [2312, 'Riu A Mà', null]].forEach(([id, t, em]) => { db.run('INSERT INTO album (id, titol, artista_id) VALUES (?, ?, 2310)', [id, t]); db.run("INSERT INTO edicio (id, album_id, durada_total, app_escolta, emparellaments) VALUES (?, ?, 30, 'amazon', ?)", [id, id, em]); }); }); });
    cal(r.desat, 'no s\'ha desat'); await esperaDesat(); sona(lb, 12, 'Riu Desat', 'Riera Forana'); sona(lb, 10.7, 'Riu A Mà', 'Riera Forana'); sona(lb, 9.4, 'Riu Perdut', 'Riera Forana'); await torna(ctx);
    igual(['Riu Desat', 'Riu A Mà', 'Riu Perdut'].map(a => estats(consulta, a)), ['pendent 6', 'pendent 6', 'ignorat 6'], 'Scrobble.estat');
    igual(consulta("SELECT COUNT(*) AS n FROM escolta WHERE edicio_id IN (2311, 2312)")[0].n, 2, 'escoltes dels dos discos de l\'arxiu');
  } },
  { nom: 'ignora: una sessió amb discos de l\'arxiu i de fora: «sempre» només diu els de fora, i si n\'hi ha més d\'un, pregunta quin', sintetic: true, async fes(ctx) {
    const { pagina, lb, consulta, esperaDesat } = ctx; sona(lb, 7, 'Riu Vell', 'Riera Meva'); sona(lb, 6.4, 'Font U', 'Font Una', 1, 'Font 1'); sona(lb, 6.2, 'Font Dos', 'Font Dues', 1, 'Font 2'); await torna(ctx);
    await obreSessio(pagina, 'Font'); const t = targeta(pagina); await obreIgnora(t); igual(await opcions(t), [UNA, 'Sempre un d\'aquests discos…', 'Sempre, tot el d\'un d\'aquests artistes…'], 'les opcions');
    await t.locator('[data-sfignorasempre]').click(); await pagina.waitForSelector('#full.obert [data-ignoraart]'); igual((await pagina.locator('#full [data-ignoraart]').allInnerTexts()).map(x => x.trim()), ['Font Una', 'Font Dues'], 'els artistes');
    await pagina.evaluate(() => document.querySelector('#full .tanca, #full [data-tanca]')?.click()); await pagina.keyboard.press('Escape'); await torna(ctx); await obreSessio(pagina, 'Font'); await obreIgnora(targeta(pagina));
    await targeta(pagina).locator('[data-sfignoradisc]').click(); await pagina.waitForSelector('#full.obert [data-ignoradisc]'); igual(await pagina.locator('#full [data-ignoradisc]').count(), 2, 'els discos');
    await pagina.locator('#full [data-ignoradisc]', { hasText: 'Font Dos' }).click(); await esperaDesat(); igual([estats(consulta, 'Font Dos'), estats(consulta, 'Font U'), estats(consulta, 'Riu Vell')], ['ignorat 1', 'pendent 1', 'pendent 12'], 'Scrobble.estat');
  } },
];
// On és el desplegable respecte del seu botó, i de quin color.
const MESURA = c => { const nums = x => x.match(/[\d.]+/g).map(Number), lum = v => { const f = x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(v[0]) + .7152 * f(v[1]) + .0722 * f(v[2]); };
  const b = c.querySelector('[data-sfignoramenu]'), m = c.querySelector('.sf-menu'), o = [...m.querySelectorAll('button')], B = b.getBoundingClientRect(), M = m.getBoundingClientRect(), C = c.getBoundingClientRect();
  const base = nums(getComputedStyle(c).backgroundColor), f = nums(getComputedStyle(o[0]).backgroundColor), a = f[3] ?? 1, fons = [0, 1, 2].map(i => f[i] * a + base[i] * (1 - a)), q = nums(getComputedStyle(o[0]).color), [x, y] = [lum(q), lum(fons)].sort((p, r) => r - p);
  return { dreta: Math.abs(M.right - B.right), sota: M.top - B.bottom, ample: M.width - B.width, dins: M.left >= C.left && M.right <= innerWidth, color: getComputedStyle(b).color === getComputedStyle(o[0]).color, vermell: fons[0] - base[0], c: (x + .05) / (y + .05),
    altes: o.map(e => Math.round(e.getBoundingClientRect().height)), talla: o.some(e => e.scrollWidth > e.clientWidth + 1) }; };
const mira = (r, on) => cal(r.dreta <= 1 && r.sota >= 0 && r.sota <= 14 && r.ample >= -1 && r.dins && r.color && r.vermell > 8 && r.c >= 4.5 && r.altes.every(h => h >= 44 && h <= 66) && !r.talla, on + ': ' + JSON.stringify(r));
