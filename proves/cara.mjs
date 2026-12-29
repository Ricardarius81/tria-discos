// Ajuda de l'obra XXVIII (ACT-1107): la safata només té una sessió oberta; les altres són lloms. Obre la que porta aquest text.
export async function obreSessio(pagina, text) {
  const l = pagina.locator('#safataCos button.sf-llom[data-sfobre]', { hasText: text }).first();
  if (await l.count()) { await l.click(); await pagina.waitForTimeout(250); }
}
// El «···» d'una targeta oberta (on viuen «No ho sé», «Ignora sempre…» i el canal).
export async function obreMenu(card) { const b = card.locator('[data-sfmenu]'); if (await b.getAttribute('aria-expanded') !== 'true') await b.click(); }
