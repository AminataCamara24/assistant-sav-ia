// Catégories de tickets SAV, avec les mots qui les signalent (sans accents, en minuscules).
export const CATEGORIES = {
  livraison: {
    label: 'Livraison / suivi',
    couleur: '#2563eb',
    mots: { 'pas recu': 3, 'rien recu': 3, 'toujours pas': 2, 'colis': 1, 'livraison': 2, 'livre': 1, 'suivi': 2, 'numero de suivi': 3, 'expedition': 2, 'retard': 2, 'ou est': 2, 'ou en est': 2, 'transporteur': 1 }
  },
  produit_abime: {
    label: 'Produit abîmé ou erroné',
    couleur: '#dc2626',
    mots: { 'abime': 3, 'casse': 3, 'ecrase': 3, 'endommage': 3, 'defectueux': 3, 'erreur de produit': 3, 'pas le bon': 3, 'mauvais article': 3, 'fuite': 2, 'photo': 1 }
  },
  remboursement: {
    label: 'Remboursement',
    couleur: '#9333ea',
    mots: { 'rembourse': 3, 'remboursement': 3, 'remboursee': 3, 'argent': 2, 'retour': 1, 'retourner': 2, 'avoir': 1, 'banque': 2, 'opposition': 2 }
  },
  abonnement: {
    label: 'Abonnement',
    couleur: '#0d9488',
    mots: { 'abonnement': 3, 'resilier': 3, 'resiliation': 3, 'desabonner': 3, 'pause': 2, 'preleve': 2, 'prelevement': 2, 'frequence': 2, 'sauter un mois': 3 }
  },
  modification_commande: {
    label: 'Modifier une commande',
    couleur: '#ea580c',
    mots: { 'adresse': 3, 'modifier': 2, 'changer': 1, 'trompe': 2, 'annuler ma commande': 3, 'ajouter un article': 3 }
  },
  paiement: {
    label: 'Paiement / facture',
    couleur: '#ca8a04',
    mots: { 'paiement': 3, 'debite': 3, 'facture': 3, 'carte': 1, 'payer': 2, 'en attente de paiement': 3, 'double': 1 }
  },
  question_produit: {
    label: 'Question produit',
    couleur: '#4f46e5',
    mots: { 'est-ce que': 1, 'convient': 2, 'combien de': 2, 'dosage': 3, 'fonctionne': 2, 'utiliser': 1, 'surface': 2, 'composition': 3, 'chiot': 1, 'compatible': 2, '?': 1 }
  },
  avis_positif: {
    label: 'Avis positif',
    couleur: '#16a34a',
    mots: { 'merci': 1, 'bravo': 3, 'super': 2, 'genial': 3, 'ravi': 3, 'jamais ete aussi belle': 3, 'top': 2, 'satisfait': 2 }
  },
  spam: {
    label: 'Spam / prospection',
    couleur: '#6b7280',
    mots: { 'referencement': 3, 'seo': 3, 'cliquez ici': 3, 'offre exclusive': 2, 'trafic': 2, 'partenariat': 1, 'crypto': 3, 'gagnez': 2 }
  }
}

export const URGENCES = { haute: 'Urgent', moyenne: 'Normal', basse: 'Peut attendre' }
export const SENTIMENTS = { negatif: 'Mécontent', neutre: 'Neutre', positif: 'Content' }
export const STATUTS = { a_traiter: 'À traiter', envoye: 'Répondu', escalade: 'Transmis à un humain', ignore: 'Archivé' }
