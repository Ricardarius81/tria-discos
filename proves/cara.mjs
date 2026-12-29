// Ajuda de l'obra XXVIII (ACT-1107): la safata només té una sessió oberta; les altres són lloms. Obre la que porta aquest text.
export async function obreSessio(pagina, text) {
  const l = pagina.locator('#safataCos button.sf-llom[data-sfobre]', { hasText: text }).first();
  if (await l.count()) { await l.click(); await pagina.waitForTimeout(250); }
}
// Obra XXIX (ACT-1108): «Més» desplega tots els contextos i «Menys» els plega; «Ignora» es desplega amb les seves dues opcions.
export async function obreLlocs(card) { const b = card.locator('[data-sftots]').first(); if (await b.count() && await b.getAttribute('aria-expanded') !== 'true') await b.click(); }
export async function obreIgnora(card) { const b = card.locator('[data-sfignoramenu]').first(); if (await b.getAttribute('aria-expanded', { timeout: 5000 }) !== 'true') await b.click(); await card.locator('.sf-menu').first().waitFor({ timeout: 3000 }); }
