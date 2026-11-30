// Outils de texte : mise en forme pour la recherche de mots-clés.
export function normaliser(texte) {
  return (texte || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function compter(texteNormalise, mot) {
  if (mot === '?') return (texteNormalise.match(/\?/g) || []).length
  const echappe = mot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // Le mot doit commencer au début d'un mot (abime trouve aussi abimee).
  const re = new RegExp(`(^|[^a-z0-9])${echappe}`, 'g')
  return (texteNormalise.match(re) || []).length
}
