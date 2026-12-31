// Obra XXXII (30-12): la integral de Glenn Gould (Sony 88875032222, 81 CD), que Ricard escolta disc a disc des del 2016. Entra sencera i un sol
// cop (canvia l'ACT-668, «voy construyendo poco a poco las partes»): amb només el 48 i el 49 a dins, treure el 49 tancava la caixa.
//  · Els noms, de la foto dels lloms de l'1-9 (tanda_caudal_caixes); l'ordre i les durades, de MusicBrainz (release RELEASE), disc per disc.
//  · Els discos 80 i 81 són entrevistes i MusicBrainz no en té la durada: hi entren sense, excepció de Ricard (30-12) al port de càrrega
//    (v1.29), fins que la miri al llibret. La durada total és la dels altres 79: PROVISIONAL.
//  · De l'1 al 47, i el 48 que Ricard ha dit que ja ha acabat, neixen com a escoltats, amb la data d'avui (H-05.c, §8.4).
//  · Bach: The French Suites, que era una fitxa solta, en passa a ser el 48, viu, amb «És part d'un que ja tinc» (esPart, ACT-665 a 668).
// Camps: Part.numero, Part.nom, Part.durada, Part.data_darrera_escolta, Part.rotacio_actual, Edició.durada_total, meta (AJUST_GOULD).
import { esPart } from './afinacio.js?v=4';

export const RELEASE = '9bbb41de-00f1-43ba-a699-27c9df94b543', TITOL = 'The Complete Columbia Album Collection', ESCOLTATS = 48;
export const DISCOS = [
  ["Bach: The Goldberg Variations (1955)", 39],
  ["Beethoven: Piano Sonatas Nos. 30-32", 55],
  ["Beethoven: Piano Concerto 2 · Bach: Keyboard Concerto 1 (Bernstein)", 52],
  ["Bach: Partitas Nos. 5 & 6", 41],
  ["Haydn: Piano Sonata Hob. XVI:49 · Mozart: Piano Sonata No. 10", 43],
  ["Beethoven: Piano Concerto 1 · Bach: Keyboard Concerto 5 (Golschmann)", 45],
  ["Berg: Sonata No. 1 · Krenek: Sonata No. 3 · Schoenberg: 3 Piano Pieces", 48],
  ["Beethoven: Piano Concerto No. 3 (Bernstein)", 38],
  ["Bach: Italian Concerto · Partitas Nos. 1 & 2", 40],
  ["Gould: String Quartet Op. 1 (The Symphonia Quartet)", 36],
  ["Brahms: 10 Intermezzi for Piano", 43],
  ["Beethoven: Piano Concerto No. 4 (Bernstein)", 37],
  ["Bach: The Art of Fugue (Fugues 1-9)", 31],
  ["Mozart: Piano Concerto No. 24 · Schoenberg: Piano Concerto", 51],
  ["R. Strauss: Enoch Arden (Claude Rains)", 58],
  ["Bach: The Well-Tempered Clavier I (Preludes & Fugues 1-8)", 38],
  ["Bach: Partitas Nos. 3 & 4 · Toccata BWV 914", 46],
  ["Bach: The Well-Tempered Clavier I (Preludes & Fugues 9-16)", 35],
  ["Bach: The Two- and Three-Part Inventions", 50],
  ["Beethoven: Piano Sonatas Nos. 5-7", 42],
  ["Bach: The Well-Tempered Clavier I (Preludes & Fugues 17-24)", 36],
  ["The Music of Arnold Schoenberg Vol. 4 — disc 1 de 2", 55],
  ["The Music of Arnold Schoenberg Vol. 4 — disc 2 de 2", 60],
  ["Beethoven: Piano Concerto No. 5 «Emperor» (Stokowski)", 43],
  ["The Music of Arnold Schoenberg Vol. 7 — disc 1 de 2", 37],
  ["The Music of Arnold Schoenberg Vol. 7 — disc 2 de 2", 34],
  ["Beethoven: Piano Sonatas Nos. 8-10", 42],
  ["Bach: Keyboard Concertos Nos. 3, 5 & 7 (Golschmann)", 40],
  ["Canadian Music in the 20th Century", 39],
  ["Mozart: Piano Sonatas Nos. 1-5", 48],
  ["Bach: The Well-Tempered Clavier II (Preludes & Fugues 1-8)", 37],
  ["Bach: The Goldberg Variations (1955, re-channeled for stereo)", 39],
  ["Beethoven/Liszt: Symphony No. 5", 39],
  ["Scriabin: Piano Sonata No. 3 · Prokofiev: Piano Sonata No. 7", 43],
  ["Mozart: Piano Sonatas Nos. 6, 7 & 9", 50],
  ["Bach: Keyboard Concertos Nos. 2 & 4 (Golschmann)", 33],
  ["Schumann: Piano Quintet · Piano Quartet (Bernstein)", 57],
  ["Beethoven: Piano Sonatas Nos. 8, 14 & 23", 57],
  ["Bach: The Well-Tempered Clavier II (Preludes & Fugues 9-16)", 34],
  ["Beethoven: Variations WoO 80, Op. 34 & Op. 35 «Eroica»", 53],
  ["Bach: The Well-Tempered Clavier II (Preludes & Fugues 17-24)", 34],
  ["A Consort of Musicke bye William Byrde and Orlando Gibbons", 43],
  ["Mozart: Piano Sonatas Nos. 8, 10, 12 & 13", 50],
  ["Music from Kurt Vonnegut's «Slaughterhouse-Five»", 39],
  ["Schoenberg: Complete Songs for Voice and Piano, Vol. 2", 61],
  ["Handel: Suites for Harpsichord HWV 426-429", 44],
  ["Grieg: Piano Sonata · Bizet: Nocturne in D · Variations chromatiques", 45],
  ["Bach: French Suites Nos. 1-4", 39],
  ["Mozart: Piano Sonatas Nos. 11, 15 & 16 · Fantasia K 397", 48],
  ["Hindemith: The 3 Piano Sonatas", 66],
  ["Wagner/Gould: Piano Transcriptions of Orchestral Music", 47],
  ["Beethoven: Piano Sonatas Nos. 16-18", 58],
  ["Bach: French Suites Nos. 5 & 6 · Overture in the French Style", 47],
  ["Bach: The 3 Sonatas for Harpsichord & Viola da Gamba (Rose)", 42],
  ["Beethoven: Bagatelles Opp. 33 & 126", 42],
  ["Mozart: Piano Sonatas Nos. 14, 17 & 18 · Fantasia K 475", 58],
  ["Hindemith: Complete Sonatas for Brass and Piano — disc 1 de 2", 36],
  ["Hindemith: Complete Sonatas for Brass and Piano — disc 2 de 2", 47],
  ["Bach: The 6 Sonatas for Harpsichord and Violin (Laredo) — disc 1 de 2", 47],
  ["Bach: The 6 Sonatas for Harpsichord and Violin (Laredo) — disc 2 de 2", 50],
  ["Bach: The 6 English Suites — disc 1 de 2", 56],
  ["Bach: The 6 English Suites — disc 2 de 2", 56],
  ["Sibelius: 3 Sonatinas Op. 67 · Kyllikki", 38],
  ["Hindemith: Das Marienleben (Roxolana Roslak) — disc 1 de 2", 38],
  ["Hindemith: Das Marienleben (Roxolana Roslak) — disc 2 de 2", 41],
  ["Bach: Toccatas Vol. I — BWV 910, 912 & 913", 43],
  ["Bach: Toccatas Vol. II — BWV 911, 914-916", 38],
  ["Bach: Preludes, Fughettas & Fugues", 41],
  ["Beethoven: Piano Sonatas Nos. 1-3 & 15 — disc 1 de 2", 48],
  ["Beethoven: Piano Sonatas Nos. 1-3 & 15 — disc 2 de 2", 48],
  ["The Glenn Gould Silver Jubilee Album — disc 1 de 2", 46],
  ["The Glenn Gould Silver Jubilee Album — disc 2 de 2", 55],
  ["Haydn: The 6 Last Sonatas — disc 1 de 2", 44],
  ["Haydn: The 6 Last Sonatas — disc 2 de 2", 36],
  ["Bach: The Goldberg Variations (1981)", 51],
  ["Brahms: 4 Ballades Op. 10 · 2 Rhapsodies Op. 79", 42],
  ["Beethoven: Piano Sonatas Nos. 12 & 13", 44],
  ["R. Strauss: Piano Sonata · 5 Piano Pieces", 55],
  ["Glenn Gould: Concert Dropout — In Conversation with John McClure", 54],
  ["Glenn Gould on His Performances of the «Goldberg Variations»", null],
  ["Glenn Gould on Bach (in German), Beethoven & Serkin", null]
];
export const AJUST_GOULD = 'ajust-gould-xxxii';
const fila = (db, sql, p = []) => { const st = db.prepare(sql); st.bind(p); const r = st.step() ? st.getAsObject() : null; st.free(); return r; };
// La fitxa solta de les French Suites (39′, la de la llavor), si encara no és de cap caixa.
const solta = db => fila(db, `SELECT e.id, a.artista_id FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
  WHERE ar.nom_canonic = 'Glenn Gould' AND a.titol = 'Bach: The French Suites' AND e.durada_total = 39 AND NOT EXISTS (SELECT 1 FROM part p WHERE p.edicio_id = e.id)
    AND NOT EXISTS (SELECT 1 FROM album b WHERE b.artista_id = ar.id AND b.titol = ?) LIMIT 1`, [TITOL]);
export const calGould = db => !fila(db, 'SELECT 1 AS x FROM meta WHERE clau = ?', [AJUST_GOULD]) && !!solta(db);
export const ajustaGould = db => {
  const x = solta(db); if (!x) return null;
  const ara = new Date().toISOString();
  db.run('INSERT INTO album (titol, artista_id) VALUES (?, ?)', [TITOL, x.artista_id]);
  db.run(`INSERT INTO edicio (album_id, nom_edicio, durada_total, any_edicio, segell, codis_cataleg, formats, app_escolta, portada, portada_origen, lot_carrega)
          VALUES (?, 'Glenn Gould Remastered, 81 CD', ?, 2015, 'Sony Classical', '["88875032222"]', '["CD","streaming"]', 'amazon', ?, 'sonda', 'CAIXA')`,
         [fila(db, 'SELECT last_insert_rowid() AS id').id, 3559, 'release/' + RELEASE]);
  const id = fila(db, 'SELECT last_insert_rowid() AS id').id;
  DISCOS.forEach(([nom, min], i) => db.run('INSERT INTO part (edicio_id, numero, nom, durada, data_darrera_escolta) VALUES (?, ?, ?, ?, ?)', [id, i + 1, nom, min, i < ESCOLTATS ? ara : null]));
  esPart({ de: x.id, a: id, partId: fila(db, 'SELECT id FROM part WHERE edicio_id = ? AND numero = 48', [id]).id })(db);
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [AJUST_GOULD, JSON.stringify({ data: ara, edicio: id })]);
  return id;
};

// Obra XXXIII (ACT-1134): el 30-12 Ricard va voler posar la portada del Mozart al 49 i va anar a parar a la caixa sencera (Edició.portada), perquè
// la portada gran de la fitxa canviava la de la caixa. Passa al 49 i la caixa recupera la seva. Un sol cop (marca a meta), i sense res a
// canviar no escriu. Queda com a «triada», i no com a «sonda»: una portada endevinada la substitueix la d'una escolta (escoltes.js), que en
// una caixa és la d'un dels seus discos.
export const AJUST_PORTADA = 'ajust-gould-portada-xxxiii', PORTADA_49 = 'release-group/020cd496-4b3b-49c3-86c5-08adee3ada46';
const caixaAmbEl49 = db => fila(db, `SELECT e.id, p.id AS part, p.portada AS te FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
  JOIN part p ON p.edicio_id = e.id AND p.numero = 49 WHERE ar.nom_canonic = 'Glenn Gould' AND a.titol = ? AND e.portada = ?`, [TITOL, PORTADA_49]);
export const calPortadaGould = db => !fila(db, 'SELECT 1 AS x FROM meta WHERE clau = ?', [AJUST_PORTADA]) && !!caixaAmbEl49(db);
export const ajustaPortadaGould = db => {
  const x = caixaAmbEl49(db); if (!x) return;
  if (!x.te) db.run('UPDATE part SET portada = ? WHERE id = ?', [PORTADA_49, x.part]);
  db.run("UPDATE edicio SET portada = ?, portada_origen = 'triada' WHERE id = ?", ['release/' + RELEASE, x.id]);
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [AJUST_PORTADA, JSON.stringify({ data: new Date().toISOString() })]);
};

// Obra XXXVIII (ACT-1151, ACT-1155): del llibret (31-12), el 80 dura 50:50 i el 81, 37:29; amb ells la caixa fa 3647' (3559 + 88:19) i ja no és
// provisional. I els noms: el ▶ busca artista + Part.nom (titPlay, caixa.js), i els dels lloms del 79, el 80, el 81 i nou més no trobaven el seu
// disc a l'streaming (provat a Apple Music, un per un). Passen a dir-se com allà. Només es canvia el que encara és com va entrar. Un sol cop.
export const AJUST_FINAL = 'ajust-gould-final-xxxviii';
const NOMS = { 54: 'Bach: The Three Sonatas for Viola da Gamba and Keyboard, BWV 1027-1029',
  59: 'Bach: The Six Sonatas for Violin and Keyboard, BWV 1014-1019 — disc 1 de 2', 60: 'Bach: The Six Sonatas for Violin and Keyboard, BWV 1014-1019 — disc 2 de 2',
  61: 'Bach: The English Suites Nos. 1-6, BWV 806-811 — disc 1 de 2', 62: 'Bach: The English Suites Nos. 1-6, BWV 806-811 — disc 2 de 2',
  63: 'Sibelius: Three Sonatines, Op. 67 & Three Lyric Pieces, Op. 41', 66: 'Bach: Toccatas Vol. 1, BWV 910, 912 & 913', 67: 'Bach: Toccatas Vol. 2, BWV 911 & 914-916',
  77: 'Beethoven: Piano Sonatas No. 12, Op. 26 & No. 13, Op. 27, No. 1', 79: 'Glenn Gould: Concert Dropout',
  80: 'Glenn Gould Discusses His Goldberg Variations with Tim Page', 81: 'Glenn Gould über Johann Sebastian Bach' };
const laCaixa = db => fila(db, `SELECT e.id FROM edicio e JOIN album a ON a.id = e.album_id JOIN artista ar ON ar.id = a.artista_id
  WHERE ar.nom_canonic = 'Glenn Gould' AND a.titol = ? AND (SELECT COUNT(*) FROM part p WHERE p.edicio_id = e.id) = 81 LIMIT 1`, [TITOL])?.id;
export const calFinalGould = db => !fila(db, 'SELECT 1 AS x FROM meta WHERE clau = ?', [AJUST_FINAL]) && !!laCaixa(db);
export const ajustaFinalGould = db => {
  const id = laCaixa(db); if (!id) return;
  for (const [n, min] of [[80, 51], [81, 37]]) db.run('UPDATE part SET durada = ? WHERE edicio_id = ? AND numero = ? AND durada IS NULL', [min, id, n]);
  db.run('UPDATE edicio SET durada_total = 3647 WHERE id = ? AND durada_total = 3559', [id]);
  for (const [n, nom] of Object.entries(NOMS)) db.run('UPDATE part SET nom = ? WHERE edicio_id = ? AND numero = ? AND nom = ?', [nom, id, +n, DISCOS[n - 1][0]]);
  db.run('INSERT OR REPLACE INTO meta (clau, valor) VALUES (?, ?)', [AJUST_FINAL, JSON.stringify({ data: new Date().toISOString(), edicio: id })]);
};
