// Les comprovacions de l'obra XVIII — la Cara B amb totes les vies (ACT-1067). Fitxer propi (ACT-756).
// Camps: cap de l'arxiu de l'app. Es mira el fitxer de respostes «tria-discos-cara-b-respostes.txt» que escriu l'app:
// cas | estat | resposta | comentari | foto | data, amb la resposta per vies, «confirma=… ; tria=… ; codi=… ; durada=…».
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const espera = async (cond, msg, max = 10000) => { const t = Date.now(); while (!(await cond())) { if (Date.now() - t > max) throw new Error(msg); await new Promise(r => setTimeout(r, 150)); } };
const troba = (drive, nom) => [...drive.fitxers.values()].find(f => f.name === nom && !f.trashed);
const fitxerDe = drive => () => troba(drive, 'tria-discos-cara-b-respostes.txt')?.bytes.toString('utf8') || '';
const aInici = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); if (!document.querySelector('#s-inici.activa')) document.querySelector('#btInici')?.click(); });
  await pagina.waitForSelector('#s-inici.activa', { timeout: 10000 });
};
// Quatre casos com els escriuria la tasca del 17/12 (ACT-1067 6: la pista de on mirar, dins del dubte; via, buida).
const CASOS = 'cas,seccio,ordena,clau,disc,dubte,via,tipus,opcions\n'
  + 'M1,Moderna,Burros,E-1,"Los Burros — recopilació","Dos àlbums en un CD? Mira la contraportada.",,confirma,\n'
  + 'M2,Moderna,Camel,E-2,"Camel — Mirage","Quina edició? El segell surt al llom.",,tria,Deram 1974 / Decca 1989 / 2002 amb extres\n'
  + 'M3,Moderna,Camarón,E-3,"Camarón — La leyenda del tiempo","Falta la durada: mira el revers.",,durada,\n'
  + 'C1,Clàssica,Bach,E-4,"Bach — Suites franceses — Gould","Quants discos té la caixa?",,text,\n';
const obre = async (pagina, drive) => {
  troba(drive, 'tria-discos-cara-b').bytes = Buffer.from(CASOS);
  await aInici(pagina);
  await pagina.waitForSelector('#btCaraB:not([hidden])', { timeout: 12000 });
  await pagina.click('#btCaraB');
  await pagina.waitForSelector('#full.obert .cb', { timeout: 5000 });
};
const jpeg = pagina => pagina.evaluate(() => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const x = c.getContext('2d');
  x.fillStyle = '#3a6'; x.fillRect(0, 0, 1600, 1200); return c.toDataURL('image/jpeg', 0.9).split(',')[1]; });

export const OBRA_XVIII = [
  { bloc: 'obra XVIII: la Cara B amb totes les vies (ACT-1067)' },
  { nom: 'Cara B (ACT-1067 1, 2, 9): a un cas «confirma» hi ha també codi i durada a un toc; tot arriba al fitxer per vies, i el text lliure al comentari', sintetic: true, async fes({ pagina, drive }) {
    await obre(pagina, drive);
    cal((await pagina.locator('#full .cb-disc').innerText()).includes('Los Burros'), 'el primer cas ha de ser Los Burros');
    igual(await pagina.locator('#full [data-cb="obre"]').count(), 2, 'els botons «＋ Codi de barres» i «＋ Durada»');
    await pagina.click('#full [data-cb="tria"][data-cbv="Sí"]');
    await pagina.click('#full [data-cb="obre"][data-cbv="codi"]');
    await pagina.fill('#cbCodi', '5013929101234');
    await pagina.click('#full [data-cb="obre"][data-cbv="durada"]');
    await pagina.fill('#cbDurada', '41:12');
    await pagina.fill('#cbComentari', 'dues llistes al revers');
    cal(await pagina.locator('#full [data-cb="tria"][data-cbv="Sí"].triat').count(), 'obrir una via no ha d\'esborrar el «Sí» triat');
    await pagina.click('#full [data-cb="seg"]');
    await espera(() => /^M1 \| respost \| confirma=Sí ; codi=5013929101234 ; durada=41:12 \| dues llistes al revers \|/m.test(fitxerDe(drive)()),
      'la resposta per vies no ha arribat al Drive: ' + JSON.stringify(fitxerDe(drive)()), 12000);
  } },
  { nom: 'Cara B (ACT-1067 6, 7): sense la caixa de la via més ràpida, la duda a 19 px i «No el trobo» petit; el darrer cas diu «Acaba ✓»', sintetic: true, async fes({ pagina, drive }) {
    await obre(pagina, drive);
    igual(await pagina.locator('#full .cb-via').count(), 0, 'la caixa «La via més ràpida»');
    igual(await pagina.locator('#full .cb-dubte').evaluate(e => getComputedStyle(e).fontSize), '19px', 'la mida de la lletra de la duda');
    const nt = await pagina.locator('#full [data-cb="notrobo"]').boundingBox(), ample = await pagina.locator('#full .cb').boundingBox();
    cal(nt && nt.width < ample.width * 0.6, `«No el trobo» ha de ser petit: ${nt?.width} de ${ample.width}`);
    for (let i = 0; i < 6 && !(await pagina.locator('#full .cb-disc').innerText()).includes('Bach'); i++) await pagina.click('#full [data-cb="seg"]');
    cal((await pagina.locator('#full .cb-disc').innerText()).includes('Bach'), 'no s\'arriba al darrer cas');
    igual((await pagina.locator('#full [data-cb="seg"]').innerText()).trim(), 'Acaba ✓', 'el botó del darrer cas');
    igual(await pagina.locator('#full [data-cb="obre"]').count(), 2, 'un cas «text» també té codi i durada a un toc');
  } },
  { nom: 'Cara B (ACT-1067 4): el dictat, en castellà, escriu al text lliure', sintetic: true, async fes({ pagina, drive }) {
    await obre(pagina, drive);
    await pagina.evaluate(() => {
      window.__dictat = {};
      window.SpeechRecognition = class { start() { window.__dictat.lang = this.lang;
        setTimeout(() => this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: 'son dos discos' }], { isFinal: true })] }), 50); }
        stop() { this.onend?.(); } };
    });
    igual(await pagina.locator('#full .cb-ll').count(), 0, 'el selector d\'idioma');
    await pagina.fill('#cbComentari', 'revers:');
    await pagina.click('#full [data-cb="veu"]');
    await pagina.waitForFunction(() => /dos discos/.test(document.querySelector('#cbComentari')?.value || ''), null, { timeout: 5000 });
    igual(await pagina.evaluate(() => window.__dictat.lang), 'es-ES', 'l\'idioma del dictat');
    igual(await pagina.inputValue('#cbComentari'), 'revers: son dos discos', 'el dictat s\'afegeix al que ja hi havia');
  } },
  { nom: 'Cara B (ACT-1067 3, 9): una foto sola compta com a contestat; la ✕ la treu abans de desar i el cas continua pendent', sintetic: true, async fes({ pagina, drive }) {
    await obre(pagina, drive);
    const b64 = await jpeg(pagina);
    // M1 ja és contestat (la primera comprovació): s'obre a M3 (Camarón va abans que Camel). M3: la foto i la ✕ → en blanc, no va al fitxer
    cal((await pagina.locator('#full .cb-disc').innerText()).includes('Camarón'), 'ha d\'obrir al primer pendent, M3');
    await pagina.setInputFiles('#cbFoto', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(b64, 'base64') });
    await pagina.waitForSelector('#full .cb-mini img', { timeout: 5000 });
    await pagina.click('#full [data-cb="treufoto"]');
    igual(await pagina.locator('#full .cb-mini').count(), 0, 'la miniatura després de la ✕');
    await pagina.click('#full [data-cb="seg"]');
    // M2: només la foto
    await pagina.setInputFiles('#cbFoto', { name: 'b.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(b64, 'base64') });
    await pagina.waitForSelector('#full .cb-mini img', { timeout: 5000 });
    await pagina.click('#full [data-cb="seg"]');
    await espera(() => /^M2 \| respost \|  \|  \| cara-b · M2 /m.test(fitxerDe(drive)()), 'la foto sola no compta com a contestat: ' + JSON.stringify(fitxerDe(drive)()), 15000);
    cal(!/^M3 /m.test(fitxerDe(drive)()), 'el cas amb la foto treta no ha d\'anar al fitxer');
  } },
];
