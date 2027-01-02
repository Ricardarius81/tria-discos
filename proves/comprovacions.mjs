// Les comprovacions del banc, en ordre: cadascuna parteix de l'estat que deixa l'anterior.
// { nom, fes(ctx), sintetic?: només amb l'arxiu sintètic }. Les marques { bloc: 'nom', prepara?(ctx), senseArrencada?, guarda? }
// tallen la llista en blocs: cada bloc arrenca d'una còpia neta de l'arxiu sintètic (ACT-749, ACT-753; vegeu banc.mjs).
// Una comprovació falla llançant un error amb una frase que digui què s'esperava i què hi ha.
import { OBRA1 } from './obra1.mjs';
import { OBRA_A } from './obraA.mjs';
import { OBRA_B } from './obraB.mjs';
import { OBRA_C } from './obraC.mjs';
import { OBRA_E } from './obraE.mjs';
import { OBRA_F } from './obraF.mjs';
import { OBRA_D } from './obraD.mjs';
import { OBRA_H } from './obraH.mjs';
import { OBRA_G } from './obraG.mjs';
import { OBRA_I } from './obraI.mjs';
import { OBRA_II } from './obraII.mjs';
import { OBRA_III } from './obraIII.mjs';
import { obreSessio, obreLlocs, obreIgnora } from './cara.mjs';
import { OBRA_XXVIII } from './obraXXVIII.mjs';
import { OBRA_XXIX } from './obraXXIX.mjs';
import { OBRA_XXX } from './obraXXX.mjs';
import { OBRA_XXXI } from './obraXXXI.mjs';
import { OBRA_XXXII } from './obraXXXII.mjs';
import { OBRA_XXXIII } from './obraXXXIII.mjs';
import { OBRA_XXXIV } from './obraXXXIV.mjs';
import { OBRA_XXXV } from './obraXXXV.mjs';
import { OBRA_XXXVI } from './obraXXXVI.mjs';
import { OBRA_XXXVII } from './obraXXXVII.mjs';
import { OBRA_XXXVIII } from './obraXXXVIII.mjs';
import { OBRA_XXXIX } from './obraXXXIX.mjs';
import { OBRA_XL } from './obraXL.mjs';
import { OBRA_IV } from './obraIV.mjs';
import { OBRA_V } from './obraV.mjs';
import { OBRA_VI } from './obraVI.mjs';
import { OBRA_VII } from './obraVII.mjs';
import { RETOCS } from './retocs.mjs';
import { OBRA_CABINA } from './obraCabina.mjs';
import { OBRA_VIII } from './obraVIII.mjs';
import { OBRA_VIIIb } from './obraVIIIb.mjs';
import { OBRA_IX } from './obraIX.mjs';
import { OBRA_IXb } from './obraIXb.mjs';
import { OBRA_X } from './obraX.mjs';
import { OBRA_Xb } from './obraXb.mjs';
import { OBRA_XI } from './obraXI.mjs';
import { OBRA_XII } from './obraXII.mjs';
import { OBRA_XIII } from './obraXIII.mjs';
import { OBRA_XIV } from './obraXIV.mjs';
import { OBRA_XV } from './obraXV.mjs';
import { OBRA_XVI } from './obraXVI.mjs';
import { OBRA_XVI_B } from './obraXVIb.mjs';
import { OBRA_XVII } from './obraXVII.mjs';
import { OBRA_XVIII } from './obraXVIII.mjs';
import { OBRA_XIX } from './obraXIX.mjs';
import { OBRA_XX } from './obraXX.mjs';
import { OBRA_XXI } from './obraXXI.mjs';
import { OBRA_XXII } from './obraXXII.mjs';
import { OBRA_XXIII } from './obraXXIII.mjs';
import { OBRA_XXIV } from './obraXXIV.mjs';
import { OBRA_XXV } from './obraXXV.mjs';
import { OBRA_XXVI } from './obraXXVI.mjs';
import { OBRA_XXVII } from './obraXXVII.mjs';
import { AJUSTOS } from './ajustos.mjs';
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);

// Les còpies de seguretat vives (no a la paperera) del Drive fals.
const copiesVives = drive => [...drive.fitxers.values()].filter(f => !f.trashed && f.name.includes('· còpia de seguretat '));
// Esperar una condició que es mira dins la pàgina amb una funció asíncrona (un import de mòdul, per exemple).
// page.waitForFunction NO espera una promesa: una promesa és «certa» i torna a l'instant (trobat el 14-11, ACT-753).
export async function esperaALaPagina(pagina, f, arg, { timeout = 10000, msg = 'la condició no s\'ha complert' } = {}) {
  const t = Date.now();
  for (;;) {
    if (await pagina.evaluate(f, arg).catch(() => false)) return;
    if (Date.now() - t > timeout) throw new Error(msg + ` (${timeout} ms)`);
    await new Promise(r => setTimeout(r, 150));
  }
}
async function espera(cond, msg, max = 10000) { const t = Date.now(); while (!cond()) { if (Date.now() - t > max) throw new Error(msg); await new Promise(r => setTimeout(r, 150)); } }
async function fesUnaAra(pagina) {
  await pagina.evaluate(() => document.getElementById('btAjustos').click()); await pagina.waitForSelector('#s-cabina [data-copiaara]');   // La Cabina, pantalla (ACT-909)
  await pagina.click('#s-cabina [data-copiaara]');
  await pagina.waitForFunction(() => /Còpia (de seguretat )?feta|No s'ha/.test(document.getElementById('avisTxt')?.textContent || ''), null, { timeout: 10000 });
  await pagina.evaluate(() => { if (document.body.dataset.sup === 'cabina') document.getElementById('btTornar').click(); }); await pagina.waitForTimeout(300);
}
// Recarregar i tornar a Discos en Rotació. Des de la ACT-743, recarregar es queda on era: aquí es torna a l'inici a mà,
// perquè les comprovacions de després parteixen d'allà. La que prova la ACT-743 recarrega pel seu compte.
async function reobre(pagina) {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); document.querySelector('[data-anar="faristol"]')?.click(); document.querySelector('[data-sub="rot"]')?.click(); });
  await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
}

// ───────── les preparacions dels blocs (ACT-753) ─────────
// El mínim que un bloc necessita d'abans, fet amb les funcions de la màquina: no és cap comprovació.
async function pistesArribades(pagina, n = 7) {
  await esperaALaPagina(pagina, async n => { const A = await import('./js/arxiu.js?v=21');
    return (A.estat.db?.exec('SELECT COUNT(*) FROM scrobble')[0]?.values[0][0] || 0) >= n; }, n, { msg: `no han arribat les ${n} pistes` });
}
// Com queda la safata quan s'han passat els blocs d'abans: el pòdcast ignorat (i el nom ja tret de la llista) i les
// targetes contestades, menys les dels discos d'`excepte` (per defecte, el que sona ara).
async function contestaElQueHiHa({ pagina, esperaDesat }, excepte = ['Structures from Silence'], pistes = 7) {
  await pagina.click('#btSafata');   // la safata llegeix ListenBrainz
  await pistesArribades(pagina, pistes);
  await pagina.click('[data-tornasafata]').catch(() => {});
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  const r = await pagina.evaluate(async excepte => {
    const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
    return A.canvia(db => {
      E.afegeixIgnoraSempre('Beck Did It Better')(db); E.treuIgnoraSempre('Beck Did It Better')(db);
      const albums = (db.exec("SELECT DISTINCT album FROM scrobble WHERE estat = 'pendent' AND album IS NOT NULL")[0]?.values || []).map(v => v[0]);
      for (const al of albums.filter(a => !excepte.includes(a))) {
        const ids = db.exec("SELECT id FROM scrobble WHERE estat = 'pendent' AND album = ?", [al])[0].values.map(v => v[0]);
        E.contesta(ids, 'Casa', 'Despert')(db);
      }
    });
  }, excepte);
  cal(r.desat, 'la preparació no s\'ha desat: ' + r.motiu);
  await esperaDesat();
}
// Careful Now + Unmasked escoltats seguits fa sis hores, i una pista de Stankonia abans (el bloc del grup a la safata).
function escoltesDelGrup(lb) {
  const t0 = Date.now() - 6 * 3600e3, m = 60e3;
  const p = (t, msid, artista, pista, album, min) => ({ compte: 'crimsonnnn', listened_at: Math.floor(t / 1000), recording_msid: msid,
    track_metadata: { artist_name: artista, track_name: pista, release_name: album, additional_info: { duration_ms: min * m } } });
  lb.escoltes.push(p(t0, 'msid-banc-cn1', 'James Murray', 'Careful Now', 'Careful Now', 52), p(t0 + 52 * m, 'msid-banc-cn2', 'James Murray', 'Unmasked', 'Careful Now (Unmasked)', 48),
    p(t0 - 3 * 3600e3, 'msid-banc-stk', 'Outkast', 'So Fresh, So Clean', 'Stankonia', 4));
}
// Una llista amb dues cançons, com les que deixa el bloc de La Prestatgeria.
async function unaLlista({ pagina, esperaDesat }) {
  const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
    return A.canvia(db => {
      db.run("INSERT INTO llista (nom, data_alta) VALUES ('Banc llista', ?)", [new Date().toISOString()]);
      const id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      db.run("INSERT INTO llista_canco (llista_id, posicio, recording_msid, artista, pista, durada_ms) VALUES (?, 1, 'msid-banc-ll1', 'Banc Llista', 'Cançó 1', 200000), (?, 2, 'msid-banc-ll2', 'Banc Llista', 'Cançó 2', 210000)", [id, id]);
    }); });
  cal(r.desat, 'la llista de la preparació no s\'ha desat: ' + r.motiu);
  await esperaDesat();
}

export const COMPROVACIONS = [
  // ───────── arrencar i connectar ─────────
  { bloc: 'arrencar i connectar', senseArrencada: true },
  { nom: 'arrenca: sense còpia al mòbil, demana entrar amb Google', async fes({ pagina }) {
    await pagina.waitForSelector('#entra', { timeout: 10000 });
  } },
  { nom: 'connecta: un toc obre l\'arxiu del Drive i surt Inici (ACT-918; abans, el Faristol)', async fes({ pagina, esperaDesat }) {
    await pagina.click('#entra');
    await pagina.waitForSelector('#s-inici.activa', { timeout: 10000 });
    await pagina.evaluate(() => { document.querySelector('[data-anar="faristol"]').click(); document.querySelector('[data-sub="rot"]').click(); });
    await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
    cal(await pagina.isVisible('#btInici'), 'Inici no surt (obra VI: substitueix el peu de navegació)');
    await esperaDesat(12000);
  } },
  { nom: 'connecta: no crea cap arxiu nou ni cap còpia «abans de l\'estructura» si no cal', sintetic: true, async fes({ drive }) {
    const noms = [...drive.fitxers.values()].map(f => f.name);
    igual(noms.filter(x => x === 'la-meva-discoteca.sqlite').length, 1, 'arxius amb el nom de l\'arxiu');
    cal(!noms.some(x => x.includes('abans de l\'estructura')), 'ha fet una còpia d\'estructura: ' + noms.join(', '));
  } },
  { nom: 'connecta: un arxiu d\'una estructura anterior es migra, i abans en queda una còpia al Drive', async fes({ drive, consulta, versioInicial }) {
    const { MIGRACIONS } = await import('../js/esquema.js');
    igual(consulta('PRAGMA user_version')[0].user_version, MIGRACIONS.length, 'estructura de l\'arxiu del Drive');
    const copies = [...drive.fitxers.values()].filter(f => f.name.includes('abans de l\'estructura ' + MIGRACIONS.length));
    igual(copies.length, versioInicial < MIGRACIONS.length ? 1 : 0, 'còpies «abans de l\'estructura ' + MIGRACIONS.length + '»');
  } },
  { nom: 'connecta: l\'arxiu del Drive passa la comprovació d\'integritat', async fes({ consulta }) {
    igual(consulta('PRAGMA integrity_check')[0].integrity_check, 'ok', 'integritat');
  } },

  { nom: 'sense connexió: sw.js està al dia amb el codi que guarda', async fes() {
    const { estatSW } = await import('./sw.mjs');
    const e = estatSW();
    cal(!e.falten.length, 'falten a FITXERS de sw.js: ' + e.falten.join(', '));
    igual(e.versio, e.deuria, 'VERSIO de sw.js (passa «node proves/sw.mjs»)');
  } },

  { nom: 'marca del càlcul (ACT-750 d): la foto de l\'estructura anterior, migrada i tornada a calcular, dona les mateixes escoltes; si no en dona les mateixes, CALCUL ha pujat', async fes() {
    const fs = await import('node:fs'), { FOTO } = await import('./foto-estructura.mjs'), { motor, migracions } = await import('./fixture.mjs');
    const { empremta } = await import('./velocitat.mjs'), E = await import('../js/escoltes.js');
    const S = await motor(), M = await migracions(), db = new S.Database(fs.readFileSync(FOTO));
    try {
      const v0 = db.exec('PRAGMA user_version')[0].values[0][0], marca = E.marcaDeLArxiu(db);
      for (let i = v0; i < M.length; i++) { db.exec(M[i]); db.exec(`PRAGMA user_version = ${i + 1}`); }
      const abans = empremta(db), calia = E.calRecalcular(db);
      db.run('SAVEPOINT r'); E.recalcula(db); db.run('RELEASE r');
      cal(empremta(db) === abans || calia, `la migració de l'estructura ${v0} a la ${M.length} canvia les escoltes i CALCUL no ha pujat (la foto porta la marca «${marca}», el codi té CALCUL ${E.CALCUL}). ` +
        'Puja CALCUL a js/escoltes.js; i, publicada l\'estructura nova, torna a fer la foto: node proves/foto-estructura.mjs');
    } finally { db.close(); }
  } },
  // ───────── Discos en Rotació ─────────
  { bloc: 'Discos en Rotació' },
  { nom: 'rotació: els cinc discos en rotació, el grup Careful Now en una sola rajola', sintetic: true, async fes({ pagina }) {
    igual(await pagina.locator('#reixa .disc').count(), 4, 'rajoles a Discos en Rotació (3 discos + 1 grup)');
    cal(await pagina.locator('#reixa .disc.grup').count() === 1, 'no hi ha la rajola del grup');
    cal((await pagina.locator('#reixa .disc.grup').innerText()).includes('Careful Now + Unmasked'), 'el títol curt del grup no és «Careful Now + Unmasked»');
  } },
  { nom: 'rotació: el disc de Bandcamp amb codi obre l\'app, sense cerca', sintetic: true, async fes({ pagina }) {
    const href = await pagina.locator('#reixa a.escoltar[aria-label*="Structures"]').getAttribute('href');
    cal(href?.startsWith('x-bandcamp://'), 'el ▶ no obre l\'app de Bandcamp: ' + href);
  } },
  { nom: 'rotació: el disc d\'un preferent porta el marc daurat', sintetic: true, async fes({ pagina }) {
    cal(await pagina.locator('#reixa .disc.pref').count() >= 2, 'falten marcs de preferent (Biosphere i James Murray)');
  } },

  // ───────── Artistes Preferents ─────────
  { bloc: 'Artistes Preferents' },
  { nom: 'preferents: les tres files, amb el disc en rotació o el proper', sintetic: true, async fes({ pagina }) {
    await pagina.click('[data-sub="pref"]'); await pagina.waitForTimeout(250);
    igual(await pagina.locator('#files .fila').count(), 3, 'files de preferents');
    const t = await pagina.locator('#files').innerText();
    cal(t.includes('Ara estudies') && t.includes('Kind of Blue'), 'falta «Ara estudies» o el proper «Kind of Blue»');
  } },

  { nom: 'títols (ACT-752): El Faristol, La Prestatgeria i La safata, iguals i a la franja (56 px); «La Meva Discoteca» fina, a 21 px, en antracita', sintetic: true, async fes({ pagina, obreSafata, tornaFaristol }) {
    const estil = sel => pagina.evaluate(s => { const e = document.querySelector(s), c = getComputedStyle(e);
      return { mida: c.fontSize, pes: c.fontWeight, color: c.color, franja: !!e.closest('.cap') }; }, sel);
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.waitForTimeout(200);
    const pr = await estil('#s-prestatgeria h1');
    await obreSafata(); const sf = await estil('#s-safata h1'); await pagina.click('[data-tornasafata]');
    await tornaFaristol('rot'); const fa = await estil('#s-faristol h1'), mr = await estil('header .marca');
    igual(JSON.stringify([fa, pr, sf].map(x => [x.mida, x.franja])), JSON.stringify([['56px', true], ['56px', true], ['56px', true]]), 'mida i franja dels tres títols');
    igual(JSON.stringify([mr.mida, mr.pes, mr.color]), JSON.stringify(['21px', '400', 'rgb(59, 63, 68)']), '«La Meva Discoteca»: mida, pes i color');
  } },
  // ───────── ListenBrainz i la safata ─────────
  { bloc: 'ListenBrainz i la safata' },
  { nom: 'listenbrainz: les set pistes de les dues comptes arriben i es desen', sintetic: true, async fes({ consulta, esperaDesat, pagina }) {
    await pagina.waitForFunction(() => +document.getElementById('safataNum').textContent > 0, null, { timeout: 8000 }).catch(() => {});
    await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM scrobble')[0].n, 7, 'pistes a Scrobble');
  } },
  // ───────── 3-11: el disc que sona puja a dalt encara que no arribi al 75 % (opció B) ─────────
  { bloc: '3-11: el disc que sona puja a dalt encara que no arribi al 75 % (opció B)' },
  { nom: 'rotació (B): Structures from Silence, que sona ara, puja al primer lloc pel seu darrer scrobble', sintetic: true, async fes({ pagina, consulta, tornaFaristol }) {
    // el camp: l'última pista d'aquesta edició, lligada a una escolta que encara no arriba al 75 %
    const r = consulta(`SELECT MAX(p.listened_at) AS m, MAX(x.completitud) AS c FROM scrobble p JOIN escolta x ON x.id = p.escolta_id WHERE x.edicio_id = 4`)[0];
    cal(r.m && r.c < 0.75, 'Structures no té cap pista lligada a una escolta per sota del 75 %: ' + JSON.stringify(r));
    await tornaFaristol('rot'); await pagina.waitForTimeout(300);
    cal((await pagina.locator('#reixa .disc').first().innerText()).includes('Structures'), 'la primera rajola no és Structures from Silence');
  } },
  { nom: 'listenbrainz: rellegir no duplica cap pista', sintetic: true, async fes({ pagina, consulta, esperaDesat, obreSafata }) {
    await obreSafata(); await pagina.waitForTimeout(600); await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM scrobble')[0].n, 7, 'pistes a Scrobble després de rellegir');
  } },
  { nom: 'safata: la sessió que sona surt a dalt, en gris', sintetic: true, async fes({ pagina }) {
    cal(await pagina.locator('#safataCos .sf-oberta').count() === 1, 'no hi ha la targeta «Sonant ara»');
  } },
  { nom: 'safata: In a Silent Way i el pòdcast, dues targetes per contestar', sintetic: true, async fes({ pagina }) {
    const t = await pagina.locator('#safataCos').innerText();
    cal(t.includes('In a Silent Way'), 'falta la targeta d\'In a Silent Way');
    cal(t.includes('Beck Did It Better'), 'falta la targeta del pòdcast');
  } },
  // ───────── ACT-528 i ACT-537 (B): cada disc d'una sessió que sona, quan acaba ─────────
  { bloc: 'ACT-528 i ACT-537 (B): cada disc d\'una sessió que sona, quan acaba', async prepara({ obreSafata }) { await obreSafata(); } },
  { nom: 'sessió que sona: Angel\'s Flight (acabat fa 10′) es pot contestar; Structures (sonant) no', sintetic: true, async fes({ pagina }) {
    const ob = pagina.locator('#safataCos .sf-oberta');
    // ACT-1107 (obra XXVIII): els botons són de la targeta i la pregunta diu de quin disc parla.
    cal(/Angel's Flight\?/.test(await ob.locator('[data-sfq]').innerText()) && await ob.locator('[data-sfctx^="t"]').count() > 0, 'Angel\'s Flight no té els botons per contestar-lo');
    const sonant = ob.locator('.sf-sonant', { hasText: 'Structures from Silence' });
    cal(await sonant.count() === 1 && !(await sonant.locator('[data-sfctx]').count()), 'Structures from Silence no surt com a «sonant» sense botons');
  } },
  { nom: 'sessió que sona: el disc llest compta al número de la safata (ACT-530)', sintetic: true, async fes({ pagina }) {
    igual(await pagina.locator('#safataNum').innerText(), '3', 'número de la safata (In a Silent Way, el pòdcast i Angel\'s Flight)');
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'sessió que sona: contestar Angel\'s Flight sol escriu resposta_de «disc» i deixa Structures per contestar', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    // ACT-1107 (obra XXVIII): els botons són de la targeta; la resposta continua sent només del disc que ha acabat.
    const b = pagina.locator('#safataCos .sf-oberta [data-sfctx^="t"]:not([data-sfctx$="|Casa"]):not([data-sfctx$="|No ho sé"])').first();
    const ctx = (await b.getAttribute('data-sfctx')).split('|')[1];
    await b.click(); await esperaDesat();
    const a = consulta("SELECT estat, context, resposta_de FROM scrobble WHERE album = 'Angel''s Flight'");
    cal(a.length === 3 && a.every(x => x.estat === 'resolt' && x.context === ctx && x.resposta_de === 'disc'), 'Angel\'s Flight: ' + JSON.stringify(a));
    igual(consulta("SELECT estat FROM scrobble WHERE album = 'Structures from Silence'")[0].estat, 'pendent', 'Structures from Silence');
    igual(await pagina.locator('#safataNum').innerText(), '2', 'número de la safata després de contestar Angel\'s Flight');
    // ACT-1107 (obra XXVIII): el lloc contestat surt damunt de la portada.
    igual(await pagina.locator('#safataCos .sf-oberta .sf-tile.fet', { hasText: 'Angel\'s Flight' }).locator('em').innerText(), ctx, 'Angel\'s Flight no surt com a contestat dins la sessió');
  } },
  { nom: 'herència (B): quan la sessió es tanqui, Structures no hereta la resposta d\'Angel\'s Flight; una pista tardana d\'Angel\'s sí', sintetic: true, async fes({ pagina, lb, esperaDesat }) {
    // una pista d'Angel's Flight que arriba tard (un mòbil sense cobertura), dins la mateixa sessió
    lb.escoltes.push({ compte: 'crimsonnnnfeina', listened_at: Math.floor((Date.now() - 52 * 60e3) / 1000), recording_msid: 'msid-banc-tard',
      track_metadata: { artist_name: 'Biosphere', track_name: 'Angel\'s Flight (bonus)', release_name: 'Angel\'s Flight', additional_info: { duration_ms: 60e3 } } });
    await pagina.click('#btSafata'); await pagina.waitForTimeout(900); await esperaDesat();
    const r = await pagina.evaluate(async () => {
      const E = await import('./js/escoltes.js?v=16'); const A = await import('./js/arxiu.js?v=21');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f });
      const c = new SQL.Database(A.estat.db.export()), despres = Date.now() + 2 * 3600e3;
      const n = E.heretaRespostes(despres)(c);
      const q = sql => c.exec(sql)[0]?.values || [];
      const out = { n, tard: q("SELECT estat, resposta_de FROM scrobble WHERE recording_msid = 'msid-banc-tard'")[0],
        structures: q("SELECT estat FROM scrobble WHERE album = 'Structures from Silence'")[0]?.[0],
        estatTargeta: E.targetes(c, { estat: 'totes', ara: despres, llegit: despres }).find(t => t.discos.some(d => d.titol === 'Structures from Silence'))?.estat };
      c.close(); return out;
    });
    igual(JSON.stringify(r.tard), '["resolt","disc"]', 'la pista tardana d\'Angel\'s Flight (hereta del seu disc)');
    igual(r.structures, 'pendent', 'Structures from Silence (no hereta d\'un altre disc contestat sol)');
    igual(r.estatTargeta, 'pendent', 'la sessió, tancada, segueix per contestar');
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'safata: contestar In a Silent Way «Casa» escriu la resposta a les dues pistes, sense preguntar l\'atenció (ACT-972)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'In a Silent Way');
    const targeta = pagina.locator('#safataCos .sf-card', { hasText: 'In a Silent Way' }).first();
    // Obra X (ACT-972): «A casa» ja no pregunta l'atenció; abans es tocava «Despert» després.
    await targeta.locator('[data-sfctx$="|Casa"]').click();
    igual(await pagina.locator('[data-sfatencio]').count(), 0, 'botons d\'atenció després de «Casa»');
    await esperaDesat();
    const r = consulta("SELECT estat, context, atencio FROM scrobble WHERE album = 'In a Silent Way'");
    cal(r.length === 2 && r.every(x => x.estat === 'resolt' && x.context === 'Casa' && x.atencio === 'Efectes plens'), 'resposta: ' + JSON.stringify(r));
  } },
  { nom: 'escoltes: In a Silent Way compta com una escolta, amb les seves pistes', sintetic: true, async fes({ consulta }) {
    const e = consulta('SELECT id, context, completitud FROM escolta WHERE edicio_id = 5');
    igual(e.length, 1, 'escoltes d\'In a Silent Way');
    igual(consulta('SELECT COUNT(*) AS n FROM scrobble WHERE escolta_id = ?', [e[0].id])[0].n, 2, 'pistes lligades a l\'escolta');
  } },
  { nom: 'historial: In a Silent Way hi surt, amb una escolta', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('hist');
    const t = await pagina.locator('#hist').innerText();
    cal(t.includes('In a Silent Way') && t.includes('1 escolta'), 'l\'Historial no té In a Silent Way amb una escolta: ' + t.slice(0, 200));
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'safata: «Canvia» d\'una resolta la torna a la cua sense resposta', sintetic: true, async fes({ pagina, consulta, esperaDesat, obreSafata }) {
    await obreSafata();
    await pagina.locator('[data-sfresolta]').first().click(); await pagina.waitForTimeout(300);
    const porta = pagina.locator('#full [data-sfreobre]').first();
    if (await porta.count()) await porta.click(); else throw new Error('la fulla de «Canvia» no té la porta per tornar a contestar');
    await esperaDesat();
    igual(consulta("SELECT COUNT(*) AS n FROM scrobble WHERE album = 'In a Silent Way' AND estat = 'pendent'")[0].n, 2, 'pistes tornades a pendent');
    // i es torna a contestar, per deixar-ho com estava
    await pagina.waitForTimeout(300);
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'In a Silent Way');
    const targeta = pagina.locator('#safataCos .sf-card', { hasText: 'In a Silent Way' }).first();
    // Obra X (ACT-972): sense el toc a «Despert».
    await targeta.locator('[data-sfctx$="|Casa"]').click();
    await esperaDesat();
  } },

  // ───────── la fitxa ─────────
  { bloc: 'la fitxa' },
  { nom: 'fitxa: s\'obre des de la portada i porta la línia «Grup»', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('rot');
    await pagina.locator('#reixa .coberta[data-fitxa]').first().click(); await pagina.waitForSelector('#full.obert');
    cal((await pagina.locator('#full').innerText()).includes('Grup'), 'la fitxa no té la línia «Grup»');
    await pagina.click('[data-tornafull]'); await pagina.waitForTimeout(200);
  } },

  // ───────── v1.46: el ▶ de l'Historial i dels preferents (ACT-516) ─────────
  { bloc: 'v1.46: el ▶ de l\'Historial i dels preferents (ACT-516)' },
  { nom: 'historial ▶: cada fila de disc porta el seu ▶ directe al canal', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('hist');
    const fila = pagina.locator('#hist .hfila', { hasText: 'In a Silent Way' }).first();
    const href = await fila.locator('a.hplay').getAttribute('href');
    cal(href?.includes('music.youtube.com') && href.includes('In%20a%20Silent%20Way'), 'el ▶ no obre YouTube Music amb el disc: ' + href);
    cal(await fila.locator('a.hplay').getAttribute('data-obre') === '5', 'el ▶ no apunta l\'obertura');
  } },
  { nom: 'historial ▶: tocar la fila obre la fitxa, no la fulla d\'escoltar', sintetic: true, async fes({ pagina }) {
    await pagina.locator('#hist .hfila', { hasText: 'In a Silent Way' }).first().locator('.hcap').click();
    await pagina.waitForSelector('#full.obert');
    const t = await pagina.locator('#full').innerText();
    cal(t.includes('Gènere') && t.includes('Escoltes') && t.includes('Grup') && !t.includes('Un altre canal'), 'no és la fitxa: ' + t.slice(0, 120));
    await pagina.click('[data-tornafull]'); await pagina.waitForTimeout(200);
  } },
  { nom: 'historial ▶: tocar el ▶ apunta l\'obertura a l\'arxiu', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(() => { const a = [...document.querySelectorAll('#hist a.hplay')].find(x => x.dataset.obre === '5');
      a.removeAttribute('target'); a.setAttribute('href', '#'); a.click(); });
    await pagina.waitForTimeout(300); await esperaDesat();
    cal(consulta('SELECT darrera_obertura FROM edicio WHERE id = 5')[0].darrera_obertura, 'no s\'ha apuntat darrera_obertura');
  } },
  { nom: 'preferents ▶: amb disc en rotació, directe; amb només el proper, la cerca al canal de l\'artista', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('pref');
    const bio = await pagina.locator('#files .fila', { hasText: 'Biosphere' }).locator('a.fplay').getAttribute('href');
    cal(bio?.includes('music.amazon.com') && bio.includes('Angel'), 'Biosphere: ' + bio);
    const miles = pagina.locator('#files .fila', { hasText: 'Miles Davis' }).locator('a.fplay');
    const h = await miles.getAttribute('href');
    cal(h?.includes('music.youtube.com') && h.includes('Kind%20of%20Blue'), 'Miles Davis (proper): ' + h);
    cal(!(await miles.getAttribute('data-obre')), 'el ▶ del proper no ha d\'apuntar cap obertura: no té fitxa');
  } },
  { nom: 'preferents ▶: en ordenar la llista, el ▶ desapareix', sintetic: true, async fes({ pagina }) {
    await pagina.click('#btOrdena'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#files .fplay').count(), 0, '▶ mentre s\'ordena');
    await pagina.click('#btOrdena'); await pagina.waitForTimeout(300);
  } },

  // ───────── v1.46: «Veure'ls tots» (ACT-517) i «Ignora sempre» (ACT-524) ─────────
  { bloc: 'v1.46: «Veure\'ls tots» (ACT-517) i «Ignora sempre» (ACT-524)' },
  { nom: 'safata: el botó dels contextos diu «Més»', sintetic: true, async fes({ pagina, obreSafata }) {
    await obreSafata();
    const t = await pagina.locator('#safataCos').innerText();
    // ACT-1108 (obra XXIX): «Veure'ls tots» passa a dir «Més».
    cal(/^Més$/m.test(t) && !/Veure'ls tots|Tots \(\d+\)/.test(t), 'el botó no diu «Més»');
  } },
  { nom: 'ignora sempre: el pòdcast surt de la safata i el nom queda a meta', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const targeta = pagina.locator('#safataCos .sf-card', { hasText: 'Beck Did It Better' }).first();
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    // ACT-1108 (obra XXIX): «Ignora sempre» és dins del desplegable d'«Ignora».
    await obreSessio(pagina, 'Beck Did It Better'); await obreIgnora(targeta);
    await targeta.locator('[data-sfignorasempre]').click();
    await esperaDesat();
    igual(consulta("SELECT valor FROM meta WHERE clau = 'ignora-sempre'")[0]?.valor, '["Beck Did It Better"]', 'meta ignora-sempre');
    igual(consulta("SELECT estat FROM scrobble WHERE artista = 'Beck Did It Better'")[0].estat, 'ignorat', 'estat del pòdcast');
    cal(!(await pagina.locator('#safataCos .sf-card', { hasText: 'Beck Did It Better' }).count()), 'el pòdcast encara és a la safata');
  } },
  { nom: 'ignora sempre: un episodi nou del pòdcast (amb «feat.») s\'ignora sol en arribar', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    lb.escoltes.push({ compte: 'crimsonnnn', listened_at: Math.floor((Date.now() - 2 * 3600e3) / 1000), recording_msid: 'msid-banc-podcast-2',
      track_metadata: { artist_name: 'Beck Did It Better [feat. Convidat]', track_name: 'Episodi 13', release_name: null, additional_info: {} } });
    await pagina.click('#safataCos'); await obreSafata(); await pagina.waitForTimeout(800); await esperaDesat();
    igual(consulta("SELECT estat FROM scrobble WHERE recording_msid = 'msid-banc-podcast-2'")[0]?.estat, 'ignorat', 'estat de l\'episodi nou');
    cal(!(await pagina.locator('#safataCos .sf-card', { hasText: 'Episodi 13' }).count()) && !(await pagina.locator('#safataCos .sf-card', { hasText: 'Beck Did It' }).count()), 'el pòdcast ha tornat a la safata');
  } },
  { nom: 'ignora sempre: no compta al veredicte de la safata', sintetic: true, async fes({ pagina }) {
    // El veredicte és una funció pura sobre l'arxiu: es crida dins la pàgina, amb el mòdul de la màquina.
    const v = await pagina.evaluate(async () => { const E = await import('./js/escoltes.js?v=16'); const A = await import('./js/arxiu.js?v=21'); return E.veredicte(A.estat.db); });
    igual(v.ignorades, 0, 'targetes ignorades al veredicte');
  } },
  { nom: 'ignora sempre: un botó de La Cabina obre la llista, i «Treu-lo» la buida', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(() => document.getElementById('btAjustos').click()); await pagina.waitForSelector('#s-cabina.activa');   // pantalla des de la ACT-909
    await pagina.locator('#s-cabina [data-ignorats]').click(); await pagina.waitForTimeout(150);
    const b = pagina.locator('#s-cabina [data-treuignora="Beck Did It Better"]');
    cal(await b.count() === 1, 'el botó de La Cabina no obre la llista amb el nom');
    await b.click(); await esperaDesat();
    igual(consulta("SELECT valor FROM meta WHERE clau = 'ignora-sempre'")[0]?.valor, '[]', 'meta ignora-sempre després de treure');
    igual(consulta("SELECT estat FROM scrobble WHERE artista = 'Beck Did It Better'")[0].estat, 'ignorat', 'el ja ignorat s\'hi queda');
    await pagina.evaluate(() => { document.querySelector('[data-anar="faristol"]').click(); document.querySelector('[data-sub="rot"]').click(); }); await pagina.waitForTimeout(200);   // La Cabina, pantalla (ACT-909): es torna al Faristol
  } },

  // ───────── 3-11: el grup a la safata, i les fitxes a pantalla completa ─────────
  { bloc: '3-11: el grup a la safata, i les fitxes a pantalla completa' },
  { nom: 'safata: Careful Now + Unmasked escoltats seguits surten junts sota el nom del grup', sintetic: true, async fes({ pagina, lb, esperaDesat, obreSafata }) {
    const t0 = Date.now() - 6 * 3600e3, m = 60e3;
    lb.escoltes.push({ compte: 'crimsonnnn', listened_at: Math.floor(t0 / 1000), recording_msid: 'msid-banc-cn1',
      track_metadata: { artist_name: 'James Murray', track_name: 'Careful Now', release_name: 'Careful Now', additional_info: { duration_ms: 52 * m } } });
    lb.escoltes.push({ compte: 'crimsonnnn', listened_at: Math.floor((t0 + 52 * m) / 1000), recording_msid: 'msid-banc-cn2',
      track_metadata: { artist_name: 'James Murray', track_name: 'Unmasked', release_name: 'Careful Now (Unmasked)', additional_info: { duration_ms: 48 * m } } });
    // i un disc amb dues edicions a l'arxiu (Stankonia): aquest no s'empareja sol
    lb.escoltes.push({ compte: 'crimsonnnn', listened_at: Math.floor((t0 - 3 * 3600e3) / 1000), recording_msid: 'msid-banc-stk',
      track_metadata: { artist_name: 'Outkast', track_name: 'So Fresh, So Clean', release_name: 'Stankonia', additional_info: { duration_ms: 4 * m } } });
    await obreSafata(); await pagina.waitForTimeout(800); await esperaDesat();
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'Careful Now');
    const g = pagina.locator('#safataCos .sf-grup');
    igual(await g.count(), 1, 'blocs de grup a la safata');
    cal((await g.innerText()).includes('Careful Now + Unmasked'), 'el bloc no porta el nom del grup: ' + await g.innerText());
    igual(await g.locator('.sf-disc').count(), 2, 'discos dins el bloc del grup');
  } },
  { nom: 'emparellament sol (B): Careful Now i Unmasked s\'emparellen sense preguntar; Stankonia, amb dues edicions, no', sintetic: true, async fes({ pagina, consulta }) {
    igual(consulta('SELECT emparellaments FROM edicio WHERE id = 2')[0].emparellaments, '["Careful Now"]', 'Edició.Emparellaments de Careful Now');
    igual(consulta('SELECT emparellaments FROM edicio WHERE id = 3')[0].emparellaments, '["Careful Now (Unmasked)"]', 'Edició.Emparellaments d\'Unmasked');
    igual(consulta('SELECT COUNT(*) AS n FROM edicio WHERE id IN (7, 8) AND emparellaments IS NOT NULL')[0].n, 0, 'edicions de Stankonia emparellades soles');
    const t = await pagina.locator('#safataCos').innerText();
    cal(t.includes('Stankonia') && (await pagina.locator('#safataCos [data-q2si]').count()) > 0, 'Stankonia no fa la pregunta 2');
    cal(!(await pagina.locator('#safataCos .sf-grup [data-q2si]').count()), 'el grup Careful Now encara fa la pregunta 2');
  } },
  { nom: 'rotació (B): Careful Now, ara emparellat, puja per les seves escoltes', sintetic: true, async fes({ consulta }) {
    cal(consulta('SELECT COUNT(*) AS n FROM escolta WHERE edicio_id IN (2, 3)')[0].n === 2, 'Careful Now i Unmasked no tenen escolta');
  } },
  { nom: 'historial: el grup Careful Now compta en escoltes, com un disc, sense «tirada»', sintetic: true, async fes({ pagina, tornaFaristol, consulta }) {
    await tornaFaristol('hist'); await pagina.waitForTimeout(300);
    const t = await pagina.locator('#hist').innerText();
    cal(t.includes('Careful Now'), 'el grup no surt a l\'Historial');
    cal(!/tirad/i.test(t), 'a l\'Historial encara hi diu «tirada»');
  } },
  { nom: 'pantalla completa: la fitxa del disc i La Cabina ocupen tota la pantalla; la fulla del ▶ del grup, no', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('rot');
    const alt = async () => { const b = await pagina.locator('#full').boundingBox(); return { y: b.y, h: b.height }; };
    await pagina.locator('#reixa .coberta[data-fitxa]').first().click(); await pagina.waitForSelector('#full.obert'); await pagina.waitForTimeout(150);
    let b = await alt(); cal(b.y < 1 && b.h > 840, `la fitxa no és a pantalla completa (y=${Math.round(b.y)}, h=${Math.round(b.h)})`);
    await pagina.click('[data-tornafull]'); await pagina.waitForTimeout(150);
    // Des de la ACT-909, La Cabina és una pantalla, no una fulla: aquí es mira la fulla del Lloc, que segueix sent baixa.
    await pagina.click('#btLloc'); await pagina.waitForSelector('#full.obert'); await pagina.waitForTimeout(150);
    b = await alt(); cal(b.y > 100, 'la fulla del Lloc ha passat a pantalla completa');
    await pagina.click('#fons'); await pagina.waitForTimeout(150);
    await pagina.locator('#reixa .disc.grup [data-grupplay]').click(); await pagina.waitForSelector('#full.obert'); await pagina.waitForTimeout(150);
    b = await alt(); cal(b.y > 100, 'la fulla del ▶ del grup ha passat a pantalla completa');
    await pagina.click('[data-tornafull]'); await pagina.waitForTimeout(150);
  } },
  { nom: 'connecta: ja no surt l\'avís «Connectat amb el Drive»', sintetic: true, async fes({ pagina }) {
    cal(!(await pagina.evaluate(() => /Connectat/.test(document.getElementById('avisTxt').textContent))), 'l\'avís «Connectat» encara hi és');
  } },

  // ───────── v1.46: «canvia-li el nom» d'un grup (ACT-520) ─────────
  { bloc: 'v1.46: «canvia-li el nom» d\'un grup (ACT-520)' },
  { nom: 'fitxa del grup: la portada del grup l\'obre, amb tots els discos, el nom i afegir o treure', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('rot');
    await pagina.locator('#reixa .disc.grup .coberta[data-grup]').click(); await pagina.waitForSelector('#full.obert');
    const f = pagina.locator('#full');
    igual(await f.locator('.membre').count(), 2, 'discos a la fitxa del grup');
    cal(await f.locator('[data-nomgrup]').count() === 1 && await f.locator('[data-agrupa]').count() === 1 && await f.locator('[data-treugrup]').count() === 2,
        'falten «Canvia-li el nom», «Afegeix-hi un disc» o els «treu-lo»');
    igual(await f.locator('a.play, button.play').count(), 2, '▶ a la fitxa del grup');
    await pagina.click('[data-tornafull]'); await pagina.waitForTimeout(150);
  } },
  { nom: 'fitxa del grup: el ▶ de la rajola obre la fulla d\'escoltar, no la fitxa', sintetic: true, async fes({ pagina }) {
    await pagina.locator('#reixa .disc.grup [data-grupplay]').click(); await pagina.waitForSelector('#full.obert');
    cal(!(await pagina.locator('#full [data-treugrup]').count()) && await pagina.locator('#full [data-fitxagrup]').count() === 1, 'no és la fulla d\'escoltar del grup');
    await pagina.click('[data-tornafull]'); await pagina.waitForTimeout(150);
  } },
  { nom: 'fitxa d\'un disc: la línia Grup només porta «obre el grup»', sintetic: true, async fes({ pagina }) {
    await pagina.locator('#reixa .disc.grup .coberta[data-grup]').click(); await pagina.waitForSelector('#full.obert');
    await pagina.locator('#full .membre [data-fitxa]').first().click(); await pagina.waitForTimeout(150);
    const f = pagina.locator('#full');
    cal(await f.locator('[data-fitxagrup]').count() === 1 && !(await f.locator('[data-nomgrup], [data-treugrup]').count()), 'la fitxa del disc encara porta les accions del grup');
    await f.locator('[data-fitxagrup]').click(); await pagina.waitForTimeout(150);
    igual(await f.locator('.membre').count(), 2, '«obre el grup» no porta a la fitxa del grup');
  } },
  { nom: 'nom del grup: «Canvia-li el nom» el desa a meta i surt a la fitxa del grup i a la rajola', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.locator('#full [data-nomgrup]').click(); await pagina.waitForTimeout(150);
    await pagina.fill('#inNomGrup', 'Les dues Careful'); await pagina.click('[data-desanomgrup]'); await esperaDesat();
    igual(consulta("SELECT valor FROM meta WHERE clau = 'noms-grups'")[0]?.valor, '{"Careful Now":"Les dues Careful"}', 'meta noms-grups');
    cal((await pagina.locator('#full h3').innerText()).includes('Les dues Careful'), 'la fitxa del grup no ensenya el nom');
    await pagina.click('[data-tornafull]'); await pagina.waitForTimeout(200);
    cal((await pagina.locator('#reixa .disc.grup').innerText()).includes('Les dues Careful'), 'la rajola encara porta el títol automàtic');
    igual(consulta("SELECT COUNT(*) AS n FROM album WHERE conjunt = 'Careful Now'")[0].n, 2, 'Àlbum.Conjunt no s\'ha de tocar');
  } },
  { nom: 'nom del grup: si el grup es desfà des de la seva fitxa, el nom es perd; i es torna a fer des de la fitxa del disc', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.locator('#reixa .disc.grup .coberta[data-grup]').click(); await pagina.waitForSelector('#full.obert');
    await pagina.locator('#full [data-treugrup]').first().click(); await esperaDesat();
    igual(consulta("SELECT valor FROM meta WHERE clau = 'noms-grups'")[0]?.valor, '{}', 'meta noms-grups després de desfer');
    igual(consulta("SELECT COUNT(*) AS n FROM album WHERE conjunt IS NOT NULL")[0].n, 0, 'discos agrupats després de desfer');
    await pagina.locator('#full [data-agrupa]').click(); await pagina.waitForTimeout(200);
    await pagina.locator('#full [data-agrupaamb]', { hasText: 'Unmasked' }).click(); await esperaDesat();
    igual(consulta("SELECT COUNT(*) AS n FROM album WHERE conjunt IS NOT NULL")[0].n, 2, 'discos agrupats de nou');
    igual(await pagina.locator('#full .membre').count(), 2, 'després d\'agrupar, s\'obre la fitxa del grup');
    await pagina.click('[data-tornafull]'); await pagina.waitForTimeout(200);
  } },

  // ───────── v1.46: el permís guardat (ACT-522), l'avís (ACT-525) i la vista ampla (ACT-523) ─────────
  { bloc: 'v1.46: el permís guardat (ACT-522), l\'avís (ACT-525) i la vista ampla (ACT-523)' },
  { nom: 'permís: en recarregar l\'app, es connecta sola, sense toc i sense franja magenta', async fes({ pagina, esperaDesat }) {
    const abans = await pagina.evaluate(() => window.__permisos || 0);
    cal(await pagina.evaluate(() => !!localStorage.getItem('tria-permis')), 'el permís no s\'ha guardat al mòbil');
    await pagina.reload(); await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
    await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
    cal(!(await pagina.isVisible('#btConnecta')), 'la franja magenta torna a sortir');
    igual(await pagina.evaluate(() => window.__permisos || 0), 0, 'permisos nous demanats a Google després de recarregar (abans ' + abans + ')');
    await esperaDesat();
  } },
  // ACT-1115 (obra XXX): l'avís ja no surt sota la capçalera, sinó a l'esquerra de les icones. Que no tapi la safata continua igual.
  { nom: 'avís: surt a l\'esquerra de les icones i no tapa la de la safata', async fes({ pagina }) {
    // ACT-1115: si no n'hi ha cap d'obert, s'obre a mà com ho fa l'app, que en obrir-lo el col·loca.
    await pagina.waitForSelector('#avis.obert', { timeout: 6000 }).catch(() => pagina.evaluate(async () => { document.getElementById('avis').classList.add('obert'); (await import('./js/avis.js?v=1')).colloca(); }));
    const a = await pagina.locator('#avis').boundingBox(), s = await pagina.locator('#btSafata').boundingBox();
    cal(a.x + a.width <= s.x, `l'avís (fins a x=${Math.round(a.x + a.width)}) tapa la safata (des de x=${Math.round(s.x)})`);
  } },
  { nom: 'vista ampla: al portàtil, sis portades per fila i la fulla al mig; al mòbil, tres', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('rot');
    const cols = () => pagina.evaluate(() => getComputedStyle(document.getElementById('reixa')).gridTemplateColumns.split(' ').length);
    igual(await cols(), 3, 'columnes al mòbil');
    await pagina.setViewportSize({ width: 1280, height: 860 }); await pagina.waitForTimeout(250);
    igual(await cols(), 6, 'columnes al portàtil');
    await pagina.locator('#reixa .coberta[data-fitxa]').first().click(); await pagina.waitForSelector('#full.obert'); await pagina.waitForTimeout(250);
    const fc = await pagina.locator('#full').boundingBox();
    cal(Math.abs(fc.x + fc.width / 2 - 640) < 4 && fc.y < 1, 'la fitxa, al portàtil, no és centrada i d\'alt a baix');
    await pagina.click('[data-tornafull]'); await pagina.waitForTimeout(150);
    await pagina.locator('#reixa .disc.grup [data-grupplay]').click(); await pagina.waitForSelector('#full.obert'); await pagina.waitForTimeout(250);
    const f = await pagina.locator('#full').boundingBox();
    cal(Math.abs(f.x + f.width / 2 - 640) < 4 && f.y > 20, 'la fulla ràpida no és al mig de la pantalla');
    await pagina.click('[data-tornafull]'); await pagina.setViewportSize({ width: 390, height: 844 }); await pagina.waitForTimeout(250);
    igual(await cols(), 3, 'columnes al mòbil, després');
  } },

  // ───────── la darrera lectura (3-11, Porgy and Bess) ─────────
  { bloc: 'la darrera lectura (3-11, Porgy and Bess)' },
  { nom: 'lectura: un disc que sona no es dona per acabat fins que una lectura ho sap, encara que el rellotge digui que sí', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => {
      const E = await import('./js/escoltes.js?v=16'); const A = await import('./js/arxiu.js?v=21');
      const ara = Date.now(), despres = ara + 40 * 60e3;          // Structures from Silence acaba d'aquí 22 minuts
      const d = (llegit, a = despres) => { const c = E.targetes(A.estat.db, { estat: 'totes', ara: a, llegit }).find(t => t.discos.some(x => x.titol === 'Structures from Silence'));
        return { targeta: c.estat, llest: c.discos.find(x => x.titol === 'Structures from Silence').llest }; };
      return { guardada: +localStorage.getItem('tria-lectura-lb'), ara, vella: d(ara), nova: d(despres), cap: d(null, ara + 3 * 3600e3) };
    });
    cal(r.guardada > r.ara - 10 * 60e3 && r.guardada <= r.ara, 'la màquina no ha guardat al mòbil l\'hora de la darrera lectura: ' + r.guardada);
    igual(r.vella.llest, false, 'Structures, d\'aquí 40 minuts però amb la lectura d\'ara, es pot contestar');
    igual(r.vella.targeta, 'oberta', 'la sessió, amb la lectura d\'ara, ja es dona per tancada');
    igual(r.nova.llest, true, 'Structures, amb una lectura d\'aquí 40 minuts, encara no es pot contestar');
    igual(r.cap.targeta, 'oberta', 'sense cap lectura en aquest dispositiu, la sessió es dona per tancada');
  } },
  { nom: 'primer pla: si l\'arxiu ha canviat al Drive des d\'un altre lloc, la màquina el torna a obrir', sintetic: true, async fes({ pagina, drive, esperaDesat }) {
    const f = drive.per('la-meva-discoteca.sqlite');
    f.modifiedTime = drive.hora();                               // «l'altre mòbil» el desa
    const baixades = () => drive.peticions.filter(x => x.includes('alt=media') && x.includes(f.id)).length;
    const abans = baixades();
    await pagina.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await pagina.waitForTimeout(1500); await esperaDesat();
    cal(baixades() > abans, 'no ha tornat a baixar l\'arxiu del Drive');
    igual(await pagina.evaluate(async () => (await import('./js/arxiu.js?v=21')).estat.base), f.modifiedTime, 'la versió del Drive sobre la qual treballa');
    const n = baixades();
    await pagina.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await pagina.waitForTimeout(800);
    igual(baixades(), n, 'baixades en tornar a primer pla sense cap canvi al Drive');
  } },

  { nom: 'dos mòbils: una lectura de la màquina que xoca amb el Drive es torna a fer en silenci, sense l\'avís «ha canviat en un altre lloc»', sintetic: true, async fes({ pagina, drive, lb, esperaDesat, consulta }) {
    const f = drive.per('la-meva-discoteca.sqlite');
    f.modifiedTime = drive.hora();                               // «l'altre mòbil» desa mentre aquest llegeix
    lb.escoltes.push({ compte: 'crimsonnnnfeina', listened_at: Math.floor((Date.now() - 90e3) / 1000), recording_msid: 'msid-banc-dosmobils',
      track_metadata: { artist_name: 'Biosphere', track_name: 'Angel\'s Flight (reprise)', release_name: 'Angel\'s Flight', additional_info: { duration_ms: 60e3 } } });
    await pagina.evaluate(() => document.getElementById('avis').classList.remove('obert'));
    await pagina.click('#btSafata'); await pagina.waitForTimeout(2500); await esperaDesat();
    const avis = await pagina.evaluate(() => document.getElementById('avis').classList.contains('obert') ? document.getElementById('avisTxt').textContent : '');
    cal(!avis.includes('ha canviat en un altre lloc'), 'ha sortit l\'avís: ' + avis);
    igual(consulta("SELECT COUNT(*) AS n FROM scrobble WHERE recording_msid = 'msid-banc-dosmobils'")[0].n, 1, 'la pista nova, al Drive');
    igual(await pagina.evaluate(async () => (await import('./js/arxiu.js?v=21')).estat.base), drive.per('la-meva-discoteca.sqlite').modifiedTime, 'la versió del Drive sobre la qual treballa');
  } },

  // ───────── la sessió acabada i els discos contestats diferent (3-11, Savall) ─────────
  { bloc: 'la sessió acabada i els discos contestats diferent (3-11, Savall)', async prepara(ctx) { escoltesDelGrup(ctx.lb); await contestaElQueHiHa(ctx, ['Structures from Silence'], 10); } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: '«Canvia» d\'una sessió amb dos discos: cada disc amb el seu context, i es pot tornar a la safata un disc sol', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat }) {
    // una sessió tancada de fa tres hores, amb dos discos seguits, contestats per separat (com Porgy and Bess i Savall)
    const t0 = Math.floor((Date.now() - 3 * 3600e3) / 1000);
    lb.escoltes.push(
      { compte: 'crimsonnnnfeina', listened_at: t0, recording_msid: 'msid-banc-sav1', track_metadata: { artist_name: 'Miles Davis', track_name: 'Shhh / Peaceful', release_name: 'In a Silent Way', additional_info: { duration_ms: 283e3 } } },
      { compte: 'crimsonnnn', listened_at: t0 + 600, recording_msid: 'msid-banc-sav2', track_metadata: { artist_name: 'Phase90', track_name: 'Infinitati I', release_name: 'Infinitati', additional_info: { duration_ms: 240e3 } } });
    await pagina.click('#btSafata'); await pagina.waitForTimeout(1200); await esperaDesat();
    const card = () => pagina.locator('#safataCos .sf-card', { hasText: 'Infinitati' }).first();
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'Infinitati');
    const respon = async (titol, ctx) => {
      // ACT-1107 (obra XXVIII): «Separa» ja no hi és; es toquen les altres portades per deixar-les fora.
      for (const x of await card().locator('.sf-tile.triat').all()) if (!(await x.innerText()).includes(titol)) { await x.click(); break; }
      // ACT-1108 (obra XXIX): «Més» i «Menys» fan anar i tornar la llista; s'obre només si és plegada.
      await obreLlocs(card()); await pagina.waitForTimeout(250);
      await card().locator(`[data-sfctx$="|${ctx}"]`).click(); await pagina.waitForTimeout(400); await esperaDesat();
    };
    await respon('In a Silent Way', 'Feina');
    await respon('Infinitati', 'Amor');
    const fila = pagina.locator('#safataCos .sf-resolta', { hasText: 'Infinitati' }).first();
    const text = await fila.innerText();
    cal(text.includes('Feina') && text.includes('Amor'), 'la fila de «Resoltes» no ensenya el context de cada disc: ' + text);
    await fila.locator('[data-sfresolta]').click(); await pagina.waitForTimeout(300);
    igual(await pagina.locator('#full [data-sfreobre]').count(), 3, 'botons de «Canvia» (la sessió i un per disc)');
    await pagina.locator('#full [data-sfreobre]', { hasText: 'Infinitati' }).click();
    await pagina.waitForTimeout(400); await esperaDesat();
    igual(consulta("SELECT estat FROM scrobble WHERE recording_msid = 'msid-banc-sav2'")[0].estat, 'pendent', 'Infinitati, tornat a la safata');
    igual(JSON.stringify(consulta("SELECT estat, context FROM scrobble WHERE recording_msid = 'msid-banc-sav1'")[0]), '{"estat":"resolt","context":"Feina"}', 'In a Silent Way (no s\'ha de tocar)');
    // es torna a contestar, per deixar-ho com estava («Veure'ls tots» ja hi pot ser obert)
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'Infinitati');
    if (!await card().locator('[data-sfctx$="|Amor"]').count()) { await obreLlocs(card()); await pagina.waitForTimeout(250); }
    await card().locator('[data-sfctx$="|Amor"]').first().click(); await pagina.waitForTimeout(400); await esperaDesat();
    igual(JSON.stringify(consulta("SELECT context FROM scrobble WHERE recording_msid IN ('msid-banc-sav1','msid-banc-sav2') ORDER BY recording_msid").map(x => x.context)), '["Feina","Amor"]', 'contextos després de tornar a contestar Infinitati');
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'sessió oberta: quan tot està contestat i no sona res, no surt a la safata (opció A)', sintetic: true, async fes({ pagina, esperaDesat }) {
    // d'aquí 40 minuts: Structures from Silence ja ha acabat i la sessió encara no es tanca (fins als 52)
    await pagina.clock.setFixedTime(new Date(Date.now() + 40 * 60e3));
    await pagina.click('#btSafata'); await pagina.waitForTimeout(1200); await esperaDesat();
    const oberta = () => pagina.locator('#safataCos .sf-oberta', { hasText: 'Structures from Silence' });
    cal(await oberta().count() === 1, 'Structures, acabat i sense contestar, no surt dins la sessió oberta');
    // es contesta tot el que hi queda (Structures i el que hagin deixat les comprovacions d'abans)
    // ACT-1107 (obra XXVIII): els botons són de la targeta («t»), i no un joc per disc («d»).
    for (let i = 0; i < 6 && await oberta().locator('[data-sfctx]').count(); i++) {
      // ACT-1108 (obra XXIX): «Més» i «Menys» fan anar i tornar la llista; s'obre només si és plegada.
      await obreLlocs(oberta()); await pagina.waitForTimeout(250);
      await oberta().locator('[data-sfctx$="|Lectura"]').first().click(); await pagina.waitForTimeout(400); await esperaDesat();
    }
    igual(await oberta().count(), 0, 'sessions obertes amb Structures, tot contestat i res sonant');
  } },
  { nom: 'sessió oberta: la que s\'amaga surt ja a «Resoltes», «sonant fa poc», i el seu «Canvia» s\'obre', sintetic: true, async fes({ pagina }) {
    const fila = pagina.locator('#safataCos .sf-resolta', { hasText: 'Structures from Silence' });
    igual(await fila.count(), 1, 'files de «Resoltes» amb Structures from Silence');
    cal(/sonant fa poc/.test(await fila.innerText()), 'la fila no diu «sonant fa poc»: ' + await fila.innerText());
    await fila.locator('[data-sfresolta]').click(); await pagina.waitForTimeout(300);
    cal(await pagina.locator('#full.obert [data-sfreobre]').count() > 0, '«Canvia» d\'una sessió oberta no obre la fulla');
    await pagina.click('[data-tornafull]').catch(() => {}); await pagina.waitForTimeout(300);
  } },

  // ───────── 4-11: portades, trossos sumats, «a mitges», el mosaic del grup i l'arrencada sense connexió ─────────
  { nom: 'portada: una pista llegida abans del lligam amb MusicBrainz l\'agafa en rellegir-la, i el disc pren la portada de l\'escolta', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat }) {
    // Infinitati (msid-banc-sav2) va arribar sense mbid_mapping; ara ListenBrainz ja l'ha lligada (cas de l'avió, 4-11)
    const caa = '256d5e0c-09f4-4a36-a44c-b272b894cd64';
    const x = lb.escoltes.find(e => e.recording_msid === 'msid-banc-sav2');
    x.track_metadata.mbid_mapping = { release_mbid: caa, caa_release_mbid: caa };
    igual(consulta("SELECT caa_release_mbid FROM scrobble WHERE recording_msid = 'msid-banc-sav2'")[0].caa_release_mbid, null, 'Scrobble.caa_release_mbid abans de rellegir');
    await pagina.click('#btSafata'); await pagina.waitForTimeout(1500); await esperaDesat();
    igual(consulta("SELECT caa_release_mbid FROM scrobble WHERE recording_msid = 'msid-banc-sav2'")[0].caa_release_mbid, caa, 'Scrobble.caa_release_mbid després de rellegir');
    igual(JSON.stringify(consulta('SELECT portada, portada_origen FROM edicio WHERE id = 6')[0]), JSON.stringify({ portada: 'release/' + caa, portada_origen: 'escolta' }), 'Edició.Portada d\'Infinitati');
    igual(consulta("SELECT context FROM scrobble WHERE recording_msid = 'msid-banc-sav2'")[0].context, 'Amor', 'la resposta de Ricard (no s\'ha de tocar)');
    await pagina.click('[data-tornasafata]').catch(() => {});
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'trossos sumats: Savall en dos contextos compta com una escolta; la pista repetida compta un sol cop; repetir quan ja compta n\'obre una altra', sintetic: true, async fes({ pagina, lb, consulta }) {
    const r0 = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => {
        db.run("INSERT INTO artista (id, nom_canonic) VALUES (7, 'Jordi Savall')");
        db.run("INSERT INTO album (id, titol, artista_id) VALUES (8, 'Das Paradies und die Peri', 7)");
        db.run(`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (9, 8, 99, 0, 'amazon', '["Das Paradies und die Peri"]')`);
      });
    });
    cal(r0.desat, 'no s\'ha desat el disc de Savall: ' + r0.motiu);
    const t0 = Date.now() - 10.5 * 3600e3, m = 60e3, H = 3600e3;
    // a la compte de feina: a la personal hi ha Careful Now a la mateixa hora, i un disc no sona damunt d'un altre
    const pista = (t, msid, nom, min) => ({ compte: 'crimsonnnnfeina', listened_at: Math.floor(t / 1000), recording_msid: msid,
      track_metadata: { artist_name: 'Jordi Savall', track_name: nom, release_name: 'Das Paradies und die Peri', additional_info: { duration_ms: min * m } } });
    lb.escoltes.push(pista(t0, 'msid-banc-svT1', 'Part I', 20), pista(t0 + 20 * m, 'msid-banc-svT2', 'Part II', 20), pista(t0 + 40 * m, 'msid-banc-svT3', 'Part III', 20),
      pista(t0 + 4 * H, 'msid-banc-svT3', 'Part III', 20), pista(t0 + 4 * H + 20 * m, 'msid-banc-svT4', 'Part IV', 35),
      pista(t0 + 6 * H, 'msid-banc-svT1', 'Part I', 20));
    await pagina.click('#btSafata');
    // que hagin arribat les sis pistes abans de contestar, i que s'hi quedin: si la lectura xoca amb el Drive es torna
    // a fer en silenci (la comprovació «dos mòbils») i durant un instant l'arxiu del mòbil torna a ser el d'abans de llegir
    for (let quietes = 0, t = Date.now(); quietes < 4; ) {
      cal(Date.now() - t < 12000, 'les sis pistes de Savall no es queden a l\'arxiu del mòbil');
      const n = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
        return A.estat.db.exec("SELECT COUNT(*) FROM scrobble WHERE album = 'Das Paradies und die Peri'")[0].values[0][0]; });
      quietes = n === 6 ? quietes + 1 : 0; await pagina.waitForTimeout(250);
    }
    // la tarda, Amor (les tres primeres); la nit, Dormir (la repetida, la quarta i la primera que torna)
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      const ids = A.estat.db.exec("SELECT id FROM scrobble WHERE album = 'Das Paradies und die Peri' ORDER BY listened_at")[0].values.map(v => v[0]);
      return A.canvia(db => { E.contesta(ids.slice(0, 3), 'Amor')(db); E.contesta(ids.slice(3), 'Llit')(db); });
    });
    cal(r.desat, 'no s\'ha desat la resposta: ' + r.motiu);
    const esc = consulta('SELECT id, context, atencio, completitud, unio FROM escolta WHERE edicio_id = 9 ORDER BY data_hora');
    // ACT-815 (obra D, el «repàs»): la Part I que torna sis hores després d'una escolta que compta és una pista ja sonada i
    // no arriba al 50 %: és un repàs i va a l'escolta d'abans. Abans d'aquesta regla obria una escolta nova (eren 3 trossos).
    igual(esc.length, 2, 'trossos (Escolta) de Savall');
    igual(esc[0].unio, esc[0].id, 'Escolta.unio del primer tros (la unió porta el seu id)');
    igual(esc[1].unio, esc[0].id, 'Escolta.unio del tros de Llit (de la mateixa escolta sencera)');
    igual(esc[0].completitud, 0.606, 'Escolta.completitud del tros d\'Amor');
    igual(esc[1].completitud, 0.354, 'Escolta.completitud del tros de Llit (la Part III repetida compta un sol cop)');
    igual(JSON.stringify(esc.map(e => e.context)), '["Amor","Llit"]', 'Escolta.context de cada tros (ACT-815: el repàs no fa tros propi)');
    const { SQL_COMPTA } = await import('../js/escoltes.js');
    igual(consulta(`SELECT COUNT(DISTINCT COALESCE(s.unio, s.id)) AS n FROM escolta s WHERE s.edicio_id = 9 AND ${SQL_COMPTA}`)[0].n, 1, 'escoltes senceres de Savall que compten');
  } },
  // ───────── la pista repetida, la mateixa pista i la durada sospitosa (ACT-694 a ACT-696, 8-11) ─────────
  // Sobre una base apart, a la pàgina: les pistes de veritat del Chuck Berry del 7-11 i de l'In Moll, sense trepitjar res.
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'pista repetida (ACT-695, Chuck Berry del 7-11): tornar a començar una cançó en reprendre el disc no el parteix; repetir-ne dues quan ja és sencer no surt «a mitges»; dues senceres en 15 hores compten dues', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => {
      const E = await import('./js/escoltes.js?v=16'), { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f });
      const base = dur => { const d = new SQL.Database(); MIGRACIONS.forEach((m, i) => { d.exec(m); d.exec(`PRAGMA user_version = ${i + 1}`); });
        d.run("INSERT INTO artista (id, nom_canonic) VALUES (1, 'Chuck Berry')");
        d.run("INSERT INTO album (id, titol, artista_id) VALUES (1, 'The Great Twenty-Eight', 1)");
        d.run(`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (1, 1, ?, 0, 'youtube', '["The Great Twenty-Eight"]')`, [dur]);
        return d; };
      // [minuts des de les 17:20:37, pista, segons]: tres trossos (dues parades) i «Come On» dues vegades, a 14 segons
      const P = [[0,'Maybellene',141],[2.33,'Thirty Days',142],[4.7,"You Can't Catch Me",163],[7.42,'Too Much Monkey Business',173],[10.3,'Brown Eyed Handsome Man',136],
        [12.57,'Roll Over Beethoven',142],[14.93,'Havana Moon',186],[18.03,'School Day',160],[20.7,'Rock And Roll Music',150],[23.2,'Oh Baby Doll',156],
        [25.82,"Reelin' And Rockin'",194],[29.05,'Sweet Little Sixteen (Demo)',180],[32.05,'Johnny B. Goode',159],[34.7,'Around And Around',160],[37.35,'Carol',166],
        [40.12,'Beautiful Delilah',128],[42.25,'Memphis, Tennessee',132],[73.95,"Sweet Little Rock 'N' Roller",140],[76.02,'Little Queenie',161],[78.7,'Almost Grown',139],
        [81.02,'Back In The U.S.A.',146],[83.45,'Let It Rock',106],[85.22,'Bye Bye Johnny',123],[87.25,"I'm Talking About You",105],[201.88,'Come On',108],[202.12,'Come On',108],
        [203.7,'Nadine',153],[206.25,'No Particular Place To Go',161],[208.93,'I Want To Be Your Driver',133]];
      const t0 = Date.parse('2026-11-07T17:20:37Z');
      const posa = (d, l, desDe = 0, msid = n => 'msid-cb-' + n) => l.forEach(([m, n, sg], i) => d.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio)
        VALUES ('crimsonnnn', ?, 'Chuck Berry', ?, 'The Great Twenty-Eight', ?, ?, 'resolt', 'Cotxe (sol)', 'Efectes plens')`, [new Date(t0 + (desDe + m) * 60e3).toISOString(), n, sg * 1000, msid(n) + (i === 25 ? '' : '')]));
      const unions = d => d.exec('SELECT unio, ROUND(SUM(completitud), 3) FROM escolta GROUP BY unio ORDER BY MIN(data_hora)')[0]?.values || [];
      const hist = d => E.historial(d).find(x => x.edicio_id === 1);
      const out = {};
      // 1. Amb la durada bona (69′): una sola escolta sencera, que compta, i sense «a mitges»
      let d = base(69); posa(d, P); E.recalcula(d);
      out.u1 = unions(d); out.h1 = hist(d);
      // 2. Sencer i, 40 minuts després, dues cançons més: una escolta nova sense «a mitges», i el disc puja
      posa(d, [[250, 'Carol', 166], [253, 'Johnny B. Goode', 159]]); E.recalcula(d);
      out.u2 = unions(d); out.h2 = hist(d);
      // 3. Dues senceres dins les 15 hores (la segona, dues hores després de la primera): dues escoltes que compten
      d = base(69); posa(d, P); posa(d, P, 330); E.recalcula(d);
      out.u3 = unions(d); out.h3 = hist(d);
      return out;
    });
    igual(r.u1.length, 1, 'escoltes senceres (Escolta.unio) amb 69′: la «Come On» repetida no n\'obre una altra');
    cal(r.u1[0][1] >= 0.95 && r.u1[0][1] <= 1.05, 'la cobertura de l\'escolta (suma d\'Escolta.completitud) no és d\'un disc sencer: ' + r.u1[0][1]);
    igual(r.h1.n, 1, 'escoltes del Chuck Berry a l\'Historial'); igual(r.h1.mitges, false, '«a mitges» amb el disc sencer');
    // ACT-815 (obra D): dues cançons ja sonades, 40 minuts després d'un disc sencer, són un repàs: no obren escolta (abans, 2).
    igual(r.u2.length, 1, 'escoltes (Escolta.unio) després de repetir dues cançons amb el disc ja sencer (ACT-815, repàs)');
    igual(r.h2.n, 1, 'escoltes que compten després de repetir-ne dues'); igual(r.h2.mitges, false, '«a mitges» per dues cançons repetides després d\'un disc sencer (ACT-696)');
    cal(r.h2.darrera > r.h1.darrera, 'el disc no puja amb les dues cançons repetides');
    igual(r.u3.length, 2, 'escoltes senceres amb el disc dues vegades en 15 hores'); igual(r.h3.n, 2, 'escoltes que compten amb el disc dues vegades en 15 hores');
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'la mateixa pista (ACT-694): In Moll 1 amb un altre recording_msid i 227 ms de diferència és la mateixa; dos «I. Allegro» de durada diferent no ho són', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => {
      const E = await import('./js/escoltes.js?v=16'), { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f });
      const d = new SQL.Database(); MIGRACIONS.forEach((m, i) => { d.exec(m); d.exec(`PRAGMA user_version = ${i + 1}`); });
      d.run("INSERT INTO artista (id, nom_canonic) VALUES (1, 'Markus Guentner'), (2, 'Bach')");
      d.run("INSERT INTO album (id, titol, artista_id) VALUES (1, 'In Moll', 1), (2, 'Concerts', 2)");
      d.run(`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (1, 1, 61, 0, 'amazon', '["In Moll"]'), (2, 2, 20, 0, 'amazon', '["Concerts"]')`);
      const dur = [524000, 404000, 600000, 400000, 368000, 413000, 969000];
      const posa = (ed, album, t, nom, ms, msid) => d.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio)
        VALUES ('crimsonnnn', ?, 'x', ?, ?, ?, ?, 'resolt', 'Casa', 'Efectes plens')`, [new Date(t).toISOString(), nom, album, ms, msid]);
      const m0 = Date.parse('2026-11-07T12:04:00Z'), n0 = Date.parse('2026-11-07T22:14:00Z');
      let t = m0; dur.forEach((ms, i) => { posa(1, 'In Moll', t, 'In Moll ' + (i + 1), ms, 'msid-mati-' + i); t += ms; });
      t = n0; dur.forEach((ms, i) => { posa(1, 'In Moll', t, 'In Moll ' + (i + 1), i ? ms : ms - 227, 'msid-nit-' + i); t += ms; });
      // dos concerts de 10′ amb el mateix nom de moviment i durades diferents: el disc sencer, una sola escolta
      const c0 = Date.parse('2026-11-06T10:00:00Z');
      posa(2, 'Concerts', c0, 'I. Allegro', 240000, 'msid-c1'); posa(2, 'Concerts', c0 + 240000, 'II. Adagio', 360000, 'msid-c2');
      posa(2, 'Concerts', c0 + 600000, 'I. Allegro', 300000, 'msid-c3'); posa(2, 'Concerts', c0 + 900000, 'II. Adagio', 300000, 'msid-c4');
      E.recalcula(d);
      const u = ed => d.exec(`SELECT unio, ROUND(SUM(completitud), 3) FROM escolta WHERE edicio_id = ${ed} GROUP BY unio ORDER BY MIN(data_hora)`)[0].values;
      return { moll: u(1), conc: u(2), sosp: [...E.duradesSospitoses(d).keys()] };
    });
    igual(r.moll.length, 2, 'escoltes senceres d\'In Moll (Escolta.unio): la del matí i la de la nit');
    cal(r.moll.every(x => x[1] >= 0.95 && x[1] <= 1.05), 'les dues escoltes d\'In Moll haurien de ser senceres, sense pistes comptades dos cops: ' + JSON.stringify(r.moll));
    igual(r.conc.length, 1, 'escoltes del disc de concerts'); igual(r.conc[0][1], 1, 'cobertura del disc de concerts (els dos «I. Allegro» compten tots dos)');
    igual(r.sosp.length, 0, 'durades sospitoses (no n\'hi ha cap)');
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'durada sospitosa (ACT-696): el Chuck Berry de 69′ amb 58′ a la fitxa, d\'una tirada, avisa amb «Posa 69′»; «La durada és bona» guarda Edició.durada_confirmada i calla; canviar la durada el torna a obrir', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => {
      const E = await import('./js/escoltes.js?v=16'), { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f });
      const d = new SQL.Database(); MIGRACIONS.forEach((m, i) => { d.exec(m); d.exec(`PRAGMA user_version = ${i + 1}`); });
      d.run("INSERT INTO artista (id, nom_canonic) VALUES (1, 'Chuck Berry')");
      d.run("INSERT INTO album (id, titol, artista_id) VALUES (1, 'The Great Twenty-Eight', 1)");
      d.run(`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (1, 1, 58, 0, 'youtube', '["The Great Twenty-Eight"]')`);
      const s = [141,142,163,173,136,142,186,160,150,156,194,180,159,160,166,128,132,140,161,139,146,106,123,105,108,153,161,133];
      let t = Date.parse('2026-11-07T17:20:37Z');
      s.forEach((sg, i) => { d.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio)
        VALUES ('crimsonnnn', ?, 'Chuck Berry', ?, 'The Great Twenty-Eight', ?, ?, 'resolt', 'Cotxe (sol)', 'Efectes plens')`, [new Date(t).toISOString(), 'Pista ' + i, sg * 1000, 'msid-cbs-' + i]); t += sg * 1000; });
      E.recalcula(d);
      const q0 = E.duradesSospitoses(d).get(1);
      E.confirmaDurada(1)(d);
      const conf = d.exec('SELECT durada_confirmada FROM edicio WHERE id = 1')[0].values[0][0], q1 = E.duradesSospitoses(d).get(1);
      d.run('UPDATE edicio SET durada_total = 57 WHERE id = 1'); E.recalcula(d);
      const q2 = E.duradesSospitoses(d).get(1);
      d.run('UPDATE edicio SET durada_total = 69 WHERE id = 1'); E.recalcula(d);
      const q3 = E.duradesSospitoses(d).get(1);
      return { q0: q0 && { proposta: q0.proposta, cobertura: q0.cobertura, durada: q0.durada }, conf, q1: !!q1, q2: !!q2, q3: !!q3 };
    });
    cal(r.q0, 'el Chuck Berry amb 58′ hauria d\'avisar (cobertura per sobre de 1,05)');
    igual(r.q0.proposta, 69, 'la proposta (suma de duration_ms de les pistes diferents)');
    cal(r.q0.cobertura > 1.05, 'la cobertura hauria de passar de 1,05: ' + r.q0.cobertura);
    igual(r.conf, 58, 'Edició.durada_confirmada després de «La durada és bona»');
    igual(r.q1, false, 'avís després de «La durada és bona»'); igual(r.q2, true, 'avís després de canviar la durada a 57′ (la confirmació ja no val)');
    igual(r.q3, false, 'avís amb la durada bona (69′)');
  } },
  // Des de la ACT-696 (8-11): la Part I que torna 6 hores després d'un Savall sencer (0,96) ja no el posa «a mitges».
  { nom: 'historial «a mitges»: Savall surt amb una escolta, sense «a mitges» per la Part I que torna quan ja és sencer (ACT-696), per sobre de Careful Now', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('hist');
    await pagina.fill('#cerca', 'a'); await pagina.fill('#cerca', ''); await pagina.waitForTimeout(200);   // es torna a pintar
    const fila = pagina.locator('#hist .hfila', { hasText: 'Das Paradies' });
    igual(await fila.count(), 1, 'files de Savall a l\'Historial');
    const t = (await fila.innerText()).replace(/\s+/g, ' ');
    cal(/1 escolta/.test(t) && !/a mitges/.test(t), 'la fila de Savall no diu «1 escolta» sense «a mitges»: ' + t);
    const ordre = await pagina.locator('#hist .htit').allInnerTexts();
    const iS = ordre.findIndex(x => x.includes('Das Paradies')), iC = ordre.findIndex(x => x.includes('Careful'));
    cal(iS >= 0 && iC >= 0 && iS < iC, 'Savall (última pista fa 4 h 30) no és per sobre de Careful Now: ' + ordre.join(' / '));
  } },
  { nom: 'mosaic del grup (B): Variant Immersions, sonat a mitges dins la finestra de la tirada, s\'ajunta al mosaic', sintetic: true, async fes({ pagina, lb, consulta, tornaFaristol, esperaDesat }) {
    const r0 = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => {
        db.run("UPDATE album SET conjunt = 'Infinitati', posicio = 1 WHERE id = 6");
        db.run("INSERT INTO album (id, titol, artista_id, conjunt, posicio) VALUES (9, 'Intrusion Dubs', 5, 'Infinitati', 2), (10, 'Variant Immersions', 5, 'Infinitati', 3)");
        db.run(`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, emparellaments, data_referencia_rotacio)
                VALUES (10, 9, 73, 1, 'aimp', '["Intrusion Dubs"]', ?), (11, 10, 79, 1, 'aimp', '["Variant Immersions"]', ?)`, [new Date(Date.now() - 864e5).toISOString(), new Date(Date.now() - 864e5).toISOString()]);
      });
    });
    cal(r0.desat, 'no s\'ha desat el grup de Phase90: ' + r0.motiu);
    const tp = Date.now() - 14 * 3600e3, m = 60e3;   // sense trepitjar cap altra pista de la mateixa compte
    const pista = (t, msid, nom, album, min) => ({ compte: 'crimsonnnn', listened_at: Math.floor(t / 1000), recording_msid: msid,
      track_metadata: { artist_name: 'Phase90', track_name: nom, release_name: album, additional_info: { duration_ms: min * m } } });
    lb.escoltes.push(pista(tp, 'msid-banc-inf', 'Infinitati', 'Infinitati', 41), pista(tp + 41 * m, 'msid-banc-intr', 'Intrusion', 'Intrusion Dubs', 73),
      pista(tp + 114 * m, 'msid-banc-var', 'Variant', 'Variant Immersions', 40));
    await pagina.click('#btSafata'); await pagina.waitForTimeout(1500); await esperaDesat();
    const v = consulta('SELECT completitud FROM escolta WHERE edicio_id = 11');
    cal(v.length === 1 && v[0].completitud < 0.75, 'Variant Immersions hauria de tenir una escolta que no compta: ' + JSON.stringify(v));
    await tornaFaristol('rot');
    const g = pagina.locator('#reixa .disc.grup', { hasText: 'Intrusion' });
    igual(await g.count(), 1, 'rajoles del grup de Phase90');
    igual(await g.locator('.tros').count(), 3, 'portades al mosaic del grup (Variant Immersions inclòs)');
    igual(await pagina.locator('#reixa .disc:not(.grup)', { hasText: 'Variant Immersions' }).count(), 0, 'rajoles soltes de Variant Immersions');
  } },
  { nom: 'historial (ACT-592): Variant Immersions, a mitges dins la tirada, no fa fila solta; la fila del grup el porta', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('hist');
    await pagina.fill('#cerca', 'a'); await pagina.fill('#cerca', ''); await pagina.waitForTimeout(200);
    const files = await pagina.locator('#hist .hfila').allInnerTexts();
    const soltes = files.filter(x => x.includes('Variant Immersions') && !x.includes('Intrusion'));
    igual(soltes.length, 0, 'files soltes de Variant Immersions a l\'Historial');
    const g = files.filter(x => x.includes('Intrusion'));
    igual(g.length, 1, 'files del grup de Phase90 a l\'Historial');
    cal(g[0].includes('Variant'), 'la fila del grup no porta Variant Immersions: ' + g[0].replace(/\s+/g, ' '));
    await tornaFaristol('rot');
  } },
  { nom: 'durada: canviar-la torna a calcular les escoltes (Variant Immersions a 52′ passa a comptar)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.locator('#reixa .disc.grup', { hasText: 'Intrusion' }).locator('.coberta[data-grup]').click(); await pagina.waitForSelector('#full.obert');
    await pagina.locator('#full .membre [data-fitxa="11"]').first().click(); await pagina.waitForTimeout(200);
    await pagina.locator('#full [data-durada="11"]').click(); await pagina.waitForTimeout(150);
    await pagina.fill('#inDurada', '52'); await pagina.click('[data-desadurada]'); await esperaDesat();
    igual(consulta('SELECT durada_total FROM edicio WHERE id = 11')[0].durada_total, 52, 'Edició.Durada total de Variant Immersions');
    igual(consulta('SELECT completitud FROM escolta WHERE edicio_id = 11')[0].completitud, 0.769, 'Escolta.completitud de Variant Immersions (40′ de 52′)');
    // i es deixa com era, per a les comprovacions que vénen després
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      await A.canvia(db => { db.run('UPDATE edicio SET durada_total = 79 WHERE id = 11'); E.recalcula(db); }); });
  } },
  { nom: 'pregunta 2 (A): un disc en rotació amb un títol diferent (Bartók) es pregunta per l\'artista, no surt com a disc nou', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    const r0 = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => {
        db.run(`INSERT INTO artista (id, nom_canonic, variants) VALUES (907, 'Keller Quartet', '["Bartók"]')`);
        db.run(`INSERT INTO album (id, titol, artista_id) VALUES (911, 'Bartók: The 6 String Quartets', 907)`);
        db.run(`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, data_referencia_rotacio) VALUES (912, 911, 149, 1, 'amazon', ?)`,
               [new Date(Date.now() - 2 * 864e5).toISOString()]);
      });
    });
    cal(r0.desat, 'no s\'ha desat el Bartók: ' + r0.motiu);
    const t = Date.now() - 20 * 3600e3, m = 60e3;   // compte de feina, sense trepitjar cap altra pista
    const pista = (t, msid, nom, album, min) => ({ compte: 'crimsonnnnfeina', listened_at: Math.floor(t / 1000), recording_msid: msid,
      track_metadata: { artist_name: 'Keller Quartet', track_name: nom, release_name: album, additional_info: { duration_ms: min * m } } });
    lb.escoltes.push(pista(t, 'msid-banc-bk5', 'String Quartet No. 5', 'Bartók: String Quartets Nos. 1 - 6', 30),
      pista(t + 30 * m, 'msid-banc-bk6', 'String Quartet No. 6', 'Bartók: String Quartets Nos. 1 - 6', 27),
      // una cançó solta del mateix artista, d'una llista: no té cara de disc i no ha de preguntar
      pista(t - 6 * 3600e3, 'msid-banc-bach', 'Contrapunctus I', 'Bach: The Art of Fugue', 4));
    await obreSafata(); await pagina.waitForTimeout(1500); await esperaDesat();
    igual(await pagina.locator('#safataCos [data-q2si="bartokstringquartetsnos16|912"]').count(), 1, 'botons «Sí: Bartók» de la pregunta 2');
    igual(await pagina.locator('#safataCos [data-q2si^="bachtheartoffugue|"]').count(), 0, 'pregunta 2 per a la cançó solta');
    await pagina.click('#safataCos [data-q2si="bartokstringquartetsnos16|912"]'); await pagina.waitForTimeout(500); await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM album WHERE artista_id = 907')[0].n, 1, 'àlbums del Keller Quartet (cap de duplicat)');
    igual(consulta('SELECT emparellaments FROM edicio WHERE id = 912')[0].emparellaments, '["Bartók: String Quartets Nos. 1 - 6"]', 'Edició.Emparellaments del Bartók');
    const e = consulta('SELECT completitud FROM escolta WHERE edicio_id = 912');
    cal(e.length >= 1 && e.every(x => x.completitud < 0.75), 'el Bartók hauria de tenir escoltes que no compten (57′ de 149′): ' + JSON.stringify(e));
  } },
  { nom: 'pregunta 2 (A): el Bartók emparellat surt a l\'Historial amb «0 escoltes · a mitges»', sintetic: true, async fes({ pagina, tornaFaristol }) {
    await tornaFaristol('hist');
    await pagina.fill('#cerca', 'a'); await pagina.fill('#cerca', ''); await pagina.waitForTimeout(200);
    const f = pagina.locator('#hist .hfila', { hasText: 'String Quartets' });
    igual(await f.count(), 1, 'files del Bartók a l\'Historial');
    cal(/0 escoltes · a mitges/.test((await f.innerText()).replace(/\s+/g, ' ')), 'la fila del Bartók no diu «0 escoltes · a mitges»');
  } },
  // ───────── el tram 4: la còpia de seguretat i l'Excel (§3.5, ACT-566 a ACT-571, ACT-603, ACT-604) ─────────
  { bloc: 'el tram 4: la còpia de seguretat i l\'Excel (§3.5, ACT-566 a ACT-571, ACT-603, ACT-604)', async prepara(ctx) {
    await contestaElQueHiHa(ctx);
    const r = await ctx.pagina.evaluate(async () => (await import('./js/arxiu.js?v=21')).canvia(db => db.run("INSERT INTO artista (nom_canonic) VALUES ('Jordi Savall')")));
    cal(r.desat, 'Jordi Savall no s\'ha desat'); await ctx.esperaDesat();
  } },
  { nom: 'caixa (ACT-625): la pista va a la part que diu el nom de l\'àlbum; sense número, a la viva; en tornar a calcular, el vol. 1 torna sol a la part 1', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    const r0 = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => {
        db.run("INSERT INTO artista (id, nom_canonic) VALUES (920, 'D York')");
        db.run("INSERT INTO album (id, titol, artista_id) VALUES (921, 'The Italian Chronicles', 920)");
        db.run(`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, emparellaments, data_referencia_rotacio) VALUES (922, 921, 90, 1, 'amazon', ?, ?)`,
               [JSON.stringify(['The Italian Chronicles volume 1', 'The Italian Chronicles']), new Date(Date.now() - 3 * 864e5).toISOString()]);
        db.run(`INSERT INTO part (id, edicio_id, numero, nom, durada, rotacio_actual) VALUES (931, 922, 1, 'Vol. 1', 30, 0), (932, 922, 2, 'Vol. 2', 30, 1), (933, 922, 3, 'Vol. 3', 30, 0)`);
      });
    });
    cal(r0.desat, 'no s\'ha desat la caixa: ' + r0.motiu);
    const t = Date.now() - 16 * 3600e3, m = 60e3;   // compte de feina, entre el Bartók (−20 h) i Savall (−10 h 30); la lectura només mira 24 h enrere
    const pista = (t, msid, album, min) => ({ compte: 'crimsonnnnfeina', listened_at: Math.floor(t / 1000), recording_msid: msid,
      track_metadata: { artist_name: 'D York', track_name: msid, release_name: album, additional_info: { duration_ms: min * m } } });
    // el vol. 1 sona amb la part 2 viva; després, una pista amb el nom sense número
    lb.escoltes.push(pista(t, 'msid-banc-ic1', 'The Italian Chronicles volume 1', 25), pista(t + 60 * m, 'msid-banc-ic2', 'The Italian Chronicles', 10));
    await obreSafata();
    await esperaALaPagina(pagina, async () => { const A = await import('./js/arxiu.js?v=21');
      return A.estat.db.exec("SELECT COUNT(*) FROM scrobble WHERE recording_msid LIKE 'msid-banc-ic%' AND escolta_id IS NOT NULL")[0].values[0][0] === 2; }, null, { msg: 'les dues pistes de The Italian Chronicles no tenen escolta' });
    await pagina.waitForTimeout(1500); await esperaDesat();
    const partDe = msid => consulta(`SELECT e.part_id FROM scrobble s JOIN escolta e ON e.id = s.escolta_id WHERE s.recording_msid = '${msid}'`)[0]?.part_id;
    igual(partDe('msid-banc-ic1'), 931, 'Escolta.part_id del «volume 1» (la part 1, no la viva)');
    igual(partDe('msid-banc-ic2'), 932, 'Escolta.part_id de la pista sense número (la part viva)');
    // el cas d'abans de l'ACT-625: l'escolta del vol. 1 havia quedat a la part 2; en tornar a calcular hi torna sola
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      return A.canvia(db => {
        db.run("UPDATE escolta SET part_id = 932 WHERE id = (SELECT escolta_id FROM scrobble WHERE recording_msid = 'msid-banc-ic1')");
        E.recalcula(db);
      });
    });
    cal(r.desat, 'no s\'ha desat el recàlcul: ' + r.motiu);
    igual(partDe('msid-banc-ic1'), 931, 'Escolta.part_id del «volume 1» després de tornar a calcular');
    igual(partDe('msid-banc-ic2'), 932, 'Escolta.part_id de la pista sense número després de tornar a calcular (no es mou)');
    await pagina.click('[data-tornasafata]').catch(() => {});
  } },
  { nom: 'safata: la targeta d\'una caixa diu la part que ha sonat i la seva durada, no la de la caixa', sintetic: true, async fes({ pagina, obreSafata }) {
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      return E.targetes(A.estat.db, { estat: 'totes' }).flatMap(c => c.discos).filter(d => d.edicio_id === 922)
        .map(d => ({ nom: d.partNom, min: d.min, total: d.durada_total }));
    });
    igual(JSON.stringify(r.map(x => x.nom).sort()), '["Vol. 1","Vol. 2"]', 'Part.nom de cada targeta de la caixa (per Escolta.part_id)');
    cal(r.every(x => x.min === 30 && x.total === null), 'la durada de cada targeta hauria de ser la de la part (30′), no la de la caixa (90′): ' + JSON.stringify(r));
    await obreSafata(); await pagina.waitForTimeout(300);
    const t = (await pagina.locator('#s-safata').innerText()).replace(/\s+/g, ' ');
    // ACT-1107 (obra XXVIII): en un llom, la part va al costat del títol.
    cal(/(D York|The Italian Chronicles) · Vol\. 1/.test(t) && /(D York|The Italian Chronicles) · Vol\. 2/.test(t), 'la safata no diu «D York · Vol. 1» i «D York · Vol. 2»');
    cal(!/The Italian Chronicles D York[^·]*90′/.test(t), 'la safata encara ensenya els 90′ de la caixa');
    await pagina.click('[data-tornasafata]').catch(() => {});
  } },
  // ───────── La Prestatgeria, primer bloc (ACT-622 a ACT-637) ─────────
  { nom: 'prestatgeria (ACT-637): Tots els discos, una fila per edició ordenada per artista; Stankonia surt dues vegades, 98′ i 112′', sintetic: true, async fes({ pagina, consulta }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.waitForSelector('#s-prestatgeria.activa'); await pagina.waitForTimeout(300); await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(200);
    const n = consulta('SELECT COUNT(*) AS n FROM edicio')[0].n;
    igual(await pagina.locator('#arxiu .ar-fila').count(), n, 'files de Tots els discos (una per Edició)');
    const arts = await pagina.locator('#arxiu .ar-fila .hart').allInnerTexts();
    const nomArt = arts.map(a => a.split(' · ')[0]);
    igual(JSON.stringify(nomArt), JSON.stringify([...nomArt].sort((a, b) => a.localeCompare(b, 'ca', { sensitivity: 'base' }))), 'ordre per Artista.nom_canonic');
    const stk = await pagina.locator('#arxiu .ar-fila', { hasText: 'Stankonia' }).allInnerTexts();
    igual(stk.length, 2, 'files de Stankonia (dues edicions del mateix àlbum)');
    cal(stk.some(t => t.includes('98′')) && stk.some(t => t.includes('112′')), 'les dues Stankonia s\'haurien de distingir per Edició.Durada total: ' + JSON.stringify(stk));
  } },
  { nom: 'prestatgeria: el cercador troba per artista i per títol, sense filtres; la fila obre la mateixa fitxa del Faristol', sintetic: true, async fes({ pagina }) {
    cal(!(await pagina.locator('#q-tots select, #q-tots [data-filtre]').count()), 'Tots els discos no ha de portar filtres (ACT-636)');
    await pagina.fill('#cercaArxiu', 'outkast'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#arxiu .ar-fila').count(), 2, 'files en cercar «outkast»');
    await pagina.fill('#cercaArxiu', 'silent way'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#arxiu .ar-fila').count(), 1, 'files en cercar «silent way»');
    await pagina.locator('#arxiu .ar-fila').first().click(); await pagina.waitForTimeout(300);
    const t = await pagina.locator('#full').innerText();
    cal(t.includes('In a Silent Way') && t.includes('Gènere') && t.includes('Canal') && t.includes('Nota'), 'la fila no obre la fitxa del disc: ' + t.slice(0, 120));
    cal(await pagina.locator('#full.complet').count() === 1, 'la fitxa ha de sortir a pantalla completa, com des del Faristol');
    await pagina.click('[data-tornafull]'); await pagina.fill('#cercaArxiu', ''); await pagina.waitForTimeout(150);
  } },
  { nom: 'caixa (ACT-624): la fitxa ensenya totes les parts amb el seu estat, i la portada de la part viva mana a la reixa i a Tots els discos', sintetic: true, async fes({ pagina, consulta, esperaDesat, tornaFaristol }) {
    // The Italian Chronicles (edició 922): la part 1 escoltada, la 2 viva, la 3 pendent. Part.Portada només a la 2.
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      return A.canvia(D.posaPortadaPart(932, 'release/banc-vol-2')); });
    cal(r.desat, 'no s\'ha desat la portada de la part: ' + r.motiu);
    await esperaDesat(); await reobre(pagina);   // A.canvia no repinta
    igual(consulta('SELECT portada FROM part WHERE id = 932')[0].portada, 'release/banc-vol-2', 'Part.Portada de la part 2');
    igual(consulta('SELECT portada FROM edicio WHERE id = 922')[0].portada, null, 'Edició.Portada de la caixa (no s\'ha de tocar)');
    cal(consulta('SELECT data_darrera_escolta AS d FROM part WHERE id = 931')[0].d, 'la part 1 hauria de tenir Part.Data darrera escolta');
    // La imatge inventada no carrega i la pàgina la treu (onerror): es mira la portada que la pantalla rep per pintar.
    const pint = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      return { reixa: D.rotacio(A.estat.db).find(e => e.id === 922)?.portada, edicio: D.fitxa(A.estat.db, 922)?.portada_edicio,
               tots: D.totsElsDiscos(A.estat.db).find(e => e.id === 922)?.portada }; });
    igual(pint.reixa, 'release/banc-vol-2', 'portada que pinta la reixa (la de la part viva)');
    igual(pint.tots, 'release/banc-vol-2', 'portada que pinta Tots els discos (la de la part viva)');
    igual(pint.edicio, null, 'la portada de l\'edició, a part');
    await tornaFaristol('rot');
    const tile = pagina.locator('#reixa .disc', { hasText: 'The Italian Chronicles' });
    await tile.locator('.coberta').click(); await pagina.waitForTimeout(300);
    igual(await pagina.locator('#full .part-fila').count(), 3, 'parts a la fitxa de la caixa');
    const est = await pagina.locator('#full .part-fila .estat-part').allInnerTexts();
    igual(est.join(','), 'escoltada,viva,pendent', 'estat de cada part (Part.Data darrera escolta, Part.Rotació actual)');
    igual(await pagina.locator('#full [data-portadapart]').count(), 3, '«canvia la portada» per part');
    await pagina.click('[data-tornafull]');
  } },
  { nom: 'caixa: «Treu-la» a la portada d\'una part la buida i torna a la de la caixa; l\'edició no es toca', sintetic: true, async fes({ pagina, consulta, esperaDesat, tornaFaristol }) {
    await tornaFaristol('rot');
    await pagina.locator('#reixa .disc', { hasText: 'The Italian Chronicles' }).locator('.coberta').click(); await pagina.waitForTimeout(300);
    await pagina.click('#full [data-portadapart="922:932"]'); await pagina.waitForTimeout(300);
    cal((await pagina.locator('#full').innerText()).includes('torna a fer servir la de la caixa'), 'la fulla de la portada de la part no diu que torna a la de la caixa');
    await pagina.click('#full [data-noportada="p932"]'); await esperaDesat();
    igual(consulta('SELECT portada FROM part WHERE id = 932')[0].portada, null, 'Part.Portada després de «Treu-la»');
    igual(consulta('SELECT portada_origen FROM edicio WHERE id = 922')[0].portada_origen, null, 'Edició.portada_origen (no l\'ha de marcar com a rebutjada)');
    await pagina.waitForTimeout(200);
    const tf = await pagina.locator('#full.obert').innerText().catch(e => 'ERR ' + e.message.slice(0, 80));
    if (!tf.includes('La caixa · 3 parts')) await pagina.click('[data-tornafull]').catch(() => {});
    cal(tf.includes('La caixa · 3 parts'), 'després de canviar la portada d\'una part s\'ha de tornar a la fitxa de la caixa, no a la pantalla de sota');
    await pagina.click('[data-tornafull]');
  } },
  { nom: 'llistes (ACT-632): les cançons soltes d\'una sessió es fan llista només amb el nom; llista_canco en ordre amb la durada, i Scrobble.llista_id apuntat', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    // Una sessió de fa 8 h 20 min a la compte personal, lliure a les dues comptes: quatre cançons soltes de 3′, cadascuna d'un àlbum.
    const t0 = Date.now() - (8 * 60 + 20) * 60e3, m = 60e3;
    const c = (i, t, nom, album) => ({ compte: 'crimsonnnn', listened_at: Math.floor(t / 1000), recording_msid: 'msid-banc-ll' + i,
      track_metadata: { artist_name: 'Händel', track_name: nom, release_name: album, additional_info: { duration_ms: 3 * m } } });
    lb.escoltes.push(c(1, t0, 'Ombra mai fù', 'Serse (Aria)'), c(2, t0 + 3 * m, 'Lascia ch\'io pianga', 'Rinaldo (Aria)'),
      c(3, t0 + 6 * m, 'Ev\'ry valley', 'Messiah (Aria)'), c(4, t0 + 9 * m, 'Piangerò', 'Giulio Cesare (Aria)'));
    await obreSafata(); await pagina.waitForTimeout(800); await esperaDesat();
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'Serse (Aria)');
    const card = pagina.locator('#safataCos .sf-card', { hasText: 'Serse (Aria)' });
    const bt = card.locator('[data-sfllistaobre]', { hasText: 'Això és una llista' });
    igual(await bt.count(), 1, 'botó «Això és una llista» a la targeta de les cançons soltes');
    await bt.click(); await pagina.fill('#inLlista', 'AA Händel'); await pagina.click('[data-sfllistanova]'); await esperaDesat();
    igual(JSON.stringify(consulta('SELECT nom FROM llista').map(x => x.nom)), '["AA Händel"]', 'Llista.Nom');
    const cs = consulta('SELECT posicio, recording_msid, pista, durada_ms FROM llista_canco ORDER BY posicio');
    igual(cs.map(x => x.recording_msid).join(','), 'msid-banc-ll1,msid-banc-ll2,msid-banc-ll3,msid-banc-ll4', 'llista_canco en l\'ordre en què van sonar');
    cal(cs.every(x => x.durada_ms === 180000), 'llista_canco.durada_ms hauria de ser la Scrobble.duration_ms (180000): ' + JSON.stringify(cs));
    igual(consulta("SELECT COUNT(*) AS n FROM scrobble WHERE recording_msid LIKE 'msid-banc-ll%' AND llista_id IS NOT NULL")[0].n, 4, 'Scrobble.llista_id apuntat');
    cal((await card.innerText()).includes('Llista · AA Händel · 4 cançons'), 'la targeta no diu «Llista · AA Händel · 4 cançons»');
    await pagina.click('[data-tornasafata]').catch(() => {});
  } },
  { nom: 'llistes (ACT-633 i ACT-634): una sessió amb 3 cançons de la llista la proposa amb un toc, i la cançó nova s\'hi afegeix sola al final', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    const t0 = Date.now() - (7 * 60 + 30) * 60e3, m = 60e3;   // 38 minuts després de l'altra: una sessió nova
    const c = (msid, t, nom, album) => ({ compte: 'crimsonnnn', listened_at: Math.floor(t / 1000), recording_msid: msid,
      track_metadata: { artist_name: 'Händel', track_name: nom, release_name: album, additional_info: { duration_ms: 3 * m } } });
    lb.escoltes.push(c('msid-banc-ll2', t0, 'Lascia ch\'io pianga', 'Rinaldo (Aria)'), c('msid-banc-ll1', t0 + 3 * m, 'Ombra mai fù', 'Serse (Aria)'),
      c('msid-banc-ll5', t0 + 6 * m, 'Dopo notte', 'Ariodante (Aria)'), c('msid-banc-ll4', t0 + 9 * m, 'Piangerò', 'Giulio Cesare (Aria)'));
    await obreSafata(); await pagina.waitForTimeout(800); await esperaDesat();
    // ACT-1107 (obra XXVIII): les sessions que no són l'oberta són lloms; primer s'obre la seva.
    await obreSessio(pagina, 'Ariodante (Aria)');
    const card = pagina.locator('#safataCos .sf-card', { hasText: 'Ariodante (Aria)' });
    const si = card.locator('[data-sfllistasi]');
    igual(await si.count(), 1, 'proposta de la llista reconeguda');
    igual((await si.innerText()).trim(), 'Sí, és AA Händel · s\'hi afegeix una cançó', 'text del botó');
    await si.click(); await esperaDesat();
    const cs = consulta('SELECT posicio, recording_msid FROM llista_canco ORDER BY posicio');
    igual(cs.map(x => x.posicio + ':' + x.recording_msid).join(','), '1:msid-banc-ll1,2:msid-banc-ll2,3:msid-banc-ll3,4:msid-banc-ll4,5:msid-banc-ll5', 'la cançó nova, al final (llista_canco.posicio)');
    igual(consulta("SELECT COUNT(*) AS n FROM scrobble WHERE recording_msid LIKE 'msid-banc-ll%' AND llista_id IS NULL")[0].n, 0, 'pistes de les dues sessions sense Scrobble.llista_id');
    await pagina.click('[data-tornasafata]').catch(() => {});
  } },
  { nom: 'llistes (ACT-633): el llindar és 3 cançons, o totes si la sessió en té menys; i «Això és una llista» amb un nom que ja existeix hi afegeix', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), L = await import('./js/llistes.js?v=1');
      const ids = [];
      // pistes de fa nou dies, ignorades perquè no surtin a la safata: el llindar no mira l'estat
      await A.canvia(db => {
        const t = d => new Date(Date.now() - 9 * 864e5 + d * 60e3).toISOString();
        const fa = [['ll1', 0, 180000], ['ll2', 3, 180000], ['x1', 6, 180000], ['ll3', 9, 180000], ['x2', 12, null], ['x3', 15, 200000]];
        for (const [k, d, dur] of fa) { db.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat) VALUES ('crimsonnnn', ?, 'Banc', ?, ?, ?, ?, 'ignorat')`,
          [t(d), k, 'Àlbum ' + k, dur, 'msid-banc-' + k]); ids.push(db.exec('SELECT last_insert_rowid()')[0].values[0][0]); }
      });
      const db = A.estat.db, [a1, a2, b1, a3, b2, b3] = ids;
      const p = x => L.deLaSessio(db, x).proposta?.nom || null;
      const out = { dues: p([a1, a2]), duesIUnaAltra: p([a1, a2, b1]), tres: p([a1, a2, b1, a3]), una: p([a1]) };
      let c; await A.canvia(d => { c = L.crea('Prova', [b1, b2, b3])(d); });
      let c2; await A.canvia(d => { c2 = L.crea('  prova ', [a1])(d); });
      out.crea = c; out.crea2 = c2; out.n = db.exec("SELECT COUNT(*) FROM llista WHERE nom = 'Prova'")[0].values[0][0];
      return out;
    });
    igual(r.dues, 'AA Händel', 'sessió de 2 cançons, totes dues a la llista (menys de 3: totes)');
    igual(r.una, 'AA Händel', 'sessió d\'una cançó que és a la llista');
    igual(r.duesIUnaAltra, null, 'sessió de 3 cançons amb només 2 a la llista (no arriba a 3)');
    igual(r.tres, 'AA Händel', 'sessió de 4 cançons amb 3 a la llista');
    igual(r.crea.noves, 3, 'cançons de la llista nova «Prova»');
    cal(r.crea2.existia && r.crea2.noves === 1 && r.n === 1, '«Això és una llista» amb el nom «prova» ha d\'afegir a «Prova», no fer-ne una de bessona: ' + JSON.stringify(r.crea2));
  } },
  { nom: 'agrupacions (ACT-635): els grups i les llistes amb mosaic; la llista amb cançons, última escolta i durada total (incompleta amb «+»), la més recent primer', sintetic: true, async fes({ pagina }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="agr"]').click()); await pagina.waitForTimeout(300);
    const t = await pagina.locator('#agrupacions').innerText();   // retocs (ACT-895 d): Agrupacions, només els grups
    cal(/Careful Now/.test(t), 'falta el grup Careful Now a Agrupacions');
    await pagina.evaluate(() => document.querySelector('[data-psub="llis"]').click()); await pagina.waitForTimeout(150);   // i les llistes, a la seva secció (ACT-895 d)
    const ls = await pagina.locator('#llistes [data-llista]').allInnerTexts();
    igual(ls.length, 2, 'llistes a Agrupacions');
    cal(ls[0].includes('AA Händel') && ls[0].includes('5 cançons') && ls[0].includes('15′'), 'la primera ha de ser AA Händel, 5 cançons, 15′: ' + JSON.stringify(ls[0]));
    cal(ls[1].includes('Prova') && ls[1].includes('+'), 'la segona ha de ser Prova, amb la durada incompleta («+»): ' + JSON.stringify(ls[1]));
    const files_ = await pagina.locator('#agrupacions .ag-fila, #llistes .ag-fila').count();   // retocs (ACT-895 d): grups i llistes, cadascú a la seva secció
    cal(files_ >= 3, 'files a Agrupacions (grups i llistes): ' + files_);
    igual(await pagina.locator('#agrupacions .ag-fila .collage, #llistes .ag-fila .collage').count(), files_, 'un mosaic a cada fila d\'Agrupacions');
  } },
  { nom: 'agrupacions: la fitxa de la llista canvia el nom, treu una cançó tornant a numerar, i «Esborra la llista» deixa les cançons soltes', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.locator('#llistes [data-llista]', { hasText: 'AA Händel' }).click(); await pagina.waitForTimeout(300);
    igual(await pagina.locator('#full .canco').count(), 5, 'cançons a la fitxa de la llista');
    cal(!(await pagina.locator('#full .play, #full a.escoltar').count()), 'la fitxa de la llista no porta ▶ (viu a Amazon o YouTube)');
    await pagina.click('#full [data-nomllista]'); await pagina.fill('#inNomLlista', 'AA Händel 2026'); await pagina.click('[data-desanomllista]'); await esperaDesat();
    igual(consulta('SELECT nom FROM llista WHERE id = (SELECT llista_id FROM llista_canco WHERE recording_msid = \'msid-banc-ll5\')')[0].nom, 'AA Händel 2026', 'Llista.Nom després de canviar-lo');
    await pagina.locator('#full .canco', { hasText: 'Ev\'ry valley' }).locator('[data-treucanco]').click(); await esperaDesat();
    const cs = consulta('SELECT posicio, recording_msid FROM llista_canco WHERE llista_id = (SELECT id FROM llista WHERE nom = \'AA Händel 2026\') ORDER BY posicio');
    igual(cs.map(x => x.posicio + ':' + x.recording_msid).join(','), '1:msid-banc-ll1,2:msid-banc-ll2,3:msid-banc-ll4,4:msid-banc-ll5', 'posicions després de treure Ev\'ry valley');
    await pagina.click('[data-tornafull]');
    const prova = consulta("SELECT id FROM llista WHERE nom = 'Prova'")[0].id;
    await pagina.locator('#llistes [data-llista]', { hasText: 'Prova' }).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-esborrallista]'); await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM llista WHERE id = ?', [prova])[0].n, 0, 'la llista Prova, esborrada');
    igual(consulta('SELECT COUNT(*) AS n FROM llista_canco WHERE llista_id = ?', [prova])[0].n, 0, 'les cançons de Prova, esborrades');
    igual(consulta('SELECT COUNT(*) AS n FROM scrobble WHERE llista_id = ?', [prova])[0].n, 0, 'Scrobble.llista_id de Prova, buidat');
    igual(await pagina.locator('#llistes [data-llista]').count(), 1, 'llistes a Agrupacions després d\'esborrar Prova');
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'llistes (opció C, 7-11): dues cançons del mateix àlbum no fan néixer un disc si una és d\'una llista (llista_canco.recording_msid)', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), L = await import('./js/llistes.js?v=1'), E = await import('./js/escoltes.js?v=16');
      const t = d => new Date(Date.now() - 9 * 864e5 - 60 * 60e3 + d * 60e3).toISOString();
      const posa = (db, k, d) => { db.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context) VALUES ('crimsonnnn', ?, 'Händel', ?, 'Messiah (Chorus)', 180000, ?, 'resolt', 'Feina')`,
        [t(d), 'Cor ' + k, 'msid-banc-' + k]); return db.exec('SELECT last_insert_rowid()')[0].values[0][0]; };
      let a, l; await A.canvia(db => { a = posa(db, 'll6', 0); l = L.crea('AA Messiah', [a])(db).id; posa(db, 'll7', 40); });
      const db = A.estat.db, clau = 'messiahchorus';
      const ambLlista = { nou: E.discosNous(db).nous.some(x => x.clau === clau), solta: E.discosNous(db).soltes.some(x => x.clau === clau) };
      await A.canvia(d => L.esborra(l)(d));
      const senseLlista = { nou: E.discosNous(db).nous.some(x => x.clau === clau) };
      await A.canvia(d => d.run("DELETE FROM scrobble WHERE recording_msid IN ('msid-banc-ll6', 'msid-banc-ll7')"));
      return { ambLlista, senseLlista };
    });
    cal(!r.ambLlista.nou && r.ambLlista.solta, 'amb una de les dues a la llista, «Messiah (Chorus)» ha de quedar com a cançó solta: ' + JSON.stringify(r.ambLlista));
    cal(r.senseLlista.nou, 'sense la llista, les dues cançons sí que fan néixer el disc (la regla de l\'ACT-461 no canvia)');
  } },
  { nom: 'esborrar (7-11): «Esborra aquest disc» només surt sense rastre (escoltes, nota, rotació, preferent, grup) i esborra l\'edició, les parts i l\'àlbum buit', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const ids = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      let r; await A.canvia(db => {
        const art = db.exec("SELECT id FROM artista WHERE nom_canonic = 'Jordi Savall'")[0].values[0][0];
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Das Paradies und die Peri', ?)", [art]);
        const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run('INSERT INTO edicio (album_id, durada_total) VALUES (?, 99)', [al]);
        r = { album: al, edicio: db.exec('SELECT last_insert_rowid()')[0].values[0][0] };
        db.run("INSERT INTO part (edicio_id, numero, nom, durada) VALUES (?, 1, 'CD 1', 50)", [r.edicio]);
      }); return r; });
    await esperaDesat(); await reobre(pagina);
    // un disc amb escoltes fora de rotació no es pot esborrar, i es diu per què
    const silent = consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'In a Silent Way'")[0].id;
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
    await pagina.locator(`#arxiu [data-fitxa="${silent}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.waitForTimeout(150);   // obra VII (ACT-887 a): esborrar és al peu de la fitxa, no a «Més…»
    igual(await pagina.locator('#full [data-esborradisc]').count(), 0, 'botó d\'esborrar a In a Silent Way (té escoltes)');
    cal((await pagina.locator('#full').innerText()).includes('No es pot esborrar: té'), 'la fitxa no diu per què no es pot esborrar');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150);
    await pagina.locator(`#arxiu [data-fitxa="${ids.edicio}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-esborradisc]'); await pagina.click('#full [data-esborradiscsi]'); await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM edicio WHERE id = ?', [ids.edicio])[0].n, 0, 'l\'edició esborrada');
    igual(consulta('SELECT COUNT(*) AS n FROM part WHERE edicio_id = ?', [ids.edicio])[0].n, 0, 'les seves parts');
    igual(consulta('SELECT COUNT(*) AS n FROM album WHERE id = ?', [ids.album])[0].n, 0, 'l\'àlbum sense edicions');
    igual(consulta("SELECT COUNT(*) AS n FROM artista WHERE nom_canonic = 'Jordi Savall'")[0].n, 1, 'l\'artista es queda');
    igual(await pagina.locator(`#arxiu [data-fitxa="${ids.edicio}"]`).count(), 0, 'la fila a Tots els discos');
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
  } },
  { nom: 'còpia: la primera obertura n\'ha fet una, la parella .sqlite + .xlsx amb els recomptes a les propietats', async fes({ drive, pagina }) {
    const avui = new Date().toISOString().slice(0, 10);
    await pagina.waitForFunction(() => !document.body.classList.contains('sense-copia'), null, { timeout: 10000 }).catch(() => {});
    const vius = copiesVives(drive);
    igual(vius.filter(f => f.name === `la-meva-discoteca · còpia de seguretat ${avui}.sqlite`).length, 1, 'còpies .sqlite d\'avui');
    igual(vius.filter(f => f.name === `la-meva-discoteca · còpia de seguretat ${avui}.xlsx`).length, 1, 'còpies .xlsx d\'avui');
    const sq = vius.find(f => f.name.endsWith('.sqlite'));
    for (const k of ['edicio', 'album', 'artista', 'scrobble', 'escolta', 'escolta_fisica']) cal(/^\d+$/.test(sq.appProperties?.['n_' + k] || ''), 'falta el recompte n_' + k + ' a les propietats: ' + JSON.stringify(sq.appProperties));
    cal(sq.parents.includes([...drive.fitxers.values()].find(f => f.name === 'La Meva Discoteca').id), 'la còpia no és dins de La Meva Discoteca');
    cal(!(await pagina.evaluate(() => document.body.classList.contains('sense-copia'))), 'surt l\'exclamació vermella amb una còpia d\'avui');
  } },
  { nom: 'còpia: «Fes-ne una ara» substitueix la d\'avui, en guarda cinc dies i la sisena va a la paperera; les «abans de l\'estructura» no es toquen', async fes({ drive, pagina, consulta }) {
    const fa = d => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
    for (const d of [8, 15, 22, 29, 36]) for (const ext of ['sqlite', 'xlsx'])
      drive.afegeix({ name: `la-meva-discoteca · còpia de seguretat ${fa(d)}.${ext}`, mimeType: 'application/octet-stream', parents: [] });
    const estructura = drive.afegeix({ name: 'la-meva-discoteca.sqlite · abans de l\'estructura 4 2026-10-31 21:35', mimeType: 'application/x-sqlite3' });
    const davui = copiesVives(drive).filter(f => f.name.includes(fa(0))).map(f => f.id);
    await fesUnaAra(pagina);
    const vius = copiesVives(drive), dates = [...new Set(vius.map(f => /(\d{4}-\d{2}-\d{2})/.exec(f.name)[1]))].sort().reverse();
    igual(JSON.stringify(dates), JSON.stringify([fa(0), fa(8), fa(15), fa(22), fa(29)]), 'dies que queden');
    igual(vius.length, 10, 'fitxers vius (cinc parelles)');
    cal(davui.every(id => drive.fitxers.get(id).trashed), 'la còpia d\'avui d\'abans no ha anat a la paperera');
    // 06-12-2026: fa(36) era el 2026-10-31, la data del nom de la «abans de l'estructura»; es miren només les còpies de seguretat.
    cal([...drive.fitxers.values()].filter(f => f.name.includes('còpia de seguretat') && f.name.includes(fa(36))).every(f => f.trashed), 'la sisena no ha anat a la paperera');
    cal(!estructura.trashed, 'ha tocat una «abans de l\'estructura»');
    const sq = vius.find(f => f.name.endsWith(fa(0) + '.sqlite'));
    igual(+sq.appProperties.n_scrobble, consulta('SELECT COUNT(*) AS n FROM scrobble')[0].n, 'n_scrobble de la còpia');
  } },
  { nom: 'còpia: amb l\'última a 6 dies, obrir no en fa cap; a 7, en fa una', async fes({ drive, pagina }) {
    const fa = d => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
    const reanomena = (de, a) => { for (const f of copiesVives(drive)) if (f.name.includes(de)) f.name = f.name.replace(de, a); };
    reanomena(fa(0), fa(6));
    await reobre(pagina); await pagina.waitForTimeout(2500);
    igual(copiesVives(drive).filter(f => f.name.includes(fa(0))).length, 0, 'còpies noves amb l\'última a 6 dies');
    reanomena(fa(6), fa(7));
    await reobre(pagina);
    await espera(() => copiesVives(drive).filter(f => f.name.includes(fa(0))).length === 2, 'no s\'ha fet la còpia amb l\'última a 7 dies');
    // Cinc dies: avui, 7, 8, 15 i 22. La de 29 dies va a la paperera quan la parella nova ja hi és.
    await espera(() => copiesVives(drive).length === 10, 'fitxers vius després de la còpia automàtica: ' + copiesVives(drive).length + ' (se n\'esperaven 10)');
    cal(copiesVives(drive).every(f => !f.name.includes(fa(29))), 'la de 29 dies no ha anat a la paperera');
  } },
  { nom: 'còpia (opció A): si baixen les pistes de ListenBrainz, exclamació vermella i no va res a la paperera', async fes({ drive, pagina, consulta, esperaDesat }) {
    const ultima = copiesVives(drive).filter(f => f.name.endsWith('.sqlite') && f.appProperties).sort((a, b) => b.modifiedTime.localeCompare(a.modifiedTime))[0];
    ultima.appProperties = { ...ultima.appProperties, n_scrobble: String(+ultima.appProperties.n_scrobble + 5) };
    const aLaPaperera = () => [...drive.fitxers.values()].filter(f => f.trashed).length, abans = aLaPaperera();
    await fesUnaAra(pagina); await esperaDesat();   // l'alarma és una escriptura automàtica: puja amb el rellotge (ACT-750 a)
    igual(aLaPaperera(), abans, 'fitxers a la paperera');
    const al = JSON.parse(consulta(`SELECT valor FROM meta WHERE clau = 'copia-alarma'`)[0]?.valor || 'null');
    cal(al?.baixades?.[0]?.taula === 'scrobble' && al.baixades[0].abans - al.baixades[0].ara === 5, 'meta copia-alarma: ' + JSON.stringify(al));
    cal(await pagina.evaluate(() => document.body.classList.contains('sense-copia')), 'no surt l\'exclamació vermella');
    igual(await pagina.evaluate(() => document.body.dataset.alerta), 'alarma', 'el motiu de l\'exclamació (ACT-919)');
    await pagina.click('#btAlerta'); await pagina.waitForSelector('#s-cabina.activa'); await pagina.waitForTimeout(300);   // ACT-919: porta a la fila
    cal((await pagina.locator('#s-cabina').innerText()).includes('5 pistes de ListenBrainz menys'), 'La Cabina no diu quantes pistes falten');
    await pagina.click('#s-cabina [data-alarmaok]'); await pagina.waitForTimeout(500);
    await pagina.waitForFunction(() => !document.body.classList.contains('sense-copia'), null, { timeout: 5000 });
    await pagina.evaluate(() => { if (document.body.dataset.sup === 'cabina') document.getElementById('btTornar').click(); }); await pagina.waitForTimeout(300);
  } },
  { nom: 'còpia: si baixen els artistes, una nota a la safata que diu quants i es confirma amb un toc; les escoltes de l\'app no avisen', async fes({ drive, pagina, consulta, esperaDesat, obreSafata }) {
    await esperaDesat();
    igual(consulta(`SELECT COUNT(*) AS n FROM meta WHERE clau = 'copia-alarma'`)[0].n, 0, 'alarma després de «D\'acord»');
    const ultima = copiesVives(drive).filter(f => f.name.endsWith('.sqlite') && f.appProperties).sort((a, b) => b.modifiedTime.localeCompare(a.modifiedTime))[0];
    ultima.appProperties = { ...ultima.appProperties, n_artista: String(+ultima.appProperties.n_artista + 2), n_escolta: String(+ultima.appProperties.n_escolta + 3) };
    await fesUnaAra(pagina);
    await esperaDesat();
    const nt = JSON.parse(consulta(`SELECT valor FROM meta WHERE clau = 'copia-nota'`)[0]?.valor || 'null');
    igual(JSON.stringify(nt?.baixades?.map(b => b.taula)), '["artista"]', 'el que diu la nota (les escoltes de l\'app no hi han de ser)');
    igual(consulta(`SELECT COUNT(*) AS n FROM meta WHERE clau = 'copia-alarma'`)[0].n, 0, 'alarma vermella per unes escoltes de l\'app');
    await obreSafata();
    const t = await pagina.locator('#safataCos .sf-copia').innerText();
    cal(t.includes('2 artistes menys'), 'la nota de la safata no diu «2 artistes menys»: ' + t);
    await pagina.click('#safataCos [data-notaok]'); await esperaDesat();
    igual(consulta(`SELECT COUNT(*) AS n FROM meta WHERE clau = 'copia-nota'`)[0].n, 0, 'nota després d\'«Entesos»');
    await pagina.click('[data-tornasafata]').catch(() => {});
  } },
  // ───────── el proper d'un preferent (ACT-619) ─────────
  { bloc: 'el proper d\'un preferent (ACT-619)' },
  { nom: 'proper: si entra un altre disc de l\'artista es queda amagat i torna; només l\'esborra el mateix títol', sintetic: true, async fes({ pagina, consulta, esperaDesat, tornaFaristol }) {
    const proper = () => consulta(`SELECT proper_titol AS t FROM artista WHERE id = 4`)[0].t;   // estructura 16 (ACT-914)
    igual(proper(), 'Kind of Blue', 'proper de Miles Davis abans de res');
    const id = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      let r; await A.canvia(db => { r = D.posaEnRotacio({ art: 'Miles Davis', tit: 'Sketches of Spain', min: 41, canal: 'youtube' })(db); }); return r.id; });
    await esperaDesat();
    igual(proper(), 'Kind of Blue', 'artista.proper_titol després d\'entrar un altre disc seu');
    await reobre(pagina); await tornaFaristol('pref');   // A.canvia no repinta: es torna a obrir
    let t = await pagina.locator('#files').innerText();
    cal(/Ara estudies\s+Sketches of Spain/.test(t) && !t.includes('El proper: Kind of Blue'), 'amb disc en rotació el proper no s\'ha de pintar: ' + JSON.stringify(t));
    await pagina.evaluate(async id => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'); await A.canvia(D.treu(id)); }, id);
    await esperaDesat(); await reobre(pagina); await tornaFaristol('pref');
    t = await pagina.locator('#files').innerText();
    cal(t.includes('El proper: Kind of Blue'), 'sense disc en rotació el proper havia de tornar: ' + t.slice(0, 200));
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      await A.canvia(D.posaEnRotacio({ art: 'Miles Davis', tit: 'kind of blue', min: 46, canal: 'youtube' })); });
    await esperaDesat();
    igual(proper(), null, 'artista.proper_titol després d\'entrar el mateix disc (amb majúscules diferents)');
  } },
  // ───────── el disc anterior i el següent d'un preferent (ACT-626, ACT-627, ACT-646 a ACT-652) ─────────
  { nom: 'veïns (ACT-627): a la pantalla de l\'artista el proper surt sota «Ara estudies» i a la fila continua amagat; hi ha anterior i següent (ACT-646)', sintetic: true, async fes({ pagina, consulta, esperaDesat, tornaFaristol }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'); await A.canvia(D.posaProper(4, 'Bitches Brew')); });   // obra VIII b: D.posaProper pren Artista.id (estructura 16)
    await esperaDesat(); await reobre(pagina); await tornaFaristol('pref');
    igual(consulta('SELECT proper_titol AS t FROM artista WHERE id = 4')[0].t, 'Bitches Brew', 'artista.proper_titol de Miles Davis');
    const fila = await pagina.locator('#files').innerText();
    cal(!fila.includes('Bitches Brew'), 'a la fila, amb disc en rotació, el proper ha de seguir amagat: ' + JSON.stringify(fila.slice(0, 200)));
    await pagina.click('[data-artista="2"]'); await pagina.waitForSelector('#s-artista.activa');
    const t = await pagina.locator('#s-artista').innerText();
    cal(/Ara estudies kind of blue/i.test(t) && t.includes('El proper: Bitches Brew'), 'a la pantalla de l\'artista falten «Ara estudies» i el proper: ' + JSON.stringify(t.slice(0, 300)));
    // Obra VIII b (ACT-912): sense anterior ni següent; el proper es canvia a «El proper de X».
    cal(!t.includes('Disc anterior') && !t.includes('Disc següent') && !t.includes('Tria de la discografia'), 'ja no hi ha d\'haver anterior, següent ni «Tria de la discografia»: ' + JSON.stringify(t.slice(0, 400)));
    igual(await pagina.locator('#s-artista [data-properde="4"]').count(), 1, '«Canvia\'l» obre «El proper de X»');
  } },
  // Obra VIII b (ACT-912, decisió de Ricard): fora tots els botons d'anterior i següent. Les dues comprovacions del disc
  // següent i l'anterior des de la partida (ACT-647, ACT-648, ACT-651, ACT-652) proven una cosa que ja no és a la pantalla:
  // es retiren i ho diu l'acta (ACT-924). La discografia sencera, els homònims i «Sense connexió» continuen a la de sota, i
  // la marca de l'últim que ha sonat, a proves/obraVIIIb.mjs.
  { nom: 'veïns (ACT-649, 650): sense partida, «Tria de la discografia» amb els homònims a triar; sense connexió, «Sense connexió»; l\'última escolta resolta fa de partida', sintetic: true, async fes({ pagina, consulta, esperaDesat, tornaFaristol, fonts }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      await A.canvia(db => { db.run("INSERT INTO artista (id, nom_canonic) VALUES (930, 'Federico Durand')"); db.run('INSERT INTO preferent (id, artista_id, ordre) VALUES (930, 930, 99)'); }); });
    await esperaDesat(); await reobre(pagina); await tornaFaristol('pref');
    await pagina.click('[data-artista="930"]'); await pagina.waitForSelector('#s-artista.activa');
    let t = await pagina.locator('#s-artista').innerText();
    // Obra VIII b (ACT-912): «Tria el proper» obre «El proper de X», la discografia sencera; ni anterior ni següent.
    cal(t.includes('Tria el proper') && !t.includes('Disc anterior'), 'sense proper, «Tria el proper»: ' + JSON.stringify(t.slice(0, 400)));
    fonts.actiu = true;
    fonts.mb.artistes['Federico Durand'] = [{ id: 'mb-fd1', name: 'Federico Durand', disambiguation: 'Argentine ambient' }, { id: 'mb-fd2', name: 'Federico Durand', disambiguation: 'footballer' }];
    fonts.mb.grups['mb-fd1'] = [{ id: 'f2', title: 'Pequeñas melodías', 'first-release-date': '2015', 'primary-type': 'Album', 'secondary-types': [] },
      { id: 'f1', title: 'El idioma de las luciérnagas', 'first-release-date': '2011', 'primary-type': 'Album', 'secondary-types': [] },
      { id: 'f3', title: 'Lo mejor', 'first-release-date': '2019', 'primary-type': 'Album', 'secondary-types': ['Compilation'] }];
    try {
      await pagina.click('[data-properde="930"]'); await pagina.waitForSelector('#veins [data-veimb]', { timeout: 15000 });
      igual(await pagina.locator('#veins [data-veimb]').count(), 2, 'homònims de MusicBrainz per triar');
      await pagina.click('#veins [data-veimb="mb-fd1"]'); await pagina.waitForSelector('#veins [data-triavei]', { timeout: 15000 });
      t = await pagina.locator('#veins').innerText();
      cal(t.indexOf('El idioma de las luciérnagas') >= 0 && t.indexOf('El idioma') < t.indexOf('Pequeñas melodías') && !t.includes('Lo mejor'), 'la discografia, per data i sense el recopilatori: ' + JSON.stringify(t));
      await pagina.click('[data-tornafull]');
      const ctx = pagina.context(); await ctx.setOffline(true);
      try {
        await pagina.click('[data-properde="930"]'); await pagina.waitForSelector('#veins');
        await pagina.waitForFunction(() => /Sense connexió/.test(document.getElementById('veins')?.textContent || ''), null, { timeout: 5000 });
      } finally { await ctx.setOffline(false); }
      await pagina.click('[data-tornafull]');
    } finally { fonts.actiu = false; }
    // L'última escolta resolta (ACT-649): la de fa 40 dies compta; la de fa 39, amb una pista pendent a la safata, no.
    const pv = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      const fa = d => new Date(Date.now() - d * 864e5).toISOString();
      await A.canvia(db => {
        db.run("INSERT INTO album (id, titol, artista_id) VALUES (930, 'La niña dormida', 930), (931, 'Jardín de invierno', 930)");
        db.run('INSERT INTO edicio (id, album_id, durada_total, rotacio_actual) VALUES (930, 930, 40, 0), (931, 931, 42, 0)');
        db.run('INSERT INTO escolta (id, edicio_id, data_hora, completitud) VALUES (930, 930, ?, 1), (931, 931, ?, 1)', [fa(40), fa(39)]);
        db.run("INSERT INTO scrobble (id, compte, listened_at, artista, pista, album, recording_msid, estat, escolta_id) VALUES (930, 'crimsonnnn', ?, 'Federico Durand', 'Pista', 'Jardín de invierno', 'msid-banc-930', 'pendent', 931)", [fa(39)]);
      });
      const r = D.partidesVei(A.estat.db, 930); return { de: r.de, titol: r.discos[0]?.titol };
    });
    await esperaDesat();
    igual(JSON.stringify(pv), JSON.stringify({ de: 'escolta', titol: 'La niña dormida' }), 'partida de Federico Durand (Escolta.data_hora, sense la que espera a la safata)');
    // Es treu tot el que s'ha posat, perquè les comprovacions de després trobin l'arxiu com era.
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      await A.canvia(db => { db.run('DELETE FROM scrobble WHERE id = 930'); db.run('DELETE FROM escolta WHERE id IN (930, 931)'); db.run('DELETE FROM edicio WHERE id IN (930, 931)');
        db.run('DELETE FROM album WHERE id IN (930, 931)'); db.run('DELETE FROM preferent WHERE id = 930'); db.run('DELETE FROM artista WHERE id = 930'); }); });
    await esperaDesat(); await reobre(pagina);
    igual(consulta('SELECT COUNT(*) AS n FROM artista WHERE id = 930')[0].n, 0, 'Federico Durand, tret després de la prova');
  } },
  // ───────── L'Afinació (v1.49, ACT-656 a ACT-686) ─────────
  { bloc: 'L\'Afinació (v1.49, ACT-656 a ACT-686)' },
  { nom: 'afinació (ACT-681, ACT-696, ACT-733): l\'arxiu és a l\'estructura 10, amb Edició.per_afinar, Edició.durada_confirmada i Àlbum.subgeneres', async fes({ consulta }) {
    // La 19 des de l'obra XXII (ACT-1080) i la 20 des del seu arreglo: número fix posat al dia.
    igual(consulta('PRAGMA user_version')[0].user_version, 21, 'estructura de l\'arxiu (la 10 des de la ACT-733; la 11 des de la ACT-744, les Piles; la 12, els Segells Preferents, obra G; la 13, obra I; la 14, obra II; la 15, obra V; la 16, obra VIII b; la 17, obra IX b; la 18, obra X; la 19, obra XXII; la 20, el seu arreglo; la 21, obra XXXII)');
    cal(consulta('PRAGMA table_info(album)').some(c => c.name === 'subgeneres'), 'Àlbum no té la columna subgeneres (ACT-733)');
    cal(consulta('PRAGMA table_info(edicio)').some(c => c.name === 'durada_confirmada'), 'Edició no té la columna durada_confirmada (ACT-696)');
    cal(consulta('PRAGMA table_info(edicio)').some(c => c.name === 'per_afinar'), 'Edició no té la columna per_afinar');
  } },
  { nom: 'afinació (ACT-683, ACT-686): una fila per edició sense gènere, per escoltes que compten (SQL_COMPTA), i cada fila diu el seu motiu', sintetic: true, async fes({ pagina, consulta }) {
    const sense = consulta('SELECT COUNT(*) AS n FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.generes IS NULL')[0].n;
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="afi"]').click()); await pagina.waitForTimeout(250);
    igual(await pagina.locator('#afinacio .afi-fila').count(), sense, 'files de L\'Afinació (edicions amb Àlbum.Gènere buit)');
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), F = await import('./js/afinacio.js?v=4'); return F.llistaAfinacio(A.estat.db); });
    cal(r.resta.every((x, i, l) => !i || l[i - 1].escoltes >= x.escoltes), 'la resta no va per escoltes que compten: ' + r.resta.map(x => x.escoltes).join(','));
    cal(r.resta[0].escoltes > 0, 'la primera fila hauria de ser una amb escoltes que compten');
    const ids = await pagina.locator('#afinacio .afi-fila').evaluateAll(l => l.map(b => +b.dataset.fitxa));
    igual(ids.join(','), [...r.marcats, ...r.resta].map(x => x.id).join(','), 'l\'ordre de la pantalla');
    cal((await pagina.locator('#afinacio .afi-fila').first().innerText()).includes('sense gènere'), 'la fila no diu «sense gènere»');
  } },
  { nom: 'gènere (ACT-684, ACT-732): el botó Gènere de la fitxa; l\'ordre dels tocs és l\'ordre d\'Àlbum.Gènere, es reordena, es desa a cada toc sense «Desa\'l», i el disc surt de L\'Afinació', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.locator('#afinacio [data-fitxa="1"]').click(); await pagina.waitForTimeout(250);
    cal((await pagina.locator('#full .cel-genere').innerText()).includes('Gènere'), 'la fitxa no porta el botó «Gènere»');
    cal(await pagina.locator('#full .cel.cel-genere.falta').count() === 1, 'el botó Gènere sense branca no és taronja');
    await pagina.click('#full [data-generefitxa]');
    await pagina.click('#full [data-genbr="Ambient"]'); await pagina.click('#full [data-genbr="New Age"]'); await pagina.click('#full [data-genbr="Pop"]');
    await pagina.click('#full [data-gentreu="2"]');      // treu Pop
    await pagina.click('#full [data-genamunt="1"]');     // New Age, primera
    igual(await pagina.locator('#full [data-genll]').count(), 0, 'eixos de la clàssica sense «Clàssica»');
    igual(await pagina.locator('#full [data-desagenere]').count(), 0, 'encara hi ha «Desa\'l» (ACT-732)');
    await esperaDesat();
    igual(consulta('SELECT generes FROM album WHERE id = 1')[0].generes, '["New Age","Ambient"]', 'Àlbum.Gènere, ordenat, desat sense «Desa\'l»');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(200);
    cal((await pagina.locator('#full .cel-genere').innerText()).includes('New Age · Ambient'), '«Tornar» no torna a la fitxa amb el gènere desat');
    cal(await pagina.locator('#full .cel.cel-genere.ple').count() === 1, 'el botó Gènere amb branca no és ple');
    await pagina.click('[data-tornafull]');
    igual(await pagina.locator('#afinacio [data-fitxa="1"]').count(), 0, 'Angel\'s Flight encara és a L\'Afinació');
  } },
  { nom: 'gènere (ACT-684): amb «Clàssica» surten Llenguatge, Formació i Instrument solista; sense els dos eixos es queda a L\'Afinació; treure «Clàssica» els esborra', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.locator('#afinacio [data-fitxa="7"]').click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-generefitxa]');
    cal((await pagina.locator('#full').innerText()).includes('canvia a les 2 edicions'), 'no avisa que el gènere és de l\'àlbum i canvia a les dues edicions');
    await pagina.click('#full [data-genbr="Clàssica"]');
    igual(await pagina.locator('#full [data-genll]').count(), 4, 'llenguatges (4 des de la ACT-858, «Tonal moderna»)');
    igual(await pagina.locator('#full [data-genfo]').count(), 9, 'formacions (9 des de la ACT-859, «banda»)');
    await pagina.click('#full [data-genfo="orquestral"]'); await pagina.click('#full [data-genfo="instrument sol"]');
    await pagina.fill('#inInstrument', 'piano'); await pagina.locator('#inInstrument').dispatchEvent('change');
    await pagina.waitForTimeout(400); await esperaDesat();   // ACT-732: l'instrument es desa en sortir del camp (change)
    const a = consulta('SELECT generes, llenguatge, formacio, instrument_solista FROM album WHERE id = 7')[0];
    igual(JSON.stringify(a), JSON.stringify({ generes: '["Clàssica"]', llenguatge: null, formacio: '["orquestral","instrument sol"]', instrument_solista: 'piano' }), 'Àlbum amb Clàssica sense llenguatge');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150); await pagina.click('[data-tornafull]');
    for (const id of [7, 8]) cal((await pagina.locator(`#afinacio [data-fitxa="${id}"]`).innerText()).includes('falten llenguatge / formació'), `l'edició ${id} no diu «falten llenguatge / formació»`);
    await pagina.locator('#afinacio [data-fitxa="8"]').click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-generefitxa]'); await pagina.click('#full [data-genll="Canon"]'); await esperaDesat();
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150); await pagina.click('[data-tornafull]');
    igual(await pagina.locator('#afinacio [data-fitxa="7"], #afinacio [data-fitxa="8"]').count(), 0, 'Stankonia surt de L\'Afinació per les dues edicions');
    // treure Clàssica i desar esborra llenguatge, formació i instrument
    await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.locator('#arxiu [data-fitxa="7"]').click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-generefitxa]'); await pagina.click('#full [data-genbr="Clàssica"]'); await pagina.click('#full [data-genbr="Rap / Hip-hop"]');
    await esperaDesat();
    const b = consulta('SELECT generes, llenguatge, formacio, instrument_solista FROM album WHERE id = 7')[0];
    igual(JSON.stringify(b), JSON.stringify({ generes: '["Rap / Hip-hop"]', llenguatge: null, formacio: null, instrument_solista: null }), 'Àlbum després de treure Clàssica');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150); await pagina.click('[data-tornafull]');
  } },
  { nom: 'per afinar (ACT-681, ACT-686): desa la data a Edició.per_afinar; les marcades a dalt, la més recent primer, amb «marcat fa X»; surt a l\'Excel; «Ja està afinat» la buida', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    for (const id of [5, 1]) {
      await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.locator(`#arxiu [data-fitxa="${id}"]`).click(); await pagina.waitForTimeout(250);
      await pagina.click('#full [data-perafinar]'); await esperaDesat();
      cal((await pagina.locator('#full .per-afinar').innerText()).includes('marcat avui'), 'la fitxa no diu «marcat avui»');
      await pagina.click('[data-tornafull]');
    }
    const d = consulta('SELECT id, per_afinar FROM edicio WHERE id IN (1, 5) ORDER BY id');
    cal(d.every(x => /^\d{4}-\d\d-\d\dT/.test(x.per_afinar || '')), 'Edició.per_afinar no és una data: ' + JSON.stringify(d));
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      await A.canvia(db => db.run('UPDATE edicio SET per_afinar = ? WHERE id = 5', [new Date(Date.now() - 10 * 864e5).toISOString()])); });
    await esperaDesat();
    await pagina.evaluate(() => document.querySelector('[data-psub="afi"]').click()); await pagina.waitForTimeout(250);
    const ids = await pagina.locator('#afinacio .afi-fila').evaluateAll(l => l.slice(0, 2).map(b => +b.dataset.fitxa));
    igual(ids.join(','), '1,5', 'les dues marcades a dalt, la més recent primer');
    const t5 = await pagina.locator('#afinacio [data-fitxa="5"]').innerText();
    cal(t5.includes('per afinar · marcat fa 10 dies') && t5.includes('sense gènere'), 'la fila d\'In a Silent Way no diu els dos motius: ' + t5);
    const xl = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), X = await import('./js/excel.js?v=6');
      const l = (await X.llegeix(await X.xlsx(A.estat.db)))['Edició']; const c = l[0].indexOf('per_afinar');
      return { c, v: c >= 0 ? l.find(f => String(f[0]) === '5')?.[c] : null }; });
    cal(xl.c >= 0, 'l\'Excel no porta la columna per_afinar');
    igual(String(xl.v), consulta('SELECT per_afinar FROM edicio WHERE id = 5')[0].per_afinar, 'la data concreta a l\'Excel');
    await pagina.locator('#afinacio [data-fitxa="1"]').click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-jaafinat]'); await esperaDesat();
    igual(consulta('SELECT per_afinar FROM edicio WHERE id = 1')[0].per_afinar, null, 'Edició.per_afinar després de «Ja està afinat»');
    await pagina.click('[data-tornafull]');
    igual(await pagina.locator('#afinacio [data-fitxa="1"]').count(), 0, 'Angel\'s Flight (amb gènere) encara és a L\'Afinació');
  } },
  { nom: 'juntar (ACT-659 a ACT-663, ACT-670): a dalt el mateix artista; la fitxa oberta desapareix i l\'elegida s\'emporta escoltes, emparellaments, nota, formats, Per afinar i la portada triada; un sol «Desfés»', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const x = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); let id;
      await A.canvia(db => {
        db.run("INSERT INTO album (titol, artista_id, tags) VALUES ('In a Silent Way (Legacy Edition)', 4, '[\"Per estudiar\"]')");
        const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run(`INSERT INTO edicio (album_id, durada_total, formats, emparellaments, portada, portada_origen, app_escolta)
                VALUES (?, 40, '["CD"]', '["In a Silent Way (Legacy Edition)"]', 'release/banc-legacy', 'triada', 'youtube')`, [al]);
        id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run('INSERT INTO puntuacio (edicio_id, valor, data) VALUES (?, 4, ?)', [id, new Date(Date.now() - 30 * 864e5).toISOString()]);
        db.run("INSERT INTO escolta (edicio_id, data_hora, canal, completitud) VALUES (?, ?, 'CD', 1)", [id, new Date(Date.now() - 20 * 864e5).toISOString()]);
      }); return id; });
    await esperaDesat();
    const escAbans = consulta('SELECT COUNT(*) AS n FROM escolta WHERE edicio_id = 5')[0].n;
    await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.locator(`#arxiu [data-fitxa="${x}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-unifica]'); await pagina.click('#full [data-juntar]'); await pagina.waitForTimeout(200);
    const mateix = await pagina.locator('#identMateix [data-juntaamb]').evaluateAll(l => l.map(b => +b.dataset.juntaamb.split('|')[1]));
    const seus = consulta('SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.artista_id = 4 AND e.id != ?', [x]).map(r => r.id);
    igual(mateix.sort().join(','), seus.sort().join(','), 'a dalt, els altres discos de Miles Davis (Artista)');
    cal(mateix.includes(5), 'In a Silent Way no és a dalt');
    await pagina.fill('#inIdentitat', 'stankonia'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#identAltres [data-juntaamb]').count(), 2, 'el cercador troba les dues edicions de Stankonia');
    await pagina.click(`#identMateix [data-juntaamb="${x}|5"]`);
    cal((await pagina.locator('#full').innerText()).includes('Desapareix'), 'falta la confirmació');
    await pagina.click('#full [data-juntasi]'); await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM edicio WHERE id = ?', [x])[0].n, 0, 'la fitxa oberta desapareix');
    igual(consulta("SELECT COUNT(*) AS n FROM album WHERE titol = 'In a Silent Way (Legacy Edition)'")[0].n, 0, 'el seu àlbum, sense edicions');
    const e = consulta('SELECT emparellaments, formats, portada, portada_origen, per_afinar FROM edicio WHERE id = 5')[0];
    igual(e.emparellaments, '["In a Silent Way","In a Silent Way (Legacy Edition)"]', 'Emparellaments units');
    // Obra IX b (ACT-961 3): In a Silent Way té escoltes de ListenBrainz, així que ja porta «streaming», i el CD s'hi suma (abans, «cap» volia dir streaming).
    igual(e.formats, '["streaming","CD"]', 'Formats disponibles units');
    igual(e.portada + ' ' + e.portada_origen, 'release/banc-legacy triada', 'la portada triada per Ricard guanya');
    cal(!!e.per_afinar, 'Per afinar de la que es queda s\'ha perdut');
    igual(consulta('SELECT COUNT(*) AS n FROM puntuacio WHERE edicio_id = 5 AND valor = 4')[0].n, 1, 'la nota passa a la que es queda');
    igual(consulta('SELECT COUNT(*) AS n FROM escolta WHERE edicio_id = 5')[0].n, escAbans + 1, 'l\'escolta física passa a la que es queda');
    igual(consulta('SELECT tags FROM album WHERE id = 5')[0].tags, '["Per estudiar"]', 'la descripció buida de la que es queda pren la de l\'altra');
    // un sol «Desfés» ho desfà tot
    await pagina.click('#avisBt'); await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM edicio WHERE id = ?', [x])[0].n, 1, 'després de «Desfés», la fitxa torna');
    igual(consulta('SELECT emparellaments FROM edicio WHERE id = 5')[0].emparellaments, '["In a Silent Way"]', 'després de «Desfés», els emparellaments tornen');
    // es torna a juntar, per deixar l'arxiu net per a les que venen
    await pagina.evaluate(async x => { const A = await import('./js/arxiu.js?v=21'), F = await import('./js/afinacio.js?v=4'); await A.canvia(F.junta({ de: x, a: 5 })); }, x);
    await esperaDesat();
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), F = await import('./js/afinacio.js?v=4'); await A.canvia(F.jaAfinat(5)); });
    await esperaDesat();
  } },
  { nom: 'juntar (ACT-664, ACT-680): una fitxa amb parts no ofereix juntar; si l\'elegida és una caixa, porta a «És part» amb la caixa triada; més del doble avisa sense bloquejar', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const ids = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); const r = {};
      await A.canvia(db => {
        const id = () => db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Glenn Gould')"); const art = id();
        const ed = (titol, min, extra = {}) => { db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [titol, art]); const al = id();
          db.run('INSERT INTO edicio (album_id, durada_total, emparellaments, portada, portada_origen, codi_bandcamp) VALUES (?, ?, ?, ?, ?, ?)',
            [al, min, extra.emp ? JSON.stringify(extra.emp) : null, extra.portada || null, extra.portada ? 'escolta' : null, extra.bc || null]); return id(); };
        r.integral = ed('Bach: The Complete Recordings', 1200);
        r.french = ed('Bach: The French Suites', 70, { emp: ['Bach: The French Suites'], portada: 'release/banc-french', bc: '5550001' });
        db.run('INSERT INTO puntuacio (edicio_id, valor, data) VALUES (?, 3, ?)', [r.french, new Date(Date.now() - 5 * 864e5).toISOString()]);
        r.partitas = ed('Bach: Partitas', 100);
        db.run("INSERT INTO part (edicio_id, numero, nom, durada) VALUES (?, 1, 'Partitas 1-3', 50)", [r.partitas]);
        db.run('INSERT INTO part (edicio_id, numero, nom, durada) VALUES (?, 2, NULL, NULL)', [r.partitas]);
        db.run('INSERT INTO puntuacio (edicio_id, valor, data) VALUES (?, 5, ?)', [r.partitas, new Date(Date.now() - 50 * 864e5).toISOString()]);
        r.goldberg = ed('Bach: Goldberg Variations (1981)', 51, { emp: ['Goldberg Variations (1981)'] });
        db.run('INSERT INTO puntuacio (edicio_id, valor, data) VALUES (?, 4, ?)', [r.goldberg, new Date(Date.now() - 6 * 864e5).toISOString()]);
      }); return r; });
    await esperaDesat();
    await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.locator(`#arxiu [data-fitxa="${ids.partitas}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-unifica]'); await pagina.waitForTimeout(150);   // obra VII: «Unifica» en lloc de «Més…»
    igual(await pagina.locator('#full [data-juntar], #full [data-espart]').count(), 0, 'una fitxa amb parts ofereix juntar o fer-la part');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150); await pagina.click('[data-tornafull]');
    await pagina.locator(`#arxiu [data-fitxa="${ids.french}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-unifica]'); await pagina.click('#full [data-juntar]'); await pagina.click(`#full [data-juntaamb="${ids.french}|${ids.partitas}"]`); await pagina.waitForTimeout(150);
    let t = await pagina.locator('#full').innerText();
    cal(t.includes('És una caixa: fes servir «És part d\'un que ja tinc»'), 'no diu «És una caixa»');
    igual(await pagina.locator('#full [data-espartpart]').count(), 2, 'les parts de la caixa ja triada');
    cal(t.includes('(Bo) no passa a la caixa'), 'no avisa que la nota de les French Suites no passa a la caixa');
    await pagina.click('[data-tornafull]');
    await pagina.locator(`#arxiu [data-fitxa="${ids.french}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-unifica]'); await pagina.click('#full [data-juntar]'); await pagina.click(`#full [data-juntaamb="${ids.french}|${ids.integral}"]`); await pagina.waitForTimeout(150);
    t = await pagina.locator('#full').innerText();
    cal(t.includes('Dura molt més: no serà una part d\'aquest?'), 'no avisa del doble (1200′ contra 70′)');
    igual(await pagina.locator('#full [data-juntasi]').count(), 1, 'l\'avís no bloqueja: hi ha «No, junta\'ls»');
    igual(consulta('SELECT COUNT(*) AS n FROM edicio WHERE id = ?', [ids.french])[0].n, 1, 'res no ha canviat encara');
    await pagina.evaluate(r => { window.__gould = r; }, ids);
  } },
  { nom: 'és part (ACT-666, ACT-668, ACT-669, ACT-685): la caixa sense parts guanya la primera amb el número que escriu Ricard, Part.Nom de l\'escolta, la durada, la portada i el codi; la nota passa; la pista següent hi va pel nom (ACT-665)', sintetic: true, async fes({ pagina, consulta, esperaDesat, lb, obreSafata }) {
    const ids = await pagina.evaluate(() => window.__gould);
    await pagina.click('#full [data-espartamb]'); await pagina.waitForTimeout(150);
    cal((await pagina.locator('#full').innerText()).includes('encara no té parts: aquesta serà la primera'), 'no diu que serà la primera part');
    igual(await pagina.locator('#inNumPart').inputValue(), '1', 'el número proposat (el següent lliure)');
    await pagina.fill('#inNumPart', '48'); await pagina.click('#full [data-espartnova]'); await esperaDesat();
    const p = consulta('SELECT id, numero, nom, durada, portada, codi_bandcamp, rotacio_actual FROM part WHERE edicio_id = ?', [ids.integral]);
    igual(JSON.stringify(p.map(({ id, ...x }) => x)), JSON.stringify([{ numero: 48, nom: 'Bach: The French Suites', durada: 70, portada: 'release/banc-french', codi_bandcamp: '5550001', rotacio_actual: 0 }]), 'la part nova');
    igual(consulta('SELECT COUNT(*) AS n FROM edicio WHERE id = ?', [ids.french])[0].n, 0, 'la fitxa de les French Suites desapareix');
    igual(consulta('SELECT valor FROM puntuacio WHERE edicio_id = ?', [ids.integral]).map(x => x.valor).join(','), '3', 'la nota passa a la caixa, que no en tenia');
    cal(consulta('SELECT emparellaments FROM edicio WHERE id = ?', [ids.integral])[0].emparellaments.includes('Bach: The French Suites'), 'l\'emparellament passa a la caixa');
    // la pista següent, sense número al nom, va a la part pel seu Nom (i no a la viva, que no n'hi ha)
    const t0 = Date.now() - 22.5 * 3600e3, m = 60e3;   // compte personal, lliure: res a menys de 30 minuts
    const pista = (t, msid, nom) => ({ compte: 'crimsonnnn', listened_at: Math.floor(t / 1000), recording_msid: msid,
      track_metadata: { artist_name: 'Glenn Gould', track_name: nom, release_name: 'Bach: The French Suites', additional_info: { duration_ms: 35 * m } } });
    lb.escoltes.push(pista(t0, 'msid-banc-fs1', 'French Suite No. 1'), pista(t0 + 35 * m, 'msid-banc-fs2', 'French Suite No. 5'));
    cal((await pagina.locator('#full').innerText()).includes('La caixa · 1 parts'), 'després, la fitxa de la caixa amb la part 48');
    await pagina.click('[data-tornafull]');
    await obreSafata(); await pagina.waitForTimeout(800); await esperaDesat();
    const esc = consulta(`SELECT DISTINCT e.edicio_id, e.part_id FROM escolta e JOIN scrobble s ON s.escolta_id = e.id WHERE s.recording_msid LIKE 'msid-banc-fs%'`);
    igual(JSON.stringify(esc), JSON.stringify([{ edicio_id: ids.integral, part_id: p[0].id }]), 'l\'escolta va a la caixa i a la part 48');
    await pagina.click('[data-tornasafata]').catch(() => {});
    // una part que ja hi és: nom genèric → nom de l'escolta, durada buida → la de la fitxa; la caixa amb nota conserva la seva
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
    await pagina.locator(`#arxiu [data-fitxa="${ids.goldberg}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-unifica]'); await pagina.click('#full [data-espart]'); await pagina.click(`#full [data-espartamb="${ids.goldberg}|${ids.partitas}"]`); await pagina.waitForTimeout(150);
    cal((await pagina.locator('#full').innerText()).includes('(Discàs) no passa a la caixa'), 'no avisa que la nota no passa');
    const p2 = consulta('SELECT id FROM part WHERE edicio_id = ? AND numero = 2', [ids.partitas])[0].id;
    await pagina.click(`#full [data-espartpart="${ids.goldberg}|${ids.partitas}|${p2}"]`); await esperaDesat();
    igual(JSON.stringify(consulta('SELECT nom, durada FROM part WHERE id = ?', [p2])[0]), JSON.stringify({ nom: 'Goldberg Variations (1981)', durada: 51 }), 'la part 2');
    igual(consulta('SELECT nom FROM part WHERE edicio_id = ? AND numero = 1', [ids.partitas])[0].nom, 'Partitas 1-3', 'un nom de debò no es trepitja');
    igual(consulta('SELECT valor FROM puntuacio WHERE edicio_id = ?', [ids.partitas]).map(x => x.valor).join(','), '5', 'la caixa conserva la seva nota');
    cal((await pagina.locator('#full').innerText()).includes('La caixa · 2 parts'), 'després, la fitxa de la caixa');
    await pagina.click('[data-tornafull]'); await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'durada sospitosa (ACT-696): surt a L\'Afinació amb el motiu «durada?» i a la fitxa; «Posa 9′» escriu Edició.durada_total i l\'avís s\'apaga', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    // un disc de 6′ a la fitxa que en va sonar 9, fa 30 dies (lluny de tota la resta), contestat
    const r0 = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      return A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Durada')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Disc Curt', ?)", [ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run(`INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 6, 0, 'amazon', '["Disc Curt"]')`, [al]);
        const t0 = Date.now() - 30 * 864e5;
        [0, 1, 2].forEach(i => db.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio)
          VALUES ('crimsonnnnfeina', ?, 'Banc Durada', ?, 'Disc Curt', 180000, ?, 'resolt', 'Casa', 'Efectes plens')`, [new Date(t0 + i * 180000).toISOString(), 'Pista ' + i, 'msid-banc-curt-' + i]));
        E.recalcula(db);
      });
    });
    cal(r0.desat, 'no s\'ha desat el disc curt: ' + r0.motiu);
    const id = consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Disc Curt'")[0].id;
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="afi"]').click()); await pagina.waitForTimeout(250);
    const fila = pagina.locator(`#afinacio .afi-fila[data-fitxa="${id}"]`);
    igual(await fila.count(), 1, 'files del disc curt a L\'Afinació');
    cal((await fila.innerText()).includes('durada?'), 'la fila no diu «durada?»: ' + await fila.innerText());
    await fila.click(); await pagina.waitForTimeout(250);
    cal((await pagina.locator('#full').innerText()).includes('9′ sonats'), 'la fitxa no diu «9′ sonats»');
    await pagina.click(`#full [data-posadurada="${id}:9"]`); await esperaDesat();
    igual(consulta('SELECT durada_total FROM edicio WHERE id = ?', [id])[0].durada_total, 9, 'Edició.durada_total després de «Posa 9′»');
    cal(!(await pagina.locator('#full').innerText()).includes('sonats'), 'l\'avís de la fitxa no s\'apaga');
    await pagina.click('[data-tornafull]').catch(() => {}); await pagina.waitForTimeout(250);
    // sense gènere s'hi queda, però ja no per la durada
    const f2 = pagina.locator(`#afinacio .afi-fila[data-fitxa="${id}"]`);
    cal(!(await f2.count()) || !(await f2.innerText()).includes('durada?'), 'la fila de L\'Afinació encara diu «durada?»');
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
  } },
  { nom: 'bústia de Bandcamp: el full de codis i el fitxer de pendents es creen al Drive, un disc sense codi hi surt, i el codi que hi deixa la tasca arriba a Edició.codi_bandcamp', sintetic: true, async fes({ pagina, drive, consulta, esperaDesat }) {
    const troba = nom => [...drive.fitxers.values()].find(f => f.name === nom && !f.trashed);
    cal(troba('tria-discos-bustia-codis'), 'no s\'ha creat el full de codis: ' + [...drive.fitxers.values()].map(f => f.name).join(', '));
    igual(troba('tria-discos-bustia-codis').mimeType, 'application/vnd.google-apps.spreadsheet', 'el tipus del full de codis');
    cal(troba('tria-discos-bustia-pendents.txt'), 'no s\'ha creat el fitxer de pendents');
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Bústia')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Disc Sense Codi', ?)", [ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 40, 0, 'bandcamp', '[]')", [al]);
      });
    });
    cal(r.desat, 'no s\'ha desat: ' + r.motiu);
    const id = consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Disc Sense Codi'")[0].id;
    await reobre(pagina);
    const linia = `E${id} | Banc Bústia | Disc Sense Codi`;
    await espera(() => troba('tria-discos-bustia-pendents.txt').bytes.toString('utf8').includes(linia), 'el disc sense codi no surt als pendents: ' + JSON.stringify(troba('tria-discos-bustia-pendents.txt').bytes.toString('utf8')), 12000);
    // la tasca de nit hi afegeix una fila
    const full = troba('tria-discos-bustia-codis');
    full.bytes = Buffer.concat([full.bytes, Buffer.from(`E${id},7654321,2026-11-12T02:40:00Z,https://banc.bandcamp.com/album/disc-sense-codi\n`)]);
    await reobre(pagina);
    await espera(() => consulta('SELECT codi_bandcamp AS c FROM edicio WHERE id = ?', [id])[0]?.c === '7654321', 'el codi no ha arribat a Edició.codi_bandcamp', 12000);
    await esperaDesat();
    await espera(() => !troba('tria-discos-bustia-pendents.txt').bytes.toString('utf8').includes(linia), 'el disc ja té codi i encara surt als pendents', 20000);
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'completar (ACT-701): una escolta a mitges es completa amb la següent del disc dins de 7 dies, amb la data de la segona meitat; a 8 dies, dues a mitges', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    // dos discos de 12′ (quatre pistes de 3′): un en dues meitats a 3 dies de distància, l'altre a 8 dies; lluny de tota la resta
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      return A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Meitats')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        const disc = (titol, dies0, dies1) => {
          db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [titol, ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
          db.run(`INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 12, 0, 'amazon', ?)`, [al, JSON.stringify([titol])]);
          const t = i => Date.now() - (i < 2 ? dies0 : dies1) * 864e5 + (i % 2) * 180000;
          [0, 1, 2, 3].forEach(i => db.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio)
            VALUES ('crimsonnnnfeina', ?, 'Banc Meitats', ?, ?, 180000, ?, 'resolt', 'Casa', 'Efectes plens')`, [new Date(t(i)).toISOString(), titol + ' ' + i, titol, 'msid-' + titol + '-' + i]));
        };
        disc('Disc Completat', 50, 47); disc('Disc Separat', 70, 62);
        E.recalcula(db);
      });
    });
    cal(r.desat, 'no s\'ha desat: ' + r.motiu);
    const unions = titol => consulta(`SELECT s.id, s.unio, s.data_hora, s.completitud FROM escolta s JOIN edicio e ON e.id = s.edicio_id
                                      JOIN album a ON a.id = e.album_id WHERE a.titol = ? ORDER BY s.data_hora`, [titol]);
    const c = unions('Disc Completat');
    igual(c.length, 2, 'trossos del Disc Completat (un per meitat)');
    igual(new Set(c.map(x => x.unio)).size, 1, 'unions del Disc Completat');
    igual(c[0].unio, c[1].id, 'Escolta.unio del Disc Completat: l\'id del primer tros de la segona meitat');
    igual(Math.round((c[0].completitud + c[1].completitud) * 100) / 100, 1, 'cobertura del Disc Completat');
    const d = unions('Disc Separat');
    igual(new Set(d.map(x => x.unio)).size, 2, 'unions del Disc Separat (8 dies: no es completa)');
    const res = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      const db = A.estat.db, ed = t => db.exec('SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = ?', [t])[0].values[0][0];
      const h = E.historial(db), q = E.escoltesQueCompten(db);
      const f = t => h.find(x => x.edicio_id === ed(t)) || null;
      return { comp: f('Disc Completat'), sep: f('Disc Separat'), data: q.find(x => x.edicio_id === ed('Disc Completat'))?.data_hora ?? null,
               nSep: q.filter(x => x.edicio_id === ed('Disc Separat')).length };
    });
    cal(res.comp && res.comp.n === 1 && !res.comp.mitges, 'l\'Historial del Disc Completat: s\'esperava «1 escolta» sense «a mitges» i hi ha ' + JSON.stringify(res.comp));
    igual(res.data, c[1].data_hora, 'la data de l\'escolta completada (la primera pista de la segona meitat)');
    cal(res.sep && res.sep.n === 0 && res.sep.mitges, 'l\'Historial del Disc Separat: s\'esperava «0 escoltes · a mitges» i hi ha ' + JSON.stringify(res.sep));
    igual(res.nSep, 0, 'escoltes que compten del Disc Separat');
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'la que ja compta (ACT-719): una escolta al 75 % s\'acaba amb les pistes que falten dins de 7 dies, amb la data del tram que la fa comptar; una pista repetida n\'obre una de nova', sintetic: true, async fes({ pagina, consulta }) {
    // Discos de 12′ (quatre pistes de 3′), lluny de tota la resta. Cada pista va al dia que diu el seu tram.
    //  · Disc Cobham: pistes 0-2 el dia 40 (75 %: compta) i la 3 el dia 38 → una unió sencera, amb la data del dia 40.
    //  · Disc Tres Trams: la 0 el dia 34 (no compta), la 1 i la 2 el dia 32 (compta) i la 3 el dia 30 → una unió, data del 32.
    //  · Disc Repetit: pistes 0-2 el dia 24 (compta) i la 0 de nou el dia 21 → dues unions; la segona, a mitges.
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      return A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Cobham')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        const disc = (titol, pistes) => {
          db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [titol, ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
          db.run(`INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 12, 0, 'amazon', ?)`, [al, JSON.stringify([titol])]);
          pistes.forEach(([i, dia], k) => db.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio)
            VALUES ('crimsonnnnfeina', ?, 'Banc Cobham', ?, ?, 180000, ?, 'resolt', 'Casa', 'Efectes plens')`,
            [new Date(Date.now() - dia * 864e5 + k * 180000).toISOString(), titol + ' ' + i, titol, 'msid-' + titol + '-' + i]));
        };
        disc('Disc Cobham', [[0, 40], [1, 40], [2, 40], [3, 38]]);
        disc('Disc Tres Trams', [[0, 34], [1, 32], [2, 32], [3, 30]]);
        disc('Disc Repetit', [[0, 24], [1, 24], [2, 24], [0, 21]]);
        E.recalcula(db);
      });
    });
    cal(r.desat, 'no s\'ha desat: ' + r.motiu);
    const trossos = titol => consulta(`SELECT s.id, s.unio, s.data_hora, s.completitud FROM escolta s JOIN edicio e ON e.id = s.edicio_id
                                       JOIN album a ON a.id = e.album_id WHERE a.titol = ? ORDER BY s.data_hora`, [titol]);
    const cob = (l, u) => Math.round(l.filter(x => x.unio === u).reduce((x, y) => x + y.completitud, 0) * 100) / 100;
    const c = trossos('Disc Cobham');
    igual(new Set(c.map(x => x.unio)).size, 1, 'unions del Disc Cobham (l\'última pista s\'hi afegeix)');
    igual(cob(c, c[0].unio), 1, 'cobertura del Disc Cobham');
    igual(c[0].unio, c[0].id, 'Escolta.unio del Disc Cobham: l\'id del primer tros (el tram que la fa comptar)');
    const t = trossos('Disc Tres Trams');
    igual(t.length, 3, 'trossos del Disc Tres Trams (un per tram)');
    igual(new Set(t.map(x => x.unio)).size, 1, 'unions del Disc Tres Trams');
    igual(t[0].unio, t[1].id, 'Escolta.unio del Disc Tres Trams: l\'id del segon tram, el que la fa comptar (ni el primer ni el tercer)');
    const p = trossos('Disc Repetit'), us = [...new Set(p.map(x => x.unio))];
    igual(us.length, 2, 'unions del Disc Repetit (la pista que ja va sonar obre escolta nova)');
    igual(cob(p, us[1]), 0.25, 'cobertura de la segona escolta del Disc Repetit');
    const res = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      const db = A.estat.db, ed = t => db.exec('SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = ?', [t])[0].values[0][0];
      const h = E.historial(db), q = E.escoltesQueCompten(db);
      const f = t => h.find(x => x.edicio_id === ed(t)) || null, n = t => q.filter(x => x.edicio_id === ed(t));
      return { cob: f('Disc Cobham'), rep: f('Disc Repetit'), nCob: n('Disc Cobham').length, nTres: n('Disc Tres Trams').length,
               dataCob: n('Disc Cobham')[0]?.data_hora ?? null, dataTres: n('Disc Tres Trams')[0]?.data_hora ?? null };
    });
    cal(res.cob && res.cob.n === 1 && !res.cob.mitges, 'l\'Historial del Disc Cobham: s\'esperava «1 escolta» sense «a mitges» i hi ha ' + JSON.stringify(res.cob));
    igual(res.nCob, 1, 'escoltes que compten del Disc Cobham');
    igual(res.dataCob, c[0].data_hora, 'la data de l\'escolta del Disc Cobham (la del primer tram)');
    igual(res.nTres, 1, 'escoltes que compten del Disc Tres Trams');
    igual(res.dataTres, t[1].data_hora, 'la data de l\'escolta del Disc Tres Trams (la del segon tram)');
    cal(res.rep && res.rep.n === 1 && res.rep.mitges, 'l\'Historial del Disc Repetit: s\'esperava «1 escolta · a mitges» i hi ha ' + JSON.stringify(res.rep));
  } },
  { nom: 'transacció (ACT-721, auditoria 1.2): un canvi que falla a mitges no deixa res escrit a l\'arxiu ni pendent de desar', async fes({ pagina, consulta }) {
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), db = A.estat.db;
      const n = () => db.exec('SELECT COUNT(*) FROM escolta')[0].values[0][0];
      const abans = n(), pendent = A.estat.pendent;
      let error = null;
      try { await A.canvia(d => { d.run('DELETE FROM escolta'); throw new Error('tall a mitges'); }); } catch (e) { error = e.message; }
      // i el canvi següent continua funcionant, dins de la seva pròpia transacció
      const seguent = await A.canvia(d => d.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('banc-transaccio', 'ok')"));
      return { abans, despres: n(), error, pendentAbans: pendent, desat: seguent.desat, motiu: seguent.motiu };
    });
    igual(r.error, 'tall a mitges', 'l\'error del canvi arriba a qui l\'ha demanat');
    igual(r.despres, r.abans, 'escoltes a l\'arxiu en memòria després del canvi tallat (ROLLBACK)');
    cal(r.desat, 'el canvi següent no s\'ha desat: ' + r.motiu);
    igual(consulta("SELECT valor FROM meta WHERE clau = 'banc-transaccio'")[0]?.valor, 'ok', 'el canvi següent, al Drive');
    igual(consulta('SELECT COUNT(*) AS n FROM escolta')[0].n, r.abans, 'escoltes al Drive (el canvi tallat no hi ha arribat)');
  } },
  { nom: 'portada pendent (ACT-726): si Cover Art Archive no respon, ↻ a la reixa i a la fitxa el text i «Torna-ho a provar ara»; un 404 no marca res', sintetic: true, async fes({ pagina, consulta, esperaDesat, tornaFaristol, fonts }) {
    // Dos discos solts en rotació, amb portades inventades: la de l'un no respon (avortada), la de l'altre no existeix (404).
    const tria = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      return D.rotacio(A.estat.db).filter(x => !x.conjunt && !(x.parts || []).length).slice(0, 2).map(x => ({ id: x.id, titol: x.titol })); });
    igual(tria.length, 2, 'discos solts en rotació per a la prova');
    const [pend, sense] = tria;
    const orig = consulta(`SELECT id, portada, portada_origen FROM edicio WHERE id IN (${pend.id}, ${sense.id})`);
    fonts.actiu = true; fonts.caa['release/banc-sense'] = 'no-hi-ha';
    try {
      const r = await pagina.evaluate(async ([a, b]) => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
        return A.canvia(db => { D.posaPortada(a, 'release/banc-pendent', 'triada')(db); D.posaPortada(b, 'release/banc-sense', 'triada')(db); }); }, [pend.id, sense.id]);
      cal(r.desat, 'no s\'han desat les portades: ' + r.motiu);
      await esperaDesat(); await reobre(pagina); await tornaFaristol('rot');
      const tile = x => pagina.locator('#reixa .disc', { hasText: x.titol }).first();
      await tile(pend).locator('.coberta .marca-pendent').waitFor({ timeout: 8000 });
      await pagina.waitForTimeout(800);
      igual(await tile(sense).locator('.marca-pendent').count(), 0, 'marques ↻ al disc sense portada (404: no hi ha res a reintentar)');
      const p = await pagina.evaluate(async () => { const I = await import('./js/imatges.js?v=5'); return [...I.pendents]; });
      cal(p.includes('release/banc-pendent') && !p.includes('release/banc-sense'), 'les portades pendents de la sessió: ' + JSON.stringify(p));
      cal(fonts.crides.includes('caa release/banc-sense front'), 'el disc sense portada havia de provar les tres mides: ' + JSON.stringify(fonts.crides));
      // La fitxa: en lloc del marc buit, el text i el botó.
      await tile(pend).locator('.coberta').click();
      await pagina.locator('#full .fitxa-portada.pendent').waitFor({ timeout: 8000 });
      const txt = await pagina.locator('#full .fitxa-portada').innerText();
      cal(txt.includes('Portada pendent · MusicBrainz no respon, es tornarà a provar') && txt.includes('Torna-ho a provar ara'), 'el marc de la fitxa diu: ' + txt);
      // Ara Cover Art Archive respon: «Torna-ho a provar ara» porta la portada.
      fonts.caa['release/banc-pendent'] = 'imatge';
      await pagina.click('#full [data-reprovaportada]');
      await pagina.locator('#full .fitxa-portada:not(.pendent) img[src]').waitFor({ timeout: 8000 });
      igual(await pagina.locator('#full .portada-espera').count(), 0, 'el text de portada pendent, després d\'arribar');
      const p2 = await pagina.evaluate(async () => { const I = await import('./js/imatges.js?v=5'); return [...I.pendents]; });
      cal(!p2.includes('release/banc-pendent'), 'la portada que ha arribat continua pendent: ' + JSON.stringify(p2));
      await pagina.click('[data-tornafull]').catch(() => {});
    } finally {
      fonts.actiu = false; delete fonts.caa['release/banc-sense']; delete fonts.caa['release/banc-pendent'];
      await pagina.evaluate(async o => { const A = await import('./js/arxiu.js?v=21');
        return A.canvia(db => o.forEach(x => db.run('UPDATE edicio SET portada = ?, portada_origen = ? WHERE id = ?', [x.portada, x.portada_origen, x.id]))); }, orig);
      await esperaDesat();
    }
  } },
  { nom: 'marca del càlcul (ACT-700, ACT-750 d): l\'arxiu porta la marca «CALCUL»; amb una marca vella, obrir torna a calcular les escoltes sense cap pista nova', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const { MIGRACIONS } = await import('../js/esquema.js');
    const { CALCUL } = await import('../js/escoltes.js');
    const marca = () => consulta("SELECT valor FROM meta WHERE clau = 'calcul-escoltes'")[0]?.valor ?? null;
    igual(marca(), String(CALCUL), 'meta.calcul-escoltes (només CALCUL des de la ACT-750 d)');
    const sql = "SELECT s.id, s.completitud FROM escolta s JOIN edicio e ON e.id = s.edicio_id JOIN album a ON a.id = e.album_id WHERE a.titol = 'Disc Curt' ORDER BY s.id";
    const abans = consulta(sql).map(x => x.completitud);
    cal(abans.length > 0, 'el Disc Curt no té escoltes');
    // una escolta calculada amb unes regles velles: completitud falsa i marca d'una altra versió, sense recalcular
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => {
        db.run("UPDATE escolta SET completitud = 0.123 WHERE edicio_id = (SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Disc Curt')");
        db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('calcul-escoltes', '8·1')");
      });
    });
    cal(r.desat, 'no s\'ha desat l\'arxiu amb la marca vella: ' + r.motiu);
    igual(marca(), '8·1', 'la marca vella al Drive');
    await reobre(pagina);
    await espera(() => marca() === String(CALCUL), 'obrir no ha tornat a calcular: la marca és ' + marca(), 12000);
    await esperaDesat();
    igual(JSON.stringify(consulta(sql).map(x => x.completitud)), JSON.stringify(abans), 'Escolta.completitud del Disc Curt, recalculada');
  } },
  // ───────── v1.52: l'última pista de fiat, la fitxa nova, els subgèneres i l'Historial amb finestra (ACT-730 a ACT-737) ─────────
  { bloc: 'v1.52: l\'última pista de fiat, la fitxa nova, els subgèneres i l\'Historial amb finestra (ACT-730 a ACT-737)', async prepara(ctx) { await unaLlista(ctx); } },
  { nom: 'desat (14-11): un toc fet mentre puja el desat anterior arriba al Drive, no es queda només al mòbil', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    // El segon canvi es fa just quan surt la pujada del primer (PATCH a la pujada del Drive): la foto de l'arxiu ja és presa.
    await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'); const orig = window.fetch; let fet = false;
      window.fetch = function (u, o) {
        if (!fet && o?.method === 'PATCH' && String(u).includes('uploadType=media')) { fet = true; A.canvia(db => db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('banc-cursa-2', '1')")); }
        return orig.apply(this, arguments); };
      try { await A.canvia(db => db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES ('banc-cursa-1', '1')")); } finally { window.fetch = orig; }
    });
    await pagina.waitForTimeout(300); await esperaDesat();
    igual(consulta("SELECT clau FROM meta WHERE clau LIKE 'banc-cursa-%' ORDER BY clau").map(r => r.clau).join(','), 'banc-cursa-1,banc-cursa-2', 'els dos tocs al Drive');
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run("DELETE FROM meta WHERE clau LIKE 'banc-cursa-%'")); });
    await esperaDesat();
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'última pista de fiat (ACT-730, CALCUL 4): una pista comptada sencera perquè no en va sonar cap més, represa l\'endemà, entra a la mateixa escolta; si pesa el 75 % o més, o han passat més de 7 dies, n\'obre una de nova', sintetic: true, async fes({ pagina, consulta }) {
    // Discos lluny de tota la resta (dies 18 a 4,5), compte de feina.
    //  · Disc Fiat: quatre pistes de 3′ (12′) seguides el dia 18; l'última, de fiat. La 3 torna el dia 17 → una sola escolta.
    //    Amb el codi d'abans (CALCUL 3): la unió ja era sencera i la pista repetida n'obria una de nova, «a mitges» del 25 %.
    //  · Disc Una Peça: una pista de 9′ en un disc de 10′ el dia 15, repetida el dia 14 → dues escoltes (pesa el 90 %).
    //  · Disc Fiat Vuit: el mateix que el Disc Fiat, però la represa arriba 8,5 dies després → dues escoltes.
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      return A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Fiat')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        const disc = (titol, min, pistes) => {
          db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [titol, ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
          db.run(`INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, ?, 0, 'amazon', ?)`, [al, min, JSON.stringify([titol])]);
          pistes.forEach(([i, dia, dur], k) => db.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio)
            VALUES ('crimsonnnnfeina', ?, 'Banc Fiat', ?, ?, ?, ?, 'resolt', 'Casa', 'Efectes plens')`,
            [new Date(Date.now() - dia * 864e5 + k * dur).toISOString(), titol + ' ' + i, titol, dur, 'msid-' + titol + '-' + i]));
        };
        disc('Disc Fiat', 12, [[0, 18, 180000], [1, 18, 180000], [2, 18, 180000], [3, 18, 180000], [3, 17, 180000]]);
        disc('Disc Una Peça', 10, [[0, 15, 540000], [0, 14, 540000]]);
        disc('Disc Fiat Vuit', 12, [[0, 13, 180000], [1, 13, 180000], [2, 13, 180000], [3, 13, 180000], [3, 4.5, 180000]]);
        E.recalcula(db);
      });
    });
    cal(r.desat, 'no s\'ha desat: ' + r.motiu);
    const unions = titol => consulta(`SELECT s.unio, ROUND(SUM(s.completitud), 3) AS cob FROM escolta s JOIN edicio e ON e.id = s.edicio_id
                                      JOIN album a ON a.id = e.album_id WHERE a.titol = ? GROUP BY s.unio ORDER BY MIN(s.data_hora)`, [titol]);
    const f = unions('Disc Fiat');
    igual(f.length, 1, 'escoltes del Disc Fiat (l\'última pista, de fiat, represa l\'endemà)');
    igual(f[0].cob, 1, 'cobertura del Disc Fiat');
    igual(unions('Disc Una Peça').length, 2, 'escoltes del Disc Una Peça (la pista pesa el 90 %: és escolta nova)');
    igual(unions('Disc Fiat Vuit').length, 2, 'escoltes del Disc Fiat Vuit (la represa arriba passats els 7 dies)');
    const res = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      const db = A.estat.db, ed = t => db.exec('SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = ?', [t])[0].values[0][0];
      return { h: E.historial(db).find(x => x.edicio_id === ed('Disc Fiat')) || null, calcul: E.CALCUL };
    });
    cal(res.h && res.h.n === 1 && !res.h.mitges, 'l\'Historial del Disc Fiat: s\'esperava «1 escolta» sense «a mitges» i hi ha ' + JSON.stringify(res.h));
    cal(res.calcul >= 4, 'CALCUL: s\'esperava 4 o més (la regla de l\'ACT-730 hi és des del 4; el 5 és l\'ACT-777) i hi ha ' + res.calcul);
    igual(consulta("SELECT valor FROM meta WHERE clau = 'calcul-escoltes'")[0].valor, String(res.calcul), 'la marca del càlcul (la de CALCUL)');
  } },
  { nom: 'subgèneres (ACT-732, ACT-733): neixen a la fulla del gènere, a Àlbum.subgeneres, desats a cada toc; sense branca no n\'hi ha; els ja usats s\'ofereixen primer i un nom igual normalitzat és el mateix', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const ed = t => consulta('SELECT e.id, a.id AS album FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = ?', [t])[0];
    const fiat = ed('Disc Fiat'), peca = ed('Disc Una Peça');
    const obre = async id => { await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
      await pagina.locator(`#arxiu [data-fitxa="${id}"]`).click(); await pagina.waitForTimeout(250); };
    const album = id => consulta('SELECT generes, subgeneres FROM album WHERE id = ?', [id])[0];
    await obre(fiat.id);
    await pagina.click('#full [data-generefitxa]');
    igual(await pagina.locator('#full [data-gensub], #full [data-altresub]').count(), 0, 'subgèneres sense cap branca');
    cal((await pagina.locator('#full').innerText()).includes('Primer una branca'), 'no diu «Primer una branca»');
    await pagina.click('#full [data-genbr="Ambient"]'); await esperaDesat();
    igual(album(fiat.album).generes, '["Ambient"]', 'Àlbum.Gènere desat al primer toc');
    await pagina.click('#full [data-altresub]'); await pagina.fill('#inSub', '  Field   Recordings '); await pagina.click('#full [data-desasub]'); await esperaDesat();
    igual(album(fiat.album).subgeneres, '["Field Recordings"]', 'Àlbum.subgeneres després de «＋ Altre» (tal com s\'escriu, sense espais sobrers: ACT-742)');
    await pagina.click('#full [data-gensub="Field Recordings"]'); await esperaDesat();
    igual(album(fiat.album).subgeneres, null, 'Àlbum.subgeneres després de tornar-lo a tocar (desfés)');
    await pagina.click('#full [data-gensub="Field Recordings"]'); await esperaDesat();
    // treure l'última branca buida els subgèneres a l'arxiu; tornar-la a tocar els recupera (la fulla els recorda)
    await pagina.click('#full [data-gentreu="0"]'); await esperaDesat();
    igual(JSON.stringify(album(fiat.album)), JSON.stringify({ generes: null, subgeneres: null }), 'sense branca, sense subgènere a l\'arxiu');
    await pagina.click('#full [data-genbr="Ambient"]'); await esperaDesat();
    igual(JSON.stringify(album(fiat.album)), JSON.stringify({ generes: '["Ambient"]', subgeneres: '["Field Recordings"]' }), 'tornar a tocar la branca torna els subgèneres');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150);
    cal((await pagina.locator('#full .cel.cel-genere').innerText()).includes('Ambient · Field Recordings'), 'el botó Gènere no ensenya el subgènere');
    await pagina.click('[data-tornafull]');
    // un altre disc: el ja usat s'ofereix, i «FIELD recordings» escrit a mà és el mateix
    await obre(peca.id);
    await pagina.click('#full [data-generefitxa]'); await pagina.click('#full [data-genbr="Ambient"]');
    igual(await pagina.locator('#full [data-gensub="Field Recordings"]:not(.triat)').count(), 1, 'el subgènere ja usat, ofert sense marcar');
    await pagina.click('#full [data-altresub]'); await pagina.fill('#inSub', 'FIELD recordings'); await pagina.click('#full [data-desasub]'); await esperaDesat();
    igual(album(peca.album).subgeneres, '["Field Recordings"]', 'sense comptar majúscules ni espais, fa servir el que ja hi és');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150); await pagina.click('[data-tornafull]');
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
  } },
  { nom: 'fitxa nova (ACT-734): taronja el que falta (Gènere, Tags, Canal, Nota «Encara no», Portada), ple en el color del Lloc, i «Per afinar» d\'un toc', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'); let id;
      await A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Fitxa')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Disc Buit', ?)", [ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run('INSERT INTO edicio (album_id, durada_total, data_darrera_pregunta_puntuacio) VALUES (?, 40, ?)', [al, new Date(Date.now() - 2 * 864e5).toISOString()]);
        id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
      }); return id; });
    await esperaDesat();
    const obre = async () => { await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
      await pagina.locator(`#arxiu [data-fitxa="${r}"]`).click(); await pagina.waitForTimeout(250); };
    const estats = () => pagina.locator('#full .graella .cel').evaluateAll(l => l.map(b => b.querySelector('b').textContent + ':' + ['falta', 'ple', 'neutre'].find(c => b.classList.contains(c))).join(' '));
    await obre();
    igual(await estats(), 'Gènere:falta Tags:falta Canal:falta Formats:neutre Grup:neutre Unifica:neutre Escoltes:neutre Nota:falta', 'els vuit botons d\'un disc acabat d\'entrar (obra VII, ACT-888: l\'ordre nou, Formats i Unifica; la portada que falta es veu a la portada mateixa)');
    // Tags: «amb veu» sense idioma continua taronja; amb idioma, ple (els tags VEU i IDIOMA de l'àlbum)
    await pagina.click('#full [data-tagsfitxa]'); await pagina.click('#full [data-veu="amb veu"]'); await esperaDesat();
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150);
    cal((await estats()).includes('Tags:falta') && (await pagina.locator('#full [data-tagsfitxa]').innerText()).includes('falta l\'idioma'), 'Tags amb «amb veu» i sense idioma no diu «falta l\'idioma»');
    await pagina.click('#full [data-tagsfitxa]'); await pagina.click('#full [data-altreidioma]'); await pagina.fill('#inIdioma', 'català'); await pagina.click('#full [data-desaidioma]'); await esperaDesat();
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150);
    cal((await estats()).includes('Tags:ple'), 'Tags amb veu i idioma no és ple');
    const tags = consulta('SELECT a.tags FROM album a JOIN edicio e ON e.album_id = a.id WHERE e.id = ?', [r])[0].tags;
    cal(tags.includes('Instrumental / amb veu: amb veu') && tags.includes('Idioma: català'), 'Àlbum.Tags: ' + tags);
    // ple és el color del Lloc: var(--accent) de l'estil «ricard», blau fora i groc a Lleida
    for (const lloc of ['Fora', 'Lleida']) {
      const c = await pagina.evaluate(l => { document.body.dataset.lloc = l;
        const cel = document.querySelector('#full .cel.ple'), m = document.createElement('i'); m.style.color = 'var(--accent)'; document.body.append(m);
        const r = { ple: getComputedStyle(cel, '::before').backgroundColor, lloc: getComputedStyle(m).color }; m.remove(); return r; }, lloc);
      igual(c.ple, c.lloc, 'el ple del botó Tags a ' + lloc);
    }
    await pagina.evaluate(() => { document.body.dataset.lloc = 'Fora'; });
    // «Per afinar» d'un toc: marca; el segon toc desmarca, sense diàleg
    await pagina.click('#full [data-perafinar]'); await esperaDesat();
    cal(!!consulta('SELECT per_afinar FROM edicio WHERE id = ?', [r])[0].per_afinar, 'Edició.per_afinar no s\'ha marcat');
    cal((await pagina.locator('#full .afinar.marcat').innerText()).includes('marcat avui'), 'el botó marcat no diu «marcat avui»');
    await pagina.click('#full .afinar.marcat'); await esperaDesat();
    igual(consulta('SELECT per_afinar FROM edicio WHERE id = ?', [r])[0].per_afinar, null, 'Edició.per_afinar després del segon toc');
    cal((await pagina.locator('#full').innerText()).includes('Gènere'), 'el segon toc no s\'ha quedat a la fitxa (hi ha un diàleg?)');
    await pagina.click('[data-tornafull]'); await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'escoltes a la fitxa (ACT-736): totals i llista; corregir el context escriu als scrobbles del tros i es torna a calcular (passar a Llit no fa comptar el 60 %)', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16'); let id;
      await A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Dorm')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run("INSERT INTO album (titol, artista_id) VALUES ('Disc Dorm', ?)", [ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        db.run(`INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 10, 0, 'amazon', '["Disc Dorm"]')`, [al]);
        id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        [0, 1].forEach(i => db.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio, resposta_de)
          VALUES ('crimsonnnn', ?, 'Banc Dorm', ?, 'Disc Dorm', 180000, ?, 'resolt', 'Casa', 'Efectes plens', 'targeta')`, [new Date(Date.now() - 16 * 864e5 + i * 180000).toISOString(), 'Dorm ' + i, 'msid-banc-dorm-' + i]));
        E.recalcula(db);
      }); return id; });
    await esperaDesat();
    const compten = () => pagina.evaluate(async id => { const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      const x = E.escoltesDeLEdicio(A.estat.db, id); return x.compten + '/' + x.mitges; }, r);
    igual(await compten(), '0/1', 'abans: escoltes que compten / a mitges (6′ de 10′ despert)');
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
    await pagina.locator(`#arxiu [data-fitxa="${r}"]`).click(); await pagina.waitForTimeout(250);
    cal((await pagina.locator('#full [data-escoltesfitxa]').innerText()).includes('1 a mitges'), 'el botó Escoltes no diu «1 a mitges»');
    await pagina.click('#full [data-escoltesfitxa]');
    igual(await pagina.locator('#full .esc-fila').count(), 1, 'files de la llista');
    igual(await pagina.locator('#full .esc-fila.mitges').count(), 1, 'la fila, «a mitges»');
    await pagina.click('#full .esc-fila .modifica'); await pagina.click('#full [data-corrctx$="|Llit"]'); await esperaDesat();
    igual(JSON.stringify(consulta("SELECT DISTINCT context, atencio, resposta_de FROM scrobble WHERE album = 'Disc Dorm'")),
          JSON.stringify([{ context: 'Llit', atencio: 'Dormir', resposta_de: 'disc' }]), 'els scrobbles del tros després de corregir');
    // ACT-1081 (obra XXII): un sol llindar, el 75 %. Abans, el 60 % en mode Dormir comptava ('1/0') i la fila deixava de ser «a mitges».
    igual(await compten(), '0/1', 'després de passar-la a Llit (el 60 % no compta)');
    igual(await pagina.locator('#full .esc-fila.mitges').count(), 1, 'la llista torna, i la fila continua «a mitges»');
    // Obra X (ACT-972): «Estudi cant» és un context; abans era «A casa» + l'atenció «Estudi cant».
    await pagina.click('#full .esc-fila .modifica'); await pagina.click('#full [data-corrctx$="|Estudi cant"]');
    await esperaDesat();
    igual(JSON.stringify(consulta("SELECT DISTINCT context, atencio FROM scrobble WHERE album = 'Disc Dorm'")), JSON.stringify([{ context: 'Estudi cant', atencio: 'Estudi cant' }]), 'context i atenció després de «Estudi cant»');
    igual(await compten(), '0/1', 'després: tampoc no compta');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150); await pagina.click('[data-tornafull]');
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
  } },
  { nom: 'nota en sortir de rotació (ACT-735): la fulla porta la franja taronja, l\'etiqueta «Surt de rotació» i l\'escala gran', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const id = consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Disc Dorm'")[0].id;
    await pagina.evaluate(async id => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run('UPDATE edicio SET rotacio_actual = 1 WHERE id = ?', [id])); }, id);
    await esperaDesat(); await reobre(pagina);
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
    await pagina.locator(`#arxiu [data-fitxa="${id}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-treure]'); await pagina.waitForTimeout(200);
    cal(await pagina.locator('#full.nota-sortida').count() === 1, 'la fulla no porta la classe nota-sortida');
    igual((await pagina.locator('#full .etiq-sortida').innerText()).toLowerCase(), 'surt de rotació', 'l\'etiqueta');
    const vora = await pagina.evaluate(() => getComputedStyle(document.querySelector('#full')).borderTopColor);
    igual(vora, 'rgb(255, 107, 61)', 'la franja taronja de les alertes');
    await pagina.click(`#full [data-torna="${id}"]`); await esperaDesat();
    igual(consulta('SELECT rotacio_actual FROM edicio WHERE id = ?', [id])[0].rotacio_actual, 1, 'torna a la rotació');
    await pagina.evaluate(async id => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run('UPDATE edicio SET rotacio_actual = 0 WHERE id = ?', [id])); }, id);
    await esperaDesat(); await reobre(pagina);
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'historial amb finestra (ACT-737): es pinten els cent discos més recents i «Mostra\'n més»; el cercador busca en tot; no s\'esborra res', sintetic: true, async fes({ pagina, consulta, esperaDesat, tornaFaristol }) {
    // 130 discos d'una pista de 3′, sencers, un cada 45 minuts a partir de fa 70 dies (lluny de tota la resta).
    await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      await A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Historial')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        for (let i = 0; i < 130; i++) {
          const t = 'Banc Hist ' + String(i).padStart(3, '0');
          db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [t, ar]); const al = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
          db.run(`INSERT INTO edicio (album_id, durada_total, rotacio_actual, app_escolta, emparellaments) VALUES (?, 3, 0, 'amazon', ?)`, [al, JSON.stringify([t])]);
          db.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio)
            VALUES ('crimsonnnn', ?, 'Banc Historial', ?, ?, 180000, ?, 'resolt', 'Casa', 'Efectes plens')`, [new Date(Date.now() - 70 * 864e5 + i * 45 * 60e3).toISOString(), t, t, 'msid-banc-hist-' + i]);
        }
        E.recalcula(db);
      });
    });
    await esperaDesat(20000); await reobre(pagina);   // 130 discos d'un cop: desar-los pot passar de 8 s amb el banc carregat
    const total = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16'); return E.historial(A.estat.db).length; });
    cal(total > 100, 'l\'Historial hauria de tenir més de cent files i en té ' + total);
    await tornaFaristol('hist');
    igual(await pagina.locator('#hist .hfila').count(), 100, 'files pintades');
    cal((await pagina.locator('#hist [data-histmes]').innerText()).includes('en queden ' + (total - 100)), 'el botó no diu quantes en queden');
    // el cercador busca en tot: Banc Hist 000 és el més antic, fora dels cent
    await pagina.fill('#cerca', 'banc hist 000'); await pagina.waitForTimeout(250);
    igual(await pagina.locator('#hist .hfila').count(), 1, 'el cercador troba el més antic');
    await pagina.fill('#cerca', ''); await pagina.waitForTimeout(250);
    await pagina.click('#hist [data-histmes]'); await pagina.waitForTimeout(250);
    igual(await pagina.locator('#hist .hfila').count(), Math.min(total, 200), 'files després de «Mostra\'n més»');
    igual(await pagina.locator('#hist [data-histmes]').count(), total > 200 ? 1 : 0, 'el botó, quan ja no en queden');
    igual(consulta("SELECT COUNT(*) AS n FROM escolta s JOIN edicio e ON e.id = s.edicio_id JOIN album a ON a.id = e.album_id WHERE a.titol LIKE 'Banc Hist %'")[0].n, 130, 'escoltes a l\'arxiu: no s\'esborra res');
    await tornaFaristol('rot');
  } },

  // ───────── 14-11: retocs de la fitxa (ACT-742) i recarregar (ACT-743) ─────────
  { nom: 'fitxa (ACT-742, 1, canviada per la ACT-884 e): «Per afinar» és un botó rodó entre les accions, amb el diapasó, marcat (Edició.per_afinar) o no', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const id = consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Disc Buit'")[0].id;
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
    await pagina.locator(`#arxiu [data-fitxa="${id}"]`).click(); await pagina.waitForTimeout(250);
    const lloc = () => pagina.evaluate(() => { const f = document.querySelector('#full'), a = f.querySelector('.afinar'), c = f.querySelector('.fitxa-cap');
      return { accions: !!a.closest('.fitxa-accions'), sota: a.getBoundingClientRect().top >= c.getBoundingClientRect().bottom, rodo: !!a.querySelector('.rodo svg') }; });
    igual(JSON.stringify(await lloc()), JSON.stringify({ accions: true, sota: true, rodo: true }), '«Per afinar» sense marcar');
    await pagina.click('#full [data-perafinar]'); await esperaDesat();
    cal(!!consulta('SELECT per_afinar FROM edicio WHERE id = ?', [id])[0].per_afinar, 'Edició.per_afinar no s\'ha marcat');
    igual(JSON.stringify(await lloc()), JSON.stringify({ accions: true, sota: true, rodo: true }), '«Per afinar» marcat');
    cal((await pagina.locator('#full .afinar.marcat').getAttribute('aria-label')).includes('toca per «Ja està afinat»'), 'el text del marcat (decisió 5 de la ACT-740, que es conserva, ara a l\'etiqueta del botó)');
    await pagina.click('#full .afinar.marcat'); await esperaDesat();
    await pagina.click('[data-tornafull]'); await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
  } },
  { nom: 'subgèneres (ACT-742, 3): el llapis ✎ canvia el nom a tots els àlbums (Àlbum.subgeneres); si el nom nou ja existeix, primer ho avisa i després els fon, sense «Desfés»', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const ed = t => consulta('SELECT e.id, a.id AS album FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = ?', [t])[0];
    const fiat = ed('Disc Fiat'), peca = ed('Disc Una Peça');
    const subs = id => consulta('SELECT subgeneres FROM album WHERE id = ?', [id])[0].subgeneres;
    // un segon subgènere només a Disc Fiat, escrit en majúscules: es guarda tal com s'escriu (ACT-742, 2)
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
    await pagina.locator(`#arxiu [data-fitxa="${fiat.id}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-generefitxa]');
    await pagina.click('#full [data-altresub]'); await pagina.fill('#inSub', 'Piano Ambient'); await pagina.click('#full [data-desasub]'); await esperaDesat();
    igual(subs(fiat.album), '["Field Recordings","Piano Ambient"]', 'Àlbum.subgeneres de Disc Fiat');
    // canviar el nom: a tots dos àlbums
    await pagina.click('#full [data-renomsub="Field Recordings"]');
    cal(await pagina.locator('#full.complet').count() === 1, 'la fulla del nom no és a pantalla completa (ACT-742, 7)');
    cal((await pagina.locator('#full').innerText()).includes('2 discos el porten'), 'no diu quants discos el porten');
    await pagina.fill('#inRenomSub', 'Field recordings (camp)'); await pagina.click('#full [data-desarenomsub]'); await esperaDesat();
    igual(subs(fiat.album), '["Field recordings (camp)","Piano Ambient"]', 'Disc Fiat després de canviar el nom');
    igual(subs(peca.album), '["Field recordings (camp)"]', 'Disc Una Peça després de canviar el nom');
    cal(await pagina.locator('#full [data-gensub="Field recordings (camp)"].triat').count() === 1, 'la fulla del gènere torna amb el nom nou marcat');
    // fondre: «Piano Ambient» → «field recordings (CAMP)», que ja existeix: primer l'avís, i res canviat
    await pagina.click('#full [data-renomsub="Piano Ambient"]');
    await pagina.fill('#inRenomSub', 'field recordings (CAMP)'); await pagina.click('#full [data-desarenomsub]'); await pagina.waitForTimeout(200);
    cal((await pagina.locator('#full').innerText()).includes('ja existeix'), 'no avisa que el nom ja existeix');
    igual(subs(fiat.album), '["Field recordings (camp)","Piano Ambient"]', 'res canviat abans de confirmar');
    await pagina.click('#full [data-fonsub]'); await esperaDesat();
    igual(subs(fiat.album), '["Field recordings (camp)"]', 'Disc Fiat després de fondre');
    cal(!(await pagina.locator('#avisBt').isVisible()), 'l\'avís porta «Desfés» i no n\'ha de portar');
    // deixar-ho com estava per a la resta del banc
    await pagina.click('#full [data-renomsub="Field recordings (camp)"]'); await pagina.fill('#inRenomSub', 'Field Recordings'); await pagina.click('#full [data-desarenomsub]'); await esperaDesat();
    igual(subs(peca.album), '["Field Recordings"]', 'Disc Una Peça, de tornada');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150); await pagina.click('[data-tornafull]'); await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
  } },
  { nom: 'subgèneres (ACT-746, ACT-749): accents i signes no compten (Àlbum.subgeneres); el primer escrit es queda; corregir un accent no és fondre; dos ja iguals no es fonen sols', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const r0 = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => {
        db.run("INSERT INTO artista (nom_canonic) VALUES ('Banc Subgèneres')"); const ar = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
        for (const [t, sub] of [['Banc Sub Clàssic', '["Classic"]'], ['Banc Sub Guió', '["Post-Rock"]'], ['Banc Sub Espai', '["Post Rock"]']])
          db.run("INSERT INTO album (titol, artista_id, generes, subgeneres) VALUES (?, ?, '[\"Rock\"]', ?)", [t, ar, sub]);
      }); });
    cal(r0.desat, 'no s\'han desat els àlbums de la prova: ' + r0.motiu); await esperaDesat();
    const sub = t => consulta('SELECT subgeneres FROM album WHERE titol = ?', [t])[0].subgeneres;
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), F = await import('./js/afinacio.js?v=4');
      const db = A.estat.db;
      return { classic: F.subgenereCanonic(db, 'Clàssic'), postrock: F.subgenereCanonic(db, 'postrock'), usats: F.subgeneresUsats(db),
               correccio: F.fusioSubgenere(db, 'Classic', 'Clàssic'), porten: F.albumsAmbSubgenere(db, 'Post/Rock') }; });
    igual(r.classic, 'Classic', '«Clàssic» escrit quan ja hi ha «Classic» (el primer escrit es queda)');
    cal(['Post-Rock', 'Post Rock'].includes(r.postrock), '«postrock» no troba «Post-Rock» ni «Post Rock»: ' + r.postrock);
    cal(r.usats.includes('Post-Rock') && r.usats.includes('Post Rock'), 'els dos ja iguals no surten tots dos a la llista: ' + r.usats.join(', '));
    igual(r.porten, 2, 'àlbums que porten «Post/Rock» (signes fora)');
    igual(JSON.stringify(r.correccio), JSON.stringify({ nom: 'Clàssic', fos: false }), 'corregir l\'accent de «Classic» (no és una fusió amb si mateix)');
    igual(sub('Banc Sub Guió'), '["Post-Rock"]', 'Àlbum.subgeneres de «Post-Rock», sense fondre sol');
    igual(sub('Banc Sub Espai'), '["Post Rock"]', 'Àlbum.subgeneres de «Post Rock», sense fondre sol');
    const r1 = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), F = await import('./js/afinacio.js?v=4');
      return A.canvia(db => { F.reanomenaSubgenere('Classic', 'Clàssic')(db); F.reanomenaSubgenere('Post Rock', 'Post-Rock')(db); }); });
    cal(r1.desat, 'no s\'han desat els canvis de nom: ' + r1.motiu); await esperaDesat();
    igual(sub('Banc Sub Clàssic'), '["Clàssic"]', 'Àlbum.subgeneres després de corregir l\'accent');
    igual(sub('Banc Sub Espai'), '["Post-Rock"]', '«Post Rock» amb el llapis passa a «Post-Rock»');
    igual(sub('Banc Sub Guió'), '["Post-Rock"]', '«Post-Rock» es queda');
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'escoltes a la fitxa (ACT-742, 4 a 7): «Escoltes», la darrera (Escolta.data_hora més recent, compti o no) amb «· a mitges», «Modifica» a cada una i les fulles de la fitxa a pantalla completa', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const id = consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Disc Dorm'")[0].id;
    // una escolta a mitges ahir, més recent que la que ja hi ha
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      await A.canvia(db => { db.run(`INSERT INTO scrobble (compte, listened_at, artista, pista, album, duration_ms, recording_msid, estat, context, atencio, resposta_de)
        VALUES ('crimsonnnnfeina', ?, 'Banc Dorm', 'Dorm 0', 'Disc Dorm', 120000, 'msid-banc-dorm-ahir', 'resolt', 'Feina', 'Efectes plens', 'targeta')`, [new Date(Date.now() - 864e5).toISOString()]);
        E.recalcula(db); }); });
    await esperaDesat();
    const darrera = consulta(`SELECT MAX(data_hora) AS d FROM escolta WHERE edicio_id = ?`, [id])[0].d;
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
    await pagina.locator(`#arxiu [data-fitxa="${id}"]`).click(); await pagina.waitForTimeout(250);
    cal(await pagina.locator('#full.complet').count() === 1, 'la fitxa no és a pantalla completa');
    await pagina.click('#full [data-escoltesfitxa]');
    cal(await pagina.locator('#full.complet').count() === 1, '«Escoltes» no és a pantalla completa');
    const t = await pagina.locator('#full .esc-total').innerText();
    cal(/\bescoltes?\b/.test(t) && !t.includes('que compt'), '«Escoltes que compten» havia de passar a «Escoltes»: ' + t);
    cal(t.includes('la darrera · a mitges') && t.toLowerCase().includes('ahir'), 'la darrera ha de dir «ahir» i «· a mitges»: ' + t);
    cal(new Date(darrera).getTime() > Date.now() - 2 * 864e5, 'la darrera de l\'arxiu no és la d\'ahir: ' + darrera);
    igual(await pagina.locator('#full .esc-fila .modifica').count(), await pagina.locator('#full .esc-fila').count(), 'un «Modifica» per escolta');
    igual(await pagina.locator('#full .esc-fila .barra-c').count(), 0, 'la línia blava ja no hi és');
    await pagina.locator('#full .esc-fila .modifica').first().click();
    cal(await pagina.locator('#full.complet').count() === 1 && (await pagina.locator('#full').innerText()).includes('Corregeix l\'escolta'), '«Modifica» no obre la correcció a pantalla completa');
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150);   // torna a «Escoltes»
    await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150);   // torna a la fitxa
    for (const [boto, nom] of [['tagsfitxa', 'Tags'], ['notafitxa', 'Nota'], ['unifica', 'Unifica'], ['generefitxa', 'Gènere'], ['canviaedicio', 'Canvia l\'edició']]) {
      await pagina.click(`#full [data-${boto}]`); await pagina.waitForTimeout(150);
      cal(await pagina.locator('#full.complet').count() === 1, nom + ' no és a pantalla completa');
      cal(await pagina.locator('#full .torna-full[data-fitxa]').count() === 1, nom + ': «← Tornar» no torna a la fitxa');
      await pagina.click('#full .torna-full'); await pagina.waitForTimeout(150);
    }
    await pagina.click('[data-tornafull]'); await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
    // fora de la fitxa, com abans: una fulla que no ve de la fitxa no és a pantalla completa
    await pagina.evaluate(() => document.querySelector('#btAfegeixDisc')?.click()); await pagina.waitForTimeout(200);
    cal(await pagina.locator('#full.obert:not(.complet)').count() === 1, '«Posa un disc en rotació» s\'ha tornat de pantalla completa');
    await pagina.click('[data-tornafull]');
  } },
  { nom: 'recarregar (ACT-743): es queda a la mateixa pestanya, subpantalla i alçada, amb la fitxa oberta; una fulla de la fitxa no torna, torna la fitxa; obrir de nou va a Discos en Rotació', sintetic: true, async fes({ pagina, consulta, ORIGEN }) {
    const id = consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Disc Dorm'")[0].id;
    const recarrega = async () => { await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 }); await pagina.waitForTimeout(400); };
    // 1. L'Historial, avall
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="hist"]'); await pagina.waitForTimeout(250);
    await pagina.evaluate(() => window.scrollTo(0, 900)); await pagina.waitForTimeout(150);
    const y = await pagina.evaluate(() => window.scrollY);
    await recarrega();
    igual(await pagina.locator('#s-faristol.activa #p-hist.activa').count(), 1, 'la subpantalla Historial');
    cal(Math.abs(await pagina.evaluate(() => window.scrollY) - y) <= 40, `l'alçada: era ${y}, és ${await pagina.evaluate(() => window.scrollY)}`);
    // 2. La Prestatgeria, L'Afinació
    await pagina.evaluate(() => document.getElementById('btAfinacio').click()); await pagina.waitForTimeout(200);   // retocs (ACT-895 c): Afinació, des del menú
    await recarrega();
    igual(await pagina.locator('#s-prestatgeria.activa #q-afi.activa').count(), 1, 'la pestanya Prestatgeria, a Afinació');
    // 3. Una fulla oberta des de la fitxa: torna la fitxa, no la fulla
    // a Afinació no hi ha pestanyes (ACT-895 c): el toc a «Tots els discos», per JavaScript
    await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.locator(`#arxiu [data-fitxa="${id}"]`).click(); await pagina.waitForTimeout(250);
    await pagina.click('#full [data-tagsfitxa]'); await pagina.waitForTimeout(150);
    await recarrega();
    cal(await pagina.locator('#full.obert [data-escoltesfitxa]').count() === 1, 'no torna la fitxa');
    cal(!(await pagina.locator('#full').innerText()).includes('Instrumental'), 'ha tornat la fulla dels tags, i no havia de tornar');
    // 4. Obrir l'app de nou (una sessió nova, com amb l'app tancada del tot): Discos en Rotació. Des de la ACT-770, només si
    //    han passat més de 15 minuts des de l'últim ús (tria-pantalla.t); el cas de menys de 15 el prova l'obra 2.
    // ACT-918: des del 29-11, passats 30 minuts, Inici (abans, 15 minuts i Discos en Rotació).
    await pagina.evaluate(() => { for (const m of [localStorage, sessionStorage]) { const p = JSON.parse(m.getItem('tria-pantalla') || 'null'); if (p) { p.t = Date.now() - 31 * 60e3; m.setItem('tria-pantalla', JSON.stringify(p)); } } });
    const nova = await pagina.context().newPage();
    try {
      await nova.goto(ORIGEN + '/index.html'); await nova.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 }); await nova.waitForTimeout(400);
      igual(await nova.locator('#s-inici.activa').count(), 1, 'obrir de nou passats 30 minuts va a Inici (ACT-918)');
      cal(await nova.locator('#full.obert').count() === 0, 'obrir de nou no obre cap fitxa');
    } finally { await nova.close(); }
    await pagina.click('[data-tornafull]'); await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="rot"]');
  } },
  { nom: 'recarregar a la safata (ACT-748): es queda a la safata (tria-pantalla.sup), i «← Tornar» va on era abans, pintat (tria-pantalla.abansSafata)', sintetic: true, async fes({ pagina, obreSafata }) {
    const recarrega = async () => { await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 }); await pagina.waitForTimeout(400); };
    const desat = () => pagina.evaluate(() => JSON.parse(sessionStorage.getItem('tria-pantalla') || 'null'));
    // des de La Prestatgeria, Tots els discos
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(200);
    await obreSafata();
    await recarrega();
    const p = await desat();
    igual(JSON.stringify([p?.sup, p?.abansSafata]), '["safata","prestatgeria"]', 'tria-pantalla en recarregar');
    igual(await pagina.locator('#s-safata.activa').count(), 1, 'després de recarregar, la safata');
    cal(await pagina.locator('#safataCos .sf-card, #safataCos .sf-oberta, #safataCos .sf-resolta').count() > 0, 'la safata recarregada surt buida');
    await pagina.click('[data-tornasafata]'); await pagina.waitForTimeout(300);
    igual(await pagina.locator('#s-prestatgeria.activa #q-tots.activa').count(), 1, '«← Tornar» torna a La Prestatgeria, Tots els discos');
    cal(await pagina.locator('#arxiu [data-fitxa]').count() > 0, 'Tots els discos surt sense pintar');
    // des de l'Historial
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="hist"]'); await pagina.waitForTimeout(200);
    await obreSafata(); await recarrega();
    igual(await pagina.locator('#s-safata.activa').count(), 1, 'després de recarregar des de l\'Historial, la safata');
    await pagina.click('[data-tornasafata]'); await pagina.waitForTimeout(300);
    igual(await pagina.locator('#s-faristol.activa #p-hist.activa').count(), 1, '«← Tornar» torna a l\'Historial');
    await pagina.click('[data-sub="rot"]');
  } },
  { nom: 'velocitat (ACT-738): tot el que el banc ha calculat per trossos és igual que tornant-ho a calcular tot (Escolta, Scrobble.escolta_id, la portada, la part)', sintetic: true, async fes({ arxiuDrive }) {
    const db = arxiuDrive();
    try {
      const E = await import('../js/escoltes.js?v=16');
      const empremta = () => JSON.stringify([db.exec(`SELECT p.id, x.edicio_id, x.part_id, x.data_hora, x.context, x.atencio, x.completitud, x.compte,
        (SELECT MIN(y.id) FROM scrobble y WHERE y.escolta_id = x.unio) FROM scrobble p LEFT JOIN escolta x ON x.id = p.escolta_id ORDER BY p.id`)[0]?.values,
        db.exec('SELECT id, portada, portada_origen FROM edicio ORDER BY id')[0]?.values, db.exec('SELECT id, data_darrera_escolta FROM part ORDER BY id')[0]?.values]);
      const abans = empremta();
      db.run('SAVEPOINT v'); E.recalcula(db); db.run('RELEASE v');
      igual(empremta() === abans, true, 'el càlcul sencer dona el mateix que el que hi ha al Drive');
    } finally { db.close(); }
  } },

  { nom: 'excel: anada i tornada idèntica fila a fila, amb les onze pestanyes (les dues de les llistes, des de l\'estructura 7) i les columnes de càrrega del §3.2', async fes({ pagina, consulta, real }) {
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), X = await import('./js/excel.js?v=6'), { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const l = await X.llegeix(await X.xlsx(A.estat.db));
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f });
      const buida = () => { const d = new SQL.Database(); MIGRACIONS.forEach((m, i) => { d.exec(m); d.exec(`PRAGMA user_version = ${i + 1}`); }); return d; };
      const d = buida(); X.carrega(d, l); const dif = X.compara(A.estat.db, d); d.close();
      // Una correcció del títol a Edició, que és una columna de lectura: mana Àlbum.
      const t = l['Edició'][0].indexOf('Títol'); l['Edició'][1][t] = 'Un títol corregit a Edició';
      const d2 = buida(); X.carrega(d2, l); const dif2 = X.compara(A.estat.db, d2); d2.close();
      return { dif, dif2, pestanyes: Object.keys(l), edicio: l['Edició'][0].slice(0, 16), part: l['Part'][0].slice(0, 6), artista: l['Artista'][0].slice(0, 4),
               escolta: l['Escolta'][0], scrobbles: l['Scrobble'].length - 1, meta: l['Meta'].slice(1).map(f => f[0]),
               llistes: l['Cançó de llista'].length - 1, partCols: l['Part'][0] };
    });
    cal(!r.dif.length, 'l\'anada i tornada no és idèntica: ' + r.dif.slice(0, 3).join(' | '));
    cal(!r.dif2.length, 'una correcció del títol a Edició ha manat sobre Àlbum: ' + r.dif2.slice(0, 2).join(' | '));
    igual(r.pestanyes.join(','), 'Edició,Part,Artista,Àlbum,Puntuació,Escolta,Scrobble,Preferent,Llista,Cançó de llista,Pila,Entrada de Pila,Segell preferent,Meta', 'pestanyes (les dues de les Piles des de l\'estructura 11; Segell preferent des de la 12)');
    igual(r.llistes, consulta('SELECT COUNT(*) AS n FROM llista_canco')[0].n, 'files de la pestanya Cançó de llista');
    if (!real) cal(r.llistes > 0, 'la pestanya Cançó de llista hauria de portar les cançons de les llistes de les comprovacions d\'abans');
    cal(r.part.length && r.partCols.includes('portada'), 'la pestanya Part no porta la columna portada (ACT-624)');
    igual(r.edicio.join(' | '), 'ID de càrrega | ID d\'àlbum | Títol | Artista | Nom de l\'artista | Nom de l\'edició | Durada total | Any de publicació original | Any d\'aquesta edició | Segell | Codi de catàleg | Formats disponibles | Estat d\'estrena | Lot de càrrega | Procedència | Avisos', 'columnes de càrrega d\'Edició');
    igual(r.part.join(' | '), 'ID de càrrega | Nom de l\'artista | Nom de l\'edició | Part.Número | Títol de la part | Durada', 'columnes de càrrega de Part');
    igual(r.artista.join(' | '), 'ID d\'artista | Nom canònic | Variants d\'escriptura | Persona', 'columnes de càrrega d\'Artista');
    cal(r.escolta.includes('unio'), 'la pestanya Escolta no porta unio');
    igual(r.scrobbles, consulta('SELECT COUNT(*) AS n FROM scrobble')[0].n, 'files de Scrobble');
    cal(r.meta.includes('arrencada-escoltes'), 'la pestanya Meta no porta arrencada-escoltes: ' + r.meta.join(', '));
  } },
  { nom: 'excel: «Descarrega l\'Excel» a La Cabina baixa un .xlsx que es torna a llegir', async fes({ pagina }) {
    await pagina.evaluate(() => document.getElementById('btAjustos').click()); await pagina.waitForTimeout(300);
    const [baixada] = await Promise.all([pagina.waitForEvent('download', { timeout: 10000 }), pagina.click('[data-excel]')]);
    cal(/^la-meva-discoteca \d{4}-\d{2}-\d{2}\.xlsx$/.test(baixada.suggestedFilename()), 'nom del fitxer: ' + baixada.suggestedFilename());
    const fs = await import('node:fs'), X = await import('../js/excel.js?v=6');
    const l = await X.llegeix(new Uint8Array(fs.readFileSync(await baixada.path())));
    igual(Object.keys(l).length, 14, 'pestanyes del fitxer baixat (13 des de l\'estructura 11; 14 des de la 12, Segell preferent)');
    await pagina.evaluate(() => { if (document.body.dataset.sup === 'cabina') document.getElementById('btTornar').click(); }); await pagina.waitForTimeout(300);
  } },
  { nom: 'sense connexió: la màquina s\'obre amb el codi guardat i la còpia del mòbil', async fes({ pagina, esperaDesat }) {
    const llest = await pagina.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(() => r(false), 8000))]));
    cal(llest, 'no hi ha cap service worker registrat');
    await pagina.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 8000 })
      .catch(async () => { await pagina.reload(); await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 }); });
    const ctx = pagina.context();
    await ctx.setOffline(true);
    try {
      await pagina.reload(); await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
      cal(await pagina.locator('#reixa .disc').count() > 0, 'sense connexió, Discos en Rotació surt buit');
      cal(await pagina.evaluate(() => document.body.classList.contains('desconnectat')), 'sense connexió, no diu que treballa amb la còpia del mòbil');
    } finally { await ctx.setOffline(false); }
    await pagina.reload(); await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
    await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
    await esperaDesat();
  } },

  { nom: 'còpia: sense connexió, l\'exclamació dels 8 dies surt amb l\'última data que ha vist el mòbil; amb connexió, mana el Drive', async fes({ pagina, esperaDesat }) {
    const ctx = pagina.context();
    await pagina.evaluate(d => localStorage.setItem('tria-darrera-copia', d), new Date(Date.now() - 9 * 864e5).toISOString().slice(0, 10));
    await ctx.setOffline(true);
    try {
      await pagina.reload(); await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
      cal(await pagina.evaluate(() => document.body.classList.contains('sense-copia')), 'sense connexió, amb la darrera còpia vista fa 9 dies, no surt l\'exclamació');
    } finally { await ctx.setOffline(false); }
    await pagina.reload(); await pagina.waitForSelector('#s-faristol.activa', { timeout: 10000 });
    await pagina.waitForFunction(() => !document.body.classList.contains('sense-copia'), null, { timeout: 10000 });
    await esperaDesat();
  } },

  // ───────── 14-11: el ritme dels desats, la sonda, el pes i la còpia (ACT-750) ─────────
  { bloc: '14-11: el ritme dels desats, la sonda, el pes i la còpia (ACT-750)' },
  { nom: 'desat agrupat (ACT-750 a): cinc tocs seguits fan una sola pujada al Drive, 2 s després; una lectura automàtica es queda al mòbil fins al rellotge o fins que se surt de l\'app', sintetic: true, async fes({ pagina, drive, lb, consulta, esperaDesat }) {
    // el ritme de veritat: sense el curt del banc
    await pagina.evaluate(() => { sessionStorage.setItem('tria-ritme-real', '1'); localStorage.removeItem('tria-banc-ritme'); sessionStorage.removeItem('tria-banc-espera-copia'); });
    await reobre(pagina); await esperaDesat(40000);
    const f = drive.per('la-meva-discoteca.sqlite');
    const pujades = () => drive.peticions.filter(x => x.startsWith('PATCH /upload/') && x.includes(f.id)).length;
    const ritme = await pagina.evaluate(async () => (await import('./js/arxiu.js?v=21')).RITME);
    igual(JSON.stringify(ritme), '{"calma":2000,"rellotge":30000}', 'el ritme de la màquina');
    // cinc canvis de Ricard seguits (A.canvia, no automàtics), un cada 200 ms: una sola pujada, 2 s després de l'últim
    const p0 = pujades();
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      for (let i = 1; i <= 5; i++) { A.canvia(db => db.run("INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, 'banc')", ['toc-' + i])); await new Promise(r => setTimeout(r, 200)); } });
    await pagina.waitForTimeout(1200);
    igual(pujades() - p0, 0, 'pujades abans dels 2 s de calma');
    await esperaDesat(10000);
    igual(pujades() - p0, 1, 'pujades per cinc canvis seguits');
    igual(consulta("SELECT COUNT(*) AS n FROM meta WHERE clau LIKE 'toc-%'")[0].n, 5, 'els cinc canvis, al Drive');
    // un toc a la pantalla («Per afinar» a la fitxa): «sense desar» mentre espera la calma, i després Edició.per_afinar al Drive
    const id = consulta("SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Angel''s Flight'")[0].id;
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]');
    await pagina.locator(`#arxiu [data-fitxa="${id}"]`).click(); await pagina.waitForSelector('#full.obert');
    await pagina.click('#full [data-perafinar]'); await pagina.waitForTimeout(300);
    cal(await pagina.locator('#desat.visible').count() === 1, 'un toc que espera la calma no fa sortir «sense desar»');
    await esperaDesat(10000);
    cal(!!consulta('SELECT per_afinar FROM edicio WHERE id = ?', [id])[0].per_afinar, 'Edició.per_afinar, al Drive');
    await pagina.click('#full .afinar.marcat'); await esperaDesat(10000);
    await pagina.click('[data-tornafull]'); await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
    // una lectura automàtica (una pista nova de ListenBrainz): al mòbil, sense «sense desar», i no puja fins al rellotge o fins a sortir
    const p1 = pujades();
    lb.escoltes.push({ compte: 'crimsonnnnfeina', listened_at: Math.floor((Date.now() - 20 * 3600e3) / 1000), recording_msid: 'msid-banc-ritme',
      track_metadata: { artist_name: 'Banc Ritme', track_name: 'Una pista', release_name: 'Disc del ritme', additional_info: { duration_ms: 180e3 } } });
    await pagina.click('#btSafata');
    await esperaALaPagina(pagina, async () => (await import('./js/arxiu.js?v=21')).estat.db.exec("SELECT COUNT(*) FROM scrobble WHERE recording_msid = 'msid-banc-ritme'")[0].values[0][0] === 1, null, { msg: 'la pista del ritme no ha arribat' });
    await pagina.waitForTimeout(3000);
    igual(pujades() - p1, 0, 'pujades 3 s després d\'una lectura automàtica');
    igual(await pagina.evaluate(async () => (await import('./js/arxiu.js?v=21')).estat.pendent), true, 'la lectura automàtica, pendent al mòbil');
    cal(await pagina.locator('#desat.visible').count() === 0, 'una lectura automàtica fa sortir «sense desar»');
    await pagina.evaluate(() => window.dispatchEvent(new Event('pagehide')));   // sortir de l'app
    await esperaDesat(10000);
    igual(pujades() - p1, 1, 'pujades després de sortir de l\'app');
    igual(consulta("SELECT COUNT(*) AS n FROM scrobble WHERE recording_msid = 'msid-banc-ritme'")[0].n, 1, 'la pista llegida, al Drive');
    await pagina.click('[data-tornasafata]').catch(() => {});
  } },
  { nom: 'pes (ACT-750 c1): La Cabina diu «L\'arxiu pesa X MB · l\'última pujada va trigar Y s» (A.pes), en taronja a 8 MB i en vermell a 15, sense frenar res', sintetic: true, async fes({ pagina, drive }) {
    const pes = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); return { mida: A.pes.mida, pujada: A.pes.pujada }; });
    igual(pes.pujada?.bytes, drive.per('la-meva-discoteca.sqlite').bytes.length, 'A.pes.pujada.bytes (la mida de l\'última pujada)');
    cal(pes.pujada.ms >= 0 && pes.mida > 0, 'el pes o el temps no hi són: ' + JSON.stringify(pes));
    const linia = async () => { await pagina.evaluate(() => document.getElementById('btAjustos').click()); await pagina.waitForSelector('#s-cabina.activa .linia-pes');   // pantalla (ACT-909)
      const r = { text: (await pagina.locator('#s-cabina .linia-pes').innerText()).replace(/\s+/g, ' '), taronja: await pagina.locator('#s-cabina .linia-pes .pes-taronja').count(), vermell: await pagina.locator('#s-cabina .linia-pes .mal').count() };
      await pagina.evaluate(() => { if (document.body.dataset.sup === 'cabina') document.getElementById('btTornar').click(); }); await pagina.waitForTimeout(300); return r; };
    const r0 = await linia();
    // Obra XV (ACT-1047): la línia porta ara el número de pistes entre els MB i la pujada (actualitzada a la mateixa obra).
    cal(/L'arxiu pesa [\d,]+ MB · [\d.]+ pistes · l'última pujada va trigar [\d,]+ s/.test(r0.text), 'la línia del pes: ' + r0.text);
    igual(r0.taronja + r0.vermell, 0, 'colors amb un arxiu petit');
    await pagina.evaluate(async () => { (await import('./js/arxiu.js?v=21')).pes.mida = 16e6; });
    igual((await linia()).taronja, 1, 'taronja a 16 MB (15 des de l\'obra III, ACT-840 1)');
    await pagina.evaluate(async () => { (await import('./js/arxiu.js?v=21')).pes.mida = 26e6; });
    igual((await linia()).vermell, 1, 'vermell a 26 MB (25 des de l\'obra III, ACT-840 1)');
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); A.pes.mida = A.estat.db.export().length; });
  } },
  { nom: 'sonda (ACT-750 b): desa cada 25 portades o cada minut, no cada 2', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => { const I = await import('./js/imatges.js?v=5');
      const llista = Array.from({ length: 60 }, (_, i) => ({ id: i })), lots = [], lotsT = [];
      await I.passa(llista, async () => 'release/x', async l => { lots.push(l.length); }, { cada: 25, cadaMs: 60e3, pausa: 0 });
      // amb el minut fet curt: cada 100 ms, encara que no n'hi hagi 25
      await I.passa(llista.slice(0, 10), async () => { await new Promise(r => setTimeout(r, 40)); return 'release/x'; }, async l => { lotsT.push(l.length); }, { cada: 25, cadaMs: 100, pausa: 0 });
      return { lots, lotsT }; });
    igual(JSON.stringify(r.lots), '[25,25,10]', 'lots desats per 60 portades trobades');
    cal(r.lotsT.length >= 3 && r.lotsT.every(n => n < 25), 'amb el temps curt, la sonda no desa pel rellotge: ' + JSON.stringify(r.lotsT));
    const codi = (await import('node:fs')).readFileSync(new URL('../js/faristol.js', import.meta.url), 'utf8');
    igual((codi.match(/\{ cada: 25, cadaMs: 60e3 \}/g) || []).length, 2, 'la sonda de portades i la de retrats, cridades amb 25 i un minut');
  } },
  { bloc: '14-11: la còpia uns 10 s després d\'obrir (ACT-750 e)' },
  { nom: 'còpia (ACT-750 e): uns 10 s després d\'obrir, mai amb una fulla oberta; La Cabina diu «Fent la còpia…»; la parella entra junta, i una meitat vella va a la paperera', sintetic: true, async fes({ pagina, drive, context }) {
    const avui = new Date().toISOString().slice(0, 10);
    const copiesAvui = () => [...drive.fitxers.values()].filter(f => !f.trashed && f.name.includes('· còpia de seguretat ' + avui));
    // La còpia que l'app fa en obrir el bloc puja dues meitats: s'espera que hagi acabat, perquè la segona no arribi després de llençar la primera i
    // sembli feta abans d'hora (causa trobada a l'ACT-1146; corregida amb l'OK de Ricard, ACT-1148). El que es mira no canvia.
    await espera(() => copiesAvui().length === 2, 'la còpia de l\'obertura no ha acabat', 15000);
    for (const f of copiesAvui()) f.trashed = true;   // que avui encara no n'hi hagi cap
    // una meitat d'una còpia de fa tres dies (l'Excel no va arribar): no compta i va a la paperera
    const fa3 = new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10);
    const carpeta = [...drive.fitxers.values()].find(x => x.name === 'La Meva Discoteca');
    const meitat = drive.afegeix({ name: `la-meva-discoteca · còpia de seguretat ${fa3}.sqlite`, mimeType: 'application/x-sqlite3', parents: [carpeta.id], bytes: new Uint8Array([1]) });
    meitat.modifiedTime = new Date(Date.now() - 3 * 864e5).toISOString();
    await pagina.evaluate(() => { sessionStorage.setItem('tria-ritme-real', '1'); sessionStorage.removeItem('tria-banc-espera-copia'); localStorage.removeItem('tria-darrera-copia'); });
    const t0 = Date.now();
    await reobre(pagina);
    await pagina.locator('#reixa .coberta[data-fitxa]').first().click(); await pagina.waitForSelector('#full.obert');   // una fulla oberta: la còpia espera (des de la ACT-909, la fitxa d'un disc: La Cabina ja no és una fulla)
    await pagina.waitForTimeout(Math.max(0, 13000 - (Date.now() - t0)));
    igual(copiesAvui().length, 0, 'còpies d\'avui amb La Cabina oberta 13 s després d\'obrir');
    // les pujades de la còpia, lentes, per veure La Cabina mentre es fa
    const lenta = u => u.pathname === '/upload/drive/v3/files' && u.search.includes('multipart'), espera25 = async r => { await new Promise(x => setTimeout(x, 2500)); await r.fallback(); };
    await context.route(lenta, espera25);
    await pagina.click('[data-tornafull]');
    await pagina.waitForTimeout(6000);
    await pagina.evaluate(() => document.getElementById('btAjustos').click()); await pagina.waitForSelector('#s-cabina.activa');
    cal((await pagina.locator('#s-cabina').innerText()).includes('Fent la còpia…'), 'La Cabina, mentre es fa la còpia, no diu «Fent la còpia…»');
    await pagina.evaluate(() => { if (document.body.dataset.sup === 'cabina') document.getElementById('btTornar').click(); }); await pagina.waitForTimeout(300);
    await espera(() => copiesAvui().length === 2, 'la còpia d\'avui no s\'ha fet en tancar la fulla', 20000);
    await context.unroute(lenta, espera25);
    igual(JSON.stringify(copiesAvui().map(f => f.name.split('.').pop()).sort()), '["sqlite","xlsx"]', 'la parella d\'avui');
    igual(drive.fitxers.get(meitat.id).trashed, true, 'la meitat de fa tres dies, a la paperera');
    const m = await pagina.evaluate(async () => { const C = await import('./js/copies.js?v=6'); const ara = Date.now(), vell = new Date(ara - 3600e3).toISOString(), fresc = new Date(ara - 60e3).toISOString();
      return C.meitats([{ name: 'la-meva-discoteca · còpia de seguretat 2026-01-01.sqlite', modifiedTime: vell }, { name: 'la-meva-discoteca · còpia de seguretat 2026-01-01.xlsx', modifiedTime: vell },
        { name: 'la-meva-discoteca · còpia de seguretat 2026-01-02.xlsx', modifiedTime: vell }, { name: 'la-meva-discoteca · còpia de seguretat 2026-01-03.sqlite', modifiedTime: fresc }], ara).map(f => f.name.slice(-15)); });
    igual(JSON.stringify(m), '["2026-01-02.xlsx"]', 'meitats (una de fa menys de 10 minuts es deixa: la pot estar fent un altre dispositiu)');
    await pagina.evaluate(() => sessionStorage.removeItem('tria-ritme-real')); await reobre(pagina);
  } },

  // ───────── obra 2 (19-11): la navegació, L'Aparador, les icones fixes i l'OPPO (ACT-769, ACT-770, ACT-705, ACT-706, ACT-691, ACT-692) ─────────
  { bloc: 'obra 2: navegació, L\'Aparador, icones fixes i OPPO (ACT-769, ACT-770, ACT-705, ACT-706, ACT-691, ACT-692)' },
  { nom: 'icones de dalt (ACT-769): la safata i L\'Afinació es veuen i es poden tocar a totes les pestanyes i subpantalles, també avall; la fitxa a pantalla completa les tapa', sintetic: true, async fes({ pagina, obreSafata }) {
    const visibles = async on => {
      await pagina.evaluate(() => window.scrollTo(0, 600)); await pagina.waitForTimeout(120);
      for (const id of ['btSafata', 'btInici']) {   // obra VI (ACT-884 d): Inici en lloc de L'Afinació
        const ok = await pagina.evaluate(id => { const b = document.getElementById(id); if (!b) return false; const r = b.getBoundingClientRect();
          if (!r.width) return false; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && b.contains(e); }, id);
        cal(ok, `${id} no es veu o no es pot tocar a ${on}`);
      }
      await pagina.evaluate(() => window.scrollTo(0, 0));
    };
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click());
    for (const s of ['rot', 'pref', 'hist']) { await pagina.click(`[data-sub="${s}"]`); await pagina.waitForTimeout(150); await visibles('Faristol › ' + s); }
    await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]'); await visibles('L\'Aparador › Discos per escoltar'); await pagina.click('[data-asub="pref"]');
    await pagina.locator('#files [data-artista]').first().click(); await pagina.waitForTimeout(200); await visibles('la pantalla de l\'artista');
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click());
    for (const s of ['tots', 'agr', 'afi']) { await pagina.evaluate(s => document.querySelector(`[data-psub="${s}"]`).click(), s); await pagina.waitForTimeout(150); await visibles('Prestatgeria › ' + s); }
    await pagina.evaluate(() => document.querySelector('[data-anar=\"gramola\"]').click()); await visibles('la Gramola');
    await obreSafata(); await visibles('la safata'); await pagina.click('[data-tornasafata]');
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.locator('#arxiu [data-fitxa]').first().click(); await pagina.waitForTimeout(250);
    const tapada = await pagina.evaluate(() => { const b = document.getElementById('btInici').getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !document.getElementById('btInici').contains(e); });
    cal(tapada, 'la fitxa a pantalla completa no tapa les icones');
    await pagina.click('[data-tornafull]');
  } },
  { nom: 'punt de L\'Afinació (ACT-769, opció A): taronja i sense número, encès quan llistaAfinacio no és buida; la safata continua amb el seu número', sintetic: true, async fes({ pagina }) {
    await pagina.waitForTimeout(400); await pagina.evaluate(() => document.getElementById('btInici').click()); await pagina.waitForTimeout(150);   // obra VI: el punt és al menú
    const n = await pagina.evaluate(async () => { const F = await import('./js/afinacio.js?v=4'); const A = await import('./js/arxiu.js?v=21');
      const l = F.llistaAfinacio(A.estat.db); return { n: l.marcats.length + l.resta.length }; });
    const punt = await pagina.evaluate(() => { const p = document.getElementById('afiPunt'); return p && { vist: !p.hidden && p.getBoundingClientRect().width > 0, text: p.textContent, color: getComputedStyle(p).backgroundColor }; });
    cal(punt, 'no hi ha punt');
    igual(punt.vist, n.n > 0, `el punt amb ${n.n} discos a L'Afinació`);
    igual(punt.text, '', 'el punt porta text');
    igual(punt.color, 'rgb(255, 107, 61)', 'el color del punt');
    cal(/^\d+$/.test((await pagina.locator('#safataNum').textContent()).trim()), 'la safata ha perdut el número');
    await pagina.evaluate(() => { document.querySelector('[data-anar="faristol"]').click(); document.querySelector('[data-sub="rot"]').click(); }); await pagina.waitForTimeout(200);   // a Inici ja no hi ha Tornar (ACT-901)
  } },
  { nom: 'icona de L\'Afinació (ACT-769): obre La Prestatgeria a L\'Afinació, també des de la safata', sintetic: true, async fes({ pagina, obreSafata }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="rot"]');
    await pagina.click('#btInici'); await pagina.click('#btAfinacio'); await pagina.waitForTimeout(200);   // obra VI: des del menú
    igual(await pagina.locator('#s-prestatgeria.activa #q-afi.activa').count(), 1, 'des del Faristol');
    await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await obreSafata();
    await pagina.click('#btInici'); await pagina.click('#btAfinacio'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#s-prestatgeria.activa #q-afi.activa').count(), 1, 'des de la safata');
  } },
  { nom: 'L\'Aparador (ACT-705): la pestanya del mig es diu L\'Aparador i té Artistes Preferents i Discos per escoltar', sintetic: true, async fes({ pagina }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="pref"]'); await pagina.waitForTimeout(150);
    igual((await pagina.locator('#tab-pref').innerText()).replace(/\s+/g, ' ').trim(), 'Aparador', 'el nom de la pestanya (sense article des dels retocs, ACT-895 e)');
    await pagina.click('[data-asub="pref"]');
    cal(await pagina.locator('#a-pref.activa #files [data-artista]').count() > 0, 'Artistes Preferents no ensenya els preferents');
    await pagina.click('[data-asub="esc"]'); await pagina.waitForTimeout(100);
    igual(await pagina.locator('#a-esc.activa').count(), 1, 'Discos per escoltar no s\'obre');
    cal(!(await pagina.locator('#files').isVisible()), 'a Discos per escoltar es veuen els preferents');
  } },
  { nom: 'L\'Aparador recorda la darrera subpantalla (ACT-706, tria-aparador), també després de recarregar', sintetic: true, async fes({ pagina }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]');
    await pagina.click('[data-sub="rot"]'); await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="pref"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#a-esc.activa').count(), 1, 'en tornar a L\'Aparador');
    igual(await pagina.evaluate(() => localStorage.getItem('tria-aparador')), 'esc', 'tria-aparador');
    await reobre(pagina); await pagina.click('[data-sub="pref"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#a-esc.activa').count(), 1, 'després de recarregar');
    await pagina.click('[data-asub="pref"]');
    igual(await pagina.evaluate(() => localStorage.getItem('tria-aparador')), 'pref', 'tria-aparador després de triar Artistes Preferents');
  } },
  { nom: 'tornar de la fitxa d\'un preferent (ACT-691): torna a la mateixa alçada, no a dalt', sintetic: true, async fes({ pagina }) {
    const mida = pagina.viewportSize(); await pagina.setViewportSize({ width: mida.width, height: 300 });
    try {
      await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="pref"]'); await pagina.waitForTimeout(150);
      const art = pagina.locator('#files [data-artista]').last(); await art.scrollIntoViewIfNeeded(); await pagina.waitForTimeout(150);
      const y = await pagina.evaluate(() => window.scrollY); cal(y > 30, `la llista no baixa prou per provar-ho (y = ${y})`);
      await art.click(); await pagina.waitForTimeout(250);
      igual(await pagina.locator('#s-artista.activa').count(), 1, 'no s\'obre la pantalla de l\'artista');
      await pagina.locator('#s-artista [data-tornar]').first().click(); await pagina.waitForTimeout(300);
      const y2 = await pagina.evaluate(() => window.scrollY);
      cal(Math.abs(y2 - y) <= 5, `l'alçada: era ${y}, és ${y2}`);
    } finally { await pagina.setViewportSize(mida); }
  } },
  { nom: 'tornar de la safata (ACT-691): la pantalla de sota, a la mateixa alçada', sintetic: true, async fes({ pagina, obreSafata }) {
    const mida = pagina.viewportSize(); await pagina.setViewportSize({ width: mida.width, height: 300 });
    try {
      await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(150);
      await pagina.locator('#arxiu [data-fitxa]').last().scrollIntoViewIfNeeded(); await pagina.waitForTimeout(150);
      const y = await pagina.evaluate(() => window.scrollY); cal(y > 30, `la llista no baixa prou per provar-ho (y = ${y})`);
      await obreSafata(); await pagina.click('[data-tornasafata]'); await pagina.waitForTimeout(300);
      const y2 = await pagina.evaluate(() => window.scrollY);
      cal(Math.abs(y2 - y) <= 5, `l'alçada: era ${y}, és ${y2}`);
    } finally { await pagina.setViewportSize(mida); }
  } },
  { nom: 'tornar d\'una fitxa a L\'Afinació (ACT-692 a): la llista es torna a pintar i queda a la mateixa alçada', sintetic: true, async fes({ pagina }) {
    const mida = pagina.viewportSize(); await pagina.setViewportSize({ width: mida.width, height: 300 });
    try {
      await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="afi"]').click()); await pagina.waitForTimeout(150);
      const files = pagina.locator('#afinacio [data-fitxa]'); const n = await files.count(); cal(n > 1, 'L\'Afinació té menys de dues files');
      await files.nth(n - 1).scrollIntoViewIfNeeded(); await pagina.waitForTimeout(150);
      const y = await pagina.evaluate(() => window.scrollY);
      await files.nth(n - 1).click(); await pagina.waitForTimeout(250); await pagina.click('[data-tornafull]');
      await pagina.evaluate(() => document.querySelector('[data-psub="afi"]').click()); await pagina.waitForTimeout(250);
      const y2 = await pagina.evaluate(() => window.scrollY);
      cal(Math.abs(y2 - y) <= 5, `l'alçada: era ${y}, és ${y2}`);
    } finally { await pagina.setViewportSize(mida); }
  } },
  { nom: 'obrir l\'app abans de 15 minuts (ACT-770): torna on era (tria-pantalla a localStorage, amb t); passats 15 minuts, a Discos en Rotació', sintetic: true, async fes({ pagina, ORIGEN }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="hist"]'); await pagina.waitForTimeout(200);
    await pagina.evaluate(() => { sessionStorage.clear(); document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event('pagehide')); });
    const p = await pagina.evaluate(() => JSON.parse(localStorage.getItem('tria-pantalla') || 'null'));
    igual(JSON.stringify([p?.sup, p?.sub]), '["faristol","hist"]', 'tria-pantalla a localStorage');
    const obre = async () => { const nova = await pagina.context().newPage();
      try { await nova.goto(ORIGEN + '/index.html'); await nova.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 }); await nova.waitForTimeout(400);
            return { hist: await nova.locator('#s-faristol.activa #p-hist.activa').count(), inici: await nova.locator('#s-inici.activa').count() }; }
      finally { await nova.close(); } };
    const a = await obre();
    igual(a.hist, 1, 'abans de 30 minuts (ACT-918; abans 15), a l\'Historial');
    await pagina.evaluate(() => { const p = JSON.parse(localStorage.getItem('tria-pantalla')); p.t = Date.now() - 31 * 60e3; localStorage.setItem('tria-pantalla', JSON.stringify(p)); });
    const b = await obre();
    igual(b.inici, 1, 'passats 30 minuts, a Inici (ACT-918; abans, Discos en Rotació)');
    await pagina.click('[data-sub="rot"]');
  } },

  // ───────── obra 3: les Piles (estructura 11) ─────────
  { bloc: 'obra 3: les Piles, tocar una entrada, la sortida i «Ja escoltats» (ACT-706, ACT-707, ACT-708, ACT-710 a ACT-714, ACT-720, ACT-744, ACT-773)' },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'estructura 11 (ACT-744, ACT-707): pila i pila_entrada amb data_sortida; Gimnàs, Avió/Tren/Bus i Cotxe amb els seus contextos; The Fat of the Land a Gimnàs, de text', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await esperaDesat(10000).catch(() => {});
    const ps = consulta('SELECT nom, contextos FROM pila ORDER BY posicio');
    igual(JSON.stringify(ps.map(p => [p.nom, JSON.parse(p.contextos)])), JSON.stringify([['Gimnàs', ['Gimnàs']], ['Avió/Tren/Bus', ['Avió / Tren / Bus']], ['Cotxe', ['Cotxe (sol)', 'Cotxe (acompanyat)']]]), 'les Piles i els contextos');
    cal(consulta('PRAGMA table_info(pila_entrada)').some(c => c.name === 'data_sortida'), 'falta Pila_entrada.data_sortida');
    const e = consulta("SELECT pila_id, album_id, data_sortida FROM pila_entrada WHERE titol = 'The Fat of the Land'");
    igual(JSON.stringify(e), JSON.stringify([{ pila_id: 1, album_id: null, data_sortida: null }]), 'la llavor a Gimnàs');
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#a-esc.activa #piles [data-pila]').count(), 3, 'les tres pestanyes de les Piles');
    cal((await pagina.locator('#piles').innerText()).includes('The Fat of the Land'), 'la llista de Gimnàs no ensenya The Fat of the Land');
  } },
  { nom: 'Afegeix (ACT-710, ACT-711, ACT-713): suggeriments mentre s\'escriu i triar-ne un la casa (album_id); un text que no és a l\'arxiu queda de text; un text sense dubte es casa; la més recent a dalt', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]'); await pagina.click('#piles [data-pila="1"]');
    await pagina.click('#piles [data-afegeixpila]'); await pagina.fill('#pilaTit', 'silent'); await pagina.waitForTimeout(150);
    const sug = pagina.locator('#pilaSug [data-afegeixalbum]');
    cal((await sug.allInnerTexts()).some(t => t.includes('In a Silent Way')), 'no surt el suggeriment In a Silent Way');
    await sug.filter({ hasText: 'In a Silent Way' }).first().click(); await esperaDesat();
    igual(JSON.stringify(consulta("SELECT album_id, artista FROM pila_entrada WHERE titol = 'In a Silent Way'")), JSON.stringify([{ album_id: 5, artista: 'Miles Davis' }]), 'el suggeriment, casat');
    await pagina.click('#piles [data-afegeixpila]'); await pagina.fill('#pilaArt', 'Massive Attack'); await pagina.fill('#pilaTit', 'Mezzanine'); await pagina.click('[data-afegeixtext]'); await esperaDesat();
    igual(JSON.stringify(consulta("SELECT album_id FROM pila_entrada WHERE titol = 'Mezzanine'")), JSON.stringify([{ album_id: null }]), 'el text, sense casar');
    await pagina.click('#piles [data-afegeixpila]'); await pagina.fill('#pilaArt', 'outkast'); await pagina.fill('#pilaTit', 'STANKONIA'); await pagina.click('[data-afegeixtext]'); await esperaDesat();
    igual(JSON.stringify(consulta("SELECT album_id, artista FROM pila_entrada WHERE titol = 'Stankonia'")), JSON.stringify([{ album_id: 7, artista: 'Outkast' }]), 'el text sense dubte, casat amb l\'àlbum');
    const titols = (await pagina.locator('#piles .pila-fila b').allInnerTexts()).map(t => t.trim());
    igual(JSON.stringify(titols), JSON.stringify(['Stankonia', 'Mezzanine', 'In a Silent Way', 'The Fat of the Land']), 'l\'ordre per data_alta, la més recent a dalt');
  } },
  { nom: 'tocar una entrada (ACT-712, ACT-714, ACT-720): una edició obre la fitxa; diverses, les edicions; de text, la fulla amb els canals i «Treu de la Pila»; el ▶ a part', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]'); await pagina.click('#piles [data-pila="1"]');
    const fila = t => pagina.locator('#piles .pila-fila').filter({ hasText: t }).first();
    igual(await fila('In a Silent Way').locator('a.play[href*="music.youtube.com"]').count(), 1, 'el ▶ d\'una casada amb una edició és el del seu canal');
    await fila('In a Silent Way').locator('[data-tocaentrada]').click(); await pagina.waitForTimeout(200);
    cal(await pagina.locator('#full.obert .fitxa-cap').count() === 1 && (await pagina.locator('#full h3').first().innerText()).includes('In a Silent Way'), 'no obre la fitxa d\'In a Silent Way');
    await pagina.click('#full [data-tornafull]'); await pagina.waitForTimeout(150);
    igual(await fila('Stankonia').locator('button.play[data-edicionspila]').count(), 1, 'el ▶ d\'una casada amb diverses edicions obre les edicions');
    await fila('Stankonia').locator('[data-tocaentrada]').click(); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#full.obert .pila-edicions .membre').count(), 2, 'les dues edicions de Stankonia');
    await pagina.click('#full [data-tornafull]'); await pagina.waitForTimeout(150);
    cal(await fila('Mezzanine').locator('a.play[href*="music.amazon.com"]').count() === 1, 'el ▶ d\'una de text sense artista a l\'arxiu ha de cercar a Amazon');
    await fila('Mezzanine').locator('[data-tocaentrada]').click(); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#full.obert a.bt[href*="music.youtube.com"]').count(), 1, 'la fulla de text porta els altres canals');
    await pagina.click('#full [data-treuentrada]'); await esperaDesat();
    igual(consulta("SELECT COUNT(*) AS n FROM pila_entrada WHERE titol = 'Mezzanine'")[0].n, 0, '«Treu de la Pila» esborra la fila');
  } },
  { nom: 'des de la fitxa (ACT-710, ACT-744): «Afegeix a una Pila» tria Cotxe, la fitxa diu «A la Pila Cotxe · Treu», i Treu esborra la fila sense passar per «Ja escoltats»', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="rot"]'); await pagina.waitForTimeout(150);
    await pagina.locator('#reixa .coberta[data-fitxa="1"]').click(); await pagina.waitForTimeout(200);
    await pagina.click('#full [data-afegeixapila="1"]'); await pagina.waitForTimeout(150);
    await pagina.click('#full [data-posaapila="3:1"]'); await esperaDesat(); await pagina.waitForTimeout(150);
    igual(JSON.stringify(consulta('SELECT pila_id, album_id, data_sortida FROM pila_entrada WHERE album_id = 1')), JSON.stringify([{ pila_id: 3, album_id: 1, data_sortida: null }]), 'la fila a Cotxe');
    cal(await pagina.locator('#full .fitxa-piles .a-pila[aria-label="A la Pila Cotxe"]').count() === 1 && (await pagina.locator('#full .fitxa-piles').innerText()).includes('Cotxe'), 'la fitxa no diu «Cotxe» a la fila de Piles');
    await pagina.click('#full .fitxa-piles [data-treuentrada]'); await esperaDesat();
    igual(consulta('SELECT COUNT(*) AS n FROM pila_entrada WHERE album_id = 1')[0].n, 0, 'Treu esborra la fila');
    await pagina.click('#full [data-tornafull]').catch(() => {});
  } },
  // ACT-1080 (obra XXII): els noms nous dels contextos.
  { nom: 'la sortida (ACT-707, ACT-708, ACT-744) i casar (ACT-711), a una base apart: el 75 % dels trossos del context; dos contextos de Cotxe sumen; abans de l\'alta no compta; el text sense parèntesis es casa amb el que ha sonat', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => {
      const P = await import('./js/piles.js?v=1'), { MIGRACIONS } = await import('./js/esquema.js?v=10');
      const SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f });
      const d = new SQL.Database(); MIGRACIONS.forEach((m, i) => { d.exec(m); d.exec(`PRAGMA user_version = ${i + 1}`); });
      d.run("INSERT INTO artista (id, nom_canonic) VALUES (1, 'Miles Davis'), (2, 'Keith Jarrett')");
      d.run("INSERT INTO album (id, titol, artista_id) VALUES (1, 'Kind of Blue', 1), (2, 'Agharta', 1), (3, 'Live (1975)', 2), (4, 'Live (1980)', 2), (5, 'Bitches Brew', 1)");
      d.run("INSERT INTO edicio (id, album_id, durada_total, rotacio_actual) VALUES (1, 1, 46, 0), (2, 1, 55, 0), (3, 2, 97, 0), (4, 3, 60, 0), (5, 4, 60, 0), (6, 5, 94, 0)");
      d.run('DELETE FROM pila_entrada');
      const alta = '2026-11-10T00:00:00.000Z', e = (id, pila, art, tit, alb, a = alta) => d.run('INSERT INTO pila_entrada (id, pila_id, artista, titol, album_id, data_alta) VALUES (?, ?, ?, ?, ?, ?)', [id, pila, art, tit, alb, a]);
      e(1, 1, 'Miles Davis', 'Kind of Blue', 1); e(2, 1, 'Miles Davis', 'Agharta', 2); e(3, 3, 'Miles Davis', 'Kind of Blue', 1);
      e(4, 2, 'keith jarrett', 'Live [remaster]', null); e(5, 1, 'Miles Davis', 'Bitches Brew', 5);
      let id = 0; const s = (ed, h, ctx, c, unio) => { id++; d.run('INSERT INTO escolta (id, edicio_id, data_hora, context, completitud, unio) VALUES (?, ?, ?, ?, ?, ?)', [id, ed, h, ctx, c, unio ?? null]); return id; };
      const u1 = s(2, '2026-11-11T18:00:00.000Z', 'Gimnàs', 0.5); d.run('UPDATE escolta SET unio = ? WHERE id = ?', [u1, u1]); s(2, '2026-11-14T18:00:00.000Z', 'Gimnàs', 0.3, u1);
      const u2 = s(3, '2026-11-11T19:00:00.000Z', 'Gimnàs', 0.5); d.run('UPDATE escolta SET unio = ? WHERE id = ?', [u2, u2]); s(3, '2026-11-11T21:00:00.000Z', 'Casa', 0.5, u2);
      const u3 = s(1, '2026-11-12T08:00:00.000Z', 'Cotxe (sol)', 0.4); d.run('UPDATE escolta SET unio = ? WHERE id = ?', [u3, u3]); s(1, '2026-11-12T17:00:00.000Z', 'Cotxe (acompanyat)', 0.4, u3);
      s(5, '2026-11-13T10:00:00.000Z', 'Avió / Tren / Bus', 0.9);
      s(6, '2026-11-09T18:00:00.000Z', 'Gimnàs', 1);
      const n = P.sortides(d);
      const fe = d.exec('SELECT id, album_id, data_sortida FROM pila_entrada ORDER BY id')[0].values;
      const casa1 = P.casaText(d, 'MILES DAVIS', 'kind of blue');
      d.run("INSERT INTO album (id, titol, artista_id) VALUES (6, 'Agharta', 1)");
      const casa2 = P.casaText(d, 'Miles Davis', 'Agharta');
      return { n, fe, casa1, casa2, cua: P.senseCua('Live (1975) [Remaster]') };
    });
    igual(r.n, 3, 'quantes surten');
    igual(JSON.stringify(r.fe), JSON.stringify([[1, 1, '2026-11-14T18:00:00.000Z'], [2, 2, null], [3, 1, '2026-11-12T17:00:00.000Z'], [4, 4, '2026-11-13T10:00:00.000Z'], [5, 5, null]]),
      'Pila_entrada.data_sortida i album_id (1: 0,5 + 0,3 al gimnàs; 2: mig a casa; 3: els dos de conduir; 4: Live (1980) casat; 5: abans de l\'alta)');
    igual(r.casa1, 1, 'un sol àlbum: es casa');
    igual(r.casa2, null, 'dos àlbums amb el mateix títol i artista: es queda de text');
    igual(r.cua, 'Live', 'el títol sense la cua de parèntesis i claudàtors');
  } },
  { nom: '«Ja escoltats» i «Torna a la Pila» (ACT-744): la sortida, al final de la Pila; tornar-la buida data_sortida, posa data_alta a avui i puja a dalt', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      await A.canvia(db => db.run("UPDATE pila_entrada SET data_sortida = '2026-11-15T10:00:00.000Z' WHERE titol = 'In a Silent Way'")); });
    await reobre(pagina); await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]'); await pagina.click('#piles [data-pila="1"]'); await pagina.waitForTimeout(150);
    cal(!(await pagina.locator('#piles .pila-fila').allInnerTexts()).some(t => t.includes('In a Silent Way')), 'una entrada que ha sortit encara es veu a la llista');
    await pagina.click('#piles [data-jaescoltats]'); await pagina.waitForTimeout(150);
    cal((await pagina.locator('#full.obert').innerText()).includes('In a Silent Way'), '«Ja escoltats» no l\'ensenya');
    const abans = consulta("SELECT data_alta FROM pila_entrada WHERE titol = 'In a Silent Way'")[0].data_alta;
    await pagina.click('#full [data-tornapila]'); await esperaDesat();
    const x = consulta("SELECT data_alta, data_sortida FROM pila_entrada WHERE titol = 'In a Silent Way'")[0];
    igual(x.data_sortida, null, 'data_sortida buida'); cal(x.data_alta > abans, `data_alta a avui: era ${abans}, és ${x.data_alta}`);
    igual((await pagina.locator('#piles .pila-fila b').first().innerText()).trim(), 'In a Silent Way', 'a dalt de tot');
  } },
  { nom: 'la darrera Pila (ACT-706, tria-pila): es recorda, també després de recarregar', sintetic: true, async fes({ pagina }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"faristol\"]').click()); await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]'); await pagina.click('#piles [data-pila="3"]'); await pagina.waitForTimeout(100);
    await reobre(pagina); await pagina.click('[data-sub="pref"]'); await pagina.click('[data-asub="esc"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#piles [data-pila="3"][aria-selected="true"]').count(), 1, 'Cotxe, després de recarregar');
    await pagina.click('#piles [data-pila="1"]');
  } },

  { nom: 'icona de Pila (ACT-773): a la portada de Discos en rotació, a l\'Historial i a La Prestatgeria quan l\'àlbum té una entrada casada sense data_sortida; una de text no en pinta', sintetic: true, async fes({ pagina, esperaDesat }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), P = await import('./js/piles.js?v=1'); await A.canvia(P.afegeix(1, null, null, 1)); });
    await esperaDesat(); await reobre(pagina); await pagina.click('[data-sub="rot"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#reixa .coberta[data-fitxa="1"] .ico-pila[data-icopila="Gimnàs"]').count(), 1, 'Angel\'s Flight a Discos en rotació');
    await pagina.click('[data-sub="hist"]'); await pagina.waitForTimeout(150);
    const files = await pagina.evaluate(() => [...document.querySelectorAll('#hist .hfila')].filter(f => f.querySelector('.hcap[data-fitxa]')).map(f => [f.querySelector('.hcap').dataset.fitxa, !!f.querySelector('.ico-pila')]));
    cal(files.some(([id]) => id === '1' || id === '5'), 'a l\'Historial no hi ha cap disc de les Piles per provar-ho: ' + JSON.stringify(files));
    cal(files.every(([id, ico]) => ico === (id === '1' || id === '5')), 'les icones de l\'Historial: ' + JSON.stringify(files));
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#arxiu [data-fitxa="1"] .ico-pila').count(), 1, 'Angel\'s Flight a La Prestatgeria');
    igual(JSON.stringify(await pagina.evaluate(() => [...document.querySelectorAll('#arxiu .ar-fila')].filter(b => b.querySelector('.ico-pila')).map(b => +b.dataset.fitxa).sort((a, b) => a - b))),
      '[1,5,7,8]', 'només les edicions dels àlbums casats (Angel\'s Flight, In a Silent Way i les dues de Stankonia), no The Fat of the Land');
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run('DELETE FROM pila_entrada WHERE album_id = 1')); });
    await esperaDesat(); await reobre(pagina); await pagina.click('[data-sub="rot"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#reixa .coberta[data-fitxa="1"] .ico-pila').count(), 0, 'sense la entrada, sense icona');
  } },

  { nom: 'icona de Pila de línia fina (ACT-797): figures en traç (manuella, avió, cotxe; una Pila nova, la inicial en un cercle), a dalt a l\'esquerra de la portada de Rotació i a l\'esquerra de la durada a les files', sintetic: true, async fes({ pagina, esperaDesat }) {
    const fig = await pagina.evaluate(async () => { const P = await import('./js/piles.js?v=1'); return ['Gimnàs', 'Avió/Tren/Bus', 'Cotxe', 'Lectura'].map(n => P.figura(n)); });
    fig.slice(0, 3).forEach((s, i) => cal(/^<svg[^>]*class="pf"/.test(s) && /stroke/.test(s) && !/[\u{1F300}-\u{1FAFF}✈]/u.test(s), 'la figura ' + i + ' no és de traç: ' + s.slice(0, 80)));
    cal(new Set(fig.slice(0, 3)).size === 3, 'les tres figures són iguals');
    cal(/<circle/.test(fig[3]) && />L</.test(fig[3]), 'una Pila nova, la inicial en un cercle: ' + fig[3].slice(0, 120));
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), P = await import('./js/piles.js?v=1'); await A.canvia(P.afegeix(1, null, null, 1)); });
    await esperaDesat(); await reobre(pagina); await pagina.click('[data-sub="rot"]'); await pagina.waitForTimeout(150);
    const cob = await pagina.evaluate(() => { const c = document.querySelector('#reixa .coberta[data-fitxa="1"]'), i = c?.querySelector('.ico-pila'); if (!i) return null;
      const a = c.getBoundingClientRect(), b = i.getBoundingClientRect(); return { esq: b.left - a.left, dalt: b.top - a.top, dreta: a.right - b.right, svg: !!i.querySelector('svg') }; });
    cal(cob && cob.svg, 'a la portada de Rotació, la icona en traç: ' + JSON.stringify(cob));
    cal(cob.esq < 16 && cob.dalt < 16 && cob.dreta > 40, 'a dalt a l\'esquerra de la portada: ' + JSON.stringify(cob));
    await pagina.click('[data-sub="hist"]'); await pagina.waitForTimeout(150);
    const hf = await pagina.evaluate(() => { const i = [...document.querySelectorAll('#hist .hfila')].map(f => f.querySelector('.hdreta .ico-pila')).find(Boolean); if (!i) return null;
      const d = i.nextElementSibling, a = i.getBoundingClientRect(), b = d?.getBoundingClientRect(); return { abans: d?.className, mig: b ? Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) : 99, dinsCob: !!i.closest('.hcob') }; });
    cal(hf && hf.abans === 'hdur' && hf.mig < 4 && !hf.dinsCob, 'a l\'Historial, just a l\'esquerra de la durada i a l\'alçada del text: ' + JSON.stringify(hf));
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('[data-rajola="tots"]'); await pagina.waitForTimeout(150);
    const pf = await pagina.evaluate(() => { const i = document.querySelector('#arxiu [data-fitxa="1"] .ico-pila'); if (!i) return null;
      const d = i.nextElementSibling, a = i.getBoundingClientRect(), b = d?.getBoundingClientRect(); return { abans: d?.className, mig: b ? Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) : 99, dinsCob: !!i.closest('.hcob') }; });
    cal(pf && pf.abans === 'm' && pf.mig < 4 && !pf.dinsCob, 'a La Prestatgeria, just a l\'esquerra de la durada: ' + JSON.stringify(pf));
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run('DELETE FROM pila_entrada WHERE album_id = 1')); });
    await esperaDesat();
  } },
  ...OBRA1,   // l'obra 1 (ACT-763 a ACT-768), en fitxer propi
  ...OBRA_A,   // l'obra A (ACT-812, ACT-813), en fitxer propi
  ...OBRA_B,   // l'obra B (ACT-814 3, ACT-817, ACT-818), en fitxer propi
  ...OBRA_C,   // l'obra C (ACT-809, ACT-810, ACT-814 4), en fitxer propi
  ...OBRA_E,   // l'obra E (ACT-815 6), en fitxer propi
  ...OBRA_F,   // l'obra F (retocs), en fitxer propi
  ...OBRA_D,   // l'obra D (ACT-815 5), en fitxer propi
  ...OBRA_H,   // l'obra H (ACT-787 a i b), en fitxer propi
  ...OBRA_G,   // l'obra G (Segells Preferents), en fitxer propi
  ...OBRA_I,   // l'obra I (ACT-836, estructura 13), en fitxer propi
  ...OBRA_II,  // l'obra II (ACT-839, ACT-840, ACT-841 4), en fitxer propi
  ...OBRA_III, // l'obra III (ACT-837, ACT-838, ACT-840 1, ACT-841), en fitxer propi
  ...OBRA_IV,  // l'obra IV (ACT-848, ACT-849), en fitxer propi
  ...OBRA_V,   // l'obra V (ACT-856 a, ACT-858 a ACT-860, ACT-885), en fitxer propi
  ...OBRA_VI,  // l'obra VI (ACT-880 a ACT-884, ACT-886 a ACT-888), en fitxer propi
  ...OBRA_VII, // l'obra VII (ACT-882, ACT-884 e i f, ACT-887 a, ACT-888), en fitxer propi
  ...RETOCS,   // els retocs del 28-11 (ACT-894 a ACT-898), en fitxer propi
  ...OBRA_CABINA,   // els retocs del 29-11: Inici amb fotos, La Cabina pantalla i obrir l'app (ACT-901 a ACT-919), en fitxer propi
  ...OBRA_VIII,     // l'obra VIII: la fitxa d'artista i de segell per a tots (ACT-884 c, ACT-887 b, ACT-888), en fitxer propi
  ...OBRA_VIIIb,    // l'obra VIII b: el proper en un sol lloc (ACT-912 a ACT-915, estructura 16), en fitxer propi
  ...OBRA_IX,      // l'obra IX: MusicBrainz i iTunes, el OPPO, la Info, «En Rotació» i la capçalera (v1.64), en fitxer propi
  ...OBRA_IXb,     // l'obra IX b: estructura 17, les pistes de cada Part, «Divideix en parts», Streaming i els membres (v1.64)
  ...OBRA_X,       // l'obra X: estructura 18, contextos de 14 dies, sense pregunta d'atenció, frases en català i la guarda (ACT-968 a ACT-972)
  ...OBRA_Xb,      // l'obra X b: el codi sense ús, «Divideix en parts» per pistes, la fila del segell i la casella Membres
  ...OBRA_XI,      // l'obra XI: la botonera «Si no trobes res», Historial i els dos pòdcasts (ACT-984)
  ...OBRA_XII,     // l'obra XII: portades per Bandcamp i iTunes (ACT-994) i la Info amb via exacta i comprovació (ACT-995 A)
  ...OBRA_XIII,    // l'obra XIII: «Cap d'aquests» a la Info (ACT-1001)
  ...OBRA_XIV,     // l'obra XIV: la Cara B (ACT-1049, ACT-1050)
  ...OBRA_XV,      // l'obra XV: filtre de temps, «Cap d'aquests», La Cabina i el pes (ACT-1046 a ACT-1048)
  ...OBRA_XVI,     // l'obra XVI: un sol abast del preferent i «Cap d'aquests» a la fila (ACT-1056 a ACT-1058)
  ...OBRA_XVI_B,   // l'obra XVI b: la pàgina de l'artista llegeix el proper per l'abast; un sol proper per Persona
  ...OBRA_XVII,     // l'obra XVII: un proper per àlies i els desplegables amb l'aspecte de l'app (ACT-1062, ACT-1063)
  ...OBRA_XVIII,    // l'obra XVIII: la Cara B amb totes les vies (ACT-1067)
  ...OBRA_XIX,    // l'obra XIX: les preguntes 8 i 9 a Discos en Rotació (ACT-1070)
  ...OBRA_XX,     // l'obra XX: la marca dins la portada i l'ordre dels contextos (ACT-1073)
  ...OBRA_XXI,    // l'obra XXI: la fulla de sortida, primer els tags i la nota al final (ACT-1077)
  ...OBRA_XXII,   // l'obra XXII: contextos en substantius, Llit, un sol llindar i la rotació d'un grup a l'Historial (ACT-1080 a ACT-1084)
  ...OBRA_XXIII,  // l'obra XXIII: la pregunta 15, els tags que un context exigeix, a la safata (ACT-1090)
  ...OBRA_XXIV,   // l'obra XXIV: d'un altre artista, a la fitxa i a la safata (ACT-1092)
  ...OBRA_XXV,    // l'obra XXV: les dues franges de preguntes, a la mateixa alçada (ACT-1098)
  ...OBRA_XXVI,   // l'obra XXVI: la pregunta 12, «Quina nota li poses?», a la safata (ACT-1101)
  ...AJUSTOS,   // els ajustos únics de després de la XXVI: Long Trax 2,5 (ACT-1103)
  ...OBRA_XXX,   // l'obra XXX: l'avís a dalt, les respostes de l'edició i els botons grans (ACT-1115)
  ...OBRA_XXXII,   // l'obra XXXII: una obra sola va sencera, la caixa de Gould i «El traiem?» (ACT-1121 a ACT-1127)
  ...OBRA_XXXI,   // l'obra XXXI: «Ignora», a sota del seu botó, i què s'ignora sempre (ACT-1117, ACT-1118)
  ...OBRA_XXIX,   // l'obra XXIX: el disc nou fora de les sessions, «Més», «Ignora» i el ▶ directe (ACT-1108 a ACT-1110)
  ...OBRA_XXVIII,   // l'obra XXVIII: la cara de la safata (ACT-1107)
  ...OBRA_XXVII,   // l'obra XXVII: les cançons que són d'un disc que ja tinc (ACT-1105)
  ...OBRA_XXXIII,   // l'obra XXXIII: la portada del disc viu d'una caixa, i «El proper de X» que es tanca (ACT-1133 a ACT-1135)
  ...OBRA_XXXIV,   // l'obra XXXIV: «Per Segell», a La Prestatgeria (ACT-1136)
  ...OBRA_XXXV,   // l'obra XXXV: la portada de la caixa, a La Prestatgeria (ACT-1139)
  ...OBRA_XXXVI,   // l'obra XXXVI: les portades tancades d'una caixa i «Posa'l en rotació» al Proper
  ...OBRA_XXXVII,   // l'obra XXXVII: els discos sense segell, a L'Afinació
  ...OBRA_XXXVIII,  // l'obra XXXVIII: Gould (79 a 81), els quatre botons del proper, els segells per l'àlbum i el seu desplegable
  ...OBRA_XXXIX,  // l'obra XXXIX: els segells proposats, amb un MusicBrainz que falla
  ...OBRA_XL,  // l'obra XL: la vista ampla del portàtil a Inici, la safata, la fitxa de l'artista i l'avís

  // ───────── el que no ha de passar mai ─────────
  { bloc: 'obra 4: Parsifal, les òperes per actes (ACT-777)' },
  { nom: 'actes (ACT-777): el número d\'acte es llegeix del nom de la pista, i «Act Naturally» no és cap acte', sintetic: true, async fes({ pagina }) {
    const r = await pagina.evaluate(async () => {
      const { numeroDActe } = await import('./js/actes.js?v=1');
      return ['Parsifal, WWV 111 / Act 1: Vorspiel', 'Parsifal: Akt II - Amfortas!', 'Erster Aufzug: Vorspiel', 'Dritter Aufzug: Karfreitagszauber',
        'Aufzug 3', 'Acte III, scène 1', 'Atto secondo: Ah!', '2. Akt: Szene', 'Act Naturally', 'Dog Act', 'Act 2', 'Interlude'].map(numeroDActe);
    });
    igual(JSON.stringify(r), JSON.stringify([1, 2, 1, 3, 3, 3, 2, 2, null, null, 2, null]), 'numeroDActe de cada nom de pista');
  } },
  { nom: 'actes (ACT-777): la pista d\'una caixa d\'òpera va a la part de l\'acte que diu el seu nom, no a la viva; en tornar a calcular, també', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata }) {
    const r0 = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21');
      return A.canvia(db => {
        db.run("INSERT INTO artista (id, nom_canonic) VALUES (940, 'Banc Wagner')");
        db.run("INSERT INTO album (id, titol, artista_id) VALUES (941, 'Banc Parsifal', 940)");
        db.run(`INSERT INTO edicio (id, album_id, durada_total, rotacio_actual, app_escolta, emparellaments, data_referencia_rotacio) VALUES (942, 941, 248, 1, 'amazon', ?, ?)`,
               [JSON.stringify(['Banc Parsifal (Live)']), new Date(Date.now() - 3 * 864e5).toISOString()]);
        db.run(`INSERT INTO part (id, edicio_id, numero, nom, durada, rotacio_actual) VALUES (951, 942, 1, 'Acte 1', 105, 1), (952, 942, 2, 'Acte 2', 65, 0), (953, 942, 3, 'Acte 3', 78, 0)`);
      });
    });
    cal(r0.desat, 'no s\'ha desat la caixa: ' + r0.motiu);
    const t = Date.now() - 16 * 3600e3, m = 60e3;
    const pista = (t, msid, nom, min) => ({ compte: 'crimsonnnnfeina', listened_at: Math.floor(t / 1000), recording_msid: msid,
      track_metadata: { artist_name: 'Banc Wagner', track_name: nom, release_name: 'Banc Parsifal (Live)', additional_info: { duration_ms: min * m } } });
    // l'acte 2 sona amb la part 1 viva: el nom de la pista mana
    lb.escoltes.push(pista(t, 'msid-banc-pa1', 'Banc Parsifal, WWV 111 / Act 2: Vorspiel', 10), pista(t + 10 * m, 'msid-banc-pa2', 'Zweiter Aufzug: Klingsor', 20));
    await obreSafata();
    await esperaALaPagina(pagina, async () => { const A = await import('./js/arxiu.js?v=21');
      return A.estat.db.exec("SELECT COUNT(*) FROM scrobble WHERE recording_msid LIKE 'msid-banc-pa%' AND escolta_id IS NOT NULL")[0].values[0][0] === 2; }, null, { msg: 'les dues pistes de Banc Parsifal no tenen escolta' });
    await pagina.waitForTimeout(1500); await esperaDesat();
    const partDe = msid => consulta(`SELECT e.part_id FROM scrobble s JOIN escolta e ON e.id = s.escolta_id WHERE s.recording_msid = '${msid}'`)[0]?.part_id;
    igual(partDe('msid-banc-pa1'), 952, 'Escolta.part_id de «Act 2» (la part 2, no la viva)');
    igual(partDe('msid-banc-pa2'), 952, 'Escolta.part_id de «Zweiter Aufzug» (la part 2)');
    const r = await pagina.evaluate(async () => {
      const A = await import('./js/arxiu.js?v=21'), E = await import('./js/escoltes.js?v=16');
      return A.canvia(db => { db.run("UPDATE escolta SET part_id = 951 WHERE id IN (SELECT escolta_id FROM scrobble WHERE recording_msid LIKE 'msid-banc-pa%')"); E.recalcula(db); });
    });
    cal(r.desat, 'no s\'ha desat el recàlcul: ' + r.motiu);
    igual(partDe('msid-banc-pa1'), 952, 'Escolta.part_id de «Act 2» després de tornar a calcular');
    await pagina.click('[data-tornasafata]').catch(() => {});
  } },
  // Reescrita a la regla nova (ACT-1124, decisió de Ricard del 30-12, que canvia l'ACT-777): l'òpera entra sencera, i els actes són trams.
  { nom: 'actes (ACT-1124): el disc nou d\'una òpera ensenya els seus actes com a trams, segons MusicBrainz, i en desar-lo entra sencer, sense parts', sintetic: true, async fes({ pagina, lb, consulta, esperaDesat, obreSafata, fonts }) {
    fonts.actiu = true;
    const tr = (title, min) => ({ title, length: min * 60e3 });
    fonts.mb.releases['mb-banc-parsifal'] = { title: 'Banc Parsifal Nou', media: [
      { tracks: [tr('Act 1: Vorspiel', 50), tr('Act 1: Titurel, der fromme Held', 55)] },
      { tracks: [tr('Act 2: Vorspiel', 30), tr('Act 2: Komm! Holder Knabe!', 35)] },
      { tracks: [tr('Act 3: Vorspiel', 40), tr('Act 3: Karfreitagszauber', 38)] }] };
    const t = Date.now() - 16 * 3600e3, m = 60e3, noms = ['Act 1: Vorspiel', 'Act 1: Titurel, der fromme Held', 'Act 2: Vorspiel', 'Act 2: Komm! Holder Knabe!', 'Act 3: Vorspiel', 'Act 3: Karfreitagszauber'];
    noms.forEach((nom, i) => lb.escoltes.push({ compte: 'crimsonnnnfeina', listened_at: Math.floor((t + i * 3 * m) / 1000), recording_msid: 'msid-banc-pn' + i,
      track_metadata: { artist_name: 'Banc Wagner Nou', track_name: nom, release_name: 'Banc Parsifal Nou', additional_info: { duration_ms: 3 * m },
        mbid_mapping: { release_mbid: 'mb-banc-parsifal' } } }));
    await obreSafata();
    const sel = '[data-nou="bancparsifalnou"]';
    await pagina.waitForSelector(sel + ' [data-sftrams]', { timeout: 15000 }).catch(() => {});
    const text = await pagina.locator(sel).innerText().catch(() => '');
    cal(/3 trams/.test(text) && /105/.test(text) && /65/.test(text) && /78/.test(text), 'la safata havia d\'ensenyar 3 trams (105′, 65′, 78′): ' + text.slice(0, 300));
    await pagina.click(sel + ' [data-sfnou$="|arxiu"]');
    await esperaDesat();
    const p = consulta(`SELECT e.trams, (SELECT COUNT(*) FROM part p WHERE p.edicio_id = e.id) AS parts FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Banc Parsifal Nou'`)[0];
    igual(p.trams, JSON.stringify([{ numero: 1, nom: 'Acte I', durada: 105 }, { numero: 2, nom: 'Acte II', durada: 65 }, { numero: 3, nom: 'Acte III', durada: 78 }]), 'Edició.trams de l\'òpera nova');
    igual(p.parts, 0, 'cap Part');
    igual(consulta(`SELECT e.durada_total FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.titol = 'Banc Parsifal Nou'`)[0]?.durada_total, 248, 'Edició.Durada_total de la caixa nova');
  } },
  // ───────── obra 5: la fitxa (ACT-771, ACT-772) ─────────
  { bloc: 'obra 5: la fitxa (ACT-771, ACT-772)' },
  { nom: 'fitxa (ACT-771): un disc d\'un preferent porta «Ves a l\'artista» i obre la seva pàgina, amb anterior i següent', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const id = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25');
      let r; await A.canvia(db => { r = D.posaEnRotacio({ art: 'Miles Davis', tit: 'Banc Nefertiti', min: 40, canal: 'youtube' })(db); }); return r.id; });
    await esperaDesat(); await reobre(pagina);
    const pid = consulta(`SELECT pr.id FROM preferent pr JOIN artista ar ON ar.id = pr.artista_id WHERE ar.nom_canonic = 'Miles Davis'`)[0]?.id;
    cal(pid, 'Miles Davis havia de ser preferent al sintètic');
    await pagina.locator(`[data-fitxa="${id}"]`).first().click(); await pagina.waitForSelector('#full.obert');
    igual(await pagina.locator('#full [data-triaseguent]').count(), 0, 'un preferent no porta «Tria el següent»');
    igual(await pagina.locator('#full [data-vesartista]').count(), 0, '«Ves a l\'artista» ja no hi és: el nom de l\'artista és la porta (obra VIII, ACT-887 b)');
    await pagina.click('#full .cap-art [data-fitxaartista]'); await pagina.waitForSelector('#s-artista.activa');
    const t = await pagina.locator('#s-artista').innerText();
    // Obra VIII b (ACT-912): ni anterior ni següent; el proper, a «El proper de X».
    cal(!t.includes('Disc anterior') && !t.includes('Disc següent'), 'la pàgina de l\'artista ja no porta anterior i següent: ' + JSON.stringify(t.slice(0, 300)));
    igual(await pagina.locator('#s-artista [data-properde]').count(), 1, 'la porta a «El proper de X»');
  } },
  // Obra VIII b (ACT-914, decisió de Ricard): desapareix la porta «Tria el proper de X» que feia preferent un no preferent, i
  // la pregunta d'anterior i següent en sortir (ACT-915). La comprovació que la provava es retira (ACT-924); el que la
  // substitueix (el proper d'un no preferent sense fer-lo preferent, i el bloc en sortir) és a proves/obraVIIIb.mjs.
  { nom: 'fitxa (ACT-772 a): «Com els altres de X» posa d\'un toc el gènere més repetit de l\'artista; amb empat no surt', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const ids = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), F = await import('./js/afinacio.js?v=4');
      const o = {};
      await A.canvia(db => {
        const fes = (art, tit, g) => { const r = D.posaEnRotacio({ art, tit, min: 40, canal: 'youtube' })(db);
          const al = db.exec('SELECT album_id FROM edicio WHERE id = ' + r.id)[0].values[0][0];
          if (g) F.desaGenere(al, { generes: g, llenguatge: [], formacio: [], instrument: '', subgeneres: [] })(db); return r.id; };
        fes('Banc Garbarek', 'Banc G1', ['Jazz']); fes('Banc Garbarek', 'Banc G2', ['Jazz', 'Ambient']); fes('Banc Garbarek', 'Banc G3', ['Jazz', 'Ambient']);
        o.nou = fes('Banc Garbarek', 'Banc G4', null);
        fes('Banc Empat', 'Banc E1', ['Jazz']); fes('Banc Empat', 'Banc E2', ['Rock']); o.empat = fes('Banc Empat', 'Banc E3', null);
      });
      return o; });
    await esperaDesat(); await reobre(pagina);
    await pagina.locator(`[data-fitxa="${ids.empat}"]`).first().click(); await pagina.waitForSelector('#full.obert');
    await pagina.click('#full [data-generefitxa]'); await pagina.waitForSelector('#full .gen-branques');
    igual(await pagina.locator('#full [data-comaltres]').count(), 0, 'amb empat (Jazz 1, Rock 1) no surt la suggeriment');
    await pagina.click('[data-tornafull]').catch(() => {});
    await reobre(pagina);
    await pagina.locator(`[data-fitxa="${ids.nou}"]`).first().click(); await pagina.waitForSelector('#full.obert');
    await pagina.click('#full [data-generefitxa]'); await pagina.waitForSelector('#full .gen-branques');
    const t = await pagina.locator('#full [data-comaltres]').innerText().catch(() => '');
    cal(/Com els altres de Banc Garbarek/.test(t) && /Jazz · Ambient/.test(t), 'falta «Com els altres de Banc Garbarek» amb Jazz · Ambient: ' + JSON.stringify(t));
    await pagina.click('#full [data-comaltres]'); await esperaDesat();
    igual(consulta(`SELECT a.generes FROM album a JOIN edicio e ON e.album_id = a.id WHERE e.id = ${ids.nou}`)[0].generes, '["Jazz","Ambient"]', 'Àlbum.Gènere després de «Com els altres»');
    await pagina.click('[data-tornafull]').catch(() => {});
  } },
  { nom: 'fitxa (ACT-772): «Copia d\'un altre disc» ensenya què es copiarà, amb Amor, Acompanyat, Absorbeix i En directe desmarcats; el gènere substitueix i els subgèneres i els tags se sumen', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    const ids = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), D = await import('./js/dades.js?v=25'), F = await import('./js/afinacio.js?v=4');
      const o = {};
      await A.canvia(db => {
        const fes = (tit, g, s, tags) => { const r = D.posaEnRotacio({ art: 'Banc Coltrane', tit, min: 40, canal: 'youtube' })(db);
          const al = db.exec('SELECT album_id FROM edicio WHERE id = ' + r.id)[0].values[0][0];
          F.desaGenere(al, { generes: g, llenguatge: [], formacio: [], instrument: '', subgeneres: s })(db);
          db.run('UPDATE album SET tags = ? WHERE id = ?', [tags.length ? JSON.stringify(tags) : null, al]); return { ed: r.id, al }; };
        o.de = fes('Banc Origen', ['Jazz'], ['Modal'], ['Absorbeix', 'Apte per dormir', 'Apte per «Amor»', 'En directe', 'Apte per acompanyat', 'Instrumental / amb veu: instrumental']);
        o.a = fes('Banc Desti', ['Rock'], ['Hard Bop'], ['Acústic']);
      });
      return o; });
    await esperaDesat(); await reobre(pagina);
    await pagina.locator(`[data-fitxa="${ids.a.ed}"]`).first().click(); await pagina.waitForSelector('#full.obert');
    // Obra VII (ACT-887 a): cada fulla copia el seu; primer el gènere, des de la fulla del gènere, i després els tags, des de la seva.
    const marcat = async c => pagina.locator(`#full input[data-clau="${c}"]`).isChecked({ timeout: 1000 }).catch(() => 'no hi és');
    const triaOrigen = async () => { await pagina.waitForSelector(`#full [data-copiaorigen="${ids.de.al}"]`, { timeout: 5000 });
      await pagina.click(`#full [data-copiaorigen="${ids.de.al}"]`); await pagina.waitForSelector('#full [data-fescopia]'); };
    await pagina.click('#full [data-generefitxa]'); await pagina.click('#full [data-copiade]'); await triaOrigen();
    for (const c of ['genere', 'subgeneres']) igual(await marcat(c), true, `casella ${c}`);
    igual(await marcat('tag:Apte per dormir'), 'no hi és', 'des del gènere, cap tag');
    await pagina.click('#full [data-fescopia]'); await esperaDesat();
    await pagina.click('#full [data-tagsfitxa]'); await pagina.click('#full [data-copiade]'); await triaOrigen();
    for (const c of ['tag:Absorbeix', 'tag:Apte per «Amor»', 'tag:En directe', 'tag:Apte per acompanyat']) igual(await marcat(c), false, `casella ${c}`);
    for (const c of ['tag:Apte per dormir', 'veu:instrumental']) igual(await marcat(c), true, `casella ${c}`);
    igual(await marcat('genere'), 'no hi és', 'des dels tags, cap gènere');
    await pagina.click('#full [data-fescopia]'); await esperaDesat();
    const r = consulta(`SELECT generes, subgeneres, tags FROM album WHERE id = ${ids.a.al}`)[0];
    igual(r.generes, '["Jazz"]', 'Àlbum.Gènere (substitueix)');
    igual(r.subgeneres, '["Hard Bop","Modal"]', 'Àlbum.Subgèneres (se sumen)');
    const tg = JSON.parse(r.tags || '[]');
    cal(tg.includes('Acústic') && tg.includes('Apte per dormir') && tg.includes('Instrumental / amb veu: instrumental') && !tg.includes('Absorbeix') && !tg.includes('Apte per «Amor»') && !tg.includes('En directe') && !tg.includes('Apte per acompanyat'),
      'Àlbum.tags: s\'havien de sumar Apte per dormir i la veu, sense els quatre desmarcats: ' + r.tags);
  } },
  { bloc: 'obra 6: la Prestatgeria de rajoles i l\'ordre dels preferents (ACT-774, ACT-775)' },
  { nom: 'rajoles (ACT-774): Tots els discos obre les rajoles amb el buscador a dalt i el seu comptador, calculat dels camps; «Tots» obre la llista d\'abans', sintetic: true, async fes({ pagina, consulta }) {
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.waitForTimeout(250);
    const claus = await pagina.locator('#rajoles [data-rajola]').evaluateAll(bs => bs.map(b => b.dataset.rajola));
    // ACT-1136 (Ricard, 30-12): s'hi afegeix «Per Segell», darrere de Per canal.
    igual(JSON.stringify(claus), JSON.stringify(['tots', 'artista', 'album', 'genere', 'any', 'escoltes', 'durada', 'estrena', 'nota', 'canal', 'segell', 'atzar', 'dia']), 'les rajoles, en ordre');
    cal(await pagina.evaluate(() => { const c = document.getElementById('cercaArxiu'), r = document.getElementById('rajoles'); return !!c && !!r && (c.compareDocumentPosition(r) & 4) > 0; }), 'el buscador ha d\'anar a dalt de les rajoles');
    const compte = async k => (await pagina.locator(`#rajoles [data-rajola="${k}"] .rj-n`).innerText()).trim();
    const n = consulta('SELECT COUNT(*) AS n FROM edicio')[0].n;
    cal((await compte('tots')).startsWith(n + ' '), 'comptador de Tots (COUNT edicio = ' + n + '): ' + await compte('tots'));
    const nArt = consulta('SELECT COUNT(DISTINCT a.artista_id) AS n FROM edicio e JOIN album a ON a.id = e.album_id')[0].n;
    cal((await compte('artista')).startsWith(nArt + ' '), 'comptador de Per Artista (Artista amb discos = ' + nArt + '): ' + await compte('artista'));
    const nAny = consulta('SELECT COUNT(*) AS n FROM edicio e JOIN album a ON a.id = e.album_id WHERE a.any_original IS NOT NULL')[0].n;
    cal((await compte('any')).startsWith(nAny + ' '), 'comptador de Per Any (Àlbum.any_original = ' + nAny + '): ' + await compte('any'));
    const nCanal = consulta('SELECT COUNT(*) AS n FROM edicio WHERE app_escolta IS NOT NULL')[0].n;
    cal((await compte('canal')).startsWith(nCanal + ' '), 'comptador de Per canal (Edició.app_escolta = ' + nCanal + '): ' + await compte('canal'));
    cal(/des del \d\d?\/\d\d?\/\d{4}/.test(await compte('dia')), 'Tal dia com avui ha de dir des de quin dia compta: ' + await compte('dia'));
    igual(await pagina.locator('#arxiu .ar-fila').count(), 0, 'files a sota de les rajoles, sense haver-ne triat cap');
    await pagina.click('#rajoles [data-rajola="tots"]'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#arxiu .ar-fila').count(), n, 'la rajola Tots obre la llista d\'abans, una fila per Edició');
    await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.waitForTimeout(150);
    // ACT-1136: tretze, amb «Per Segell».
    igual(await pagina.locator('#rajoles [data-rajola]').count(), 13, 'tocar la pestanya torna a les rajoles');
  } },
  { nom: 'rajoles (ACT-774): Per Durada, les franges de Ricard (fins a 80′ sempre, per sobre només les que tenen discos), cada disc a la seva per Edició.Durada total', sintetic: true, async fes({ pagina, consulta }) {
    await pagina.click('#rajoles [data-rajola="durada"]'); await pagina.waitForTimeout(200);
    const caps = await pagina.locator('#arxiu .rj-cap').allInnerTexts();
    const durs = consulta('SELECT durada_total AS d FROM edicio').map(r => r.d), max = Math.max(...durs);
    const esperades = ['menys de 15′', '15-29′', '30-44′', '45-59′', '60-79′'];   // ACT-800 b: rètols sense solapar
    for (let de = 80; de < max + 1; de += 20) if (durs.some(d => d >= de && d < de + 20)) esperades.push(`${de}-${de + 19}′`);
    igual(JSON.stringify(caps.map(c => c.split(' · ')[0])), JSON.stringify(esperades), 'les franges');
    const files = await pagina.locator('#arxiu .ar-fila').evaluateAll(fs => fs.map(f => { let c = f.previousElementSibling; while (c && !c.classList.contains('rj-cap')) c = c.previousElementSibling; return [c?.textContent.split(' · ')[0], +f.querySelector('.m').textContent.replace('′', '')]; }));
    igual(files.length, durs.length, 'tots els discos, a alguna franja');
    const dins = (f, d) => f === 'menys de 15′' ? d < 15 : (([a, b]) => d >= a && d <= b)(f.replace('′', '').split('-').map(Number));
    const mal = files.filter(([f, d]) => !dins(f, d));
    cal(!mal.length, 'discos fora de la seva franja: ' + JSON.stringify(mal.slice(0, 3)));
    await pagina.click('[data-rajoles]'); await pagina.waitForTimeout(150);
  } },
  { nom: 'rajoles (ACT-774): Sense estrenar compta Edició.Estat d\'estrena; Per canal agrupa per Edició.App d\'escolta; Per Escoltes ordena per les escoltes que compten', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run("UPDATE edicio SET estat_estrena = 'Sense estrenar' WHERE id = 7")); });
    await esperaDesat(); await reobre(pagina);
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.waitForTimeout(200);
    const nSe = consulta("SELECT COUNT(*) AS n FROM edicio WHERE estat_estrena = 'Sense estrenar'")[0].n;
    cal((await pagina.locator('#rajoles [data-rajola="estrena"] .rj-n').innerText()).startsWith(nSe + ' '), 'comptador de Sense estrenar = ' + nSe);
    await pagina.click('#rajoles [data-rajola="estrena"]'); await pagina.waitForTimeout(150);
    igual(JSON.stringify(await pagina.locator('#arxiu .ar-fila').evaluateAll(fs => fs.map(f => +f.dataset.fitxa))), '[7]', 'Sense estrenar: només l\'edició 7');
    await pagina.click('[data-rajoles]'); await pagina.click('#rajoles [data-rajola="canal"]'); await pagina.waitForTimeout(150);
    const grups = await pagina.locator('#arxiu .ar-fila').evaluateAll(fs => fs.map(f => { let c = f.previousElementSibling; while (c && !c.classList.contains('rj-cap')) c = c.previousElementSibling; return [+f.dataset.fitxa, c?.dataset.canal]; }));
    const reals = Object.fromEntries(consulta('SELECT id, app_escolta FROM edicio WHERE app_escolta IS NOT NULL').map(r => [r.id, r.app_escolta]));
    igual(grups.length, Object.keys(reals).length, 'Per canal: els discos amb Edició.App d\'escolta');
    cal(grups.every(([id, c]) => reals[id] === c), 'Per canal: cada disc sota el seu canal: ' + JSON.stringify(grups.slice(0, 4)));
    await pagina.click('[data-rajoles]'); await pagina.click('#rajoles [data-rajola="escoltes"]'); await pagina.waitForTimeout(150);
    const ids = await pagina.locator('#arxiu .ar-fila').evaluateAll(fs => fs.map(f => +f.dataset.fitxa));
    const nE = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'), F = await import('./js/afinacio.js?v=4'); return [...F.escoltesPerEdicio(A.estat.db)]; });
    const m = new Map(nE); const ns = ids.map(id => m.get(id) || 0);
    igual(ids.length, nE.filter(([, n]) => n > 0).length, 'Per Escoltes: els discos amb alguna escolta que compta');
    cal(ns.every((x, i) => !i || ns[i - 1] >= x), 'Per Escoltes: de més a menys escoltes: ' + JSON.stringify(ns.slice(0, 8)));
    await pagina.click('[data-rajoles]');
  } },
  { nom: 'rajoles (ACT-774): Tal dia com avui, les escoltes d\'aquest dia i mes d\'anys anteriors (Escolta.data_hora)', sintetic: true, async fes({ pagina, esperaDesat }) {
    const r = await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      const d = new Date(); d.setFullYear(d.getFullYear() - 1); d.setHours(12, 0, 0, 0);
      await A.canvia(db => db.run("INSERT INTO escolta (edicio_id, data_hora, completitud, compte) VALUES (7, ?, 1, 'crimsonnnnfeina')", [d.toISOString()]));
      return d.getFullYear(); });
    await esperaDesat(); await reobre(pagina);
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.waitForTimeout(200);
    cal((await pagina.locator('#rajoles [data-rajola="dia"] .rj-n').innerText()).startsWith('1 '), 'comptador de Tal dia com avui: ' + await pagina.locator('#rajoles [data-rajola="dia"] .rj-n').innerText());
    await pagina.click('#rajoles [data-rajola="dia"]'); await pagina.waitForTimeout(150);
    igual(JSON.stringify(await pagina.locator('#arxiu .rj-cap').allInnerTexts()), JSON.stringify([String(r)]), 'Tal dia com avui: l\'any de l\'escolta');
    igual(JSON.stringify(await pagina.locator('#arxiu .ar-fila').evaluateAll(fs => fs.map(f => +f.dataset.fitxa))), '[7]', 'Tal dia com avui: el disc');
    await pagina.click('[data-rajoles]');
  } },
  { nom: 'preferents (ACT-775): el selector d\'ordre es queda posat (A-Z, Inclusió per preferent.id, Darrera escolta per Escolta.data_hora) i només s\'arrossega en Manual', sintetic: true, async fes({ pagina, consulta, tornaFaristol }) {
    await tornaFaristol('pref'); await pagina.click('[data-asub="pref"]'); await pagina.waitForTimeout(150);
    const noms = () => pagina.locator('#files .fila .nom').allInnerTexts();
    igual(await pagina.locator('#ordrePref').inputValue(), 'manual', 'l\'ordre per defecte');
    const manual = consulta('SELECT ar.nom_canonic AS n FROM preferent p JOIN artista ar ON ar.id = p.artista_id ORDER BY p.ordre, p.id').map(r => r.n);
    igual(JSON.stringify(await noms()), JSON.stringify(manual), 'Manual: preferent.ordre');
    await pagina.selectOption('#ordrePref', 'az'); await pagina.waitForTimeout(150);
    const az = [...manual].sort((a, b) => a.localeCompare(b, 'ca', { sensitivity: 'base' }));
    igual(JSON.stringify(await noms()), JSON.stringify(az), 'A-Z: Artista.nom_canonic');
    cal(await pagina.locator('#btOrdena').isHidden(), 'fora de Manual no s\'ha de poder ordenar a mà');
    await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 }); await pagina.waitForTimeout(300);
    await tornaFaristol('pref'); await pagina.click('[data-asub="pref"]'); await pagina.waitForTimeout(150);
    igual(await pagina.locator('#ordrePref').inputValue(), 'az', 'l\'ordre es queda posat en tornar a obrir');
    igual(JSON.stringify(await noms()), JSON.stringify(az), 'A-Z després de tornar a obrir');
    await pagina.selectOption('#ordrePref', 'inclusio-desc'); await pagina.waitForTimeout(150);
    igual(JSON.stringify(await noms()), JSON.stringify(consulta('SELECT ar.nom_canonic AS n FROM preferent p JOIN artista ar ON ar.id = p.artista_id ORDER BY p.id DESC').map(r => r.n)), 'Inclusió ↓: preferent.id, el darrer primer');
    await pagina.selectOption('#ordrePref', 'escolta'); await pagina.waitForTimeout(150);
    const ult = consulta(`SELECT ar.nom_canonic AS n, (SELECT MAX(s.data_hora) FROM escolta s JOIN edicio e ON e.id = s.edicio_id JOIN album a ON a.id = e.album_id WHERE a.artista_id = ar.id) AS d
                          FROM preferent p JOIN artista ar ON ar.id = p.artista_id`);
    const ns = await noms(), ds = ns.map(n => ult.find(u => u.n === n)?.d || '');
    cal(ds.every((d, i) => !i || !d || (ds[i - 1] && ds[i - 1] >= d)), 'Darrera escolta: de la més recent a la més antiga, i els que no han sonat al final: ' + JSON.stringify(ns.map((n, i) => n + ' ' + ds[i])));
    await pagina.selectOption('#ordrePref', 'manual'); await pagina.waitForTimeout(150);
    cal(await pagina.locator('#btOrdena').isVisible(), 'en Manual torna «Ordena la llista»');
  } },
  { nom: 'rajoles (ACT-800 a, ACT-801): ordre ascendent o descendent a cada rajola, que el mòbil recorda per a cada una; A l\'atzar no en té', sintetic: true, async fes({ pagina, esperaDesat }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      await A.canvia(db => { const ids = db.exec('SELECT id FROM album ORDER BY id')[0].values.map(r => r[0]); ids.forEach((id, i) => db.run('UPDATE album SET any_original = ? WHERE id = ?', [1970 + i * 3, id])); }); });
    await esperaDesat(); await reobre(pagina);
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('#rajoles [data-rajola="any"]'); await pagina.waitForTimeout(200);
    const anys = () => pagina.locator('#arxiu .rj-cap').evaluateAll(hs => hs.map(h => +h.textContent.split(' ')[0]));
    const a1 = await anys(); cal(a1.length > 2 && a1.every((x, i) => !i || a1[i - 1] < x), 'Per Any, ascendent per defecte: ' + a1);
    cal(await pagina.locator('#rajolaCap .ordre-rj').count() === 1, 'a la capçalera de la rajola, el botó d\'ordre');
    await pagina.click('#rajolaCap .ordre-rj'); await pagina.waitForTimeout(150);
    const a2 = await anys(); igual(JSON.stringify(a2), JSON.stringify([...a1].reverse()), 'descendent: els anys a l\'inrevés');
    await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 }); await pagina.waitForTimeout(300);
    if (!(await pagina.locator('#arxiu .rj-cap').count())) { await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('#rajoles [data-rajola="any"]'); await pagina.waitForTimeout(200); }
    igual(JSON.stringify(await anys()), JSON.stringify(a2), 'el mòbil recorda el descendent de Per Any');
    await pagina.click('[data-rajoles]'); await pagina.click('#rajoles [data-rajola="durada"]'); await pagina.waitForTimeout(200);
    const d1 = await pagina.locator('#arxiu .rj-cap').evaluateAll(hs => hs.map(h => h.textContent.split(' · ')[0]));
    igual(d1[0], 'menys de 15′', 'Per Durada segueix ascendent: cada rajola té el seu ordre');
    await pagina.click('#rajolaCap .ordre-rj'); await pagina.waitForTimeout(150);
    const ms = await pagina.locator('#arxiu .ar-fila .m').evaluateAll(xs => xs.map(x => +x.textContent.replace('′', '')));
    cal(ms.every((x, i) => !i || ms[i - 1] >= x), 'Per Durada descendent: del més llarg al més curt, també dins de cada franja: ' + ms);
    await pagina.click('#rajolaCap .ordre-rj'); await pagina.click('[data-rajoles]'); await pagina.click('#rajoles [data-rajola="atzar"]'); await pagina.waitForTimeout(200);
    igual(await pagina.locator('#rajolaCap .ordre-rj').count(), 0, 'A l\'atzar no té ordre');
    await pagina.click('[data-rajoles]'); await pagina.click('#rajoles [data-rajola="any"]'); await pagina.click('#rajolaCap .ordre-rj'); await pagina.click('[data-rajoles]');
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run('UPDATE album SET any_original = NULL')); });
    await esperaDesat();
  } },
  { nom: 'rajoles (ACT-801): Per Gènere, cada disc sota totes les seves rames (Àlbum.Gènere): primer on és la principal, després de «També» on és secundària; capçalera «Rama N · +M»', sintetic: true, async fes({ pagina, consulta, esperaDesat }) {
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21');
      await A.canvia(db => { const ids = db.exec('SELECT id FROM album ORDER BY id')[0].values.map(r => r[0]);
        ids.forEach((id, i) => db.run('UPDATE album SET generes = ? WHERE id = ?', [JSON.stringify(i === 0 ? ['Ambient', 'Jazz'] : i === 1 ? ['Jazz', 'Ambient', 'Electrònica'] : [i % 2 ? 'Ambient' : 'Jazz']), id])); }); });
    await esperaDesat(); await reobre(pagina);
    await pagina.evaluate(() => document.querySelector('[data-anar=\"prestatgeria\"]').click()); await pagina.evaluate(() => document.querySelector('[data-psub="tots"]').click()); await pagina.click('#rajoles [data-rajola="genere"]'); await pagina.waitForTimeout(200);
    const eds = consulta('SELECT e.id, a.generes FROM edicio e JOIN album a ON a.id = e.album_id').map(r => ({ id: r.id, g: JSON.parse(r.generes || '[]') }));
    const seccio = await pagina.evaluate(() => { const out = {}; let cur = null, tram = 'p';
      for (const el of document.querySelector('#arxiu').children) {
        if (el.classList.contains('rj-cap')) { cur = el.textContent.trim(); out[cur] = { p: [], t: [] }; tram = 'p'; }
        else if (el.classList.contains('rj-tambe')) tram = 't';
        else if (el.dataset.fitxa && cur) out[cur][tram].push(+el.dataset.fitxa);
      } return out; });
    for (const g of ['Ambient', 'Jazz', 'Electrònica']) {
      const p = eds.filter(e => e.g[0] === g).map(e => e.id).sort((a, b) => a - b), t = eds.filter(e => e.g.slice(1).includes(g)).map(e => e.id).sort((a, b) => a - b);
      const cap = `${g} ${p.length}${t.length ? ' · +' + t.length : ''}`, s = seccio[cap];
      cal(!!s, 'la capçalera «' + cap + '»: ' + Object.keys(seccio).join(' | '));
      igual(JSON.stringify([...s.p].sort((a, b) => a - b)), JSON.stringify(p), g + ': els de rama principal, a dalt');
      igual(JSON.stringify([...s.t].sort((a, b) => a - b)), JSON.stringify(t), g + ': després de «També», els de rama secundària');
    }
    cal((await pagina.locator('#rajoles, #rajolaCap').count()) > 0, 'la pantalla de rajoles hi és');
    await pagina.click('[data-rajoles]'); await pagina.waitForTimeout(100);
    const n = eds.filter(e => e.g.length).length;
    cal((await pagina.locator('#rajoles [data-rajola="genere"] .rj-n').innerText()).startsWith(n + ' '), 'el comptador de la rajola, discos amb gènere (cada un un cop)');
    await pagina.evaluate(async () => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run('UPDATE album SET generes = NULL')); });
    await esperaDesat();
  } },
  { nom: 'preferents (ACT-800): Darrera escolta compta també els discos de la Persona compartida (Artista.Persona)', sintetic: true, async fes({ pagina, consulta, esperaDesat, tornaFaristol }) {
    const prefs = consulta('SELECT p.id, p.artista_id AS a, ar.nom_canonic AS n FROM preferent p JOIN artista ar ON ar.id = p.artista_id ORDER BY p.ordre, p.id');
    const darrera = consulta('SELECT a.artista_id AS a FROM escolta s JOIN edicio e ON e.id = s.edicio_id JOIN album a ON a.id = e.album_id ORDER BY s.data_hora DESC LIMIT 1')[0].a;
    const l = [...prefs].reverse().find(p => p.a !== darrera); cal(!!l, 'cal un preferent que no sigui l\'artista de la darrera escolta');
    const abans = consulta(`SELECT id, persona FROM artista WHERE id IN (${l.a}, ${darrera})`);
    await pagina.evaluate(async ([x, y]) => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => db.run('UPDATE artista SET persona = ? WHERE id IN (?, ?)', ['Persona Prova ACT-800', x, y])); }, [l.a, darrera]);
    await esperaDesat(); await reobre(pagina);
    await tornaFaristol('pref'); await pagina.click('[data-asub="pref"]'); await pagina.selectOption('#ordrePref', 'escolta'); await pagina.waitForTimeout(150);
    const ns = await pagina.locator('#files .fila .nom').allInnerTexts(), q = prefs.find(p => p.a === darrera);
    cal(ns[0] === l.n || (q && ns[0] === q.n && ns[1] === l.n), 'el preferent de la Persona compartida, amb la darrera escolta de l\'altra fitxa, va a dalt: ' + ns.join(', '));
    await pagina.selectOption('#ordrePref', 'manual');
    await pagina.evaluate(async ab => { const A = await import('./js/arxiu.js?v=21'); await A.canvia(db => ab.forEach(r => db.run('UPDATE artista SET persona = ? WHERE id = ?', [r.persona, r.id]))); }, abans);
    await esperaDesat();
  } },
  { bloc: 'el que no ha de passar mai', guarda: true },
  { nom: 'cap petició no surt a internet', async fes({ fugides }) {
    const fora = fugides.filter(h => !/musicbrainz|coverartarchive|wikipedia|wikimedia|wikidata|bandcamp|itunes|mzstatic|bcbits/.test(h));   // itunes: obra IX (ACT-941 3); mzstatic i bcbits, les imatges d'iTunes i Bandcamp: obra XII (ACT-994)
    cal(!fora.length, 'han intentat sortir: ' + [...new Set(fora)].join(', '));
  } },
  { nom: 'cap error a la consola de la pàgina', async fes({ errors }) {
    cal(!errors.length, errors.slice(0, 3).join(' | '));
  } },
  { nom: 'l\'arxiu del Drive acaba sencer i sense res pendent de desar', async fes({ consulta, pagina, esperaDesat }) {
    await esperaDesat(10000).catch(() => {});
    igual(consulta('PRAGMA integrity_check')[0].integrity_check, 'ok', 'integritat');
    cal(!(await pagina.locator('#desat.visible').count()), 'queda «sense desar»');
  } }
];
