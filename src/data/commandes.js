// Commandes fictives, au format proche de l'API Admin de Shopify (champs simplifiés).
// En production, ces données viendraient de l'API de la boutique.
export const COMMANDES = [
  {
    numero: '#1042', email: 'claire.martin@example.com', client: 'Claire Martin',
    date: '2026-11-18', total: 39.9, paiement: 'payee', expedition: 'expediee',
    transporteur: 'Colissimo', suivi: '6A12345678901', livraisonPrevue: '2026-11-22',
    articles: ['Kit entretien naturel du jardin (abonnement)'], abonnement: true
  },
  {
    numero: '#1043', email: 'karim.benali@example.com', client: 'Karim Benali',
    date: '2026-11-20', total: 24.5, paiement: 'payee', expedition: 'livree',
    transporteur: 'Mondial Relay', suivi: 'MR99887766', livraisonPrevue: '2026-11-24',
    articles: ['Compléments articulations chien (60 bouchées)'], abonnement: false
  },
  {
    numero: '#1044', email: 'sophie.leroy@example.com', client: 'Sophie Leroy',
    date: '2026-11-25', total: 54.0, paiement: 'payee', expedition: 'en_preparation',
    transporteur: null, suivi: null, livraisonPrevue: '2026-12-02',
    articles: ['Diffuseur anti-moustiques', 'Recharge x2'], abonnement: false
  },
  {
    numero: '#1045', email: 'julien.petit@example.com', client: 'Julien Petit',
    date: '2026-11-12', total: 29.9, paiement: 'payee', expedition: 'livree',
    transporteur: 'Colissimo', suivi: '6A55554444333', livraisonPrevue: '2026-11-16',
    articles: ['Kit entretien naturel du jardin (abonnement)'], abonnement: true
  },
  {
    numero: '#1046', email: 'amelie.roux@example.com', client: 'Amélie Roux',
    date: '2026-11-21', total: 32.0, paiement: 'payee', expedition: 'expediee',
    transporteur: 'Colissimo', suivi: '6A77778888999', livraisonPrevue: '2026-11-25',
    articles: ['Compléments peau et pelage chien'], abonnement: true
  },
  {
    numero: '#1047', email: 'thomas.girard@example.com', client: 'Thomas Girard',
    date: '2026-11-27', total: 18.0, paiement: 'en_attente', expedition: 'non_expediee',
    transporteur: null, suivi: null, livraisonPrevue: null,
    articles: ['Engrais organique gazon 2 kg'], abonnement: false
  }
]

export function trouverCommande(numero, email, commandes = COMMANDES) {
  if (numero) {
    const n = numero.replace('#', '')
    const trouvee = commandes.find((c) => c.numero.replace('#', '') === n)
    if (trouvee) return trouvee
  }
  if (email) {
    const parEmail = commandes
      .filter((c) => c.email.toLowerCase() === email.toLowerCase())
      .sort((a, b) => b.date.localeCompare(a.date))
    if (parEmail.length) return parEmail[0]
  }
  return null
}
