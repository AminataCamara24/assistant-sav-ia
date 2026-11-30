// Classifieur local (mode démo) : mots-clés pondérés + règles d'urgence et de sentiment.
// Gratuit, instantané et explicable : on affiche les mots qui ont décidé.
import { CATEGORIES } from './categories.js'
import { normaliser, compter } from './texte.js'

const MOTS_NEGATIFS = { 'inadmissible': 3, 'scandale': 3, 'honteux': 3, 'perdre patience': 3, 'decu': 2, 'decue': 2, 'jamais rien': 2, 'personne ne repond': 3, 'toujours pas': 1, 'deuxieme fois': 2, 'enerve': 2, 'nul': 2 }
const MOTS_POSITIFS = { 'merci beaucoup': 1, 'bravo': 2, 'super': 2, 'genial': 2, 'ravi': 2, 'parfait': 2, 'jamais ete aussi belle': 3 }
const MENACES = ['banque', 'avis', 'trustpilot', 'avocat', 'plainte', 'signalement', 'opposition', 'dgccrf', 'litige']

function score(texte, mots) {
  let total = 0
  const trouves = []
  for (const [mot, poids] of Object.entries(mots)) {
    const n = compter(texte, mot)
    if (n > 0) {
      total += poids * Math.min(n, 2)
      trouves.push(mot)
    }
  }
  return { total, trouves }
}

export function classer(sujet, texte) {
  const t = normaliser(`${sujet || ''} . ${texte || ''}`)
  const scores = Object.entries(CATEGORIES).map(([id, cat]) => ({ id, ...score(t, cat.mots) }))
  scores.sort((a, b) => b.total - a.total)
  const [premier, second] = scores
  const somme = scores.reduce((s, c) => s + c.total, 0)

  let categorie = premier.total > 0 ? premier.id : 'question_produit'
  let confiance = somme > 0 ? premier.total / somme : 0.2
  // Écart faible entre les deux premières catégories : on baisse la confiance.
  if (second && premier.total - second.total <= 1) confiance *= 0.8

  const neg = score(t, MOTS_NEGATIFS)
  const pos = score(t, MOTS_POSITIFS)
  const menace = MENACES.filter((m) => compter(t, m) > 0)
  let sentiment = 'neutre'
  if (neg.total >= 2 || menace.length) sentiment = 'negatif'
  else if (pos.total >= 2 || categorie === 'avis_positif') sentiment = 'positif'

  let urgence = 'moyenne'
  if (categorie === 'spam' || categorie === 'avis_positif') urgence = 'basse'
  if (categorie === 'question_produit' && sentiment !== 'negatif') urgence = 'basse'
  if (sentiment === 'negatif' || menace.length || ['produit_abime', 'remboursement'].includes(categorie)) urgence = 'haute'
  if (categorie === 'modification_commande') urgence = 'haute' // à faire avant l'expédition

  return {
    categorie,
    confiance: Math.round(Math.min(1, confiance) * 100) / 100,
    sentiment,
    urgence,
    risqueLitige: menace.length > 0,
    motsCles: [...new Set([...premier.trouves, ...neg.trouves, ...menace])].slice(0, 8)
  }
}
