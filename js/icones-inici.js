// Les il·lustracions del menú «La Meva Discoteca» (obra VI, ACT-887 c i ACT-888). Ricard: «inspirados en portadas de discos»,
// «bonitos, con color realista, no de dibujos animados», «mas cercano a una foto sin que sea una foto, pero mas realista con
// lo que representa». I, el 28-11 al vespre: que «no se vean tan iguales entre ellos». Per això cada una té la seva llum,
// el seu fons i la seva paleta (cap comparteix el fons fosc amb vinyeta de la Maqueta 4), un sol objecte gran que omple el
// quadre, ombres i reflexos de material (fusta, cartró, llautó, vinil, vidre, plàstic, cromat, vidre il·luminat) i un gra fi
// comú, que és l'única cosa que es repeteix. SVG a mà, sense fitxers ni connexió: es guarden amb el codi (sw.js).
// Retocs del 28-11 (ACT-895): «que los hacemos redondos en vez de cuadrados? Como si fuesen discos de vinilo». Proposta de
// Claude, «si»: el solc del vinil és el marc comú i la galeta del centro, gran, porta la paleta i el dibuix de cada secció,
// perquè no s'assemblin entre elles. La primera parada de cada SVG és el color de la seva galeta (el banc ho mira).
// Sense camp del model: és aspecte.

// Els filtres que fan servir totes: el gra de foto, la fusta, el feltre, l'ombra tova i el desenfocament.
export const FILTRES = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="ig-gra" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .22 0"/></filter>
  <filter id="ig-fusta" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .42" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .32  0 0 0 0 .18  0 0 0 0 .07  0 0 0 1.3 -.35"/></filter>
  <filter id="ig-feltre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .3  0 0 0 0 .2  0 0 0 .55 0"/></filter>
  <filter id="ig-teixit" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency=".6 .05" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 .8  0 0 0 0 .85  0 0 0 0 .9  0 0 0 .18 0"/></filter>
  <filter id="ig-ombra" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.6"/><feOffset dx="1.5" dy="3.2"/><feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="ig-boira" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="ig-boira2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4"/></filter>
</defs></svg>`;

const gra = '<rect width="100" height="100" filter="url(#ig-gra)" opacity=".7"/>';
// El vinil: negre, amb solcs, dues llums que hi rellisquen i la galeta (r = 35) amb el seu degradat.
const solcs = Array.from({ length: 9 }, (_, i) => `<circle cx="50" cy="50" r="${47.2 - i * 1.35}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width=".45"/>`).join('');
const vinil = (id, c0, c1, dibuix, vora = '#000') => `<svg viewBox="0 0 100 100" aria-hidden="true">
  <defs><radialGradient id="${id}-g" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient>
    <radialGradient id="${id}-v" cx=".5" cy=".5" r=".5"><stop offset=".68" stop-color="#2A2A2C"/><stop offset=".97" stop-color="#121213"/><stop offset="1" stop-color="#050505"/></radialGradient></defs>
  <circle cx="50" cy="50" r="50" fill="url(#${id}-v)"/>${solcs}
  <path d="M50 50L12 18A50 50 0 0 1 32 4.6Z" fill="#fff" opacity=".10"/><path d="M50 50L88 82A50 50 0 0 1 68 95.4Z" fill="#fff" opacity=".07"/>
  <circle cx="50" cy="50" r="35.5" fill="${vora}" opacity=".35"/><circle cx="50" cy="50" r="35" fill="url(#${id}-g)"/>
  <circle cx="50" cy="50" r="35" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width=".8"/>
  <g filter="url(#ig-ombra)">${dibuix}</g>${gra}</svg>`;
const forat = (c = '#1a1a1a') => `<circle cx="50" cy="50" r="2.2" fill="${c}"/>`;

export const ICONES = {
  // Tots els discos: tres caixes de CD apilades i un vinil que en treu el cap, «un poco de cada».
  tots: vinil('it', '#F6E7C8', '#C99B5B', `
    <circle cx="61" cy="42" r="15" fill="#151515"/><circle cx="61" cy="42" r="5" fill="#C23B2A"/><circle cx="61" cy="42" r="1.2" fill="#eee"/>
    <g transform="rotate(-6 46 58)"><rect x="27" y="50" width="36" height="9" rx="1" fill="#2F5D8A"/><rect x="27" y="50" width="4" height="9" fill="#183451"/></g>
    <g transform="rotate(3 48 66)"><rect x="29" y="60" width="37" height="9" rx="1" fill="#E7E2D6"/><rect x="29" y="60" width="4" height="9" fill="#B9B2A3"/></g>
    <g transform="rotate(-2 47 74)"><rect x="28" y="70" width="36" height="9" rx="1" fill="#B8452E"/><rect x="28" y="70" width="4" height="9" fill="#7C2617"/></g>
    <rect x="28" y="50" width="34" height="1.4" fill="#fff" opacity=".45"/>`),
  // Agrupacions: dues portades combinades, com el mosaic d'un grup a la mateixa app.
  agr: vinil('ia', '#A9C6E6', '#3A6596', `
    <g transform="rotate(-10 41 50)"><rect x="22" y="32" width="34" height="34" rx="2" fill="#E9B44C"/><circle cx="39" cy="49" r="9" fill="#8A3B12" opacity=".85"/><rect x="22" y="32" width="34" height="34" rx="2" fill="none" stroke="#fff" stroke-opacity=".5"/></g>
    <g transform="rotate(9 59 52)"><rect x="42" y="34" width="34" height="34" rx="2" fill="#1E2A3A"/><path d="M42 58L52 48L60 55L68 45L76 54V68H42Z" fill="#5FB3A5"/><circle cx="67" cy="42" r="3.5" fill="#F3E9D2"/><rect x="42" y="34" width="34" height="34" rx="2" fill="none" stroke="#fff" stroke-opacity=".5"/></g>`),
  // Llistes de reproducció: la casete, la mixtape de tota la vida.
  llis: vinil('il', '#F7B08C', '#C04E33', `
    <rect x="20" y="33" width="60" height="38" rx="4" fill="#2B2B30"/><rect x="24" y="37" width="52" height="16" rx="2" fill="#F4EBD8"/>
    <path d="M27 42h30M27 46h22" stroke="#C04E33" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="31" y="55" width="38" height="12" rx="6" fill="#141416"/>
    <circle cx="39" cy="61" r="4.2" fill="#E9E4DA"/><circle cx="61" cy="61" r="4.2" fill="#E9E4DA"/>
    <circle cx="39" cy="61" r="1.6" fill="#141416"/><circle cx="61" cy="61" r="1.6" fill="#141416"/>
    <path d="M32 71l3-5h30l3 5" fill="#3A3A40"/>`),
  // Discos en rotació: els auriculars amb la fletxa de repetir, com a la fitxa del disc.
  rot: vinil('ir', '#8FE0D4', '#1E7C74', `
    <path d="M29 58v-6a21 21 0 0 1 42 0v6" fill="none" stroke="#14302D" stroke-width="5" stroke-linecap="round"/>
    <rect x="23" y="55" width="11" height="18" rx="4" fill="#14302D"/><rect x="66" y="55" width="11" height="18" rx="4" fill="#14302D"/>
    <rect x="25" y="57" width="3" height="12" rx="1.5" fill="#fff" opacity=".35"/><rect x="68" y="57" width="3" height="12" rx="1.5" fill="#fff" opacity=".35"/>
    <path d="M42 60a8 8 0 1 0 8-8" fill="none" stroke="#F6F1E4" stroke-width="3.2" stroke-linecap="round"/><path d="M47.5 47.5l3.5 4.6-4.4 3.2" fill="none" stroke="#F6F1E4" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`),
  // Aparador: un aparador il·luminat de nit, amb tres discos exposats.
  apa: vinil('ip', '#8A7BD1', '#2A1F55', `
    <rect x="20" y="30" width="60" height="42" rx="3" fill="#121A2E"/><rect x="23" y="33" width="54" height="36" rx="2" fill="#F7E7B5" opacity=".92"/>
    <path d="M23 33h54L68 40H32Z" fill="#fff" opacity=".5"/>
    <rect x="27" y="45" width="14" height="14" fill="#B8452E"/><rect x="43" y="42" width="14" height="17" fill="#2F5D8A"/><rect x="59" y="45" width="14" height="14" fill="#3F7A4E"/>
    <rect x="23" y="59" width="54" height="3" fill="#8C6A46"/><rect x="18" y="72" width="64" height="3" rx="1.5" fill="#0B0F1C"/>`),
  // Historial: la galeta és l'esfera d'un rellotge, amb les agulles que surten de l'eix.
  hist: vinil('ih', '#FFF7E2', '#DDBF7E', `
    ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r1 = i % 3 ? 29.5 : 27, r2 = 32.5;
      return `<line x1="${(50 + r1 * Math.sin(a)).toFixed(2)}" y1="${(50 - r1 * Math.cos(a)).toFixed(2)}" x2="${(50 + r2 * Math.sin(a)).toFixed(2)}" y2="${(50 - r2 * Math.cos(a)).toFixed(2)}" stroke="#3B2E1A" stroke-width="${i % 3 ? 1.2 : 2.4}" stroke-linecap="round"/>`; }).join('')}
    <path d="M50 50L50 29" stroke="#2A1F10" stroke-width="3.2" stroke-linecap="round"/><path d="M50 50L64 58" stroke="#2A1F10" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M50 50L40 66" stroke="#B8452E" stroke-width="1.1" stroke-linecap="round"/><circle cx="50" cy="50" r="3.4" fill="#2A1F10"/>`, '#7A5A20'),
  // Gramola: l'arc d'una gramola, amb els tubs de llum de colors.
  gram: vinil('ij', '#F07A6E', '#8C1E2B', `
    <path d="M30 76V48a20 20 0 0 1 40 0v28Z" fill="#2B1A12"/><path d="M34 74V48a16 16 0 0 1 32 0v26Z" fill="#F6D58A"/>
    <path d="M38 72V49a12 12 0 0 1 24 0v23" fill="none" stroke="#E2563F" stroke-width="2.6"/><path d="M42 72V50a8 8 0 0 1 16 0v22" fill="none" stroke="#3F8FD1" stroke-width="2.4"/>
    <rect x="44" y="58" width="12" height="9" rx="1.5" fill="#2B1A12"/><path d="M28 76h44" stroke="#14100C" stroke-width="3" stroke-linecap="round"/>`),
  // Afinació: el diapasó de llautó.
  afi: vinil('if', '#B5DB9F', '#3E6B37', `
    <path d="M42 22v22a8 8 0 0 0 16 0V22" fill="none" stroke="#C9963A" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M42 22v22a8 8 0 0 0 16 0V22" fill="none" stroke="#F6D88E" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
    <rect x="47.4" y="51" width="5.2" height="27" rx="2.6" fill="#B07F2A"/><rect x="48.4" y="52" width="1.4" height="24" rx=".7" fill="#F6D88E" opacity=".7"/>
    <path d="M32 30c-3 4-3 10 0 14M68 30c3 4 3 10 0 14" fill="none" stroke="#1F3A1C" stroke-width="2" stroke-linecap="round" opacity=".6"/>`),
  // Cabina: el vúmetre de la cabina d'enregistrament.
  cab: vinil('ic', '#EEF1F4', '#8A939D', `
    <rect x="22" y="34" width="56" height="34" rx="4" fill="#1F2226"/><rect x="25" y="37" width="50" height="28" rx="2" fill="#F3E6C2"/>
    <path d="M31 60a22 22 0 0 1 38 0" fill="none" stroke="#3B3020" stroke-width="1.2"/><path d="M61 52a22 22 0 0 1 8 8" fill="none" stroke="#C23B2A" stroke-width="2.4"/>
    ${[-50, -30, -10, 10, 30, 50].map(g => { const a = g * Math.PI / 180; return `<line x1="${(50 + 19 * Math.sin(a)).toFixed(2)}" y1="${(64 - 19 * Math.cos(a)).toFixed(2)}" x2="${(50 + 22 * Math.sin(a)).toFixed(2)}" y2="${(64 - 22 * Math.cos(a)).toFixed(2)}" stroke="#3B3020" stroke-width="1"/>`; }).join('')}
    <path d="M50 64L60 45" stroke="#141414" stroke-width="1.4" stroke-linecap="round"/><circle cx="50" cy="64" r="2.4" fill="#141414"/>
    <text x="50" y="58" text-anchor="middle" font-size="5" font-family="Arial" font-weight="700" fill="#3B3020">VU</text>`),
};
