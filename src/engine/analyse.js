// Analyse complète d'un message en mode démo (sans IA).
import { classer } from './classifieur.js'
import { extraire } from './extraction.js'
import { proposerReponse } from './reponse.js'
import { trouverCommande } from '../data/commandes.js'

export function analyserLocal(message, options = {}) {
  const classement = classer(message.sujet, message.texte)
  const infos = extraire(message.texte, message.de)
  const commande = trouverCommande(infos.numeroCommande, message.de, options.commandes)
  const brouillon = proposerReponse(classement, commande, {
    email: message.de,
    texte: message.texte,
    nouvelleAdresse: infos.nouvelleAdresse,
    aujourdHui: options.aujourdHui
  })
  return {
    ...classement,
    infos,
    numeroCommande: commande?.numero || infos.numeroCommande,
    resume: resumer(classement, commande),
    action: brouillon.action,
    escalade: brouillon.escalade,
    brouillon: brouillon.texte,
    source: 'demo'
  }
}

function resumer(c, commande) {
  const ref = commande ? ` (commande ${commande.numero})` : ''
  const ton = c.sentiment === 'negatif' ? 'Client mécontent' : c.sentiment === 'positif' ? 'Client content' : 'Client neutre'
  return `${ton}${ref}.${c.risqueLitige ? ' Menace de litige ou d\'avis négatif.' : ''}`
}
