// La Cara B (obra XIV, ACT-1049, ACT-1050): resoldre a Lleida, un a un i a pantalla completa, els casos de la Llista per a
// Lleida. Fitxer propi (ACT-756). Mirar el revers del disc és anar a la cara B.
// Camps: cap de l'arxiu de l'app (ACT-1049 2). Viu de dos fitxers del Drive (arxiu.js) i d'una còpia en aquest mòbil
// (localStorage), que fa de cua quan no hi ha xarxa:
//  · el full de casos «tria-discos-cara-b», que omple la tasca: cas, seccio, ordena, clau, disc, dubte, via, tipus, opcions;
//  · el fitxer de respostes «tria-discos-cara-b-respostes.txt», que escriu l'app: cas | estat | resposta | comentari | foto | data.
// Les respostes les aplica al volcat una tasca de nit amb les regles de les skills, no l'app (ACT-1049 3).
// Obra XVIII (ACT-1067): totes les vies a cada cas (la del tipus, oberta; codi de barres, durada i foto, a un toc); la
// resposta porta cada via amb el seu nom («confirma=… ; tria=… ; codi=… ; durada=…») i el «Text lliure» va al comentari,
// amb dictat en castellà; sense la caixa de la via més ràpida (la pista va dins del dubte).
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
// ACT-1067 (9): la resposta per vies, perquè la tasca de nit sàpiga què és cada cosa.
export const VIES = ['confirma', 'tria', 'codi', 'durada'];
export const ajunta = o => VIES.filter(k => o[k]).map(k => `${k}=${net(o[k]).replace(/;/g, ',')}`).join(' ; ');
export function separa(t) {
  const g = Object.fromEntries(String(t || '').split(' ; ').map(p => p.split('=')).filter(p => p.length > 1).map(([k, ...v]) => [k.trim(), v.join('=').trim()]));
  if (g.confirma) g.tria = g.confirma; return g;
}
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
// vista: el que hi ha a la pantalla i encara no s'ha desat. obert: les vies que s'han obert amb un toc (ACT-1067 1).
const vista = { i: 0, tria: null, foto: null, treuFoto: false, obert: new Set() };
let F = null;   // obreFull, tancaFull, avisa de faristol.js
export const instala = f => { F = f; };
const NOMS = { codi: '＋ Codi de barres', durada: '＋ Durada' };
const ID = (via, principal) => principal ? 'cbResposta' : via === 'codi' ? 'cbCodi' : 'cbDurada';
function campVia(via, c, val, principal) {
  if (via === 'tria') return `<div class="cb-tries">${opcions(c).map(o => `<button class="bt cb-tria${(vista.tria ?? val) === o ? ' triat' : ''}" data-cb="tria" data-cbv="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  const tanca = principal ? '' : `<button class="cb-x" data-cb="tanca" data-cbv="${via}" aria-label="Treu">✕</button>`;
  const [nom, ph, im] = via === 'codi' ? ['Codi de barres', 'Els números de sota les barres', ' inputmode="numeric"'] : ['Durada', 'Tal com està imprès, p. ex. 43:12', ''];
  return `<label class="camp cb-via-camp"><span>${nom}</span><div class="cb-fila"><input id="${ID(via, principal)}" type="text"${im} autocomplete="off" placeholder="${ph}" value="${esc(val)}">${tanca}</div></label>`;
}
function html() {
  const l = casos(), r = respostes(), n = l.length;
  if (!n) return '<div class="cb"><h3>Cara B</h3><p>No hi ha cap cas per resoldre.</p></div>';
  vista.i = Math.max(0, Math.min(vista.i, n - 1));
  const c = l[vista.i], re = r[c.cas], pend = l.filter(x => !contestat(r[x.cas])).length;
  const g = re?.estat === 'respost' ? separa(re.resposta) : {};
  const fet = contestat(re) ? `<span class="cb-fet">${re.estat === 'no-el-trobo' ? 'No el trobo' : 'Contestat'}</span>` : '';
  const principal = c.tipus === 'confirma' ? 'tria' : c.tipus;
  for (const v of ['codi', 'durada']) if (g[v] && v !== principal) vista.obert.add(v);
  const altres = ['codi', 'durada'].filter(v => v !== principal);
  const local = !vista.treuFoto && (vista.foto || llegeix(K_FOTOS, {})[c.cas]) || null;
  const nomFotoDesada = vista.treuFoto ? '' : vista.foto ? 'Foto a punt' : (re?.foto ? (re.foto === 'pendent' ? 'Foto a punt' : 'Foto: ' + re.foto) : '');
  const text = principal === 'text';
  return `<div class="cb">
    <div class="cb-cap"><h3>Cara B</h3><span class="cb-comp">${vista.i + 1} / ${n} · ${pend} pendent${pend === 1 ? '' : 's'}</span></div>
    <p class="cb-seccio">${esc(c.seccio)}${c.clau ? ' · ' + esc(c.clau) : ''} ${fet}</p>
    <h4 class="cb-disc">${esc(c.disc)}</h4>
    <p class="cb-dubte">${esc(c.dubte)}</p>
    ${text ? '' : campVia(principal, c, g[principal] ?? '', true)}
    ${altres.filter(v => vista.obert.has(v)).map(v => campVia(v, c, g[v] ?? '', false)).join('')}
    <div class="cb-lliure"><label for="cbComentari" class="cb-etiq">${text ? 'La teva resposta' : 'Text lliure <i>· si cap opció serveix, explica-ho aquí</i>'}</label>
      <textarea id="cbComentari" rows="${text ? 4 : 2}" placeholder="Escriu, o toca el micro i parla">${esc(re?.comentari || '')}</textarea>
      <div class="cb-veu-fila"><button class="bt cb-veu" data-cb="veu" type="button">🎙️ Dicta</button><div id="cbVeuEstat" class="cb-veu-estat"></div></div>
    </div>
    <div class="cb-altres">
      ${altres.filter(v => !vista.obert.has(v)).map(v => `<button class="bt cb-mes" data-cb="obre" data-cbv="${v}">${NOMS[v]}</button>`).join('')}
      <label class="bt cb-mes cb-foto"><input id="cbFoto" type="file" accept="image/*" capture="environment"><span>📷 ${local || nomFotoDesada ? 'Canvia la foto' : 'Foto'}</span></label>
    </div>
    ${local || nomFotoDesada ? `<div class="cb-mini${local ? '' : ' sense'}">${local ? `<img src="${local}" alt="">` : ''}<span id="cbFotoEstat" class="cb-foto-estat">${esc(nomFotoDesada || 'Foto a punt')}</span><button class="cb-x" data-cb="treufoto" aria-label="Treu la foto">✕</button></div>`
      : '<span id="cbFotoEstat" class="cb-foto-estat"></span>'}
    <div class="cb-nav"><button class="bt" data-cb="ant"${vista.i ? '' : ' disabled'}>← Anterior</button><button class="bt principal" data-cb="seg">${vista.i === n - 1 ? 'Acaba ✓' : 'Següent →'}</button></div>
    <div class="cb-peu"><button class="bt discret cb-notrobo" data-cb="notrobo">No el trobo</button><button class="bt discret cb-claude" data-cb="claude">Pregunta-ho a Claude</button></div>
  </div>`;
}
// Repinta conservant el que hi ha escrit: obrir una via o posar una foto no ha d'esborrar res.
const llegeixPantalla = () => Object.fromEntries(['cbResposta', 'cbCodi', 'cbDurada', 'cbComentari'].map(id => [id, document.getElementById(id)?.value]));
function pinta(conserva = false) {
  const p = conserva ? llegeixPantalla() : {};
  const f = $('#full .cb'); if (f) f.outerHTML = html();
  if (conserva) for (const [id, v] of Object.entries(p)) { const e = document.getElementById(id); if (v != null && e) e.value = v; }
}
// ACT-1049 (3), ACT-1050 (1): cada sessió comença pel primer cas pendent en l'ordre, no on es va deixar.
export function obre() {
  const l = casos(), r = respostes();
  vista.i = Math.max(0, l.findIndex(c => !contestat(r[c.cas]))); neteja();
  F?.obreFull(html(), true);
}
const neteja = () => { aturaVeu(); vista.tria = null; vista.foto = null; vista.treuFoto = false; vista.obert = new Set(); };
// Desa el que hi ha a la pantalla (si hi ha alguna cosa) a la cua local i la puja. En blanc, no es desa res.
function desaActual(estatNou = null) {
  const c = casos()[vista.i]; if (!c) return;
  const r = respostes(), abans = r[c.cas], g = abans?.estat === 'respost' ? separa(abans.resposta) : {};
  const principal = c.tipus === 'confirma' ? 'tria' : c.tipus, val = via => document.getElementById(ID(via, via === principal))?.value;
  const o = { [c.tipus === 'confirma' ? 'confirma' : 'tria']: vista.tria ?? g.tria ?? '', codi: val('codi') ?? g.codi ?? '', durada: val('durada') ?? g.durada ?? '' };
  const resposta = ajunta(o), comentari = net($('#cbComentari')?.value ?? '');
  const fotos = llegeix(K_FOTOS, {});
  if (vista.treuFoto && fotos[c.cas]) { delete fotos[c.cas]; desa(K_FOTOS, fotos); }
  const teFoto = !vista.treuFoto && (vista.foto || abans?.foto);
  if (!estatNou && !resposta && !comentari && !teFoto) return;   // en blanc: no es desa res i el que hi havia es queda
  r[c.cas] = { estat: estatNou || 'respost', resposta: estatNou ? '' : resposta, comentari, foto: vista.treuFoto ? '' : (abans?.foto || ''), data: new Date().toISOString() };
  if (vista.foto && !estatNou) { const f = llegeix(K_FOTOS, {}); f[c.cas] = vista.foto; if (!desa(K_FOTOS, f)) F?.avisa('No hi cap la foto en aquest mòbil: torna-la a fer quan hi hagi xarxa.'); else r[c.cas].foto = 'pendent'; }
  desa(K_RESP, r);
  sincronitza();
}
function mou(d) { vista.i += d; neteja(); pinta(); $('#full').scrollTop = 0; pintaBoto(); }
async function redueix(fitxer, max = 1280) {
  const img = await createImageBitmap(fitxer), k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); img.close?.();
  return c.toDataURL('image/jpeg', 0.72);
}
// ───────── el dictat (ACT-1067 4): el del navegador, en castellà; necessita connexió ─────────
let rec = null;
function aturaVeu() { const r = rec; rec = null; try { r?.stop(); } catch {} const b = $('#full .cb-veu'); if (b) { b.classList.remove('escoltant'); b.textContent = '🎙️ Dicta'; } }
function veu() {
  const s = $('#cbVeuEstat');
  if (rec) { aturaVeu(); if (s) s.textContent = ''; return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { if (s) s.textContent = 'Aquest navegador no dicta. El micro del teclat fa el mateix.'; return; }
  const ta = $('#cbComentari'), base = ta.value ? ta.value.replace(/\s*$/, ' ') : '';
  let fixat = '';
  rec = new SR(); rec.lang = 'es-ES'; rec.interimResults = true; rec.continuous = true;
  rec.onresult = e => { let prov = '';
    for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fixat += t; else prov += t; }
    ta.value = base + fixat + prov; };
  rec.onerror = e => { const m = { 'not-allowed': 'El micròfon no té permís. El micro del teclat fa el mateix.', 'service-not-allowed': 'El micròfon no té permís. El micro del teclat fa el mateix.',
    network: 'Cal connexió per dictar.', 'no-speech': 'No he sentit res.' };
    if (s) s.textContent = m[e.error] || ('Error: ' + e.error); aturaVeu(); };
  rec.onend = () => { if (rec) aturaVeu(); };
  try { rec.start(); const b = $('#full .cb-veu'); b.classList.add('escoltant'); b.textContent = '■ Para'; if (s) s.textContent = 'Escoltant…'; }
  catch { if (s) s.textContent = 'No he pogut engegar el micro.'; rec = null; }
}
// «← Tornar» des de la Cara B desa el que hi ha, com Anterior i Següent (decisió de construcció de la XVIII).
document.addEventListener('click', e => { if (e.target.closest('[data-tornafull]') && $('#full .cb')) { desaActual(); aturaVeu(); } }, true);
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'btCaraB') { obre(); return; }
  const que = t.dataset.cb; if (!que || t.disabled) return;
  if (que === 'obre') { vista.obert.add(t.dataset.cbv); pinta(true); setTimeout(() => document.getElementById(ID(t.dataset.cbv, false))?.focus(), 30); return; }
  if (que === 'tanca') { const e2 = document.getElementById(ID(t.dataset.cbv, false)); if (e2) e2.value = ''; vista.obert.delete(t.dataset.cbv); pinta(true); return; }
  if (que === 'treufoto') { vista.foto = null; vista.treuFoto = true; pinta(true); return; }
  if (que === 'veu') { veu(); return; }
  if (que === 'tria') { vista.tria = vista.tria === t.dataset.cbv ? '' : t.dataset.cbv;
    document.querySelectorAll('#full .cb-tria').forEach(b => b.classList.toggle('triat', b.dataset.cbv === vista.tria)); return; }
  if (que === 'seg') { desaActual(); if (vista.i < casos().length - 1) mou(1); else { F?.tancaFull(); pintaBoto(); F?.avisa('Cara B: has arribat al final.'); } return; }
  if (que === 'ant') { desaActual(); mou(-1); return; }
  if (que === 'notrobo') { vista.foto = null; desaActual('no-el-trobo'); if (vista.i < casos().length - 1) mou(1); else { F?.tancaFull(); pintaBoto(); } return; }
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
  try { vista.foto = await redueix(e.target.files[0]); vista.treuFoto = false; pinta(true); }
  catch (err) { vista.foto = null; if (s) s.textContent = 'No he pogut llegir la foto'; }
});
