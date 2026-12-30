// L'arxiu: un sol fitxer SQLite al Drive de Ricard (§3.5), amb una còpia de treball al navegador.
// La veritat viu al Drive. El navegador només guarda la còpia de treball i els canvis encara no pujats.
// Regles que aquest fitxer fa complir:
//  · H-04: mai es llisten fitxers sense excloure la paperera, i entre homònims mana el més recent.
//  · Mai es crea un arxiu buit si no es troba: s'atura i ofereix recuperar-lo (§3.5, v1.35).
//  · «Pendent de desar» fins que la data de modificació del fitxer al Drive canvia (§3.5, v1.35).
//  · Comprovació d'integritat en obrir (§3.5).

import { MIGRACIONS, TAULES } from './esquema.js?v=10';

export const CLIENT_ID = '918975060033-hs8so80pee5mjlrlpeu9gnleuoqjib3a.apps.googleusercontent.com';
const ABAST = 'https://www.googleapis.com/auth/drive.file';
// PROVISIONAL fins que Ricard en decideixi el nom: és una constant que ja no es pot canviar
// sense perdre de vista l'arxiu, perquè la màquina el troba pel nom (H-04).
export const NOM_CARPETA = 'La Meva Discoteca';
export const NOM_ARXIU = 'la-meva-discoteca.sqlite';
export const SQLITE_MIME = 'application/x-sqlite3';
export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const DRIVE = 'https://www.googleapis.com/drive/v3/files';
const PUJADA = 'https://www.googleapis.com/upload/drive/v3/files';

// ───────── permís ─────────
let testimoni = null, caducitat = 0, client = null;
// El permís es guarda en aquest mòbil fins que caduca (v1.46, ACT-522): quan Android recarrega l'app, o en lliscar per
// actualitzar, la franja magenta no torna mentre el permís sigui vigent. Google el dona per una hora i no s'allarga.
// No surt del mòbil i només obre els fitxers que ha creat la màquina (drive.file).
const PERMIS = 'tria-permis';
try { const p = JSON.parse(localStorage.getItem(PERMIS) || 'null'); if (p?.t && p.c > Date.now() + 60_000) { testimoni = p.t; caducitat = p.c; } } catch {}
export function permis({ silenci = false } = {}) {
  if (testimoni && Date.now() < caducitat - 60_000) return Promise.resolve(testimoni);
  return new Promise((resol, rebutja) => {
    if (!window.google?.accounts?.oauth2) return rebutja(new Error('El component d\'inici de sessió de Google no s\'ha carregat.'));
    // El compte de l'última vegada (tram 3): amb la pista, Google no pregunta quin compte i la finestra es tanca sola.
    let pista = ''; try { pista = localStorage.getItem('tria-compte') || ''; } catch {}
    client = client || google.accounts.oauth2.initTokenClient({ client_id: CLIENT_ID, scope: ABAST, callback: () => {}, ...(pista ? { hint: pista } : {}) });
    client.callback = r => {
      if (r.error) return rebutja(new Error('Permís de Google: ' + r.error));
      testimoni = r.access_token; caducitat = Date.now() + r.expires_in * 1000; resol(testimoni);
      try { localStorage.setItem(PERMIS, JSON.stringify({ t: testimoni, c: caducitat })); } catch {}
      recordaCompte();
    };
    client.error_callback = e => rebutja(new Error('Permís de Google: ' + (e?.type || 'cancel·lat')));
    // Sense «prompt», Google enseña sempre el selector de comptes encara que tingui la pista (prova del 29-10: dos tocs).
    // Amb prompt buit i la pista, entra directament amb el compte de l'última vegada. Sense pista, com abans.
    client.requestAccessToken({ prompt: (silenci || pista) ? '' : undefined });
  });
}
export const tePermis = () => !!testimoni && Date.now() < caducitat - 60_000;
// Un permís que Google ja no accepta (revocat, o caducat abans d'hora): s'oblida, i el proper toc en demana un de nou.
export function oblidaPermis() { testimoni = null; caducitat = 0; try { localStorage.removeItem(PERMIS); } catch {} }
// Desa el correu del compte al navegador (no surt d'aquest mòbil) per fer-lo servir de pista la propera vegada.
async function recordaCompte() {
  try {
    const r = await fetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)', { headers: { Authorization: 'Bearer ' + testimoni } });
    const c = (await r.json())?.user?.emailAddress; if (c) localStorage.setItem('tria-compte', c);
  } catch {}
}

async function g(url, opcions = {}) {
  const t = await permis({ silenci: true });
  const r = await fetch(url, { ...opcions, headers: { Authorization: 'Bearer ' + t, ...(opcions.headers || {}) } });
  if (r.status === 401) oblidaPermis();
  if (!r.ok) throw new Error(`Drive ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r;
}
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

// H-04: sempre excloent la paperera, el més recent primer.
async function buscar(nom, { paperera = false, pare = null, mime = null } = {}) {
  let q = `name = '${esc(nom)}' and trashed = ${paperera}`;
  if (pare) q += ` and '${pare}' in parents`;
  if (mime) q += ` and mimeType = '${mime}'`;
  const r = await g(`${DRIVE}?q=${encodeURIComponent(q)}&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,size,parents)&pageSize=20`);
  return (await r.json()).files || [];
}
async function metadades(id) {
  return (await g(`${DRIVE}/${id}?fields=id,name,modifiedTime,size,trashed`)).json();
}
async function baixa(id) {
  return new Uint8Array(await (await g(`${DRIVE}/${id}?alt=media`)).arrayBuffer());
}
async function creaFitxer(nom, mime, pares, cos, propietats = null) {
  const V = 'tria-discos-' + Math.random().toString(36).slice(2);
  const meta = { name: nom, mimeType: mime, ...(pares ? { parents: pares } : {}), ...(propietats ? { appProperties: propietats } : {}) };
  const parts = ['\r\n--' + V + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta)];
  // El tipus del cos és el del cos, no el del fitxer que en surt (12-11): el full de codis de la bústia és un full de
  // Google que es crea pujant un CSV, i el Drive rebutja un cos que es presenta amb un tipus de Google (400). Fins ara
  // s'hi posava el tipus de destí: el full no s'havia creat mai, la bústia fallava en silenci i la tasca de nit no
  // trobava res. La sonda del 14-10 (prova-bustia.html) ho feia bé; en portar-ho aquí es va perdre.
  const tipusCos = (cos instanceof Blob && cos.type) || mime;
  if (cos) parts.push('\r\n--' + V + '\r\nContent-Type: ' + tipusCos + '\r\n\r\n', cos);
  parts.push('\r\n--' + V + '--');
  const r = await g(`${PUJADA}?uploadType=multipart&fields=id,name,modifiedTime`, {
    method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + V }, body: new Blob(parts) });
  return r.json();
}
async function sobreescriu(id, bytes) {
  const r = await g(`${PUJADA}/${id}?uploadType=media&fields=id,modifiedTime`, {
    method: 'PATCH', headers: { 'Content-Type': SQLITE_MIME }, body: bytes });
  return r.json();
}
async function treuDeLaPaperera(id) {
  await g(`${DRIVE}/${id}?fields=id`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: false }) });
}

// ───────── còpia de treball al navegador (IndexedDB) ─────────
// Pot no estar disponible (finestra privada, dades esborrades): la màquina funciona igual, només sense còpia local.
const BD = 'tria-discos', MAGATZEM = 'treball';
function idb() {
  return new Promise((resol, rebutja) => {
    try {
      const o = indexedDB.open(BD, 1);
      o.onupgradeneeded = () => o.result.createObjectStore(MAGATZEM);
      o.onsuccess = () => resol(o.result); o.onerror = () => rebutja(o.error);
    } catch (e) { rebutja(e); }
  });
}
async function local(op, valor) {
  try {
    const bd = await idb();
    return await new Promise((resol, rebutja) => {
      const tx = bd.transaction(MAGATZEM, op === 'get' ? 'readonly' : 'readwrite');
      const st = tx.objectStore(MAGATZEM);
      const rq = op === 'get' ? st.get('arxiu') : op === 'put' ? st.put(valor, 'arxiu') : st.delete('arxiu');
      rq.onsuccess = () => resol(rq.result); rq.onerror = () => rebutja(rq.error);
    });
  } catch { return null; }
}

// ───────── SQLite ─────────
let SQL = null;
async function motor() {
  if (!SQL) {
    SQL = await initSqlJs({ locateFile: f => 'vendor/sqljs/' + f });
    // Obra XXXII: export() tanca i torna a obrir l'arxiu, i total_changes() torna a 0. Els memo de dades.js i escoltes.js podien donar per bona
    // una lectura d'abans quan el compte coincidia (un artista acabat de crear que no es trobava). «canvis» suma els d'abans de cada
    // export: el compte no torna enrere, i un export sense canvis no fa oblidar res (Tots els discos no es torna a llegir a cada desat).
    const surt = SQL.Database.prototype.export;
    SQL.Database.prototype.export = function () { this.canvis = (this.canvis || 0) + this.exec('SELECT total_changes()')[0].values[0][0]; return surt.call(this); };
  }
  return SQL;
}
function migra(db) {
  const v = db.exec('PRAGMA user_version')[0].values[0][0];
  for (let i = v; i < MIGRACIONS.length; i++) {
    db.exec('BEGIN'); db.exec(MIGRACIONS[i]); db.exec(`PRAGMA user_version = ${i + 1}`); db.exec('COMMIT');
  }
  return MIGRACIONS.length - v; // quantes s'han aplicat
}
// Abans que una estructura nova toqui l'arxiu del Drive, se'n desa una còpia tal com era, al costat de l'original.
// Es mira la versió dels bytes del Drive: si ja és l'última, no cal. Si la còpia falla, no es puja res (es torna a provar).
async function copiaAbansDeMigrar(bytes, carpetaId) {
  const t = new SQL.Database(bytes);
  const v = t.exec('PRAGMA user_version')[0].values[0][0]; t.close();
  if (v >= MIGRACIONS.length) return false;
  const nom = `${NOM_ARXIU} · abans de l'estructura ${MIGRACIONS.length} ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`;
  await creaFitxer(nom, SQLITE_MIME, carpetaId ? [carpetaId] : null, bytes);
  return true;
}
// La guarda contra versions velles (obra X, ACT-970). Cas del 2-12: el mòbil amb l'obra IX va obrir un arxiu que un altre
// dispositiu ja havia passat a l'estructura 17, va veure la marca 9 i no la seva i ho va tornar a calcular tot amb la regla
// vella (CALCUL 8). Ara, si l'arxiu és d'una estructura (PRAGMA user_version) o d'un càlcul (meta calcul-escoltes) més nous
// que els d'aquest codi, no s'obre: ni es recalcula ni es puja res, i la pantalla demana tancar i tornar a obrir l'app.
// CONSEQÜÈNCIES DITES: sense xarxa i amb una versió vella no s'anota res fins a tenir xarxa; només protegeix des d'aquesta
// versió. CALCUL el posa faristol.js (posaCalculDelCodi): arxiu.js no importa escoltes.js.
let calculDelCodi = Infinity;
export const posaCalculDelCodi = c => { calculDelCodi = Number(c); };
export function massaNou(db) {
  const v = db.exec('PRAGMA user_version')[0].values[0][0];
  if (v > MIGRACIONS.length) return `l'arxiu és de l'estructura ${v} i aquesta versió de l'app arriba a la ${MIGRACIONS.length}`;
  let m = null; try { m = db.exec("SELECT valor FROM meta WHERE clau = 'calcul-escoltes'")[0]?.values[0][0] ?? null; } catch {}
  const c = m == null ? NaN : Number(String(m).split('·').pop());
  if (c > calculDelCodi) return `l'arxiu té el càlcul ${c} i aquesta versió de l'app fa el ${calculDelCodi}`;
  return null;
}
// En trobar-lo, l'arxiu que hi havia obert es tanca: cap lectura automàtica ni cap toc pot escriure-hi ni pujar-lo.
function bloqueja(detall) {
  if (estat.db) { try { estat.db.close(); } catch {} }
  Object.assign(estat, { db: null, pendent: false, manual: false });
  return { cas: 'versio-nova', detall };
}
function versioNova(bytes) {
  const t = new SQL.Database(bytes);
  try { return massaNou(t); } finally { t.close(); }
}
function integritat(db) {
  try { return db.exec('PRAGMA integrity_check')[0].values[0][0]; } catch (e) { return String(e.message || e); }
}

// ───────── l'estat de l'arxiu obert ─────────
export const estat = {
  db: null, fitxerId: null, carpetaId: null,
  base: null,          // modifiedTime del Drive sobre el qual es treballa
  pendent: false,      // hi ha canvis que no han arribat al Drive
  manual: false,       // entre els pendents n'hi ha algun de Ricard (no només lectures automàtiques)
  origen: null         // 'drive' | 'local'
};
// Mentre s'obre l'arxiu (connectar), els desats automàtics esperen: si no, el reintent i la connexió pujarien alhora
// i el segon prendria per conflicte la data que acaba de posar el primer (fallada ACT-494).
let obrint = false;

async function desaLocal() {
  const bytes = estat.db.export(); pes.mida = bytes.length;
  await local('put', { bytes, fitxerId: estat.fitxerId, carpetaId: estat.carpetaId,
                       base: estat.base, pendent: estat.pendent, manual: estat.manual, desat: new Date().toISOString() });
}

// ───────── el ritme dels desats i el pes a la vista (ACT-750, 14-11) ─────────
// Ricard: «Yo solo quiero que la app se mantenga siempre agil y rapida, ahora y dentro de 10 y 20 años» (ACT-747).
// (a) Els tocs de Ricard pugen al Drive després de 2 s de calma: cinc tocs seguits, una pujada. Les lectures automàtiques
// (ListenBrainz, la sonda, la bústia) es desen al mòbil i pugen amb el rellotge de 30 s o en sortir de l'app. Si el mòbil
// s'apaga abans, el canvi és a la còpia del mòbil i puja en obrir. El banc fa servir un ritme curt (tria-banc-ritme a la
// memòria del navegador); una comprovació prova el de veritat.
export const RITME = (() => { const r = { calma: 2000, rellotge: 30000 };
  try { Object.assign(r, JSON.parse(localStorage.getItem('tria-banc-ritme') || '{}')); } catch {} return r; })();
// (c1) El pes de l'arxiu i el que va trigar l'última pujada, per a La Cabina: avisa en taronja i en vermell, sense frenar
// res. L'última pujada es recorda en aquest mòbil. Des de l'obra III (ACT-840 1), recalibrats a l'arxiu principal, ara que
// les pistes de més de 12 mesos van als fitxers d'any: taronja a 15 MB i vermell a 25 (abans 8 i 15). L'esperat amb la
// col·lecció física, uns 9 MB. SÍMPTOMA: si el taronja s'encén el primer any, es refan els comptes.
export const PES_TARONJA = 15e6, PES_VERMELL = 25e6;
export const pes = { mida: null, pujada: (() => { try { return JSON.parse(localStorage.getItem('tria-darrera-pujada') || 'null'); } catch { return null; } })() };

// Resultat d'obrir: { cas: 'obert' } o un cas que demana decisió de Ricard.
export async function obre() {
  await motor();
  await cua;                      // primer, que acabi el desat que hi hagi en marxa (ACT-494)
  obrint = true;
  try { return await obreAra(); } finally { obrint = false; }
}
// Una còpia antiga, d'abans que existís la marca, es tracta com si tingués canvis de Ricard: el cas prudent.
const teCanvisDeRicard = c => c.manual !== false;
async function obreAra() {
  const copia = await local('get');

  // Sense xarxa o sense permís: es treballa amb la còpia del navegador, si n'hi ha.
  let enLinia = navigator.onLine;
  if (enLinia) { try { await permis({ silenci: true }); } catch { enLinia = false; } }
  if (!enLinia) {
    if (!copia) return { cas: 'sense-res', detall: 'Sense connexió i sense còpia en aquest navegador.' };
    const nova = versioNova(copia.bytes); if (nova) return bloqueja(nova);   // ACT-970
    obreBytes(copia.bytes); Object.assign(estat, { fitxerId: copia.fitxerId, carpetaId: copia.carpetaId, base: copia.base, pendent: copia.pendent, manual: teCanvisDeRicard(copia) && copia.pendent, origen: 'local' });
    return { cas: 'obert', fora: true };
  }

  const trobats = await buscar(NOM_ARXIU, { mime: SQLITE_MIME });
  if (trobats.length) {
    const f = trobats[0];
    const avis = trobats.length > 1 ? `Hi ha ${trobats.length} fitxers amb el nom de l'arxiu; s'obre el més recent (H-04).` : null;
    // ACT-970: abans de tocar res, ni el camí de la còpia pendent ni el del conflicte («Mana aquest mòbil» la trepitjaria).
    const bytes = await baixa(f.id);
    const nova = versioNova(bytes) || (copia?.bytes ? versioNova(copia.bytes) : null); if (nova) return bloqueja(nova);
    if (copia?.pendent && copia.fitxerId === f.id) {
      if (copia.base === f.modifiedTime) {           // els canvis locals parteixen de la versió que hi ha al Drive
        await copiaAbansDeMigrar(bytes, copia.carpetaId || f.parents?.[0]);
        obreBytes(copia.bytes); Object.assign(estat, { fitxerId: f.id, carpetaId: copia.carpetaId, base: f.modifiedTime, pendent: true, manual: teCanvisDeRicard(copia), origen: 'local' });
        const r = await desaAra({ intern: true });   // i es pugen ara mateix: no s'esperen a un altre canvi
        return { cas: 'obert', avis, desat: r };
      }
      // El Drive ha canviat des d'un altre lloc i aquí hi ha canvis sense pujar. Si només són lectures automàtiques
      // (ListenBrainz, la sonda, la bústia, una estructura nova), no és un conflicte: es tornen a fer sobre la versió
      // del Drive, que és el que passarà sol després de connectar (fallada ACT-492). Només els canvis de Ricard pregunten.
      if (teCanvisDeRicard(copia)) return { cas: 'conflicte', drive: f, copia };
    }
    await copiaAbansDeMigrar(bytes, f.parents?.[0]);
    obreBytes(bytes);
    const ok = integritat(estat.db);
    if (ok !== 'ok') return { cas: 'malmes', detall: ok, fitxer: f };
    Object.assign(estat, { fitxerId: f.id, carpetaId: f.parents?.[0] || null, base: f.modifiedTime, pendent: false, manual: false, origen: 'drive' });
    const aplicades = migra(estat.db);
    if (aplicades) { estat.pendent = true; await desaLocal(); await desaAra({ intern: true }); } else await desaLocal();
    return { cas: 'obert', avis };
  }

  // No hi ha arxiu viu. Mai se'n crea un de buit sense mirar abans què hi ha (§3.5, v1.35).
  const aLaPaperera = await buscar(NOM_ARXIU, { paperera: true, mime: SQLITE_MIME });
  if (aLaPaperera.length) return { cas: 'a-la-paperera', fitxer: aLaPaperera[0] };
  if (copia?.bytes) return { cas: 'nomes-local', copia };
  const carpetes = await buscar(NOM_CARPETA, { mime: 'application/vnd.google-apps.folder' });
  if (carpetes.length) return { cas: 'carpeta-sense-arxiu', carpeta: carpetes[0] }; // hi va haver arxiu; caldrà una còpia
  return { cas: 'primera-vegada' };
}

function obreBytes(bytes) {
  if (estat.db) estat.db.close();
  estat.db = new SQL.Database(bytes);
}

// Només per al cas 'primera-vegada', i després de confirmar-ho Ricard.
export async function creaPerPrimeraVegada() {
  const carpeta = await creaFitxer(NOM_CARPETA, 'application/vnd.google-apps.folder', null, null);
  estat.db = new SQL.Database();
  migra(estat.db);
  estat.db.run('INSERT INTO meta (clau, valor) VALUES (?, ?)', ['creat', new Date().toISOString()]);
  const f = await creaFitxer(NOM_ARXIU, SQLITE_MIME, [carpeta.id], estat.db.export());
  Object.assign(estat, { fitxerId: f.id, carpetaId: carpeta.id, base: f.modifiedTime, pendent: false, origen: 'drive' });
  await desaLocal();
}

export async function recuperaDeLaPaperera(fitxer) {
  await treuDeLaPaperera(fitxer.id);
  return obre();
}

// Torna a pujar la còpia d'aquest navegador com a arxiu, quan al Drive no n'hi ha cap.
export async function pujaCopiaLocal(copia) {
  obreBytes(copia.bytes);
  const ok = integritat(estat.db);
  if (ok !== 'ok') throw new Error('La còpia del navegador no passa la comprovació d\'integritat: ' + ok);
  let carpetaId = copia.carpetaId;
  if (!carpetaId) carpetaId = (await creaFitxer(NOM_CARPETA, 'application/vnd.google-apps.folder', null, null)).id;
  const f = await creaFitxer(NOM_ARXIU, SQLITE_MIME, [carpetaId], estat.db.export());
  Object.assign(estat, { fitxerId: f.id, carpetaId, base: f.modifiedTime, pendent: false, origen: 'drive' });
  await desaLocal();
}

// Conflicte: Ricard tria quina versió mana. L'altra no s'esborra: es desa com a fitxer apart al Drive.
export async function resolConflicte(guanya, { drive, copia }) {
  if (guanya === 'drive') {
    await creaFitxer(`${NOM_ARXIU} · canvis d'aquest dispositiu ${new Date().toISOString().slice(0, 16)}`, SQLITE_MIME, copia.carpetaId ? [copia.carpetaId] : null, copia.bytes);
    await local('del');
    return obre();
  }
  obreBytes(copia.bytes);
  Object.assign(estat, { fitxerId: drive.id, carpetaId: copia.carpetaId, base: drive.modifiedTime, pendent: true, manual: true, origen: 'local' });
  const r = await desa({ forca: true });
  if (!r.desat) throw new Error('no s\'ha pogut pujar: ' + r.motiu);
  return { cas: 'obert' };
}

// Escriure: primer a la còpia del navegador (no es perd res), després al Drive.
// auto: una escriptura que la màquina pot tornar a fer sola (lectura de ListenBrainz, sonda, bústia). No compta com a canvi
// de Ricard a l'hora de decidir si hi ha conflicte (ACT-492).
// Cada canvi és una transacció (ACT-721, punt 1.2 de l'auditoria del 12-11): o entra sencer, o no entra. Abans, si una
// excepció tallava recalcula a mitges, l'arxiu en memòria es quedava amb les escoltes esborrades i el canvi següent el
// desava així; i la part d'una caixa es llegeix de l'escolta que s'acaba d'esborrar, i no es pot tornar a calcular.
// Ara, si fn falla: ROLLBACK, l'arxiu queda com abans del toc, no es marca res per desar i l'error continua amunt.
// SAVEPOINT i no BEGIN: fora d'una transacció fa el mateix que BEGIN, i dins de les que ja hi ha (afinacio.js) no xoca.
export async function canvia(fn, { auto = false } = {}) {
  const db = estat.db;
  if (!db) return undefined;   // obra X (ACT-970): l'arxiu tancat per la guarda no rep cap canvi
  db.run('SAVEPOINT canvia');
  try {
    const r = fn(db);
    if (r && typeof r.then === 'function') throw new Error('arxiu.canvia: el canvi no pot ser asíncron');
    db.run('RELEASE canvia');
  } catch (e) {
    try { db.run('ROLLBACK TO canvia'); db.run('RELEASE canvia'); } catch {}
    throw e;
  }
  estat.pendent = true; versio++;
  if (!auto) estat.manual = true;
  await desaLocal();
  if (auto) return { desat: false, motiu: 'en espera' };   // ACT-750 (a): puja amb el rellotge o en sortir de l'app
  return desaAmbCalma();
}
// Els tocs de Ricard, agrupats: cada toc torna a comptar els 2 s, i tots els que esperen reben el resultat de la pujada.
let calma = null, esperen = [];
function desaAmbCalma() {
  return new Promise(res => {
    esperen.push(res); clearTimeout(calma);
    calma = setTimeout(desaElsQueEsperen, RITME.calma);
  });
}
function desaElsQueEsperen() {
  clearTimeout(calma); calma = null;
  const qui = esperen; esperen = [];
  return desa().then(r => { qui.forEach(f => f(r)); return r; });
}
// Pujar ara el que hi hagi pendent, sense esperar la calma ni el rellotge: en sortir de l'app i amb «Desa ara».
export function desaJa() { return esperen.length ? desaElsQueEsperen() : desa(); }
// Quants canvis s'han fet (14-11, trobat construint la ACT-732): un desat que puja una foto de l'arxiu presa abans d'un
// canvi no pot donar aquest canvi per desat. Abans, «pendent» es buidava en acabar la pujada encara que entremig s'hagués
// fet un altre toc, i el desat següent de la fila trobava que no hi havia res pendent: el toc quedava al mòbil i no
// arribava al Drive fins al toc següent. Amb el gènere desat a cada toc, dos tocs seguits ho feien passar.
let versio = 0;

// Els desats van en fila: dos tocs seguits no han de pujar alhora, perquè el segon veuria la data
// que acaba de canviar el primer i ho prendria per un conflicte (tram 3).
let cua = Promise.resolve();
export function desa(opcions) {
  const p = cua.then(() => desaAra(opcions));
  cua = p.catch(() => {});
  return p;
}

// Ha canviat l'arxiu del Drive des d'un altre lloc? (3-11) Una consulta petita, sense baixar res: quan la màquina torna
// a primer pla en un mòbil, l'altre mòbil o el portàtil poden haver-lo canviat mentrestant.
export async function haCanviat() {
  if (obrint || !estat.db || !estat.fitxerId || !estat.base || !tePermis() || !navigator.onLine) return false;
  try { const f = await metadades(estat.fitxerId); return !f.trashed && f.modifiedTime !== estat.base; } catch { return false; }
}

// Puja l'arxiu sencer. Si el Drive ha canviat des d'un altre lloc, no el trepitja.
async function desaAra({ forca = false, intern = false } = {}) {
  if (!estat.pendent) return { desat: true };
  if (obrint && !intern) return { desat: false, motiu: 'obrint' };
  if (!navigator.onLine) return { desat: false, motiu: 'sense connexió' };
  // Sense permís vigent no es demana res a Google: demanar-lo sense un toc obriria una finestra a destemps (tram 3).
  if (!tePermis()) return { desat: false, motiu: 'sense connectar amb el Drive' };
  try {
    const ara = await metadades(estat.fitxerId);
    if (ara.trashed) return { desat: false, motiu: 'l\'arxiu del Drive és a la paperera' };
    if (!forca && ara.modifiedTime !== estat.base) return { desat: false, motiu: 'conflicte', drive: ara };
    const v = versio, bytes = estat.db.export(), t = Date.now();
    const r = await sobreescriu(estat.fitxerId, bytes);
    pes.mida = bytes.length; pes.pujada = { ms: Date.now() - t, bytes: bytes.length, quan: new Date().toISOString() };
    try { localStorage.setItem('tria-darrera-pujada', JSON.stringify(pes.pujada)); } catch {}
    if (r.modifiedTime === ara.modifiedTime) return { desat: false, motiu: 'el Drive no ha canviat la data' };
    estat.base = r.modifiedTime;
    if (versio === v) { estat.pendent = false; estat.manual = false; }   // si entremig hi ha hagut un toc, continua pendent
    // Arreglo (20-11, trobat al banc): la pantalla torna a mirar «sense desar» cada vegada que una pujada acaba, la llanci qui
    // la llanci. Abans només ho feia qui havia llançat el canvi, i un desat d'un altre camí deixava l'avís encès amb tot desat.
    try { dispatchEvent(new CustomEvent('tria-desat')); } catch {}
    await desaLocal();
    return { desat: true };
  } catch (e) { return { desat: false, motiu: e.message }; }
}

// Mentre hi hagi canvis pendents, es torna a provar: quan torna la xarxa (que a Android avisa abans
// de funcionar de veritat), quan la pantalla torna a ser visible, i cada 30 segons. Cada intent avisa.
let rellotge = null, provant = false;
export function vigilaPendents(avisa) {
  const prova = async (esperes = [0]) => {
    if (provant || obrint || !estat.pendent || !estat.db) return;
    if (esperen.length) return;   // uns tocs esperen la calma (ACT-750 a): pujaran tots junts d'aquí a un moment
    provant = true;
    try {
      for (const ms of esperes) {
        if (ms) await new Promise(r => setTimeout(r, ms));
        const r = await desa();
        if (r.motiu === 'obrint') break;
        avisa(r);
        if (r.desat || r.motiu === 'conflicte' || r.motiu?.includes('paperera')) break;
      }
    } finally { provant = false; }
  };
  window.addEventListener('online', () => prova([1500, 4000, 10000]));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') prova(); });
  // En sortir de l'app (ACT-750 a): el que esperava la calma o el rellotge puja ara. Si el sistema talla la pujada, el canvi
  // ja és a la còpia del mòbil i puja en obrir.
  const surt = () => { if (estat.pendent && estat.db && !obrint && navigator.onLine) desaJa().then(avisa).catch(() => {}); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') surt(); });
  window.addEventListener('pagehide', surt);
  clearInterval(rellotge);
  rellotge = setInterval(() => { if (navigator.onLine) prova(); }, RITME.rellotge);
}

// Desfés (tram 3): torna l'arxiu a l'estat d'abans d'un canvi, i ho desa com un canvi més.
export async function restaura(bytes) {
  obreBytes(bytes);
  estat.pendent = true; estat.manual = true; versio++;
  await desaLocal();
  return desaAmbCalma();
}

// Obrir sense esperar el Drive (tram 3): la còpia d'aquest navegador, si n'hi ha, per pintar de seguida.
// La connexió amb el Drive la fa després obre(), amb el toc de Ricard. Retorna false si no hi ha còpia.
export async function obreLocal() {
  await motor();
  const copia = await local('get');
  if (!copia?.bytes) return false;
  if (versioNova(copia.bytes)) return false;   // ACT-970: la connexió ho dirà
  obreBytes(copia.bytes);
  if (integritat(estat.db) !== 'ok') { estat.db.close(); estat.db = null; return false; }
  Object.assign(estat, { fitxerId: copia.fitxerId, carpetaId: copia.carpetaId, base: copia.base, pendent: !!copia.pendent,
                        manual: !!copia.pendent && teCanvisDeRicard(copia), origen: 'local' });
  // Una estructura nova a la còpia del mòbil no és un canvi per pujar: l'arxiu del Drive la rebrà quan s'obri
  // (fallada ACT-492: abans es marcava com a canvi i feia sortir «Mana el Drive / Mana aquest mòbil» sense cap canvi de Ricard).
  if (migra(estat.db)) await desaLocal();
  return true;
}

export function recomptes() {
  const r = {};
  for (const t of TAULES) r[t] = estat.db.exec(`SELECT COUNT(*) FROM ${t}`)[0].values[0][0];
  return r;
}
export const versioEsquema = () => estat.db.exec('PRAGMA user_version')[0].values[0][0];
export const llegeixMeta = clau => estat.db.exec('SELECT valor FROM meta WHERE clau = ?', [clau])[0]?.values[0][0] ?? null;
export const comprovaIntegritat = () => integritat(estat.db);

// ───────── fitxers al costat de l'arxiu (bloc 3.2) ─────────
// Una foto d'artista desada al Drive, en bytes, per guardar-la al mòbil.
export async function baixaImatge(id) {
  return (await g(`${DRIVE}/${id}?alt=media`)).blob();
}
// Les carpetes «Retrats» i «Portades», dins de «La Meva Discoteca». Es creen la primera vegada que es puja una imatge.
async function subcarpeta(nom) {
  const pare = estat.carpetaId;
  const ja = (await buscar(nom, { pare, mime: 'application/vnd.google-apps.folder' }))[0];
  if (ja) return ja.id;
  return (await creaFitxer(nom, 'application/vnd.google-apps.folder', pare ? [pare] : null, null)).id;
}
// Puja una imatge (foto d'artista o portada) i torna l'id del fitxer al Drive.
async function pujaImatge(carpeta, nom, blob) {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  const net = nom.replace(/[\\/:*?"<>|]+/g, ' ').trim();
  return (await creaFitxer(`${net}.jpg`, 'image/jpeg', [await subcarpeta(carpeta)], blob)).id;
}
export const pujaRetrat = (nom, blob) => pujaImatge('Retrats', nom, blob);
export const pujaPortada = (nom, blob) => pujaImatge('Portades', nom, blob);
// Una còpia de l'arxiu tal com és ara, al costat de l'original. Abans d'un canvi que toca moltes files.
export async function copiaAlDrive(etiqueta) {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  const nom = `${NOM_ARXIU} · ${etiqueta} ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`;
  return creaFitxer(nom, SQLITE_MIME, estat.carpetaId ? [estat.carpetaId] : null, estat.db.export());
}

// ───────── la bústia de Bandcamp (bloc 3.5, §3.1, v1.38) ─────────
// Dos fitxers fixos dins de «La Meva Discoteca», un per sentit, cadascun amb un sol escriptor (ACT-294):
// el de pendents l'escriu la màquina i el llegeix la tasca; el full de codis l'escriu la tasca (només afegint files)
// i el llegeix la màquina. La màquina només veu els fitxers que ha creat ella (drive.file): per això els crea ella.
// El de pendents és text pla, una línia per disc i sense claudàtors: el connector el torna convertit a text i a la prova
// del 14-10 va alterar els claudàtors del .json (ACT-297). Decisió de construcció, per ratificar.
export const BUSTIA_PENDENTS = 'tria-discos-bustia-pendents.txt';
export const BUSTIA_CODIS = 'tria-discos-bustia-codis';
const FULL_MIME = 'application/vnd.google-apps.spreadsheet';
async function fitxerBustia(nom, mimeDesti, mimeCos, inicial) {
  const ja = (await buscar(nom, { pare: estat.carpetaId, mime: mimeDesti }))[0];
  if (ja) return ja.id;
  return (await creaFitxer(nom, mimeDesti, estat.carpetaId ? [estat.carpetaId] : null, new Blob([inicial], { type: mimeCos }))).id;
}
// Torna les files del full de codis: [{ clau, codi, data, url }].
export async function llegeixCodisBustia() {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  const id = await fitxerBustia(BUSTIA_CODIS, FULL_MIME, 'text/csv', 'clau,codi,data,url\n');
  return filesDeCodis(await (await g(`${DRIVE}/${id}/export?mimeType=text/csv`)).text());
}
// Obra G (ACT-817 7.7): la cinquena columna, «segell», l'escriu la tasca quan la pàgina diu que la compta és d'un segell.
export const filesDeCodis = csv => String(csv || '').trim().split(/\r?\n/).slice(1).map(l => l.split(',').map(x => x.replace(/^"|"$/g, '').trim()))
  .filter(c => c[0] && c[1]).map(([clau, codi, data, url, segell, portada]) => ({ clau, codi, data: data || '', url: url || '', segell: segell || '', portada: portada || '' }));
// Obra XII (ACT-994 1): la sisena columna, «portada», la imatge de la pàgina de l'àlbum que anota la tasca (portades.js).
// Sobreescriu el fitxer de pendents (el mateix fitxer sempre: sobreescriure el conserva, sonda d'agost).
export async function escriuPendentsBustia(text) {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  const id = await fitxerBustia(BUSTIA_PENDENTS, 'text/plain', 'text/plain', '');
  const r = await g(`${PUJADA}/${id}?uploadType=media&fields=id,modifiedTime`, { method: 'PATCH', headers: { 'Content-Type': 'text/plain; charset=UTF-8' }, body: text });
  return r.json();
}

// ───────── la Cara B (obra XIV, ACT-1049 2) ─────────
// Com la bústia: dos fitxers que crea la màquina (drive.file), un per sentit i cadascun amb un sol escriptor (ACT-294).
// El full de casos l'omple la tasca (només afegint files); el fitxer de respostes l'escriu l'app i el llegeix la tasca de
// nit. L'arxiu de l'app no es toca. Decisió de construcció de Claude (dos fitxers i no un sol full), per ratificar.
export const CARAB_CASOS = 'tria-discos-cara-b';
export const CARAB_RESPOSTES = 'tria-discos-cara-b-respostes.txt';
export const CARAB_CAP_CASOS = 'cas,seccio,ordena,clau,disc,dubte,via,tipus,opcions\n';
export const CARAB_CAP_RESP = '# cas | estat | resposta | comentari | foto | data\n';
export async function llegeixCasosCaraB() {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  const id = await fitxerBustia(CARAB_CASOS, FULL_MIME, 'text/csv', CARAB_CAP_CASOS);
  return (await g(`${DRIVE}/${id}/export?mimeType=text/csv`)).text();
}
export async function llegeixRespostesCaraB() {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  const id = await fitxerBustia(CARAB_RESPOSTES, 'text/plain', 'text/plain', CARAB_CAP_RESP);
  return new TextDecoder().decode(await baixa(id));
}
export async function escriuRespostesCaraB(text) {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  const id = await fitxerBustia(CARAB_RESPOSTES, 'text/plain', 'text/plain', CARAB_CAP_RESP);
  return (await g(`${PUJADA}/${id}?uploadType=media&fields=id,modifiedTime`, { method: 'PATCH', headers: { 'Content-Type': 'text/plain; charset=UTF-8' }, body: text })).json();
}
export const pujaFotoCaraB = (nom, blob) => pujaImatge('Cara B', nom, blob);

// ───────── les còpies de seguretat (tram 4, §3.5) ─────────
// Una còpia és la parella «· còpia de seguretat AAAA-MM-DD» (.sqlite + .xlsx). Es troben pel nom, sempre sense la paperera
// (H-04). Els recomptes de files de cada còpia viuen a les propietats internes del seu fitxer (appProperties, ACT-569):
// es comparen sense baixar res.
// ───────── els fitxers d'any (obra III, ACT-838) ─────────
// «la-meva-discoteca · pistes AAAA.sqlite», a la mateixa carpeta que l'arxiu. Les regles són a anys.js.
export const nomAny = any => `la-meva-discoteca · pistes ${any}.sqlite`;
export const motorSql = () => motor();
export async function fitxerAny(any) {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  return (await buscar(nomAny(any), { pare: estat.carpetaId || null }))[0] || null;
}
export const baixaFitxer = id => baixa(id);
export async function desaFitxerAny(any, bytes, id = null) {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  if (id) { await sobreescriu(id, bytes); return id; }
  return (await creaFitxer(nomAny(any), SQLITE_MIME, estat.carpetaId ? [estat.carpetaId] : null, new Blob([bytes], { type: SQLITE_MIME }))).id;
}
export async function llistaCopies() {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  const q = `name contains '${esc('còpia de seguretat')}' and trashed = false`;
  const r = await g(`${DRIVE}?q=${encodeURIComponent(q)}&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,appProperties)&pageSize=100`);
  return (await r.json()).files || [];
}
export async function creaCopia(nom, mime, bytes, propietats) {
  if (!tePermis()) throw new Error('cal connectar amb el Drive');
  return creaFitxer(nom, mime, estat.carpetaId ? [estat.carpetaId] : null, new Blob([bytes], { type: mime }), propietats);
}
// A la paperera del Drive, on es pot recuperar durant trenta dies (ACT-571): no s'esborra mai del tot.
export async function aLaPaperera(id) {
  await g(`${DRIVE}/${id}?fields=id`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: true }) });
}
