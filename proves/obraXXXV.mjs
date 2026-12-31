// Les comprovacions de l'obra XXXV: a La Prestatgeria, la portada d'una caixa és la de la caixa, i on s'escolta, la del disc viu (ACT-1139).
// Fitxer propi (ACT-756). Camps: Edició.portada, Part.portada, Part.rotacio_actual.
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(JSON.stringify(a) === JSON.stringify(b), `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const canvia = (pagina, sqls) => pagina.evaluate(async s => { const A = await import('./js/arxiu.js?v=21'); const r = await A.canvia(db => { for (const [q, p] of s) db.run(q, p || []); }); if (!r.desat) throw new Error('no s\'ha desat: ' + r.motiu); }, sqls);
// La portada que rep cada pantalla (una referència inventada no carrega, i la img es treu sola).
const portades = (pagina, id) => pagina.evaluate(async id => {
  const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), F = await import('./js/afinacio.js?v=4'), db = A.estat.db;
  const af = F.llistaAfinacio(db), de = l => l.find(x => x.id === id)?.portada ?? null;
  return { tots: de(D.totsElsDiscos(db)), afinacio: de([...af.marcats, ...af.resta]), rotacio: de(D.rotacio(db)), fitxa: D.fitxa(db, id).portada };
}, id);

export const OBRA_XXXV = [
  { bloc: 'obra XXXV: la portada de la caixa, a La Prestatgeria (ACT-1139)', async prepara({ pagina, esperaDesat }) {
    await canvia(pagina, [["INSERT INTO artista (id, nom_canonic) VALUES (3000, 'Banc Caixa C')"], ["INSERT INTO album (id, titol, artista_id, conjunt) VALUES (3001, 'Integral C', 3000, 'banc-xxxv'), (3002, 'Company C', 3000, 'banc-xxxv')"],
      ["INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, portada, portada_origen, data_ordre_rotacio) VALUES (3001, 3001, 100, 1, 'amazon', 'release/banc-caixa-c', 'triada', '2026-01-01'), (3002, 3002, 40, 0, 'amazon', 'release/banc-company', 'triada', NULL)"],
      ["INSERT INTO part (id, edicio_id, numero, nom, durada, rotacio_actual, portada) VALUES (3011, 3001, 1, 'Disc Viu C', 50, 1, 'release/banc-viu'), (3012, 3001, 2, 'Disc Dos C', 50, 0, NULL)"]]); await esperaDesat();
  } },
  { nom: 'caixa: Tots els discos i L\'Afinació, la de la caixa; Discos en Rotació i la fitxa, la del disc viu (Edició.portada, Part.portada)', sintetic: true, async fes({ pagina }) {
    igual(await portades(pagina, 3001), { tots: 'release/banc-caixa-c', afinacio: 'release/banc-caixa-c', rotacio: 'release/banc-viu', fitxa: 'release/banc-viu' }, 'les portades');
  } },
  { nom: 'caixa: a Agrupacions, el mosaic del grup porta la de la caixa', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      return D.grupsArxiu(A.estat.db).find(g => g.nom === 'banc-xxxv').membres.map(D.portadaColleccio); });
    igual(r, ['release/banc-caixa-c', 'release/banc-company'], 'les portades del mosaic');
  } },
  { nom: 'caixa sense portada pròpia: a La Prestatgeria surt la del disc viu, i no un forat', sintetic: true, async fes({ pagina, esperaDesat }) {
    await canvia(pagina, [['UPDATE edicio SET portada = NULL, portada_origen = NULL WHERE id = 3001']]); await esperaDesat(); const p = await portades(pagina, 3001); igual([p.tots, p.afinacio], ['release/banc-viu', 'release/banc-viu'], 'les portades');
  } },
  { nom: 'rajoles (ACT-1140): tots els noms amb majúscula a cada paraula, menys els enllaços', sintetic: true, async fes({ pagina }) {
    await pagina.evaluate(() => { document.querySelector('[data-anar="prestatgeria"]').click(); document.querySelector('[data-psub="tots"]').click(); }); await pagina.waitForTimeout(250);
    const noms = await pagina.evaluate(() => [...document.querySelectorAll('#rajoles [data-rajola]')].map(b => b.innerText.split('\n')[0].trim()));
    igual(noms, ['Tots', 'Per Artista', 'Per Àlbum', 'Per Gènere', 'Per Any', 'Per Escoltes', 'Per Durada', 'Sense Estrenar', 'Per Nota', 'Per Canal', 'Per Segell', 'A l\'Atzar', 'Tal Dia com Avui'], 'els noms');
  } },
  { nom: 'fitxa (ACT-1141): sense segell, la fila surt en taronja i tocar-la l\'edita; amb segell, com sempre (Edició.segell)', sintetic: true, async fes({ pagina, esperaDesat }) {
    const obre = id => pagina.evaluate(v => { const b = document.createElement('button'); b.dataset.fitxa = v; document.body.append(b); b.click(); b.remove(); }, String(id));
    await canvia(pagina, [["UPDATE edicio SET segell = 'Banc Segell' WHERE id = 3002"], ['UPDATE edicio SET segell = NULL WHERE id = 3001']]); await esperaDesat();
    await obre(3002); await pagina.waitForSelector('#full.obert .fd-doble'); igual(await pagina.locator('#full .fd-doble.falta').count(), 0, 'amb segell, sense taronja');
    await obre(3001); await pagina.waitForSelector('#full.obert .fd-doble.falta'); igual((await pagina.locator('#full .fd-doble .fd-val').innerText()).trim(), 'falta el segell', 'el text');
    igual(await pagina.locator('#full .fd-doble.falta').evaluate(e => getComputedStyle(e).borderTopColor), 'rgb(255, 107, 61)', 'el color de la vora');
    await pagina.click('#full .fd-doble .fd-val'); await pagina.waitForTimeout(300); cal(/segell/i.test(await pagina.locator('#full.obert h3').first().innerText()), 'la fulla del segell: ' + await pagina.locator('#full.obert h3').first().innerText());
  } },
];
