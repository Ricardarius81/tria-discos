// Obra XVII (ACT-1063): els desplegables amb l'aspecte de l'app. Un <select> natiu, en tocar-lo, obre la llista del sistema
// (al mòbil, una finestra d'Android que no es pot vestir amb CSS); Ricard la veia «en formats que no són acords amb la resta».
// Ara cada <select> queda dins d'un embolcall .despl, amb un botó transparent a sobre que obre una llista de l'app; el <select>
// es queda com a lloc del valor (qui el llegeix, .value i l'esdeveniment change, no canvia). Un observador vesteix també els
// que neixen més tard (les fulles), perquè un desplegable nou no torni a sortir amb l'aspecte del sistema sense que ningú ho
// recordi (13-11-2026). Fitxer propi (ACT-756). Camps: cap.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let obert = null;

export function tanca() {
  if (!obert) return;
  obert.llista.remove(); obert.toc.setAttribute('aria-expanded', 'false'); obert = null;
}

function obre(sel, toc) {
  tanca();
  const llista = document.createElement('div');
  llista.className = 'despl-llista'; llista.setAttribute('role', 'listbox');
  llista.innerHTML = [...sel.options].map((o, i) =>
    `<button type="button" role="option" data-i="${i}"${o.selected ? ' class="triat" aria-selected="true"' : ''}>${esc(o.text || '—')}</button>`).join('');
  sel.parentElement.appendChild(llista);
  toc.setAttribute('aria-expanded', 'true');
  obert = { sel, toc, llista };
  // Si la llista no cap a sota, s'obre cap amunt.
  const r = llista.getBoundingClientRect();
  if (r.bottom > window.innerHeight - 8 && sel.getBoundingClientRect().top > r.height + 16) llista.classList.add('amunt');
  llista.querySelector('.triat')?.scrollIntoView({ block: 'nearest' });
  llista.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('[data-i]'); if (!b) return;
    const i = +b.dataset.i;
    if (sel.selectedIndex !== i) {
      sel.selectedIndex = i;
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    tanca(); toc.focus({ preventScroll: true });
  });
}

export function vesteix(sel) {
  if (sel.dataset.vestit || sel.multiple || sel.dataset.natiu !== undefined || !sel.parentNode) return;
  sel.dataset.vestit = '1';
  const w = document.createElement('span'); w.className = 'despl';
  sel.parentNode.insertBefore(w, sel); w.appendChild(sel);
  const toc = document.createElement('button');
  toc.type = 'button'; toc.className = 'despl-toc';
  toc.setAttribute('aria-haspopup', 'listbox'); toc.setAttribute('aria-expanded', 'false');
  toc.setAttribute('aria-label', sel.getAttribute('aria-label') || sel.closest('label')?.querySelector('span')?.textContent || 'Tria');
  w.appendChild(toc);
  toc.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (obert?.sel === sel) tanca(); else obre(sel, toc); });
}

const vesteixTots = () => document.querySelectorAll('select:not([data-vestit])').forEach(vesteix);

export function arrenca() {
  vesteixTots();
  new MutationObserver(ms => {
    if (obert && !obert.llista.isConnected) obert = null;
    if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1))) vesteixTots();
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', e => { if (obert && !obert.llista.contains(e.target) && e.target !== obert.toc) tanca(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') tanca(); });
}
