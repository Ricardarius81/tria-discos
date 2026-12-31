// Els serveis de fora, falsos, per al banc de proves: el Drive, ListenBrainz i el component d'inici de sessió de Google.
// Cap petició no surt de la màquina: el que no és d'aquí ni d'un d'aquests tres s'avorta i es compta.

// ───────── el Drive fals ─────────
// Un magatzem a la memòria amb el que la màquina fa servir: buscar per nom, metadades, baixar, crear (multipart),
// sobreescriure, treure de la paperera, exportar un full a CSV i «about».
export class DriveFals {
  constructor() { this.fitxers = new Map(); this.n = 0; this.rellotge = Date.now() - 3600e3; this.peticions = []; }
  hora() { this.rellotge += 1000; return new Date(this.rellotge).toISOString(); }
  afegeix({ name, mimeType, parents = [], bytes = new Uint8Array(), trashed = false, appProperties = null }) {
    const id = 'f' + (++this.n);
    this.fitxers.set(id, { id, name, mimeType, parents, bytes: Buffer.from(bytes), trashed, modifiedTime: this.hora(), ...(appProperties ? { appProperties } : {}) });
    return this.fitxers.get(id);
  }
  per(nom) { return [...this.fitxers.values()].filter(f => f.name === nom && !f.trashed).sort((a, b) => b.modifiedTime.localeCompare(a.modifiedTime))[0] || null; }
  meta(f) { return { id: f.id, name: f.name, mimeType: f.mimeType, modifiedTime: f.modifiedTime, size: String(f.bytes.length), parents: f.parents, trashed: f.trashed, ...(f.appProperties ? { appProperties: f.appProperties } : {}) }; }
  // La consulta «name = '…' | name contains '…' and trashed = … [and '…' in parents] [and mimeType = '…']»
  cerca(q) {
    const nom = /name = '((?:[^'\\]|\\.)*)'/.exec(q)?.[1]?.replace(/\\(.)/g, '$1');
    const conte = /name contains '((?:[^'\\]|\\.)*)'/.exec(q)?.[1]?.replace(/\\(.)/g, '$1');
    const pap = /trashed = (true|false)/.exec(q)?.[1] === 'true';
    const pare = /'([^']+)' in parents/.exec(q)?.[1];
    const mime = /mimeType = '([^']+)'/.exec(q)?.[1];
    return [...this.fitxers.values()].filter(f => (!nom || f.name === nom) && (!conte || f.name.includes(conte)) && f.trashed === pap && (!pare || f.parents.includes(pare)) && (!mime || f.mimeType === mime))
      .sort((a, b) => b.modifiedTime.localeCompare(a.modifiedTime)).map(f => this.meta(f));
  }
  async atén(route) {
    const rq = route.request(), u = new URL(rq.url()), m = rq.method();
    this.peticions.push(m + ' ' + u.pathname + u.search);
    const json = (o, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
    if (u.pathname === '/drive/v3/about') return json({ user: { emailAddress: 'banc@proves.local' } });
    if (u.pathname === '/drive/v3/files' && m === 'GET') return json({ files: this.cerca(u.searchParams.get('q') || '') });
    let mt = /^\/drive\/v3\/files\/([^/]+)(\/export)?$/.exec(u.pathname);
    if (mt) {
      const f = this.fitxers.get(mt[1]); if (!f) return json({ error: 'not found' }, 404);
      if (mt[2]) return route.fulfill({ status: 200, contentType: 'text/csv', body: f.bytes });
      if (m === 'PATCH') { const b = JSON.parse(rq.postData() || '{}'); if ('trashed' in b) f.trashed = b.trashed; f.modifiedTime = this.hora(); return json(this.meta(f)); }
      if (u.searchParams.get('alt') === 'media') return route.fulfill({ status: 200, contentType: 'application/octet-stream', body: f.bytes });
      return json(this.meta(f));
    }
    if (u.pathname === '/upload/drive/v3/files' && m === 'POST') {
      const tipus = rq.headers()['content-type'] || '', vora = /boundary=(.+)$/.exec(tipus)?.[1];
      const cos = rq.postDataBuffer() || Buffer.alloc(0);
      const trossos = []; let i = 0; const sep = Buffer.from('--' + vora);
      while ((i = cos.indexOf(sep, i)) >= 0) { trossos.push(i); i += sep.length; }
      const parts = trossos.slice(0, -1).map((a, k) => cos.subarray(a + sep.length, trossos[k + 1]));
      const cap = p => { const j = p.indexOf('\r\n\r\n'); return j < 0 ? Buffer.alloc(0) : p.subarray(j + 4); };
      const meta = JSON.parse(cap(parts[0]).toString('utf8'));
      const dades = parts[1] ? cap(parts[1]) : Buffer.alloc(0);
      // Com el Drive de veritat: un cos que es presenta amb un tipus de Google (application/vnd.google-apps.*) es rebutja.
      // Un full de Google es crea pujant un CSV com a text/csv (12-11: la bústia no havia creat mai el seu full).
      const tipusCos = parts[1] ? (/content-type:\s*([^\r\n;]+)/i.exec(parts[1].subarray(0, parts[1].indexOf('\r\n\r\n')).toString('utf8'))?.[1] || '') : '';
      if (tipusCos.startsWith('application/vnd.google-apps')) return json({ error: { code: 400, message: 'Bad Request: invalid media type ' + tipusCos } }, 400);
      const f = this.afegeix({ name: meta.name, mimeType: meta.mimeType, parents: meta.parents || [], bytes: dades.subarray(0, Math.max(0, dades.length - 2)), appProperties: meta.appProperties || null });
      return json(this.meta(f));
    }
    mt = /^\/upload\/drive\/v3\/files\/([^/]+)$/.exec(u.pathname);
    if (mt && m === 'PATCH') {
      const f = this.fitxers.get(mt[1]); if (!f) return json({ error: 'not found' }, 404);
      f.bytes = Buffer.from(rq.postDataBuffer() || []); f.modifiedTime = this.hora();
      return json(this.meta(f));
    }
    return json({ error: 'el Drive fals no sap fer ' + m + ' ' + u.pathname }, 501);
  }
}

// ───────── ListenBrainz fals ─────────
// Torna les pistes de cada compte amb listened_at >= min_ts (com el de veritat), de la més recent a la més antiga.
export class ListenBrainzFals {
  constructor(escoltes = []) { this.escoltes = escoltes; this.crides = 0; }
  async atén(route) {
    this.crides++;
    const u = new URL(route.request().url());
    const compte = decodeURIComponent(/\/user\/([^/]+)\/listens/.exec(u.pathname)?.[1] || '');
    const min = +(u.searchParams.get('min_ts') || 0);
    const l = this.escoltes.filter(x => x.compte === compte && x.listened_at > min).sort((a, b) => b.listened_at - a.listened_at)
      .map(({ compte: _c, ...x }) => x);
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ payload: { count: l.length, listens: l } }) });
  }
}

// ───────── el component de Google, fals ─────────
// Dona un testimoni que caduca d'aquí una hora, sense finestra ni comptes.
export const GSI_FALS = `window.google = { accounts: { oauth2: { initTokenClient(o) {
  const c = { callback: o.callback, error_callback: null, requestAccessToken() {
    window.__permisos = (window.__permisos || 0) + 1;
    setTimeout(() => c.callback({ access_token: 'testimoni-fals', expires_in: 3600 }), 10); } };
  return c; } } } };`;

// ───────── la Wikipedia i MusicBrainz, falsos, per al disc anterior i el següent (ACT-626) ─────────
// Només contesten quan una comprovació els encén (actiu) i només el que porten carregat: la resta continua avortant-se
// com sempre, perquè la sonda de portades i fotos no canviï de comportament.
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
export class FontsFalses {
  constructor() { this.actiu = false; this.wp = { cerques: {}, pagines: {}, extractes: {} }; this.mb = { artistes: {}, grups: {}, releases: {}, cerquesRelease: {}, segells: {}, perGrup: {} }; this.discogs = {}; this.caa = {}; this.crides = []; }
  async atén(route) {
    if (!this.actiu) return false;
    const u = new URL(route.request().url()), q = u.searchParams;
    const json = o => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(o) });
    if (u.host === 'en.wikipedia.org' && u.pathname === '/w/api.php') {
      if (q.get('list') === 'search') {
        const s = (q.get('srsearch') || '').toLowerCase(), k = Object.keys(this.wp.cerques).find(k => s.includes(k.toLowerCase()));
        this.crides.push('wp cerca ' + s); await json({ query: { search: (this.wp.cerques[k] || []).map(title => ({ title })) } }); return true;
      }
      // Obra E (ACT-815, 6): el resum de la pàgina (prop=extracts), per a «Info».
      if (q.get('prop') === 'extracts') {
        const t = q.get('titles'), x = this.wp.extractes[t]; this.crides.push('wp resum ' + t);
        await json({ query: { pages: [x ? { title: t, extract: x } : { title: t, missing: true }] } }); return true;
      }
      if (q.get('action') === 'parse') {
        const p = q.get('page'), w = this.wp.pagines[p]; this.crides.push('wp pàgina ' + p);
        await json(w ? { parse: { title: p, wikitext: w } } : { error: { code: 'missingtitle' } }); return true;
      }
    }
    // Cover Art Archive (ACT-726): una referència carregada a caa contesta 'no-hi-ha' (404 a totes les mides) o 'imatge'
    // (un PNG d'un píxel). Com el de veritat, amb la capçalera CORS també al 404: és el que deixa la màquina llegir que
    // no hi ha portada (el cas Infinitati del 4-11 ja ho fa servir). La resta, avortada: és «no respon».
    if (u.host === 'coverartarchive.org') {
      const m = u.pathname.match(/^\/((?:release|release-group)\/[^/]+)\/(front(?:-\d+)?)$/);
      if (!m || !(m[1] in this.caa)) return false;
      const que = this.caa[m[1]]; this.crides.push('caa ' + m[1] + ' ' + m[2]);
      if (que === 'no-hi-ha') { await route.fulfill({ status: 404, contentType: 'text/plain', headers: { 'Access-Control-Allow-Origin': '*' }, body: 'Not Found' }); return true; }
      if (que === 'imatge') { await route.fulfill({ status: 200, contentType: 'image/png', headers: { 'Access-Control-Allow-Origin': '*' }, body: PIXEL }); return true; }
      return false;
    }
    // Obra G (7.6): les edicions d'un segell a Discogs, pel seu id (sense clau, ACT-827).
    if (u.host === 'api.discogs.com') {
      const m = u.pathname.match(/^\/labels\/(\d+)\/releases$/);
      if (!m || !this.discogs[m[1]]) return false;
      this.crides.push('discogs segell ' + m[1]); await json({ pagination: { pages: 1 }, releases: this.discogs[m[1]] }); return true;
    }
    if (u.host === 'musicbrainz.org') {
      // Obra G (7.6): el segell pel nom, i les seves edicions amb el número de catàleg.
      if (u.pathname === '/ws/2/label') {
        const s = q.get('query') || '', k = Object.keys(this.mb.segells).find(k => s.includes('"' + k + '"'));
        if (!k) return false;
        this.crides.push('mb segell ' + k); await json({ labels: [{ id: this.mb.segells[k].id, name: k }] }); return true;
      }
      if (u.pathname === '/ws/2/release' && q.get('label')) {
        const e = Object.values(this.mb.segells).find(x => x.id === q.get('label')); if (!e) return false;
        const off = +q.get('offset') || 0; this.crides.push('mb edicions del segell ' + e.id);
        await json({ 'release-count': e.releases.length, releases: e.releases.slice(off, off + 100) }); return true;
      }
      // Obra XXXVIII: les edicions d'un àlbum amb els seus segells (release-group + inc=labels).
      if (u.pathname === '/ws/2/release' && this.mb.perGrup[q.get('release-group')]) {
        const l = this.mb.perGrup[q.get('release-group')]; this.crides.push('mb edicions del grup ' + q.get('release-group'));
        await json({ 'release-count': l.length, releases: l }); return true;
      }
      if (u.pathname === '/ws/2/artist/') {
        const s = q.get('query') || '', k = Object.keys(this.mb.artistes).find(k => s.includes('"' + k + '"'));
        if (!k) return false;
        this.crides.push('mb artista ' + k); await json({ artists: this.mb.artistes[k] }); return true;
      }
      if (u.pathname === '/ws/2/release-group' && this.mb.grups[q.get('artist')]) {
        const l = this.mb.grups[q.get('artist')]; this.crides.push('mb grups ' + q.get('artist'));
        await json({ 'release-group-count': l.length, 'release-groups': l }); return true;
      }
      // Obra E: la cerca d'edicions (release/?query=…), per a «Info» i la durada del proper.
      if (u.pathname === '/ws/2/release/') {
        const s = q.get('query') || '', k = Object.keys(this.mb.cerquesRelease).find(k => s.includes('"' + k + '"'));
        if (!k) return false;
        this.crides.push('mb cerca release ' + k); await json({ releases: this.mb.cerquesRelease[k] }); return true;
      }
      // ACT-777: una edició amb les seves pistes (inc=recordings), per al disc nou de la safata.
      const rel = u.pathname.match(/^\/ws\/2\/release\/([^/]+)$/);
      if (rel && this.mb.releases[rel[1]]) { this.crides.push('mb release ' + rel[1]); await json(this.mb.releases[rel[1]]); return true; }
    }
    return false;
  }
}
