// El filtre de temps (obra XV, ACT-1046, ACT-1048 3): la primera peça de La Gramola, a Discos en Rotació i a l'Historial.
// Fitxer propi (ACT-756). Només mana el temps i tria ell: es queden els que duren el que s'ha escrit o menys, de més a menys
// (de més a prop a més lluny de la xifra), i a igual durada l'ordre habitual de la pantalla.
// Camps: el número que pinta la targeta, sense camp nou: Edició.Durada total, Part.Durada de la part viva (D.rotacio, D.fitxa
// ja el donen com a «min») i la suma d'un grup (§7.5). Els minuts no es desen a l'arxiu ni compten com a Petició; viuen en
// memòria i s'esborren en tancar l'app.
export const llegeixMinuts = v => { const n = parseInt(String(v ?? '').replace(/\D+/g, ''), 10); return n > 0 ? n : null; };
const suma = m => m.length && m.every(x => x.min) ? m.reduce((s, x) => s + x.min, 0) : null;
// Discos en Rotació: un grup per la seva suma; una caixa «esperant» no pinta durada i no surt.
export const minutsRot = x => x.grup ? suma(x.membres || []) : (x.esperant ? null : x.min || null);
// Historial: la fila ja porta el «min» que pinta (filaHistorial).
export const minutsHist = f => (f && f.min) || null;
// Obra XXXII (30-12): «minuts» pot tornar un número o les opcions d'un disc (trams.js: el sencer, el que en queda, el tram que toca). Es queda
// la més gran que hi cap, i va a x.encaix perquè la targeta digui què és.
export function filtra(llista, max, minuts) {
  if (!max) return llista;
  const millor = v => (Array.isArray(v) ? v : v == null ? [] : [{ m: v, txt: null }]).filter(o => o.m <= max).sort((a, b) => b.m - a.m)[0];
  return llista.map((x, i) => ({ x, i, o: millor(minuts(x)) })).filter(y => y.o)
    .sort((a, b) => b.o.m - a.o.m || a.i - b.i).map(y => y.o.txt ? { ...y.x, encaix: y.o } : y.x);
}
// ACT-1048 (3): sense resultats, aquesta frase (i la fila «Si no trobes res» es queda).
export const buit = n => `Cap disc de ${n} minuts o menys.`;
