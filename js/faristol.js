// El Faristol viu (tram 3, bloc 3.1): la maqueta v13 pintada sobre l'arxiu de debò.
// Tot el que es toca s'escriu a l'arxiu (arxiu.canvia) i es desa al Drive. Cada canvi porta «Desfés».
// Bloc 3.2: portades i fotos que arriben soles i es recorden sense connexió, foto d'artista pujada a mà,
// connexió amb el Drive en un toc, i l'ajust del «car pendent» del 30-10.
// Bloc 3.2 bis (31-10): una sola fitxa del disc, que creix (ACT-391): el canal, la nota amb els seus dos gestos
// i els tags en dos grups; la revisió de tags en treure un disc de rotació (pregunta 11).
// Blocs 3.3 + 3.4 + 3.5 (v1.44), una sola publicació: les escoltes de ListenBrainz, la safata viva i la bústia.
// Pas u: el Scrobble, l'Arrencada, la lectura de les dues comptes, la pregunta 2, les tirades, l'Historial i «Grup».
// v1.52 (14-11): la fitxa nova de la maqueta v14 (ACT-732 a ACT-736) i l'Historial amb finestra de cent (ACT-737).

import * as A from './arxiu.js?v=21';
import * as D from './dades.js?v=25';
import * as E from './escoltes.js?v=16';
import * as AP from './actespregunta.js?v=1';
import * as SG from './segells.js?v=1';
import * as LB from './listenbrainz.js?v=2';
import * as I from './imatges.js?v=5';
import * as T from './tags.js?v=1';
import * as C from './copies.js?v=6';
import * as X from './excel.js?v=6';
import * as L from './llistes.js?v=1';
import * as V from './discografia.js?v=3';
import * as F from './afinacio.js?v=4';
import * as P from './piles.js?v=1';
import * as N from './navegacio.js?v=2';
import * as FX from './fitxa.js?v=1';
import * as INI from './inici.js?v=3';
import * as CAB from './cabina.js?v=1';
import * as R from './rajoles.js?v=1';
import * as B from './bandcamp.js?v=1';
import * as J from './arreglos.js?v=1';
import * as PR from './proper.js?v=1';
import * as CB from './codibc.js?v=1';
import * as BR from './branques.js?v=1';
import * as INF from './info.js?v=2';
import * as PT from './portades.js?v=1';   // obra XII (ACT-994): Bandcamp per la bústia i iTunes de respald
import * as PP from './partspistes.js?v=1';   // obra IX b
import * as EM from './escoltama.js?v=1';
import * as ANYS from './anys.js?v=1';
import * as PG from './progres.js?v=1';
import * as AV from './avis.js?v=1';   // obra XXX: on surt l'avís groc i quant dura (ACT-1115)
import * as O4 from './obra4.js?v=1';
import * as RT from './retocs.js?v=1';
import * as RA from './artista.js?v=1';
import * as XB from './obraXb.js?v=1';
import * as CR from './carab.js?v=2';   // obra XIV: la Cara B (ACT-1049)
import * as AB from './abast.js?v=1';   // obra XVI: un sol abast del preferent (ACT-1058)
import * as DS from './desplegables.js?v=1';   // obra XVII (ACT-1063): els desplegables amb l'aspecte de l'app
import * as CS from './safatacara.js?v=1';   // obra XXVIII: la cara de la safata (ACT-1107)
import * as SD from './sondisc.js?v=1';   // obra XXVII: les cançons que són d'un disc que ja tinc (ACT-1105)
import * as O from './oferta.js?v=1';   // obra XXVI: la pregunta 12, l'oferta de posar nota (ACT-1101)
import * as SU from './suggereix.js?v=2';   // obra XXIII: la pregunta 15, els tags (ACT-1090)
import * as IG from './ignora.js?v=1';   // obra XXXI: què ofereix «Ignora» (ACT-1118)
import * as AA from './altreartista.js?v=1';   // obra XXIV: d'un altre artista (ACT-1092)
import * as FR from './franja.js?v=1';   // obra XIX: les preguntes 8 i 9 a Discos en Rotació (ACT-1070)
import * as TR from './trams.js?v=1';   // obra XXXII: les obres d'un sol cos i els seus trams
import * as CX from './caixa.js?v=1';   // obra XXXII: «És el disc 49 de la caixa»
import * as RL from './relleu.js?v=1';   // obra XXXII: «Tens X en rotació. El traiem?»
import * as GG from './gould.js?v=1';   // obra XXXII: la integral de Gould, un sol cop
import * as SA from './segellsafi.js?v=1';   // obra XXXVII: els discos sense segell, a L'Afinació
import * as DC from './descobreix.js?v=1';   // obra XXXVI: les portades tancades d'una caixa
import * as FT from './filtretemps.js?v=1';   // obra XV: el filtre de temps (ACT-1046)   // obra X b: «Divideix en parts» per pistes (ACT-973) i la casella Membres (ACT-977)

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inicials = n => String(n || '').replace(/[^\p{L}\s.]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('');
// Les imatges es pinten buides, amb la seva referència; imatges.js les omple des del mòbil o des de la xarxa.
const IMG = ref => `<img data-ref="${esc(ref)}" alt="" referrerpolicy="no-referrer" onerror="var c=this.closest('.coberta');if(c)c.classList.remove('amb-img');this.remove()">`;
I.usaDrive(id => A.baixaImatge(id));
const db = () => A.estat.db;
const norm = E.norm;
const hora = iso => iso ? new Date(iso).toLocaleString('ca-ES', { dateStyle: 'short', timeStyle: 'short' }) : '—';

// ───────── els canals (§3.1) ─────────
const CANALS = {
  amazon: { nom: 'Amazon Music', url: t => 'https://music.amazon.com/search/' + encodeURIComponent(t) },
  youtube: { nom: 'YouTube Music', url: t => 'https://music.youtube.com/search?q=' + encodeURIComponent(t) },
  bandcamp: { nom: 'Bandcamp', url: t => 'https://bandcamp.com/search?q=' + encodeURIComponent(t) + '&item_type=a' },
  aimp: { nom: 'AIMP', url: null }
};
const NOMS_FISICS = { CD: 'CD', vinil: 'Vinil' };
// Obra IX b (§8.3, ACT-952, ACT-962): la llista sencera de Formats disponibles, amb «streaming» explícit.
const FORMATS = { CD: 'CD', 'CD 5.1': 'CD 5.1', SACD: 'SACD', vinil: 'Vinil', digital: 'Digital', streaming: 'Streaming', 'DVD/Blu-ray': 'DVD/Blu-ray' };
// AIMP s'obre donant-li un quart de segon de silenci (prova D bis de l'11-10). El fitxer viu en aquest mateix lloc.
const SILENCI = location.host + location.pathname.replace(/[^/]*$/, '') + 'so/silenci.mp3';
const AIMP_APP = () => 'intent://' + SILENCI + '#Intent;scheme=https;action=android.intent.action.VIEW;type=audio/mpeg;package=com.aimp.player;S.browser_fallback_url=' + encodeURIComponent(location.href) + ';end';

function enllac(canal, d) {
  const q = d.art + ' ' + d.tit;
  if (canal === 'bandcamp') {
    return d.bc ? { href: 'x-bandcamp://show_tralbum?tralbum_type=a&tralbum_id=' + d.bc, nota: "obre el disc a l'app", ext: false }
         : d.bce ? { href: B.hrefEnllac(d.bce), nota: "obre l'enllaç; el codi arriba de nit", ext: true }   // ACT-767, ACT-791
                 : { href: CANALS.bandcamp.url(q), nota: 'cerca: falta el codi', ext: true };
  }
  if (canal === 'aimp') return { href: AIMP_APP(), nota: "obre l'app; el disc el tries tu", ext: false };
  if (CANALS[canal]?.propi) return { href: '#', nota: "obre-ho tu: no en té l'adreça", ext: false, propi: CANALS[canal].nom };
  const c = CANALS[canal] || CANALS.amazon;
  return { href: c.url(q), nota: 'obre la cerca', ext: true };
}
const aAttrs = e => `href="${esc(e.href)}" ${e.ext ? 'target="_blank" rel="noopener"' : ''}${e.propi ? ` data-propi="${esc(e.propi)}"` : ''}`;
// Obra XXIX (ACT-1110): «Escoltar ara» va directe al canal del disc, sense preguntar-lo. Torna els atributs de l'enllaç, o null si
// s'ha de preguntar: el disc no té canal (es pregunta un cop i queda desat) o, a Lleida, hi és en físic («el disc o streaming?»).
// Camps: Edició.App d'escolta, Edició.Formats.
const anarHi = d => d?.app_escolta && CANALS[d.app_escolta] && !(estat.lloc === 'Lleida' && d.fisic)
  ? `${aAttrs(enllac(d.app_escolta, { art: d.art, tit: CX.titPlay(d), bc: d.bc, bce: d.bce }))} data-obre="${d.id}"` : null;
const aProper = pr => aAttrs(enllac(D.canalPerDefecte(db(), pr.aid), { art: pr.nom, tit: pr.proper_titol }));
// Els canals escrits a mà (v1.35) s'afegeixen als quatre de sempre cada vegada que es pinta.
function sincroCanals() {
  if (!A.estat.db) return;
  for (const k of Object.keys(CANALS)) if (CANALS[k].propi) delete CANALS[k];
  for (const nom of D.canalsPropis(A.estat.db)) CANALS['propi:' + nom] = { nom, url: null, propi: true };
}
const nomCanal = k => CANALS[k]?.nom || (k?.startsWith('propi:') ? k.slice(6) : k) || '—';
// «Un altre…»: el botó i el camp per escriure'l. El mateix a la targeta de disc nou i a la fulla del canal.
const altreCanal = (obert, on, val) => obert
  ? `<span class="sf-altre"><input id="inCanalNou" type="text" placeholder="Nom del canal" autocomplete="off"><button class="principal" data-afegeixcanal="${on}|${esc(val)}">Afegeix</button></span>`
  : `<button class="mes" data-obrealtrecanal="${on}|${esc(val)}">Un altre…</button>`;

// ───────── estat de la pantalla ─────────
const estat = { superficie: 'entrada', sub: 'rot', ordena: false, ordreTmp: null, artista: null, escoltant: null, ultima: null, lloc: 'Fora', gps: 'Encara no s\'ha mirat la ubicació.' };

// ───────── avisos, fulls, desat ─────────
function avisa(txt, desfes) {
  PG.treu();
  $('#avisTxt').textContent = txt; $('#avis').classList.add('obert');
  $('#avisBt').style.display = desfes ? 'inline' : 'none'; estat.ultima = desfes || null; AV.colloca();
  clearTimeout(window._t); window._t = setTimeout(() => $('#avis').classList.remove('obert'), AV.DURA);
}
// complet: les fitxes i La Cabina ocupen tota la pantalla, com la safata (3-11, Ricard). Les fulles d'acció ràpida
// (la nota, el ▶ del grup, el canal…) es queden a mitja pantalla, perquè el fons fa de context.
function obreFull(h, complet = false) {
  estat.resoltaOberta = null;
  // ACT-742 (7): una fulla que s'obre des de la fitxa (la fitxa és oberta i la fulla la substitueix) és a pantalla completa,
  // per homogeneïtat. Es tanca amb «← Tornar», que torna a la fitxa. Fora de la fitxa (la safata, «Un altre…»), com sempre.
  const f = $('#full'), cadena = f.classList.contains('obert') ? f.dataset.cadena : null;
  if (cadena) complet = true; else delete f.dataset.cadena;
  $('#full').innerHTML = '<button class="torna-full" data-tornafull="1">← Tornar</button>' + h;
  $('#full').classList.toggle('complet', complet);
  apuntaPantalla();
  $('#full').classList.remove('nota-sortida');
  $('#full').classList.add('obert'); $('#fons').classList.add('obert'); $('#full').scrollTop = 0;
  I.omple($('#full'));
}
function tancaFull() {
  const f = $('#full');
  delete f.dataset.cadena; estat.deSortida = false;
  // Tancar la fulla de puntuar sense tocar res desfà tota la sortida: el disc continua en rotació (decisió B de Ricard, 30-10).
  // Per treure'l sense nota, «Encara no».
  if (f.dataset.encaraNo) {
    delete f.dataset.encaraNo;
    const b = estat.abansSortida; estat.abansSortida = null;
    // Si has tocat els tags però no la nota, el disc continua en rotació i els tags es queden: són judici sobre el disc,
    // no sobre la sortida (invenció de Claude del 31-10, per validar).
    const tg = estat.tagsSortida; estat.tagsSortida = null; estat.sortint = null;
    if (b) { A.restaura(b).then(async r => { puntBrut = true; if (tg) await fes(D.desaTags(tg.id, tg.album_id, tg), null, { desfes: false }); pinta(); marcaDesat(r); });
             avisa(tg ? 'Sense nota: el disc continua en rotació, i els tags que has tocat es queden.' : 'Sense tocar res: el disc continua en rotació.'); }
  }
  f.classList.remove('obert'); $('#fons').classList.remove('obert'); apuntaPantalla();
  if (estat.dubteProper) setTimeout(obreDubteProper, 250);
  else if (estat.dubteRelleu) setTimeout(obreRelleu, 250);
}
// «Tens X en rotació. El traiem?» (obra XXXII): després d'«Era aquest el proper?», si n'hi ha, i quan no hi ha cap fulla oberta.
function obreRelleu() {
  const x = estat.dubteRelleu; if (!x || estat.dubteProper || $('#full').classList.contains('obert')) return;
  estat.dubteRelleu = null; obreFull(RL.full(x, esc));
}
// «Era aquest el proper?» (ACT-812, 1.1): una sola vegada, quan entra en rotació un disc de l'artista que no és el proper.
// Si hi ha una fulla oberta, espera que es tanqui.
function obreDubteProper() {
  const x = estat.dubteProper; if (!x || $('#full').classList.contains('obert')) return;
  estat.dubteProper = null;
  obreFull(`<h3>Era aquest el proper?</h3><p>El proper de ${esc(x.nom)} era «${esc(x.proper)}». Ara ha entrat en rotació «${esc(x.titol)}».</p>
    <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-eraproper="${x.aid}">Sí, era aquest</button>
      <button class="bt" data-tornafull="1">No: el proper s'espera</button></div>`);
}
// «Sense desar» (ACT-750 a): un toc de Ricard que encara espera la calma o la pujada, o una pujada que ha fallat. El que
// han llegit les lectures automàtiques i espera el rellotge de 30 s no ho és: és a la còpia del mòbil i puja sol.
const ESPERA_NORMAL = ['obrint', 'en espera'];
function marcaDesat(r) {
  const pendent = A.estat.pendent;
  if (r && r.motiu === 'sense connectar amb el Drive') document.body.classList.add('desconnectat');
  if (r?.desat) estat.desatFallat = false; else if (r && !ESPERA_NORMAL.includes(r.motiu)) estat.desatFallat = true;
  $('#desat').classList.toggle('visible', !!pendent && (A.estat.manual || !!estat.desatFallat));
  if (r && !r.desat && !ESPERA_NORMAL.includes(r.motiu) && !document.body.classList.contains('desconnectat')) {
    // Si el que hi ha pendent són només lectures de la màquina (ListenBrainz, sonda, bústia), no és un conflicte: es torna a
    // obrir l'arxiu del Drive en silenci i es tornen a fer (ACT-492). El sortia en tornar a primer pla amb dos mòbils (3-11).
    if (r.motiu === 'conflicte' && !A.estat.manual) { connecta(false); return; }
    if (r.motiu === 'conflicte') avisa('L\'arxiu ha canviat en un altre lloc: torna a connectar per triar quin mana.');
    else avisa('Encara no s\'ha pogut desar al Drive (' + r.motiu + '). Queda en aquest mòbil i es torna a provar sol.');
  }
}

addEventListener('tria-desat', () => { marcaDesat(); refrescaCabina(); });   // obra XV (ACT-1048 2): La Cabina es torna a pintar en acabar cada desat   // l'avís «sense desar» es torna a mirar a cada pujada acabada (arreglo 20-11)
// Fer un canvi: s'escriu a l'arxiu, es pinta de seguida i es desa. «Desfés» torna l'arxiu a com era abans.
async function fes(fn, text, { desfes = true, abans = null, auto = false, proper = true } = {}) {
  abans = abans || A.estat.db.export();
  let res;
  const rotAbans = auto || !proper ? null : PR.enRotacio(A.estat.db);   // ACT-812 (1.1): què entra en rotació amb aquest canvi
  // Les Piles (ACT-707, ACT-744): dins de cada canvi, les entrades que una escolta nova ha tret de la seva Pila.
  const p = A.canvia(d => { res = fn(d); P.sortides(d); DC.descobreix(d); }, { auto });   // obra XXXVI: la portada d'una part s'obre quan passa a viva
  if (!auto) puntBrut = true;   // ACT-796: un canvi seu (no una lectura automàtica) pot moure Afinació
  pinta();
  if (rotAbans) { const nous = [...PR.enRotacio(A.estat.db)].filter(id => !rotAbans.has(id)), dub = nous.length ? PR.dubtesProper(A.estat.db, nous) : [];
                  const rl = nous.length ? RL.dubtes(A.estat.db, nous, rotAbans) : [];
                  if (rl.length) { estat.dubteRelleu = rl[0]; setTimeout(obreRelleu, 350); }
                  if (dub.length) { estat.dubteProper = dub[0]; setTimeout(obreDubteProper, 350); } }
  if (text) avisa(typeof text === 'function' ? text(res) : text,
    desfes ? async () => { estat.dubteRelleu = null; delete $('#full').dataset.encaraNo; if ($('#full').classList.contains('obert')) tancaFull();
                           const r = await A.restaura(abans); puntBrut = true; pinta(); marcaDesat(r); } : null);
  marcaDesat();
  const r = await p; marcaDesat(r);
  return res;
}

// Una durada nova: es tornen a calcular les escoltes d'aquesta edició, de la primera endavant (ACT-582, ACT-738). Sense cap
// escolta, no hi ha res a calcular.
function recalculaEdicio(y, id) { const d = E.desDeEdicions(y, [id]); return d ? E.recalcula(y, { desDe: d }) : null; }

// ───────── pintar ─────────
function pinta() {
  if (!A.estat.db) return;
  sincroCanals();
  try { estat.enPiles = P.edicionsEnPiles(db()); estat.colorsPila = P.colorsPiles(db()); } catch { estat.enPiles = null; }
  pintaReixa(); pintaFiles(); pintaHistorial(); pintaSafata(); alertaCopia(); if (puntBrut) { puntBrut = false; programaPunt(); } pintaPiles(); pintaSegells();
  if (estat.superficie === 'prestatgeria') pintaPrestatgeria();
  if (estat.superficie === 'artista') { if (estat.fitxaSegell) pintaSegellA(estat.fitxaSegell); else if (estat.artista) pintaArtista(estat.artista); }
  if (estat.superficie === 'cabina') pintaCabina();
  I.omple();
}

// Les agrupacions (§7.5). Un àlbum és d'un sol grup (Àlbum.Conjunt). La portada combinada ensenya com van sonar els
// discos l'última vegada (ACT-443): els que van sonar «d'una tirada» —dins d'una finestra de 24 hores (ACT-446)— surten
// junts, i la resta, solts. Un grup sense escoltes surt junt (ACT-444), i el ▶ ni junta ni separa: només ordena.
// Només hi surten els discos del grup que són en rotació (ACT-430). El grup ocupa el lloc del seu disc més recent.
const perOrdre = (x, y) => (x.posicio || 99) - (y.posicio || 99) || x.id - y.id;
function junts(rot, nom, fg = E.grupsAmbEscoltes(db())) {
  const j = E.juntsARotacio(fg.get(nom));                 // null: cap escolta, junts tots
  const m = rot.filter(x => x.conjunt === nom && (j === null || j.has(x.album_id))).sort(perOrdre);
  return m.length > 1 ? m : [];
}
function grups(rot) {
  const fg = E.grupsAmbEscoltes(db());
  const fets = new Set(), out = [], dins = new Map();
  for (const nom of new Set(rot.map(d => d.conjunt).filter(Boolean))) for (const x of junts(rot, nom, fg)) dins.set(x.id, nom);
  for (const d of rot) {
    const nom = dins.get(d.id);
    if (!nom) { out.push(d); continue; }
    if (fets.has(nom)) continue; fets.add(nom);
    out.push({ grup: nom, membres: rot.filter(x => dins.get(x.id) === nom).sort(perOrdre) });
  }
  return out;
}
const membresDe = nom => junts(D.rotacio(db()), nom);
// El títol d'un grup: el del primer disc, i dels altres només el que els distingeix (decisió de Ricard, 31-10).
// «Careful Now + Unmasked», «Infinitati + Intrusion Dubs + Variant Immersions».
function titolGrup(nom, m) {
  return D.nomsGrups(db())[nom] || titolAuto(nom, m);     // el que hi ha posat Ricard, si n'hi ha (ACT-520)
}
function titolAuto(nom, m) {
  const re = new RegExp('^' + nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*', 'i');
  return m.map((x, i) => i === 0 ? x.titol : (x.titol.replace(re, '').replace(/^\((.*)\)$/, '$1').trim() || x.titol)).join(' + ');
}
function tileGrup(g, prefs, marca = '') {
  const m = g.membres, arts = [...new Set(m.map(x => x.art))].join(' · ');
  const total = m.every(x => x.min) ? m.reduce((s, x) => s + x.min, 0) : null;
  // El títol sempre hi és, sota la imatge: si la portada no arriba, el tros no es queda buit (4-11, Infinitati).
  const trossos = m.slice(0, 4).map(x => `<span class="tros"><i>${esc(x.titol)}</i>${x.portada ? IMG(x.portada) : ''}</span>`).join('');
  const pref = m.some(x => prefs.has(x.artista_id)) ? ' pref' : '';
  return `<div class="disc grup${pref}">
      <button class="coberta collage amb-img n${Math.min(m.length, 4)}" data-grup="${esc(g.grup)}" aria-label="Grup ${esc(g.grup)}">
        <span class="trossos">${trossos}</span>${total ? `<span class="durada">${total}′</span>` : `<span class="durada falta">falta la durada</span>`}
      </button><button class="escoltar" data-grupplay="${esc(g.grup)}" aria-label="Escoltar ${esc(g.grup)}">▶</button>${marca}
      <button class="nom-sota" data-grup="${esc(g.grup)}" tabindex="-1"><span><b>${esc(titolGrup(g.grup, m))}</b><i>${esc(arts)}</i></span></button>
      <div class="peu"><span class="part">${m.length} discos junts</span></div>
    </div>`;
}
// El ▶ d'un grup no pot llançar-los tots: les apps de fora obren un disc cada vegada.
// Obre una fulla amb els discos en ordre, cadascun amb el seu ▶ i la seva fitxa (proposta de Claude acceptada el 31-10).
function fullGrupEscolta(nom) {
  const m = membresDe(nom);
  if (!m.length) { fullGrup(nom); return; }
  obreFull(`<h3>${esc(titolGrup(nom, m))}</h3><p>${m.length} discos que van junts${m.every(x => x.min) ? ' · ' + m.reduce((s, x) => s + x.min, 0) + '′ en total' : ''}.</p>
    <div class="llista-grup">${m.map((x, i) => {
      const e = x.app_escolta ? enllac(x.app_escolta, { art: x.art, tit: x.titol, bc: x.bc, bce: x.bce }) : null;
      return `<div class="membre">
        <button class="mini" data-fitxa="${x.id}">${x.portada ? IMG(x.portada) : ''}</button>
        <button class="txt" data-fitxa="${x.id}"><b>${i + 1}. ${esc(x.titol)}</b><small>${esc(x.art)}${x.min ? ' · ' + x.min + '′' : ''}</small></button>
        ${e ? `<a class="play" ${aAttrs(e)} data-obre="${x.id}" aria-label="Escoltar ${esc(x.titol)}">▶</a>` : `<button class="play" data-escoltar="${x.id}">▶</button>`}
      </div>`; }).join('')}</div>
    <p class="gris" style="font-size:12px">Toca un títol per obrir-ne la fitxa. <button class="sf-link" style="padding:0" data-fitxagrup="${esc(nom)}">La fitxa del grup</button>: el nom, i afegir-hi o treure'n discos.</p>`);
}
// La fitxa del grup (2-11, proposta de Ricard): on es veuen tots els discos del grup, en rotació o no, i on es canvia el
// nom i s'hi afegeixen o se'n treuen discos. La fitxa d'un disc només porta «obre el grup» o, si no en té, «agrupa'l amb…».
function fullGrup(nom) {
  const m = D.grup(db(), nom);
  if (!m.length) { tancaFull(); return; }
  estat.grupObert = nom;
  const total = m.every(x => x.min) ? m.reduce((a, x) => a + x.min, 0) : null, nRot = m.filter(x => x.rotacio_actual).length;
  const propi = D.nomsGrups(db())[nom];
  obreFull(`<h3>${esc(titolGrup(nom, m))}</h3>
    <p>${m.length} discos${total ? ' · ' + total + '′ en total' : ''} · ${nRot ? (nRot === m.length ? 'tots en rotació' : nRot + ' en rotació') : 'cap en rotació'}
      ${propi ? `<br><small class="gris">El nom l'has posat tu. El de la màquina: ${esc(titolAuto(nom, m))}.</small>` : ''}</p>
    <div class="barra-accions" style="position:static;padding:0 0 10px"><button class="bt" data-nomgrup="${m[0].id}">Canvia-li el nom</button>
      <button class="bt" data-agrupa="${m[0].id}">Afegeix-hi un disc</button></div>
    <div class="llista-grup">${m.map((x, i) => `<div class="membre">
        <button class="mini" data-fitxa="${x.id}">${x.portada ? IMG(x.portada) : ''}</button>
        <button class="txt" data-fitxa="${x.id}"><b>${i + 1}. ${esc(x.titol)}</b><small>${esc(x.art)}${x.min ? ' · ' + x.min + '′' : ''}${x.rotacio_actual ? ' · en rotació' : ''}</small></button>
        <button class="treu" data-treugrup="${x.id}" aria-label="Treu ${esc(x.titol)} del grup">treu-lo</button>
        ${botoPlay(x, 'play')}
      </div>`).join('')}</div>
    <p class="gris" style="font-size:12px">${m.length === 2 ? 'Si en treus un, el grup es desfà: un grup d\'un sol disc no és un grup.' : 'Un disc que s\'afegeix va al final.'}${propi ? ' Si el grup es desfà, el nom es perd.' : ''}</p>`, true);
}

function botoPlay(d, classe) {
  if (d.esperant) return '';
  return d.app_escolta
    ? `<a class="${classe}" ${aAttrs(enllac(d.app_escolta, { art: d.art, tit: CX.titPlay(d), bc: d.bc, bce: d.bce }))} data-obre="${d.id}" aria-label="Escoltar ara ${esc(d.titol)}">▶</a>`
    : `<button class="${classe}" data-escoltar="${d.id}" aria-label="Escoltar ara ${esc(d.titol)}">▶</button>`;
}
function pintaReixa() {
  const rot = D.rotacio(db()), prefs = D.artistesPreferents(db());
  let segs; try { segs = SG.edicionsDeSegellsPreferents(db()); } catch { segs = new Set(); }   // obra G (7.8): marc platejat
  // Obra XIX (ACT-1070): les preguntes 8 i 9, a la franja de baix, en l'ordre de les rajoles; cada rajola amb pregunta, la seva marca.
  const tots = grups(rot), ordre = tots.flatMap(d => d.grup ? d.membres.map(x => x.id) : [d.id]);
  const qs = FR.preguntes(db(), ordre), ambQ = new Set(qs.map(x => x.id));
  pintaFranja(qs);
  const marxa = estat.minuts ? TR.enMarxa(db()) : null;   // obra XXXII: el que queda d'un disc començat, i els trams
  $('#reixa').innerHTML = FT.filtra(tots, estat.minuts, x => x.grup ? FT.minutsRot(x) : TR.opcions(x, marxa)).map(d => { if (d.grup) return tileGrup(d, prefs, FR.marca(d.membres.map(x => x.id).filter(id => ambQ.has(id))));   // obra XV: el filtre de temps (ACT-1046)
    const part = d.esperant
      ? `<span class="part">esperant</span><button class="repren" data-repren="${d.id}">Reprèn</button>`
      : (d.viva ? `<span class="part">${d.viva.nom ? esc(d.viva.nom) + ' · ' : ''}part ${d.viva.numero}/${d.parts.length}</span>` : '');
    const tags = T.curts(d.album_tags, d.tags).map(t => `<span class="tag">${esc(t)}</span>`).join('');
    const encaix = d.encaix ? `<span class="part encaix">${esc(d.encaix.txt)}</span>` : '';
    const dur = d.esperant ? '' : (d.min ? `<span class="durada">${d.encaix?.m || d.min}′</span>` : `<span class="durada falta">falta la durada</span>`);
    const tit = d.viva?.nom && d.parts.length ? d.titol : d.titol;
    const canal = d.app_escolta;
    const play = d.esperant ? '' : (canal
      ? `<a class="escoltar" ${aAttrs(enllac(canal, { art: d.art, tit: CX.titPlay(d), bc: d.bc, bce: d.bce }))} data-obre="${d.id}" aria-label="Escoltar ara ${esc(tit)}">▶</a>`
      : `<button class="escoltar" data-escoltar="${d.id}" aria-label="Escoltar ara ${esc(tit)}">▶</button>`);
    return `<div class="disc${prefs.has(d.artista_id) ? ' pref' : ''}${segs.has(d.id) ? ' seg' : ''}">
      <button class="coberta ${d.portada ? 'amb-img' : ''}" data-fitxa="${d.id}" aria-label="Fitxa de ${esc(tit)}">
        ${d.portada ? IMG(d.portada) : ''}${icoPila(d.id, true)}<span class="a">${esc(d.art)}</span><span class="t">${esc(tit)}</span><span class="filet"></span>${dur}
      </button>${play}${ambQ.has(d.id) ? FR.marca([d.id]) : ''}
      <button class="nom-sota" data-fitxa="${d.id}" tabindex="-1"><span><b>${esc(tit)}</b><i>${esc(d.art)}</i></span></button>
      <div class="peu">${encaix}${part}${tags}</div>
    </div>`;
  }).join('') || `<p class="subtitol" style="margin:6px 0 0">${estat.minuts ? FT.buit(estat.minuts) : 'No hi ha cap disc en rotació.'}</p>`;
}

// Obra XIX (ACT-1070): la franja. Sense preguntes, amagada (la pantalla queda exactament com abans).
let preguntesFranja = [];
function pintaFranja(qs = preguntesFranja) {
  preguntesFranja = qs; const f = $('#franjaRot'); if (!f) return;
  f.innerHTML = FR.html(qs, IMG, id => anarHi(D.edicio(db(), id) || D.fitxa(db(), id))); f.hidden = !qs.length;
  if (qs.length) I.omple(f);
}

// El «proper» és un títol sense fitxa (§7.7, v1.34): el ▶ no pot obrir el disc, només buscar-lo al canal de l'artista.
function playPreferent(p) {
  if (p.rot) return botoPlay(p.rot, 'fplay');
  if (!p.proper_titol) return '';
  // Obra XVI (ACT-1058 2): el proper pot viure a una altra fitxa de la Persona; el ▶ busca amb el seu nom i el seu canal.
  const canal = D.canalPerDefecte(db(), p.proper_aid || p.artista_id), e = enllac(canal, { art: p.proper_art || p.nom, tit: p.proper_titol });
  return `<a class="fplay cerca" ${aAttrs(e)} aria-label="Busca ${esc(p.proper_titol)} a ${esc(nomCanal(canal))}">▶</a>`;
}
function pintaFiles() {
  let ps = D.preferents(db());
  if (estat.ordena && estat.ordreTmp) ps = estat.ordreTmp.map(id => ps.find(p => p.id === id)).filter(Boolean);
  else ps = R.ordenaPreferents(db(), ps);   // ACT-775: l'ordre triat; només Manual s'arrossega
  const manual = R.ordrePref() === 'manual', sel = $('#ordrePref');
  if (sel && sel.value !== R.ordrePref()) sel.value = R.ordrePref();
  $('#btOrdena').hidden = !manual && !estat.ordena;
  $('#files').classList.toggle('ordenant', estat.ordena);
  $('#files').innerHTML = ps.map((p, i) => {
    const r = p.rot, foto = p.retrat || r?.portada || null;
    const linia = r ? `Ara estudies <em>${esc(r.titol)}</em>` : (p.proper_titol ? `El proper: <em>${esc(p.proper_titol)}</em>${p.propers_n > 1 ? ` <small>+${p.propers_n - 1}</small>` : ''}` : '');   // obra XVII (ACT-1062 1)
    const mou = estat.ordena ? `<span class="mou">
        <button data-mou="${i}:-1" aria-label="Amunt" ${i === 0 ? 'disabled' : ''}>▲</button>
        <button data-mou="${i}:1" aria-label="Avall" ${i === ps.length - 1 ? 'disabled' : ''}>▼</button></span>
        <button class="nansa" aria-label="Arrossega ${esc(p.nom)}">⠿</button>` : '';
    const cob = r?.portada ? `<span class="cob-fila">${IMG(r.portada)}</span>` : '';
    return `<div class="fila" data-fila="${p.id}">
      <button class="fila-cap" data-artista="${p.id}">
        <span class="foto ${!p.retrat && foto ? 'quadrat' : ''} ${r ? 'viu' : ''}">${esc(inicials(p.nom))}${foto ? IMG(foto) : ''}</span>
        <span class="fila-txt"><span class="nom">${esc(p.nom)}</span>${linia ? `<span class="estat">${linia}</span>` : ''}</span>${cob}
      </button>${estat.ordena ? '' : playPreferent(p)}${mou}
    </div>`;
  }).join('') || `<p class="subtitol" style="margin:12px 0 0">Encara no hi ha cap artista preferent.</p>`;
  I.omple($('#files'));   // ACT-768 (d): «Ordena la llista» torna a pintar les files sense passar per pinta(): les fotos, també
}

// Obra VIII (ACT-884 c, ACT-887 b, ACT-888): una fitxa per a tots els artistes de l'arxiu; estat.artista és Artista.id (abans,
// Preferent.id, i només n'hi havia per als preferents). La imatge, amb la regla del 10-10 (la foto o, si no, la portada de
// l'últim que ha sonat), es busca en obrir si encara no n'hi ha (la sonda d'un sol artista); tocar-la la canvia; l'estrella
// el posa o el treu de preferents. Les tres portades, «por escucha»; «Tots els seus discos», Tots els discos filtrat.
// Al preferent, el seu proper i els veïns com abans: el proper en un sol lloc (ACT-887 f) queda per a l'obra VIII b.
const blocTres = (tres, n, tipus, clau) => n ? `<div class="tres-port">${tres.map(e => `<button class="tp" data-fitxa="${e.id}"><span class="tp-cob">${esc(inicials(e.titol))}${e.portada ? IMG(e.portada) : ''}</span><small>${esc(e.titol)}</small></button>`).join('')}</div>
    <button class="afegeix sota" data-seusdiscos="${tipus}:${esc(String(clau))}">Tots els seus discos · ${n}</button>` : '';
const estrella = (attr, val, ja, nom) => `<button class="estrella${ja ? ' ja' : ''}" data-${attr}="${esc(String(val))}" aria-pressed="${ja}" aria-label="${ja ? esc(nom) + ' és preferent: toca per treure\'l' : 'Fes preferent ' + esc(nom)}">${ja ? '★ Preferent' : '☆ Fes-lo preferent'}</button>`;
function pintaArtista(aid) {
  const a = RA.artista(db(), aid);
  if (!a) { vesA('faristol'); sub('pref'); return; }
  const p = a.pid ? D.preferents(db()).find(x => x.id === a.pid) : null;
  // Obra VIII b (ACT-912 a ACT-914): el proper, per a tots els artistes (Artista.proper_titol), en una sola fulla, «El proper
  // de X», amb la discografia sencera; sense els botons d'anterior i següent. Triar-lo no fa preferent ningú.
  // Obra XVI b (ACT-1058 2): el proper es llegeix per l'abast (el seu o el d'una altra fitxa de la Persona), com a la fila del
  // preferent; «Escoltar ara» i «Treu-lo» van a la fitxa on viu, i si és d'un altre projecte se'n diu el nom.
  // Obra XVII (ACT-1062): un proper per àlies, i la pàgina els ensenya tots, el de la fitxa primer.
  const prs = AB.propersDelAbast(db(), a.id);
  const r = a.rot, pt = prs[0]?.proper_titol || null;
  const blocProper = prs.map((pr, i) => `<div class="marcador"><p class="cita">El proper: ${esc(pr.proper_titol)}${pr.aid !== a.id ? ` <small>· ${esc(pr.nom)}</small>` : ''}.</p>${i ? '' : `<p>Quan aquest disc entri en rotació, aquesta nota s'esborra. Si n'entra un altre seu, la nota s'espera.</p>`}
        <div class="proper-botons"><a class="bt principal" ${aProper(pr)} data-escproper="${pr.aid}">Escoltar ara</a>
        <button class="bt" data-posaproper="${pr.aid}">Posa'l en rotació</button>
        <button class="bt menor" data-properde="${a.id}">Canvia'l</button><button class="bt menor" data-treuproper="${pr.aid}">Treu-lo</button></div></div>`).join('');
  const darrer = !r && !pt && p ? PR.darrerQueHaSonat(db(), a.id) : null;
  const cos = `${r ? `<div class="marcador ${r.portada ? 'amb-cob' : ''}">${r.portada ? `<span class="cob-fila">${IMG(r.portada)}</span>` : ''}<div><p class="cita">Ara estudies ${esc(r.titol)}.</p><p>És a En Rotació.</p></div></div>` : ''}${blocProper}
    ${!r && !pt && p ? (darrer ? `<div class="marcador"><p class="cita">L'últim que ha sonat: ${esc(darrer)}.</p><p>A «El proper de ${esc(a.nom)}» surt marcat.</p></div>`
      : `<div class="marcador"><p class="cita">Encara no ha sonat res seu.</p><p>La màquina només sap el que passa des del dia que arrenca. Quan arribin les escoltes, sortirà aquí.</p></div>`) : ''}
    ${blocTres(a.tres, a.n, 'artista', a.id)}
    ${pt ? '' : `<div class="canals" style="margin-top:14px"><button data-properde="${a.id}">Tria el proper <small>${r ? 'el que vols escoltar després' : 'de tota la seva discografia'}</small></button></div>`}`;
  $('#s-artista').innerHTML = `<button class="enrere" data-tornar="1">← Tornar</button>
    <div class="cap-artista centrada">${fonsCap(a.imatge)}
      <button class="retrat-gran" data-fotoartista="${a.id}" aria-label="Canvia la foto de ${esc(a.nom)}">${esc(inicials(a.nom))}${a.imatge ? IMG(a.imatge) : ''}</button>
      <div><h1>${esc(a.nom)}</h1>${estrella('estrella', a.id, !!p, a.nom)}</div>
    </div>
    ${XB.membres(db(), a.id).length ? XB.blocMembres(db(), a, esc) : ''}
    ${cos}
    ${XB.membres(db(), a.id).length ? '' : XB.blocMembres(db(), a, esc)}`;
  I.omple($('#s-artista'));
  sondaUnArtista(a);
}
// La foto «buscada solo al abrir la ficha» (ACT-884 c): la mateixa sonda que la dels preferents, per a un sol artista, un cop
// per setmana com a molt (es recorda en aquest mòbil, com la sonda de sempre). Mai trepitja una foto ni un rebuig.
async function sondaUnArtista(a) {
  if (a.retrat || a.retrat_origen || !navigator.onLine) return;
  const p = provats(); if (p['a' + a.id] && Date.now() - p['a' + a.id] < SETMANA) return;
  apunta('a' + a.id);
  try { const r = await I.sondaRetrat({ id: a.id, nom: a.nom }); if (r) fes(D.posaRetratSonda([[a.id, r]]), null, { desfes: false, auto: true }); } catch {}
}
// La fitxa d'un segell (ACT-887 b): per a qualsevol nom de segell de l'arxiu (Edició.segell). El logo, només per als
// preferents; la resta, les inicials en rodó. L'estrella el posa o el treu de Segells Preferents; al preferent, el seu full
// de sempre (el proper, el logo, l'anterior i el següent pel número de catàleg).
function pintaSegellA(nom) {
  const s = RA.segell(db(), nom); if (!s) { vesA('faristol'); sub('pref'); return; }
  $('#s-artista').innerHTML = `<button class="enrere" data-tornar="1">← Tornar</button>
    <div class="cap-artista centrada cap-segell">${fonsCap(s.logo || s.rot?.portada || null)}
      ${s.sid ? `<button class="retrat-gran segell${s.logo ? ' logo' : ''}" data-segell="${s.sid}" aria-label="El logo i el proper de ${esc(s.nom)}">${esc(inicials(s.nom))}${s.logo ? IMG(s.logo) : ''}</button>`
              : `<span class="retrat-gran segell">${esc(inicials(s.nom))}</span>`}
      <div><h1>${esc(s.nom)}</h1>${SG.esEstat(s.nom) ? '' : estrella('estrellaseg', s.nom, !!s.sid, s.nom)}</div>
    </div>
    ${s.rot ? `<div class="marcador ${s.rot.portada ? 'amb-cob' : ''}">${s.rot.portada ? `<span class="cob-fila">${IMG(s.rot.portada)}</span>` : ''}<div><p class="cita">Ara estudies ${esc(s.rot.titol)}.</p><p>${esc(s.rot.art)}</p></div></div>` : ''}
    ${blocTres(s.tres, s.n, 'segell', s.nom)}
    ${s.sid ? `<div class="canals" style="margin-top:14px"><button data-segell="${s.sid}">El proper i el logo <small>el proper, del catàleg sencer</small></button></div>` : ''}`;
  I.omple($('#s-artista'));
}
// Obrir la fitxa d'un artista o d'un segell, des d'on sigui: es recorda d'on es venia (la pantalla i, si n'hi havia, la fitxa
// del disc), perquè «← Tornar» hi torni (ACT-880: les fitxes s'obren unes des d'altres).
function abansDeFitxa() {
  const f = $('#full'), fitxa = f.classList.contains('obert') ? +f.dataset.cadena || null : null;
  if (estat.superficie !== 'artista') estat.abansArtista = { sup: estat.superficie, sub: estat.sub, psub: estat.psub, fitxa };
  N.apuntaAlcada('artista', { sup: estat.superficie, sub: estat.sub });
  tancaFull();
}
function obreArtista(aid) { if (!aid) return; abansDeFitxa(); estat.fitxaSegell = null; estat.artista = +aid; pintaArtista(estat.artista); vesA('artista'); }
function obreSegell(nom) { if (!nom) return; abansDeFitxa(); estat.artista = null; estat.fitxaSegell = nom; pintaSegellA(nom); vesA('artista'); }
// Obra X b (ACT-977): la fulla de la casella Membres (obraXb.js). Busca entre els artistes de l'arxiu, afegeix i treu
// (Artista.membres); el disc de la col·laboració surt a la fitxa de cada membre (ACT-959).
function fullMembres(aid) {
  obreFull(XB.fullaMembres(db(), aid, esc));
  const inp = $('#inMembre'); if (inp) inp.oninput = () => { const c = $('#mbResultats'); if (c) c.innerHTML = XB.resultatsMembres(db(), aid, inp.value, esc); };
}
function refrescaMembres(aid) {
  const c = $('#mbActuals'); if (c) c.innerHTML = XB.actualsMembres(db(), aid, esc);
  const inp = $('#inMembre'), r = $('#mbResultats'); if (inp && r) r.innerHTML = XB.resultatsMembres(db(), aid, inp.value, esc);
}

// Obra IX (g), ACT-956: la capçalera de la Maqueta 4 (llenç 399eba99, versió 1795971416-5447, project/Main.dc.html) a les
// fitxes de l'artista, del segell i del disc: la foto centrada a dalt, el nom i els textos centrats, i un fons «ambient» amb la
// mateixa imatge difuminada (faristol.css: blur 38 px, saturació 1,5, opacitat 0,55, 300 px d'alt). Sense imatge, sense fons.
// Funciona sense connexió: és la imatge ja desada (IMG i I.omple). Botons i enllaços, els mateixos: només fons i centrat.
const fonsCap = ref => ref ? `<span class="cap-fons" aria-hidden="true">${IMG(ref)}</span>` : '';

// ───────── «El proper de X» (obra VIII b, ACT-912, ACT-913) ─────────
// Una sola fulla per triar el proper d'un artista: la discografia sencera en el moment (MusicBrainz, discografia.js) i
// «Escriu-lo tu»; sense connexió, només això. Marca l'últim disc que ha sonat (Escolta.data_hora) i s'obre situada en ell;
// per dalt si no hi ha escoltes o si el títol no casa. Substitueix l'anterior i el següent (ACT-626, ACT-646), que ja no hi són.
const substitueix = proper => proper
  ? `<p class="substitueix">Substitueix «${esc(proper)}»: el que triïs passa a ser el proper.</p>`
  : `<p>El que triïs passa a ser el proper.</p>`;
function fullProperDe(aid) {
  const a = RA.artista(db(), aid); if (!a) return;
  const nomsDe = id => { let vs = []; try { vs = JSON.parse(db().exec('SELECT variants FROM artista WHERE id = ' + (+id))[0]?.values[0][0] || '[]'); } catch {}
    const n = db().exec('SELECT nom_canonic FROM artista WHERE id = ' + (+id))[0]?.values[0][0];
    return new Set([n, ...vs].map(V.norm).filter(Boolean)); };   // Artista.nom_canonic i variants, per reconèixer-lo a fora
  // Obra XVI (ACT-1058 1): la discografia de cada fitxa de la Persona (primer la pròpia), junta i per data.
  const projectes = AB.projectes(db(), aid).map(x => ({ aid: x.id, art: x.nom, noms: nomsDe(x.id) }));
  const pr = AB.properDelAbast(db(), aid);
  estat.vei = { aid, llista: true, art: a.nom, noms: projectes[0].noms, projectes, candidats: [], marca: PR.darrerQueHaSonat(db(), aid) };
  // Obra XVII (ACT-1062): amb més d'un àlies, el triat substitueix només el del seu projecte.
  const prs = AB.propersDelAbast(db(), aid), quin = projectes.length > 1
    ? (prs.length ? `<p class="substitueix">El que triïs substitueix només el proper del seu projecte: ${prs.map(x => `«${esc(x.proper_titol)}» (${esc(x.nom)})`).join(' · ')}.</p>` : `<p>El que triïs passa a ser el proper del seu projecte.</p>`)
    : substitueix(pr?.proper_titol || a.proper_titol);
  obreFull(`<h3>El proper de ${esc(a.nom)}</h3><p>Tota la discografia, per data${estat.vei.marca ? ` · marcat, l'últim que ha sonat` : ''}.</p>${quin}
    <div class="canals" id="veins"><p class="subtitol">Cercant…</p></div>`, true);
  cercaVei();
}
let cercaVeiN = 0;
async function cercaVei(mbid = null) {
  const v = estat.vei; if (!v) return;
  const n = ++cercaVeiN;
  const escriu = v.aid ? `<button data-triaproper="${v.aid}">Escriu-lo tu <small>si la cerca no el troba</small></button>` : '';   // ACT-812 (1.3), ACT-912
  // Obra IX (b), ACT-954: quan la cerca falla, «Reintenta» i «Escriu-lo tu» surten sempre, també amb connexió; i aquí
  // mateix, perquè l'«enrere» no porti a una altra pantalla i el moment es perdi.
  const reintenta = `<button data-reintentavei="${mbid ? esc(mbid) : '1'}">Reintenta <small>torna a buscar ara</small></button>`;
  const multi = !mbid && (v.projectes?.length || 0) > 1;
  const r = !navigator.onLine ? { sense: true } : multi ? await discografiaJunta(v.projectes) : await V.discografia({ art: v.art, noms: v.noms, mbid });
  if (n !== cercaVeiN || !$('#veins')) return;
  const caixa = $('#veins');
  if (r.sense) { caixa.innerHTML = '<p class="subtitol">Sense connexió: escriu-lo tu, o torna-ho a provar quan n\'hi hagi.</p>' + reintenta + escriu; return; }
  if (r.error) { caixa.innerHTML = `<p class="subtitol">MusicBrainz no respon (${esc(r.error)}), ni després de ${V.REINTENTS_MB} reintents, i iTunes tampoc no el troba.</p>` + reintenta + escriu; return; }
  if (r.homonims) {
    caixa.innerHTML = (r.motiu ? `<p class="subtitol">A la Wikipedia, ${esc(r.motiu)}.</p>` : '') + `<p class="subtitol">A MusicBrainz hi ha més d'un artista amb aquest nom. Quin és?</p>`
      + r.homonims.map(a => `<button data-veimb="${esc(a.id)}">${esc(a.nom)} <small>${esc(a.desamb || 'sense més dades')}</small></button>`).join('');
    return;
  }
  v.candidats = r.candidats || [];
  const font = x => x.font === 'Wikipedia' ? 'Segons la Wikipedia' : x.font === 'iTunes' ? 'Segons iTunes' : 'Segons MusicBrainz';
  caixa.innerHTML = (r.avis ? `<p class="subtitol">${esc(r.avis)}</p>` : '')
    + (!v.candidats.length && r.motiu ? `<p class="subtitol">No he trobat res: ${esc(r.motiu)}.</p>` : '')
    + v.candidats.map((x, i) => { const m = v.marca && V.norm(x.titol) === V.norm(v.marca);
      return `<button data-triavei="${i}"${m ? ' class="darrer" data-darrer="1"' : ''}>${esc(x.titol)} <small>${m ? '<b>l\'últim que ha sonat</b> · ' : ''}${x.projecte ? esc(x.projecte) + ' · ' : ''}${font(x)} · ${esc([x.tipus, x.any].filter(Boolean).join(' · '))}${x.cronologia ? ` · cronologia «${esc(x.cronologia)}»` : ''}</small></button>`; }).join('')
    + (!v.candidats.length && !r.avis && !r.motiu ? '<p class="subtitol">Res.</p>' : '')
    + (!v.candidats.length || r.font === 'iTunes' ? reintenta : '') + escriu;
  const m = caixa.querySelector('[data-darrer]'); if (m) m.scrollIntoView({ block: 'center' });   // ACT-913: s'obre situada en l'últim
}

// Obra XVI (ACT-1058 1): la discografia de cada fitxa de la Persona, una darrere l'altra (MusicBrainz demana calma), junta i
// per data; cada títol porta el seu projecte i la fitxa on es desarà si es tria. Un projecte que falla, té homònims o no
// es coneix no atura els altres: surt en una línia a dalt, i «Escriu-lo tu» sempre hi és.
async function discografiaJunta(projectes) {
  const candidats = [], avisos = [];
  for (const p of projectes) {
    const r = await V.discografia({ art: p.art, noms: p.noms });
    if (r.sense) return { sense: true };
    if (r.candidats?.length) candidats.push(...r.candidats.map(x => ({ ...x, projecte: p.art, aid: p.aid })));
    if (r.error) avisos.push(`${p.art}: MusicBrainz no respon`);
    else if (r.homonims) avisos.push(`${p.art}: hi ha més d'un artista amb aquest nom a MusicBrainz`);
    else if (r.avis) avisos.push(`${p.art}: ${r.avis}`);
    else if (!r.candidats?.length) avisos.push(`${p.art}: ${r.motiu || 'no he trobat res'}`);
  }
  candidats.sort((a, b) => (a.data || '9999').localeCompare(b.data || '9999') || a.titol.localeCompare(b.titol));
  return { candidats, avis: avisos.join(' · ') || null, font: 'MusicBrainz' };
}

// ───────── l'Historial (§7.7, v1.34 i ACT-448) ─────────
// Una fila per grup amb tirades (compta les tirades i porta les portades de l'última) i una per disc amb escoltes
// soltes (compta només les soltes). Ordenat per l'última vegada que va sonar, en tres trams, amb cercador.
// La data relativa («ahir», «fa 3 dies») és només per a la pantalla: l'arxiu i l'Excel porten dates concretes.
const DIA = 864e5;
function quan(iso) {
  const d0 = new Date().setHours(0, 0, 0, 0), d = new Date(iso);
  const q = Math.round((d0 - new Date(iso).setHours(0, 0, 0, 0)) / DIA);
  const h = d.toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' });
  return q <= 0 ? 'avui · ' + h : q === 1 ? 'ahir · ' + h : q < 7 ? 'fa ' + q + ' dies' : d.toLocaleDateString('ca-ES', { day: 'numeric', month: 'short', year: q > 300 ? 'numeric' : undefined });
}
const tram = iso => { const q = (Date.now() - Date.parse(iso)) / DIA; return q < 7 ? 'Aquesta setmana' : q < 31 ? 'Aquest mes' : 'Abans'; };
// L'Historial amb finestra (v1.52, ACT-737): es pinten els cent discos més recents, amb «Mostra'n més» al final, que en
// pinta cent més; el cercador busca en tot l'Historial; no s'esborra res. Ricard proposava que els més antics
// desapareguessin per no arrossegar portades; la causa és una altra: les portades es guarden un sol cop al mòbil i les
// comparteixen totes les pantalles, així que retallar no allibera res. El que creixia és el pintat: cada fila llegia la seva
// fitxa sencera (D.fitxa) i es dibuixaven totes. Ara només es llegeix la fitxa de les files que es pinten, i els noms per
// cercar surten d'una sola consulta. Sense camp: és pantalla (decisió de Ricard: «Vale, si mantenemos la app agil igualmente perfecto»).
const FINESTRA_HIST = 100;
function filaHistorial(f) {
  if (f.grup) {
    const m = f.edicions.map(id => D.fitxa(db(), id)).filter(Boolean).sort(perOrdre);
    return { ...f, membres: m, titol: titolGrup(f.grup, m), art: [...new Set(m.map(x => x.art))].join(' · '),
             min: m.every(x => x.min) ? m.reduce((a, x) => a + x.min, 0) : null };
  }
  const d = D.fitxa(db(), f.edicio_id);
  return d ? { ...f, d, titol: d.titol, art: d.art, min: d.min } : null;
}
// Obra XXII (ACT-1082 1): l'estat de rotació de la fila d'un grup, dels discos de la fila (l'última tirada, els del mosaic), no
// del grup sencer. Tots: «en rotació», com a les altres files; només alguns: «2 de 3 en rotació»; cap: res, i sense
// «＋ Rotació», perquè la fila no sap a quin disc aplicar-lo. «2 de 3» va sobre «en rotació», en dues línies: en una, la columna
// de la dreta s'eixamplava i partia «1 escolta» i el títol. Camp: Edició.rotacio_actual.
const rotacioDelGrup = m => { const n = m.filter(x => x.rotacio_actual).length; return !n ? '' : n === m.length ? 'en rotació' : `${n} de ${m.length}<br>en rotació`; };
function nomsPerCercar() {
  const st = db().prepare(`SELECT e.id, a.titol, ar.nom_canonic AS art FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id`);
  const m = new Map(); while (st.step()) { const r = st.getAsObject(); m.set(r.id, r.art + ' ' + r.titol); } st.free();
  return m;
}
function pintaHistorial() {
  const caixa = $('#hist'); if (!caixa) return;
  const totes = E.historial(db());
  const filtre = norm($('#cerca')?.value);
  let vistes = totes;
  if (filtre) {
    const noms = nomsPerCercar(), propis = D.nomsGrups(db());
    const text = f => f.grup ? [f.grup, propis[f.grup] || '', ...f.edicions.map(id => noms.get(id) || '')].join(' ') : noms.get(f.edicio_id) || '';
    vistes = totes.filter(f => norm(text(f)).includes(filtre));
  }
  // Obra XV (ACT-1046): amb minuts, les files es fan abans per saber el número que pinten, i es filtren i ordenen per durada.
  const marxa = estat.minuts ? TR.enMarxa(db()) : null;
  const fetes = estat.minuts ? FT.filtra(vistes.map(filaHistorial).filter(Boolean), estat.minuts, f => f.grup ? FT.minutsHist(f) : TR.opcions(f.d, marxa)) : null;
  if (fetes) vistes = fetes;
  const max = estat.histMax || FINESTRA_HIST;
  let tr = '', h = '';
  for (const f0 of vistes.slice(0, max)) {
    const f = fetes ? f0 : filaHistorial(f0); if (!f) continue;
    const g = tram(f.darrera); if (g !== tr) { tr = g; h += `<div class="hgrup">${g}</div>`; }
    // Un grup sonat d'una tirada compta com una escolta, igual que un disc (3-11, Ricard): el «tirada» de la fila sobrava.
    // «a mitges» (ACT-578): l'última escolta del disc encara no compta.
    const n = f.n + (f.n === 1 ? ' escolta' : ' escoltes') + (f.mitges ? ' · <span class="mitges">a mitges</span>' : '');
    if (f.grup) {
      const cob = f.membres.find(x => x.portada)?.portada;
      const fons = cob && I.adreca(cob) ? `--img:url('${esc(I.adreca(cob))}')` : '';
      const enRot = rotacioDelGrup(f.membres);
      h += `<div class="hfila" style="${fons}">
        <button class="hcap" data-fitxagrup="${esc(f.grup)}" aria-label="Fitxa del grup ${esc(f.titol)}">
          <span class="hcob collage n${Math.min(f.membres.length, 4)}"><span class="trossos">${f.membres.slice(0, 4).map(x => `<span class="tros">${x.portada ? IMG(x.portada) : ''}</span>`).join('')}</span></span>
          <span class="htxt"><span class="htit">${esc(f.titol)}</span><span class="hart">${esc(f.art)}</span>
            <span class="hmeta"><u>${quan(f.darrera)}</u> · ${n}</span></span>
        </button>
        <span class="hdreta">${f.min ? `<span class="hdur">${f.min}′</span>` : ''}${enRot ? `<span class="hja hja-grup">${enRot}</span>` : ''}</span><button class="hplay" data-hgrup="${esc(f.grup)}" aria-label="Escoltar ${esc(f.titol)}">▶</button>
      </div>`;
      continue;
    }
    const d = f.d, fons = d.portada && I.adreca(d.portada) ? `--img:url('${esc(I.adreca(d.portada))}')` : '';
    h += `<div class="hfila" style="${fons}">
      <button class="hcap" data-fitxa="${d.id}" aria-label="Fitxa de ${esc(d.titol)}">
        <span class="hcob">${esc(inicials(d.art))}${d.portada ? IMG(d.portada) : ''}</span>
        <span class="htxt"><span class="htit">${esc(d.titol)}</span><span class="hart">${esc(d.art)}</span>
          <span class="hmeta"><u>${quan(f.darrera)}</u> · ${f.encaix ? `<span class="encaix">${esc(f.encaix.txt)}</span>` : n}</span></span>
      </button>
      <span class="hdreta"><span class="hdl">${icoPila(d.id)}${d.min ? `<span class="hdur">${f.encaix?.m || d.min}′</span>` : ''}</span>
        ${d.rotacio_actual ? `<span class="hja">en rotació</span>` : `<button class="hrot" data-hrot="${d.id}">＋ Rotació</button>`}</span>${botoPlay(d, 'hplay')}
    </div>`;
  }
  if (vistes.length > max) h += `<div class="barra-accions hmes"><button class="bt discret" data-histmes="1">Mostra'n més <small>· en queden ${vistes.length - max}</small></button></div>`;
  caixa.innerHTML = h || (totes.length ? `<p class="subtitol" style="margin:18px 0 0">${estat.minuts ? FT.buit(estat.minuts) : 'Res amb aquest nom.'}</p>`
    : `<div class="marcador"><p class="cita">L'Historial encara és buit.</p><p>S'omple amb el que sona${E.arrencada(db()) ? ' des del ' + dia(E.arrencada(db())) : ''}: la màquina només sap el que passa des del dia que arrenca. Un disc hi surt tan bon punt sona; mentre no arriba al 75 %, porta «a mitges».</p></div>`);
  I.omple(caixa);
}
// La fila d'un grup a l'Historial s'obre com la del ▶ d'un grup: els discos de l'última tirada, cadascun amb el seu ▶.
function fullGrupHistorial(nom) {
  const f0 = E.historial(db()).find(x => x.grup === nom), f = f0 && filaHistorial(f0); if (!f) return;
  obreFull(`<h3>${esc(f.titol)}</h3><p>${f.n === 1 ? 'Una escolta' : f.n + ' escoltes'} · l'última, ${esc(quan(f.darrera))}.</p>
    <div class="llista-grup">${f.membres.map((x, i) => {
      const e = x.app_escolta ? enllac(x.app_escolta, { art: x.art, tit: x.titol, bc: x.bc, bce: x.bce }) : null;
      return `<div class="membre">
        <button class="mini" data-fitxa="${x.id}">${x.portada ? IMG(x.portada) : ''}</button>
        <button class="txt" data-fitxa="${x.id}"><b>${i + 1}. ${esc(x.titol)}</b><small>${esc(x.art)}${x.min ? ' · ' + x.min + '′' : ''}${x.rotacio_actual ? ' · en rotació' : ''}</small></button>
        ${e ? `<a class="play" ${aAttrs(e)} data-obre="${x.id}" aria-label="Escoltar ${esc(x.titol)}">▶</a>` : `<button class="play" data-escoltar="${x.id}">▶</button>`}
      </div>`; }).join('')}</div>`);
}

// ───────── La Prestatgeria, primer bloc (ACT-622) ─────────
// Tots els discos: una fila per edició (ACT-637), per artista, amb cercador i sense filtres (ACT-636). La fila obre la
// mateixa fitxa del Faristol (ACT-391). Agrupacions: els grups i les Llistes de reproducció (ACT-632 a ACT-635).
// L'Afinació (v1.49, ACT-671 a ACT-686): una sola llista, sense subpantalles.
const MIN_MS = 60e3;
const minutsDe = ms => Math.round(ms / MIN_MS);
function pintaPrestatgeria() {
  if (!A.estat.db) return;
  if (estat.psub === 'agr') pintaAgrupacions(); else if (estat.psub === 'llis') pintaLlistes(); else if (estat.psub === 'afi') pintaAfinacio(); else pintaArxiu();
}
// Obra 6 (ACT-774): Tots els discos és una pantalla de rajoles (rajoles.js), amb el cercador a dalt. «Tots» obre la llista
// d'abans; cercar sense rajola triada busca a tot l'arxiu. estat.rajola: la rajola oberta (null, les rajoles).
function filaArxiu(x, clau) {
  const extra = clau === 'escoltes' ? ` · ${escoltesTxt(x.escoltes)}` : '';
  return `<button class="ar-fila" data-fitxa="${x.id}">
      <span class="hcob">${esc(inicials(x.art))}${x.portada ? IMG(x.portada) : ''}</span>
      <span class="htxt"><span class="htit">${esc(x.titol)}</span><span class="hart">${esc(x.art)}${x.n_edicions > 1 && x.nom_edicio ? ' · ' + esc(x.nom_edicio) : ''}${x.n_parts ? ` · <i>${x.n_parts} parts</i>` : ''}${x.rotacio_actual ? ' · <i>en rotació</i>' : ''}${extra}</span></span>
      ${icoPila(x.id)}<span class="m">${x.durada_total}′</span></button>`;
}
function pintaArxiu() {
  const caixa = $('#arxiu'), rj = $('#rajoles'), cap = $('#rajolaCap'); if (!caixa || !rj) return;
  const fl = estat.filtre, f = norm($('#cercaArxiu')?.value), clau = fl ? 'tots' : estat.rajola || (f ? 'tots' : null);   // obra VIII: Tots els seus discos
  if (!clau) {
    const c = R.comptes(db());
    cap.hidden = true; cap.innerHTML = ''; caixa.innerHTML = ''; rj.hidden = false;
    $('#arxiuCompte').textContent = c.tots ? '' : 'L\'arxiu encara és buit.';
    rj.innerHTML = R.RAJOLES.map(r => `<button class="rajola${r.clau === 'tots' ? ' rj-tots' : ''}" data-rajola="${r.clau}"><b>${esc(r.nom)}</b><span class="rj-n">${esc(R.textCompte(r.clau, c))}</span></button>`).join('');
    return;
  }
  rj.hidden = true; rj.innerHTML = '';
  const nom = R.RAJOLES.find(r => r.clau === clau)?.nom || '';
  cap.hidden = !estat.rajola && !fl;
  const ordre = R.ordreRajola(clau);   // ACT-800 a, ACT-801: ascendent o descendent, recordat per rajola; A l'atzar, cap
  cap.innerHTML = estat.rajola ? `<button class="torna-rajoles" data-rajoles="1">← Tornar</button><b>${esc(nom)}</b>${ordre ? `<button class="ordre-rj" data-ordre-rj="${clau}" aria-label="Canvia l'ordre">${ordre === 'asc' ? '↑ ascendent' : '↓ descendent'}</button>` : ''}` : '';
  if (fl) cap.innerHTML = `<button class="torna-rajoles" data-treufiltre="1">← Tornar</button><b>${esc(fl.nom)}</b>`;   // obra VIII
  const ss = R.ordena(R.seccions(db(), clau), clau, ordre), tots = ss.reduce((a, s) => a + s.files.length, 0);
  const filtra = ll => ll.filter(x => (!fl || fl.ids.has(x.id)) && (!f || x.cerca.includes(f)));
  const fs = ss.map(s => ({ ...s, files: filtra(s.files), ...(s.tambe ? { tambe: filtra(s.tambe) } : {}) }));
  const n = fs.reduce((a, s) => a + s.files.length, 0);
  $('#arxiuCompte').textContent = f ? `${n} de ${tots} discos` : clau === 'segell' ? `${ss.filter(s => !s.estat).length} segells · ${tots} de ${R.comptes(db()).tots} discos tenen el segell posat` : (clau === 'tots' ? `${tots} discos, per artista` : `${tots} ${tots === 1 ? 'disc' : 'discos'}`);
  // Per Segell (ACT-1136): el nom obre la fitxa del segell; ★, si és preferent.
  const cap2 = s => clau === 'segell' ? `<button class="porta" data-fitxasegell="${esc(s.clau)}">${esc(s.titol)}</button>${s.pref ? ' ★' : ''}${s.files.length ? ' ' + s.files.length : ' · cap disc encara'}` : esc(titol(s)) + compte(s);
  const titol = s => clau === 'canal' ? nomCanal(s.clau) : clau === 'nota' ? `${s.titol} ★` : s.titol;
  // Per Gènere (ACT-801): «Ambient 120 · +35», els de rama principal i, després de «També», els de rama secundària.
  const compte = s => clau === 'durada' ? ' · ' + s.files.length : s.tambe ? ` ${s.files.length}${s.tambe.length ? ' · +' + s.tambe.length : ''}` : '';
  caixa.innerHTML = fs.filter(s => s.files.length || s.tambe?.length || ((clau === 'durada' || clau === 'segell') && !f)).map(s => (s.titol ? `<h2 class="ag-cap rj-cap"${clau === 'canal' ? ` data-canal="${esc(s.clau)}"` : ''}>${cap2(s)}</h2>` : '')
      + s.files.map(x => filaArxiu(x, clau)).join('')
      + (s.tambe?.length ? `<p class="rj-tambe">També</p>` + s.tambe.map(x => filaArxiu(x, clau)).join('') : '')).join('')
    || `<p class="subtitol" style="margin:14px 0 0">${f ? 'Res amb aquest nom.' : (clau === 'dia' ? 'Cap escolta d\'aquest dia en anys anteriors.' : 'Encara cap disc aquí.')}</p>`;
  I.omple(caixa);
}
// ───────── Les Piles de Discos per escoltar (ACT-706, ACT-710 a ACT-714, ACT-720, ACT-744) ─────────
// La Pila és només la llista, sense portades (ACT-712), la més recent a dalt i sense «fa X dies» (ACT-713); no es distingeix
// una casada d'una de text (ACT-714 g). Cada fila obre, i el ▶ va a part a la dreta (ACT-714 e, ACT-720). La darrera Pila
// triada és estat de pantalla (ACT-706): tria-pila, al navegador, i no va a l'arxiu.
const PILA = 'tria-pila';
// ACT-773: la icona de Pila a la cantonada de la portada, quan l'àlbum té una entrada casada sense data_sortida. Es calcula un
// cop per pintada (estat.enPiles) i es fa servir a Discos en rotació, a l'Historial i a La Prestatgeria.
const icoPila = (edId, ple = false) => { const l = estat.enPiles?.get(edId); if (!l) return '';
  // ACT-836 (a): a Discos en Rotació, un cercle ple del color de la Pila, com la tecla play, amb el dibuix negre o blanc per luminància.
  const fig = x => { const c = estat.colorsPila?.get(x.pila_id);
    return ple && c ? `<i class="ple" title="${esc(x.nom)}" style="background:${c};color:${P.tintaSobre(c)}">${P.figura(x.nom)}</i>` : `<i title="${esc(x.nom)}">${P.figura(x.nom, c)}</i>`; };
  return `<span class="ico-pila${ple ? ' plena' : ''}" data-icopila="${esc(l.map(x => x.nom).join(' · '))}">${l.map(fig).join('')}</span>`; };
const edDe = id => D.edicio(db(), +id) || D.fitxa(db(), +id);
const darreraPila = ps => { let v = null; try { v = +localStorage.getItem(PILA); } catch {} return ps.find(p => p.id === v) || ps[0] || null; };
function fullNovaPila(repinta = false) {
  const nom = repinta ? $('#inNovaPila')?.value || '' : '';
  if (!repinta) estat.novaPilaCtx = new Set();
  const cx = estat.novaPilaCtx, col = P.COLORS_PILA[P.piles(db()).length % P.COLORS_PILA.length];
  obreFull(`<h3>Una Pila nova</h3><p>Els seus discos en surten quan sonen en el context que triïs. Pren el color següent: <span class="punt-color" style="background:${col}"></span></p>
    <label class="camp"><span>Nom</span><input id="inNovaPila" type="text" autocomplete="off" value="${esc(nom)}" placeholder="p. ex. Platja"></label>
    <div class="camp"><span>Context</span></div>
    <div class="sf-chips">${E.ordreContextos(db(), E.CONTEXTOS_PETICIO).map(c => `<button class="${cx.has(c) ? 'principal' : ''}" data-ctxnovapila="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="barra-accions" style="position:static;padding:10px 0 0"><button class="bt principal" data-desanovapila="1">Crea-la</button></div>`);
}
function pintaPiles() {
  const caixa = $('#piles'); if (!caixa) return;
  const ps = P.piles(db()), p = darreraPila(ps);
  // Retocs (ACT-896 b, «metela»): «＋ Nova pila» a dalt, a tot l'ample; el nom de la Pila obre la seva fitxa (canviar-li el nom,
  // treure-la), com «cada nom és una porta»; i «＋ Afegeix a X», a tot l'ample, sobre la llista.
  const nova = '<button class="afegeix" data-novapila="1">＋ Nova pila</button>';
  if (!p) { caixa.innerHTML = nova; return; }
  const ents = P.entrades(db(), p.id), ja = P.jaEscoltats(db(), p.id), c = P.colorsPiles(db()).get(p.id) || '#5d6e84';
  caixa.innerHTML = `${nova}<div class="apar-tabs pila-tabs" role="tablist">${ps.map(x => `<button role="tab" data-pila="${x.id}" aria-selected="${x.id === p.id}">${esc(x.nom)}</button>`).join('')}</div>
    <button class="pila-nom" data-fitxapila="${p.id}" aria-label="La fitxa de la Pila ${esc(p.nom)}"><span class="fp-ic" style="background:${c};color:${P.tintaSobre(c)}">${P.figura(p.nom)}</span><b>${esc(p.nom)}</b><span class="fl">›</span></button>
    <button class="afegeix sota-pila" data-afegeixpila="${p.id}">＋ Afegeix a ${esc(p.nom)}</button>
    <div class="llista-grup pila-llista">${ents.map(filaPila).join('') || '<p class="subtitol" style="margin:14px 0 0">La Pila és buida.</p>'}</div>
    ${ja.length ? `<button class="ar-fila pila-ja" data-jaescoltats="${p.id}"><span class="htxt"><span class="htit">Ja escoltats</span></span><span class="m">${ja.length}</span></button>` : ''}`;
  I.omple(caixa);   // ACT-814 (4.2): les portades de les entrades
}
// ACT-814 (4.2): la portada de les entrades casades; les de text, un quadre amb les inicials de l'àlbum (encara no és a l'arxiu).
const cobPila = x => { const d = x.album_id && x.edicio_id ? D.fitxa(db(), x.edicio_id) : null;
  return d?.portada ? `<span class="cob-pila">${IMG(d.portada)}</span>` : `<span class="cob-pila text" title="${x.album_id ? '' : 'encara no és a l\'arxiu'}">${esc(inicials(x.titol) || '?')}</span>`; };
const filaPila = x => `<div class="membre pila-fila" data-entrada="${x.id}">${cobPila(x)}
    <button class="txt" data-tocaentrada="${x.id}"><b>${esc(x.titol)}</b><small>${esc(x.artista)}</small></button>${playEntrada(x)}</div>`;
// El ▶ (ACT-714 e): casada amb una edició, la llança; amb diverses, obre les edicions; de text, cerca al canal de l'artista
// (D.canalPerDefecte, com el ▶ del proper disc) i, sense artista a l'arxiu, a Amazon (ACT-712).
function playEntrada(x) {
  if (x.album_id && x.n_edicions === 1) { const d = D.fitxa(db(), x.edicio_id); if (d) return botoPlay(d, 'play'); }
  if (x.album_id && x.n_edicions > 1) return `<button class="play" data-edicionspila="${x.id}" aria-label="Edicions de ${esc(x.titol)}">▶</button>`;
  const a = D.trobaArtista(db(), x.artista), e = enllac(D.canalPerDefecte(db(), a?.id), { art: x.artista, tit: x.titol });
  return `<a class="play" ${aAttrs(e)} aria-label="Escoltar ${esc(x.titol)}">▶</a>`;
}
// Tocar la fila (ACT-712, ACT-714 d): casada amb una edició, la seva fitxa; amb diverses, les edicions; de text, la fulla.
function tocaEntrada(id) {
  const x = P.entrades(db(), P.entrada(db(), id)?.pila_id).find(e => e.id === id); if (!x) return;
  if (x.album_id && x.n_edicions === 1) { const d = edDe(x.edicio_id); if (d) fullFitxa(d); return; }
  if (x.album_id && x.n_edicions > 1) { fullEdicionsPila(x); return; }
  fullEntradaText(x);
}
function fullEdicionsPila(x) {
  const eds = (db().exec('SELECT id FROM edicio WHERE album_id = ? ORDER BY id', [x.album_id])[0]?.values || []).map(v => D.fitxa(db(), v[0])).filter(Boolean);
  obreFull(`<h3>${esc(x.titol)}</h3><p>${esc(x.artista)} · ${eds.length} edicions a l'arxiu. Tria la que et vagi millor.</p>
    <div class="llista-grup pila-edicions">${eds.map(d => `<div class="membre">
        <button class="mini" data-fitxa="${d.id}">${d.portada ? IMG(d.portada) : ''}</button>
        <button class="txt" data-fitxa="${d.id}"><b>${esc(d.nom_edicio || 'sense nom')}</b><small>${d.min ? d.min + '′' : 'falta la durada'}</small></button>
        ${botoPlay(d, 'play')}</div>`).join('')}</div>`);
}
// Una entrada de text (ACT-712 (2), ACT-714 f): els altres canals, sense recordar quin es tria, i «Treu de la Pila».
function fullEntradaText(x) {
  const canals = Object.keys(CANALS).filter(k => !CANALS[k].propi && k !== 'aimp');
  obreFull(`<h3>${esc(x.titol)}</h3><p>${esc(x.artista)}</p>
    <div class="barra-accions" style="position:static;padding:0 0 10px">${canals.map(k => `<a class="bt" ${aAttrs(enllac(k, { art: x.artista, tit: x.titol }))}>${esc(CANALS[k].nom)}</a>`).join('')}</div>
    <div class="barra-accions" style="position:static;padding:0 0 10px"><button class="bt" data-treuentrada="${x.id}">Treu de la Pila</button></div>`);
}
// La fitxa d'una Pila (ACT-896 b): el nom (Pila.nom), els contextos per on surten els discos (Pila.contextos) i treure-la.
function fullFitxaPila(id) {
  const p = P.piles(db()).find(x => x.id === id); if (!p) { tancaFull(); return; }
  obreFull(`<h3>${esc(p.nom)}</h3><p>Els discos en surten quan sonen ${p.contextos.length ? 'en ' + p.contextos.map(esc).join(', ') : 'en el seu context'}: tres quarts del disc, com a mínim.</p>
    <label class="camp"><span>Nom</span><input id="inNomPila" type="text" autocomplete="off" value="${esc(p.nom)}"></label>
    <div class="barra-accions" style="position:static;padding:4px 0 12px"><button class="bt principal" data-desanompila="${p.id}">Desa el nom</button></div>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt discret" data-treupila="${p.id}">Treu la Pila</button></div>`);
}
function fullAfegeixPila(pilaId) {
  const p = P.piles(db()).find(x => x.id === pilaId); if (!p) return;
  obreFull(`<h3>Afegeix a ${esc(p.nom)}</h3>
    <input class="cerca" id="pilaArt" placeholder="Artista" autocomplete="off">
    <input class="cerca" id="pilaTit" placeholder="Títol" autocomplete="off">
    <div class="llista-grup" id="pilaSug"></div>
    <div class="barra-accions" style="position:static;padding:8px 0 10px"><button class="bt principal" data-afegeixtext="${p.id}">Afegeix</button></div>`);
  const sug = () => { const s = P.suggeriments(db(), $('#pilaArt').value, $('#pilaTit').value);
    $('#pilaSug').innerHTML = s.map(a => `<div class="membre"><button class="txt" data-afegeixalbum="${p.id}:${a.id}"><b>${esc(a.titol)}</b><small>${esc(a.art)}</small></button></div>`).join(''); };
  $('#pilaArt').addEventListener('input', sug); $('#pilaTit').addEventListener('input', sug);
}
function fullJaEscoltats(pilaId) {
  const ja = P.jaEscoltats(db(), pilaId);
  obreFull(`<h3>Ja escoltats</h3><p>La sortida més recent primer. «Torna a la Pila» la torna a dalt de tot.</p>
    <div class="llista-grup">${ja.map(x => `<div class="membre"><span class="txt"><b>${esc(x.titol)}</b><small>${esc(x.artista)}</small></span>
      <button class="treu" data-tornapila="${x.id}">Torna a la Pila</button></div>`).join('')}</div>`);
}
// A la fitxa (ACT-710, ACT-744): «A la Pila Gimnàs · Treu» per cada Pila on és l'àlbum, i «Afegeix a una Pila».
function pilesFitxa(d) {
  const ps = P.pilesDeLAlbum(db(), d.album_id), cols = P.colorsPiles(db());
  return `<div class="fitxa-piles"><span class="fp-et">Piles</span>${ps.map(x => { const c = cols.get(x.pila_id) || '#5d6e84';
      return `<span class="a-pila" aria-label="A la Pila ${esc(x.nom)}"><span class="fp-ic" style="background:${c};color:${P.tintaSobre(c)}">${P.figura(x.nom)}</span>${esc(x.nom)}<button class="fp-treu" data-treuentrada="${x.id}" data-fitxaed="${d.id}" aria-label="Treu-lo de la Pila ${esc(x.nom)}">×</button></span>`; }).join('')}
    <button class="fp-mes" data-afegeixapila="${d.id}" aria-label="Totes les Piles">＋</button></div>`;
}
function fullTriaPila(edId) {
  const d = edDe(edId); if (!d) return;
  // ACT-884 f: totes les Piles, per marcar i desmarcar
  const ja = new Map(P.pilesDeLAlbum(db(), d.album_id).map(x => [x.pila_id, x.id]));
  obreFull(`<h3>Les Piles</h3><p>${esc(d.titol)} · ${esc(d.art)}</p>
    <div class="barra-accions" style="position:static;padding:0 0 10px">${P.piles(db()).map(p => ja.has(p.id)
      ? `<button class="bt triat" data-treuentrada="${ja.get(p.id)}" data-fitxaed="${d.id}" aria-pressed="true">✓ ${esc(p.nom)}</button>`
      : `<button class="bt" data-posaapila="${p.id}:${d.id}" aria-pressed="false">${esc(p.nom)}</button>`).join('')}</div>`);
}

// L'Afinació (ACT-683, ACT-686): una fila per edició, que obre la seva fitxa. A dalt les marcades «Per afinar», de la més
// recent a la més antiga, amb «marcat fa X»; a sota les que no tenen gènere o els falten els eixos de la clàssica, per
// escoltes que compten. Cada fila diu el seu motiu.
function pintaAfinacio() {
  const caixa = $('#afinacio'); if (!caixa) return;
  const { marcats, resta } = F.llistaAfinacio(db()), n = marcats.length + resta.length;
  const sg = $('#afiSegells'); sg.innerHTML = SA.html(db(), estat.maxSegells || SA.PAS, { esc, inicials, img: IMG, escoltes: escoltesTxt });
  $('#afiCompte').textContent = n ? `${n} discos · ${marcats.length} per afinar` : '';
  const fila = x => `<button class="ar-fila afi-fila" data-fitxa="${x.id}">
      <span class="hcob">${esc(inicials(x.art))}${x.portada ? IMG(x.portada) : ''}</span>
      <span class="htxt"><span class="htit">${esc(x.titol)}</span><span class="hart">${esc(x.art)}${x.n_edicions > 1 && x.nom_edicio ? ' · ' + esc(x.nom_edicio) : ''}</span>
        <span class="hmeta afi-motiu">${x.motius.map(m => m === 'per afinar' ? `per afinar · marcat ${esc(fa(x.per_afinar))}` : esc(m)).join(' · ')}${x.per_afinar ? '' : ' · ' + escoltesTxt(x.escoltes)}</span></span>
      <span class="m">${x.durada_total}′</span></button>`;
  caixa.innerHTML = n ? marcats.map(fila).join('') + resta.map(fila).join('')
    : '<p class="subtitol" style="margin:14px 0 0">Res per afinar: tots els discos tenen gènere, i cap no és marcat.</p>';
  I.omple(caixa); I.omple(sg);
}
// Sense cap portada encara, les inicials del nom, com les files de l'Historial.
const mosaic = (refs, nom = '') => refs.length
  ? `<span class="hcob collage n${Math.min(refs.length, 4)}"><span class="trossos">${refs.slice(0, 4).map(r => `<span class="tros">${IMG(r)}</span>`).join('')}</span></span>`
  : `<span class="hcob collage buit">${esc(inicials(nom))}</span>`;
const textDurLlista = l => l.durada_ms ? minutsDe(l.durada_ms) + '′' + (l.incompleta ? '+' : '') : (l.n ? '—' : '0′');
const filaLlista = l => `<button class="ar-fila ag-fila" data-llista="${l.id}">${mosaic(l.portades, l.nom)}
      <span class="htxt"><span class="htit">${esc(l.nom)}</span><span class="hart">${l.n === 1 ? 'una cançó' : l.n + ' cançons'}</span>
        <span class="hmeta">${l.darrera ? 'l\'última, ' + esc(quan(l.darrera)) : 'encara no ha sonat'}</span></span>
      <span class="m">${textDurLlista(l)}</span></button>`;
// Llistes de reproducció (ACT-895 d), la seva pròpia secció de la Prestatgeria. Les mateixes files que a l'obra IV.
function pintaLlistes() {
  const caixa = $('#llistes'); if (!caixa) return;
  const ls = L.llistes(db());
  caixa.innerHTML = (ls.map(filaLlista).join('') || '<p class="subtitol">Encara no hi ha cap llista. Es fa des de la safata, amb les cançons soltes d\'una sessió: «Això és una llista».</p>')
    + (ls.some(l => l.incompleta) ? '<p class="subtitol" style="font-size:12px;margin:10px 0 0">Una durada amb «+» és incompleta: alguna cançó va arribar sense durada.</p>' : '');
  I.omple(caixa);
}
function pintaAgrupacions() {
  const caixa = $('#agrupacions'); if (!caixa) return;
  const gs = D.grupsArxiu(db());
  const filaGrup = g => {
    const m = g.membres, total = m.every(x => x.min) ? m.reduce((a, x) => a + x.min, 0) : null;
    return `<button class="ar-fila ag-fila" data-grup="${esc(g.nom)}">${mosaic(m.map(D.portadaColleccio).filter(Boolean), titolGrup(g.nom, m))}
      <span class="htxt"><span class="htit">${esc(titolGrup(g.nom, m))}</span><span class="hart">${esc([...new Set(m.map(x => x.art))].join(' · '))}</span>
        <span class="hmeta">${m.length} discos${m.some(x => x.rotacio_actual) ? ' · ' + m.filter(x => x.rotacio_actual).length + ' en rotació' : ''}</span></span>
      <span class="m">${total ? total + '′' : ''}</span></button>`;
  };
  // Retocs (ACT-895 d): Agrupacions «pasa a referirse unicamente a las agrupaciones de discos»; les llistes, a la seva
  // pròpia secció (pintaLlistes). Canvia l'obra IV (b): ja no hi ha subpantalles.
  caixa.innerHTML = gs.map(filaGrup).join('') || '<p class="subtitol">Encara no hi ha cap grup. Es fa des de la fitxa d\'un disc: «Unifica».</p>';
  I.omple(caixa);
}
// La fitxa d'una llista (ACT-635): les cançons en ordre, canviar-li el nom, treure'n una i esborrar-la. Sense ▶: viu fora.
function fullLlista(id) {
  const l = L.llista(db(), id); if (!l) { tancaFull(); return; }
  estat.llistaOberta = id;
  const cs = L.cancons(db(), id);
  obreFull(`${l.portades.length ? `<div class="fitxa-portada mosaic-llista">${mosaic(l.portades, l.nom)}</div>` : ''}<h3>${esc(l.nom)}</h3>
    <p>${l.n === 1 ? 'Una cançó' : l.n + ' cançons'} · ${textDurLlista(l)}${l.incompleta ? ' (alguna sense durada)' : ''} · ${l.darrera ? 'l\'última vegada, ' + esc(quan(l.darrera)) : 'encara no ha sonat'}</p>
    <p class="gris" style="font-size:12px;margin-top:-6px">La llista viu a Amazon o a YouTube: aquí la màquina només la reconeix quan sona.</p>
    <div class="barra-accions" style="position:static;padding:0 0 10px"><button class="bt" data-nomllista="${id}">Canvia-li el nom</button></div>
    <div class="llista-cancons">${cs.map(c => `<div class="canco"><span class="n">${c.posicio}</span>
        <span class="txt"><b>${esc(c.pista || '(sense títol)')}</b><small>${esc(c.artista || '')}${c.durada_ms ? ' · ' + minutsDe(c.durada_ms) + '′' : ''}</small></span>
        <button class="treu" data-treucanco="${c.id}" aria-label="Treu ${esc(c.pista || '')} de la llista">treu-la</button></div>`).join('')}</div>
    <div class="barra-accions" style="position:static;padding:14px 0 0"><button class="bt discret" data-esborrallista="${id}">Esborra la llista</button></div>`, true);
}
function fullNomLlista(id) {
  const l = L.llista(db(), id); if (!l) return;
  obreFull(`<h3>El nom de la llista</h3><p>Ara es diu <b>${esc(l.nom)}</b>.</p>
    <label class="camp"><span>Nom</span><input id="inNomLlista" type="text" autocomplete="off" value="${esc(l.nom)}"></label>
    <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-desanomllista="${id}">Desa'l</button></div>`);
  setTimeout(() => $('#inNomLlista')?.select(), 30);
}
// Retocs (ACT-895 d): la Prestatgeria és Tots els discos · Agrupacions · Llistes de reproducció, i el dit passa entre aquestes
// tres (PSUBS_DIT). Afinació hi segueix vivint com a panell, però només s'hi arriba pel menú: sense pestanya i amb el seu títol.
const PSUBS = ['tots', 'agr', 'llis', 'afi'], PSUBS_DIT = ['tots', 'agr', 'llis'];
const marcaAfi = v => $('#s-prestatgeria').classList.toggle('es-afi', v === 'afi');
function psub(v) {
  const de = PSUBS.indexOf(estat.psub || 'tots'), a = PSUBS.indexOf(v), p = $('#q-' + v);
  p.classList.remove('entra-dreta', 'entra-esquerra');
  if (a !== de) { void p.offsetWidth; p.classList.add(a > de ? 'entra-dreta' : 'entra-esquerra'); window.scrollTo(0, 0); }
  estat.psub = v;
  PSUBS.forEach(k => { $('#ptab-' + k)?.setAttribute('aria-selected', v === k); $('#q-' + k).classList.toggle('activa', v === k); });
  marcaAfi(v);
  pintaPrestatgeria();
  apuntaPantalla();
}

// ───────── les llistes a la safata (ACT-632 a ACT-634) ─────────
// Les pistes de les cançons soltes d'una targeta: les dels discos sense edició que la màquina no fa néixer com a disc.
function pistesSoltes(c, solta) {
  return c.discos.filter(d => !d.edicio_id && solta.has(clauDisc(d))).flatMap(d => d.scr.map(x => x.id));
}
// El bloc de la targeta: les llistes que la sessió ja té, en una línia cadascuna, i per a la resta, la llista reconeguda
// (un toc) o «Això és una llista» (només el nom). On: a la targeta i al «Canvia» d'una resolta.
function blocLlista(c, solta) {
  const ps = pistesSoltes(c, solta); if (!ps.length) return '';
  const s = L.deLaSessio(db(), ps), clau = c.clau;
  let h = s.ja.map(l => `<p class="sf-llista">Llista · <b>${esc(l.nom)}</b> · ${l.n === 1 ? 'una cançó' : l.n + ' cançons'} d'aquesta sessió
      <button class="sf-link" style="padding:0 0 0 6px" data-llista="${l.id}">obre-la</button></p>`).join('');
  if (!s.resta.length) return h;
  const n = new Set(s.resta.map(x => x.recording_msid)).size;
  if (estat.nomLlistaDe === clau) return h + `<div class="sf-nova-llista"><label class="camp"><span>Nom de la llista</span>
      <input id="inLlista" type="text" autocomplete="off" placeholder="p. ex. AA Händel" value="${esc(estat.nomLlistaTxt || '')}"></label>
      <div class="sf-chips sug-llista" id="sugLlista">${chipsSugLlista()}</div>
      <div class="sf-chips"><button class="principal" data-sfllistanova="${clau}">Desa-la</button><button class="mes" data-sfllistaobre="">Deixa-ho</button></div></div>`;
  const p = s.proposta;
  const altra = `<button class="${p ? 'mes' : ''}" data-sfllistaobre="${clau}">${p ? 'No: és una altra llista' : 'Això és una llista'}</button>`;
  return h + `<div class="sf-chips sf-llistes">${p ? `<button class="principal" data-sfllistasi="${clau}|${p.id}">${p.continua ? 'Afegeix-les a ' + esc(p.nom) : 'Sí, és ' + esc(p.nom)}${p.noves ? ` · s'hi ${p.noves === 1 ? 'afegeix una cançó' : 'afegeixen ' + p.noves + ' cançons'}` : ''}</button>` : ''}${altra}</div>
    ${p || n < 2 ? '' : `<p class="sf-pre" style="margin-top:4px">${n} cançons soltes en aquesta sessió.</p>`}`;
}
// Obra IV (a): les llistes que ja hi ha (llista.nom) que contenen el que s'escriu; un toc posa el nom. Només es repinta
// aquesta tira, no la safata, per no perdre el focus a cada tecla.
const chipsSugLlista = () => O4.suggerimentsLlista(L.llistes(db()), estat.nomLlistaTxt || '')
  .map(n => `<button class="mes" data-sugllista="${esc(n)}">${esc(n)}</button>`).join('');
function pintaSugLlista() { const c = $('#sugLlista'); if (c) c.innerHTML = chipsSugLlista(); }
// Les targetes d'una clau (ACT-738): la que comença amb aquesta pista i les que la segueixen, no tota la història.
const tgDe = clau => E.targetesDes(db(), +String(clau).replace(/^[td]/, '').split(':')[0]);
const targetaDe = clau => tgDe(clau).find(x => x.clau === +clau);
const restaDe = c => L.deLaSessio(db(), pistesSoltes(c, solteSet())).resta.map(x => x.id);
// Després de tocar una llista: la safata es torna a pintar sola (fes → pinta); el «Canvia» d'una resolta, es torna a obrir.
function refrescaLlista() { if (estat.resoltaOberta && $('#full').classList.contains('obert')) obreResolta(estat.resoltaOberta); else pintaSafata(); }
const solteSet = () => { const cob = SD.cobertes(SD.propostes(db())); return new Set(E.discosNous(db(), mbCache).soltes.map(x => x.clau).filter(k => !cob.has(k))); };
// Obra XXVII: els noms d'una targeta que encara no són de cap disc, i el botó que obre el full per dir de quin són.
const senseDisc = c => c.discos.filter(d => !d.edicio_id);
const blocSonDisc = (c, cob = new Map()) => { const n = senseDisc(c).filter(d => !cob.has(clauDisc(d))).length;
  return n ? `<div class="sf-chips sf-llistes"><button data-sdobre="${c.clau}">${SD.etiqueta(n)}</button></div>` : ''; };
function obreSonDisc(ds, tria = null) {
  if (!ds.length) return;
  const noms = ds.map(d => ({ clau: d.clau, album: d.album || null, recording_msid: d.recording_msid, titol: d.titol || d.album || d.pista || '', art: d.art || d.artista || '' }));
  // Marcades d'entrada: les que diu el ▶ o, si no, les de l'artista que més surt.
  const n = {}; for (const x of noms) n[norm(x.art)] = (n[norm(x.art)] || 0) + 1;
  const mes = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
  estat.sonDisc = { noms, primers: ds.flatMap(d => (d.candidates || []).slice(1).map(c => c.id)), tria: tria || new Set(noms.filter(x => norm(x.art) === mes).map(x => x.clau)) };
  obreFull(SD.full(estat.sonDisc, esc, llistaSonDisc()), true);
  $('#inSonDisc').oninput = () => { $('#sdDiscos').innerHTML = llistaSonDisc($('#inSonDisc').value); I.omple($('#sdDiscos')); };
}
const llistaSonDisc = (f = '') => { const st = estat.sonDisc;
  return SD.llistaDiscos(SD.discos(db(), [...new Set(st.noms.filter(x => st.tria.has(x.clau)).map(x => x.art))], f, st.primers), esc, IMG, inicials); };

// El «Canvia» d'una sessió resolta. Des de la v7, també hi viu la llista de les seves cançons soltes (ACT-632).
function obreResolta(clau) {
  const c = targetaDe(clau); if (!c) { tancaFull(); return; }
  const ll = blocSonDisc(c) + blocLlista(c, solteSet());
  obreFull(`<h3>${esc(franja(c))}</h3><p>${ctxPerDisc(c)}</p><div class="canals">
      <button data-sfreobre="${c.scr.map(x => x.id).join(',')}">On ho escoltaves${c.discos.length > 1 ? ', tota la sessió' : ''} <small>torna la targeta a la safata</small></button>
      ${c.discos.length > 1 ? c.discos.map(x => `<button data-sfreobre="${x.scr.map(s => s.id).join(',')}">On escoltaves ${esc(x.titol)} <small>ara: ${esc(ctxDisc(x))} · només aquest disc torna a la safata</small></button>`).join('') : ''}
      ${c.discos.filter(x => x.edicio_id).map(x => `<button data-canviaedicio="${x.edicio_id}">L'edició de ${esc(x.titol)} <small>la mateixa operació que a la fitxa</small></button>`).join('')}
      ${c.discos.filter(x => x.edicio_id).map(x => `<button data-sfcanaldisc="${x.edicio_id}">El canal de ${esc(x.titol)} <small>ara: ${esc(nomCanal(x.app_escolta))}</small></button>`).join('')}
    </div>${ll ? `<h3 style="margin-top:18px">Les cançons soltes</h3>${ll}` : ''}`);
  estat.resoltaOberta = clau;
  I.omple($('#full'));
}

// ───────── la safata (§8.7) ─────────
// Una sola cua: la pregunta 2, els discos nous, les preguntes 7, 8 i 9, i les targetes de sessió. A sota, les resoltes,
// cadascuna amb «Canvia». La màquina no interromp: el número del icona fa la feina (v1.34).
const nomCompte = c => c.length > 1 ? 'els dos mòbils' : (E.COMPTES.find(k => k.nom === c[0])?.feina ? 'compte de feina' : 'compte personal');
const hm = iso => new Date(iso).toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' });
const franja = c => quan(c.inici).replace(/ · .*/, '') + ' · ' + hm(c.inici) + ' – ' + hm(c.fi);
const mbCache = (() => { try { return new Map(Object.entries(JSON.parse(localStorage.getItem('tria-mb') || '{}')).map(([k, v]) => [k, v?.actes && !v.trams ? { ...v, trams: TR.deActes(v.actes) } : v])); } catch { return new Map(); } })();
function minDisc(d, extra = '') {
  return `<span class="sf-disc"><span class="hcob">${esc(inicials(d.art))}${d.portada ? IMG(d.portada) : ''}</span>
    <span><span class="t">${esc(d.titol || '')}</span><span class="a">${esc(d.art || '')}${d.partNom ? ' · ' + esc(d.partNom) : ''}${extra}</span></span><span class="m">${d.min || d.durada_total ? (d.min || d.durada_total) + '′' : ''}</span></span>`;
}
// La durada sospitosa (ACT-696): una escolta ha sonat més del que diu la fitxa. Es resol igual a la safata i a la fitxa
// (on porta L'Afinació): «Posa X′» escriu Edició.Durada total i torna a calcular; «La durada és bona» guarda els minuts.
function avisDurada(id, q, estil = '') {
  return `<div class="sf-durada"${estil}><p class="sf-pre">Ha sonat més del que diu la fitxa: <b>${q.proposta}′ sonats</b>, la fitxa en diu ${q.durada}′.</p>
    <div class="sf-chips"><button class="principal" data-posadurada="${id}:${q.proposta}">Posa ${q.proposta}′</button>
      <button data-durabona="${id}">La durada és bona</button></div></div>`;
}
// Les targetes que la safata necessita (ACT-738), sense tallar tota la història a cada toc: de la primera pista per
// contestar endavant (amb la sessió que sona), les que porten un disc per identificar (la pregunta 2 o un disc nou), encara
// que siguin de fa mesos, i a sota les vuit resoltes més recents: per a aquestes, la finestra s'allarga fins que n'hi ha
// vuit o s'arriba al principi. Mateix resultat que abans, que les tallava totes.
const RESOLTES = 8;
function targetesSafata(q2, nous) {
  const pendent = E.primeraPendent(db()), hores = [...q2, ...nous].flatMap(x => x.hores);
  for (let dies = 3; ; dies *= 4) {
    const recents = new Date(Date.now() - dies * 864e5).toISOString();
    const desDe = [pendent, recents].filter(Boolean).sort()[0];
    const tg = E.targetes(db(), { estat: 'totes', desDe, hores: hores.filter(h => h < desDe) });
    const claus = new Set([...q2.map(q => q.clau), ...nous.map(x => x.clau)]);
    // Les que no són per contestar ni per identificar: les resoltes i, en un mòbil que encara no ha llegit mai ListenBrainz,
    // les que es donen per obertes (abans, en aquest cas, sortia tota la història com a «Sonant ara»).
    const lliures = tg.filter(c => c.estat !== 'pendent' && !c.discos.some(d => claus.has(clauDisc(d)))).length;
    if (lliures >= RESOLTES || !E.hiHaAbans(db(), desDe)) return tg;
  }
}
function cuaSafata() {
  if (!A.estat.db) return { q2: [], nous: [], soltes: [], play: [], cob: new Map(), rot: [], tags: [], tg: [] };
  const { nous: nous_, soltes: soltes_ } = E.discosNous(db(), mbCache), q2_ = E.preguntes2(db());
  const tg = targetesSafata(q2_, nous_);
  // Obra XXVII: el que ja pregunta el ▶ no es pregunta dues vegades. Un sol nom que encara sona s'espera a acabar.
  const play = SD.propostes(db()).filter(p => p.noms.length > 1 || !tg.some(c => c.estat === 'oberta' && c.discos.some(d => !d.llest && clauDisc(d) === p.noms[0].clau)));
  const cob = SD.cobertes(play), fora = l => l.filter(x => !cob.has(x.clau)), q2 = fora(q2_), nous = fora(nous_), soltes = fora(soltes_);
  const rot = FR.nomesSafata(E.preguntesRotacio(db()));
  return { q2, nous, soltes, play, cob, rot, tags: preguntesDisc(rot), tg };   // obra XIX (ACT-1070): la 8 i la 9, a la franja
}
// Obra XXVIII (ACT-1107): els llocs en botons grans. Obra XXIX (ACT-1108): «Més» els ensenya tots, amb «No ho sé» l'últim, i
// «Ignora» es desplega: només aquesta vegada, o sempre (el nom de l'artista, meta ignora-sempre).
function xipsContext(clau, c, cap) {
  const tmp = estat.ctxTmp?.[clau];
  if (tmp) return `<p class="sf-q">${tmp === 'No ho sé' ? 'I com ho escoltaves?' : 'Casa: com ho escoltaves?'}</p>
    <div class="sf-chips">${E.ATENCIONS.map(([b]) => `<button data-sfatencio="${clau}|${b}">${b}</button>`).join('')}</div>
    <button class="sf-link" data-sfctxdesfes="${clau}">Canvia el lloc</button>`;
  const tots = estat.ctxTots?.[clau], llista = tots ? E.ordreContextos(db()) : E.habituals(db());   // obra XX (ACT-1073): desplegada, en l'ordre de la plegada
  const pre = c.feina ? E.CONTEXT_FEINA : null;
  const ll = [...(pre && !llista.includes(pre) ? [pre] : []), ...llista, ...(tots ? ['No ho sé'] : [])];
  const ign = estat.sfIgn === clau && IG.deSessio(clau, triats(c).length, discsDeFora(c), IG.deFora(db(), artistesDe(clau)), esc);
  return `<p class="sf-q" data-sfq aria-live="polite">${esc(cap)}</p>${CS.llocs(ll, pre, clau, tots, ign, esc)}
    ${pre ? `<p class="sf-pre">${c.comptes.length > 1 ? 'Hi ha pistes' : 'Ve'} del compte de feina: la màquina proposa <b>${esc(pre)}</b>.</p>` : ''}`;
}
// Les portades d'una targeta (les cançons que ja pregunta el ▶, en una de sola) i les que ara es contesten: les que falten per
// contestar i, si la sessió encara sona, ja han acabat; menys les que s'han tocat per deixar-les fora (estat.sfFora, no es desa).
const plega = (ds, cob = estat.sfCob || new Map()) => { const out = [], fets = new Map();
  for (const d of ds) { const p = !d.edicio_id && cob.get(clauDisc(d)); if (!p) { out.push(d); continue; }
    if (!fets.has(p.clau)) { const x = { ...p, clau: 'p' + p.clau, edicio_id: null, plegat: [], scr: [], contestat: true, llest: true }; fets.set(p.clau, x); out.push(x); }
    const x = fets.get(p.clau); x.plegat.push(d); x.scr.push(...d.scr); x.contestat = x.contestat && d.contestat; x.llest = x.llest && d.llest !== false; }
  return out; };
const perContestar = c => plega(c.discos).filter(d => !d.contestat && (c.estat !== 'oberta' || d.llest));
const triats = c => perContestar(c).filter(d => !estat.sfFora?.[c.clau]?.has(d.clau));
const preguntaDe = c => { const pf = perContestar(c), p = CS.pregunta(triats(c), pf, plega(c.discos).some(d => d.contestat));
  return c.estat === 'oberta' && pf.length === 1 ? `Acabat. On escoltaves ${pf[0].titol}?` : p; };
// Els artistes de les pistes d'una targeta o d'un disc, sense repetir, tal com arriben (ACT-524).
function artistesDe(clau) {
  const tg = tgDe(clau), ids = new Set(idsDe(clau, tg));
  const out = [];
  for (const c of tg) for (const s of c.scr) if (ids.has(s.id) && s.artista && !out.some(a => norm(a) === norm(s.artista))) out.push(s.artista);
  return out;
}
const discsDeFora = c => IG.discsDe(db(), mbCache, triats(c).filter(d => !d.edicio_id && !d.plegat).map(clauDisc));
function ignoraSempreDisc(x) {
  const art = AA.deQui(db(), x, estat.nouArtDe?.[x.clau]).nom; delete estat.sfIgn;
  fes(E.afegeixIgnoraDisc(x, art === AA.VARIOUS ? null : art), `«${x.album || x.pista}» s'ignorarà sempre. La llista és a Cabina.`);
}
function ignoraSempreArt(nom) {
  delete estat.sfIgn;
  fes(E.afegeixIgnoraSempre(nom), r => `«${nom}» s'ignorarà sempre${r.n ? ' (' + (r.n === 1 ? 'una pista' : r.n + ' pistes') + ' ja fora)' : ''}. La llista és a Cabina.`);
}
// Les claus de resposta: «t<primera pista>» per a la targeta sencera, «d<primera pista>:<disc>» per a un disc separat.
// La targeta sencera només toca les pistes encara per contestar: un disc ja contestat sol no es trepitja (ACT-528).
function idsDe(clau, tg) {
  const [t, d] = clau.slice(1).split(':');
  const c = tg.find(x => String(x.clau) === t); if (!c) return [];
  return (d ? c.discos.find(x => x.clau === d)?.scr || [] : triats(c).flatMap(x => x.scr).filter(s => s.estat === 'pendent')).map(s => s.id);
}
// Una resposta per a uns quants discos, o d'una sessió que encara sona, és de cada disc i no de la targeta (ACT-528, ACT-1107).
const deQui = (clau, tg) => { if (clau[0] === 'd') return 'disc'; const c = tg.find(x => 't' + x.clau === clau); return c.estat === 'oberta' || triats(c).length < perContestar(c).length ? 'disc' : 'targeta'; };
// La pregunta 2 i el disc nou, com a bloc: dins de la targeta de la seva escolta (1-11) o, si no en té, en una targeta pròpia.
// Obra XXX (ACT-1115): tres respostes iguals. Les altres edicions que s'hi assemblen («Una altra…») surten les primeres a l'arxiu que obre
// «És un altre disc que ja tinc». Una cançó sola (q.disc fals) no serà un disc nou: queda solta, i el botó no diu que ho sigui.
function blocQ2(q) {
  const prop = q.candidates[0];
  const nomEd = c => esc(c.titol) + (c.nom_edicio ? ` <small>${esc(c.nom_edicio)}</small>` : '') + ` <small>${c.durada_total}′ · ${esc(c.art)}</small>`;
  return `<p class="sf-q">És aquesta edició?</p>
    <div class="sf-chips sf-eds">
      <button class="principal" data-q2si="${esc(q.clau)}|${prop.id}">Sí: ${nomEd(prop)}</button>
      <button data-q2no="${esc(q.clau)}">${q.disc ? 'És un disc nou' : 'No és d\'aquest disc'}</button>
      <button data-sdobre="k:${esc(q.clau)}">És un altre disc que ja tinc</button>
    </div>`;
}
// ACT-787 (a): les pistes d'una caixa per actes que no diuen l'acte, cadascuna amb un botó per part (actespregunta.js).
function blocActes(d) {
  const ps = d.edicio_id ? AP.pistesSenseActe(db(), d.edicio_id, d.scr) : [];
  if (!ps.length) return '';
  const parts = AP.partsPerActes(db(), d.edicio_id);
  return `<div class="sf-actes" style="padding-left:54px"><p class="sf-pre">${ps.length === 1 ? 'Aquesta pista no diu' : 'Aquestes pistes no diuen'} de quin acte és:</p>
    ${ps.map(({ s, n }) => `<div data-sfactepista="${esc(s.recording_msid)}"><p class="sf-pre"><i>${esc(s.pista || '')}</i></p>
      <div class="sf-chips">${parts.map(p => `<button class="${n === p.numero ? 'triat' : ''}" data-sfacte="${s.id}|${p.numero}">${esc(p.nom)}</button>`).join('')}</div></div>`).join('')}</div>`;
}
// ACT-787 (b): els actes escrits a mà d'un disc nou que MusicBrainz no dona amb pistes.
function blocActesMa(x) {
  if (x.proposta.trams || x.proposta.font !== 'el que ha sonat') return '';
  const a = estat.actesMaDe?.[x.clau];
  if (!a) return `<button class="sf-link" data-sfoperaactes="${esc(x.clau)}">És una òpera per actes</button>`;
  const n = parseInt(a.n, 10) || 0;
  return `<p class="sf-q">Una òpera per actes <button class="sf-link" data-sfoperaactes="${esc(x.clau)}">No ho és</button></p>
    <label class="camp"><span>Quants actes?</span><input data-sfnactes="${esc(x.clau)}" type="number" inputmode="numeric" min="2" max="9" value="${n || ''}"></label>
    ${Array.from({ length: n >= 2 && n <= 9 ? n : 0 }, (_, i) => `<label class="camp"><span>Acte ${i + 1}, en minuts</span>
      <input data-sfactemin="${esc(x.clau)}|${i + 1}" type="number" inputmode="numeric" min="1" value="${esc(a.min?.[i + 1] ?? '')}"></label>`).join('')}
    ${n >= 2 ? `<p class="sf-pre">La durada del disc serà la suma dels actes.</p>` : ''}`;
}
function blocNou(x) {
  const q = AA.deQui(db(), x, estat.nouArtDe?.[x.clau]);   // ACT-1092: de qui és, amb totes les pistes i no amb la primera
  const a = D.trobaArtista(db(), q.nom);
  const canal = estat.nouCanalDe?.[x.clau] || D.canalPerDefecte(db(), a?.id);
  const seus = new Set(E.candidates(db(), { album: null, artista: q.nom }).map(c => c.titol)).size;   // ACT-1111: a la vista, sense preguntar
  const pref = estat.nouPrefDe?.[x.clau], pr = PR.properDelDisc(db(), q.nom, x.album || x.pista);
  const cx = x.album ? CX.proposa(db(), q.nom) : null;   // obra XXXII: el disc d'una caixa en rotació
  return `<div data-nou="${esc(x.clau)}">${cx ? CX.bloc(x, cx, estat.nouCaixaDe?.[x.clau], estat.nouCaixaObert === x.clau, esc) : ''}<p class="sf-q">${cx ? 'O és un disc solt: la durada i el canal' : 'Disc nou: la durada i el canal'}</p>
    ${pr ? `<p class="sf-pre es-proper"><b>És el proper de ${esc(pr.nom)}.</b> Posa'l en rotació i la nota s'esborra.</p>` : ''}
    ${AA.blocDeQui(x, q, !!estat.nouArtObert?.[x.clau], estat.nouArtDe?.[x.clau], esc)}
    <label class="camp"><span>Durada en minuts <small class="gris">· ${x.proposta.font}</small></span>
      <input data-sfdur="${esc(x.clau)}" type="number" inputmode="numeric" min="1" value="${esc(estat.nouMinDe?.[x.clau] ?? x.proposta.minuts)}"></label>
    ${x.proposta.font === 'el que ha sonat' ? `<p class="sf-pre">Només és la del disc si l'has sentit sencer.</p>` : ''}
    ${x.proposta.trams ? TR.blocSafata(x.clau, x.proposta.trams, esc, 'segons MusicBrainz') : ''}
    ${blocActesMa(x)}
    <p class="sf-q">Per on l'escoltes?</p>
    <div class="sf-chips">${Object.keys(CANALS).map(k => `<button class="${canal === k ? 'triat' : ''}" data-sfcanal="${esc(x.clau)}|${esc(k)}">${esc(CANALS[k].nom)}</button>`).join('')}
      ${altreCanal(estat.altreCanalDe === 'nou:' + x.clau, 'nou', x.clau)}</div>
    ${canal === 'bandcamp' ? `<p class="sf-pre">El codi de Bandcamp el busca Claude cada nit. No has de fer res.</p>` : ''}
    <div class="sf-chips" style="margin-top:12px">
      <button class="${pr || cx ? '' : 'principal'}" data-sfnou="${esc(x.clau)}|arxiu">Desa'l</button>
      <button class="${pr ? 'principal' : ''}" data-sfnou="${esc(x.clau)}|rotacio">Desa'l i posa'l en rotació</button>
      ${q.nom === AA.VARIOUS || (a && D.preferents(db()).some(p => p.artista_id === a.id)) ? '' : `<button class="${pref ? 'triat' : ''}" data-sfnoupref="${esc(x.clau)}">${pref ? '✓ ' : ''}Afegeix l'artista a preferents</button>`}
    </div>
    <div class="sf-peu"><div class="sf-chips"><button data-sdobre="k:${esc(x.clau)}">${SD.etiqueta(1)}${seus ? ` <small><i>· </i>en tens ${seus} d'aquest artista</small>` : ''}</button></div>${CS.ignora('n:' + esc(x.clau), estat.sfIgn === 'n:' + x.clau)}</div>
    ${estat.sfIgn === 'n:' + x.clau ? CS.menu(IG.deNou(db(), x, q.proposta, esc)) : ''}</div>`;
}
// La clau d'un disc d'una targeta, tal com la fan servir la pregunta 2 i el disc nou.
const clauDisc = d => d.clau[0] === 'n' ? d.clau.slice(1) : d.clau[0] === 'm' ? 'msid:' + d.clau.slice(1) : null;
// El context de cada disc d'una targeta contestada (3-11, Savall): una sessió pot tenir discos contestats diferent, i
// ensenyar només el de la primera pista contestada va fer veure «Treballant» on Ricard havia posat «Amor».
const ctxDisc = d => d.scr.find(s => s.estat === 'resolt')?.context || '';
function ctxPerDisc(c, curt = false) {
  const v = c.discos.map(d => [d.titol + (d.partNom ? ' · ' + d.partNom : ''), ctxDisc(d)]), unics = [...new Set(v.map(x => x[1]))];
  return unics.length <= 1 ? (curt ? `<b>${esc(unics[0] || '')}</b>` : esc(v.map(x => x[0]).join(', ')) + ' · ' + esc(unics[0] || ''))
    : v.map(([t, x]) => `${esc(t)} · <b>${esc(x)}</b>`).join('; ');
}
function pintaSafata() {
  // La safata es torna a pintar sola (una lectura de ListenBrainz, un desat): el nom de la llista que s'està escrivint
  // es conserva, i el cursor també.
  const escrivint = document.activeElement?.id === 'inLlista', escArt = document.activeElement?.dataset?.sfartescrit;
  // ACT-768 (a): la durada escrita d'un disc nou es queda encara que es torni a pintar (triar el canal, una lectura).
  // Només la que ha tocat ell (value ≠ defaultValue): la proposta pot canviar sola (una part per acte, ACT-777) i ha de seguir.
  for (const i of document.querySelectorAll('[data-sfdur]')) if (i.value !== i.defaultValue) (estat.nouMinDe ||= {})[i.dataset.sfdur] = i.value;
  try { pintaSafata_(); } finally { if (escArt) { const i = document.querySelector(`[data-sfartescrit="${CSS.escape(escArt)}"]`); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } if (escrivint) { const i = $('#inLlista'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } }
}
// Les preguntes d'un disc que van a la franja de la safata: la 12 (la nota) i la 15 (els tags), la de l'escolta més recent primer.
const preguntesDisc = (rot = FR.nomesSafata(E.preguntesRotacio(db()))) =>
  [...O.preguntes(db(), rot.filter(q => q.q === 7).map(q => q.id)), ...SU.preguntes(db())].sort((a, b) => a.hora < b.hora ? 1 : a.hora > b.hora ? -1 : 0);
function pintaSafata_() {
  sincroCanals();
  const cua = cuaSafata();
  const q2 = new Map(cua.q2.map(q => [q.clau, q])), nous = new Map(cua.nous.map(x => [x.clau, x]));
  const solta = new Set(cua.soltes.map(x => x.clau));
  const tg = cua.tg;
  // Obra XXIX (ACT-1109): a la cua, les sessions només pregunten el lloc. Quin disc és (la pregunta 2) i el disc nou són del disc
  // i no de la sessió: tenen la seva targeta, una per nom (Scrobble.album), a sobre de les sessions i en l'ordre que vulgui.
  // Abans (ACT-506) sortien dins de la targeta de la seva escolta, i a les altres deia «Es resol a la targeta de sobre».
  const cuaTg = tg.filter(c => c.estat === 'pendent');
  // Una sessió que encara sona (ACT-528): cada disc que ja ha acabat es contesta dins la targeta; el que encara sona espera, i
  // no es pregunta quin és a mitja escolta.
  const perFer = d => !d.contestat;
  // Una sessió oberta on ja està tot contestat i no sona res no surt (3-11, opció A de Ricard): no hi ha res a fer, i
  // «Sonant ara» feia dues feines. Torna si comença un altre disc dins els 30 minuts; en tancar-se, va a les resoltes.
  const obertes = tg.filter(c => c.estat === 'oberta' && c.discos.some(d => !d.llest || perFer(d)));
  const sonen = new Set(obertes.flatMap(c => c.discos.filter(d => !d.llest).map(clauDisc)));
  const q2Sols = cua.q2.filter(q => !sonen.has(q.clau)), nousSols = cua.nous.filter(x => !sonen.has(x.clau));
  // El número compta també cada disc llest d'una sessió que sona (ACT-530).
  const llestos = obertes.reduce((a, c) => a + c.discos.filter(d => d.llest && perFer(d)).length, 0);
  const nt = C.nota(db());
  const n = cua.play.length + q2Sols.length + nousSols.length + cua.rot.length + cua.tags.length + cuaTg.length + llestos + (nt ? 1 : 0);
  const p = $('#safataNum'); if (p) { p.textContent = n; p.classList.toggle('zero', !n); }
  const caixa = $('#safataCos'); if (!caixa) return;
  let h = '';
  const sosp = E.duradesSospitoses(db());
  estat.sfCob = cua.cob;   // obra XXVII: les cançons que ja pregunta el ▶ surten en una sola portada, la del disc
  const eines = { esc, IMG, inicials };
  const fons = ds => { const p = ds.find(d => d.portada && I.adreca(d.portada)); return p ? `--img:url('${esc(I.adreca(p.portada))}')` : ''; };
  const esSolta = d => { const k = clauDisc(d); return !d.edicio_id && !d.plegat && !!k && solta.has(k); };
  // El que un disc de l'arxiu té per resoldre, a sota de les portades: la durada sospitosa i els actes.
  const notes = (d, n) => {
    if (d.plegat) return '';
    let h = '';
    const dq = d.edicio_id ? sosp.get(d.edicio_id) : null;
    if (dq && d.scr?.some(s => dq.escoltes.has(s.escolta_id))) h = (n > 1 ? `<p class="sf-pre"><b>${esc(d.titol)}</b></p>` : '') + avisDurada(d.edicio_id, dq) + h;
    return blocActes(d) + h;
  };
  // Una targeta de sessió, sencera. preg: si s'hi pregunta el lloc.
  const targeta = (c, titol, dreta, preg, classe = '', dalt = '', sota = '') => {
    const ds = plega(c.discos), n = ds.length, pc = new Set(perContestar(c).map(d => d.clau)), tr = new Set(triats(c).map(d => d.clau)), clau = 't' + c.clau;
    const raj = d => { const sonant = c.estat === 'oberta' && !d.llest, fet = !sonant && preg && d.contestat ? d.context || ctxDisc(d) : '', triable = preg && n > 1 && pc.has(d.clau);
      return CS.rajola(d, { sonant, fet, triable, triat: tr.has(d.clau), toca: triable || (!!fet && preg), min: d.plegat ? null : d.min || d.durada_total,
        nou: d.plegat || sonant || fet ? '' : nous.has(clauDisc(d)) ? 'nou' : q2.has(clauDisc(d)) ? 'quina edició?' : '',
        nota: d.plegat ? ` · <i>${d.plegat.length === 1 ? 'una cançó' : d.plegat.length + ' cançons'}, per confirmar a dalt</i>` : esSolta(d) ? ' · <i>cançó solta</i>' : '' }, c.clau, eines); };
    const sl = ds.filter(esSolta);
    return `<div class="sf-card ${classe}" data-sftg="${c.clau}">${dalt}${CS.cap(titol, dreta, esc)}${CS.portades(ds, raj, (g, ms) => { const m = D.grup(db(), g); return titolGrup(g, m.length ? m : ms); }, esc)}
      ${preg && pc.size > 1 ? '<p class="sf-pre sf-ajuda">Toca una portada per deixar-la fora.</p>' : ''}${ds.map(d => notes(d, n)).join('')}
      ${preg && pc.size ? xipsContext(clau, c, preguntaDe(c)) : ''}
      ${sl.length ? `<div class="sf-chips sf-soltes">${sl.map(d => `<button data-sfdisc="${esc(clauDisc(d))}">${n > 1 ? `«${esc(d.titol)}» és un disc` : 'És un disc'}</button>`).join('')}</div>` : ''}${blocSonDisc(c, cua.cob)}${blocLlista(c, solta)}${sota}</div>`;
  };
  // La nota de la còpia de seguretat (§3.5, ACT-569): han baixat les edicions, els àlbums o els artistes. Es confirma amb un toc.
  if (nt) h += `<div class="sf-card sf-copia"><span class="sf-tipus">Còpia de seguretat</span>
    <p class="sf-pre">A la còpia del ${diaD(nt.data)} hi ha ${textBaixades(nt.baixades)} que a la del ${diaD(nt.anterior)}. La màquina sap quants, no quins.</p>
    <p class="sf-pre">Si ho has fet tu (has ajuntat duplicats o has tret un disc), toca «Entesos». Si no, no toquis res i digues-ho a Claude: la còpia anterior és al Drive.</p>
    <div class="sf-chips" style="margin-top:10px"><button class="principal" data-notaok="1">Entesos</button></div></div>`;
  // La sessió que encara sona (ACT-528): els discos acabats es contesten ara, un per un; el que sona, en gris.
  h += obertes.map(c => targeta(c, `${quan(c.inici).replace(/ · .*/, '')} · des de les ${hm(c.inici)}`, nomCompte(c.comptes), true,
    'sf-oberta' + (c.discos.some(d => d.llest && perFer(d)) ? ' amb-llestos' : ''), '<span class="sf-tipus">Sonant ara</span>',
    `<p class="sf-pre">Cada disc es pot contestar quan fa 5 minuts que ha acabat o quan en comença un altre. Si esperes, quan faci 30 minuts que no sona res, la sessió sencera es contesta amb un toc.</p>`)).join('');
  h += cua.play.map(p => SD.targeta(p, esc, minDisc, hm)).join('');   // obra XXVII: el ▶ com a pista
  // La pregunta 2 i el disc nou, cadascun amb la seva targeta i on ha sonat (ACT-1109).
  const on = x => { const l = tg.filter(c => c.discos.some(d => clauDisc(d) === x.clau)).sort((p, q) => p.inici < q.inici ? 1 : -1);
    return l.length > 1 ? `Ha sonat en ${l.length} sessions · l'última, ${esc(franja(l[0]).toLowerCase())}` : l.length ? esc(franja(l[0])) : esc(quan(x.darrera)); };
  const fila = x => ({ titol: x.album || x.pista, art: x.artista });
  if (q2Sols.length) h += CS.seccio('Quina edició és?', q2Sols.length) + q2Sols.map(q => CS.disc(fila(q), on(q),
    `<p class="sf-pre">${q.n === 1 ? 'Una pista' : q.n + ' pistes'}${q.minuts ? ' · ' + q.minuts + '′ del que ha sonat' : ''}${q.album ? '' : ' · sense nom d\'àlbum'}</p>${blocQ2(q)}`, eines)).join('');
  if (nousSols.length) h += CS.seccio('Discos nous', nousSols.length) + nousSols.map(x => CS.disc(fila(x), on(x), blocNou(x), eines)).join('');
  // les preguntes 7, 8 i 9
  h += cua.rot.map(x => {
    const d = { titol: x.titol, art: x.art, durada_total: x.durada_total, portada: x.portada };
    if (x.q === 7) return `<div class="sf-card"><span class="sf-tipus">Cinc escoltes en sis mesos</span>${minDisc(d)}
      <p class="sf-q">Sembla que l'estàs estudiant. El poso en rotació?</p>
      <div class="sf-chips"><button class="principal" data-sfq7="${x.id}|si">Sí, posa'l</button><button data-sfq7="${x.id}|no">No</button></div></div>`;
    if (x.q === 8) return `<div class="sf-card"><span class="sf-tipus">Cinc escoltes</span>${minDisc(d)}
      <p class="sf-q">Ja el dones per estudiat?</p>
      <div class="sf-chips"><button class="principal" data-sfq8="${x.id}|si">Sí</button><button data-sfq8="${x.id}|encara">Encara no</button><button data-sfq8="${x.id}|ara">No, i posa'l ara</button></div></div>`;
    return `<div class="sf-card"><span class="sf-tipus">Un mes sense sonar</span>${minDisc(d)}
      <p class="sf-q">Encara l'estàs estudiant?</p>
      <div class="sf-chips"><button class="principal" data-sfq9="${x.id}|si">Sí</button><button data-sfq9="${x.id}|no">No</button><button data-sfq9="${x.id}|ara">Sí, i posa'l ara</button></div></div>`;
  }).join('');
  // les targetes de sessió: una d'oberta i les altres com a lloms (ACT-1107). En contestar-ne una, s'obre la que venia després.
  const claus = cuaTg.map(c => c.clau), abans = estat.sfOrdre || [];
  if (!claus.includes(estat.sfOberta)) estat.sfOberta = abans.slice(abans.indexOf(estat.sfOberta) + 1).find(k => claus.includes(k)) ?? claus[0];
  estat.sfOrdre = claus;
  if (cuaTg.length) h += CS.seccio('Sessions', cuaTg.length);
  h += cuaTg.map(c => {
    const ds = plega(c.discos), n = ds.length;
    if (c.clau !== estat.sfOberta) return CS.llom(c, ds, { ...eines, franja: franja(c), compte: nomCompte(c.comptes).replace(/^compte (de )?/, ''), fons });
    return targeta(c, franja(c), `${nomCompte(c.comptes)} · ${n} ${n === 1 ? 'disc' : 'discos'}`, true);
  }).join('');
  if (!n) h += `<div class="sf-buit"><b>Res per resoldre</b>${E.arrencada(db()) ? 'La màquina llegeix les dues comptes de ListenBrainz des del ' + dia(E.arrencada(db())) + ' cada vegada que obres l\'app i quan toques la safata.' : 'Quan hi hagi connexió, la màquina començarà a llegir ListenBrainz.'}${estat.lbError ? '<br><small>' + esc(estat.lbError) + '</small>' : ''}</div>`;
  // Obra XXIII (ACT-1090): la pregunta 15, dins la franja, a sota del que s'ha de contestar i a la vista mentre es baixa.
  h += SU.html(cua.tags, IMG);
  // les resoltes, amb «Canvia» (tot el que es contesta aquí és editable sempre, §8.7)
  // També la sessió oberta amagada (tot contestat i res sonant): surt ja aquí, «sonant fa poc» (6-11, Ricard), perquè el que
  // s'acaba de contestar es pugui veure i canviar. Si comença un altre disc dins els 30 minuts, torna a «Sonant ara».
  const res = tg.filter(c => c.estat === 'resolta' || (c.estat === 'oberta' && !obertes.includes(c))).slice(0, RESOLTES);
  if (res.length) h += `<h2 style="margin-top:22px">Resoltes</h2>` + res.map(c => CS.resolta(c, c.discos, { ...eines, franja: franja(c), ctx: ctxPerDisc(c, true), fons, poc: c.estat === 'oberta' })).join('');
  caixa.innerHTML = h;
  I.omple(caixa);
  if (cua.nous.some(x => x.mbid && !mbCache.has(x.mbid))) consultaMB(cua.nous);
}
// MusicBrainz, per al disc nou: el títol, el nombre de pistes i la durada. Es consulta i no es desa a l'arxiu (ACT-461);
// es recorda en aquest mòbil perquè no es torni a demanar.
let consultant = false;
async function consultaMB(nous) {
  if (consultant || !navigator.onLine) return; consultant = true;
  try {
    for (const x of nous) {
      if (!x.mbid || mbCache.has(x.mbid)) continue;
      try {
        const r = await fetch(`https://musicbrainz.org/ws/2/release/${x.mbid}?inc=recordings&fmt=json`);
        if (!r.ok) { mbCache.set(x.mbid, null); continue; }
        const j = await r.json(), pistes = (j.media || []).flatMap(m => m.tracks || []);
        const ms_ = pistes.reduce((a, t) => a + (t.length || 0), 0);
        // Obra XXXII: els trams de l'obra (els actes d'una òpera, les parts d'una Passió), amb la seva durada (trams.js).
        mbCache.set(x.mbid, { titol: j.title, pistes: pistes.length, minuts: pistes.every(t => t.length) ? Math.round(ms_ / 60000) : null, trams: TR.tramsDe(pistes) });
      } catch { mbCache.set(x.mbid, null); }
      await new Promise(r => setTimeout(r, 1100));          // MusicBrainz demana una consulta per segon
    }
    try { localStorage.setItem('tria-mb', JSON.stringify(Object.fromEntries(mbCache))); } catch {}
  } finally { consultant = false; pintaSafata(); }
}

// ───────── la lectura de ListenBrainz (§3.3, ACT-453 i ACT-454) ─────────
// En obrir l'app amb connexió i en tocar la safata. Les dues comptes, des de l'Arrencada o des de l'últim que ja té.
// L'Arrencada s'escriu una sola vegada, la primera vegada que aquesta versió llegeix.
// La darrera lectura bona d'aquest dispositiu (3-11): els 5 i els 30 minuts es compten fins aquí (escoltes.js, finsA).
// Es guarda al mòbil, no a l'arxiu: cada dispositiu té la seva i no escriu res al Drive per llegir.
const LECTURA = 'tria-lectura-lb';
E.fixaLectura((() => { try { return +localStorage.getItem(LECTURA) || null; } catch { return null; } })());
let llegint = false;
async function llegeixEscoltes() {
  if (llegint || !navigator.onLine || !A.estat.db) return;
  llegint = true; estat.lbError = null;
  // L'hora d'abans de la primera crida: el que es llegeix és, com a mínim, tot el que hi havia en aquell moment.
  const inici = Date.now();
  try {
    const arr = E.arrencada(db()) || new Date().toISOString();
    const noves = [];
    for (const c of E.COMPTES) {
      // Amb un marge de 24 hores enrere: un mòbil sense cobertura envia les pistes tard, amb la seva hora d'inici, i
      // ListenBrainz filtra per aquesta hora. Sense el marge, una pista enviada tard i més antiga que l'última llegida
      // es perdria. Rellegir no duplica res (la clau única de Scrobble). Mai abans de l'Arrencada.
      const ult = E.darrerLlegit(db(), c.nom);
      const des = [arr, ult ? new Date(Date.parse(ult) - 24 * 3600e3).toISOString() : null].filter(Boolean).sort().pop();
      noves.push(...await LB.llegeixCompte(c.nom, des));
    }
    // Les pistes que arriben tard a una targeta ja contestada n'hereten la resposta (1-11). Es mira cada vegada, encara que
    // no n'arribi cap de nova, perquè una targeta es tanca amb el temps: 30 minuts sense sonar.
    const tard = (db_, cal) => E.heretaRespostes(Date.now(), cal)(db_);
    // Un arxiu sense unió (estructura 6, ACT-585) o calculat amb una altra estructura o regles (ACT-700): es torna a calcular un cop.
    const unio = E.calRecalcular(db());
    const cal = !E.arrencada(db()) || noves.length || E.calHeretar(db()) || unio;
    if (cal) {
      // ACT-738: es torna a calcular des de la pista més antiga que s'ha llegit o tocat, no des del principi.
      const r = await fes(x => { E.fixaArrencada(arr)(x); const cal = {}; const n = E.desaScrobbles(noves)(x); E.aplicaIgnoraSempre(x, cal); const h = tard(x, cal); const em = E.emparellaSols(x, cal);
        for (const s of noves) if (!cal.desDe || s.listened_at < cal.desDe) cal.desDe = s.listened_at;
        return { n, h, em, ...((n || h || em || unio) ? E.recalcula(x, { desDe: cal.desDe }) : {}) }; }, null, { desfes: false, auto: true });
      // Sense avís de «pistes noves» (2-11): el número de la safata ja ho diu, i l'avís tapava la franja magenta.
    }
    // Només una lectura sencera (les dues comptes) i ja desada al mòbil compta com a bona.
    E.fixaLectura(inici); try { localStorage.setItem(LECTURA, String(inici)); } catch {}
    // Els fitxers d'any (obra III): primer el recàlcul que els demana (ACT-841 1), després el moviment del mes (ACT-838).
    // Una estona després (ANYS.ESPERA_MS), per no frenar l'obertura ni la lectura; un sol cop alhora.
    if (!estat.anysProgramat) { estat.anysProgramat = true; setTimeout(anysAlDia, ANYS.ESPERA_MS); }
  } catch (e) { estat.lbError = e.message; }
  finally { llegint = false; pintaSafata(); }
}

// La foto d'un artista pujada a mà: reduïda, al Drive (carpeta «Retrats») i guardada al mòbil.
async function pujaFoto(p, fitxer) {
  if (!A.tePermis()) { avisa('Per pujar una foto cal estar connectat amb el Drive.'); return; }
  avisa('Pujant la foto…');
  try {
    const blob = await I.redueix(fitxer);
    const ref = 'drive:' + await A.pujaRetrat(p.nom, blob);
    await I.guardaJa(ref, blob);
    tancaFull(); fes(D.posaRetratMa(p.artista_id, ref), 'Foto de ' + p.nom + ' desada');
  } catch (e) { avisa('No s\'ha pogut pujar la foto: ' + e.message); }
}

// ───────── fulls ─────────
const ORIGEN_PORTADA = { sonda: 'endevinada pel títol', escolta: 'la de l\'edició que has escoltat', triada: 'triada per tu', pujada: 'pujada per tu',
  rebutjada: 'cap: la que va trobar la màquina no era', cap: 'no n\'ha arribat cap' };

// «Canvia la portada» (decisió de Ricard, 30-10): primer triar-la entre les que troba MusicBrainz; pujar-la, l'últim recurs.
function fullPortada(d) {
  estat.portadaDe = d;
  const t = d.titol.includes(':') ? d.titol.split(':').slice(1).join(':').trim() : d.titol;   // «Bartók: …» → sense el compositor
  const caixa = d.parts?.length > 0;   // obra XXXIII (ACT-1133): en una caixa, la fulla diu de què és la portada
  obreFull(`<h3>${caixa ? CX.titPortada(d.part) : `La portada de ${esc(d.titol)}`}</h3><p>${caixa ? `${esc(d.part?.nom || d.titol)} · ` : ''}${esc(d.art)}${caixa && !d.part ? '. La fan servir els discos que no en tenen de pròpia.' : ''}</p>
    <p style="margin:10px 0 6px"><b>Tria-la tu.</b> Si no surt, canvia el títol o buida l'artista: a la clàssica, el disc sol anar a nom del compositor.</p>
    <label class="camp"><span>Títol</span><input id="inPTit" type="text" autocomplete="off" value="${esc(t)}"></label>
    <label class="camp"><span>Artista</span><input id="inPArt" type="text" autocomplete="off" value="${esc(d.art)}"></label>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-cercaportada="1">Cerca</button></div>
    <div class="candidats" id="candidats"></div>
    <div class="canals" style="margin-top:16px">
      <button data-pujaportada="1">Puja-la <small>si no surt enlloc: una foto o una imatge teva</small></button>
      ${d.part ? `<button data-portadacaixa="${d.id}">La portada de la caixa <small>la dels discos que no en tenen de pròpia</small></button>` : ''}
      ${d.portada ? `<button data-noportada="${d.partId ? 'p' + d.partId : d.id}">Treu-la <small>${d.partId ? 'la part torna a fer servir la de la caixa' : 'no és aquesta, i no en tinc cap altra'}</small></button>` : ''}
    </div>
    <input type="file" id="inPortada" accept="image/*" hidden>`, true);
  $('#inPortada').onchange = e => { const f = e.target.files?.[0]; if (f) pujaPortada(d, f); };
  cercaPortada();
}
// La gran de la fitxa és la del disc viu (Part.rotacio_actual) si és una caixa; sense disc viu, o demanada a part, la de la caixa (ACT-1133).
function obrePortada(x, p) {
  fullPortada(p ? { ...x, titol: CX.titCerca(x, p), portada: p.portada, partId: p.id, part: p } : { ...x, portada: x.portada_edicio, partId: null, part: null }); tornaA(x.id);
}
async function cercaPortada() {
  const caixa = $('#candidats'); if (!caixa) return;
  if (!navigator.onLine) { caixa.innerHTML = '<p class="subtitol">Sense connexió: la cerca necessita xarxa.</p>'; return; }
  caixa.innerHTML = '<p class="subtitol">Cercant…</p>';
  try {
    const c = await I.candidats({ titol: $('#inPTit').value, art: $('#inPArt').value });
    if (!$('#candidats')) return;
    caixa.innerHTML = c.map(x => `<button class="candidat" data-triaportada="${esc(x.ref)}">
        <img src="${esc(I.miniatura(x.ref))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.candidat').remove()">
        <span><b>${esc(x.titol)}</b>${esc(x.art)}${x.any ? ' · ' + x.any : ''}</span></button>`).join('')
      || '<p class="subtitol">Res. Prova un altre títol, o buida l\'artista.</p>';
  } catch (e) { caixa.innerHTML = `<p class="subtitol">MusicBrainz no respon (${esc(e.message)}). Torna-hi d'aquí a una estona.</p>`; }
}
// Després de canviar una portada (de l'edició o d'una part), es torna a la fitxa del disc, no a la pantalla de sota.
function tornaFitxa(id) { const y = id && (D.edicio(db(), +id) || D.fitxa(db(), +id)); if (y) fullFitxa(y); else tancaFull(); }
async function pujaPortada(d, fitxer) {
  if (!A.tePermis()) { avisa('Per pujar una portada cal estar connectat amb el Drive.'); return; }
  avisa('Pujant la portada…');
  try {
    const blob = await I.redueix(fitxer);
    const ref = 'drive:' + await A.pujaPortada(d.art + ' - ' + d.titol, blob);
    await I.guardaJa(ref, blob);
    fes(d.partId ? D.posaPortadaPart(d.partId, ref) : D.posaPortada(d.id, ref, 'pujada'), 'Portada desada'); tornaFitxa(d.id);
  } catch (e) { avisa('No s\'ha pogut pujar la portada: ' + e.message); }
}

// «Canvia la foto» d'un artista: pujar-ne una, o treure la que hi ha.
function fullFoto(p) {
  obreFull(`<h3>La foto de ${esc(p.nom)}</h3>
    <p>${{ ma: 'És la que vas pujar tu.', triat: 'La vas triar tu.', sonda: 'La va trobar la màquina pel nom.', rebutjat: 'La que va trobar la màquina no era.' }[p.retrat_origen] || 'No n\'ha arribat cap de sola.'}
       Sense foto, la fila fa servir la portada del disc que tens en rotació, o les inicials.</p>
    <p style="margin:10px 0 6px"><b>Tria-la tu.</b> Van arribant d'una en una: Wikipedia primer, i després cada artista de MusicBrainz que es diu així.</p>
    <label class="camp"><span>Nom</span><input id="inFNom" type="text" autocomplete="off" value="${esc(p.nom)}"></label>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-cercafoto="1">Cerca</button></div>
    <div class="candidats" id="candidatsFoto"></div>
    <div class="canals" style="margin-top:16px">
      <button data-pujafoto="1">Puja'n una <small>es desa al teu Drive</small></button>
      ${p.retrat ? `<button data-noretrat="${p.artista_id}">Treu-la <small>no és ell, i no en tinc cap altra</small></button>` : ''}
    </div>
    <input type="file" id="inFoto" accept="image/*" hidden>`, true);
  $('#inFoto').onchange = e => { const f = e.target.files?.[0]; if (f) pujaFoto(p, f); };
  estat.fotoDe = p; cercaFoto();
}
let cercaFotoN = 0;
async function cercaFoto() {
  const caixa = $('#candidatsFoto'); if (!caixa) return;
  if (!navigator.onLine) { caixa.innerHTML = '<p class="subtitol">Sense connexió: la cerca necessita xarxa.</p>'; return; }
  const n = ++cercaFotoN;
  caixa.innerHTML = '<p class="subtitol" id="fotoCercant">Cercant…</p>';
  await I.candidatsRetrat($('#inFNom').value, x => {
    if (n !== cercaFotoN || !$('#candidatsFoto')) return;
    $('#fotoCercant')?.insertAdjacentHTML('beforebegin', `<button class="candidat" data-triafoto="${esc(x.url)}">
      <img src="${esc(x.url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.candidat').remove()"><span>${esc(x.peu)}</span></button>`);
  });
  if (n !== cercaFotoN) return;
  const c = $('#fotoCercant'); if (c) c.textContent = $('#candidatsFoto .candidat') ? 'Ja està: no n\'hi ha més.' : 'Res. Prova una altra forma del nom, o puja\'n una.';
}
function fullEscoltar(d, tots) {
  estat.escoltant = d;
  const lleida = estat.lloc === 'Lleida';
  const fisic = (lleida && d.fisic) ? `<button data-fisic="1">Tinc el disc <small>a casa, a Lleida</small></button>` : '';
  const k = d.canal && CANALS[d.canal] ? d.canal : null;
  const principal = k ? (() => { const e = enllac(k, d); return `<a class="canal-principal" ${aAttrs(e)} ${d.id ? `data-obre="${d.id}"` : ''}>${CANALS[k].nom} <small>${e.nota}</small></a>`; })() : '';
  const altres = Object.keys(CANALS).filter(x => x !== k);
  obreFull(`<h3>${esc(d.tit)}</h3><p>${esc(d.art)}${d.min ? ' · ' + d.min + '′' : ''}</p>
    <div class="canals">${fisic}${principal}</div>
    ${!k && !fisic ? `<p>${d.fisic ? 'És un disc físic: fora de Lleida, tria un canal per escoltar-lo.' : 'Aquest disc no té canal: tria\'n un.'}</p>` : ''}
    ${(tots || !k) ? `<p style="margin:14px 0 8px">${d.id ? 'Tria el canal d\'aquest disc. Queda recordat.' : 'Tria el canal.'}</p>
      <div class="canals">${altres.map(x => !k && d.id ? `<a ${aAttrs(enllac(x, d))} data-canalobre="${x}">${esc(CANALS[x].nom)}</a>` : `<button data-canvicanal="${x}">${CANALS[x].nom}</button>`).join('')}</div>`
      : `<div class="barra-accions" style="position:static;padding:10px 0 0"><button class="bt discret" data-altrecanal="1">Un altre canal</button></div>`}
    ${d.id ? `<div class="barra-accions" style="position:static;padding:6px 0 0"><button class="bt discret" data-fitxa="${d.id}">Fitxa del disc</button></div>` : ''}`);
}

// ───────── la fitxa del disc (v1.52, ACT-732 a ACT-736; maqueta v14 amb les dues correccions de Ricard del 14-11) ─────────
// Capçalera (ACT-734): portada, títol, artista, la durada gran amb «canvia», i l'edició, que es toca per «Canvia l'edició»
// (puja del final de la fitxa). «Per afinar» és un botó ample al costat de la portada: un toc marca i un altre desmarca,
// sense diàleg (Ricard, 14-11: «Pulsar una vez ya es suficiente»). Edició.Per afinar. A sota, «Escoltar ara» i «Treu de rotació».
// La reixa, vuit botons. TARONJA ÉS QUE FALTA, i cada taronja surt d'un camp (§13.3):
//   Gènere: Àlbum.Gènere sense branca, o Clàssica sense Àlbum.Llenguatge o Àlbum.Formació (F.falta, el mateix que L'Afinació);
//   Tags: sense el tag VEU, o «amb veu» sense cap IDIOMA (Ricard: «OK naranja»);
//   Nota: «Encara no» (cap Puntuació i Edició.Data darrera pregunta puntuació plena);
//   Canal: Edició.App d'escolta buida en un disc que no és físic; Portada: Edició.Portada buida; Durada buida, a la capçalera.
// PLE ÉS EL COLOR DEL LLOC (Ricard, 14-11): blau fora i groc a Lleida, que és var(--accent) de l'estil «ricard».
// Grup, Escoltes i Més… no s'omplen: sense color, amb vora discontínua. «Més…» guarda preferents, juntar, «És part» i esborrar.
// La Nota d'un disc que encara no ha sortit mai de rotació («sense nota») no és ni taronja ni plena: va sense color
// (decisió de construcció de Claude, per ratificar: no falta res, perquè la nota arriba en treure'l, però tampoc hi és).
// El context no va a la fitxa: és de cada escolta (ACT-736). Avís dit: amb la col·lecció física, gairebé totes sortiran
// taronja a Tags.
const notaEncaraNo = d => !d.nota && !!d.data_darrera_pregunta_puntuacio;
function estatTags(d) {
  const st = T.llegeix(d.album_tags, d.tags);
  if (!st.veu) return { falta: true, txt: 'falta la veu' };
  if (st.veu === 'amb veu' && !st.idiomes.length) return { falta: true, txt: 'falta l\'idioma' };
  const n = st.si.size + 1 + (st.estacio ? 1 : 0) + st.idiomes.length;
  return { falta: false, txt: n + (n === 1 ? ' marcat' : ' marcats') };
}
function estatGenere(d) {
  const f = F.falta({ generes: d.generes, llenguatge: d.llenguatge, formacio: d.formacio });
  if (f === 'sense gènere') return { falta: true, txt: 'falta' };
  const txt = d.generes.join(' · ') + (d.subgeneres?.length ? ' · ' + d.subgeneres.join(', ') : '');
  return f ? { falta: true, txt: 'falten llenguatge / formació' } : { falta: false, txt };
}
const cel = (attr, val, classe, titol, txt) =>
  `<button class="cel ${classe}" data-${attr}="${esc(val)}"><b>${titol}</b><span>${txt}</span></button>`;
// «← Tornar» d'una fulla oberta des de la fitxa torna a la fitxa, no tanca (abans tancava: s'havia de tornar a obrir el disc).
function tornaA(id) { const b = $('#full .torna-full'); if (b && id) { delete b.dataset.tornafull; b.dataset.fitxa = id; } }

// ACT-767 i ACT-766: «Enganxa l'enllaç» a la fitxa d'un disc de Bandcamp sense codi (una edició sense parts), i l'avís
// si la tasca de nit no l'ha trobat en B.NITS nits.
function blocEnllac(d) {
  if (d.app_escolta !== 'bandcamp' || d.parts.length) return '';
  // ACT-814 (3.1): a tota edició de Bandcamp, també amb codi: «Codi de Bandcamp · canvia'l».
  if (d.bc) return `<div class="codi-bc"><p class="linia-bc">Codi de Bandcamp <b>${esc(d.bc)}</b> <button class="sf-link" data-codibc="${d.id}">canvia'l</button></p></div>`;
  const nits = B.apartat(db(), d.id), rp = CB.repte(db(), d.id);
  return `<div class="enllac-bc">
    <p class="linia-bc">Codi de Bandcamp <b>encara no</b> <button class="sf-link" data-codibc="${d.id}">canvia'l</button></p>
    ${rp ? `<p class="avis-bc"><b>La pàgina de Bandcamp té un repte</b> que la tasca de nit no pot passar. Treu-ne el codi amb el marcador «Codi per a la Discoteca» (toca «canvia'l»).</p>` : ''}
    ${nits !== null ? `<p class="avis-bc"><b>Bandcamp no l'ha trobat</b> en ${nits} nits: queda apartat. Enganxa l'enllaç i la tasca hi tornarà.</p>` : ''}
    ${d.bce ? `<p class="gris" style="font-size:12px">Enllaç desat: el ▶ ja l'obre. El codi el treu la tasca aquesta nit.</p>` : ''}
    <label class="camp"><span>Enganxa l'enllaç o el número <small class="gris">· l'enllaç, el de «Compartir» a l'app de Bandcamp</small></span>
      <input id="inEnllacBc" type="url" inputmode="url" autocomplete="off" placeholder="https://….bandcamp.com/album/…" value="${esc(d.bce || '')}"></label>
    <button class="bt" data-desaenllac="${d.id}">Desa</button></div>`;
}
// «canvia'l» (ACT-814 3.1, ACT-817): enllaç o número, i el marcador explicat pas a pas.
const BASE_APP = () => location.origin + location.pathname.replace(/[^/]*$/, '');
function fullCodiBc(d) {
  obreFull(`<h3>El codi de Bandcamp</h3><p>${esc(d.titol)} · ${esc(d.art)}${d.bc ? ` · ara <b>${esc(d.bc)}</b>` : ' · encara sense codi'}</p>
    <label class="camp"><span>Enganxa l'enllaç o el número</span>
      <input id="inEnllacBc" type="text" inputmode="url" autocomplete="off" placeholder="https://….bandcamp.com/album/…  o  1234567890" value=""></label>
    <p class="gris" style="font-size:12.5px">El número entra al moment. L'enllaç (el de «Compartir» a l'app de Bandcamp, de la versió bona): ${d.bc ? 'el codi d\'ara surt de seguida, el ▶ obre l\'enllaç a la web, i ' : ''}la tasca de nit en treu el codi.</p>
    <div class="barra-accions" style="position:static;padding:0 0 10px"><button class="bt principal" data-desaenllac="${d.id}">Desa</button></div>
    <h3 style="margin-top:14px">El marcador «Codi per a la Discoteca»</h3>
    <p>Per treure tu el codi quan la tasca no pot. Es prepara una sola vegada:</p>
    <ol class="passos"><li>Toca «Copia el marcador».</li><li>Al Chrome del mòbil, guarda qualsevol pàgina a les adreces d'interès (l'estrella del menú ⋮).</li>
      <li>Edita aquesta adreça d'interès: posa-li de nom <b>disco</b> i, a l'adreça, esborra el que hi ha i enganxa el que has copiat (comença per «javascript:»).</li></ol>
    <p>Després, cada vegada: obre al Chrome la pàgina de l'àlbum a Bandcamp, escriu <b>disco</b> a la barra d'adreces i toca el marcador que surt a la llista. La Discoteca s'obre amb el codi posat.</p>
    <textarea id="txtMarcador" readonly rows="3" style="width:100%;font:11px ui-monospace,monospace">${esc(CB.textMarcador(BASE_APP()))}</textarea>
    <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt" data-copiamarcador="1">Copia el marcador</button></div>`, true);
}
// El marcador obre l'app amb ?bc=…&enllac=…: el codi va al disc que té aquest enllaç, o es pregunta a quin.
function marcadorBandcamp() {
  const m = CB.llegeixMarcador(location.search); if (!m) return;
  try { history.replaceState(null, '', location.pathname); } catch {}
  const id = CB.edicioPerEnllac(db(), m.enllac);
  if (id) { fes(CB.desaCodi(id, m.codi, m.enllac), 'Codi de Bandcamp posat: el ▶ ja obre el disc a l\'app.'); return; }
  estat.marcador = m;
  const c = CB.candidatsMarcador(db());
  obreFull(`<h3>De quin disc és aquest codi?</h3><p>Codi ${esc(m.codi)}${m.enllac ? ` · ${esc(m.enllac.replace(/^https:\/\//, ''))}` : ''}</p>
    <div class="canals">${c.map(x => `<button data-marcadorde="${x.id}">${esc(x.titol)} <small>${esc(x.art)}${x.nom_edicio ? ' · ' + esc(x.nom_edicio) : ''}${x.codi_bandcamp ? ' · ja té codi' : ' · sense codi'}${x.rotacio_actual ? ' · en rotació' : ''}</small></button>`).join('')
      || '<p class="subtitol">No hi ha cap disc de Bandcamp a l\'arxiu.</p>'}</div>`, true);
}

// Retocs (ACT-896 d): la durada, l'edició i el segell, una fila a tot l'ample per dada, amb el llapis gran a la dreta, en lloc
// dels enllaços petits i junts de sota el títol. Ara la fila sencera edita; amb l'obra VIII el segell serà porta a la seva
// fitxa i el llapis, el que edita. Camps: Edició.durada_total, Edició.nom_edicio, Edició.segell.
const LLAPIS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
const filaDada = (attr, id, et, val, cls = '') => `<button class="fd-fila" data-${attr}="${id}"><span class="fd-et">${et}</span><span class="fd-val ${cls}">${val}</span><span class="fd-ed">${LLAPIS}</span></button>`;
const filesDades = (d, edicio) => `<div class="fitxa-dades">
    ${filaDada('durada', d.id, 'Durada', d.min ? d.min + '′' : 'falta la durada', d.min ? 'min' : 'falta')}
    ${filaDada('canviaedicio', d.id, 'Edició', edicio)}
    ${filaSegell(d)}</div>`;
// Obra VIII (ACT-888): fora de la seva fitxa, el nom obre la fitxa (el segell, la del segell); el llapis, a part, el canvia.
const filaSegell = d => { const sg = SG.segellDe(db(), d.id);
  // ACT-1141: sense segell, la fila surt en taronja (Edició.segell buit), i tocar el text també l'edita.
  return `<div class="fd-fila fd-doble${sg ? '' : ' falta'}"><span class="fd-et">Segell</span>${sg ? `<button class="fd-val porta" data-fitxasegell="${esc(sg)}">${esc(sg)}</button>` : `<button class="fd-val porta falta" data-segellfitxa="${d.id}">falta el segell</button>`}
    <button class="fd-ed" data-segellfitxa="${d.id}" aria-label="Canvia el segell">${LLAPIS}</button></div>`; };
function fullFitxa(d) {
  const canal = d.app_escolta ? CANALS[d.app_escolta]?.nom || nomCanal(d.app_escolta) : (d.fisic ? 'disc físic' : '');
  const codi = d.app_escolta === 'bandcamp' ? (d.bc ? ' · amb codi' : d.bce ? ' · amb enllaç' : ' · sense codi') : '';
  const gen = estatGenere(d), tg = estatTags(d), esc_ = E.escoltesDeLEdicio(db(), d.id);
  const origen = ORIGEN_PORTADA[d.portada_edicio ? d.portada_origen || 'escolta' : d.portada_origen === 'rebutjada' ? 'rebutjada' : 'cap'];
  const edicio = d.nom_edicio ? esc(d.nom_edicio) : (d.n_edicions > 1 ? 'sense nom' : 'l\'única que hi ha');
  const q = E.duradesSospitoses(db()).get(d.id);
  const grup = d.discosGrup.length > 1;
  const tEsc = esc_.escoltes.length ? `${esc_.compten}${esc_.mitges ? ` · ${esc_.mitges} a mitges` : ''}` : 'cap encara';
  // «Per afinar» (ACT-742, 1): a dalt de tot, damunt de la portada i a tot l'ample, marcat o no. Ricard: «Siempre arriba. Si
  // vemos que no funciona te aviso». Consequència dita: és el primer de cada fitxa, també als discos que estan bé.
  obreFull(`<div class="fitxa-cap centrada">${fonsCap(d.portada)}
      <button class="info-i" data-info="${d.id}" aria-label="Info: la Wikipedia, MusicBrainz, Discogs, RYM i AllMusic" title="Info">i</button>
      <button class="fitxa-portada cap-cob" data-canviaportada="${d.id}" aria-label="Canvia ${d.viva ? CX.titPortada(d.viva).replace('La', 'la') : 'la portada'}">${d.portada ? IMG(d.portada) : `<span class="inicials">${esc(inicials(d.art))}</span>`}</button>
      <div class="cap-txt">
        <h3><button class="tit-edita" data-canvianoms="${d.id}" aria-label="Canvia el títol o el nom">${esc(d.titol)}</button></h3><p class="cap-art">${d.artista_id ? `<button class="porta" data-fitxaartista="${d.artista_id}">${esc(d.art)}</button>` : esc(d.art)}</p>
        ${botoPrefCap(d)}
        ${d.parts.length ? `<div class="cap-ed">${d.esperant ? 'Cap part viva: la caixa espera' : 'Part viva: ' + esc(d.viva.nom || '') + ' · ' + d.viva.numero + ' de ' + d.parts.length}</div>` : ''}
</div>
      </div>
    </div>
    ${filesDades(d, edicio)}
    ${q ? `<div class="avis-durada"><b>Durada?</b> ${avisDurada(d.id, q)}</div>` : ''}
    <div class="barra-accions fitxa-accions">
      ${d.esperant ? `<button class="bt principal" data-repren="${d.id}">Reprèn</button>` : (anarHi(d) ? `<a class="bt principal" ${anarHi(d)}>▶ Escoltar ara</a>` : `<button class="bt principal" data-escoltar="${d.id}">▶ Escoltar ara</button>`)}
      ${d.rotacio_actual ? `<button class="bt-rodo rot actiu" data-treure="${d.id}" aria-label="En rotació: toca per treure'l"><span class="rodo"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6.5" rx="1.6"/><rect x="17" y="14" width="4" height="6.5" rx="1.6"/><path d="M14.4 9.6a3.3 3.3 0 1 0 .6 2.4"/><path d="M15.4 7.9l-.3 1.9-1.9-.3"/></svg></span><small>En rotació</small></button>`
                         : `<button class="bt-rodo rot" data-hrot="${d.id}" aria-label="Posa'l en rotació"><span class="rodo"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6.5" rx="1.6"/><rect x="17" y="14" width="4" height="6.5" rx="1.6"/><path d="M14.4 9.6a3.3 3.3 0 1 0 .6 2.4"/><path d="M15.4 7.9l-.3 1.9-1.9-.3"/></svg></span><small>Posa'l en rotació</small></button>`}
      ${d.per_afinar ? `<button class="bt-rodo afinar marcat per-afinar" data-jaafinat="${d.id}" aria-label="Per afinar, marcat ${esc(fa(d.per_afinar))}: toca per «Ja està afinat»" title="toca per «Ja està afinat»"><span class="rodo"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 3v6.6a3 3 0 0 0 6 0V3"/><path d="M12 12.6V21"/><path d="M5.6 5.2c-1.1 1.4-1.1 3.4 0 4.8"/><path d="M18.4 5.2c1.1 1.4 1.1 3.4 0 4.8"/></svg></span><small>marcat ${esc(fa(d.per_afinar))}</small></button>`
                     : `<button class="bt-rodo afinar" data-perafinar="${d.id}" aria-label="Per afinar"><span class="rodo"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 3v6.6a3 3 0 0 0 6 0V3"/><path d="M12 12.6V21"/><path d="M5.6 5.2c-1.1 1.4-1.1 3.4 0 4.8"/><path d="M18.4 5.2c1.1 1.4 1.1 3.4 0 4.8"/></svg></span><small>Per afinar</small></button>`}
    </div>
    ${blocEnllac(d)}
    ${pilesFitxa(d)}
    <div class="graella">
      ${cel('generefitxa', d.id, (gen.falta ? 'falta' : 'ple') + ' cel-genere', 'Gènere', esc(gen.txt))}
      ${cel('tagsfitxa', d.id, tg.falta ? 'falta' : 'ple', 'Tags', esc(tg.txt))}
      ${cel('canalfitxa', d.id, canal ? 'ple' : 'falta', 'Canal', canal ? esc(canal) + codi : 'falta')}
      ${cel('formatsfitxa', d.id, 'neutre', 'Formats', d.formats.length ? esc(d.formats.map(f => FORMATS[f] || NOMS_FISICS[f] || f).join(', ')) : 'cap')}
      ${grup ? cel('fitxagrup', d.conjunt, 'neutre', 'Grup', esc(titolGrup(d.conjunt, d.discosGrup)) + ' · ' + d.discosGrup.length)
             : cel('agrupa', d.id, 'neutre', 'Grup', 'cap · agrupa\'l amb…')}
      ${cel('unifica', d.id, 'neutre', 'Unifica', d.parts.length ? 'és una caixa' : 'juntar · és part')}
      ${cel('escoltesfitxa', d.id, 'neutre', 'Escoltes', tEsc)}
      ${cel('notafitxa', d.id, notaEncaraNo(d) ? 'falta' : d.nota ? 'ple' : 'buit', 'Nota', d.nota ? esc(nomNota(d.nota.valor)) : notaEncaraNo(d) ? 'Encara no' : 'sense nota')}
    </div>
    ${blocObra5(d)}
    <div class="fitxa-peu">${blocEsborra(d)}</div>
    <div class="llegenda"><span><i class="l-falta"></i>falta omplir</span><span><i class="l-ple"></i>omplert</span><span><i class="l-neutre"></i>no s'omple</span></div>
    ${TR.blocFitxa(d, esc)}
    ${d.parts.length ? blocParts(d) : `<div class="canals" style="margin-top:14px"><button data-divideix="${d.id}">Divideix en parts <small>una per disc · ho pots canviar</small></button></div>`}`, true);   // obra IX b (ACT-948, ACT-949)
  // La cadena de la fitxa (ACT-742, 7): les fulles que s'obren des d'aquí són a pantalla completa, i en recarregar l'app
  // aquesta fitxa es torna a obrir (ACT-743).
  $('#full').dataset.cadena = d.id; recordaPantalla();
}
// ───────── «Divideix en parts» (obra IX b, ACT-948, ACT-949) ─────────
// Les pistes per disc de MusicBrainz (iTunes de respald, partspistes.js); per defecte, una part per disc. Cada disc es pot
// juntar amb l'anterior (Caretaker o Tangerine Dream, per àlbum o per stage) i cada part pot canviar de nom. El nom i la
// durada de cada Part surten sols; Part.pistes es desa per a l'emparellament per pista (ACT-947).
let divN = 0;
async function fullDivideix(id) {
  const d = D.fitxa(db(), id); if (!d) return;
  const n = ++divN;
  obreFull(`<h3>Divideix en parts</h3><p>${esc(d.titol)} · ${esc(d.art)}. Les pistes de cada disc; per defecte, una part per disc.</p><div id="divCaixa"><p class="subtitol">Cercant les pistes…</p></div>`, true);
  tornaA(d.id);
  // Obra X b (ACT-973): el release de les escoltes només diu quantes pistes té; el desat a la fitxa (ACT-841 4), tal qual.
  const rEsc = XB.releaseDeLesEscoltes(db(), id);
  const r = await PP.discosDeLEdicio({ art: d.art, titol: d.titol, release: rEsc || SG.releaseDeLEdicio(db(), id), deEscoltes: !!rEsc });
  if (n !== divN || !$('#divCaixa')) return;
  if (r.sense || r.error) {
    $('#divCaixa').innerHTML = `<p class="subtitol">${r.sense ? 'Sense connexió: les pistes es busquen amb xarxa.' : esc(r.error)}</p><div class="canals"><button data-divideix="${d.id}">Reintenta <small>torna a buscar ara</small></button></div>`;
    return;
  }
  estat.divideix = { id: d.id, discos: r.discos, prop: PP.unaPerDisc(r.discos), font: r.font, avis: r.avis || '' };
  pintaDivideix();
}
function pintaDivideix() {
  const v = estat.divideix, c = $('#divCaixa'); if (!v || !c) return;
  const parts = PP.partsDeLaProposta(v.discos, v.prop);
  const min = ps => { const ms = ps.reduce((s, t) => s + (t.ms || 0), 0); return ms ? Math.round(ms / 60000) + '′' : 'sense durada'; };
  c.innerHTML = `${v.avis ? `<p class="subtitol">${esc(v.avis)}</p>` : ''}<p class="gris">Segons ${esc(v.font)} · ${v.discos.length} disc${v.discos.length === 1 ? '' : 's'}.</p>
    <div class="div-discos">${v.discos.map((dd, i) => { const jn = i > 0 && v.prop[i].grup === v.prop[i - 1].grup, cap = !jn;
      return `<div class="div-disc${jn ? ' junt' : ''}">
        <div class="div-linia"><b>Disc ${dd.n}</b> <small>${dd.pistes.length} pistes · ${min(dd.pistes)}</small>
          ${i > 0 ? `<span class="chips"><button class="xip ${jn ? 'triat' : ''}" data-divjunta="${i}" aria-pressed="${jn}">amb l'anterior</button></span>` : ''}</div>
        ${cap ? `<label class="camp"><span>Nom de la part</span><input type="text" data-divnom="${i}" value="${esc(v.prop[i].nom)}" autocomplete="off"></label>` : ''}
      </div>`; }).join('')}</div>
    <p>${parts.length} part${parts.length === 1 ? '' : 's'}: ${parts.map(p => `${esc(p.nom)} <small>(${p.durada ?? '?'}′)</small>`).join(' · ')}</p>
    ${parts.length < 2 ? '<p class="gris">Amb una sola part no es divideix res.</p>' : ''}
    <div class="barra-accions" style="position:static;padding:8px 0 0"><button class="bt principal" data-divdesa="1" ${parts.length < 2 ? 'disabled' : ''}>Divideix en ${parts.length} parts</button></div>`;
}
function llegeixNomsDivideix() {
  const v = estat.divideix; if (!v) return;
  document.querySelectorAll('#divCaixa [data-divnom]').forEach(inp => { v.prop[+inp.dataset.divnom].nom = inp.value; });
}

// Obra IV (e): el botó propi de preferent, a la capçalera, fora de la quadrícula de vuit (ACT-734). «＋ Preferent» el fa
// preferent (preferent.artista_id) i la fitxa es queda oberta; si ja ho és, «★ Preferent» porta a la seva pantalla.
function botoPrefCap(d) {
  if (!d.artista_id) return '';
  const pid = FX.preferentDe(db(), d.artista_id);
  return pid ? `<button class="pref-cap ja" data-prefja="${pid}" aria-label="${esc(d.art)} és preferent: ves a l'artista">★ Preferent</button>`
             : `<button class="pref-cap" data-prefcap="${d.id}|${d.artista_id}" aria-label="Afegeix ${esc(d.art)} a Artistes Preferents">＋ Preferent</button>`;
}
// Obra 5 (ACT-771, ACT-772): l'artista i copiar. Preferent → «Ves a l'artista»; no preferent → «Tria el següent de X».
function blocObra5(d) {
  const pid = FX.preferentDe(db(), d.artista_id);
  return `<div class="canals fitxa-obra5" style="margin-top:12px">
    ${pid ? '' : ''}
</div>`;
}
// «Info» (ACT-815, 6): A, els enllaços; B, la fitxa de la Wikipedia (en anglès) i de MusicBrainz, desada per veure-la sense
// connexió. Es busca només quan es toca «Busca la fitxa» o quan no n'hi ha cap de desada i hi ha xarxa.
function fullInfo(d, cercant = false) {
  const rel = INF.releaseDeLAlbum(db(), d.album_id), inf = INF.desada(db(), d.album_id);
  const links = INF.enllacos({ art: d.art, titol: d.titol, release: inf?.mb?.release || rel });
  const w = inf?.wiki, m = inf?.mb;
  // Obra IX (d), ACT-857 i ACT-929: sense el tracklist; el context i la recepció de la Wikipedia en anglès, pel nom de la
  // secció; i les frases d'Escolta, muntades al moment.
  const paras = t => `<p class="info-resum" lang="en">${esc(t).replace(/\n+/g, '</p><p class="info-resum" lang="en">')}</p>`;
  const seccio = x => x ? `<h4 class="gen-eix info-seccio" lang="en">${esc(x.nom)}</h4>${paras(x.text)}` : '';
  const frases = INF.frasesEscolta(db(), d.album_id);
  const fitxa = `<div class="info-escolta" lang="en">${frases.map(f => `<p>${esc(f)}</p>`).join('')}</div>` + (inf ? `${w ? `<div class="info-wiki"><h4 class="gen-eix">Wikipedia <small>· en anglès</small></h4>${paras(w.resum)}${seccio(w.context)}${seccio(w.recepcio)}
        <p><a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.titol)} a la Wikipedia</a></p></div>`
        : inf.triat === INF.CAP ? '<p class="gris" id="infoCap">Has dit que cap dels articles que surten és d\'aquest disc. Si un dia n\'hi ha un, tria\'l a «No és aquest article».</p>'
        : inf.noTrobada ? `<p class="gris" id="infoNoTrobada">No l'he trobada: cap dels articles que surten no nomena ${esc(d.art)} a la introducció.</p>`
        : '<p class="gris">La Wikipedia no té cap pàgina d\'aquest disc (o no l\'he trobada).</p>'}
      <div class="canals"><button data-infonoes="${d.id}">No és aquest article <small>tria'l entre els que surten a la cerca</small></button></div>
      <div class="candidats" id="infoTria"></div>
      ${m ? `<h4 class="gen-eix">MusicBrainz</h4><p>${[m.data, m.segell, m.cataleg].filter(Boolean).map(esc).join(' · ') || 'sense data ni segell'}</p>` : '<p class="gris">MusicBrainz no té aquest disc (o no l\'he trobat).</p>'}
      <p class="gris" style="font-size:11.5px">Desada ${esc(fa(inf.quan))}: es veu sense connexió.</p>` : '');
  obreFull(`<h3>Info</h3><p>${esc(d.titol)} · ${esc(d.art)}</p>
    <div class="canals">${links.map(l => `<a class="bt-enllac" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.nom)} <small>${esc(l.nota)}</small></a>`).join('')}</div>
    ${fitxa}
    <div class="barra-accions" style="position:static;padding:8px 0 0"><button class="bt ${inf ? '' : 'principal'}" data-buscainfo="${d.id}" ${cercant ? 'disabled' : ''}>${cercant ? 'Cercant…' : inf ? 'Torna-la a buscar' : 'Busca la fitxa'}</button></div>`, true);
  tornaA(d.id);
}
async function buscaInfo(id) {
  const d = D.fitxa(db(), id); if (!d) return;
  if (!navigator.onLine) { avisa('Sense connexió: la fitxa es busca amb xarxa.'); return; }
  fullInfo(d, true);
  // Obra XII (b), ACT-995 A: la tria de Ricard (meta «info:A», triat) mana i no es torna a buscar.
  const r = await INF.busca({ art: d.art, titol: d.titol, release: INF.releaseDeLAlbum(db(), d.album_id), compositors: INF.compositorsDe(db(), d.album_id), triat: INF.desada(db(), d.album_id)?.triat || null });
  if (!r.wiki && !r.mb && r.triat !== INF.CAP) { avisa('Ni la Wikipedia ni MusicBrainz en saben res.'); }
  const relEd = SG.releaseDeLEdicio(db(), id);   // obra G (7.2): el segell, només de l'edició exacta i si no en té
  fes(y => { INF.desa(d.album_id, r)(y); SG.segellDeMB(id, relEd, r.mb)(y); }, null, { desfes: false });
  if ($('#full.obert [data-buscainfo]')) fullInfo(D.fitxa(db(), id));
}
// «No és aquest article» (ACT-995 A 3): els 5 resultats de la cerca, per triar. La tria es desa i no es torna a buscar.
async function infoNoEs(id) {
  const d = D.fitxa(db(), id), caixa = $('#infoTria'); if (!d || !caixa) return;
  if (!navigator.onLine) { caixa.innerHTML = '<p class="subtitol">Sense connexió: la cerca necessita xarxa.</p>'; return; }
  caixa.innerHTML = '<p class="subtitol">Cercant…</p>';
  let l = [];
  try { l = await INF.resultats({ art: d.art, titol: d.titol }); } catch (e) { if ($('#infoTria')) $('#infoTria').innerHTML = `<p class="subtitol">La Wikipedia no respon (${esc(e.message)}).</p>`; return; }
  if (!$('#infoTria')) return;
  estat.infoTria = { id, l };
  // Obra XIII, ACT-1001: «Cap d'aquests», al final de la llista (també si la cerca no en troba cap).
  // Obra XV (ACT-1033): una sola línia, de la mida dels botons d'article i dins de la mateixa llista, sense la frase petita.
  const cap = `<button data-infocap="${id}">Cap d'aquests</button>`;
  // Obra XVI (ACT-1056 2): la llista en fila que s'embolcalla (canals-info); «Cap d'aquests» comparteix fila amb l'últim si hi caben.
  $('#infoTria').innerHTML = l.length ? `<div class="canals canals-info">${l.map((t, i) => `<button data-infotria="${i}" lang="en">${esc(t)}</button>`).join('')}${cap}</div>`
                                      : `<p class="subtitol">La cerca no troba cap article.</p><div class="canals">${cap}</div>`;
}
// «Cap d'aquests» (ACT-1001): la Info es queda sense article, desat (meta «info:A», triat = INF.CAP).
async function infoCap(id) {
  const d = D.fitxa(db(), id); if (!d) return;
  const abans = INF.desada(db(), d.album_id);
  await fes(INF.desa(d.album_id, { wiki: null, mb: abans?.mb || null, quan: new Date().toISOString(), triat: INF.CAP }), null, { desfes: false });
  if ($('#full.obert [data-buscainfo]')) fullInfo(D.fitxa(db(), id));
}
async function infoTria(i) {
  const x = estat.infoTria, t = x?.l?.[i]; if (!t) return;
  const d = D.fitxa(db(), x.id); if (!d) return;
  $('#infoTria').innerHTML = '<p class="subtitol">Llegint l\'article…</p>';
  const r = await INF.busca({ art: d.art, titol: d.titol, release: INF.releaseDeLAlbum(db(), d.album_id), triat: t });
  if (!r.wiki) { if ($('#infoTria')) $('#infoTria').innerHTML = '<p class="subtitol">No he pogut llegir aquest article.</p>'; return; }
  const abans = INF.desada(db(), d.album_id);
  await fes(INF.desa(d.album_id, { ...r, mb: r.mb || abans?.mb || null }), null, { desfes: false });
  if ($('#full.obert [data-buscainfo]')) fullInfo(D.fitxa(db(), x.id));
}
function fullCopiaTria(d, filtre = '') {
  const llista = FX.candidatsCopia(db(), d.album_id, filtre);
  const files_ = llista.map(r => `<button data-copiaorigen="${r.id}">${esc(r.titol)} <small>${esc(r.art)}</small></button>`).join('')
    || `<p class="subtitol">${filtre ? 'Cap disc amb aquest nom.' : 'Cap altre disc seu amb gènere o tags: cerca a tot l\'arxiu.'}</p>`;
  if ($('#copiaLlista') && estat.copia?.id === d.id) { $('#copiaLlista').innerHTML = files_; return; }
  estat.copia = { id: d.id };
  obreFull(`<h3>Copia d'un altre disc</h3><p>${esc(d.titol)} · ${esc(d.art)}. A dalt, els seus; per a un altre, cerca'l.</p>
    <label class="camp"><span>Cerca a tot l'arxiu</span><input id="inCopia" type="text" autocomplete="off" value="${esc(filtre)}"></label>
    <div class="canals" id="copiaLlista">${files_}</div>`, true);
  tornaA(d.id);
  const i = $('#inCopia'); if (i) i.oninput = () => fullCopiaTria(d, i.value);
}
function fullCopia(d, de) {
  const GEN = ['genere', 'subgeneres', 'llenguatge', 'formacio'], que = estat.copiaQue;   // ACT-887 a: cada fulla copia el seu
  const items = FX.copiable(db(), de).filter(x => !que || (que === 'genere') === GEN.includes(x.clau.split(':')[0])), o = db().exec('SELECT a.titol FROM album a WHERE a.id = ' + (+de))[0]?.values[0][0] || '';
  estat.copia = { id: d.id, de };
  obreFull(`<h3>Què es copia</h3><p>De «${esc(o)}» a «${esc(d.titol)}». El gènere, el llenguatge, la formació, la veu i l'estació substitueixen; els subgèneres, els tags i els idiomes se sumen.</p>
    ${items.length ? `<div class="copia-caselles">${items.map(x => `<label class="camp" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-clau="${esc(x.clau)}" ${x.marcat ? 'checked' : ''}><span>${esc(x.txt)}</span></label>`).join('')}</div>
      <p class="gris" style="font-size:12px">Amor, Acompanyat, Absorbeix i En directe surten desmarcats: marca'ls només si també valen per a aquest disc.</p>
      <div class="barra-accions" style="position:static;padding:8px 0 0"><button class="bt principal" data-fescopia="${d.id}|${+de}">Copia</button></div>`
      : '<p class="gris">Aquest disc no té res per copiar.</p>'}`, true);
  tornaA(d.id);
}
// La fulla de sortir de rotació, una sola (obra VIII b, ACT-915): la nota (o «Encara no») no la tanca; queda marcada i a
// sota surt el bloc «El proper de X», per als preferents i per als no preferents que ja tenen proper (ACT-914). Tancar amb
// nota deixa la sortida feta; sense tocar res, s'anul·la com des del 30-10. Substitueix «I ara, de X?» (ACT-771).
function blocProperSortida(id, marcat) {
  const f = $('#full'); if (!f.classList.contains('obert')) return;
  f.querySelectorAll('.escala [data-punt], [data-puntencara]').forEach(b => b.classList.toggle('triat', b.dataset.punt === String(marcat) || (marcat === 'encara' && b.dataset.puntencara !== undefined)));
  const d = D.fitxa(db(), id); if (!d) return;
  // Obra XVI (ACT-1058 B): amb un preferent a l'abast, el seu nom («El proper de Richard Skelton»), i «Tria el proper» és el seu.
  const pf = AB.preferentDelAbast(db(), d.artista_id), nomP = pf?.nom || d.art, aidP = pf?.artista_id || d.artista_id;
  // Obra XVII (ACT-1062 2): el proper del mateix àlies que el disc que surt; si no en té, el d'un altre àlies (Persona); un
  // disc d'una col·laboració, el del preferent.
  const pr = PR.properDe(db(), d.artista_id) || (pf ? AB.properDelAbast(db(), pf.artista_id) : null);
  const html = htmlProper(pr, nomP, aidP, d.artista_id);
  const vell = f.querySelector('.bloc-proper-sortida'); if (vell) vell.outerHTML = html;
  else (f.querySelector('.escala')?.parentElement?.querySelector('.barra-accions') || f.querySelector('.escala'))?.insertAdjacentHTML('afterend', html);
  // Obra XXXIII (ACT-1135): la pantalla baixa sola fins al bloc, que si no quedava a sota i semblava que la fulla no es tancava.
  f.querySelector('.bloc-proper-sortida')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
// Obra XXXIV (ACT-1137): el proper que es tria des de la sortida (estat.deSortida) s'ofereix de seguida per posar-lo en rotació, com el que
// ja estava triat. Des de la pàgina de l'artista, no. «Ara no» el deixa apuntat (Artista.proper_titol).
function properTriat(aid, titol) {
  const surt = estat.deSortida; tancaFull();
  fes(PR.posaProper(aid, titol), 'El proper: ' + titol).then(() => {
    const pr = surt && PR.properDe(db(), aid); if (pr && !$('#full').classList.contains('obert')) obreFull(htmlProper(pr, pr.nom, aid, aid, true)); });
}
const htmlProper = (pr, nomP, aidP, aid, acabat = false) => `<div class="bloc-proper-sortida" data-blocproper="${aid}"><h3 style="margin-top:18px">El proper de ${esc(nomP)}</h3>${pr
    ? `<div class="marcador"><p class="cita">El proper: ${esc(pr.proper_titol)}${pr.nom !== nomP ? ` <small>· ${esc(pr.nom)}</small>` : ''}.</p>${acabat ? '' : '<p>El que havies decidit escoltar després.</p>'}
      <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-posaproper="${pr.aid}">Posa'l en rotació</button>
        <a class="bt" ${aProper(pr)} data-escproper="${pr.aid}">Escoltar ara</a></div></div>`
    : `<div class="canals"><button data-properde="${aidP}">Tria el proper <small>de tota la seva discografia</small></button></div>`}
      <div class="barra-accions" style="position:static;padding:8px 0 0"><button class="bt" data-aranoproper="1">Ara no</button></div></div>`;
// «fa X», per a la marca «Per afinar» (ACT-686): el símptoma de la ACT-676 es llegeix en aquesta xifra.
function fa(iso) {
  const q = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / DIA);
  return q <= 0 ? 'avui' : q === 1 ? 'ahir' : q < 14 ? `fa ${q} dies` : q < 60 ? `fa ${Math.floor(q / 7)} setmanes` : `fa ${Math.floor(q / 30)} mesos`;
}
// «Més…» (ACT-734): el que es fa poc, fora de la vista. Preferents, la pregunta d'identitat com a acció (ACT-658, opció B) i
// esborrar. Una fitxa amb parts no es junta ni es fa part d'una altra (ACT-664; les parts són d'un sol nivell, §8.4).
function fullUnifica(d) {
  obreFull(`<h3>Unifica</h3><p>${esc(d.titol)} · ${esc(d.art)}. Quan aquesta fitxa i una altra són el mateix disc.</p>
    <div class="canals mes-ll">
      ${d.parts.length ? '<p class="gris">És una caixa amb parts: no es junta ni es fa part d\'una altra (les parts són d\'un sol nivell).</p>'
        : `<button data-juntar="${d.id}">Un que ja tinc amb un altre nom <small>juntar dues fitxes</small></button>
        <button data-espart="${d.id}">És part d'un que ja tinc <small>una caixa</small></button>`}
    </div>`, true);
  tornaA(d.id);
}
// Formats (ACT-887 a, Edició.formats). Obra IX b (ACT-952): la llista del §8.3, amb «Streaming» explícit; abans, només el CD
// i el vinil, i «cap» volia dir «només streaming», així que marcar el CD esborrava l'streaming (cas Bartók).
function fullFormats(d) {
  obreFull(`<h3>Formats</h3><p>${esc(d.titol)} · ${esc(d.art)}. Els que té aquesta edició: els físics, a Lleida, el ▶ els fa servir; «Streaming», que la pots escoltar en streaming. Un SACD porta també CD (tots els teus són híbrids).</p>
    <div class="chips">${Object.entries(FORMATS).map(([k, n]) => `<button class="xip ${d.formats.includes(k) ? 'triat' : ''}" data-formatfitxa="${d.id}|${k}" aria-pressed="${d.formats.includes(k)}">${n}</button>`).join('')}</div>
    <p class="gris desat-toc">Cada toc es desa al moment. Tornar a tocar és el desfés.</p>`, true);
  tornaA(d.id);
}
// La fulla dels tags (ACT-734): els mateixos dos grups d'abans, que abans eren a la fitxa. Cada toc es desa.
function fullTags(d) {
  obreFull(`<h3>Els tags</h3><p>${esc(d.titol)} · ${esc(d.art)}</p>${blocTags(d)}
    <p class="gris" style="font-size:12px;margin-top:12px">El botó surt taronja mentre falti la veu, o l'idioma si és «amb veu». La resta de tags no ho pot saber: no marcar-ne cap és una resposta vàlida.</p>
    <div class="canals" style="margin-top:10px"><button data-copiade="${d.id}|tags">Copia d'un altre disc <small>els tags de l'àlbum</small></button></div>`, true);
  tornaA(d.id);
}

// ───────── «Escoltes» a la fitxa (ACT-736) ─────────
// Totals a dalt i la llista, de la més recent a la més antiga, amb context, atenció, completitud i «a mitges». Tocar una
// escolta deixa corregir el context i l'atenció de cada tros (Ricard: «asi puedo retocar cosas de la safata que tal vez puse
// mal y ya no he vuelto a ver»). Compleix el símptoma escrit per a la fila del grup de l'Historial: el total va a la fitxa.
const pct = x => Math.round(Math.min(x, 1) * 100) + ' %';
const ctxTxt = t => t.context ? esc(t.context) + (t.atencio && t.atencio !== 'Efectes plens' && t.context !== 'Llit' ? ' · ' + esc(t.atencio) : '') : '<i>sense contestar</i>';
function textEscolta(x) {
  const n = x.trossos.length;
  return x.compta ? (x.sencera ? 'sencera' : 'compta · ' + pct(x.cobertura)) + (n > 1 ? `, en ${n} trossos` : '') : 'a mitges · ' + pct(x.cobertura);
}
function fullEscoltes(d) {
  const r = E.escoltesDeLEdicio(db(), d.id);
  const dia_ = iso => new Date(iso).toLocaleDateString('ca-ES', { day: 'numeric', month: 'short' });
  obreFull(`<h3>Les escoltes</h3><p>${esc(d.titol)} · ${esc(d.art)}${d.min ? ' · ' + d.min + '′' : ''}</p>
    <div class="esc-total"><div><b>${r.compten}</b>${r.compten === 1 ? 'escolta' : 'escoltes'}</div><div><b>${r.mitges}</b>a mitges</div>
      <div><b>${r.darrera ? fa(r.darrera.data) : '—'}</b>la darrera${r.darrera && !r.darrera.compta ? ' · a mitges' : ''}</div></div>
    <div class="canals" style="margin:10px 0"><button data-escoltama="${d.id}">＋ Apunta una escolta <small>a mà: un CD, un vinil o streaming sense ListenBrainz</small></button></div>
    ${r.escoltes.length ? `<ul class="esc-llista">${r.escoltes.map(x => `<li><div class="esc-fila ${x.compta ? '' : 'mitges'}">
      <span class="q">${dia_(x.data)}<small>${hm(x.data)}</small></span>
      <span class="ctx">${textEscolta(x)}<small>${[...new Set(x.trossos.map(ctxTxt))].join(' + ')}${x.fisica ? ' · física' : x.ama ? ' · a mà' : ''}</small></span>
      <button class="modifica" data-corregeix="${d.id}|${x.u}">Modifica</button></div></li>`).join('')}</ul>`
      : '<p class="gris">Encara no n\'hi ha cap.</p>'}
    <p class="gris" style="font-size:12px;margin-top:10px">«Modifica» corregeix el context d'una escolta.</p>`, true);
  tornaA(d.id);
}
// L'escolta a mà (obra II, ACT-839, ACT-840 2): CD, vinil o streaming (i el canal), l'inici «ara menys la durada», el context
// i l'atenció. Si ja hi ha una escolta de ListenBrainz del disc a prop d'aquesta hora, avisa i demana confirmar.
const dataLocal = d => { const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
function fullEscoltaMa(d) {
  const { min } = EM.duradaDe(db(), d.id), ini = EM.iniciPerDefecte(min);
  const perDefecte = d.formats.includes('vinil') && !d.formats.includes('CD') ? 'vinil' : d.formats.includes('CD') ? 'CD' : 'streaming';
  const apps = [...new Set([...Object.keys(CANALS), ...D.canalsPropis(db())])], app = d.app_escolta && apps.includes(d.app_escolta) ? d.app_escolta : 'amazon';
  estat.atencioMa = null;
  obreFull(`<h3>Apunta una escolta</h3><p>${esc(d.titol)} · ${esc(d.art)}${min ? ' · ' + min + '′' : ''}. Compta com el disc sencer.</p>
    <label class="camp"><span>Com</span><select id="selCanalMa">${EM.CANALS_MA.map(c => `<option value="${c}"${c === perDefecte ? ' selected' : ''}>${{ CD: 'CD', vinil: 'Vinil', streaming: 'Streaming' }[c]}</option>`).join('')}</select></label>
    <label class="camp" id="campAppMa"${perDefecte === 'streaming' ? '' : ' hidden'}><span>Canal</span><select id="selAppMa">${apps.map(a => `<option value="${esc(a)}"${a === app ? ' selected' : ''}>${esc(CANALS[a]?.nom || nomCanal(a))}</option>`).join('')}</select></label>
    <label class="camp"><span>Va començar</span><input id="inIniciMa" type="datetime-local" value="${dataLocal(ini)}"></label>
    <label class="camp"><span>Context</span><select id="selCtxMa"><option value="">—</option>${E.ordreContextos(db()).map(c => `<option>${esc(c)}</option>`).join('')}<option>No ho sé</option></select></label>
    <div id="avisDupMa" hidden></div>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-desaescoltama="${d.id}">Apunta-la</button></div>`, true);
  $('#selCanalMa').onchange = e => { $('#campAppMa').hidden = e.target.value !== 'streaming'; };
  tornaA(d.id);
}
// Corregir una escolta: un bloc per tros, amb els contextos i, si cal, l'atenció (la pregunta 4 de la safata).
function fullCorregeix(edId, u) {
  const d = D.fitxa(db(), edId); if (!d) return;
  const x = E.escoltesDeLEdicio(db(), edId).escoltes.find(y => y.u === u);
  if (!x) { fullEscoltes(d); return; }
  const tmp = estat.corrAtencio;
  obreFull(`<h3>Corregeix l'escolta</h3><p>${esc(d.titol)} · ${new Date(x.data).toLocaleDateString('ca-ES', { day: 'numeric', month: 'short' })} · ${textEscolta(x)}</p>
    ${x.trossos.map(t => `<div class="corr-tros"><p class="sf-q">${x.trossos.length > 1 ? `Tros de les ${hm(t.data_hora)} · ${pct(t.completitud ?? 0)} · ` : ''}ara: ${ctxTxt(t)}</p>
      ${tmp?.id === t.id ? `<p class="sf-pre">${esc(tmp.ctx)}: com ho escoltaves?</p><div class="sf-chips">${E.ATENCIONS.map(([b]) => `<button data-corratencio="${edId}|${u}|${t.id}|${esc(b)}">${b}</button>`).join('')}</div>`
        : `<div class="sf-chips">${[...E.ordreContextos(db()), 'No ho sé'].map(c => `<button class="${t.context === c ? 'principal' : ''}" data-corrctx="${edId}|${u}|${t.id}|${esc(c)}">${esc(c)}</button>`).join('')}</div>`}
    </div>`).join('')}`, true);
  const b = $('#full .torna-full'); if (b) { delete b.dataset.tornafull; b.dataset.escoltesfitxa = edId; }
}

// ───────── el gènere a la fitxa (ACT-684; des de la v1.52, ACT-732 i ACT-733) ─────────
// La fulla del gènere: es toca en ordre (la primera és la principal), es reordena i es treu. Des de la ACT-732 cada toc és
// una escriptura i tornar a tocar és el desfés: desapareix «Desa'l». La fulla recorda en memòria el que s'hi ha tocat mentre
// és oberta (estat.gen): si treus «Clàssica» i la tornes a posar, els eixos tornen; si treus l'última branca, els subgèneres
// marxen de l'arxiu (no n'hi pot haver sense branca) i tornen en tocar una branca. Tancar la fulla oblida la memòria.
// Els subgèneres (ACT-733), a sota de les branques: els ja usats a l'arxiu més «＋ Altre». Sense arbre. Mai taronja.
function fullGenere(d) {
  const g = estat.gen?.id === d.id ? estat.gen : (estat.gen = { id: d.id, album_id: d.album_id, generes: [...d.generes], llenguatge: [...d.llenguatge],
    formacio: [...d.formacio], instrument: d.instrument_solista || '', subgeneres: [...(d.subgeneres || [])], vistos: [...(d.subgeneres || [])] });
  const xip = (attr, val, on, txt = val, cls = '') => `<button data-${attr}="${esc(val)}" class="${on ? 'triat' : ''} ${cls}" aria-pressed="${on}">${esc(txt)}</button>`;
  const cl = g.generes.includes(F.CLASSICA);
  // Els que s'han tocat en aquesta fulla es queden a la vista encara que ja no els tingui cap disc: tornar a tocar és el desfés.
  for (const x of g.subgeneres) if (!g.vistos.includes(x)) g.vistos.push(x);
  const subs = [...new Set([...g.vistos, ...F.subgeneresUsats(db())])];
  obreFull(`<h3>El gènere</h3><p>${esc(d.titol)} · ${esc(d.art)}</p>
    ${d.n_edicions > 1 ? `<p class="gris" style="font-size:11.5px;margin:2px 0 6px">És de l'àlbum: canvia a les ${d.n_edicions} edicions.</p>` : ''}
    ${!g.generes.length && (estat.comAltres = FX.generePelsAltres(db(), d.album_id)) ? `<div class="canals"><button data-comaltres="1">Com els altres de ${esc(d.art)} <small>${esc(estat.comAltres.generes.join(' · '))}</small></button></div>` : ''}
    <h4 class="gen-eix">Ordre <small>· la primera és la principal</small></h4>
    <div class="gen-triats">${g.generes.map((x, i) => `<div class="gen-triat"><span>${i + 1}. ${esc(x)}</span>
      ${i ? `<button class="mes" data-genamunt="${i}" aria-label="Puja ${esc(x)}">↑</button>` : ''}<button class="mes" data-gentreu="${i}" aria-label="Treu ${esc(x)}">✕</button></div>`).join('') || '<p class="gris">Encara cap. Toca una branca.</p>'}</div>
    <h4 class="gen-eix">Branques</h4>
    <div class="chips gen-branques">${[...new Set([...BR.branques(db()), ...g.generes])].map(b => BR.esNova(b)
        ? `<span class="sub-amb-llapis">${xip('genbr', b, g.generes.includes(b))}<button class="llapis" data-renombranca="${esc(b)}" aria-label="Canvia el nom de ${esc(b)}">✎</button></span>`
        : xip('genbr', b, g.generes.includes(b))).join('')}
      <button class="mes" data-altrabranca="1">＋ Altra branca</button></div>
    ${cl ? `<h4 class="gen-eix">Llenguatge</h4><div class="chips">${F.LLENGUATGES.map(v => xip('genll', v, g.llenguatge.includes(v))).join('')}</div>
      <h4 class="gen-eix">Formació</h4><div class="chips">${F.FORMACIONS.map(v => xip('genfo', v, g.formacio.includes(v))).join('')}</div>
      ${g.formacio.includes(F.INSTRUMENT_SOL) ? `<label class="camp"><span>Instrument solista <small>(opcional)</small></span><input id="inInstrument" type="text" autocomplete="off" value="${esc(g.instrument)}" placeholder="p. ex. piano"></label>` : ''}` : ''}
    <h4 class="gen-eix">Subgèneres <small>· opcionals, sense arbre</small></h4>
    ${g.generes.length ? `<div class="chips gen-subs">${subs.map(s => `<span class="sub-amb-llapis">${xip('gensub', s, g.subgeneres.includes(s), s, 'sub')}<button class="llapis" data-renomsub="${esc(s)}" aria-label="Canvia el nom de ${esc(s)}">✎</button></span>`).join('')}
        <button class="mes" data-altresub="1">＋ Altre</button></div>`
      : '<p class="gris" style="font-size:12.5px">Primer una branca: sense branca, el disc no sortiria quan la demanis.</p>'}
    <p class="gris desat-toc">Cada toc es desa al moment. Tornar a tocar és el desfés.</p>
    <div class="canals" style="margin-top:10px"><button data-copiade="${d.id}|genere">Copia d'un altre disc <small>gènere, subgèneres, llenguatge i formació</small></button></div>`, true);
  tornaA(d.id);
  const i = $('#inInstrument'); if (i) i.onchange = () => tocaGenere(g2 => { g2.instrument = i.value; });
}
// Canviar el nom d'un subgènere (ACT-742, 3), des del llapis ✎ del costat de cada un (descartat mantenir premut: no es veu i
// xoca amb la selecció de text). Canvia Àlbum.Subgèneres a tots els àlbums que el porten. Si el nom nou ja és un altre
// subgènere, tots dos es fonen: abans es diu, i no hi ha «Desfés» automàtic. Consequència acceptada: un subgènere que no
// porta cap disc desapareix de la llista.
function fullRenomSub(vell, avisFusio = null) {
  const g = estat.gen; if (!g) return;
  const n = F.albumsAmbSubgenere(db(), vell);
  obreFull(`<h3>El nom del subgènere</h3><p>Ara es diu <b>${esc(vell)}</b>${n ? ` · ${n === 1 ? 'un disc el porta' : n + ' discos el porten'}` : ''}. Canvia a tots els discos.</p>
    ${avisFusio ? `<div class="avis-durada"><b>«${esc(avisFusio.nom)}» ja existeix.</b> Si continues, els dos es fonen en «${esc(avisFusio.nom)}» a tots els discos, i no es pot desfer amb un toc.</div>
      <div class="barra-accions" style="position:static;padding:10px 0 0"><button class="bt principal" data-fonsub="1">Fon-los</button><button class="bt discret" data-renomsub="${esc(vell)}">Torna</button></div>`
    : `<label class="camp"><span>Nom nou</span><input id="inRenomSub" type="text" autocomplete="off" value="${esc(vell)}"></label>
      <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-desarenomsub="1">Canvia el nom</button></div>`}`);
  estat.renomSub = { vell, nou: avisFusio ? avisFusio.escrit : null };
  const b = $('#full .torna-full'); if (b) { delete b.dataset.tornafull; b.dataset.tornagenere = g.id; }
  setTimeout(() => $('#inRenomSub')?.select(), 30);
}
function reanomenaSub(vell, nou) {
  const g = estat.gen; if (!g) return;
  const r = F.fusioSubgenere(db(), vell, nou);
  fes(F.reanomenaSubgenere(vell, nou), x => x.fos ? `Fosos: tot és «${x.nom}» (${x.albums === 1 ? 'un disc' : x.albums + ' discos'}).` : `Ara es diu «${x.nom}»${x.albums ? ` (${x.albums === 1 ? 'un disc' : x.albums + ' discos'})` : ''}.`, { desfes: false });
  const k = F.clauSubgenere(vell), canvia = l => [...new Map(l.map(s => F.clauSubgenere(s) === k ? (r?.nom || s) : s).map(s => [F.clauSubgenere(s), s])).values()];
  g.subgeneres = canvia(g.subgeneres); g.vistos = canvia(g.vistos);
  estat.renomSub = null;
  const d = D.fitxa(db(), g.id); if (d) { fullGenere(d); }
}
// El ✎ d'una branca nova (ACT-809 a): canviar-li el nom o fondre-la amb una altra.
function fullRenomBranca(vell) {
  const g = estat.gen; if (!g) return;
  estat.renomBranca = vell;
  const n = BR.albumsAmbBranca(db(), vell);
  obreFull(`<h3>Canvia el nom de la branca</h3><p>«${esc(vell)}» · ${n === 1 ? 'un disc' : n + ' discos'}. Canvia a tots. Si el nom nou ja és una altra branca, es fonen.</p>
    <label class="camp"><span>Nom nou</span><input id="inRenomBranca" type="text" autocomplete="off" value="${esc(vell)}"></label>
    <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-desarenombranca="1">Canvia el nom</button></div>`);
  const b = $('#full .torna-full'); if (b) { delete b.dataset.tornafull; b.dataset.tornagenere = g.id; }
  setTimeout(() => $('#inRenomBranca')?.select(), 30);
}
function tocaGenere(fn) {
  const g = estat.gen; if (!g) return;
  const i = $('#inInstrument'); if (i) g.instrument = i.value;
  fn(g);
  fes(F.desaGenere(g.album_id, g), null, { desfes: false });   // ACT-732: s'escriu ja; el Drive es desa en segon pla
  const d = D.fitxa(db(), g.id); if (d) fullGenere(d);
}
// ───────── la pregunta d'identitat (ACT-658 a ACT-670, ACT-680, ACT-685) ─────────
const escoltesTxt = n => n === 1 ? 'una escolta' : `${n} escoltes`;
// El selector (ACT-670): a dalt els discos del mateix artista; a sota, el cercador de tot l'arxiu.
function fullTriaIdentitat(d, mode, filtre = '') {
  const { mateix, altres } = F.candidatesIdentitat(db(), d.id), f = norm(filtre);
  const attr = mode === 'junta' ? 'juntaamb' : 'espartamb';
  const fila = x => `<div class="membre"><button class="txt" data-${attr}="${d.id}|${x.id}">
      <b>${esc(x.titol)}</b><small>${esc(x.art)}${x.nom_edicio ? ' · ' + esc(x.nom_edicio) : ''} · ${x.durada_total}′ · ${escoltesTxt(x.escoltes)} · ${x.ambTags ? 'amb tags' : 'sense tags'}${x.n_parts ? ` · caixa de ${x.n_parts} parts` : ''}${x.rotacio_actual ? ' · en rotació' : ''}</small></button></div>`;
  const al = f ? altres.filter(x => x.cerca.includes(f)).slice(0, 40) : [];
  obreFull(`<h3>${mode === 'junta' ? 'Un que ja tinc amb un altre nom' : 'És part d\'un que ja tinc'}</h3>
    <p>${mode === 'junta' ? `«${esc(d.titol)}» desapareix, i el disc que triïs es queda amb les escoltes, el que la safata recorda i les notes de tots dos.`
                          : `«${esc(d.titol)}» passa a ser una part del disc que triïs. Tria la caixa.`}</p>
    <h4 class="ag-cap">Del mateix artista</h4><div class="llista-grup" id="identMateix">${mateix.map(fila).join('') || '<p class="gris">Cap altre disc seu a l\'arxiu.</p>'}</div>
    <label class="camp"><span>Busca a tot l'arxiu</span><input id="inIdentitat" type="search" value="${esc(filtre)}" placeholder="artista o títol" autocomplete="off"></label>
    <div class="llista-grup" id="identAltres">${al.map(fila).join('') || (f ? '<p class="gris">Res amb aquest nom.</p>' : '')}</div>`, true);
  const i = $('#inIdentitat'); if (i) i.oninput = () => { const pos = i.selectionStart; fullTriaIdentitat(d, mode, i.value); const j = $('#inIdentitat'); j.focus(); j.setSelectionRange(pos, pos); };
}
const resumDisc = x => `${x.nom_edicio ? esc(x.nom_edicio) + ', ' : ''}${x.durada_total}′`;
// Juntar: confirmació, o l'avís del doble (ACT-680, 2), que no bloqueja.
function fullConfirmaJunta(de, a, doble = false) {
  const x = D.fitxa(db(), de), y = D.fitxa(db(), a); if (!x || !y) return;
  const n = F.escoltesPerEdicio(db());
  obreFull(`<h3>${doble ? 'Dura molt més: no serà una part d\'aquest?' : `Juntar «${esc(x.titol)}»?`}</h3>
    ${doble ? `<p>«${esc(y.titol)}» dura ${y.durada_total}′ i «${esc(x.titol)}» ${x.durada_total}′, més del doble. Si és una caixa sense parts, «${esc(x.titol)}» n'és un disc.</p>` : ''}
    <p><b>Desapareix:</b> ${esc(x.titol)} · ${esc(x.art)} · ${resumDisc(x)} · ${escoltesTxt(n.get(de) || 0)}${x.nota ? ' · amb nota' : ''}${x.rotacio_actual ? ' · en rotació' : ''}</p>
    <p><b>Es queda:</b> ${esc(y.titol)} · ${esc(y.art)} · ${resumDisc(y)} · ${escoltesTxt(n.get(a) || 0)}${y.nota ? ' · amb nota' : ''}${y.rotacio_actual ? ' · en rotació' : ''}</p>
    <p class="gris" style="font-size:12.5px">Les escoltes, el que la safata recorda, les notes, els formats i els codis passen a la que es queda. Tens «Desfés».</p>
    <div class="barra-accions" style="position:static;padding:4px 0 0">
      ${doble ? `<button class="bt principal" data-espartamb="${de}|${a}">És part d'aquest</button><button class="bt" data-juntasi="${de}|${a}">No, junta'ls</button>`
              : `<button class="bt principal" data-juntasi="${de}|${a}">Sí, junta'ls</button><button class="bt discret" data-tornafull="1">No</button>`}
    </div>`, true);
}
// «És part d'un que ja tinc», segon pas: una part que ja hi és, o una de nova amb el número que escriu Ricard (ACT-669).
function fullEsPartDe(de, a, desDeJuntar = false) {
  const x = D.fitxa(db(), de), y = D.fitxa(db(), a); if (!x || !y) return;
  const ps = F.partsDe(db(), a), nota = F.notaQueNoPassa(db(), de, a), notaNom = nota === null ? null : (D.ESCALA.find(e => e[1] === nota)?.[0] || nota);
  obreFull(`${desDeJuntar ? `<p class="avis-caixa">És una caixa: fes servir «És part d'un que ja tinc». Ja és triada.</p>` : ''}
    <h3>«${esc(x.titol)}», part de «${esc(y.titol)}»</h3>
    <p>${ps.length ? `La caixa té ${ps.length} parts. Tria quina és, o afegeix-la com a part nova.` : `«${esc(y.titol)}» encara no té parts: aquesta serà la primera, i la caixa passa de bloc a caixa amb parts.`}</p>
    ${nota !== null ? `<p class="avis-caixa">La nota de ${esc(x.titol)} (${esc(notaNom)}) no passa a la caixa: la caixa conserva la seva.</p>` : ''}
    ${ps.length ? `<div class="parts-caixa">${ps.map(p => `<button class="part-fila tria-part" data-espartpart="${de}|${a}|${p.id}"><span class="mini">${p.numero}</span>
      <span class="txt"><b>${esc(p.nom || 'Part ' + p.numero)}</b><small>${p.durada ? p.durada + '′' : 'sense durada'}${p.rotacio_actual ? ' · viva' : ''}</small></span></button>`).join('')}</div>` : ''}
    <p style="margin:14px 0 6px"><b>Afegeix-la com a part nova</b> · amb els ${x.durada_total}′ de ${esc(x.titol)} com a durada.</p>
    <label class="camp"><span>Número de la part</span><input id="inNumPart" type="number" inputmode="numeric" min="1" value="${F.seguentLliure(db(), a)}"><span class="ajuda">El número és l'ordre dins la caixa i diu quina ve després: escriu el de debò, no el de l'escolta.</span></label>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-espartnova="${de}|${a}">Afegeix-la com a part nova</button></div>`, true);
}
// «Esborra aquest disc» (7-11): només quan el disc no ha deixat rastre (D.rastre). Si en té i no és en rotació, es diu
// què l'impedeix: llavors no s'ha d'esborrar sinó ajuntar, i això és la pregunta d'identitat de L'Afinació.
function blocEsborra(d) {
  const m = D.rastre(db(), d.id);
  if (!m.length) return `<div class="barra-accions" style="position:static;padding:18px 0 0"><button class="bt discret" data-esborradisc="${d.id}">Esborra aquest disc</button></div>`;
  if (d.rotacio_actual || m.includes('és en rotació')) return '';
  return `<p class="gris" style="font-size:12px;margin-top:16px">No es pot esborrar: ${esc(m.join(', '))}.</p>`;
}

// La caixa sencera a la fitxa (ACT-624): totes les parts, amb número, títol, durada i estat, i la portada de cada una.
// L'estat surt de Part.Rotació actual (viva) i Part.Data darrera escolta (escoltada); si no, pendent.
// La reixa fa servir la portada de la part viva si en té; La Prestatgeria, la de la caixa (ACT-1139).
function blocParts(d) {
  return `<h3 style="margin:4px 0 8px">La caixa · ${d.parts.length} parts</h3><div class="parts-caixa">${d.parts.map(p => {
    const est = p.rotacio_actual ? ['viva', 'viva'] : p.data_darrera_escolta ? ['escoltada', ''] : ['pendent', ''];
    const cob = p.portada || d.portada_edicio;
    return `<div class="part-fila"><span class="mini">${p.numero}${cob ? IMG(cob) : ''}</span>
      <span class="txt"><b>${esc(p.nom || 'Part ' + p.numero)}</b><small>${p.durada ? p.durada + '′' : 'sense durada'}${p.portada ? '' : cob ? ' · la portada de la caixa' : ''}</small>
        <button class="sf-link" style="padding:2px 0 0;font-size:12px" data-portadapart="${d.id}:${p.id}">canvia la portada</button></span>
      <span class="estat-part ${est[1]}">${est[0]}</span></div>`; }).join('')}</div>`;
}

// El nom d'un grup (ACT-520): el posa la màquina i Ricard el canvia. Es desa a meta; Àlbum.Conjunt no es toca.
function fullNomGrup(d) {
  const propi = D.nomsGrups(db())[d.conjunt], auto = titolAuto(d.conjunt, D.grup(db(), d.conjunt));
  estat.nomGrupDe = d.id;
  obreFull(`<h3>El nom del grup</h3><p>El que posa la màquina: <b>${esc(auto)}</b>.${propi ? ` Ara surt el teu: <b>${esc(propi)}</b>.` : ''} Si el grup es desfà, el nom es perd.</p>
    <label class="camp"><span>Nom</span><input id="inNomGrup" type="text" autocomplete="off" value="${esc(propi || auto)}"></label>
    <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-desanomgrup="1">Desa'l</button>
      ${propi ? `<button class="bt discret" data-nomgrupauto="1">Torna al de la màquina</button>` : ''}</div>`);
  setTimeout(() => $('#inNomGrup')?.select(), 30);
}

// Agrupar des de la fitxa (1-11): es busca l'altre disc a l'arxiu. Crear un grup, sumar-s'hi i treure'n un disc;
// la pestanya Agrupacions de La Prestatgeria (tram 6) ho farà tot amb més calma.
function fullAgrupa(d, filtre = '') {
  const tots = D.albumsPerAgrupar(db(), d.album_id), f = norm(filtre);
  const l = tots.filter(x => !f || norm(x.art + ' ' + x.titol).includes(f)).slice(0, 40);
  obreFull(`<h3>Agrupa «${esc(d.titol)}»</h3>
    <p>${d.conjunt ? `És al grup «${esc(titolGrup(d.conjunt, D.grup(db(), d.conjunt)))}». El disc que triïs s'hi suma al final.` : 'Tria l\'altre disc. Aquest serà el primer del grup, i el grup en portarà el nom.'}</p>
    <label class="camp"><span>Busca a l'arxiu</span><input id="inAgrupa" type="search" value="${esc(filtre)}" placeholder="artista o títol"></label>
    <div class="llista-grup">${l.map(x => `<div class="membre"><button class="txt" data-agrupaamb="${d.id}|${x.id}" ${x.conjunt && d.conjunt && x.conjunt !== d.conjunt ? 'disabled' : ''}>
      <b>${esc(x.titol)}</b><small>${esc(x.art)}${x.conjunt ? ' · grup «' + esc(x.conjunt) + '»' : ''}</small></button></div>`).join('') || '<p class="gris">Res amb aquest nom.</p>'}</div>`);
  const i = $('#inAgrupa'); if (i) { i.oninput = () => { const pos = i.selectionStart; fullAgrupa(d, i.value); const j = $('#inAgrupa'); j.focus(); j.setSelectionRange(pos, pos); }; }
}

// ───────── la nota a la fitxa (bloc 3.2 bis) ─────────
const nomNota = v => (D.ESCALA.find(([, x]) => x === v) || ['?'])[0];
const dia = iso => iso ? new Date(iso).toLocaleDateString('ca-ES', { dateStyle: 'short' }) : '';
function textNota(d) {
  if (d.nota) return esc(nomNota(d.nota.valor)) + ` <small class="gris">des del ${dia(d.nota.data)}</small>`;
  return d.data_darrera_pregunta_puntuacio ? 'encara no' : 'sense nota';
}
// Dos gestos quan ja hi ha nota (ACT-392, noms de Ricard del 31-10). Quan no n'hi ha, un de sol: «Posa-li nota».
function fullNota(d, mode) {
  estat.notaDe = d.id;
  if (!d.nota) mode = 'nova';
  const hist = d.notes.length > 1 ? `<p class="gris" style="font-size:12px;margin:0 0 12px">Abans: ${d.notes.slice(0, -1).map(n => esc(nomNota(n.valor)) + ' (' + dia(n.data) + ')').join(' → ')}</p>` : '';
  if (!mode) {
    obreFull(`<h3>La nota de ${esc(d.titol)}</h3><p>${esc(d.art)} · ara és <b>${esc(nomNota(d.nota.valor))}</b>, des del ${dia(d.nota.data)}.</p>${hist}
      <div class="canals">
        <button data-modenota="subst">Substitueix la nota actual <small>m'havia equivocat</small></button>
        <button data-modenota="nova">Afegeix una nota nova</button>
      </div>`);
    return;
  }
  const titol = !d.nota ? 'Posa-li nota' : mode === 'subst' ? 'Substitueix la nota actual' : 'Afegeix una nota nova';
  const peu = !d.nota ? '' : mode === 'subst' ? `<p class="gris" style="font-size:12px">La nota de ${dia(d.nota.data)} canvia de valor i es queda amb la seva data.</p>`
                                              : `<p class="gris" style="font-size:12px">La de ${dia(d.nota.data)} es queda a l'historial; la nova porta la data d'avui.</p>`;
  obreFull(`<h3>${titol}</h3><p>${esc(d.titol)} · ${esc(d.art)}</p>${hist}
    <div class="escala">${D.ESCALA.map(([n, v]) => `<button data-desanota="${mode}:${v}" class="${mode === 'subst' && d.nota?.valor === v ? 'triat' : ''}">${n}</button>`).join('')}</div>${peu}`);
}

// El canal, des de la fitxa: el mateix camp que «Un altre canal» (Edició.App d'escolta, ACT-232). Queda recordat.
function fullCanal(d) {
  sincroCanals();
  obreFull(`<h3>El canal de ${esc(d.titol)}</h3><p>Per on l'escoltes. El ▶ el farà servir a partir d'ara.</p>
    <div class="canals">${Object.keys(CANALS).map(k => `<button data-desacanal="${d.id}|${esc(k)}" class="${d.app_escolta === k ? 'triat' : ''}">${esc(CANALS[k].nom)}${d.app_escolta === k ? ' <small>ara</small>' : ''}${CANALS[k].propi ? ' <small>sense adreça</small>' : ''}</button>`).join('')}</div>
    <div class="sf-chips" style="margin-top:12px">${altreCanal(estat.altreCanalDe === 'disc:' + d.id, 'disc', d.id)}</div>`);
}

// ───────── els tags (bloc 3.2 bis, §6.3 i pregunta 11 del §8.10) ─────────
// Dos grups: el que és de l'àlbum (si el treus, marxa de totes les seves edicions) i el que és d'aquesta edició.
// Es veu el que ja hi ha marcat, i es pot treure: és un moment de revisió, no de captura (§8.10, pregunta 11).
function blocTags(d) {
  const st = T.llegeix(d.album_tags, d.tags);
  const xip = (attr, val, on, txt) => `<button data-${attr}="${esc(val)}" class="${on ? 'triat' : ''}" aria-pressed="${on}">${esc(txt)}</button>`;
  const altres = d.n_edicions > 1 ? `<p class="gris" style="font-size:11.5px;margin:2px 0 6px">Aquest àlbum té ${d.n_edicions} edicions: el que toquis aquí canvia a totes.</p>` : '';
  const idiomes = [...new Set([...D.idiomesUsats(db()), ...st.idiomes])];
  return `<div class="bloc-tags" id="blocTags" data-edicio="${d.id}">
    <div class="grup-tags"><h4>De l'àlbum</h4>${altres}
      <div class="chips">${T.SI_NO.filter(x => x.nivell === 'album').map(x => xip('tag', x.nom, st.si.has(x.nom), x.curt)).join('')}</div>
      <div class="fila-valor"><span>Veu</span><div class="chips">${T.VEU.valors.map(v => xip('veu', v, st.veu === v, v[0].toUpperCase() + v.slice(1))).join('')}</div></div>
      <div class="fila-valor"><span>Estació</span><div class="chips">${T.ESTACIO.valors.map(v => xip('estacio', v, st.estacio === v, v[0].toUpperCase() + v.slice(1))).join('')}</div></div>
      <div class="fila-valor"><span>Idioma</span><div class="chips">${idiomes.map(v => xip('idioma', v, st.idiomes.includes(v), v)).join('')}
        <button data-altreidioma="1" class="mes">＋ Altre idioma</button></div></div>
    </div>
    <div class="grup-tags"><h4>D'aquesta edició</h4>
      <div class="chips">${T.SI_NO.filter(x => x.nivell === 'edicio').map(x => xip('tag', x.nom, st.si.has(x.nom), x.curt)).join('')}</div>
    </div>
  </div>`;
}
// Cada toc s'escriu de seguida. Tornar a tocar-lo és el «Desfés».
function tocaTags(fn) {
  const caixa = $('#blocTags'); if (!caixa) return;
  const d = D.fitxa(db(), +caixa.dataset.edicio); if (!d) return;
  const r = fn(d); if (!r) return;
  fes(D.desaTags(d.id, d.album_id, r), null, { desfes: false });   // s'escriu ja; el Drive es desa en segon pla
  if (estat.sortint === d.id) estat.tagsSortida = { id: d.id, album_id: d.album_id, ...r };
  const nou = D.fitxa(db(), d.id);
  if (nou && $('#blocTags')) { $('#blocTags').outerHTML = blocTags(nou); }
}

// «Canvia l'edició» (ACT-308, ACT-466, ACT-467): triar una altra edició de l'àlbum, o crear-ne una. Si la que hi ha té
// escoltes, emparellaments o nota, es pregunta si eren de l'altra: sí = es corregeix l'error; no = només canvia la de rotació.
function fullEdicio(d) {
  const altres = E.altresEdicions(db(), d.id);
  obreFull(`<h3>Canvia l'edició</h3><p>${esc(d.titol)} · ${esc(d.art)} · ara: ${d.nom_edicio ? esc(d.nom_edicio) : 'sense nom'}, ${d.durada_total}′</p>
    ${altres.length ? `<div class="canals">${altres.map(x => `<button data-triaedicio="${d.id}:${x.id}">${x.nom_edicio ? esc(x.nom_edicio) : 'Sense nom'} <small>${x.durada_total}′${x.rotacio_actual ? ' · en rotació' : ''}</small></button>`).join('')}</div>` : ''}
    <p style="margin:14px 0 6px"><b>Una altra edició</b> · no és a l'arxiu. Com tot disc, demana la durada.</p>
    <label class="camp"><span>Nom de l'edició</span><input id="inEdNom" type="text" autocomplete="off" placeholder="p. ex. 25th Anniversary Edition"></label>
    <label class="camp"><span>Durada en minuts</span><input id="inEdMin" type="number" inputmode="numeric" min="1"></label>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-novaedicio="${d.id}">Crea-la i canvia</button></div>`);
}
function preguntaCorreccio(de, a) {
  const d = D.fitxa(db(), de), n = D.fitxa(db(), a);
  if (!E.teRastre(db(), de)) { fes(E.canviaEdicio({ de, a, correccio: false }), `Ara és ${n.nom_edicio || 'l\'altra edició'}`); tancaFull(); return; }
  obreFull(`<h3>Les escoltes d'abans</h3><p>${esc(d.titol)}: les escoltes i la nota que té ${d.nom_edicio ? esc(d.nom_edicio) : 'aquesta edició'}, eren de ${n.nom_edicio ? esc(n.nom_edicio) : 'l\'altra'}?</p>
    <div class="canals">
      <button data-correccio="${de}:${a}:1">Sí, eren d'aquesta <small>es corregeix l'error: es mouen les escoltes, el que la safata recorda i la nota</small></button>
      <button data-correccio="${de}:${a}:0">No <small>només canvia la que tinc en rotació</small></button>
    </div>`);
}

function fullDurada(d) {
  obreFull(`<h3>${esc(d.viva?.nom || d.titol)}</h3><p>${esc(d.art)}${d.viva ? ' · durada de la part ' + d.viva.numero : ''}</p>
    <label class="camp"><span>Durada en minuts</span><input id="inDurada" type="number" inputmode="numeric" min="1" value="${d.min || ''}"></label>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-desadurada="${d.id}">Desa-la</button></div>`);
  setTimeout(() => $('#inDurada')?.select(), 50);
}

// La fulla de la nota en sortir de rotació (ACT-735), amb el taronja de les alertes, «asi la alerta es mas homogenea en el
// sentido de "aqui hay algo que completar"»: franja taronja, l'etiqueta «Surt de rotació» i l'escala més gran. Sense camp.
const nEscoltes = id => E.escoltesDeLEdicio(db(), id).compten;
function fullPuntuar(d, encara = true) {
  const n = nEscoltes(d.id);
  // Obra XXI (ACT-1077, contradiu la ACT-426): primer els tags i la nota al final, perquè es revisi tot abans que la nota
  // tanqui la fulla. La nota va dins de .bloc-nota: el bloc «El proper de…» (ACT-915) s'hi afegeix al final, sota els botons.
  obreFull(`<span class="etiq-sortida">Surt de rotació</span><p>${esc(d.titol)} · ${esc(d.art)} · ${n === 1 ? 'una escolta' : n + ' escoltes'}</p>
    <h3 style="margin-top:18px">Els tags</h3>${blocTags(D.fitxa(db(), d.id) || d)}
    <div class="bloc-nota"><h3 style="margin-top:22px">Quina nota li poses?</h3>
    <div class="escala">${D.ESCALA.map(([n, v]) => `<button data-punt="${v}" data-id="${d.id}">${n}</button>`).join('')}</div>
    <div class="barra-accions" style="position:static;padding:0">
      <button class="bt" data-puntencara="${d.id}">Encara no</button>
      <button class="bt discret" data-torna="${d.id}">Torna'l a la rotació</button></div></div>`);
  $('#full').classList.add('nota-sortida');
  if (encara) $('#full').dataset.encaraNo = d.id;
  estat.sortint = d.id; estat.tagsSortida = null;
}

function fullPart(d) {
  const n = d.viva.numero, ultima = Math.max(...d.parts.map(p => p.numero));
  const nom = d.viva.nom || d.titol;
  if (n >= ultima) {
    fes(D.treu(d.id), `${d.titol} fora de rotació`, { abans: estat.abansSortida });
    // Obra XXI (ACT-1077): el mateix ordre que fullPuntuar; aquí només «Encara no».
    obreFull(`<span class="etiq-sortida">Surt de rotació</span><p>Era l'última part de ${esc(d.titol)}. L'edició es tanca, i la nota d'una caixa arriba en tancar la caixa.</p>
      <h3 style="margin-top:18px">Els tags</h3>${blocTags(D.fitxa(db(), d.id) || d)}
      <div class="bloc-nota"><h3 style="margin-top:22px">${esc(nom)}: quina nota li poses?</h3>
      <div class="escala">${D.ESCALA.map(([k, v]) => `<button data-punt="${v}" data-id="${d.id}">${k}</button>`).join('')}</div>
      <div class="barra-accions" style="position:static;padding:0"><button class="bt" data-puntencara="${d.id}">Encara no</button></div></div>`);
    $('#full').classList.add('nota-sortida');
    $('#full').dataset.encaraNo = d.id; estat.sortint = d.id; estat.tagsSortida = null; return;
  }
  const seg = d.parts.find(p => p.numero === n + 1);
  if (!seg) {
    obreFull(`<h3>${esc(nom)} surt de rotació</h3>
      <p>És la part ${n} de ${d.parts.length} de ${esc(d.titol)}, i la ${n + 1} no està catalogada: la màquina no sap quin disc és ni quant dura. No se la pot inventar.</p>
      <div class="barra-accions" style="position:static;padding:0">
        <button class="bt principal" data-espera="${d.id}">Deixa ${esc(d.titol)} esperant</button>
        <button class="bt" data-treuedicio="${d.id}">Treu-ho tot de rotació</button></div>`);
    return;
  }
  obreFull(`<h3>${esc(nom)} surt de rotació</h3>
    <p>Aquí no es puntua: la nota viu a l'edició sencera. Arriba quan es tanqui ${esc(d.titol)}.</p>
    <p>Vols posar <em>${esc(seg.nom || 'la part ' + seg.numero)}</em> en rotació?</p>
    <div class="barra-accions" style="position:static;padding:0">
      <button class="bt principal" data-seguent="${d.id}:${seg.numero}">Sí, posa-la</button>
      <button class="bt" data-espera="${d.id}">No: deixa-la esperant</button>
      <button class="bt discret" data-treuedicio="${d.id}">Treu-ho tot</button></div>`);
}

function fullRepren(d) {
  obreFull(`<h3>Reprèn ${esc(d.titol)}</h3><p>Quina part poses en rotació? Pots triar també una que ja hagis escoltat.</p>
    <div class="canals">${d.parts.map(p => `<button data-reprenpart="${d.id}:${p.numero}">${esc(p.nom || 'Part ' + p.numero)} <small>${p.durada ? p.durada + '′' : 'sense durada'}</small></button>`).join('')}</div>`);
}

// arxiu (ACT-896 a, ACT-883 g): el mateix full des de Tots els discos, per afegir un disc a l'arxiu sense posar-lo en rotació.
function fullAfegeixDisc(pre = null, arxiu = false) {
  estat.nouCanal = pre?.canal || 'amazon';
  const botons = () => [...Object.keys(CANALS), ...Object.keys(NOMS_FISICS)]
    .map(k => `<button data-noucanal="${k}" class="${estat.nouCanal === k ? 'triat' : ''}">${CANALS[k]?.nom || NOMS_FISICS[k]}</button>`).join('');
  obreFull(`<h3>${arxiu ? 'Afegeix un disc a l\'arxiu' : 'Posa un disc en rotació'}</h3>
    <p>${arxiu ? 'Entra a l\'arxiu sense entrar en rotació.' : 'Els discos que sonen arriben sols a la safata. Aquí en poses un a mà: un de físic, o un que encara no ha sonat.'} Cap disc entra sense durada: llegeix-la del disc o de l'app, no de memòria.</p>
    <label class="camp"><span>Artista</span><input id="inArt" type="text" autocomplete="off" value="${esc(pre?.art || '')}"></label>
    <label class="camp"><span>Títol</span><input id="inTit" type="text" autocomplete="off" value="${esc(pre?.tit || '')}"></label>
    <label class="camp"><span>Durada en minuts <small class="gris" id="fontMin"></small></span><input id="inMin" type="number" inputmode="numeric" min="1"><span class="ajuda">Si el disc ja té fitxa a l'arxiu, es queda la seva durada i aquí no cal res.</span></label>
    ${pre ? `<div class="canals"><button data-buscaa="1">Busca-ho a ${esc(nomCanal(estat.nouCanal))} <small>per validar la durada a l'app</small></button></div>` : ''}
    <div class="camp"><span>Per on l'escoltes</span></div>
    <div class="canals-tria" id="nousCanals">${botons()}</div>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-desaama="${arxiu ? 'arxiu' : '1'}">${arxiu ? 'Afegeix-lo a l\'arxiu' : 'Posa\'l en rotació'}</button></div>`);
  estat.pintaCanals = () => { $('#nousCanals').innerHTML = botons(); };
  // ACT-812 (1.2 A): amb el proper, la durada que proposa MusicBrainz; la valida ell a l'app del canal.
  if (pre) PR.duradaMB(pre.art, pre.tit).then(x => { const m = $('#inMin'); if (x && m && !m.value) { m.value = x.minuts; $('#fontMin').textContent = '· ' + x.font + ', valida-la'; } });
  $('#inArt').addEventListener('change', e => {
    const a = D.trobaArtista(db(), e.target.value);
    if (a) { estat.nouCanal = D.canalPerDefecte(db(), a.id); estat.pintaCanals(); }
  });
  setTimeout(() => $('#inArt')?.focus(), 50);
}

// Canviar els noms (ACT-813): el títol de l'àlbum, el de l'edició i el de l'artista. Sense «suprimir».
function fullNoms(d) {
  obreFull(`<h3>Canvia els noms</h3><p>El títol és de l'àlbum (totes les edicions).</p>
    <label class="camp"><span>Títol</span><input id="inNomTit" type="text" autocomplete="off" value="${esc(d.titol)}"></label>
    <label class="camp"><span>Nom de l'edició</span><input id="inNomEd" type="text" autocomplete="off" value="${esc(d.nom_edicio || '')}" placeholder="sense nom"></label>
    <label class="camp"><span>Nom de l'artista</span><input id="inNomArt" type="text" autocomplete="off" value="${esc(d.art)}"><span class="ajuda">Canvia a tots els seus discos, i el vell es guarda per reconèixer les escoltes que arribin amb aquell nom.</span></label>
    <div class="canals" style="margin:0 0 12px"><button data-altreartista="${d.id}">Aquest disc és d'un altre artista <small>només aquest disc</small></button></div>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-desanoms="${d.id}">Desa</button></div>`, true);
}
// ACT-1092: de qui és el disc (Àlbum.artista_id), que no és el nom de l'artista (Artista.nom_canonic).
function fullAltreArtista(id) {
  obreFull(AA.fulla(db(), id, esc), true); tornaA(id);
  const i = $('#inAltreArt'); if (!i) return;
  i.oninput = () => { const c = $('#aaResultats'); if (c) c.innerHTML = AA.resultats(db(), id, i.value, esc); };
  setTimeout(() => $('#inAltreArt')?.focus(), 50);
}
function posaAltreArtista(id, nom) {
  const m = AA.mira(db(), id, nom); if (!m) return;
  if (m.xoc) { const p = F.noEsPotJuntar(db(), id, m.xoc);   // ja en té un amb aquest títol: juntar, no duplicar
    if (p) { avisa(`${m.artista.nom} ja té «${m.disc.titol}», i no es poden juntar: ${p === 'parts' || p === 'caixa' ? 'és una caixa amb parts' : p}.`); return; }
    fullConfirmaJunta(id, m.xoc, F.duraMoltMes(db(), id, m.xoc)); return; }
  fes(AA.canviaArtista(id, nom), r => r.canvi ? `«${m.disc.titol}» ara és de ${r.artista}.` : 'Ja era seu.');
  const x = D.fitxa(db(), id); if (x) fullFitxa(x);
}
function fullProper(id) {   // «Escriu-lo tu» (ACT-912): id és Artista.id
  const p = RA.artista(db(), id); if (!p) return;
  estat.properDe = id;
  // Obra XVII (ACT-1062 3): amb més d'un àlies, botons per triar de quin és, marcat el de la pàgina. Botons i no un nom escrit:
  // el proper viu a una fitxa (Artista.proper_titol) i un nom mal escrit no en trobaria cap.
  const pj = AB.projectes(db(), id);
  const alies = pj.length > 1 ? `<div class="camp"><span>De</span><div class="chips" id="aliesProper">${pj.map(x => `<button type="button" data-aliesproper="${x.id}"${x.id === id ? ' class="triat"' : ''}>${esc(x.nom)}</button>`).join('')}</div></div>` : '';
  obreFull(`<h3>El proper de ${esc(p.nom)}</h3>
    <p>El que has decidit escoltar primer. Només el títol: no entra a la rotació fins que l'hagis sentit.</p>${alies}
    <label class="camp"><span>Títol</span><input id="inProper" type="text" autocomplete="off" value="${esc(p.proper_titol || '')}"></label>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-desaproper="1">Desa'l</button></div>`);
  setTimeout(() => $('#inProper')?.focus(), 50);
}

// «El proper de X» d'un segell (obra VIII b, ACT-912, ACT-913): tot el catàleg pel número (com a molt 300), marcat l'últim
// que ha sonat i oberta allà; «Escriu-lo tu» és el full a mà de sempre. Camps: segell_preferent.proper_artista, proper_titol.
let segCatN = 0;
async function fullProperSegellLlista(id) {
  const s = SG.segellsPreferents(db()).find(x => x.id === id); if (!s) return;
  const n = ++segCatN, escriu = `<button data-segpropma="${s.id}">Escriu-lo tu <small>artista i títol</small></button>`;
  obreFull(`<h3>El proper de ${esc(s.nom)}</h3><p>Tot el catàleg, pel número.</p>${substitueix(s.proper_titol)}<div class="canals" id="segcat"><p class="subtitol">Cercant…</p></div>`, true);
  const r = await SG.catalegDeSegell(db(), s);
  const c = $('#segcat'); if (n !== segCatN || !c) return;
  if (r.sense || r.error) { c.innerHTML = `<p class="subtitol">${r.sense ? 'Sense connexió: només pots escriure\'l tu.' : esc(r.error)}</p>` + escriu; return; }
  estat.segCat = { sid: s.id, eds: r.eds };
  c.innerHTML = r.eds.map((e, i) => { const m = r.marca !== null && e.n === r.marca;
    return `<button data-segtriacat="${i}"${m ? ' class="darrer" data-darrer="1"' : ''}>${esc(e.titol)} <small>${m ? '<b>l\'últim que ha sonat</b> · ' : ''}${esc(e.artista)} · ${esc(e.cataleg || '')}</small></button>`; }).join('') + escriu;
  c.querySelector('[data-darrer]')?.scrollIntoView({ block: 'center' });
}

// ───────── Segells Preferents (obra G, ACT-816, ACT-817, ACT-827) ─────────
// Com Artistes Preferents (7.1): la llista, el proper a mà o l'anterior i el següent per número de catàleg (segells.js),
// i la portada del disc del segell en rotació o, si no, de l'últim que ha sonat. Camps: segell_preferent.*, Edició.segell.
function pintaSegells() {
  const caixa = $('#segells'); if (!caixa) return;
  let ss; try { ss = SG.segellsPreferents(db()); } catch { caixa.innerHTML = ''; return; }
  // Obra IV (d): l'ordre triat (obra4.js); només Manual s'ordena a mà, com els Artistes Preferents (ACT-775).
  if (estat.ordenaSeg && estat.ordreSegTmp) ss = estat.ordreSegTmp.map(id => ss.find(s => s.id === id)).filter(Boolean);
  else ss = O4.ordenaSegells(ss);
  const manualSeg = O4.ordreSeg() === 'manual', selS = $('#ordreSeg');
  if (selS && selS.value !== O4.ordreSeg()) selS.value = O4.ordreSeg();
  if ($('#btOrdenaSeg')) $('#btOrdenaSeg').hidden = !manualSeg && !estat.ordenaSeg;
  caixa.classList.toggle('ordenant', !!estat.ordenaSeg);
  caixa.innerHTML = ss.map((s, i) => {
    const r = s.rot, cob = (r || s.darrer)?.portada || null;
    const linia = r ? `Ara estudies <em>${esc(r.titol)}</em> · ${esc(r.art)}` : s.proper_titol ? `El proper: <em>${esc(s.proper_titol)}</em>${s.proper_artista ? ' · ' + esc(s.proper_artista) : ''}`
      : s.darrer ? `L'últim: <em>${esc(s.darrer.titol)}</em>` : 'Encara no ha sonat res seu';
    // ACT-836 (e): amb logo (segell_preferent.retrat), el logo a l'esquerra i la portada del disc del segell al costat, com la
    // fila de l'artista; sense logo, com abans: la portada a l'esquerra.
    const foto = s.retrat || cob, alCostat = s.retrat && cob ? `<span class="cob-fila">${IMG(cob)}</span>` : '';
    return `<div class="fila fila-segell" data-filasegell="${s.id}">
      <button class="fila-cap" data-fitxasegell="${esc(s.nom)}">
        <span class="foto quadrat segell ${s.retrat ? 'logo' : ''} ${r ? 'viu' : ''}">${esc(inicials(s.nom))}${foto ? IMG(foto) : ''}</span>
        <span class="fila-txt"><span class="nom">${esc(s.nom)}</span><span class="estat">${linia}</span></span>${alCostat}
      </button>${estat.ordenaSeg ? `<span class="mou">
        <button data-mouseg="${i}:-1" aria-label="Amunt" ${i === 0 ? 'disabled' : ''}>▲</button>
        <button data-mouseg="${i}:1" aria-label="Avall" ${i === ss.length - 1 ? 'disabled' : ''}>▼</button></span>
        <button class="nansa" aria-label="Arrossega ${esc(s.nom)}">⠿</button>` : ''}</div>`;
  }).join('') || `<p class="subtitol" style="margin:12px 0 0">Encara no hi ha cap segell preferent.</p>`;
  I.omple(caixa);
}
function fullSegell(id) {
  const s = SG.segellsPreferents(db()).find(x => x.id === id); if (!s) { tancaFull(); return; }
  const r = s.rot, ref = r || s.darrer;
  const canal = ref?.app_escolta || 'amazon';
  const pr = s.proper_titol ? `<div class="marcador"><p class="cita">El proper: ${esc(s.proper_titol)}${s.proper_artista ? ', de ' + esc(s.proper_artista) : ''}.</p>
      <p>Quan entri en rotació, la nota s'esborra.</p>
      <div class="proper-botons"><a class="bt principal" ${aAttrs(enllac(canal, { art: s.proper_artista || '', tit: s.proper_titol }))}>Busca'l a ${esc(nomCanal(canal))}</a>
      <button class="bt" data-segenrotacio="${s.id}">Posa'l en rotació</button>
      <button class="bt menor sol" data-segtreuproper="${s.id}">Treu-lo</button></div></div>` : '';
  obreFull(`<h3>${esc(s.nom)}</h3>
    <p class="subtitol">${r ? `Ara estudies ${esc(r.titol)} (${esc(r.art)}).` : s.darrer ? `L'últim que ha sonat: ${esc(s.darrer.titol)} (${esc(s.darrer.art)}).` : 'Encara no ha sonat res seu des que la màquina arrenca.'}
      ${s.n ? ` ${s.n === 1 ? 'Un disc' : s.n + ' discos'} a l'arxiu amb aquest segell.` : ''}</p>
    ${pr}
    <div class="canals" style="margin-top:12px">
      <button data-segproperde="${s.id}">${s.proper_titol ? 'Canvia el proper' : 'Tria el proper'} <small>el catàleg sencer, pel número</small></button>
    </div>
    <div class="canals" style="margin-top:12px">
      <button data-seglogo="${s.id}">${s.retrat ? 'Canvia el logo' : 'Puja el logo'} <small>es desa al teu Drive; cap font el porta sol</small></button>
      ${s.retrat ? `<button data-segtreulogo="${s.id}">Treu el logo</button>` : ''}
    </div>
    <input type="file" id="inLogo" accept="image/*" hidden>
    <div class="barra-accions" style="position:static;padding:14px 0 0"><button class="bt discret" data-segtreu="${s.id}">Treu-lo de Segells Preferents</button></div>`);
  $('#inLogo').onchange = e => { const f = e.target.files?.[0]; if (f) pujaLogo(s, f); };
}
// El logo d'un segell pujat a mà (ACT-836 e): reduït, al Drive (carpeta «Retrats», com les fotos d'artista) i guardat al mòbil.
async function pujaLogo(s, fitxer) {
  if (!A.tePermis()) { avisa('Per pujar un logo cal estar connectat amb el Drive.'); return; }
  avisa('Pujant el logo…');
  try {
    const blob = await I.redueix(fitxer);
    const ref = 'drive:' + await A.pujaRetrat('Segell ' + s.nom, blob);
    await I.guardaJa(ref, blob);
    tancaFull(); fes(SG.posaLogo(s.id, ref), 'Logo de ' + s.nom + ' desat');
  } catch (e) { avisa('No s\'ha pogut pujar el logo: ' + e.message); }
}
function fullProperSegell(id) {
  const s = SG.segellsPreferents(db()).find(x => x.id === id); if (!s) return;
  obreFull(`<h3>El proper de ${esc(s.nom)}</h3>
    <label class="camp"><span>Artista</span><input id="inSegArt" type="text" autocomplete="off" value="${esc(s.proper_artista || '')}"></label>
    <label class="camp"><span>Títol</span><input id="inSegTit" type="text" autocomplete="off" value="${esc(s.proper_titol || '')}"></label>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-segdesaproper="${s.id}">Desa'l</button></div>`);
  setTimeout(() => $('#inSegArt')?.focus(), 50);
}
function fullAfegeixSegell() {
  obreFull(`<h3>Afegeix un segell</h3>
    <p>Entra al capdavant de la llista. Escriu el nom com el vols veure: els discos hi casen pel segell de la seva fitxa.</p>
    <label class="camp"><span>Nom</span><input id="inSegell" type="text" autocomplete="off"></label>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-desasegell="1">Afegeix-lo</button></div>`);
  setTimeout(() => $('#inSegell')?.focus(), 50);
}
// ACT-836 (d): el desplegable porta només els Segells Preferents; «Un altre» escriu un segell qualsevol només en aquesta
// edició, i la casella «i fes-lo preferent» a més el crea a segell_preferent (entra a dalt). Consequència acceptada: un segell
// no preferent pot quedar escrit de dues maneres en discos diferents sense avís.
function fullSegellFitxa(id, delLlista = false) {   // delLlista: s'ha obert des de L'Afinació i, en desar, s'hi queda (obra XXXVII)
  const sg = SG.segellDe(db(), id) || '', prefs = SG.preferentsAZ(db());   // ACT-1158: A-Z i amb ★; l'ordre de la seva llista no canvia
  const altres = SG.altresSegells(db()), casa = prefs.find(n => E.norm(n) === E.norm(sg)), seu = casa || altres.find(n => E.norm(n) === E.norm(sg));   // obra XXXII: també els que no són preferents
  obreFull(`<h3>Segell</h3>
    <p>El de l'edició. Mai el posa la màquina per deducció: tu, o la tasca de Bandcamp quan la pàgina és la d'un segell.</p>
    <label class="camp"><span>Segell</span><select id="selSegFitxa">
      <option value=""${!sg ? ' selected' : ''}>— falta —</option>
      ${[...prefs, ...altres, ...SG.ESTATS].map((n, i) => `<option value="${esc(n)}"${n === seu || n === sg ? ' selected' : ''}>${i < prefs.length ? '★ ' : ''}${esc(n)}</option>`).join('')}
      <option value="__altre">Un altre…</option></select></label>
    <div id="segAltre" hidden>
      <label class="camp"><span>Un altre</span><input id="inSegFitxa" type="text" autocomplete="off" value=""></label></div>
    <div id="segPref"${sg && !casa && !SG.esEstat(sg) ? '' : ' hidden'}>
      <label class="camp" style="display:flex;gap:8px;align-items:center"><input id="chkSegPref" type="checkbox"><span>i fes-lo preferent <small>entra a dalt de Segells Preferents</small></span></label>
    </div>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-desasegellfitxa="${id}"${delLlista ? ' data-dellista="1"' : ''}>Desa'l</button></div>`, delLlista);   // des de la llista, a pantalla completa com des de la fitxa: a mitja, la fulla tallava el desplegable
  $('#selSegFitxa').onchange = e => { const a = e.target.value === '__altre'; $('#segAltre').hidden = !a; $('#segPref').hidden = !a && (!e.target.value || prefs.includes(e.target.value) || SG.esEstat(e.target.value)); if (a) setTimeout(() => $('#inSegFitxa')?.focus(), 30); };
  if (!delLlista) tornaA(id);
}

function fullAfegeixArtista() {
  obreFull(`<h3>Afegeix un artista</h3>
    <p>Encara que no tingui cap disc. Entra al capdavant de la llista. Escriu-ne bé el nom: si ja és a l'arxiu (o en una variant), es fa servir el mateix.</p>
    <label class="camp"><span>Nom</span><input id="inNom" type="text" autocomplete="off"></label>
    <div class="barra-accions" style="position:static;padding:0"><button class="bt principal" data-desaartista="1">Afegeix-lo</button></div>`);
  setTimeout(() => $('#inNom')?.focus(), 50);
}

// La Cabina, pantalla (ACT-909 a ACT-911; cabina.js): cinc seccions amb subtítol i, a «Pistes que s'ignoren sempre», una
// subpantalla amb Tornar (estat.csub = 'ign'). Es repinta sencera; l'alçada de la pàgina es queda on era.
function obreCabina(fila) {
  if (estat.superficie !== 'cabina' || estat.csub === 'ign') { if (estat.superficie !== 'cabina') INI.empeny(llocAra()); anarA('cabina'); }
  else pintaCabina();
  if (!fila) return;
  // ACT-919: a la fila d'on ve l'alerta; si aquella fila no hi és (ja s'ha resolt), a la de la còpia.
  requestAnimationFrame(() => { const e = $(`#s-cabina [data-fila="${fila}"]`) || $('#s-cabina [data-fila="copia"]');
    if (e) window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top + window.scrollY - 120)); });
}
function pintaCabina() {
  const el = $('#s-cabina'); if (!el || !A.estat.db) return;
  if (estat.csub === 'ign') { el.innerHTML = htmlIgnorats(); return; }
  const r = A.recomptes(), conn = !document.body.classList.contains('desconnectat'), integ = A.comprovaIntegritat();
  const info = (nom, val) => `<li><span class="ll-info">${nom} <small>${val}</small></span></li>`;
  const v = E.veredicte(db()), pc = x => Math.round(x * 100) + ' %';
  el.innerHTML = `<div class="cap"><h1>Cabina</h1></div>
    ${CAB.seccio('arxiu', `
      <li><button data-connecta="1">Drive: <b class="${conn ? 'ok' : 'mal'}">${conn ? 'connectat' : 'sense connectar'}</b> <small>${conn ? 'torna a obrir des del Drive: baixa la versió del Drive' : 'connecta amb el Drive: cal per desar'}</small></button></li>
      ${A.estat.pendent && conn ? `<li><button data-desaara="1">Desa ara <small><b class="mal">pendent de desar</b> · prova-ho una altra vegada</small></button></li>`
        : A.estat.pendent ? info('Estat', '<b class="mal">pendent de desar</b> · connecta amb el Drive per desar') : info('Estat', '<b class="ok">desat</b>')}   ${''/* obra XV (ACT-1047): sense connexió no diu «desat» si hi ha canvis pendents */}
      ${info('Darrera versió al Drive', hora(A.estat.base))}
      ${info('On és l\'arxiu', `${A.NOM_CARPETA} / ${A.NOM_ARXIU}`)}
      ${liniaPes()}
      ${info('Edicions · artistes · preferents', `${r.edicio} · ${r.artista} · ${r.preferent}`)}
      ${info('Escoltes · puntuacions', `${r.escolta} · ${r.puntuacio}`)}`)}
    ${CAB.seccio('safata', `
      <li><button data-ignorats="1">Pistes que s'ignoren sempre <small>${(n => n ? (n === 1 ? 'un nom' : n + ' noms') + ' · obre la llista' : 'cap')(E.ignoraSempre(db()).length + E.ignoraDiscs(db()).length)}</small></button></li>
      ${v ? info('Prova de la safata', v.llest
          ? `${v.falla ? '<b class="mal">no la passa</b>' : '<b class="ok">la passa</b>'} · «No ho sé» ${pc(v.pctNose)} de ${v.contestades} (màxim 33 %) · ignorades ${pc(v.pctIgnorades)} de ${v.targetes} (màxim 10 %)`
          : `el resultat surt el ${dia(v.dataLlesta)}, quan faci un mes`) : ''}`)}
    ${CAB.seccio('copies', liniesCopia())}
    ${CAB.seccio('connexions', `
      ${info('ListenBrainz', `${E.arrencada(db()) ? 'les dues comptes, des del ' + dia(E.arrencada(db())) + ' · ' + r.scrobble + ' pistes' : 'encara no s\'ha llegit'}${estat.lbError ? ' · ' + esc(estat.lbError) : ''}`)}
      ${info('Bústia de Bandcamp', (b => !b ? 'encara no s\'ha mirat en aquesta sessió (cal connexió amb el Drive)'
        : (b.pendents === null ? '' : b.pendents ? (b.pendents === 1 ? 'un disc espera' : b.pendents + ' discos esperen') + ' codi; es busquen cada nit' : 'cap disc espera codi') + (b.apartats ? ` · ${b.apartats === 1 ? 'un apartat' : b.apartats + ' apartats'} (no trobats en ${B.NITS} nits)` : '')
          + (b.errors.length ? ` · <b class="mal">${esc(b.errors.join(' · ').slice(0, 160))}</b>` : ''))(estat.bustia))}`)}
    ${CAB.seccio('manteniment', `
      ${info('Integritat', `<b class="${integ === 'ok' ? 'ok' : 'mal'}">${integ}</b>`)}
      ${info('Estructura', 'versió ' + A.versioEsquema())}
      <li><a href="privadesa.html" target="_blank" rel="noopener">Política de privadesa <small>què surt d'aquest mòbil, i cap a on</small></a></li>`)}`;
}

// El pes de l'arxiu a la vista (ACT-750 c1): taronja i vermell (15 i 25 MB des de l'obra III, ACT-840 1), sense frenar res.
function liniaPes() {
  const m = A.pes.mida, u = A.pes.pujada; if (!m) return '';
  const color = m >= A.PES_VERMELL ? 'mal' : m >= A.PES_TARONJA ? 'pes-taronja' : '';
  // Obra XV (ACT-1047): dos decimals i el número de pistes de l'arxiu (Scrobble), per llegir com creix.
  const mb = `L'arxiu pesa ${(m / 1e6).toLocaleString('ca', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MB · ${A.recomptes().scrobble.toLocaleString('ca')} pistes`;
  return `<li class="linia-pes"><span class="ll-info">Pes de l'arxiu <small>${color ? `<b class="${color}">${mb}</b>` : mb}${u ? ` · l'última pujada va trigar ${(u.ms / 1000).toLocaleString('ca', { maximumFractionDigits: 1 })} s` : ''}</small></span></li>`;
}

// ───────── la còpia de seguretat (tram 4, §3.5) ─────────
const diaD = d => d ? dia(d + 'T12:00:00Z') : '—';
const textBaixades = l => l.map(b => `${b.abans - b.ara} ${C.NOMS[b.taula]} menys`).join(' i ');
// L'exclamació vermella a La Cabina: més de 8 dies sense còpia (sense connexió, amb l'última data que ha vist aquest
// dispositiu, ACT-568), dades que han desaparegut, o una còpia que no s'ha pogut fer perquè l'arxiu no està sencer.
function alertaCopia() {
  if (!A.estat.db) return;
  const m = CAB.motiuAlerta({ caducada: C.caducada(), alarma: !!C.alarma(db()), error: !!estat.copiaError });   // ACT-919
  document.body.classList.toggle('sense-copia', !!m); document.body.dataset.alerta = m || '';
}
function liniesCopia() {
  const dv = C.darreraVista(), al = C.alarma(db());
  const propera = dv ? new Date(Date.parse(dv + 'T12:00:00Z') + C.CADA * 864e5).toISOString().slice(0, 10) : null;
  return `${copiant ? `<li><span class="ll-info">Fent la còpia… <small>l'arxiu i l'Excel, al Drive</small></span></li>` : ''}<li data-fila="copia"><span class="ll-info">Còpia de seguretat <small>${dv ? `la darrera, del ${diaD(dv)} · la propera, sola, a partir del ${diaD(propera)}` : 'encara no n\'hi ha cap'}${C.caducada() ? ' · <b class="mal">fa més de 8 dies</b>' : ''} · se'n guarden ${C.MANTENIR}</small></span></li>
    ${al ? `<li data-fila="alarma"><span class="ll-info"><b class="mal">Han desaparegut dades</b><small>A la còpia del ${diaD(al.data)} hi ha ${textBaixades(al.baixades)} que a la del ${diaD(al.anterior)}. Això no hauria de baixar mai. La rotació s'ha aturat: les còpies d'abans són al Drive. Si no ho has fet tu, no toquis res i digues-ho a Claude.</small></span></li>
      <li><button data-alarmaok="1">D'acord, ho he vist <small>la propera còpia torna a rotar</small></button></li>` : ''}
    ${estat.copiaError ? `<li data-fila="error-copia"><span class="ll-info"><b class="mal">La darrera còpia no s'ha pogut fer</b><small>${esc(estat.copiaError)}</small></span></li>` : ''}
    <li><button data-copiaara="1">Fes-ne una ara <small>l'arxiu i l'Excel, al Drive</small></button></li>
    <li><button data-excel="1">Descarrega l'Excel <small>a aquest dispositiu</small></button></li>`;
}
async function despresDeCopia(r, manual) {
  if (!r) return;
  if (!r.feta) {
    if (r.integritat) estat.copiaError = r.motiu;
    if (manual && r.motiu) avisa('No s\'ha fet la còpia: ' + r.motiu + '.');
    alertaCopia(); return;
  }
  estat.copiaError = null;
  if (r.vermelles.length) await fes(C.posaAlarma({ data: r.data, anterior: r.anterior, baixades: r.vermelles }), null, { desfes: false, auto: true });
  if (r.nota.length) await fes(C.posaNota({ data: r.data, anterior: r.anterior, baixades: r.nota }), null, { desfes: false, auto: true });
  if (manual) avisa(r.vermelles.length ? 'Còpia feta, però han desaparegut dades: mira Cabina.' : `Còpia de seguretat feta: l'arxiu i l'Excel, al Drive${r.paperera ? ` (${r.paperera === 1 ? 'una de vella' : r.paperera + ' fitxers vells'} a la paperera)` : ''}.`);
  alertaCopia();
}
// La còpia automàtica (ACT-566): en obrir i en tornar a primer pla, una consulta petita al Drive com a molt cada 15 minuts.
// Des de la ACT-750 (e), uns 10 s després d'obrir, amb la pantalla ja pintada i cap targeta a mitges (cap fulla oberta ni la
// pregunta de l'atenció a la safata): si n'hi ha, torna a mirar cada 5 s. Mentre es fa, La Cabina diu «Fent la còpia…».
// Si es tanca l'app a mitges, aquell dia no hi ha còpia i es torna a provar en obrir. El seu temps, a la prova de velocitat.
export const ESPERA_COPIA = 10e3;
let copiant = false, copiaMirada = 0, copiaEnEspera = null;
const aMitges = () => $('#full').classList.contains('obert') || !!document.querySelector('#s-safata.activa [data-sfatencio]');
async function copiaAuto() {
  if (copiaEnEspera || copiant || Date.now() - copiaMirada < 15 * 60e3) return;
  // primer, mirar (una consulta petita): l'exclamació es posa al dia de seguida, i si no toca còpia no s'espera res
  try { const cal = await C.toca(); alertaCopia(); if (!cal) { copiaMirada = Date.now(); return; } } catch { return; }
  if (copiaEnEspera || copiant) return;
  const prova = () => {
    if (aMitges()) { copiaEnEspera = setTimeout(prova, 5e3); return; }
    copiaEnEspera = null; copiaAutoAra();
  };
  copiaEnEspera = setTimeout(prova, +(sessionStorage.getItem('tria-banc-espera-copia') ?? ESPERA_COPIA));
}
async function copiaAutoAra() {
  if (copiant || Date.now() - copiaMirada < 15 * 60e3) return;
  copiaMirada = Date.now(); copiant = 'auto'; refrescaCabina();
  try { await despresDeCopia(await C.siToca(), false); }
  catch (e) { estat.copiaError = 'no s\'ha pogut fer: ' + e.message; alertaCopia(); }
  finally { copiant = false; refrescaCabina(); }
}
// La Cabina oberta es torna a pintar (la línia de la còpia).
function refrescaCabina() { if (estat.superficie === 'cabina') pintaCabina(); }
async function copiaAra() {
  if (copiant) { avisa('Ja s\'està fent una còpia.'); return; }
  copiant = 'ara'; avisa('Fent la còpia…');
  try { await despresDeCopia(await C.fes(), true); }
  catch (e) { estat.copiaError = 'no s\'ha pogut fer: ' + e.message; alertaCopia(); avisa('No s\'ha pogut fer la còpia: ' + e.message); }
  finally { copiant = false; refrescaCabina(); }
}
async function anysAlDia() {
  try { if (ANYS.calObrir(db())) { const r = await ANYS.recalculaAmbAnys({ avisa }); if (r.fet) avisa('Escoltes recalculades amb els fitxers d\'any.'); }
        await ANYS.mouMes(); } catch (e) { estat.anysError = e.message; } finally { estat.anysProgramat = false; }
}
async function descarregaExcel() {
  try {
    // ACT-841 (3): l'Excel descarregat porta les pistes de tots els anys, amb una barra de progrés (22/11, Ricard: «Mejor
    // la barra»): cada pas és un any baixat; el darrer, el fitxer. Cada any, més lent.
    let nAnys = 0;
    const t = await ANYS.ambTotsElsAnys(db(), (i, n, any) => { nAnys = n; PG.pinta(i - 1, n + 1, `Excel: afegint les pistes del ${any} (${i} de ${n})…`); });
    PG.pinta(nAnys, nAnys + 1, 'Excel: preparant el fitxer…');
    let b; try { b = await X.xlsx(t.db); } finally { t.tanca(); }
    PG.pinta(1, 1, 'Excel: preparant el fitxer…'); await new Promise(r => setTimeout(r, 300));   // que el 100 % es vegi
    const url = URL.createObjectURL(new Blob([b], { type: A.XLSX_MIME }));
    const a = document.createElement('a'); a.href = url; a.download = `la-meva-discoteca ${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60e3);
    avisa('Excel descarregat.');
  } catch (e) { avisa('No s\'ha pogut fer l\'Excel: ' + e.message); }
}

// La llista d'«Ignora sempre» (2-11): des de la ACT-911, «Pistes que s'ignoren sempre», subpantalla de La Cabina amb Tornar.
function htmlIgnorats() {
  const l = E.ignoraSempre(db()), ld = E.ignoraDiscs(db());
  return `<div class="cap"><h1 class="h-sub">Pistes que s'ignoren sempre</h1></div>
    <p class="subtitol">Tota pista que arriba amb un artista que comença per un d'aquests noms s'ignora sola i no compta al veredicte de la safata. El que tens a l'arxiu no s'ignora mai sol. Treure'n un val per al que arribi després: el que ja es va ignorar, s'hi queda.</p>
    ${l.length ? `<div class="llista-grup">${l.map(n => `<div class="membre"><span class="txt"><b>${esc(n)}</b></span>
      <button class="treu" data-treuignora="${esc(n)}">Treu-lo</button></div>`).join('')}</div>`
      : `<p class="gris">Cap artista. Es posa amb «Ignora», a una sessió de la safata.</p>`}
    <h2 style="margin-top:22px">Discos que s'ignoren sempre</h2>
    ${ld.length ? `<div class="llista-grup">${ld.map((x, i) => `<div class="membre"><span class="txt"><b>${esc(x.titol)}</b><small>${esc(x.artista || 'diversos artistes')}</small></span>
      <button class="treu" data-treuignoradisc="${i}">Treu-lo</button></div>`).join('')}</div>`
      : `<p class="gris">Cap disc. Es posa amb «Ignora», a la safata.</p>`}`;
}
function fullLloc() {
  obreFull(`<h3>On ets?</h3>
    <p>La màquina només necessita saber si ets a Lleida, que és on hi ha els discos físics, a dalt i a baix. A qualsevol altre lloc, només streaming.</p>
    <div class="canals">
      <button data-lloc="Lleida">A Lleida <small>${estat.lloc === 'Lleida' ? 'ara · ' : ''}físic i streaming</small></button>
      <button data-lloc="Fora">Fora de Lleida <small>${estat.lloc === 'Fora' ? 'ara · ' : ''}només streaming</small></button>
      <button data-gps="1">Mira-ho per la ubicació <small>${esc(estat.gps)}</small></button>
    </div>`);
}

// ───────── el lloc (§12) ─────────
const LLEIDA = [41.6176, 0.6200];
function km(a, b, c, d) { const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dg = r(d - b);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function posaLloc(v, nota) {
  estat.lloc = v; document.body.dataset.lloc = v; $('#llocTxt').textContent = v === 'Lleida' ? 'Lleida' : '';
  try { localStorage.setItem('tria-lloc', v); } catch {}
  if (nota !== false) avisa((v === 'Lleida' ? 'A Lleida: físic i streaming' : 'Fora de Lleida: només streaming') + (nota || ''));
}
function detectaLloc(manual) {
  if (!window.isSecureContext || !navigator.geolocation) { estat.gps = 'Aquest navegador no dona la ubicació.'; if (manual) { avisa(estat.gps); fullLloc(); } return; }
  navigator.geolocation.getCurrentPosition(p => {
    const v = km(p.coords.latitude, p.coords.longitude, LLEIDA[0], LLEIDA[1]) < 20 ? 'Lleida' : 'Fora';
    estat.gps = 'Mirat ara: ' + (v === 'Lleida' ? 'a Lleida' : 'fora de Lleida');
    if (v !== estat.lloc) posaLloc(v, ' (per la ubicació)'); else if (manual) avisa(estat.gps);
    if (manual) fullLloc();
  }, () => { estat.gps = 'Sense permís d\'ubicació: tria-ho a mà.'; if (manual) { avisa(estat.gps); fullLloc(); } },
  { timeout: 12000, maximumAge: 600000 });
}

// ───────── navegació ─────────
// El punt taronja de L'Afinació (ACT-769, opció A): sense número, encès sempre que la llista no és buida. Es calcula una mica
// després de pintar, una sola vegada per tanda de canvis, perquè la llista sencera no frena el toc.
let puntEnEspera = null;
// ACT-796: el punt ja no es recalcula a cada repintat (recórrer l'arxiu creix amb els anys, ACT-785): només en obrir l'arxiu
// (mostraMaquina, també en carregar-lo del Drive), després d'un canvi seu (fes sense auto) i en desfer.
let puntBrut = true;
function programaPunt() {
  clearTimeout(puntEnEspera);
  puntEnEspera = setTimeout(() => { const p = $('#afiPunt'); if (!p || !A.estat.db) return;
    try { p.hidden = !N.hiHaPerAfinar(db()); } catch { p.hidden = true; }
    p.dataset.calculs = (+p.dataset.calculs || 0) + 1; }, 120);   // quantes vegades s'ha calculat (el banc ho mira, ACT-796)
}
// L'Aparador (ACT-705): la pestanya del mig del Faristol, amb Artistes Preferents i Discos per escoltar. Obre la darrera
// subpantalla usada (ACT-706).
function aparador(v) {
  if (!N.SUBS_APARADOR.includes(v)) v = 'pref';
  if (estat.asub && estat.asub !== v) window.scrollTo(0, 0);
  estat.asub = v; N.apuntaAparador(v); apuntaPantalla();
  N.SUBS_APARADOR.forEach(k => { $('#atab-' + k)?.setAttribute('aria-selected', v === k); $('#a-' + k)?.classList.toggle('activa', v === k); });
}
function vesA(sup) {
  estat.superficie = sup; document.body.dataset.sup = sup;   // ACT-901: a Inici, ni Tornar ni títol petit (faristol.css)
  document.querySelectorAll('.superficie').forEach(s => s.classList.toggle('activa', s.id === 's-' + sup));
  document.querySelectorAll('nav.peu button').forEach(b => {
    const act = b.dataset.anar === sup || (sup === 'artista' && b.dataset.anar === 'faristol');
    if (act) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
  marcaEnrere();
  apuntaPantalla();
}
// Obra VI (ACT-883 b, c): Inici i Tornar. On és ara, per tornar-hi; Tornar surt només amb un pas enrere, i no a la safata ni a la
// pantalla de l'artista, que porten el seu «← Tornar» (decisió de construcció, per ratificar: no dos Tornar a la mateixa pantalla).
const llocAra = () => ({ sup: estat.superficie, sub: estat.sub, psub: estat.psub, csub: estat.csub || 'main' });
function marcaEnrere() {
  const t = $('#btTornar'); if (t) t.hidden = !INI.hiHaEnrere() || INI.enrereAInici() || ['artista', 'safata', 'entrada', 'inici'].includes(estat.superficie);   // obra IX (c), ACT-955
  $('#btInici')?.setAttribute('aria-pressed', String(estat.superficie === 'inici'));
  // ACT-901: a Inici, sense títol petit (amagat de debò, perquè l'espai el prenguin els botons de la dreta).
  if ($('#btInici') && estat.superficie !== 'entrada') $('#btInici').hidden = estat.superficie === 'inici';
}
function anarA(sup, sb) {
  if ($('#full').classList.contains('obert')) tancaFull();
  vesA(sup);
  if (sup === 'faristol' && sb) sub(sb);
  if (sup === 'prestatgeria') { pintaPrestatgeria(); if (sb) psub(sb); }
  if (sup === 'cabina') { estat.csub = sb === 'ign' ? 'ign' : 'main'; pintaCabina(); }
}
function obreInici() { if (estat.superficie === 'inici') return; INI.alPrincipi(); anarA('inici'); }   // ACT-901: el camí es buida
function tornaEnrere() { const l = INI.treu(); if (!l) { marcaEnrere(); return; } anarA(l.sup, l.sup === 'faristol' ? l.sub : l.sup === 'prestatgeria' ? l.psub : l.sup === 'cabina' ? l.csub : null); }
addEventListener('popstate', () => { if (INI.ignoraPop()) return; if (INI.hiHaEnrere()) tornaEnrere(); });
const SUBS = ['rot', 'pref', 'hist'];
function sub(v) {
  const de = SUBS.indexOf(estat.sub), a = SUBS.indexOf(v), p = $('#p-' + v);
  p.classList.remove('entra-dreta', 'entra-esquerra');
  if (a !== de) { void p.offsetWidth; p.classList.add(a > de ? 'entra-dreta' : 'entra-esquerra'); window.scrollTo(0, 0); }
  estat.sub = v;
  SUBS.forEach(k => { $('#tab-' + k).setAttribute('aria-selected', v === k); $('#p-' + k).classList.toggle('activa', v === k); });
  apuntaPantalla();
}
function lliscar(el, llista = SUBS, actual = () => estat.sub, ves = sub) {
  let toc = null;
  el.addEventListener('touchstart', e => {
    toc = null; if (e.touches.length !== 1 || arros || e.target.closest('input,.nansa')) return;
    toc = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  el.addEventListener('touchend', e => {
    if (!toc || arros) return;
    const dx = e.changedTouches[0].clientX - toc.x, dy = e.changedTouches[0].clientY - toc.y; toc = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < 1.6 * Math.abs(dy)) return;
    const i = llista.indexOf(actual()) + (dx < 0 ? 1 : -1);
    if (i >= 0 && i < llista.length) ves(llista[i]);
  }, { passive: true });
}

// ───────── els tocs ─────────
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  const d = t.dataset;

  // Els enllaços d'escoltar naveguen sols; aquí només s'apunta l'obertura (opció C de l'ordre).
  if (t.tagName === 'A') {
    if (d.propi) { e.preventDefault(); avisa(`Obre-ho tu a ${d.propi}: la màquina no en té l'adreça.`); }
    // ACT-1110: triar el canal d'un disc que no en tenia el desa i ja l'obre; «posa'l ara» contesta la pregunta i obre el disc.
    if (d.canalobre) { const x = estat.escoltant, c = d.canalobre; tancaFull();
      if (x?.id) setTimeout(() => fes(y => { D.canviaCanal(x.id, c)(y); D.obre(x.id)(y); }, CANALS[c].propi ? null : `Canal: ${CANALS[c].nom}. Queda recordat.`), 0); return; }
    const qr = d.sfq8 || d.sfq9;
    if (qr) { const id = parseInt(qr, 10); setTimeout(() => fes(y => { E.tocaReferencia(id)(y); D.obre(id)(y); }, null), 0); return; }
    if (d.escproper && t.closest('.bloc-proper-sortida')) { tancaFull(); return; }   // ACT-1135: ja està resolt
    if (d.obre) { const id = +d.obre; setTimeout(() => fes(D.obre(id), null), 0); if ($('#full').classList.contains('obert')) tancaFull(); }
    return;
  }
  if (t.disabled) return;
  const rot = id => D.edicio(db(), +id) || D.fitxa(db(), +id);

  if (d.tornafull || d.aranoproper) { tancaFull(); return; }   // «Ara no» (ACT-1135): la nota i la sortida ja són fetes
  if (t.id === 'avisBt') { const f = estat.ultima; estat.ultima = null; $('#avis').classList.remove('obert'); if (f) f(); return; }
  if (t.id === 'btConnecta' || d.connecta) { tancaFull(); connecta(true); return; }
  if (d.desaara) { tancaFull(); A.desaJa().then(r => { marcaDesat(r); if (r.desat) avisa('Desat al Drive.'); }); return; }
  if (t.id === 'btAjustos') { if (A.estat.db) obreCabina(); return; }
  if (t.id === 'btAlerta') { if (A.estat.db) obreCabina(document.body.dataset.alerta || 'copia'); return; }
  if (t.id === 'btLloc') { fullLloc(); return; }
  if (d.lloc) { estat.gps = 'Triat a mà.'; posaLloc(d.lloc); tancaFull(); return; }
  if (d.gps) { estat.gps = 'Mirant…'; detectaLloc(true); return; }
  if (t.id === 'btInici') { if (A.estat.db) obreInici(); return; }
  if (t.id === 'btTornar') { if (INI.hiHaEnrere()) { try { history.back(); } catch { tornaEnrere(); } } else marcaEnrere(); return; }
  if (d.menu) { const [s, sb] = d.menu.split(':'); estat.filtre = null; INI.empeny(llocAra()); anarA(s, sb || null); return; }
  if (t.id === 'btAfinacio') { if (!A.estat.db) return; if (estat.superficie === 'inici') INI.empeny(llocAra()); tancaFull(); vesA('prestatgeria'); if (estat.psub === 'afi') pintaPrestatgeria(); else psub('afi'); return; }
  if (d.asub) { aparador(d.asub); return; }
  if (d.novapila) { fullNovaPila(); return; }
  if (d.fitxapila) { fullFitxaPila(+d.fitxapila); return; }
  if (d.desanompila) { const nom = $('#inNomPila')?.value; if (!String(nom || '').trim()) { avisa('Posa-li nom.'); return; }
    tancaFull(); fes(RT.reanomenaPila(+d.desanompila, nom), `La Pila es diu «${String(nom).trim()}».`); pintaPiles(); return; }
  if (d.ctxnovapila) { const s = (estat.novaPilaCtx ||= new Set()); s.has(d.ctxnovapila) ? s.delete(d.ctxnovapila) : s.add(d.ctxnovapila); fullNovaPila(true); return; }
  if (d.desanovapila) { const nom = $('#inNovaPila')?.value, cx = [...(estat.novaPilaCtx || [])];
    if (!String(nom || '').trim()) { avisa('Posa-li nom.'); return; } if (!cx.length) { avisa('Tria almenys un context: per ell surten els discos de la Pila.'); return; }
    let id; fes(y => (id = P.creaPila(nom, cx)(y)), `Pila «${String(nom).trim()}» creada.`); estat.novaPilaCtx = null; tancaFull();
    try { localStorage.setItem(PILA, id); } catch {} pintaPiles(); return; }
  if (d.treupila) { const p = P.piles(db()).find(x => x.id === +d.treupila); if (!p) return; const n = P.entrades(db(), p.id).length;
    obreFull(`<h3>Treu la Pila «${esc(p.nom)}»?</h3><p>${n ? `Les seves ${n === 1 ? 'entrada' : n + ' entrades'} se'n van amb ella, també les ja escoltades.` : 'És buida.'} Tens «Desfés».</p>
      <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-treupilasi="${p.id}">Treu-la</button><button class="bt" data-tornafull="1">No</button></div>`); return; }
  if (d.treupilasi) { tancaFull(); fes(P.treuPila(+d.treupilasi), 'Pila treta.'); try { localStorage.removeItem(PILA); } catch {} pintaPiles(); return; }
  if (d.pila) { try { localStorage.setItem(PILA, d.pila); } catch {} pintaPiles(); return; }
  if (d.tocaentrada) { tocaEntrada(+d.tocaentrada); return; }
  if (d.edicionspila) { const x = P.entrades(db(), P.entrada(db(), +d.edicionspila)?.pila_id).find(e => e.id === +d.edicionspila); if (x) fullEdicionsPila(x); return; }
  if (d.afegeixpila) { fullAfegeixPila(+d.afegeixpila); return; }
  if (d.jaescoltats) { fullJaEscoltats(+d.jaescoltats); return; }
  if (d.afegeixtext) { const art = $('#pilaArt').value.trim(), tit = $('#pilaTit').value.trim();
    if (!art && !tit) { avisa('Escriu l\'artista i el títol.'); return; }
    tancaFull(); fes(P.afegeix(+d.afegeixtext, art, tit), r => r.album_id ? 'Afegit: és a l\'arxiu.' : 'Afegit com a text.'); return; }
  if (d.afegeixalbum) { const [pila, alb] = d.afegeixalbum.split(':').map(Number); tancaFull(); fes(P.afegeix(pila, null, null, alb), 'Afegit a la Pila.'); return; }
  if (d.afegeixapila) { fullTriaPila(+d.afegeixapila); return; }
  if (d.posaapila) { const [pila, ed] = d.posaapila.split(':').map(Number), x = rot(ed);
    if (x) { fes(P.afegeix(pila, null, null, x.album_id), 'Afegit a la Pila.'); const y = rot(ed); if (y) fullFitxa(y); } return; }   // ACT-813 (2.1): al moment, no quan acaba de desar
  if (d.treuentrada) { const ed = +d.fitxaed;
    fes(P.treu(+d.treuentrada), 'Tret de la Pila.', { desfes: false }); { const y = ed && rot(ed); if (y) fullFitxa(y); else tancaFull(); } return; }
  if (d.tornapila) { tancaFull(); fes(P.tornaALaPila(+d.tornapila), 'Torna a ser a la Pila, a dalt de tot.'); return; }
  if (t.id === 'btSafata') { if (!A.estat.db) return; if (estat.superficie !== 'safata') { estat.abansSafata = estat.superficie; N.apuntaAlcada('safata', { sup: estat.superficie }); } tancaFull(); vesA('safata'); pintaSafata(); llegeixEscoltes(); return; }
  if (d.tornasafata) { vesA(estat.abansSafata || 'faristol');
    if (estat.sotaSensePintar) {   // tornar a la pantalla de sota d'una safata recarregada (ACT-748): encara no s'ha pintat
      if (estat.superficie === 'prestatgeria') pintaPrestatgeria();
      if (estat.superficie === 'artista') { if (estat.fitxaSegell) pintaSegellA(estat.fitxaSegell); else if (estat.artista) pintaArtista(estat.artista); }
      I.omple(); delete estat.sotaSensePintar;
    }
    N.tornaAlcada('safata', { sup: estat.superficie });   // ACT-691: a la mateixa alçada
    return; }
  if (d.anar) { vesA(d.anar); if (d.anar === 'prestatgeria') pintaPrestatgeria(); return; }
  if (d.psub) { if ($('#full').classList.contains('obert')) tancaFull(); if (d.psub === 'tots') estat.rajola = null; psub(d.psub); return; }
  if (d.rajola) { estat.rajola = d.rajola; if (d.rajola === 'atzar') R.remena(); window.scrollTo(0, 0); pintaArxiu(); return; }
  if (d.rajoles) { estat.rajola = null; window.scrollTo(0, 0); pintaArxiu(); return; }
  if (d.ordreRj) { R.posaOrdreRajola(d.ordreRj, R.ordreRajola(d.ordreRj) === 'asc' ? 'desc' : 'asc'); pintaArxiu(); return; }
  if (d.sub) { if ($('#full').classList.contains('obert')) tancaFull(); sub(d.sub); return; }
  if (d.tornar) { const b = estat.abansArtista; estat.abansArtista = null; estat.fitxaSegell = null;   // obra VIII: on es venia
    if (b && b.sup && !['artista', 'entrada'].includes(b.sup)) { anarA(b.sup, b.sup === 'faristol' ? b.sub : b.sup === 'prestatgeria' ? b.psub : null);
      N.tornaAlcada('artista', { sup: b.sup, sub: b.sub }); if (b.fitxa) { const x = rot(b.fitxa); if (x) fullFitxa(x); } return; }
    vesA('faristol'); sub('pref'); aparador('pref'); N.tornaAlcada('artista', { sup: 'faristol', sub: 'pref' }); return; }   // ACT-691

  // Discos en Rotació
  if (t.id === 'btAfegeixDisc') { fullAfegeixDisc(); return; }
  if (t.id === 'btAfegeixArxiu') { fullAfegeixDisc(null, true); return; }
  if (d.noucanal) { estat.nouCanal = d.noucanal; estat.pintaCanals?.(); return; }
  if (d.desaama) {
    const art = $('#inArt').value.trim(), tit = $('#inTit').value.trim(), min = parseInt($('#inMin').value, 10);
    if (!art || !tit) { avisa('Calen l\'artista i el títol.'); return; }
    if ((!min || min < 1) && !D.trobaEdicio(db(), art, tit)) { avisa('Cap disc entra sense durada.'); return; }
    if (d.desaama === 'arxiu') { let r; tancaFull();
      fes(y => (r = RT.afegeixAlArxiu({ art, tit, min, canal: estat.nouCanal })(y)), () => r?.nou ? `${tit} és a l'arxiu` : `${tit} ja era a l'arxiu`);
      pintaPrestatgeria(); const x = r && rot(r.id); if (x) fullFitxa(x); return; }
    tancaFull(); vesA('faristol'); sub('rot');
    fes(D.posaEnRotacio({ art, tit, min, canal: estat.nouCanal }), r => r.nou ? `${tit} entra a En Rotació` : `${tit} ja era a l'arxiu: torna a la rotació amb la seva fitxa`);
    return;
  }
  if (d.fitxa) { const x = rot(d.fitxa); if (x) fullFitxa(x); return; }
  if (d.agrupa) { const x = rot(d.agrupa); if (x) { fullAgrupa(x); tornaA(x.id); } return; }
  if (d.agrupaamb) { const [id, amb] = d.agrupaamb.split('|').map(Number); const x = rot(id); if (!x) return;
    // L'error (un disc que ja és d'un altre grup) es mira abans d'escriure: un canvi que llança no s'ha de desar.
    const amb_ = D.albumsPerAgrupar(db(), x.album_id).find(y => y.id === amb);
    if (amb_?.conjunt && x.conjunt && amb_.conjunt !== x.conjunt) { avisa(`«${amb_.titol}» ja és al grup «${amb_.conjunt}». Treu-lo'n primer.`); return; }
    let r; fes(y => { r = D.agrupa(x.album_id, amb)(y); }, () => `Agrupats al grup «${titolGrup(r.grup, D.grup(db(), r.grup))}»`);
    if (r?.grup) fullGrup(r.grup); else fullFitxa(rot(id)); return; }
  if (d.nomgrup) { const x = rot(d.nomgrup); if (x?.conjunt) fullNomGrup(x); return; }
  if (d.desanomgrup || d.nomgrupauto) { const x = rot(estat.nomGrupDe); if (!x?.conjunt) return;
    const nom = d.nomgrupauto ? null : $('#inNomGrup')?.value.trim();
    if (d.desanomgrup && !nom) { avisa('Cal un nom. Per tornar al de la màquina, «Torna al de la màquina».'); return; }
    fes(D.posaNomGrup(x.conjunt, nom), nom ? 'El grup es diu «' + nom + '»' : 'El grup torna a portar el nom de la màquina'); fullGrup(x.conjunt); return; }
  if (d.treugrup) { const x = rot(d.treugrup); if (!x) return; const id = x.id;
    const nomVist = x.conjunt ? titolGrup(x.conjunt, D.grup(db(), x.conjunt)) : '';
    let r; fes(y => { r = D.treuDelGrup(x.album_id)(y); }, () => r?.desfet ? `Grup «${nomVist}» desfet: només hi quedava un disc` : `${x.titol}, fora del grup`);
    if (r && !r.desfet) fullGrup(r.grup); else fullFitxa(rot(id)); return; }
  if (d.durada) { const x = rot(d.durada); if (x) { fullDurada(x); tornaA(x.id); } return; }
  if (d.desadurada) { const x = rot(d.desadurada), m = parseInt($('#inDurada').value, 10);
    if (!x) return; if (!m || m < 1) { avisa('Cap disc es queda sense durada.'); return; }
    // Les escoltes es calculen amb la durada (Escolta.completitud): en canviar-la, es tornen a calcular (ACT-582, Variant Immersions).
    tancaFull(); fes(y => { D.canviaDurada(x.id, m, x.viva?.id)(y); recalculaEdicio(y, x.id); }, `Durada: ${m}′`); return; }
  if (d.escoltar) { const x = rot(d.escoltar); if (!x) return; tancaFull();
    fullEscoltar({ id: x.id, art: x.art, tit: CX.titPlay(x), min: x.min, canal: x.app_escolta, bc: x.bc, bce: x.bce, fisic: x.fisic }); return; }
  if (d.altrecanal) { fullEscoltar(estat.escoltant, true); return; }
  if (d.canvicanal) {
    const x = estat.escoltant; if (!x) return;
    x.canal = d.canvicanal;
    if (x.id) fes(D.canviaCanal(x.id, x.canal), `Canal: ${CANALS[x.canal].nom}. Queda recordat.`);
    fullEscoltar(x); return;
  }
  if (d.fisic) { const x = estat.escoltant; tancaFull(); if (x?.id) fes(D.obre(x.id), 'Bona escolta.', { desfes: false }); return; }
  if (d.treure) {
    const x = rot(d.treure); if (!x) return; delete $('#full').dataset.encaraNo;
    estat.abansSortida = A.estat.db.export();
    if (x.viva) { fullPart(x); return; }
    fes(D.treu(x.id), `${x.titol} fora de rotació`, { abans: estat.abansSortida }); fullPuntuar(x); return;
  }
  if (d.punt !== undefined) { const id = +d.id; delete $('#full').dataset.encaraNo; estat.sortint = null; estat.tagsSortida = null;
    const nom = D.ESCALA.find(([, v]) => v === +d.punt)[0], x = D.fitxa(db(), id), bloc = x && PR.portaBlocProper(db(), x.artista_id);   // ACT-915
    if (!bloc) tancaFull();
    fes(D.puntua(id, +d.punt), 'Puntuat: ' + nom, { abans: estat.abansSortida }).then(() => { if (bloc) blocProperSortida(id, d.punt); }); return; }
  if (d.puntencara) { const id = +d.puntencara; delete $('#full').dataset.encaraNo; estat.sortint = null; estat.tagsSortida = null;
    const x = D.fitxa(db(), id), bloc = x && PR.portaBlocProper(db(), x.artista_id);   // ACT-915 (2): amb «Encara no», igual
    if (!bloc) tancaFull();
    fes(D.encaraNo(id), 'Sense nota, de moment. Tornarà.', { abans: estat.abansSortida }).then(() => { if (bloc) blocProperSortida(id, 'encara'); }); return; }
  if (d.torna) { delete $('#full').dataset.encaraNo; estat.sortint = null; estat.tagsSortida = null; tancaFull(); fes(D.tornaARotacio(+d.torna), 'Torna a la rotació', { abans: estat.abansSortida, proper: false }); return; }
  if (d.espera) { tancaFull(); fes(D.deixaEsperant(+d.espera), 'La caixa queda esperant', { abans: estat.abansSortida }); return; }
  if (d.treuedicio) { const id = +d.treuedicio; const x = rot(id); tancaFull(); fes(D.treu(id), 'Fora de rotació', { abans: estat.abansSortida }); if (x) fullPuntuar(x); return; }
  if (d.seguent) { const [id, n] = d.seguent.split(':').map(Number); tancaFull(); fes(D.posaPart(id, n), 'La part ' + n + ' entra en rotació', { abans: estat.abansSortida }); return; }
  if (d.repren) { const x = rot(d.repren); tancaFull(); if (x) fullRepren(x); return; }
  if (d.reprenpart) { const [id, n] = d.reprenpart.split(':').map(Number); tancaFull(); fes(D.posaPart(id, n), 'La part ' + n + ' entra en rotació'); return; }
  if (d.fespref) { const aid = +d.fespref; tancaFull(); fes(D.afegeixPreferentId(aid), 'Afegit a Artistes Preferents'); sub('pref'); return; }

  // Les Llistes de reproducció (ACT-632 a ACT-635)
  if (d.llista) { fullLlista(+d.llista); return; }
  if (d.nomllista) { fullNomLlista(+d.nomllista); return; }
  if (d.desanomllista) { const id = +d.desanomllista, nom = $('#inNomLlista')?.value.trim();
    if (!nom) { avisa('Cal un nom.'); return; }
    const altra = L.perNom(db(), nom); if (altra && altra.id !== id) { avisa(`Ja hi ha una llista que es diu «${altra.nom}».`); return; }
    fes(L.canviaNom(id, nom), `La llista es diu «${nom}»`); fullLlista(id); return; }
  if (d.treucanco) { const id = estat.llistaOberta; fes(L.treuCanco(+d.treucanco), 'Cançó fora de la llista'); if (id) fullLlista(id); return; }
  if (d.esborrallista) { const l = L.llista(db(), +d.esborrallista); if (!l) return; tancaFull();
    fes(L.esborra(l.id), `Llista «${l.nom}» esborrada. Les seves cançons tornen a ser soltes.`); return; }
  if (d.sfllistaobre !== undefined) { estat.nomLlistaDe = d.sfllistaobre ? +d.sfllistaobre : null; estat.nomLlistaTxt = ''; refrescaLlista(); if (estat.nomLlistaDe) setTimeout(() => $('#inLlista')?.focus(), 30); return; }
  if (d.sfllistanova) { const c = targetaDe(d.sfllistanova); if (!c) return; const nom = $('#inLlista')?.value.trim();
    if (!nom) { avisa('Cal un nom.'); return; }
    const ids = restaDe(c); if (!ids.length) return;
    estat.nomLlistaDe = null; estat.nomLlistaTxt = '';
    fes(L.crea(nom, ids), r => r.existia ? `Ja hi havia «${r.nom}»: ${r.noves ? (r.noves === 1 ? 'una cançó afegida' : r.noves + ' cançons afegides') : 'ja hi eren totes'}`
                                         : `Llista «${r.nom}», amb ${r.noves === 1 ? 'una cançó' : r.noves + ' cançons'}. És a Prestatgeria, Agrupacions.`);
    refrescaLlista(); return; }
  if (d.sfllistasi) { const [clau, id] = d.sfllistasi.split('|').map(Number), c = targetaDe(clau); if (!c) return;
    const ids = restaDe(c); if (!ids.length) return;
    const nom = L.llista(db(), id)?.nom || 'la llista';
    fes(L.confirma(id, ids), r => `És ${nom}${r.noves ? ': ' + (r.noves === 1 ? 'una cançó afegida' : r.noves + ' cançons afegides') + ' al final' : ''}`);
    refrescaLlista(); return; }

  if (d.esborradisc) { const x = rot(d.esborradisc); if (!x) return;
    obreFull(`<h3>Esborrar «${esc(x.titol)}»?</h3><p>${esc(x.art)}${x.nom_edicio ? ' · ' + esc(x.nom_edicio) : ''} · ${x.durada_total}′</p>
      <p>No té escoltes, ni nota, ni és en rotació, ni en cap grup. S'esborra la fitxa${x.parts.length ? ' amb les seves parts' : ''}; l'artista es queda. Tens «Desfés», i la còpia del Drive.</p>
      <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-esborradiscsi="${x.id}">Sí, esborra'l</button><button class="bt discret" data-tornafull="1">No</button></div>`);
    return; }
  if (d.esborradiscsi) { const x = rot(d.esborradiscsi); if (!x) return; tancaFull();
    fes(D.esborraEdicio(x.id), `«${x.titol}» esborrat`); return; }

  // L'afinació a la fitxa (v1.49)
  if (d.perafinar) { const id = +d.perafinar; fes(F.marcaPerAfinar(id), 'Marcat per afinar: és a Afinació fins que toquis «Ja està afinat».'); const x = rot(id); if (x) fullFitxa(x); return; }
  // ACT-696: la durada sospitosa, des de la safata o des de la fitxa.
  if (d.posadurada) { const [id, m] = d.posadurada.split(':').map(Number); const obert = $('#full').classList.contains('obert');
    fes(y => { D.canviaDurada(id, m)(y); recalculaEdicio(y, id); }, `Durada: ${m}′`); if (obert) { const x = rot(id); if (x) fullFitxa(x); } return; }
  if (d.durabona) { const id = +d.durabona; const obert = $('#full').classList.contains('obert');
    fes(E.confirmaDurada(id), 'Durada confirmada: no tornarà a avisar mentre no la canviïs.'); if (obert) { const x = rot(id); if (x) fullFitxa(x); } return; }
  if (d.jaafinat) { const id = +d.jaafinat; fes(F.jaAfinat(id), 'Afinat'); const x = rot(id); if (x) fullFitxa(x); return; }
  if (d.generefitxa) { const x = rot(d.generefitxa); if (x) { estat.gen = null; fullGenere(x); } return; }
  if (d.comaltres) { const s = estat.comAltres; if (s) tocaGenere(g => { g.generes = [...s.generes]; }); return; }
  if (d.altrabranca) { t.outerHTML = `<span class="nou-idioma"><input id="inBranca" type="text" autocomplete="off" placeholder="p. ex. Electrònica"><button data-desabranca="1">Afegeix</button></span>`;
    setTimeout(() => $('#inBranca')?.focus(), 30); return; }
  if (d.desabranca || d.brancaigualment) { const v = d.brancaigualment || BR.brancaCanonica(db(), $('#inBranca')?.value); if (!v) { avisa('Escriu el nom de la branca.'); return; }
    // ACT-809 (b): si el nom ja és un subgènere, s'avisa i tria ell.
    const sg = !d.brancaigualment && !BR.branques(db()).includes(v) && BR.esSubgenere(db(), v);
    if (sg) { const g = estat.gen; obreFull(`<h3>«${esc(v)}» ja és un subgènere</h3><p>Si la crees com a branca, hi haurà dues coses amb el mateix nom: la branca i el subgènere.</p>
        <div class="barra-accions" style="position:static;padding:4px 0 0"><button class="bt principal" data-brancaigualment="${esc(v)}">Crea-la igualment</button>
        <button class="bt" data-tornagenere="${g?.id}">No</button></div>`); return; }
    if (!estat.gen?.generes.includes(v)) tocaGenere(g => { g.generes.push(v); }); else { const x = D.fitxa(db(), estat.gen.id); if (x) fullGenere(x); }
    return; }
  if (d.renombranca) { fullRenomBranca(d.renombranca); return; }
  if (d.desarenombranca) { const vell = estat.renomBranca, nou = $('#inRenomBranca')?.value, g = estat.gen; if (!vell || !g) return;
    let r; fes(y => (r = BR.reanomenaBranca(vell, nou)(y)), x => x.fos ? `Fosos: tot és «${x.nom}» (${x.albums === 1 ? 'un disc' : x.albums + ' discos'}).` : `Ara es diu «${x.nom}».`, { desfes: false });
    if (r) { const k = F.clauSubgenere(vell); g.generes = [...new Map(g.generes.map(x => F.clauSubgenere(x) === k ? r.nom : x).map(x => [F.clauSubgenere(x), x])).values()]; }
    estat.renomBranca = null; const x = D.fitxa(db(), g.id); if (x) fullGenere(x); return; }
  if (d.genbr) { tocaGenere(g => { const i = g.generes.indexOf(d.genbr); if (i >= 0) g.generes.splice(i, 1); else g.generes.push(d.genbr); }); return; }
  if (d.genamunt) { tocaGenere(g => { const i = +d.genamunt; [g.generes[i - 1], g.generes[i]] = [g.generes[i], g.generes[i - 1]]; }); return; }
  if (d.gentreu) { tocaGenere(g => { g.generes.splice(+d.gentreu, 1); }); return; }
  if (d.genll) { tocaGenere(g => { const i = g.llenguatge.indexOf(d.genll); if (i >= 0) g.llenguatge.splice(i, 1); else g.llenguatge.push(d.genll); }); return; }
  if (d.genfo) { tocaGenere(g => { const i = g.formacio.indexOf(d.genfo); if (i >= 0) g.formacio.splice(i, 1); else g.formacio.push(d.genfo); }); return; }
  // Els subgèneres (ACT-733): tocar-ne un el posa o el treu; «＋ Altre» n'escriu un de nou.
  if (d.gensub) { tocaGenere(g => { const i = g.subgeneres.indexOf(d.gensub); if (i >= 0) g.subgeneres.splice(i, 1); else g.subgeneres.push(d.gensub); }); return; }
  if (d.altresub) { t.outerHTML = `<span class="nou-idioma"><input id="inSub" type="text" autocomplete="off" placeholder="p. ex. field recordings"><button data-desasub="1">Afegeix</button></span>`;
    setTimeout(() => $('#inSub')?.focus(), 30); return; }
  if (d.tornagenere) { const x = D.fitxa(db(), +d.tornagenere); if (x) fullGenere(x); return; }
  if (d.renomsub) { fullRenomSub(d.renomsub); return; }
  if (d.desarenomsub) { const r = estat.renomSub, nou = $('#inRenomSub')?.value; if (!r) return;
    const f = F.fusioSubgenere(db(), r.vell, nou); if (!f) { avisa('Escriu el nom nou.'); return; }
    if (F.clauSubgenere(f.nom) === F.clauSubgenere(r.vell) && f.nom === r.vell) { const x = D.fitxa(db(), estat.gen.id); if (x) fullGenere(x); return; }
    if (f.fos) { fullRenomSub(r.vell, { nom: f.nom, escrit: nou }); return; }
    reanomenaSub(r.vell, nou); return; }
  if (d.fonsub) { const r = estat.renomSub; if (r?.nou) reanomenaSub(r.vell, r.nou); return; }
  if (d.desasub) { const v = F.subgenereCanonic(db(), $('#inSub')?.value); if (!v) { avisa('Escriu un subgènere.'); return; }
    tocaGenere(g => { if (!g.subgeneres.includes(v)) g.subgeneres.push(v); }); return; }
  // Les fulles de la fitxa nova (ACT-734, ACT-736)
  if (d.tagsfitxa) { const x = rot(d.tagsfitxa); if (x) fullTags(x); return; }
  if (d.unifica) { const x = rot(d.unifica); if (x) fullUnifica(x); return; }
  if (d.formatsfitxa) { const x = rot(d.formatsfitxa); if (x) fullFormats(x); return; }
  if (d.divideix) { fullDivideix(+d.divideix); return; }   // obra IX b
  if (d.divjunta) { const v = estat.divideix; if (!v) return; llegeixNomsDivideix(); const i = +d.divjunta;
    // juntar el disc i amb l'anterior: pren el grup de l'anterior; separar-lo: grup nou per a ell i els que el segueixen junts
    const g = v.prop[i].grup === v.prop[i - 1].grup;
    if (!g) { const vell = v.prop[i].grup; for (let k = i; k < v.prop.length && v.prop[k].grup === vell; k++) v.prop[k].grup = v.prop[i - 1].grup; }
    else { const nou = Math.max(...v.prop.map(p => p.grup)) + 1, vell = v.prop[i].grup; for (let k = i; k < v.prop.length && v.prop[k].grup === vell; k++) v.prop[k].grup = nou; v.prop[i].nom = v.discos[i].titol || 'CD ' + v.discos[i].n; }
    pintaDivideix(); return; }
  if (d.divdesa) { const v = estat.divideix; if (!v) return; llegeixNomsDivideix();
    const parts = PP.partsDeLaProposta(v.discos, v.prop); if (parts.length < 2) return;
    fes(PP.divideix(v.id, parts), r => r?.error || `Dividit en ${parts.length} parts.`);
    estat.divideix = null; const z = D.fitxa(db(), v.id); if (z) fullFitxa(z); return; }   // torna a la fitxa al moment (ACT-813)
  if (d.formatfitxa) { const [id, f] = d.formatfitxa.split('|'); const x = rot(id); if (!x) return;
    let nous = x.formats.includes(f) ? x.formats.filter(y => y !== f) : [...x.formats, f];
    if (f === 'SACD' && !x.formats.includes(f) && !nous.includes('CD')) nous = [...nous, 'CD'];   // obra IX b (ACT-962): un SACD porta també CD
    fes(y => y.run('UPDATE edicio SET formats = ? WHERE id = ?', [nous.length ? JSON.stringify(nous) : null, x.id]), null, { desfes: false });
    const z = rot(id); if (z) fullFormats(z); return; }
  if (d.escoltesfitxa) { const x = rot(d.escoltesfitxa); estat.corrAtencio = null; if (x) fullEscoltes(x); return; }
  if (d.escoltama) { const x = rot(d.escoltama); if (x) fullEscoltaMa(x); return; }
  if (d.atencioma) { estat.atencioMa = d.atencioma; document.querySelectorAll('#atencioMa button').forEach(b => b.classList.toggle('triat', b.dataset.atencioma === d.atencioma)); return; }
  if (d.desaescoltama) { const id = +d.desaescoltama, c = $('#selCanalMa').value, canal = c === 'streaming' ? $('#selAppMa').value : c;
    const inici = new Date($('#inIniciMa').value), ctx = $('#selCtxMa').value || null;
    if (isNaN(inici)) { avisa('Cal l\'hora d\'inici.'); return; }
    if (!d.forca) { const x = EM.duplicat(db(), id, inici); if (x) {
      $('#avisDupMa').hidden = false;
      $('#avisDupMa').innerHTML = `<div class="avis-durada"><b>Potser ja hi és.</b> ListenBrainz ja té una escolta d'aquest disc a les ${hm(x.data_hora)} del ${new Date(x.data_hora).toLocaleDateString('ca-ES', { day: 'numeric', month: 'short' })}.
        <div class="barra-accions" style="position:static;padding:6px 0 0"><button class="bt" data-desaescoltama="${id}" data-forca="1">Apunta-la igualment</button></div></div>`; return; } }
    const at = ctx ? E.atencioDe(ctx) : null;   // obra X (ACT-972): l'atenció surt del context, ja no es pregunta
    fes(EM.apunta({ edicioId: id, canal, inici, context: ctx, atencio: at, forca: true }), 'Escolta apuntada');
    const x = rot(id); if (x) fullEscoltes(x); return; }
  if (d.corregeix) { const [ed, u] = d.corregeix.split('|').map(Number); estat.corrAtencio = null; fullCorregeix(ed, u); return; }
  if (d.corrctx || d.corratencio) {
    const [ed, u, id, val] = (d.corrctx || d.corratencio).split('|'); const x = rot(ed); if (!x) return;
    if (d.corrctx && E.preguntaAtencio(val)) { estat.corrAtencio = { id: +id, ctx: val }; fullCorregeix(+ed, +u); return; }
    const ctx = d.corrctx ? val : estat.corrAtencio?.ctx, at = d.corratencio ? val : null; estat.corrAtencio = null;
    if (!ctx) return;
    fes(E.corregeixEscolta(+id, ctx, at), r => `Escolta corregida: ${r?.ctx || ctx}`); fullEscoltes(rot(ed)); return; }
  if (d.juntar) { const x = rot(d.juntar); if (x) fullTriaIdentitat(x, 'junta'); return; }
  if (d.espart) { const x = rot(d.espart); if (x) fullTriaIdentitat(x, 'part'); return; }
  if (d.juntaamb) { const [de, a] = d.juntaamb.split('|').map(Number), m = F.noEsPotJuntar(db(), de, a);
    if (m === 'caixa') { fullEsPartDe(de, a, true); return; }
    if (m) { avisa('No es pot juntar: ' + (m === 'parts' ? 'té parts.' : m + '.')); return; }
    fullConfirmaJunta(de, a, F.duraMoltMes(db(), de, a)); return; }
  if (d.juntasi) { const [de, a] = d.juntasi.split('|').map(Number), x = rot(de), y = rot(a); if (!x || !y || F.noEsPotJuntar(db(), de, a)) return;
    tancaFull();
    fes(F.junta({ de, a }), `«${x.titol}» és «${y.titol}»: juntats en una sola fitxa.`).catch(e => avisa(e.message));
    const z = rot(a); if (z) fullFitxa(z); return; }
  if (d.espartamb) { const [de, a] = d.espartamb.split('|').map(Number); if (de === a) return; fullEsPartDe(de, a); return; }
  if (d.espartpart || d.espartnova) {
    const [de, a, pid] = (d.espartpart || d.espartnova).split('|').map(Number), x = rot(de), y = rot(a); if (!x || !y) return;
    const numero = d.espartnova ? Math.round(Number($('#inNumPart')?.value)) : null;
    if (d.espartnova && !(numero > 0)) { avisa('Cal el número de la part.'); return; }
    if (d.espartnova && F.partsDe(db(), a).some(p => p.numero === numero)) { avisa(`Ja hi ha la part ${numero}: tria-la a la llista, o un altre número.`); return; }
    tancaFull();
    fes(F.esPart({ de, a, partId: d.espartpart ? pid : null, numero }), r => `«${x.titol}» és la part ${r?.part?.numero ?? numero ?? ''} de «${y.titol}».`).catch(e => avisa(e.message));
    const z = rot(a); if (z) fullFitxa(z); return; }
  if (d.grup) { fullGrup(d.grup); return; }
  if (d.grupplay) { fullGrupEscolta(d.grupplay); return; }
  if (d.fitxagrup) { fullGrup(d.fitxagrup); return; }

  // La safata: la pregunta 2 (§8.10, ACT-469). Confirmar o triar una altra edició queda recordat a l'edició.
  if (d.q2si) { const [clau, id] = [d.q2si.slice(0, d.q2si.lastIndexOf('|')), +d.q2si.slice(d.q2si.lastIndexOf('|') + 1)];
    const q = E.preguntes2(db()).find(x => x.clau === clau); if (!q) return;
    const ed = q.candidates.find(c => c.id === id);
    fes(x => { E.confirmaEdicio(id, q)(x); return E.recalcula(x, { desDe: q.primera }); }, `${q.album || q.pista}: és ${ed ? ed.titol + (ed.nom_edicio ? ' (' + ed.nom_edicio + ')' : '') : 'aquesta edició'}. Queda recordat.`);
    return; }
  // les targetes de sessió
  if (d.sfctx) { const [clau, ctx] = d.sfctx.split('|');
    if (E.preguntaAtencio(ctx)) { (estat.ctxTmp ||= {})[clau] = ctx; pintaSafata(); return; }
    const tg = tgDe(clau), ids = idsDe(clau, tg); if (!ids.length) { avisa('Toca primer una portada.'); return; }
    const qui = deQui(clau, tg); if (estat.sfFora) delete estat.sfFora[clau.slice(1)];
    fes(E.contesta(ids, ctx, null, qui), ctx === 'No ho sé' ? 'No ho sé' : ctx); return; }
  if (d.sfatencio) { const [clau, b] = d.sfatencio.split('|'), ctx = estat.ctxTmp?.[clau]; if (!ctx) return; delete estat.ctxTmp[clau];
    const tg = tgDe(clau), ids = idsDe(clau, tg); if (!ids.length) return;
    fes(E.contesta(ids, ctx, b, deQui(clau, tg)), r => r.ctx === 'Llit' && ctx === 'Casa' ? 'Casa, dormint: queda com a Llit' : ctx + ' · ' + b); return; }
  if (d.sfctxdesfes) { delete estat.ctxTmp[d.sfctxdesfes]; pintaSafata(); return; }
  if (d.sftots) { const t_ = (estat.ctxTots ||= {}); t_[d.sftots] = !t_[d.sftots]; pintaSafata(); return; }
  // Obra XXVIII (ACT-1107): obrir un llom, el «···», i tocar una portada: la deixa fora o l'hi torna, sense repintar la safata; si ja
  // és contestada, es torna a preguntar només ella.
  if (d.sfobre) { estat.sfOberta = +d.sfobre; delete estat.sfIgn; pintaSafata();
    const x = document.querySelector(`[data-sftg="${CSS.escape(d.sfobre)}"]`); if (x) { x.classList.add('entra'); const y = x.getBoundingClientRect().top; if (y < 70 || y > innerHeight * .5) x.scrollIntoView({ block: 'start' }); x.querySelector('button')?.focus({ preventScroll: true }); } return; }
  if (d.sfignoramenu) { estat.sfIgn = estat.sfIgn === d.sfignoramenu ? null : d.sfignoramenu; pintaSafata(); return; }
  if (d.sftria) { const i = d.sftria.indexOf('|'), clau = d.sftria.slice(0, i), quin = d.sftria.slice(i + 1), c = targetaDe(clau), x = c && plega(c.discos).find(y => y.clau === quin); if (!x) return;
    if (x.contestat) { fes(E.reobre(x.scr.map(z => z.id)), `${x.titol}: torna a preguntar-se`); return; }
    const f = (estat.sfFora ||= {})[clau] ||= new Set(); if (f.has(quin)) f.delete(quin); else f.add(quin);
    t.classList.toggle('fora', f.has(quin)); t.classList.toggle('triat', !f.has(quin)); t.setAttribute('aria-pressed', !f.has(quin));
    const m = t.closest('[data-sftg]')?.querySelector('.sf-peu + .sf-menu');   // les opcions d'«Ignora» són de les portades d'abans: es plega
    if (m) { delete estat.sfIgn; m.remove(); const b = t.closest('[data-sftg]').querySelector('[data-sfignoramenu]'); b.setAttribute('aria-expanded', 'false'); b.querySelector('span:last-child').textContent = '▾'; }
    const p = t.closest('[data-sftg]')?.querySelector('[data-sfq]'); if (p) p.textContent = preguntaDe(c); return; }
  if (d.sfignora) { const ids = idsDe(d.sfignora, tgDe(d.sfignora)); if (!ids.length) { avisa('Toca primer una portada.'); return; }
    if (estat.sfFora) delete estat.sfFora[d.sfignora.slice(1)]; delete estat.sfIgn;
    fes(E.ignora(ids), 'Ignorat. No compta i no tornarà.'); return; }
  if (d.sfignoradisc) { const c = tgDe(d.sfignoradisc).find(x => 't' + x.clau === d.sfignoradisc), l = c ? discsDeFora(c) : []; if (!l.length) { avisa('Toca primer una portada.'); return; }
    if (l.length === 1) { ignoraSempreDisc(l[0]); return; }
    obreFull(`<h3>Ignora sempre un disc</h3><p>Quan torni a sonar, s'ignorarà sol. La llista és a Cabina, per treure'l.</p>
      <div class="canals">${l.map(x => `<button data-ignoradisc="${esc(x.clau)}">${esc(x.album)} <small>${esc(x.artista || '')}</small></button>`).join('')}</div>`); return; }
  if (d.ignoradisc) { const x = IG.disc(db(), mbCache, d.ignoradisc); tancaFull(); if (x) ignoraSempreDisc(x); return; }
  if (d.sfignorasempre) { const arts = IG.deFora(db(), artistesDe(d.sfignorasempre)); if (!arts.length) { avisa('Aquestes pistes no porten nom d\'artista.'); return; }
    if (arts.length === 1) { ignoraSempreArt(arts[0]); return; }
    obreFull(`<h3>Ignora sempre</h3><p>Tot el que arribi amb un artista que comenci per aquest nom s'ignorarà sol. La llista és a Cabina, per treure'n un nom.</p>
      <div class="canals">${arts.map(a => `<button data-ignoraart="${esc(a)}">${esc(a)}</button>`).join('')}</div>`); return; }
  if (d.ignoraart) { if (t.closest('#full')) tancaFull(); ignoraSempreArt(d.ignoraart); return; }
  if (d.treuignora) { const nom = d.treuignora; fes(E.treuIgnoraSempre(nom), `«${nom}» ja no s'ignora sol. El que ja estava ignorat, s'hi queda.`).then(() => pintaCabina()); return; }
  if (d.ignorats) { INI.empeny(llocAra()); estat.csub = 'ign'; pintaCabina(); window.scrollTo(0, 0); marcaEnrere(); return; }
  if (d.cabina) { obreCabina(); return; }
  if (d.copiaara) { copiaAra(); return; }
  if (d.excel) { descarregaExcel(); return; }
  if (d.alarmaok) { fes(C.treuAlarma, 'D\'acord. La propera còpia torna a rotar.', { desfes: false }).then(() => pintaCabina()); return; }
  if (d.notaok) { fes(C.treuNota, 'Entesos.', { desfes: false }); return; }
  if (d.sfresolta) { obreResolta(+d.sfresolta); return; }
  if (d.sfreobre) { tancaFull(); fes(E.reobre(d.sfreobre.split(',').map(Number)), 'Torna a la safata'); return; }
  if (d.canviaedicio) { const x = D.fitxa(db(), +d.canviaedicio), dins = !!t.closest('#full'); if (x) { fullEdicio(x); if (dins) tornaA(x.id); } return; }   // dins: abans de repintar (el botó ja no hi és)
  if (d.triaedicio) { const [de, a] = d.triaedicio.split(':').map(Number); preguntaCorreccio(de, a); return; }
  if (d.novaedicio) { const de = +d.novaedicio, min = parseInt($('#inEdMin').value, 10), nom = $('#inEdNom').value.trim();
    if (!min || min < 1) { avisa('Cap disc entra sense durada.'); return; }
    let a; fes(y => { a = E.creaEdicio(de, { nom, minuts: min })(y); }, null, { desfes: false }).then(() => preguntaCorreccio(de, a)); return; }
  if (d.correccio) { const [de, a, si] = d.correccio.split(':').map(Number); tancaFull();
    fes(E.canviaEdicio({ de, a, correccio: !!si }), si ? 'Corregit: les escoltes i la nota són de l\'altra edició' : 'Canviada l\'edició en rotació'); return; }
  // Obra XXVII: el ▶ com a pista, i «Són d'un disc que ja tinc».
  if (d.sdplay) { const [que, id, o] = d.sdplay.split('|'), p = SD.propostes(db()).find(x => x.clau === id + '|' + o); if (!p) { pintaSafata(); return; }
    if (que === 'si') fes(SD.confirma(p.id, p.noms), `${p.titol}: ${p.noms.length === 1 ? 'queda recordat' : 'les seves cançons queden recordades'}.`);
    else if (que === 'no') fes(SD.noHoSon(p.clau), `D'acord: no són de ${p.titol}.`);
    else { const seus = new Set(p.noms.map(x => x.clau)); obreSonDisc(p.noms.map(x => { const s = SD.propietat(db(), x); return { ...s, album: x.album, recording_msid: x.recording_msid, clau: x.clau }; }), seus); }
    return; }
  if (d.sdobre) { const k = d.sdobre.startsWith('k:') ? d.sdobre.slice(2) : null;
    if (k) { const x = E.preguntes2(db()).find(y => y.clau === k) || (l => [...l.nous, ...l.soltes].find(y => y.clau === k))(E.discosNous(db(), mbCache)); if (x) obreSonDisc([x]); return; }
    const c = targetaDe(d.sdobre); if (c) obreSonDisc(senseDisc(c).map(x => ({ clau: clauDisc(x), album: x.scr[0].album, recording_msid: x.scr[0].recording_msid, titol: x.titol, art: x.art }))); return; }
  if (d.sdnom) { const st = estat.sonDisc; if (!st) return; if (st.tria.has(d.sdnom)) st.tria.delete(d.sdnom); else st.tria.add(d.sdnom);
    t.classList.toggle('triat', st.tria.has(d.sdnom)); t.setAttribute('aria-pressed', st.tria.has(d.sdnom)); return; }
  if (d.sddisc) { const st = estat.sonDisc, ns = st?.noms.filter(x => st.tria.has(x.clau)) || []; if (!ns.length) { avisa('Marca alguna cançó.'); return; }
    const x = D.fitxa(db(), +d.sddisc); tancaFull(); fes(SD.confirma(+d.sddisc, ns), `${x.titol}: ${ns.length === 1 ? 'una cançó hi queda recordada' : ns.length + ' cançons hi queden recordades'}.`); return; }
  if (d.sfdisc) { fes(E.declaraDisc(d.sfdisc), 'És un disc: et pregunto la durada a dalt'); return; }
  // el disc nou
  if (d.sfcanal) { const i = d.sfcanal.lastIndexOf('|'), k = d.sfcanal.slice(0, i), c = d.sfcanal.slice(i + 1);
    (estat.nouCanalDe ||= {})[k] = c; delete estat.altreCanalDe; pintaSafata(); return; }
  // El canal d'un disc que ja és a l'arxiu, des de la safata (targeta oberta o «Canvia» d'una resolta): el mateix camp
  // que a la fitxa (Edició.App d'escolta). Queda recordat i és el que proposarà als discos nous del mateix artista.
  if (d.sfcanaldisc) { const x = rot(d.sfcanaldisc); if (!x) return; estat.canalDes = 'safata'; delete estat.altreCanalDe; fullCanal(x); return; }
  if (d.obrealtrecanal) { const [on, v] = d.obrealtrecanal.split(/\|(.*)/s);
    estat.altreCanalDe = on + ':' + v;
    if (on === 'nou') { pintaSafata(); } else { const x = rot(v); if (x) fullCanal(x); }
    setTimeout(() => $('#inCanalNou')?.focus(), 0); return; }
  if (d.afegeixcanal) { const [on, v] = d.afegeixcanal.split(/\|(.*)/s), nom = $('#inCanalNou')?.value.trim();
    if (!nom) { avisa('Cal un nom.'); return; }
    const base = Object.keys(CANALS).find(k => !CANALS[k].propi && CANALS[k].nom.toLowerCase() === nom.toLowerCase());
    delete estat.altreCanalDe;
    if (on === 'nou') {
      if (base) { (estat.nouCanalDe ||= {})[v] = base; pintaSafata(); return; }
      fes(y => { (estat.nouCanalDe ||= {})[v] = D.afegeixCanalPropi(nom)(y); }, `${nom} queda a la llista de canals`, { desfes: false }); return; }
    if (base) { fes(D.canviaCanal(+v, base), `Canal: ${CANALS[base].nom}. Queda recordat.`); }
    else fes(y => { D.canviaCanal(+v, D.afegeixCanalPropi(nom)(y))(y); }, `Canal: ${nom}. Queda a la llista i recordat.`);
    if (estat.canalDes === 'safata') tancaFull(); else { const x = rot(v); if (x) fullFitxa(x); } return; }
  if (d.sfart) { const i = d.sfart.indexOf('|'), k = d.sfart.slice(0, i); (estat.nouArtDe ||= {})[k] = d.sfart.slice(i + 1); if (estat.nouArtObert) delete estat.nouArtObert[k]; pintaSafata(); return; }
  if (d.sfartobre) { const k = d.sfartobre; (estat.nouArtObert ||= {})[k] = true; if (estat.nouArtDe) delete estat.nouArtDe[k]; pintaSafata();
    document.querySelector(`[data-sfartescrit="${CSS.escape(k)}"]`)?.focus(); return; }
  if (d.sfnoupref) { (estat.nouPrefDe ||= {})[d.sfnoupref] = !estat.nouPrefDe?.[d.sfnoupref]; pintaSafata(); return; }
  if (d.sfnouignora) { const x = E.discosNous(db(), mbCache).nous.find(y => y.clau === d.sfnouignora); if (!x) return;
    delete estat.sfIgn; fes(E.ignora(x.scr), (x.album || x.pista) + ': ignorat. Si torna a sonar, tornarà a sortir.'); return; }
  if (d.sfnouignorasempre) { const x = E.discosNous(db(), mbCache).nous.find(y => y.clau === d.sfnouignorasempre); if (!x) return;
    ignoraSempreDisc(x); return; }
  if (d.treuignoradisc) { fes(E.treuIgnoraDisc(+d.treuignoradisc), 'Ja no s\'ignora sol. El que ja estava ignorat, s\'hi queda.').then(() => pintaCabina()); return; }
  // Obra XXXII: el disc nou és un disc d'una caixa en rotació.
  if (d.sfcaixaobre) { estat.nouCaixaObert = d.sfcaixaobre; pintaSafata(); return; }
  if (d.sfcaixa) { const i = d.sfcaixa.lastIndexOf('|'), k = d.sfcaixa.slice(0, i), x = E.discosNous(db(), mbCache).nous.find(y => y.clau === k), c = x && CX.proposa(db(), AA.deQui(db(), x, estat.nouArtDe?.[k]).nom); if (!c) return;
    const numero = parseInt(estat.nouCaixaDe?.[k], 10) || c.numero; let r;
    fes(y => { r = CX.posa({ edicio: +d.sfcaixa.slice(i + 1), numero, album: x.album, minuts: x.proposta.minuts })(y); }, () => `Disc ${numero} de la caixa${r.abans ? `: entra en rotació, i el ${r.abans} en surt` : ''}`); return; }
  if (d.sfacte) { const [id, n] = d.sfacte.split('|').map(Number);
    fes(y => { AP.desaActe(id, n)(y); E.recalcula(y, { desDe: E.desDePistes(y, [id]) }); }, `Acte ${n}`); return; }
  if (d.sfoperaactes) { const k = d.sfoperaactes; estat.actesMaDe ||= {};
    if (estat.actesMaDe[k]) delete estat.actesMaDe[k]; else estat.actesMaDe[k] = { n: '', min: {} }; pintaSafata(); return; }
  if (d.sfnou) { const [k, on] = d.sfnou.split('|');
    const x = E.discosNous(db(), mbCache).nous.find(y => y.clau === k); if (!x) return;
    const ma = estat.actesMaDe?.[k] ? AP.partsAMa(estat.actesMaDe[k].n, estat.actesMaDe[k].min) : null;   // ACT-787 (b)
    if (typeof ma === 'string') { avisa(ma); return; }
    const min = ma ? ma.reduce((s, p) => s + p.durada, 0) : parseInt(document.querySelector(`[data-sfdur="${CSS.escape(k)}"]`)?.value, 10);
    if (!min || min < 1) { avisa('Cap disc entra sense durada.'); return; }
    const art = AA.deQui(db(), x, estat.nouArtDe?.[k]).nom;   // ACT-1092
    const a = D.trobaArtista(db(), art), canal = estat.nouCanalDe?.[k] || D.canalPerDefecte(db(), a?.id), pref = estat.nouPrefDe?.[k];
    fes(y => { const r = E.creaDiscNou({ album: x.album || x.pista, artista: art, recording_msid: x.recording_msid, minuts: min, canal, rotacio: on === 'rotacio', trams: ma ? TR.deActes(ma) : x.proposta.trams })(y);   // obra XXXII; ACT-787 (b), els actes a mà manen
               if (pref) D.afegeixPreferentId(r.artista_id)(y); return r; },
      `${x.album || x.pista} entra a l'arxiu${on === 'rotacio' ? ' i a la rotació' : ''}${pref ? ', i l\'artista a preferents' : ''}`); return; }
  // Obra XIX (ACT-1070): la marca d'una rajola porta la seva pregunta a la franja; les fletxes passen d'una a l'altra.
  if (d.franja) { const ids = d.franja.split(',').map(Number), ara = $('#franjaRot [data-sfq8], #franjaRot [data-sfq9]');
    const vist = ara ? +(ara.dataset.sfq8 || ara.dataset.sfq9).split('|')[0] : null, i = ids.indexOf(vist);
    FR.tria(ids[(i + 1) % ids.length]); pintaFranja(); return; }
  if (d.franjamou) { FR.mou(+d.franjamou, preguntesFranja); pintaFranja(); return; }
  // Obra XXIII (ACT-1090): la pregunta 15. «Sí» posa el tag; «No» no torna a preguntar mai per a aquest disc.
  if (d.q15mou) { SU.mou(+d.q15mou, preguntesDisc()); pintaSafata(); return; }
  if (d.sfq15) { const k = d.sfq15.lastIndexOf('|'), clau = d.sfq15.slice(0, k), si = d.sfq15.slice(k + 1) === 'si', x = SU.preguntes(db()).find(y => y.clau === clau); if (!x) return;
    fes(SU.respon(clau, si), si ? `${x.titol}: «${x.tag}»` : `D'acord: no t'ho tornaré a preguntar de ${x.titol}`); return; }
  // Obra XXVI (ACT-1101): la pregunta 12. «Posa-li nota» obre l'escala; «Encara no» calla fins a la pròxima escolta que ho compleixi.
  if (d.sfq12) { const [id, r] = d.sfq12.split('|'), x = D.fitxa(db(), +id); if (!x) return;
    if (r === 'nota') { obreFull(O.full(x, nEscoltes(x.id), D.ESCALA, blocTags(x))); return; }
    if ($('#full').classList.contains('obert')) tancaFull();
    if (r === 'no') fes(D.encaraNo(x.id), `${x.titol}, sense nota de moment. Tornarà quan el tornis a escoltar.`);
    else fes(D.puntua(x.id, +r), `${x.titol}: ${nomNota(+r)}`);
    return; }
  // les preguntes 7, 8 i 9
  if (d.sfq7) { const [id, r] = d.sfq7.split('|'); fes(E.respon7(+id, r === 'si'), r === 'si' ? 'Entra a la rotació' : 'D\'acord: no tornaré a preguntar fins d\'aquí a cinc escoltes'); return; }
  if (d.sfq8) { const [id, r] = d.sfq8.split('|'), x = D.fitxa(db(), +id); if (!x) return;
    if (r === 'si') { estat.abansSortida = A.estat.db.export(); fes(y => { E.tocaReferencia(+id)(y); D.treu(+id)(y); }, `${x.titol} fora de rotació`, { abans: estat.abansSortida }); fullPuntuar(x); return; }
    fes(E.tocaReferencia(+id), r === 'ara' ? null : 'Encara no: segueix en rotació');
    if (r === 'ara') fullEscoltar({ id: x.id, art: x.art, tit: CX.titPlay(x), min: x.min, canal: x.app_escolta, bc: x.bc, bce: x.bce, fisic: x.fisic }); return; }
  if (d.sfq9) { const [id, r] = d.sfq9.split('|'), x = D.fitxa(db(), +id); if (!x) return;
    if (r === 'no') { estat.abansSortida = A.estat.db.export(); fes(y => { E.tocaReferencia(+id)(y); D.treu(+id)(y); }, `${x.titol} fora de rotació`, { abans: estat.abansSortida }); fullPuntuar(x); return; }
    fes(E.tocaReferencia(+id), r === 'ara' ? null : 'Segueix en rotació');
    if (r === 'ara') fullEscoltar({ id: x.id, art: x.art, tit: CX.titPlay(x), min: x.min, canal: x.app_escolta, bc: x.bc, bce: x.bce, fisic: x.fisic }); return; }
  if (d.q2no) { const q = E.preguntes2(db()).find(x => x.clau === d.q2no); if (!q) return;
    fes(E.rebutjaEmparellament(q), q.disc ? `${q.album || q.pista}: és un disc nou.` : `${q.album || q.pista}: no és d'aquest disc.`); return; }

  // L'Historial
  if (d.hrot) { const id = +d.hrot, x = D.fitxa(db(), id); if (!x) return;
    fes(D.posaIdEnRotacio(id), `${x.titol} entra a En Rotació`); if (t.closest('#full')) fullFitxa(rot(id)); return; }
  if (d.hgrup) { fullGrupHistorial(d.hgrup); return; }
  if (d.desaenllac) { const id = +d.desaenllac, txt = $('#inEnllacBc')?.value;
    if (!CB.llegeixNumero(txt) && !B.llegeixEnllac(txt)) { avisa('No hi trobo cap enllaç d\'un àlbum de Bandcamp (https://….bandcamp.com/album/…) ni cap número.'); return; }
    { const dins = !!t.closest('#full'); fes(CB.desaCodiOEnllac(id, txt), r => r.codi ? 'Codi desat: el ▶ ja obre el disc a l\'app.' : r.treu ? 'Enllaç desat: el codi vell ha sortit. El ▶ obre l\'enllaç; el codi nou arriba aquesta nit.' : 'Enllaç desat: el ▶ ja l\'obre. El codi arriba aquesta nit.');
      const x = D.fitxa(db(), id); if (x && dins) fullFitxa(x); } return; }
  if (d.codibc) { const x = D.fitxa(db(), +d.codibc); if (x) { fullCodiBc(x); tornaA(x.id); } return; }
  if (d.copiamarcador) { const tx = $('#txtMarcador'); try { navigator.clipboard.writeText(tx.value).then(() => avisa('Marcador copiat.'), () => { tx.select(); avisa('Selecciona i copia el text.'); }); } catch { tx.select(); } return; }
  if (d.marcadorde) { const m = estat.marcador; estat.marcador = null; tancaFull(); if (m) fes(CB.desaCodi(+d.marcadorde, m.codi, m.enllac), 'Codi de Bandcamp posat: el ▶ ja obre el disc a l\'app.'); return; }
  if (d.histmes) { estat.histMax = (estat.histMax || FINESTRA_HIST) + FINESTRA_HIST; pintaHistorial(); return; }   // ACT-737

  // La fitxa que creix (bloc 3.2 bis)
  if (d.canalfitxa) { const x = rot(d.canalfitxa); if (x) { estat.canalDes = 'fitxa'; delete estat.altreCanalDe; fullCanal(x); tornaA(x.id); } return; }
  if (d.desacanal) { const i = d.desacanal.indexOf('|'), id = d.desacanal.slice(0, i), k = d.desacanal.slice(i + 1); const x = rot(id); if (!x) return;
    fes(D.canviaCanal(+id, k), `Canal: ${nomCanal(k)}. Queda recordat.`);
    if (estat.canalDes === 'safata') tancaFull(); else fullFitxa(rot(id)); return; }
  if (d.notafitxa) { const x = rot(d.notafitxa); if (x) { fullNota(x); tornaA(x.id); } return; }
  if (d.modenota) { const x = rot(estat.notaDe); if (x) fullNota(x, d.modenota); return; }
  if (d.desanota) { const [mode, v] = d.desanota.split(':'); const id = estat.notaDe, x = rot(id); if (!x) return;
    const nom = nomNota(+v);
    fes(mode === 'subst' ? D.substitueixNota(id, +v) : D.puntua(id, +v), mode === 'subst' ? 'Nota substituïda: ' + nom : 'Nota: ' + nom);
    fullFitxa(rot(id)); return; }
  if (d.tag) { const nom = d.tag; tocaTags(x => { const r = T.commuta(x.album_tags, x.tags, nom);
      if (x.n_edicions > 1 && T.SI_NO.find(y => y.nom === nom)?.nivell === 'album') avisa('També canvia a l\'altra edició.'); return r; }); return; }
  if (d.veu) { const v = d.veu; tocaTags(x => ({ album: T.posaValor(x.album_tags, T.VEU, v), edicio: x.tags })); return; }
  if (d.estacio) { const v = d.estacio; tocaTags(x => ({ album: T.posaValor(x.album_tags, T.ESTACIO, v), edicio: x.tags })); return; }
  if (d.idioma) { const v = d.idioma; tocaTags(x => ({ album: T.commutaIdioma(x.album_tags, v), edicio: x.tags })); return; }
  if (d.altreidioma) { t.outerHTML = `<span class="nou-idioma"><input id="inIdioma" type="text" autocomplete="off" placeholder="p. ex. francès"><button data-desaidioma="1">Afegeix</button></span>`;
    setTimeout(() => $('#inIdioma')?.focus(), 30); return; }
  if (d.desaidioma) { const v = T.idiomaCanonic($('#inIdioma')?.value); if (!v) { avisa('Escriu un idioma.'); return; }
    tocaTags(x => { const ja = T.llegeix(x.album_tags, x.tags).idiomes.includes(v);
      return { album: ja ? x.album_tags : T.commutaIdioma(x.album_tags, v), edicio: x.tags }; }); return; }

  // Imatges (bloc 3.2)
  if (d.canviaportada) { const x = rot(d.canviaportada); if (x) obrePortada(x, x.viva); return; }
  if (d.portadacaixa) { const x = rot(d.portadacaixa); if (x) obrePortada(x, null); return; }
  // La portada d'una part d'una caixa (ACT-624): la mateixa fulla, amb el títol de la part per cercar.
  if (d.portadapart) { const [id, pid] = d.portadapart.split(':').map(Number), x = rot(id), p = x?.parts.find(y => y.id === pid); if (!p) return;
    obrePortada(x, p); return; }
  if (d.cercaportada) { cercaPortada(); return; }
  if (d.reprovaportada) { I.reprova(t); return; }   // ACT-726: la portada pendent, ara mateix
  if (d.triaportada) { const x = estat.portadaDe; if (!x) return;
    fes(x.partId ? D.posaPortadaPart(x.partId, d.triaportada) : D.posaPortada(x.id, d.triaportada, 'triada'), x.partId ? 'Portada de la part triada' : 'Portada triada'); tornaFitxa(x.id); return; }
  if (d.pujaportada) { $('#inPortada')?.click(); return; }
  if (d.noportada?.startsWith('p')) { const id = estat.portadaDe?.id; fes(D.posaPortadaPart(+d.noportada.slice(1), null), 'Portada de la part fora: fa servir la de la caixa.'); tornaFitxa(id); return; }
  if (d.noportada) { const id = +d.noportada; fes(D.rebutjaPortada(id), 'Portada fora. Arribarà amb les escoltes, o la tries tu.'); tornaFitxa(id); return; }
  if (d.canviafoto) { const p = D.preferents(db()).find(x => x.id === +d.canviafoto); if (p) fullFoto(p); return; }
  if (d.cercafoto) { cercaFoto(); return; }
  if (d.triafoto) { const p = estat.fotoDe; if (!p) return; tancaFull(); cercaFotoN++;
    fes(D.posaRetrat(p.artista_id, d.triafoto, 'triat'), 'Foto de ' + p.nom + ' triada'); return; }
  if (d.noretrat) { tancaFull(); fes(D.rebutjaRetrat(+d.noretrat), 'Foto fora.'); return; }
  if (d.pujafoto) { $('#inFoto')?.click(); return; }

  // Artistes Preferents
  if (t.id === 'btAfegeixArtista') { fullAfegeixArtista(); return; }
  // Segells Preferents (obra G)
  if (t.id === 'btAfegeixSegell') { fullAfegeixSegell(); return; }
  if (d.desasegell) { const n = $('#inSegell').value.trim(); if (!n) { avisa('Cal un nom.'); return; }
    tancaFull(); fes(SG.afegeixSegell(n), r => r?.error || `${n} a Segells Preferents`); return; }
  if (d.segell) { fullSegell(+d.segell); return; }
  if (d.segpropma) { fullProperSegell(+d.segpropma); return; }
  if (d.segdesaproper) { const t_ = $('#inSegTit').value.trim(); if (!t_) { avisa('Cal el títol.'); return; }
    tancaFull(); fes(SG.posaProperSegell(+d.segdesaproper, $('#inSegArt').value.trim(), t_), `El proper: ${t_}`); return; }
  if (d.segenrotacio) { const s = SG.segellsPreferents(db()).find(x => x.id === +d.segenrotacio); if (!s?.proper_titol) return;   // obra XXXVI
    const a = s.proper_artista && D.trobaArtista(db(), s.proper_artista);
    fullAfegeixDisc({ art: s.proper_artista || '', tit: s.proper_titol, canal: a ? D.canalPerDefecte(db(), a.id) : (s.rot || s.darrer)?.app_escolta || 'amazon' }); return; }
  if (d.segtreuproper) { tancaFull(); fes(SG.posaProperSegell(+d.segtreuproper, null, null), 'Nota del proper treta'); return; }
  if (d.seglogo) { $('#inLogo')?.click(); return; }
  if (d.segtreulogo) { tancaFull(); fes(SG.posaLogo(+d.segtreulogo, null), 'Logo tret'); return; }
  if (d.segtreu) { tancaFull(); fes(SG.treuSegell(+d.segtreu), 'Segell tret de Segells Preferents'); return; }
  if (d.posasegell) { const i = d.posasegell.indexOf('|'), n = d.posasegell.slice(i + 1); fes(SG.canviaSegell(+d.posasegell.slice(0, i), n), 'Segell: ' + n); return; }   // obra XXXVII
  if (d.messegells) { estat.maxSegells = (estat.maxSegells || SA.PAS) + SA.PAS; pintaAfinacio(); return; }
  if (d.segellfitxa) { fullSegellFitxa(+d.segellfitxa, !!d.dellista); return; }
  if (d.desasegellfitxa) { const id = +d.desasegellfitxa, v = $('#selSegFitxa').value, altre = v === '__altre';
    const n = altre ? $('#inSegFitxa').value.trim() : v, fesPref = !!n && !$('#segPref').hidden && $('#chkSegPref').checked;
    fes(db => { SG.canviaSegell(id, n)(db); if (fesPref) SG.afegeixSegell(n)(db); },
      n ? `Segell: ${n}${fesPref ? ' · afegit a Segells Preferents' : ''}` : 'Segell tret'); if (d.dellista) { tancaFull(); return; } const x = rot(id); if (x) fullFitxa(x); return; }
  if (d.desaartista) { const n = $('#inNom').value.trim(); if (!n) { avisa('Cal un nom.'); return; }
    tancaFull(); fes(D.afegeixPreferent(n), r => r.jaHiEra ? n + ' ja hi era.' : n + ' afegit a Artistes Preferents'); return; }
  if (t.id === 'btOrdena') {
    if (!estat.ordena) { estat.ordena = true; estat.ordreTmp = D.preferents(db()).map(p => p.id); t.textContent = 'Fet'; t.setAttribute('aria-pressed', 'true'); pintaFiles(); return; }
    const ids = estat.ordreTmp; estat.ordena = false; estat.ordreTmp = null; t.textContent = 'Ordena la llista'; t.setAttribute('aria-pressed', 'false');
    fes(D.ordenaPreferents(ids), 'Ordre desat'); return;
  }
  if (t.id === 'btOrdenaSeg') {   // Obra IV (d)
    if (!estat.ordenaSeg) { estat.ordenaSeg = true; estat.ordreSegTmp = SG.segellsPreferents(db()).map(s => s.id); t.textContent = 'Fet'; t.setAttribute('aria-pressed', 'true'); pintaSegells(); return; }
    const ids = estat.ordreSegTmp; estat.ordenaSeg = false; estat.ordreSegTmp = null; t.textContent = 'Ordena la llista'; t.setAttribute('aria-pressed', 'false');
    fes(O4.desaOrdreSegells(ids), 'Ordre desat'); return;
  }
  if (d.mouseg) { const [i, dir] = d.mouseg.split(':').map(Number), j = i + dir, o = estat.ordreSegTmp;
    if (!o || j < 0 || j >= o.length) return; const [a] = o.splice(i, 1); o.splice(j, 0, a); pintaSegells(); return; }
  if (d.agsub) { O4.posaAgSub(d.agsub); pintaAgrupacions(); return; }   // Obra IV (b)
  if (d.sugllista !== undefined) { const i = $('#inLlista'); if (i) { i.value = d.sugllista; estat.nomLlistaTxt = d.sugllista; pintaSugLlista(); i.focus(); } return; }   // Obra IV (a)
  if (d.prefja) { obreArtista(D.preferents(db()).find(x => x.id === +d.prefja)?.artista_id); return; }   // Obra IV (e): com «Ves a l'artista»
  if (d.prefcap) { const [id, aid] = d.prefcap.split('|').map(Number);   // Obra IV (e)
    fes(D.afegeixPreferentId(aid), 'Afegit a Artistes Preferents'); const x = rot(id); if (x) fullFitxa(x); return; }
  if (d.mou) { const [i, dir] = d.mou.split(':').map(Number), j = i + dir, o = estat.ordreTmp;
    if (!o || j < 0 || j >= o.length) return; const [a] = o.splice(i, 1); o.splice(j, 0, a); pintaFiles(); return; }
  if (d.artista) { obreArtista(D.preferents(db()).find(x => x.id === +d.artista)?.artista_id); return; }   // la fila d'un preferent porta Preferent.id
  if (d.fitxaartista) { obreArtista(+d.fitxaartista); return; }   // obra VIII: el nom de l'artista és una porta
  if (d.fitxasegell) { obreSegell(d.fitxasegell); return; }   // obra X b (ACT-974): també la fila d'un Segell Preferent
  if (d.membres) { fullMembres(+d.membres); return; }   // obra X b (ACT-977): la casella Membres de la fitxa de l'artista
  if (d.membreafegeix || d.membretreu) { const [aid, mid] = (d.membreafegeix || d.membretreu).split(':').map(Number);
    fes(d.membreafegeix ? XB.afegeixMembre(aid, mid) : XB.treuMembre(aid, mid), null); refrescaMembres(aid); return; }
  if (d.fotoartista) { const a = RA.artista(db(), +d.fotoartista); if (a) fullFoto(a); return; }
  if (d.estrella) { const a = RA.artista(db(), +d.estrella); if (!a) return;
    if (a.pid) fes(D.treuPreferent(a.pid), a.nom + ' fora de preferents'); else fes(D.afegeixPreferentId(a.id), a.nom + ' és preferent'); return; }
  if (d.estrellaseg) { const s2 = RA.segell(db(), d.estrellaseg); if (!s2) return;
    if (s2.sid) fes(SG.treuSegell(s2.sid), s2.nom + ' fora de Segells Preferents'); else fes(SG.afegeixSegell(s2.nom), s2.nom + ' és a Segells Preferents'); return; }
  if (d.seusdiscos) { const [tp, ...k] = d.seusdiscos.split(':'), clau = k.join(':');
    const ids = tp === 'segell' ? RA.segell(db(), clau)?.edicions || [] : RA.edicionsDeLArtista(db(), +clau);
    const nom = tp === 'segell' ? RA.segell(db(), clau)?.nom : RA.artista(db(), +clau)?.nom;
    INI.empeny(llocAra()); estat.filtre = { nom: nom || '', ids: new Set(ids) }; estat.rajola = null; anarA('prestatgeria', 'tots'); return; }
  if (d.treufiltre) { estat.filtre = null; pintaArxiu(); return; }
  if (d.properde) { estat.deSortida = !!t.closest('.bloc-proper-sortida'); fullProperDe(+d.properde); return; }   // obra VIII b: «El proper de X»
  if (d.segproperde) { fullProperSegellLlista(+d.segproperde); return; }
  if (d.segtriacat !== undefined) { const v = estat.segCat, e = v?.eds[+d.segtriacat]; if (!e) return;
    tancaFull(); fes(SG.posaProperSegell(v.sid, e.artista, e.titol), `El proper: ${e.titol}`); return; }
  if (d.reintentavei) { const c = $('#veins'); if (c) c.innerHTML = '<p class="subtitol">Cercant…</p>'; cercaVei(d.reintentavei === '1' ? null : d.reintentavei); return; }   // obra IX (b)
  if (d.veimb) { const c = $('#veins'); if (c) c.innerHTML = '<p class="subtitol">Cercant…</p>'; cercaVei(d.veimb); return; }
  if (d.triavei) { const v = estat.vei, x = v?.candidats[+d.triavei]; if (!x) return;
    properTriat(x.aid || v.aid, x.titol); return; }   // obra XVI: a la fitxa del seu projecte
  if (d.vesartista) { obreArtista(D.preferents(db()).find(x => x.id === +d.vesartista)?.artista_id); return; }
  if (d.copiade) { const [id, que] = String(d.copiade).split('|'); const x = rot(id); if (x) { estat.copia = null; estat.copiaQue = que || null; fullCopiaTria(x); } return; }
  if (d.copiaorigen) { const x = estat.copia && rot(estat.copia.id); if (x) fullCopia(x, +d.copiaorigen); return; }
  if (d.fescopia) { const [id, de] = d.fescopia.split('|').map(Number), claus = [...$('#full').querySelectorAll('input[data-clau]:checked')].map(i => i.dataset.clau);
    const x = rot(id); if (!x) return;
    fes(FX.copia(de, x.album_id, claus), 'Copiat: ' + claus.length + (claus.length === 1 ? ' cosa' : ' coses')); { const y = rot(id); if (y) fullFitxa(y); } return; }
  if (d.triaproper) { fullProper(+d.triaproper); return; }
  if (d.aliesproper) { const id = +d.aliesproper; estat.properDe = id;   // obra XVII (ACT-1062 3)
    $('#full').querySelectorAll('[data-aliesproper]').forEach(b => b.classList.toggle('triat', b === t));
    const inp = $('#inProper'); if (inp) inp.value = RA.artista(db(), id)?.proper_titol || ''; return; }
  if (d.eraproper) { tancaFull(); fes(PR.esborraProper(+d.eraproper), 'D\'acord: el proper era aquest, nota esborrada.'); return; }
  if (d.posaproper) { const p = PR.properDe(db(), +d.posaproper); if (!p) return;
    fullAfegeixDisc({ art: p.nom, tit: p.proper_titol, canal: D.canalPerDefecte(db(), p.aid) }); return; }
  if (d.buscaa) { const art = $('#inArt').value.trim(), tit = $('#inTit').value.trim(), e = enllac(estat.nouCanal, { art, tit });
    if (e.href && e.href !== '#') window.open(e.href, e.ext ? '_blank' : '_self'); return; }
  if (d.info) { const x = D.fitxa(db(), +d.info); if (x) fullInfo(x); return; }
  if (d.buscainfo) { buscaInfo(+d.buscainfo); return; }
  if (d.infonoes) { infoNoEs(+d.infonoes); return; }
  if (d.infotria !== undefined) { infoTria(+d.infotria); return; }
  if (d.infocap) { infoCap(+d.infocap); return; }
  if (d.canvianoms) { const x = D.fitxa(db(), +d.canvianoms); if (x) { fullNoms(x); tornaA(x.id); } return; }
  if (d.altreartista) { fullAltreArtista(+d.altreartista); return; }
  if (d.altreart) { posaAltreArtista(+d.altreart, d.altrenom); return; }
  if (d.nombo) { const id = +d.nombo, x = D.fitxa(db(), id); if (!x) return;
    fes(PR.canviaNoms(id, { titol: x.titol, nomEdicio: x.nom_edicio, artista: d.nomnou }), r => r.error || `${x.art} ara es diu ${d.nomnou}.`);
    const z = D.fitxa(db(), id); if (z) fullFitxa(z); return; }
  if (d.desanoms) { const id = +d.desanoms, v = { titol: $('#inNomTit').value, nomEdicio: $('#inNomEd').value, artista: $('#inNomArt').value };
    // ACT-1092: un nom que no és el mateix escrit d'una altra manera pot voler dir dues coses. Es pregunta, i el títol i
    // l'edició es desen ja.
    const ara = D.fitxa(db(), id), nomNou = v.artista.trim();
    if (ara && nomNou && norm(nomNou) && norm(nomNou) !== norm(ara.art)) {
      if (v.titol.trim() !== ara.titol || v.nomEdicio.trim() !== (ara.nom_edicio || '')) fes(PR.canviaNoms(id, { titol: v.titol, nomEdicio: v.nomEdicio }), null);
      obreFull(AA.fullaQuiEs(db(), id, nomNou, esc), true); tornaA(id); return; }
    let r; fes(y => (r = PR.canviaNoms(id, v)(y)), x => x.error || (x.canvis.length ? 'Canviat: ' + x.canvis.join(', ') + '.' : 'Res a canviar.'));
    if (!r?.error) { const x = D.fitxa(db(), id); if (x) fullFitxa(x); } return; }
  if (d.desaproper) { const t2 = $('#inProper').value.trim(); if (!t2) { avisa('Cal un títol.'); return; }
    properTriat(estat.properDe, t2); return; }
  if (d.treuproper) { fes(PR.posaProper(+d.treuproper, null), 'Nota esborrada'); return; }
  if (d.desprefer) { const id = +d.desprefer, p = D.preferents(db()).find(x => x.id === id);
    vesA('faristol'); sub('pref'); fes(D.treuPreferent(id), (p ? p.nom : 'L\'artista') + ' fora de preferents'); return; }
});

// arrossegar les files dels preferents per la nansa
let arros = null;
document.addEventListener('pointerdown', e => {
  const nansa = e.target.closest('.nansa'); if (!nansa) return;
  const fila = nansa.closest('.fila'); if (!fila) return;
  e.preventDefault(); arros = { fila }; fila.classList.add('agafat'); document.body.classList.add('arrossegant');
  try { nansa.setPointerCapture(e.pointerId); } catch {}
});
document.addEventListener('pointermove', e => {
  if (!arros) return; e.preventDefault();
  const caixa = arros.fila.parentNode, sota = document.elementFromPoint(e.clientX, e.clientY), altra = sota && sota.closest('.fila');
  if (altra && altra !== arros.fila && altra.parentNode === caixa) { const r = altra.getBoundingClientRect();
    altra.parentNode.insertBefore(arros.fila, (e.clientY < r.top + r.height / 2) ? altra : altra.nextSibling); }
}, { passive: false });
document.addEventListener('pointerup', () => {
  if (!arros) return;
  const seg = arros.fila.parentNode?.id === 'segells';   // Obra IV (d): també els Segells Preferents
  if (seg) estat.ordreSegTmp = [...document.querySelectorAll('#segells .fila')].map(f => +f.dataset.filasegell);
  else estat.ordreTmp = [...document.querySelectorAll('#files .fila')].map(f => +f.dataset.fila);
  arros.fila.classList.remove('agafat'); document.body.classList.remove('arrossegant'); arros = null; if (seg) pintaSegells(); else pintaFiles();
});
$('#fons').addEventListener('click', tancaFull);
$('#cerca').addEventListener('input', () => pintaHistorial());
// Obra XV (ACT-1046): un sol número per a les dues pantalles, només en memòria (s'esborra en tancar l'app).
['#minRot', '#minHist'].forEach(s => $(s)?.addEventListener('input', e => {
  estat.minuts = FT.llegeixMinuts(e.target.value);
  const altre = $(s === '#minRot' ? '#minHist' : '#minRot'); if (altre) altre.value = e.target.value;
  if (A.estat.db) { pintaReixa(); pintaHistorial(); I.omple(); }
}));
document.addEventListener('keydown', e => { if (e.key === 'Escape') tancaFull(); });

// ───────── arrencar i connectar ─────────
// ───────── recarregar i quedar-se on era (ACT-743, 14-11, Ricard: «Ahora al refrescar siempre vuelve al inicio») ─────────
// Proposta de Claude, «Si a las tres»: (1) en recarregar (lliscar avall) tornen la pestanya, la subpantalla, l'alçada de la
// llista i la fitxa si era oberta (la Pila, quan hi hagi L'Aparador); (2) les fulles que s'obren des de la fitxa no es tornen
// a obrir, i el que s'hi escrivia a mitges es perd: torna la fitxa; (3) només en recarregar: amb l'app tancada del tot es
// torna a Discos en Rotació. Estat de pantalla a la memòria del navegador de la sessió (sessionStorage), com la ACT-706: no
// va a l'arxiu, sense estructura nova. «Recarregar» és el tipus de navegació del navegador (reload); obrir l'app no ho és.
const PANTALLA = 'tria-pantalla';
function recordaPantalla() {
  if (estat.superficie === 'entrada') return;
  const f = $('#full'), fitxa = f.classList.contains('obert') ? +f.dataset.cadena || null : null;
  N.desaPantalla({ sup: estat.superficie, abansSafata: estat.abansSafata || null, sub: estat.sub, psub: estat.psub || 'tots', rajola: estat.rajola || null, artistaA: estat.artista,
                   asub: estat.asub || 'pref', csub: estat.csub || 'main', histMax: estat.histMax || null, y: Math.round(window.scrollY), fitxa, t: Date.now() });
}
addEventListener('pagehide', recordaPantalla);
// Obra IX (c), ACT-957 (3) i ACT-856 (c): el OPPO tanca l'app sense avisar, o avisa tard, i pagehide i visibilitychange no
// arriben a temps: tornava a una pantalla anterior a la que va deixar. Ara es desa també a cada canvi de pantalla, de
// subpantalla, de fitxa i d'alçada (amb una mica d'espera, perquè la pantalla ja estigui pintada). Mateix estat (tria-pantalla,
// a localStorage, amb la seva hora), sense camp del model. Mentre es torna a la pantalla d'abans no es desa res: es
// trepitjaria amb un estat a mitges.
let pantallaEnEspera = null;
function apuntaPantalla() {
  if (!pantallaTornada || tornant) return;
  clearTimeout(pantallaEnEspera); pantallaEnEspera = setTimeout(() => { if (!tornant) recordaPantalla(); }, 200);
}
let alcadaEnEspera = null;
addEventListener('scroll', () => { if (!pantallaTornada || tornant) return; clearTimeout(alcadaEnEspera); alcadaEnEspera = setTimeout(apuntaPantalla, 300); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') recordaPantalla(); });
// Si el navegador no ho diu (a vegades la llista de navegacions és buida), es dona per recàrrega un estat desat fa menys de
// dos minuts: lliscar avall torna en segons, i amb l'app tancada la memòria de la sessió ja no hi és.
const tipusNavegacio = (() => { try { return performance.getEntriesByType?.('navigation')?.[0]?.type || null; } catch { return null; } })();
// ACT-770 (canvia el punt 3): també obrir l'app abans de 15 minuts des de l'últim ús (t) torna on era; 30 des de la ACT-918.
const esRecarrega = p => tipusNavegacio === 'reload' || N.recent(p);
// var i no let (obra IX c): apuntaPantalla() les llegeix des de vesA(), que pot córrer abans d'arribar aquí.
var pantallaTornada = false, tornant = false;
function tornaPantalla() {
  if (pantallaTornada) return false; pantallaTornada = true;
  tornant = true; setTimeout(() => { tornant = false; }, 400);   // obra IX (c): el temps de pintar i de posar l'alçada
  const p = N.llegeixPantalla();
  // La safata també (ACT-748, 14-11: «al recargar en la safata vuelve a Discos en rotació»), amb la pantalla d'on s'havia
  // obert a sota, perquè «← Tornar» hi torni. Camp: el mateix estat de pantalla a sessionStorage, amb abansSafata.
  const LLOCS = ['faristol', 'prestatgeria', 'gramola', 'artista', 'inici', 'cabina'];   // ACT-918, ACT-909 (1)
  if (!p || !esRecarrega(p) || ![...LLOCS, 'safata'].includes(p.sup)) return false;
  const sota = p.sup === 'safata' ? (LLOCS.includes(p.abansSafata) ? p.abansSafata : 'faristol') : p.sup;
  if (sota === 'artista' && !p.artistaA) return false;   // obra VIII: Artista.id (artistaA); l'artista d'abans era Preferent.id
  if (p.histMax) estat.histMax = p.histMax;
  if (sota === 'artista') estat.artista = p.artistaA;
  if (sota === 'cabina') estat.csub = p.csub === 'ign' ? 'ign' : 'main';   // pinta() la pinta
  if (p.sup === 'safata') { estat.abansSafata = sota; estat.sotaSensePintar = sota; }   // pinta() només pinta la de dalt
  vesA(p.sup);
  sub(SUBS.includes(p.sub) ? p.sub : 'rot');
  if (p.asub) aparador(p.asub);
  if (sota === 'prestatgeria') {   // com psub(), sense pintar: mostraMaquina pinta tot just després
    estat.psub = PSUBS.includes(p.psub) ? p.psub : 'tots';
    estat.rajola = R.esRajola(p.rajola) ? p.rajola : null;
    PSUBS.forEach(k => { $('#ptab-' + k)?.setAttribute('aria-selected', estat.psub === k); $('#q-' + k).classList.toggle('activa', estat.psub === k); });
    marcaAfi(estat.psub);
  }
  const x = p.fitxa && p.sup !== 'safata' ? D.edicio(db(), p.fitxa) || D.fitxa(db(), p.fitxa) : null;
  if (x) fullFitxa(x);
  // l'alçada, quan la pantalla ja és pintada
  requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, p.y || 0)));
  return true;
}
function mostraMaquina() {
  puntBrut = true;   // ACT-796: obrir l'arxiu o carregar-lo del Drive
  $('#peu').hidden = false; $('#btInici').hidden = false; marcaEnrere();
  if (estat.superficie === 'entrada' && !tornaPantalla()) { sub('rot'); vesA('inici'); }   // ACT-918: passats 30 minuts, Inici
  pinta(); marcaDesat();
  marcadorBandcamp();   // ACT-817: l'app oberta pel marcador «Codi per a la Discoteca»
}
function entrada(text, botons = '', classe = '') {
  vesA('entrada'); $('#peu').hidden = true; $('#btInici').hidden = true; INI.buida(); marcaEnrere(); document.body.classList.remove('desconnectat');
  $('#entradaTxt').className = classe; $('#entradaTxt').textContent = text; $('#entradaAccions').innerHTML = botons;
}
const BT = (id, text, principal) => `<button class="bt ${principal ? 'principal' : ''}" id="${id}">${text}</button>`;

// Connectar amb el Drive. Els casos difícils (paperera, conflicte, malmès…) són els del tram 1 i no es toquen.
async function connecta(ambGest) {
  A.posaCalculDelCodi(E.CALCUL);   // obra X (ACT-970): la guarda de massaNou ho necessita
  try {
    if (ambGest) await A.permis();
    const r = await A.obre();
    if (r.cas === 'obert') {
      document.body.classList.toggle('desconnectat', !!r.fora);
      mostraMaquina();
      if (r.fora) avisa('Sense connexió: treballes amb la còpia d\'aquest mòbil.');
      else if (r.desat && !r.desat.desat) avisa('Hi ha canvis d\'aquest mòbil que encara no s\'han pogut desar: ' + r.desat.motiu + '.');
      // «Connectat» ja no s'avisa (3-11, Ricard): la franja magenta que desapareix ja ho diu. Només els avisos que diuen alguna cosa.
      else if (r.avis) avisa(r.avis);
      if (!r.fora) despresDeConnectar();
      llegeixEscoltes();
      return;
    }
    if (r.cas === 'sense-res') { entrada(r.detall + ' Entra amb Google per obrir l\'arxiu.', BT('entra', 'Entra amb Google', true), 'mal'); $('#entra').onclick = () => connecta(true); return; }
    if (r.cas === 'primera-vegada') { entrada('No hi ha cap arxiu al teu Drive, ni a la paperera, ni cap còpia en aquest mòbil. La llavor ja es va carregar el 26-10, així que això no hauria de passar: no creo res. Mira el Drive.', '', 'mal'); return; }
    if (r.cas === 'a-la-paperera') { entrada(`L'arxiu és a la paperera del Drive (${hora(r.fitxer.modifiedTime)}). No en creo cap de nou.`, BT('recupera', 'Treu-lo de la paperera', true), 'mal');
      $('#recupera').onclick = async () => { await A.recuperaDeLaPaperera(r.fitxer); connecta(false); }; return; }
    if (r.cas === 'nomes-local') { entrada(`No trobo l'arxiu al Drive, però aquest mòbil en té una còpia (${hora(r.copia.desat)}). No en creo cap de buit.`, BT('puja', 'Torna a pujar aquesta còpia', true), 'mal');
      $('#puja').onclick = async () => { await A.pujaCopiaLocal(r.copia); document.body.classList.remove('desconnectat'); mostraMaquina(); avisa('Còpia pujada al Drive.'); }; return; }
    if (r.cas === 'carpeta-sense-arxiu') { entrada(`La carpeta «${A.NOM_CARPETA}» existeix però l'arxiu no hi és, ni a la paperera. No en creo cap de buit: caldrà recuperar-lo d'una còpia de seguretat.`, '', 'mal'); return; }
    if (r.cas === 'versio-nova') {   // obra X (ACT-970): una versió vella de l'app no toca un arxiu més nou
      entrada(`Hi ha una versió nova de l'app: tanca-la i torna-la a obrir. Mentrestant no toco l'arxiu (${r.detall}).`, BT('actualitza', 'Actualitza ara', true), 'avis');
      const actualitza = async () => { try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch {} };
      actualitza(); $('#actualitza').onclick = async () => { await actualitza(); location.reload(); }; return; }
    if (r.cas === 'malmes') { entrada('L\'arxiu del Drive no passa la comprovació d\'integritat: ' + r.detall + '. No el toco.', '', 'mal'); return; }
    if (r.cas === 'conflicte') {
      entrada(`L'arxiu ha canviat en un altre lloc (${hora(r.drive.modifiedTime)}) i aquest mòbil té canvis sense pujar. Quin mana? L'altre no s'esborra: es desa apart al Drive.`,
        BT('mDrive', 'Mana el Drive') + BT('mAqui', 'Mana aquest mòbil'), 'avis');
      // Els dos botons diuen que treballen i, si falla, ensenyen l'error i es poden tornar a tocar (fallada ACT-493).
      const treballa = async (boto, text, feina) => {
        const bs = [$('#mDrive'), $('#mAqui')]; bs.forEach(b => { b.disabled = true; }); const abans = boto.textContent; boto.textContent = text;
        try { await feina(); }
        catch (e) { bs.forEach(b => { b.disabled = false; }); boto.textContent = abans;
                    $('#entradaTxt').textContent = 'No s\'ha pogut fer: ' + e.message + '. Torna-ho a provar.'; $('#entradaTxt').className = 'mal'; }
      };
      $('#mDrive').onclick = () => treballa($('#mDrive'), 'Baixant el Drive…', async () => { const x = await A.resolConflicte('drive', r); if (x?.cas !== 'obert') throw new Error('el Drive no s\'ha pogut obrir'); connecta(false); });
      $('#mAqui').onclick = () => treballa($('#mAqui'), 'Pujant aquest mòbil…', async () => { await A.resolConflicte('aqui', r); document.body.classList.remove('desconnectat'); mostraMaquina(); avisa('Pujat al Drive. L\'altra versió s\'ha desat apart.'); });
      return;
    }
  } catch (e) {
    if (A.estat.db) { avisa('No s\'ha pogut connectar: ' + e.message); return; }
    entrada('No s\'ha pogut obrir: ' + e.message, BT('entra', 'Entra amb Google', true), 'mal'); $('#entra').onclick = () => connecta(true);
  }
}

// Després de connectar: l'ajust únic del «car pendent» i, en segon pla, la sonda d'imatges.
async function despresDeConnectar() {
  // ACT-793 a: un sol cop a la vida de l'arxiu, en silenci (només són dates; marca a meta, no es repeteix en cap mòbil).
  // ACT-1092 i ACT-1093: noms que havien quedat com a variant d'un altre artista. Un sol canvi i un sol avís.
  const gib = J.calGibson(db()), duets = J.calDuets(db());
  if (gib || duets) await fes(d => { if (gib) J.ajustaGibson(d); if (duets) J.ajustaDuets(d); },
    [gib && 'Kenneth James Gibson', duets && 'Wil Bolton i Michael Grigoni'].filter(Boolean).join(', ') + ': ja tenen fitxa pròpia.', { desfes: false, auto: true });
  if (!J.ajust793Fet(db())) await fes(J.ajusta793, null, { desfes: false, auto: true });
  // ACT-1103: els nou singles de Long Trax 2,5, un sol cop.
  // Obra XXXII: la integral de Gould, un sol cop.
  if (GG.calGould(db())) await fes(GG.ajustaGould, 'La caixa de Gould ja és a l\'arxiu: les French Suites en són el disc 48.', { desfes: false, auto: true });
  if (GG.calPortadaGould(db())) await fes(GG.ajustaPortadaGould, 'La portada del Mozart és al disc 49, i la caixa de Gould té la seva.', { desfes: false, auto: true });   // obra XXXIII (ACT-1134)
  if (SA.calProjekt(db())) await fes(SA.ajustaProjekt, '«Projekt Records» ara es diu «Projekt», com a MusicBrainz.', { desfes: false, auto: true });   // obra XXXVII
  if (DC.calFundes(db())) await fes(DC.ajustaFundes, n => `Gould: ${n} portades de discos que ja has escoltat. Les altres sortiran quan els obris.`, { desfes: false, auto: true });   // obra XXXVI
  if (GG.calFinalGould(db())) await fes(GG.ajustaFinalGould, 'Gould: els discos 80 i 81 ja tenen durada, i dotze es diuen com a l\'streaming.', { desfes: false, auto: true });   // obra XXXVIII
  if (J.calLongTrax(db())) await fes(J.ajustaLongTrax, 'Long Trax 2,5: ja reconeix les seves cançons.', { desfes: false, auto: true });
  if (!D.ajustFet(db())) {   // (amb l'arxiu d'abans del 30-10; ja aplicat, no torna a passar)
    try { await A.copiaAlDrive('abans del car pendent del 30-10'); }
    catch (e) { avisa('No he pogut fer la còpia de seguretat (' + e.message + '): l\'ajust del car pendent espera a la propera connexió.'); return; }
    const fets = await fes(D.ajustaCarPendent3010, 'Car pendent del 30-10 aplicat');
    obreFull(`<h3>El «car pendent» del 30-10</h3><p>Abans de tocar res, s'ha desat una còpia de l'arxiu al Drive, al costat de l'original.</p>
      <ul class="fitxa-dades">${fets.map(f => `<li><span>${esc(f)}</span></li>`).join('')}</ul>
      <p>Si alguna cosa no quadra, «Desfés» a l'avís ho torna tot enrere.</p>`);
  }
  if (!D.ajust32bisFet(db())) {
    try { await A.copiaAlDrive('abans de l\'ajust del bloc 3.2 bis'); }
    catch (e) { avisa('No he pogut fer la còpia de seguretat (' + e.message + '): l\'ajust dels tags i dels codis espera a la propera connexió.'); sondes(); return; }
    const fets = await fes(D.ajusta32bis, 'Tags i codis de Bandcamp posats al seu lloc');
    obreFull(`<h3>Ajust del bloc 3.2 bis</h3><p>Abans de tocar res, s'ha desat una còpia de l'arxiu al Drive.</p>
      <ul class="fitxa-dades">${fets.map(f => `<li><span>${esc(f)}</span></li>`).join('')}</ul>
      <p>Si alguna cosa no quadra, «Desfés» a l'avís ho torna tot enrere.</p>`);
  }
  sondes().then(buscaSegells);
  bustia();
  CR.sincronitza();   // obra XIV: la Cara B, casos i respostes (ACT-1049)
  copiaAuto();
}

// La bústia de Bandcamp (bloc 3.5): primer es recullen els codis que ha deixat la tasca de nit, després s'escriu el que
// falta. El fitxer de pendents només s'escriu si ha canviat, i buit si no falta res: la tasca acaba sense buscar (ACT-468).
let bustiant = false;
async function bustia() {
  if (bustiant || !navigator.onLine || !A.tePermis()) return; bustiant = true;
  // L'estat es guarda per ensenyar-lo a La Cabina (12-11): abans un error es quedava a estat.bustiaError, que no llegia ningú.
  const b = estat.bustia = { quan: new Date().toISOString(), pendents: null, errors: [] };
  try {
    // Dos passos independents: si la lectura dels codis falla, els pendents s'escriuen igualment (i a l'inrevés).
    try {
      const codis = await A.llegeixCodisBustia();
      // Obra XII (ACT-994 1): amb els codis, les portades de Bandcamp que la tasca ha anotat a la sisena columna.
      const r = codis.length ? await fes(y => ({ fets: CB.aplicaCodisV(codis)(y), portades: PT.aplicaPortadesBC(codis)(y) }), null, { desfes: false, auto: true }) : { fets: [], portades: 0 };   // ACT-814 (3.2, 3.3)
      const fets = r.fets || [];
      if (fets.length) avisa(`Bandcamp: ${fets.length === 1 ? 'un codi nou' : fets.length + ' codis nous'}. El ▶ ja obre el disc a l'app.`);
      else if (r.portades) avisa(`Bandcamp: ${r.portades === 1 ? 'una portada nova' : r.portades + ' portades noves'}.`);
    } catch (e) { b.errors.push('codis: ' + e.message); }
    try {
      // ACT-766: els que no s'han trobat en B.NITS nits queden apartats (fora del fitxer) i s'avisa una vegada.
      const r = B.pendentsAmbNits(db()), pend = r.envia, text = B.textPendents(pend.map(x => ({ ...x, clau: CB.clauAmbVersio(db(), x.clau) })));
      if (B.nitsNoves(db())) await fes(B.apuntaNits(), null, { desfes: false, auto: true });
      if (r.nous.length) avisa(r.nous.length === 1 ? `Bandcamp: «${r.nous[0].titol}» no s'ha trobat en ${B.NITS} nits. Queda apartat: enganxa l'enllaç a la seva fitxa.`
                                                   : `Bandcamp: ${r.nous.length} discos no s'han trobat en ${B.NITS} nits. Queden apartats: enganxa l'enllaç a la fitxa de cadascun.`);
      b.pendents = pend.length; b.apartats = r.apartats.length;
      let abans = null; try { abans = localStorage.getItem('tria-bustia'); } catch {}
      if (text !== abans) { await A.escriuPendentsBustia(text); try { localStorage.setItem('tria-bustia', text); } catch {} }
    } catch (e) { b.errors.push('pendents: ' + e.message); }
  } finally { bustiant = false; }
}

// La sonda no torna a provar cada dia el que no ha trobat: espera una setmana (es recorda en aquest mòbil).
const PROVATS = 'tria-sonda-provats-2', SETMANA = 7 * 864e5;   // -2: la cerca millorada del 30-10 torna a provar-ho tot
function provats() { try { return JSON.parse(localStorage.getItem(PROVATS) || '{}'); } catch { return {}; } }
function apunta(clau) { const p = provats(); p[clau] = Date.now(); try { localStorage.setItem(PROVATS, JSON.stringify(p)); } catch {} }
// Obra XXXVII: el segell que MusicBrainz diu de cada edició que no en té, com a proposta. Després de la sonda, que també li pregunta.
let buscantSegells = false;
async function buscaSegells() {
  if (buscantSegells || !navigator.onLine || !A.estat.db) return; buscantSegells = true;
  try { await SA.busca(db(), lot => fes(SA.desaPropostes(lot), null, { desfes: false, auto: true })); } finally { buscantSegells = false; }
}
let sondant = false;
async function sondes() {
  if (sondant || !navigator.onLine) return; sondant = true;
  try {
    const p = provats(), fresc = k => !p[k] || Date.now() - p[k] > SETMANA;
    const discos = D.discosSensePortada(db()).filter(x => fresc('e' + x.id));
    const arts = D.artistesSenseRetrat(db()).filter(x => fresc('a' + x.id));
    if (!discos.length && !arts.length) return;
    const n1 = await I.passa(discos, async x => { const r = await PT.sondaPortadaAmbRespald(x); if (!r) apunta('e' + x.id); return r; },   // obra XII: iTunes de respald
      lot => fes(D.posaPortadaSonda(lot), null, { desfes: false, auto: true }), { cada: 25, cadaMs: 60e3 });   // ACT-750 (b)
    const n2 = await I.passa(arts, async x => { const r = await I.sondaRetrat(x); if (!r) apunta('a' + x.id); return r; },
      lot => fes(D.posaRetratSonda(lot), null, { desfes: false, auto: true }), { cada: 25, cadaMs: 60e3 });
    avisa(`La sonda: ${n1} portades de ${discos.length} i ${n2} fotos de ${arts.length}.`);
  } finally { sondant = false; }
}

A.vigilaPendents(r => {
  if (document.body.classList.contains('desconnectat')) return;
  // «Desat al Drive» només quan torna a funcionar després d'una fallada: el rellotge puja les lectures cada 30 s (ACT-750 a).
  const fallava = estat.desatFallat; marcaDesat(r); if (r.desat && fallava) avisa('Desat al Drive.');
});
$('#s-inici').innerHTML = INI.htmlInici();   // obra VI: el menú es pinta un cop; el punt i l'exclamació hi viuen
CR.instala({ obreFull, tancaFull, avisa }); CR.pintaBoto();   // obra XIV: la Cara B (ACT-1049)
lliscar($('#s-faristol'));
aparador(N.darrerAparador());
lliscar($('#s-prestatgeria'), PSUBS_DIT, () => estat.psub || 'tots', psub);
$('#cercaArxiu').addEventListener('input', () => pintaArxiu());
$('#ordrePref').innerHTML = R.ORDRES.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
$('#ordrePref').value = R.ordrePref();
$('#ordrePref').addEventListener('change', e => { R.posaOrdrePref(e.target.value); pintaFiles(); });
$('#ordreSeg').innerHTML = O4.ORDRES.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');   // Obra IV (d)
$('#ordreSeg').value = O4.ordreSeg();
$('#ordreSeg').addEventListener('change', e => { O4.posaOrdreSeg(e.target.value); pintaSegells(); });
DS.arrenca();   // obra XVII (ACT-1063): vesteix els desplegables d'ara i els que vinguin
document.addEventListener('input', e => { const ka = e.target.dataset?.sfartescrit; if (ka) (estat.nouArtDe ||= {})[ka] = e.target.value;
  if (e.target.id === 'inLlista') { estat.nomLlistaTxt = e.target.value; pintaSugLlista(); }
  const kc = e.target.dataset?.sfcaixan; if (kc) (estat.nouCaixaDe ||= {})[kc] = e.target.value;
  const am = e.target.dataset?.sfactemin; if (am) { const [k, i] = am.split('|'); const a = estat.actesMaDe?.[k]; if (a) a.min[i] = e.target.value; } });
// ACT-787 (b): en canviar quants actes, es repinten les caselles (al «change», per no perdre el focus a cada tecla)
document.addEventListener('change', e => { if (e.target.dataset?.sfcaixan) pintaSafata(); const k = e.target.dataset?.sfnactes; if (!k || !estat.actesMaDe?.[k]) return;
  estat.actesMaDe[k].n = e.target.value; pintaSafata(); });
try { const l = localStorage.getItem('tria-lloc'); if (l === 'Lleida' || l === 'Fora') posaLloc(l, false); } catch {}
try { navigator.permissions?.query({ name: 'geolocation' }).then(r => { if (r.state === 'granted') detectaLloc(false); }).catch(() => {}); } catch {}

// Quan la màquina torna a primer pla (3-11): un altre mòbil o el portàtil poden haver canviat l'arxiu mentrestant.
// Si el Drive ha canviat, es torna a obrir pel camí de sempre (que llegeix ListenBrainz després); si no, només es llegeix.
// Sense això, el mòbil que tornava seguia amb la seva còpia vella i, en contestar, xocava amb el Drive.
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !A.estat.db || !navigator.onLine) return;
  if (await A.haCanviat()) { connecta(false); return; }
  llegeixEscoltes();
  copiaAuto();
});

// Primer, la còpia d'aquest mòbil: el Faristol surt de seguida, sense esperar el Drive.
// Després, un toc a «Connecta amb el Drive» (Google el demana amb un gest) i es desa tot el que hagi quedat pendent.
(async () => {
  try {
    // La sonda no espera el Drive: busca sempre que hi ha xarxa, i el que troba es desa quan es connecti.
    if (await A.obreLocal()) {
      document.body.classList.add('desconnectat'); mostraMaquina(); sondes();
      // Amb el permís encara vigent en aquest mòbil (ACT-522), es connecta sol, sense toc i sense franja.
      if (A.tePermis() && navigator.onLine) connecta(false); else llegeixEscoltes();
      return;
    }
  } catch {}
  if (A.tePermis() && navigator.onLine) { connecta(false); return; }
  entrada('Entra amb Google per obrir l\'arxiu del teu Drive.', BT('entra', 'Entra amb Google', true));
  $('#entra').onclick = () => connecta(true);
})();
