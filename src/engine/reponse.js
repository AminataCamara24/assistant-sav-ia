// Brouillons de réponse : modèles remplis avec les vraies données de la commande.
// Le brouillon n'est jamais envoyé seul : un humain le relit et le valide.

const SIGNATURE = "\n\nBelle journée,\nL'équipe service client"

function dateFr(iso) {
  if (!iso) return 'bientôt'
  const [a, m, j] = iso.split('-')
  return `${j}/${m}/${a}`
}

function prenom(commande, email) {
  if (commande?.client) return commande.client.split(' ')[0]
  if (email) {
    const p = email.split('@')[0].split(/[._-]/)[0]
    return p.charAt(0).toUpperCase() + p.slice(1)
  }
  return ''
}

function etatLivraison(c, aujourdHui) {
  if (!c) return null
  if (c.expedition === 'livree') return `D'après ${c.transporteur}, votre commande ${c.numero} est indiquée comme livrée.`
  if (c.expedition === 'expediee') {
    const enRetard = c.livraisonPrevue && c.livraisonPrevue < aujourdHui
    return `Votre commande ${c.numero} a été confiée à ${c.transporteur} (suivi ${c.suivi}).` +
      (enRetard ? ` La livraison était prévue le ${dateFr(c.livraisonPrevue)} : elle a donc du retard et nous ouvrons une enquête auprès du transporteur aujourd'hui.` : ` La livraison est prévue le ${dateFr(c.livraisonPrevue)}.`)
  }
  if (c.expedition === 'en_preparation') return `Votre commande ${c.numero} est en cours de préparation, l'envoi est prévu sous 48 h.`
  return `Votre commande ${c.numero} n'est pas encore expédiée.`
}

/**
 * @returns {{ texte: string, action: string, escalade: boolean }}
 */
export function proposerReponse(analyse, commande, contexte = {}) {
  const aujourdHui = contexte.aujourdHui || new Date().toISOString().slice(0, 10)
  const nom = prenom(commande, contexte.email)
  const bonjour = `Bonjour${nom ? ' ' + nom : ''},\n\n`
  const excuse = analyse.sentiment === 'negatif' ? 'Je comprends votre frustration et je suis désolée pour ce désagrément. ' : ''
  const sansCommande = "Pour que je puisse vérifier, pouvez-vous me donner votre numéro de commande (il commence par #) ?"
  let corps = ''
  let action = ''
  let escalade = false

  switch (analyse.categorie) {
    case 'livraison':
      corps = excuse + (commande ? etatLivraison(commande, aujourdHui) : sansCommande)
      if (commande?.expedition === 'expediee' && commande.livraisonPrevue < aujourdHui) {
        corps += " Si le colis n'est pas retrouvé sous 48 h, nous vous renvoyons la commande sans frais."
        action = 'Ouvrir une enquête transporteur'
      } else if (commande && !commande.suivi) {
        action = "Confirmer la date d'envoi"
      } else action = commande ? 'Envoyer le lien de suivi' : 'Demander le numéro de commande'
      break
    case 'produit_abime':
      corps = excuse + (commande
        ? `Merci pour la photo. Nous vous envoyons un nouveau produit dès aujourd'hui pour la commande ${commande.numero}, sans frais et sans retour à faire.`
        : `Merci de nous avoir prévenus. ${sansCommande} Nous vous enverrons un remplacement sans frais.`)
      action = 'Renvoyer le produit (remplacement gratuit)'
      break
    case 'remboursement':
      corps = excuse + (commande
        ? `J'ai bien votre commande ${commande.numero} (${commande.total.toFixed(2).replace('.', ',')} €). ${etatLivraison(commande, aujourdHui) || ''} Je transmets votre demande de remboursement à un responsable qui vous répond aujourd'hui.`
        : `${sansCommande} Je transmets ensuite votre demande à un responsable.`)
      action = 'Valider le remboursement (responsable)'
      escalade = true
      break
    case 'abonnement': {
      const t = (contexte.texte || '').toLowerCase()
      if (/pause|suspend/.test(t)) {
        corps = "C'est possible : je mets votre abonnement en pause pour les mois demandés. Vous ne serez pas prélevé pendant la pause et l'envoi reprendra automatiquement ensuite."
        action = "Mettre l'abonnement en pause"
      } else {
        corps = "C'est noté. Avant de résilier, sachez que vous pouvez aussi mettre votre abonnement en pause si c'est temporaire. Si vous confirmez la résiliation, vous ne serez plus prélevé à partir du prochain cycle et je vous envoie une confirmation par e-mail."
        action = "Résilier l'abonnement (proposer la pause d'abord)"
      }
      break
    }
    case 'modification_commande':
      if (commande && ['en_preparation', 'non_expediee'].includes(commande.expedition)) {
        corps = `Bonne nouvelle, votre commande ${commande.numero} n'est pas encore partie : je modifie l'adresse${contexte.nouvelleAdresse ? ` pour « ${contexte.nouvelleAdresse} »` : ''}. Vous recevrez le suivi à l'expédition.`
        action = "Modifier l'adresse dans la boutique avant l'expédition"
      } else if (commande) {
        corps = `Votre commande ${commande.numero} est déjà expédiée, je ne peux plus modifier l'adresse directement. Je contacte ${commande.transporteur} pour demander une redirection.`
        action = 'Demander une redirection au transporteur'
        escalade = true
      } else {
        corps = sansCommande
        action = 'Demander le numéro de commande'
      }
      break
    case 'paiement':
      corps = commande
        ? `Je vérifie le paiement de votre commande ${commande.numero}. Si vous avez été débité, il s'agit souvent d'une autorisation bancaire qui se met à jour sous 24 h. Je reviens vers vous dès que c'est vérifié.`
        : `${sansCommande} Je vérifie ensuite le paiement.`
      action = 'Vérifier le paiement dans la boutique'
      escalade = true
      break
    case 'question_produit':
      corps = "Merci pour votre question. [À compléter avec la fiche produit : usage, dosage, surface couverte.] N'hésitez pas si vous avez besoin d'autre chose."
      action = 'Répondre avec la fiche produit'
      break
    case 'avis_positif':
      corps = "Merci beaucoup pour ce message, ça fait vraiment plaisir à toute l'équipe ! Si vous avez deux minutes, un avis sur notre site aiderait d'autres jardiniers à nous découvrir."
      action = 'Remercier et proposer de laisser un avis'
      break
    case 'spam':
      return { texte: '', action: 'Archiver sans répondre', escalade: false }
    default:
      corps = "Merci pour votre message, je regarde et je reviens vers vous rapidement."
      action = 'Lire et répondre'
  }

  if (analyse.risqueLitige) {
    escalade = true
    action += ' + prévenir un responsable (risque de litige)'
  }
  return { texte: bonjour + corps + SIGNATURE, action, escalade }
}
