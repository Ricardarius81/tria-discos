// Obra XXX (ACT-1115): on surt l'avís groc. A dalt a l'esquerra, a l'espai que deixen les icones de la capçalera: abans queia a sobre de
// la franja «Connecta amb el Drive». La capçalera canvia (l'exclamació de les còpies, «Tornar», l'amplada), i per això es mesura en obrir-lo.
// Amb una fitxa a pantalla completa (.full.complet), on hi ha «← Tornar» a dalt, el CSS el deixa on era (ACT-525). Cap camp.
export const DURA = 5000;   // Ricard, 29-12; abans, 6,5 s
export function colloca() {
  const av = document.getElementById('avis'), cap = document.querySelector('header.barra')?.getBoundingClientRect(); if (!av) return;
  const x = ['btAlerta', 'btLloc', 'btSafata'].map(id => document.getElementById(id)?.getBoundingClientRect()).filter(b => b?.width).map(b => b.left);
  const lliure = cap?.width && x.length ? Math.min(...x) - cap.left - 20 : 0;
  av.classList.toggle('a-dalt', lliure > 150);   // sense capçalera a la vista, on era
  if (lliure > 150) { av.style.setProperty('--avis-x', cap.left + 12 + 'px'); av.style.setProperty('--avis-w', lliure + 'px'); }
  // Un text llarg (gairebé sempre, un error) que baixaria fins a la franja del Drive va en lletra petita.
  av.classList.remove('petit');
  if (lliure > 150 && av.getBoundingClientRect().bottom > cap.bottom) av.classList.add('petit');
}
// Tocar l'avís el tanca, i prou: desfer és només el botó, que té el seu codi a faristol.js.
document.getElementById('avis')?.addEventListener('click', e => { if (e.target.id !== 'avisBt') e.currentTarget.classList.remove('obert'); });
window.addEventListener('resize', colloca);
