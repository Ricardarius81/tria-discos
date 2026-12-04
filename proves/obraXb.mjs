// Les comprovacions de l'obra X b — el codi sense ús de l'anterior i el següent, «Divideix en parts» pel nombre de pistes,
// la fila del segell que obre la seva fitxa i la casella «Membres» de la fitxa de l'artista (ACT-968 7, ACT-973, ACT-974,
// ACT-977). Fitxer propi (ACT-756).
import { readFileSync } from 'node:fs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const tancaFull = pagina => pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); });
const reobre = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
};
const aFaristol = async (pagina, sub) => {
  await tancaFull(pagina);
  await pagina.evaluate(s => { document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector(`[data-sub="${s}"]`)?.click(); }, sub);
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
};
const obreDesDeTots = async (pagina, id) => {
  await tancaFull(pagina);
  await pagina.evaluate(() => { if (!document.querySelector('#s-inici.activa')) document.getElementById('btInici').click(); }); await pagina.waitForSelector('#s-inici.activa');
  await pagina.click('#s-inici [data-menu="prestatgeria:tots"]'); await pagina.waitForTimeout(150);
  if (await pagina.locator('[data-rajola="tots"]').count()) { await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(150); }
  await pagina.locator(`#arxiu [data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert .fitxa-cap');
};
const fes = (pagina, codi, arg) => pagina.evaluate(async ([codi, arg]) => {
  const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), SG = await import('./js/segells.js?v=1');
  let r; await A.canvia(db => { r = new Function('D', 'SG', 'db', 'arg', codi)(D, SG, db, arg); }); return r; }, [codi, arg]);
const codi = f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');

export const OBRA_Xb = [
  { bloc: 'obra X b: el codi sense ús, «Divideix en parts» per pistes, la fila del segell i la casella Membres (ACT-968 7, ACT-973, ACT-974, ACT-977)' },
  { nom: 'codi sense ús (ACT-968 7, ACT-926 7): ni l\'anterior i el següent de la Wikipedia (vei de discografia.js) ni els veïns del segell (veinsDeSegell, el paràmetre veins de fullSegell)', sintetic: true, async fes() {
    const dg = codi('discografia.js'), sg = codi('segells.js'), fr = codi('faristol.js');
    for (const x of ['function vei(', 'function desDeLlista', 'function camina', 'function fitxaWP', 'function llegeixInfobox']) cal(!dg.includes(x), 'discografia.js encara porta ' + x);
    cal(!sg.includes('veinsDeSegell'), 'segells.js encara porta veinsDeSegell');
    cal(!/function fullSegell\(id, veins/.test(fr) && !fr.includes('data-segposaproper'), 'faristol.js encara porta el paràmetre veins de fullSegell o «Posa\'l de proper» dels veïns');
    cal(dg.includes('export async function discografia(') && dg.includes('export async function discografiaITunes'), 'la discografia sencera i la d\'iTunes, que sí es fan servir, hi són');
  } },
  { nom: 'divideix (ACT-973): amb el release dels scrobbles, entre els de MusicBrainz del mateix títol amb les mateixes pistes, el de més mitjans; en empat, el CD', sintetic: true, async fes({ pagina, fonts }) {
    fonts.actiu = true;
    const t = (n, l = 300000) => Array.from({ length: n }, (_, i) => ({ title: 'P' + (i + 1), length: l }));
    fonts.mb.releases['rel-dig'] = { media: [{ position: 1, format: 'Digital Media', tracks: t(13) }] };
    fonts.mb.releases['rel-cd'] = { media: [{ position: 1, format: 'CD', tracks: t(6) }, { position: 2, format: 'CD', tracks: t(7) }] };
    fonts.mb.cerquesRelease['Banc Llengües'] = [
      { id: 'rel-dig', title: 'Banc Llengües', 'track-count': 13, media: [{ format: 'Digital Media', 'track-count': 13 }] },
      { id: 'rel-cd', title: 'Banc Llengües', 'track-count': 13, media: [{ format: 'CD', 'track-count': 6 }, { format: 'CD', 'track-count': 7 }] },
      { id: 'rel-cd14', title: 'Banc Llengües', 'track-count': 14, media: [{ format: 'CD' }, { format: 'CD' }, { format: 'CD' }] }];
    fonts.mb.releases['rel-emp'] = { media: [{ position: 1, format: 'Digital Media', tracks: t(4) }] };
    fonts.mb.releases['rel-cd2'] = { media: [{ position: 1, format: 'CD', tracks: t(2) }, { position: 2, format: 'CD', tracks: t(2) }] };
    fonts.mb.cerquesRelease['Banc Empat'] = [
      { id: 'rel-vin', title: 'Banc Empat', 'track-count': 4, media: [{ format: '12" Vinyl' }, { format: '12" Vinyl' }] },
      { id: 'rel-cd2', title: 'Banc Empat', 'track-count': 4, media: [{ format: 'CD' }, { format: 'CD' }] }];
    try {
      const r = await pagina.evaluate(async () => { const PP = await import('./js/partspistes.js?v=1');
        const a = await PP.discosDeLEdicio({ art: 'Banc Davachi', titol: 'Banc Llengües', release: 'rel-dig', deEscoltes: true });
        const b = await PP.discosDeLEdicio({ art: 'Banc Davachi', titol: 'Banc Empat', release: 'rel-emp', deEscoltes: true });
        return { ra: a.release, na: a.discos?.length, pa: a.discos?.map(d => d.pistes.length).join('+'), rb: b.release, nb: b.discos?.length }; });
      igual(r.ra, 'rel-cd', 'el release triat (13 pistes, el de més mitjans; el de 14 pistes queda fora)');
      igual(r.pa, '6+7', 'els discos del CD, 6 + 7');
      igual(r.rb, 'rel-cd2', 'en empat de mitjans, el CD');
      const fr = codi('faristol.js');
      cal(fr.includes('XB.releaseDeLesEscoltes(') && fr.includes('deEscoltes'), 'la fitxa passa a «Divideix en parts» el release de les escoltes (Scrobble.caa_release_mbid)');
    } finally { fonts.actiu = false; }
  } },
  { nom: 'segell (ACT-974): la fila d\'un Segell Preferent obre la fitxa del segell, amb la capçalera; «El proper i el logo», un botó a dins', sintetic: true, async fes({ pagina }) {
    await aFaristol(pagina, 'pref'); await pagina.click('[data-asub="seg"]'); await pagina.waitForSelector('#a-seg.activa');
    const fila = pagina.locator('#segells [data-filasegell]').first(), nom = (await fila.locator('.nom').innerText()).trim();
    igual(await fila.locator('[data-fitxasegell]').count(), 1, 'la fila porta a la fitxa del segell (data-fitxasegell)');
    await fila.locator('.fila-cap').click(); await pagina.waitForSelector('#s-artista.activa .cap-segell', { timeout: 8000 });
    cal((await pagina.locator('#s-artista h1').innerText()).trim() === nom, 'la fitxa és la del segell de la fila: ' + nom);
    igual(await pagina.locator('#full.obert').count(), 0, 'no s\'obre la fulla del proper directament');
    await pagina.click('#s-artista .canals [data-segell]'); await pagina.waitForSelector('#full.obert [data-segproperde]');
    await tancaFull(pagina);
  } },
  { nom: 'membres (ACT-977): la fitxa de l\'artista porta «És una col·laboració?»; la casella busca entre els artistes de l\'arxiu, afegeix i treu (Artista.membres); a la fitxa del disc, res', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const r = await fes(pagina, `
      db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Membre Alfa'), ('Banc Membre Beta')");
      const e = D.posaEnRotacio({ art: 'Banc Alfa & Beta', tit: 'Banc Junts Xb', min: 40, canal: 'amazon' })(db);
      const aid = db.exec("SELECT a.artista_id FROM edicio e JOIN album a ON a.id = e.album_id WHERE e.id = " + e.id)[0].values[0][0];
      const ids = db.exec("SELECT id FROM artista WHERE nom_canonic IN ('Banc Membre Alfa', 'Banc Membre Beta') ORDER BY nom_canonic")[0].values.map(v => v[0]);
      return { ed: e.id, aid, alfa: ids[0], beta: ids[1] };`);
    await esperaDesat(); await reobre(pagina);
    await obreDesDeTots(pagina, r.ed);
    igual(await pagina.locator('#full [data-membres]').count(), 0, 'a la fitxa del disc no hi ha la casella');
    await pagina.click(`#full .cap-art [data-fitxaartista="${r.aid}"]`); await pagina.waitForSelector('#s-artista.activa');
    igual(await pagina.locator('#s-artista .membres').count(), 0, 'sense membres, el bloc no hi és');
    await pagina.click(`#s-artista [data-membres="${r.aid}"]`); await pagina.waitForSelector('#full.obert #inMembre');
    await pagina.fill('#inMembre', 'membre'); await pagina.waitForSelector('#mbResultats [data-membreafegeix]');
    igual(await pagina.locator('#mbResultats [data-membreafegeix]').count(), 2, 'els dos artistes de l\'arxiu que casen');
    await pagina.click(`#mbResultats [data-membreafegeix="${r.aid}:${r.alfa}"]`); await esperaDesat();
    await pagina.fill('#inMembre', 'beta'); await pagina.waitForSelector(`#mbResultats [data-membreafegeix="${r.aid}:${r.beta}"]`);
    await pagina.click(`#mbResultats [data-membreafegeix="${r.aid}:${r.beta}"]`); await esperaDesat();
    igual(consulta('SELECT membres FROM artista WHERE id = ?', [r.aid])[0].membres, JSON.stringify([r.alfa, r.beta]), 'Artista.membres');
    await tancaFull(pagina); await pagina.waitForSelector('#s-artista .membres');
    igual(await pagina.locator('#s-artista .membres [data-fitxaartista]').count(), 2, 'la casella plena, amb els dos membres');
    await pagina.click(`#s-artista [data-membres="${r.aid}"]`); await pagina.waitForSelector(`#full.obert [data-membretreu="${r.aid}:${r.alfa}"]`);
    await pagina.click(`#full [data-membretreu="${r.aid}:${r.alfa}"]`); await esperaDesat();
    igual(consulta('SELECT membres FROM artista WHERE id = ?', [r.aid])[0].membres, JSON.stringify([r.beta]), 'Artista.membres després de treure\'n un');
    await tancaFull(pagina);
  } },
];
