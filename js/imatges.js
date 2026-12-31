// Les imatges del Faristol (tram 3, bloc 3.2): portades de disc i fotos d'artista.
// Tres feines: trobar-les soles (la sonda), guardar-les en aquest mòbil perquè es vegin sense connexió,
// i pintar-les. Mai no s'inventa res: si no arriba cap imatge, el quadre es queda amb el text.
//
// D'on surten (§3.3, §7.7, v1.33):
//   Portada → MusicBrainz (títol i artista exactes; si n'hi ha uns quants, el més antic) + Cover Art Archive.
//             És una endevinada: es marca 'sonda' i l'escolta del bloc 3.3 la substituirà per la de l'edició exacta.
//   Foto    → MusicBrainz (l'artista pel nom exacte) → Wikidata (propietat P18) → Wikimedia Commons.
//             Les fonts que demanen una clau es van descartar: el repositori és públic.
//   Pujada a mà → el Drive de Ricard, carpeta «Retrats» dins de «La Meva Discoteca».

const MB = 'https://musicbrainz.org/ws/2';
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const espera = ms => new Promise(r => setTimeout(r, ms));

// ───────── on viu cada imatge ─────────
// La referència que es desa a l'arxiu → l'adreça d'on es baixa.
export function adreca(ref) {
  if (!ref) return null;
  if (/^(release|release-group)\//.test(ref)) return `https://coverartarchive.org/${ref}/front-500`;
  if (ref.startsWith('drive:')) return null;          // la baixa arxiu.js amb el permís del Drive
  return ref;                                         // una adreça completa (Commons)
}

// ───────── el magatzem d'imatges d'aquest mòbil (IndexedDB) ─────────
// Una imatge que ha entrat un cop es queda recordada sense connexió (decisió de Ricard, v1.33).
const BD = 'tria-imatges', MAG = 'imatges';
let bdP = null;
function bd() {
  if (!bdP) bdP = new Promise((resol, rebutja) => {
    try {
      const o = indexedDB.open(BD, 1);
      o.onupgradeneeded = () => o.result.createObjectStore(MAG);
      o.onsuccess = () => resol(o.result); o.onerror = () => rebutja(o.error);
    } catch (e) { rebutja(e); }
  });
  return bdP;
}
async function guardat(op, clau, valor) {
  try {
    const b = await bd();
    return await new Promise((resol, rebutja) => {
      const tx = b.transaction(MAG, op === 'get' ? 'readonly' : 'readwrite');
      const st = tx.objectStore(MAG);
      const rq = op === 'get' ? st.get(clau) : st.put(valor, clau);
      rq.onsuccess = () => resol(rq.result); rq.onerror = () => rebutja(rq.error);
    });
  } catch { return null; }
}

// ───────── pintar ─────────
// La pantalla pinta <img data-ref="…"> buides; aquí s'omplen. Primer, el que hi ha guardat al mòbil.
// Si no hi és i hi ha xarxa, es baixa, es guarda i es pinta. Si la font no deixa guardar-la (CORS),
// es pinta igual des de la xarxa: es veurà amb connexió, però no sense.
const urls = new Map();            // ref → objectURL ja preparat en aquesta sessió
const enCurs = new Map();
let baixaDrive = null;             // (id) => Blob, el posa la pantalla amb arxiu.js
export const usaDrive = fn => { baixaDrive = fn; };

// Cover Art Archive fa les miniatures (500, 250) una estona després que es pugi una portada, i alguna vegada no les fa:
// llavors la de 500 dona 404 i la portada sencera sí que hi és (4-11, Infinitati). Es proven en aquest ordre.
const MIDES = ['front-500', 'front-250', 'front'];
const adreces = ref => /^(release|release-group)\//.test(ref) ? MIDES.map(m => `https://coverartarchive.org/${ref}/${m}`) : [adreca(ref)];
async function blobDe(ref) {
  if (ref.startsWith('drive:')) { if (!baixaDrive) throw new Error('sense Drive'); return baixaDrive(ref.slice(6)); }
  let error = null;
  for (const u of adreces(ref)) {
    const r = await fetch(u, { mode: 'cors', referrerPolicy: 'no-referrer' });
    if (!r.ok) { error = new Error('HTTP ' + r.status); if (r.status === 404) continue; throw error; }
    const b = await r.blob();
    if (!b.type.startsWith('image/')) throw new Error('no és una imatge');
    return b;
  }
  throw error || new Error('sense adreça');
}

export async function url(ref) {
  if (!ref) return null;
  if (urls.has(ref)) return urls.get(ref);
  if (enCurs.has(ref)) return enCurs.get(ref);
  const p = (async () => {
    const b = await guardat('get', ref);
    if (b) { const u = URL.createObjectURL(b); urls.set(ref, u); return u; }
    if (!navigator.onLine) return null;
    try {
      const nou = await blobDe(ref);
      await guardat('put', ref, nou);
      const u = URL.createObjectURL(nou); urls.set(ref, u); return u;
    } catch (e) {
      // Cap de les mides no hi és: no hi ha portada a buscar a la xarxa.
      if (/^HTTP 404/.test(e?.message)) return null;
      return ref.startsWith('drive:') ? null : adreca(ref);   // sense guardar: només amb connexió
    }
  })();
  enCurs.set(ref, p);
  try { return await p; } finally { enCurs.delete(ref); }
}

// ───────── la portada que no arriba (ACT-726, 12-11, Ricard: «Ratifico los tres puntos») ─────────
// Dos fallades que abans es pintaven igual: «no hi ha portada» (Cover Art Archive contesta 404 a totes les mides: no hi
// ha res a reintentar; url() torna null) i «no respon» (error de xarxa o del servidor: la imatge no carrega). La segona
// és una portada pendent: a la fitxa, en lloc del marc buit, un text i «Torna-ho a provar ara»; a les files, una marca ↻
// a la cantonada. Sense camp nou: és estat de pantalla, les referències que han fallat per xarxa en aquesta sessió. El
// reintent ja passa sol a cada repintat (una <img> nova torna a demanar-la). Només les portades de Cover Art Archive
// (release/, release-group/): una foto de Commons o una imatge del Drive que no arriba es treu com sempre.
// Sense connexió no es marca res: no és que MusicBrainz no respongui (decisió de construcció, per ratificar).
// Consequència dita: si MusicBrainz està caigut dies, la marca s'hi queda dies.
export const pendents = new Set();
const esPortadaCAA = ref => /^((release|release-group)\/|https:\/\/coverartarchive\.org\/)/.test(ref || '');   // obra XXXVI: també una imatge concreta
export const TEXT_PENDENT = 'Portada pendent · MusicBrainz no respon, es tornarà a provar';

// Omple totes les imatges pendents d'un tros de pantalla. Si una no arriba, treu-la i deixa el text.
// Una llista llarga (ACT-738: Tots els discos, amb deu mil discos, en demanava set mil de cop, i el mòbil es quedava
// carregant portades que no es veien): passades les MOLTES primeres, cada imatge es demana quan s'acosta a la pantalla.
// Les pantalles curtes ho fan com sempre.
const MOLTES = 120;
let mirador = null;
export function omple(arrel = document) {
  const totes = [...arrel.querySelectorAll('img[data-ref]:not([src])')];
  if (totes.length > MOLTES && typeof IntersectionObserver === 'function') {
    mirador ||= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { mirador.unobserve(e.target); carrega(e.target); } }), { rootMargin: '800px 0px' });
    totes.slice(0, MOLTES).forEach(carrega);
    totes.slice(MOLTES).forEach(im => mirador.observe(im));
    return;
  }
  totes.forEach(carrega);
}
async function carrega(im) {
  {
    if (im.getAttribute('src')) return;
    const ref = im.dataset.ref;
    const u = await url(ref);
    if (!im.isConnected) return;
    if (!u) {                                   // 404 a totes les mides (no n'hi ha), o sense connexió
      if (esPortadaCAA(ref) && navigator.onLine) pendents.delete(ref);
      const marc = im.closest('.fitxa-portada.pendent');
      treu(im);
      if (marc) { if (navigator.onLine) marc.remove(); else pintaPendent(marc, ref); }   // venia de «Torna-ho a provar ara»
      return;
    }
    im.onerror = () => falla(im);
    im.onload = () => arriba(im);
    im.src = u;
  }
}
export function treu(im) {
  const c = im.closest('.coberta'); if (c) c.classList.remove('amb-img');
  im.remove();
}
// No ha carregat: si és una portada de Cover Art Archive i hi ha connexió, és que no respon.
function falla(im) {
  const ref = im.dataset.ref;
  if (!esPortadaCAA(ref) || !navigator.onLine) { treu(im); return; }
  pendents.add(ref);
  const marc = im.closest('.fitxa-portada'), lloc = im.parentElement;
  treu(im);
  if (marc) pintaPendent(marc, ref);
  else if (lloc && !lloc.querySelector(':scope > .marca-pendent'))
    lloc.insertAdjacentHTML('beforeend', '<span class="marca-pendent" title="Portada pendent: es tornarà a provar" aria-label="Portada pendent">↻</span>');
}
function arriba(im) {
  pendents.delete(im.dataset.ref);
  const marc = im.closest('.fitxa-portada.pendent');
  if (marc) { marc.classList.remove('pendent'); marc.querySelector('.portada-espera')?.remove(); }
}
const escapa = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function pintaPendent(marc, ref) {
  marc.classList.add('pendent');
  marc.innerHTML = `<div class="portada-espera"><p>${TEXT_PENDENT}</p>
    <button class="bt discret" data-reprovaportada="${escapa(ref)}">Torna-ho a provar ara</button></div>`;
}
// «Torna-ho a provar ara»: una <img> nova dins el mateix marc, amb el text a sota mentre prova.
export function reprova(boto) {
  const marc = boto.closest('.fitxa-portada'), ref = boto.dataset.reprovaportada;
  if (!marc || !ref) return;
  boto.disabled = true; boto.textContent = 'Provant…';
  marc.insertAdjacentHTML('beforeend', `<img data-ref="${escapa(ref)}" alt="" referrerpolicy="no-referrer">`);
  omple(marc);
}

// Una imatge pujada a mà es guarda de seguida, sense tornar-la a baixar.
export async function guardaJa(ref, blob) {
  await guardat('put', ref, blob);
  urls.set(ref, URL.createObjectURL(blob));
}

// ───────── la sonda ─────────
async function json(u) {
  const r = await fetch(u, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
const ESPERA_MB = 1100;            // MusicBrainz demana com a màxim una consulta per segon

// Una portada: el grup de llançament amb el títol i l'artista exactes (el més antic si n'hi ha uns quants)
// que tingui portada a Cover Art Archive. Torna la referència o null.
export async function sondaPortada({ art, titol }) {
  // Dues formes del títol: tal com és, i sense el que va entre parèntesis («Weezer (Blue Album)» → «Weezer»).
  const t2 = titol.replace(/\s*\([^)]*\)\s*/g, ' ').trim() || titol;
  const q = encodeURIComponent(`releasegroup:"${t2}" AND artist:"${art}"`);
  const j = await json(`${MB}/release-group/?query=${q}&fmt=json&limit=25`);
  const titols = new Set([norm(titol), norm(t2)]);
  const bons = (j['release-groups'] || [])
    .filter(g => titols.has(norm(g.title)) && creditEs(g['artist-credit'], art))
    .sort((a, b) => (a['first-release-date'] || '9').localeCompare(b['first-release-date'] || '9'));
  for (const g of bons.slice(0, 3)) {
    const ref = 'release-group/' + g.id;
    if (await existeix(adreca(ref))) return ref;
  }
  return null;
}
// L'artista coincideix si és un dels noms del crèdit o el crèdit sencer («Steve Roach & Serena Gabriel»).
function creditEs(credit = [], art) {
  const n = norm(art);
  const sencer = credit.map(a => (a.name || '') + (a.joinphrase || '')).join('');
  return norm(sencer) === n || credit.some(a => norm(a.name) === n || norm(a.artist?.name) === n);
}

// «Tria-la tu» (decisió de Ricard, 30-10): els grups de llançament que MusicBrainz troba amb una cerca més ampla.
// Ricard toca el bo. Torna [{ ref, titol, art, any }]; la pantalla els pinta i amaga els que no tenen portada.
const net = s => String(s || '').replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, ' ').replace(/\s+/g, ' ').trim();
export async function candidats({ titol, art }) {
  const t = net(titol), a = net(art);
  if (!t) return [];
  const q = `releasegroup:(${t})` + (a ? ` AND artist:(${a})` : '');
  const j = await json(`${MB}/release-group/?query=${encodeURIComponent(q)}&fmt=json&limit=18`);
  return (j['release-groups'] || []).map(g => ({
    ref: 'release-group/' + g.id, titol: g.title, any: (g['first-release-date'] || '').slice(0, 4),
    art: (g['artist-credit'] || []).map(x => (x.name || '') + (x.joinphrase || '')).join('')
  }));
}
// «Tria-la tu» per a la foto d'un artista (decisió de Ricard, 30-10). Dues fonts, i cada foto es lliura en arribar
// (crida «dona»), perquè la cerca és lenta: Wikipedia (resum de la pàgina en anglès, castellà i català) i, per a cada
// artista de MusicBrainz amb aquest nom (fins a cinc), la imatge de Wikidata. Res no es tria sol: tria Ricard.
export async function candidatsRetrat(nom, dona) {
  const vistos = new Set(), afegeix = (url, peu) => { if (url && !vistos.has(url)) { vistos.add(url); dona({ url, peu }); } };
  const n = String(nom || '').trim(); if (!n) return;
  for (const w of ['en', 'es', 'ca']) {
    try {
      const j = await json(`https://${w}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(n.replace(/ /g, '_'))}`);
      if (j.type === 'standard' && j.thumbnail?.source) afegeix(j.originalimage?.source && j.originalimage.width <= 800 ? j.originalimage.source : j.thumbnail.source, `Wikipedia (${w}) · ${j.description || j.title}`);
    } catch {}
  }
  let arts = [];
  try { arts = (await json(`${MB}/artist/?query=${encodeURIComponent(`artist:"${n}"`)}&fmt=json&limit=5`)).artists || []; } catch {}
  for (const a of arts.slice(0, 5)) {
    await espera(ESPERA_MB);
    try {
      const r = await json(`${MB}/artist/${a.id}?inc=url-rels&fmt=json`);
      const wd = (r.relations || []).find(x => x.type === 'wikidata')?.url?.resource?.match(/Q\d+$/)?.[0];
      if (!wd) continue;
      const w = await json(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${wd}&props=claims&format=json&origin=*`);
      const fitxer = w.entities?.[wd]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
      if (!fitxer) continue;
      const c = await json(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + fitxer)}&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&origin=*`);
      afegeix(Object.values(c.query?.pages || {})[0]?.imageinfo?.[0]?.thumburl, `MusicBrainz · ${a.name}${a.disambiguation ? ' (' + a.disambiguation + ')' : ''}${a.country ? ' · ' + a.country : ''}`);
    } catch {}
  }
}
export const miniatura = ref => `https://coverartarchive.org/${ref}/front-250`;

// Sense baixar-la sencera: n'hi ha prou que el navegador la pugui obrir.
function existeix(u) {
  return new Promise(r => { const im = new Image(); im.referrerPolicy = 'no-referrer';
    im.onload = () => r(true); im.onerror = () => r(false); im.src = u; setTimeout(() => r(false), 15000); });
}

// Una foto d'artista: MusicBrainz pel nom exacte (si hi ha dos artistes amb el mateix nom, no se n'endevina cap),
// el seu enllaç a Wikidata, la imatge P18 i la miniatura de Commons. Torna l'adreça o null.
export async function sondaRetrat({ nom }) {
  const j = await json(`${MB}/artist/?query=${encodeURIComponent(`artist:"${nom}"`)}&fmt=json&limit=10`);
  const iguals = (j.artists || []).filter(a => norm(a.name) === norm(nom) || (a.aliases || []).some(x => norm(x.name) === norm(nom)));
  if (iguals.length !== 1) return null;            // cap, o homònims: millor el text que una foto d'una altra persona
  await espera(ESPERA_MB);
  const a = await json(`${MB}/artist/${iguals[0].id}?inc=url-rels&fmt=json`);
  const wd = (a.relations || []).find(r => r.type === 'wikidata')?.url?.resource?.match(/Q\d+$/)?.[0];
  if (!wd) return null;
  const w = await json(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${wd}&props=claims&format=json&origin=*`);
  const fitxer = w.entities?.[wd]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  if (!fitxer) return null;
  const c = await json(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + fitxer)}&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&origin=*`);
  const info = Object.values(c.query?.pages || {})[0]?.imageinfo?.[0];
  return info?.thumburl || null;
}

// Passa la sonda per una llista, d'un en un i a poc a poc. Cada tants resultats els lliura (desa)
// perquè, si es tanca l'app a mitges, no es perdi el que ja s'ha trobat. Torna quants n'ha trobat.
// Es lliura (es desa) cada `cada` trobades o, amb `cadaMs`, quan fa aquesta estona del darrer lliurament (ACT-750 b: la sonda
// de portades, cada 25 o cada minut). Si es tanca l'app a mitges, com a molt es tornen a buscar les d'un lot.
export async function passa(llista, prova, lliura, { cada = 8, cadaMs = null, pausa = ESPERA_MB } = {}) {
  let lot = [], trobats = 0, darrer = Date.now();
  for (const x of llista) {
    if (!navigator.onLine) break;
    try { const r = await prova(x); if (r) { lot.push([x.id, r]); trobats++; } } catch {}
    if (lot.length >= cada || (cadaMs && lot.length && Date.now() - darrer >= cadaMs)) { await lliura(lot); lot = []; darrer = Date.now(); }
    if (pausa) await espera(pausa);
  }
  if (lot.length) await lliura(lot);
  return trobats;
}

// Redueix una foto pujada a mà a 600 px pel costat llarg, en JPEG. Un retrat no necessita més.
export async function redueix(fitxer, mida = 600) {
  const bmp = await createImageBitmap(fitxer);
  const k = Math.min(1, mida / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.86));
}
