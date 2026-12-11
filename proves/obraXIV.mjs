// Les comprovacions de l'obra XIV — la Cara B (ACT-1049, ACT-1050). Fitxer propi (ACT-756).
// Camps: cap de l'arxiu de l'app (la Cara B no el toca, ACT-1049 2). Es miren els dos fitxers del Drive: el full de casos
// «tria-discos-cara-b» (l'escriu la tasca) i «tria-discos-cara-b-respostes.txt» (l'escriu l'app).
const cal = (cond, msg) => { if (!cond) throw new Error(msg); };
const igual = (a, b, msg) => cal(a === b, `${msg}: s'esperava ${JSON.stringify(b)} i hi ha ${JSON.stringify(a)}`);
const espera = async (cond, msg, max = 10000) => { const t = Date.now(); while (!(await cond())) { if (Date.now() - t > max) throw new Error(msg); await new Promise(r => setTimeout(r, 150)); } };
const troba = (drive, nom) => [...drive.fitxers.values()].find(f => f.name === nom && !f.trashed);
const aInici = async pagina => {
  await pagina.reload(); await pagina.waitForSelector('#btInici:not([hidden]), #s-inici.activa', { timeout: 10000 });
  await pagina.waitForFunction(() => !document.body.classList.contains('desconnectat'), null, { timeout: 8000 });
  await pagina.evaluate(() => { if (document.querySelector('#full.obert')) document.querySelector('#fons')?.click(); if (!document.querySelector('#s-inici.activa')) document.querySelector('#btInici')?.click(); });
  await pagina.waitForSelector('#s-inici.activa', { timeout: 10000 });
};
// Tres casos com els escriuria la tasca, desordenats; un amb comes i cometes dins del text.
const CASOS = 'cas,seccio,ordena,clau,disc,dubte,via,tipus,opcions\n'
  + 'C3,Clàssica,Haydn,E-1335,"Joseph Haydn — Symphonies Nos. 88, 92-99 & 104 — George Szell","La contraportada diu 4:23:54 i Discogs suma 265:54","Mira el Total Time de la contraportada",durada,\n'
  + 'C2,Moderna,Zappa,E-900,"Frank Zappa — Hot Rats","És un sol disc o la caja ""deluxe""?",Mira el llom,tria,1 disc / 2 discos / 3 discos\n'
  + 'C1,Moderna,Anderson,E-365,"Jon Anderson — Olias","Lomo leído a medias",Mira el llom,confirma,\n';

export const OBRA_XIV = [
  { bloc: 'obra XIV: la Cara B (ACT-1049, ACT-1050)' },
  { nom: 'Cara B (ACT-1049 2): l\'app crea al Drive el full de casos (full de Google) i el fitxer de respostes; sense casos, el botó d\'Inici no surt', sintetic: true, async fes({ pagina, drive }) {
    await aInici(pagina);
    await espera(() => troba(drive, 'tria-discos-cara-b') && troba(drive, 'tria-discos-cara-b-respostes.txt'), 'no s\'han creat els fitxers de la Cara B: ' + [...drive.fitxers.values()].map(f => f.name).join(', '), 12000);
    igual(troba(drive, 'tria-discos-cara-b').mimeType, 'application/vnd.google-apps.spreadsheet', 'el tipus del full de casos');
    cal(troba(drive, 'tria-discos-cara-b').bytes.toString('utf8').startsWith('cas,seccio,ordena,clau,disc,dubte,via,tipus,opcions'), 'la capçalera del full de casos');
    cal(await pagina.locator('#btCaraB').isHidden(), 'el botó de la Cara B surt sense cap cas');
  } },
  { nom: 'Cara B (ACT-1049 1, 3): amb casos al full, el botó surt amb el número de pendents, i la pantalla s\'obre al primer en ordre (moderna per artista, després clàssica per compositor)', sintetic: true, async fes({ pagina, drive }) {
    troba(drive, 'tria-discos-cara-b').bytes = Buffer.from(CASOS);
    await aInici(pagina);
    await pagina.waitForSelector('#btCaraB:not([hidden])', { timeout: 12000 });
    igual((await pagina.locator('#btCaraB .cb-num').innerText()).trim(), '3', 'el número del botó');
    await pagina.click('#btCaraB');
    await pagina.waitForSelector('#full.obert.complet .cb', { timeout: 5000 });
    cal((await pagina.locator('#full .cb-disc').innerText()).includes('Jon Anderson'), 'no s\'obre al primer cas (Anderson): ' + await pagina.locator('#full .cb-disc').innerText());
    cal((await pagina.locator('#full .cb-comp').innerText()).includes('1 / 3'), 'el comptador: ' + await pagina.locator('#full .cb-comp').innerText());
    await pagina.click('#full [data-cb="seg"]');
    cal((await pagina.locator('#full .cb-disc').innerText()).includes('Hot Rats'), 'el segon ha de ser Zappa');
    igual(await pagina.locator('#full [data-cb="tria"]').count(), 3, 'els botons de triar del cas de Zappa');
    await pagina.click('#full [data-cb="seg"]');
    cal((await pagina.locator('#full .cb-disc').innerText()).includes('Szell'), 'el tercer ha de ser el Haydn, amb les comes senceres: ' + await pagina.locator('#full .cb-disc').innerText());
    cal(await pagina.locator('#full #cbResposta').count(), 'el cas de durada no té casella');
  } },
  { nom: 'Cara B (ACT-1049 4, ACT-1050 1): contestar, «No el trobo» i deixar en blanc; les respostes arriben al fitxer del Drive, el blanc continua pendent i torna el primer', sintetic: true, async fes({ pagina, drive }) {
    troba(drive, 'tria-discos-cara-b').bytes = Buffer.from(CASOS);
    await aInici(pagina);
    await pagina.waitForSelector('#btCaraB:not([hidden])', { timeout: 12000 });
    await pagina.click('#btCaraB');
    await pagina.waitForSelector('#full .cb', { timeout: 5000 });
    // C1 (confirma): Sí, amb comentari
    await pagina.click('#full [data-cb="tria"][data-cbv="Sí"]');
    await pagina.fill('#cbComentari', 'llegit | bé');
    await pagina.click('#full [data-cb="seg"]');
    // C2 (tria): No el trobo
    await pagina.click('#full [data-cb="notrobo"]');
    // C3 (durada): en blanc
    cal((await pagina.locator('#full .cb-disc').innerText()).includes('Szell'), 'després de «No el trobo» ha de passar al següent');
    await pagina.click('#full [data-cb="seg"]');
    const fitxer = () => troba(drive, 'tria-discos-cara-b-respostes.txt')?.bytes.toString('utf8') || '';
    // ACT-1067 (9), reescrita a la regla nova (ACT-1065 1): la resposta porta la via amb el seu nom, «confirma=Sí».
    await espera(() => /^C1 \| respost \| confirma=Sí \| llegit bé \|/m.test(fitxer()) && /^C2 \| no-el-trobo \|/m.test(fitxer()), 'les respostes no han arribat al Drive: ' + JSON.stringify(fitxer()), 12000);
    cal(!/^C3 /m.test(fitxer()), 'el cas en blanc no ha d\'anar al fitxer');
    await pagina.locator('#fons').click({ position: { x: 5, y: 5 } }).catch(() => {});
    await aInici(pagina);
    await pagina.waitForSelector('#btCaraB:not([hidden])', { timeout: 12000 });
    igual((await pagina.locator('#btCaraB .cb-num').innerText()).trim(), '1', 'el número de pendents després de contestar');
    await pagina.click('#btCaraB');
    await pagina.waitForSelector('#full .cb', { timeout: 5000 });
    cal((await pagina.locator('#full .cb-disc').innerText()).includes('Szell'), 'en tornar ha de començar pel primer pendent (el Haydn)');
  } },
  { nom: 'Cara B (ACT-1049 4): una foto es redueix, puja a la carpeta «Cara B» del Drive i la resposta en porta el nom', sintetic: true, async fes({ pagina, drive }) {
    troba(drive, 'tria-discos-cara-b').bytes = Buffer.from(CASOS);
    await aInici(pagina);
    await pagina.waitForSelector('#btCaraB:not([hidden])', { timeout: 12000 });
    await pagina.click('#btCaraB');
    await pagina.waitForSelector('#full .cb', { timeout: 5000 });
    cal((await pagina.locator('#full .cb-disc').innerText()).includes('Szell'), 'el bloc ve de contestar C1 i C2: s\'ha d\'obrir al Haydn (C3)');
    const b64 = await pagina.evaluate(() => { const c = document.createElement('canvas'); c.width = 2000; c.height = 1500; const x = c.getContext('2d'); x.fillStyle = '#a33'; x.fillRect(0, 0, 2000, 1500); return c.toDataURL('image/jpeg', 0.9).split(',')[1]; });
    await pagina.setInputFiles('#cbFoto', { name: 'revers.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(b64, 'base64') });
    await pagina.waitForFunction(() => /a punt/.test(document.querySelector('#cbFotoEstat')?.textContent || ''), null, { timeout: 5000 });
    await pagina.click('#full [data-cb="seg"]');
    const foto = () => [...drive.fitxers.values()].find(f => f.mimeType === 'image/jpeg' && f.name.startsWith('cara-b · C3'));
    await espera(() => foto(), 'la foto no ha pujat al Drive', 12000);
    const carpeta = drive.fitxers.get(foto().parents[0]);
    igual(carpeta?.name, 'Cara B', 'la carpeta de la foto');
    const fitxer = () => troba(drive, 'tria-discos-cara-b-respostes.txt')?.bytes.toString('utf8') || '';
    await espera(() => fitxer().includes(foto().name), 'la resposta no porta el nom de la foto: ' + JSON.stringify(fitxer()), 12000);
    cal(foto().bytes.length < 400000, 'la foto no s\'ha reduït: ' + foto().bytes.length + ' bytes');
  } },
];
