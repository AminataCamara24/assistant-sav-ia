// Indicateurs produit : ce qui dit si l'assistant fait vraiment gagner du temps.
export const MINUTES_REPONSE_MANUELLE = 6
export const MINUTES_RELECTURE = 1.5

export function calculerStats(tickets) {
  const total = tickets.length
  const traites = tickets.filter((t) => t.statut !== 'a_traiter')
  const envoyes = tickets.filter((t) => t.statut === 'envoye')
  const sansModif = envoyes.filter((t) => t.brouillonModifie === false)
  const parCategorie = {}
  const parUrgence = { haute: 0, moyenne: 0, basse: 0 }
  for (const t of tickets) {
    if (!t.analyse) continue
    parCategorie[t.analyse.categorie] = (parCategorie[t.analyse.categorie] || 0) + 1
    parUrgence[t.analyse.urgence] += 1
  }
  const corrections = tickets.filter((t) => t.categorieCorrigee).length
  const analyses = tickets.filter((t) => t.analyse).length
  return {
    total,
    aTraiter: total - traites.length,
    urgentsOuverts: tickets.filter((t) => t.statut === 'a_traiter' && t.analyse?.urgence === 'haute').length,
    tauxAcceptation: envoyes.length ? sansModif.length / envoyes.length : null,
    precisionTri: analyses ? 1 - corrections / analyses : null,
    minutesGagnees: Math.round(envoyes.length * (MINUTES_REPONSE_MANUELLE - MINUTES_RELECTURE) + tickets.filter((t) => t.statut === 'ignore').length * 1),
    tauxEscalade: traites.length ? tickets.filter((t) => t.statut === 'escalade').length / traites.length : null,
    parCategorie,
    parUrgence
  }
}

const POIDS_URGENCE = { haute: 0, moyenne: 1, basse: 2 }
export function trierTickets(tickets) {
  return [...tickets].sort((a, b) => {
    const ouvertA = a.statut === 'a_traiter' ? 0 : 1
    const ouvertB = b.statut === 'a_traiter' ? 0 : 1
    if (ouvertA !== ouvertB) return ouvertA - ouvertB
    const ua = POIDS_URGENCE[a.analyse?.urgence] ?? 1
    const ub = POIDS_URGENCE[b.analyse?.urgence] ?? 1
    if (ua !== ub) return ua - ub
    return a.message.recuLe.localeCompare(b.message.recuLe)
  })
}
