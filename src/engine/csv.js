// Export CSV (séparateur ; pour Excel en français).
function cellule(v) {
  const s = v === null || v === undefined ? '' : String(v)
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function versCsv(tickets) {
  const entetes = ['id', 'recu_le', 'expediteur', 'sujet', 'categorie', 'urgence', 'sentiment', 'commande', 'action', 'statut', 'brouillon_modifie']
  const lignes = tickets.map((t) => [
    t.message.id, t.message.recuLe, t.message.de, t.message.sujet,
    t.analyse?.categorie, t.analyse?.urgence, t.analyse?.sentiment, t.analyse?.numeroCommande,
    t.analyse?.action, t.statut, t.brouillonModifie
  ].map(cellule).join(';'))
  return [entetes.join(';'), ...lignes].join('\n')
}
