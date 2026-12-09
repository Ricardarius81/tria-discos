// La Cara B (obra XIV, ACT-1049, ACT-1050): resoldre a Lleida, un a un i a pantalla completa, els casos de la Llista per a
// Lleida. Fitxer propi (ACT-756). Mirar el revers del disc és anar a la cara B.
// Camps: cap de l'arxiu de l'app (ACT-1049 2). Viu de dos fitxers del Drive (arxiu.js) i d'una còpia en aquest mòbil
// (localStorage), que fa de cua quan no hi ha xarxa:
//  · el full de casos «tria-discos-cara-b», que omple la tasca: cas, seccio, ordena, clau, disc, dubte, via, tipus, opcions;
//  · el fitxer de respostes «tria-discos-cara-b-respostes.txt», que escriu l'app: cas | estat | resposta | comentari | foto | data.
// Les respostes les aplica al volcat una tasca de nit amb les regles de les skills, no l'app (ACT-1049 3).
import * as A from './arxiu.js?v=21';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const K_CASOS = 'tria-carab-casos', K_RESP = 'tria-carab-resp', K_FOTOS = 'tria-carab-fotos';
const llegeix = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
const desa = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
// ACT-1049 (6): «Pregunta-ho a Claude» copia el cas i obre aquest projecte.
export const PROJECTE = 'https://claude.ai/project/019f9a0e-3bb5-72ee-bab2-6b2b3067f63c';

// ───────── el full de casos ─────────
// CSV com l'exporta el Drive (RFC 4180: cometes, cometes dobles, comes i salts dins d'un camp).
export function llegeixCsv(text) {
  const files = []; let fila = [], camp = '', dins = false; const t = String(text || '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (dins) { if (c === '"') { if (t[i + 1] === '"') { camp += '"'; i++; } else dins = false; } else camp += c; }
    else if (c === '"') dins = true;
    else if (c === ',') { fila.push(camp); camp = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; fila.push(camp); files.push(fila); fila = []; camp = ''; }
    else camp += c;
  }
  if (camp !== '' || fila.length) { fila.push(camp); files.push(fila); }
  return files;
}
const seccio = s => (/cl[àa]ssica/i.test(s || '') ? 1 : 0);
// ACT-1049 (3): moderna per artista i després clàssica per compositor; la columna «ordena» l'escriu la tasca.
export const ordena = l => [...l].sort((a, b) => seccio(a.seccio) - seccio(b.seccio)
  || a.ordena.localeCompare(b.ordena, 'ca', { sensitivity: 'base' }) || a.cas.localeCompare(b.cas, 'ca', { numeric: true }));
export function casosDe(csv) {
  const [cap, ...files] = llegeixCsv(csv); if (!cap) return [];
  const k = cap.map(x => x.trim().toLowerCase());
  return ordena(files.map(f => Object.fromEntries(k.map((c, i) => [c, (f[i] ?? '').trim()])))
    .filter(c => c.cas).map(c => ({ cas: c.cas, seccio: c.seccio || '', ordena: c.ordena || c.disc || '', clau: c.clau || '', disc: c.disc || '',
      dubte: c.dubte || '', via: c.via || '', tipus: (c.tipus || 'text').toLowerCase(), opcions: c.opcions || '' })));
}
// Les opcions d'un cas «tria», separades per « / » o «|»; un cas «confirma» és Sí / No.
export const opcions = c => c.tipus === 'confirma' ? ['Sí', 'No'] : c.tipus === 'tria' ? c.opcions.split(/\s*[/|]\s*/).filter(Boolean) : [];

// ───────── les respostes ─────────
const net = s => String(s ?? '').replace(/[|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
export function llegeixRespostes(text) {
  const m = {};
  for (const l of String(text || '').split(/\r?\n/)) {
    if (!l.trim() || l.startsWith('#')) continue;
    const [cas, estat, resposta, comentari, foto, data] = l.split('|').map(x => x.trim());
    if (cas) m[cas] = { estat: estat || '', resposta: resposta || '', comentari: comentari || '', foto: foto || '', data: data || '' };
  }
  return m;
}
export const textRespostes = m => A.CARAB_CAP_RESP + Object.keys(m).sort((a, b) => a.localeCompare(b, 'ca', { numeric: true }))
  .map(k => { const r = m[k]; return [k, r.estat, r.resposta, r.comentari, r.foto, r.data].map(net).join(' | '); }).join('\n') + (Object.keys(m).length ? '\n' : '');
// Dos mòbils: es queda la resposta més nova de cada cas; si són de la mateixa hora, la d'aquest mòbil.
export function fusiona(remot, local) {
  const m = { ...remot };
  for (const [k, r] of Object.entries(local)) if (!m[k] || (r.data || '') >= (m[k].data || '')) m[k] = r;
  return m;
}
// ACT-1050 (1): «No el trobo» compta com a contestat; el que es deixa en blanc no va al fitxer i continua pendent.
export const contestat = r => !!r && (r.estat === 'respost' || r.estat === 'no-el-trobo');
export const casos = () => llegeix(K_CASOS, []);
export const respostes = () => llegeix(K_RESP, {});
export const pendents = () => { const r = respostes(); return casos().filter(c => !contestat(r[c.cas])); };

// ───────── la sincronia (la cua local) ─────────
export const estat = { error: null, quan: null };
const nomFoto = cas => `cara-b · ${cas} · ${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}`;
const blobDe = url => { const [cap, b64] = url.split(','); const bin = atob(b64); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: /:(.*?);/.exec(cap)?.[1] || 'image/jpeg' }); };
let enMarxa = null, altraVolta = false;
export function sincronitza() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return Promise.resolve(false);
  if (!A.tePermis()) return Promise.resolve(false);
  if (enMarxa) { altraVolta = true; return enMarxa; }
  enMarxa = (async () => {
    try {
      desa(K_CASOS, casosDe(await A.llegeixCasosCaraB()));
      const fotos = llegeix(K_FOTOS, {});
      for (const [cas, url] of Object.entries(fotos)) {
        const nom = nomFoto(cas); await A.pujaFotoCaraB(nom, blobDe(url));
        const r = respostes(); if (r[cas]) { r[cas].foto = nom + '.jpg'; desa(K_RESP, r); }
        const f = llegeix(K_FOTOS, {}); delete f[cas]; desa(K_FOTOS, f);
      }
      const text = await A.llegeixRespostesCaraB(), remot = llegeixRespostes(text), tot = fusiona(remot, respostes());
      desa(K_RESP, tot);
      const nou = textRespostes(tot);
      if (nou !== textRespostes(remot)) await A.escriuRespostesCaraB(nou);
      estat.error = null; estat.quan = new Date().toISOString(); return true;
    } catch (e) { estat.error = e.message; return false; }
    finally { enMarxa = null; pintaBoto(); if (altraVolta) { altraVolta = false; sincronitza(); } }
  })();
  return enMarxa;
}

// ───────── el botó d'Inici (ACT-1049 1) ─────────
// Només surt quan hi ha casos pendents, amb el seu número. Amb ell, el peu d'Inici passa a tres columnes.
// El botó només és al DOM quan hi ha pendents (sense, Inici queda exactament com abans: les seves comprovacions no canvien).
const HTML_BOTO = n => `<button class="ini-sec ini-baix ini-carab" id="btCaraB" aria-label="Cara B"><span class="ini-tile"><img src="icones/inici/carab.jpg" alt="" decoding="async"><span class="cb-num">${n}</span></span>
      <span class="ini-cab-txt"><b>Cara B</b><small>els casos per a Lleida</small></span></button>`;
export function pintaBoto() {
  const peu = document.querySelector('#s-inici .ini-peu'); if (!peu) return;
  const n = pendents().length, b = $('#btCaraB');
  if (!n) { b?.remove(); peu.classList.remove('tres'); return; }
  if (b) b.querySelector('.cb-num').textContent = n; else peu.insertAdjacentHTML('beforeend', HTML_BOTO(n));
  peu.classList.add('tres');
}

// ───────── la pantalla ─────────
const vista = { i: 0, tria: null, foto: null };
let F = null;   // obreFull, tancaFull, avisa de faristol.js
export const instala = f => { F = f; };
function campsDe(c, r) {
  const ops = opcions(c), val = r?.estat === 'respost' ? r.resposta : '';
  if (ops.length) return `<div class="cb-tries">${ops.map(o => `<button class="bt cb-tria${(vista.tria ?? val) === o ? ' triat' : ''}" data-cb="tria" data-cbv="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  const ph = c.tipus === 'durada' ? 'Tal com està imprès, p. ex. 4:23:54' : c.tipus === 'codi' ? 'El codi de barres, si n\'hi ha' : 'Resposta';
  const im = c.tipus === 'codi' ? ' inputmode="numeric"' : '';
  return c.tipus === 'text' ? `<label class="camp"><textarea id="cbResposta" rows="2" placeholder="${ph}">${esc(val)}</textarea></label>`
    : `<label class="camp"><input id="cbResposta" type="text"${im} autocomplete="off" placeholder="${ph}" value="${esc(val)}"></label>`;
}
function html() {
  const l = casos(), r = respostes(), n = l.length;
  if (!n) return '<div class="cb"><h3>Cara B</h3><p>No hi ha cap cas per resoldre.</p></div>';
  vista.i = Math.max(0, Math.min(vista.i, n - 1));
  const c = l[vista.i], re = r[c.cas], pend = l.filter(x => !contestat(r[x.cas])).length;
  const fet = contestat(re) ? `<span class="cb-fet">${re.estat === 'no-el-trobo' ? 'No el trobo' : 'Contestat'}</span>` : '';
  return `<div class="cb">
    <div class="cb-cap"><h3>Cara B</h3><span class="cb-comp">${vista.i + 1} / ${n} · ${pend} pendent${pend === 1 ? '' : 's'}</span></div>
    <p class="cb-seccio">${esc(c.seccio)}${c.clau ? ' · ' + esc(c.clau) : ''} ${fet}</p>
    <h4 class="cb-disc">${esc(c.disc)}</h4>
    <p class="cb-dubte">${esc(c.dubte)}</p>
    ${c.via ? `<p class="cb-via"><b>La via més ràpida:</b> ${esc(c.via)}</p>` : ''}
    ${campsDe(c, re)}
    <label class="camp cb-camp"><span>Comentari</span><textarea id="cbComentari" rows="2">${esc(re?.comentari || '')}</textarea></label>
    <label class="bt cb-foto"><input id="cbFoto" type="file" accept="image/*" capture="environment"><span>📷 Foto</span></label>
    <span id="cbFotoEstat" class="cb-foto-estat">${vista.foto ? 'Foto a punt' : re?.foto ? 'Foto: ' + esc(re.foto) : ''}</span>
    <button class="bt cb-notrobo" data-cb="notrobo">No el trobo</button>
    <div class="cb-nav"><button class="bt" data-cb="ant"${vista.i ? '' : ' disabled'}>← Anterior</button><button class="bt principal" data-cb="seg">Següent →</button></div>
    <button class="bt discret cb-claude" data-cb="claude">Pregunta-ho a Claude</button>
  </div>`;
}
const pinta = () => { const f = $('#full .cb'); if (f) f.outerHTML = html(); };
// ACT-1049 (3), ACT-1050 (1): cada sessió comença pel primer cas pendent en l'ordre, no on es va deixar.
export function obre() {
  const l = casos(), r = respostes();
  vista.i = Math.max(0, l.findIndex(c => !contestat(r[c.cas]))); vista.tria = null; vista.foto = null;
  F?.obreFull(html(), true);
}
// Desa el que hi ha a la pantalla (si hi ha alguna cosa) a la cua local i la puja. En blanc, no es desa res.
function desaActual(estatNou = null) {
  const c = casos()[vista.i]; if (!c) return;
  const resposta = net(vista.tria ?? $('#cbResposta')?.value ?? ''), comentari = net($('#cbComentari')?.value ?? '');
  const r = respostes(), abans = r[c.cas];
  if (!estatNou && !resposta && !comentari && !vista.foto) return;
  r[c.cas] = { estat: estatNou || 'respost', resposta: estatNou ? '' : resposta, comentari, foto: abans?.foto || '', data: new Date().toISOString() };
  if (vista.foto) { const f = llegeix(K_FOTOS, {}); f[c.cas] = vista.foto; if (!desa(K_FOTOS, f)) F?.avisa('No hi cap la foto en aquest mòbil: torna-la a fer quan hi hagi xarxa.'); else r[c.cas].foto = 'pendent'; }
  desa(K_RESP, r);
  sincronitza();
}
function mou(d) { vista.i += d; vista.tria = null; vista.foto = null; pinta(); $('#full').scrollTop = 0; pintaBoto(); }
async function redueix(fitxer, max = 1280) {
  const img = await createImageBitmap(fitxer), k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); img.close?.();
  return c.toDataURL('image/jpeg', 0.72);
}
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'btCaraB') { obre(); return; }
  const que = t.dataset.cb; if (!que || t.disabled) return;
  if (que === 'tria') { vista.tria = vista.tria === t.dataset.cbv ? null : t.dataset.cbv;
    document.querySelectorAll('#full .cb-tria').forEach(b => b.classList.toggle('triat', b.dataset.cbv === vista.tria)); return; }
  if (que === 'seg') { desaActual(); if (vista.i < casos().length - 1) mou(1); else { F?.tancaFull(); pintaBoto(); F?.avisa('Cara B: has arribat al final.'); } return; }
  if (que === 'ant') { desaActual(); mou(-1); return; }
  if (que === 'notrobo') { desaActual('no-el-trobo'); if (vista.i < casos().length - 1) mou(1); else { F?.tancaFull(); pintaBoto(); } return; }
  if (que === 'claude') {
    const c = casos()[vista.i]; if (!c) return;
    const txt = `Cara B · ${c.cas} · ${c.seccio} · ${c.clau}\n${c.disc}\nDubte: ${c.dubte}${c.via ? '\nVia ràpida: ' + c.via : ''}`;
    try { navigator.clipboard?.writeText(txt); } catch {}
    window.open(PROJECTE, '_blank', 'noopener'); return;
  }
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'cbFoto' || !e.target.files?.[0]) return;
  const s = $('#cbFotoEstat'); if (s) s.textContent = 'Reduint la foto…';
  try { vista.foto = await redueix(e.target.files[0]); if (s) s.textContent = 'Foto a punt'; }
  catch (err) { vista.foto = null; if (s) s.textContent = 'No he pogut llegir la foto'; }
});
