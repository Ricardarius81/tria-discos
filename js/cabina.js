// La Cabina, pantalla (retocs del 29-11, v1.61 §7.7: ACT-909 a ACT-911) i l'exclamació de les còpies (ACT-902, ACT-919).
// Fitxer propi (ACT-756): aquí, el que no depèn de l'estat de faristol.js. Interfície, sense camp del model (§13.3), menys
// els motius de l'alerta: C.caducada() (més de 8 dies sense còpia vista pel dispositiu, ACT-568), meta copia-alarma i l'error
// de la darrera còpia (només en memòria).
//  · ACT-909: deixa de ser una fulla i passa a pantalla, amb la capçalera comuna, títol gran en Archivo i l'«enrere» del mòbil
//    igual que Tornar; entra a la memòria de navegació (tria-pantalla, ACT-770 i ACT-918).
//  · ACT-910: cinc seccions amb subtítol, en aquest ordre; fora el duplicat de les pistes de ListenBrainz; res amagat.
//  · ACT-911: «Pistes que s'ignoren sempre», subpantalla amb Tornar (meta IGNORA_SEMPRE, comparat amb Scrobble.artista).
//  · ACT-902 i ACT-919: una sola icona a la capçalera, a l'esquerra del Lloc, sense forat reservat. Ricard, el 29-11 al vespre:
//    «Mismo icono para todo y, si puedes, que me lleve al sitio de donde venga la alerta»: surt pels tres motius i porta a la
//    fila del motiu, dins de «Còpies de seguretat».
export const SECCIONS = { arxiu: 'L\'arxiu', safata: 'La safata', copies: 'Còpies de seguretat', connexions: 'Connexions', manteniment: 'Manteniment' };
export const ORDRE = ['arxiu', 'safata', 'copies', 'connexions', 'manteniment'];

// El motiu de l'exclamació, el més greu primer; cada motiu és el data-fila de la seva fila a La Cabina.
export function motiuAlerta({ caducada = false, alarma = false, error = false } = {}) {
  if (alarma) return 'alarma';
  if (error) return 'error-copia';
  if (caducada) return 'copia';
  return null;
}

export const seccio = (clau, cos) => `<section class="cab-sec" data-seccio="${clau}"><h2>${SECCIONS[clau]}</h2><ul class="llista-ajust">${cos}</ul></section>`;
export const ICONA_ALERTA = '!';
