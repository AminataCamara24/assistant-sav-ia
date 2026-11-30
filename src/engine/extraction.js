// Extraction des infos utiles dans un message : numéro de commande, e-mail, téléphone, adresse.
const RE_COMMANDE = /(?:#|commande\s*(?:n[°o.]?\s*)?|n[°o]\s*)(\d{3,6})\b/i
const RE_EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/
const RE_TEL = /(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}/
const RE_ADRESSE = /\d{1,4}\s*(?:bis|ter)?,?\s+(?:rue|avenue|av\.|boulevard|bd|chemin|allée|allee|place|impasse|route)\s[^,.\n]+,?\s*\d{5}\s+[A-Za-zÀ-ÿ' -]+/i

export function extraire(texte, expediteur = '') {
  const t = texte || ''
  const commande = t.match(RE_COMMANDE)
  const email = t.match(RE_EMAIL)
  const tel = t.match(RE_TEL)
  const adresse = t.match(RE_ADRESSE)
  return {
    numeroCommande: commande ? `#${commande[1]}` : null,
    email: email ? email[0] : (expediteur || null),
    telephone: tel ? tel[0] : null,
    nouvelleAdresse: adresse ? adresse[0].trim() : null
  }
}
