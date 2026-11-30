// Mode IA : Claude analyse le message et rédige le brouillon.
// La réponse est forcée au format JSON (structured outputs) puis revérifiée ici.
import { CATEGORIES, URGENCES, SENTIMENTS } from './categories.js'

export const MODELE = 'claude-opus-5-5'

export const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['categorie', 'urgence', 'sentiment', 'risqueLitige', 'resume', 'action', 'escalade', 'brouillon', 'confiance'],
  properties: {
    categorie: { type: 'string', enum: Object.keys(CATEGORIES) },
    urgence: { type: 'string', enum: Object.keys(URGENCES) },
    sentiment: { type: 'string', enum: Object.keys(SENTIMENTS) },
    risqueLitige: { type: 'boolean' },
    resume: { type: 'string', description: 'Une phrase pour le conseiller' },
    action: { type: 'string', description: 'Action concrète à faire dans la boutique' },
    escalade: { type: 'boolean', description: 'true si un responsable doit valider' },
    brouillon: { type: 'string', description: 'Réponse au client, vide pour un spam' },
    confiance: { type: 'number', description: 'Entre 0 et 1' }
  }
}

const CONSIGNES = `Tu es l'assistant du service client d'une boutique e-commerce (produits naturels pour le jardin et compléments pour chiens, vente par abonnement).
Pour chaque message client, tu classes la demande et tu rédiges un brouillon de réponse qu'un conseiller relira avant envoi.
Règles :
- Réponds en français, en vouvoyant le client, avec un ton chaleureux, simple et court (5 phrases maximum), signé "L'équipe service client".
- Utilise uniquement les informations de la commande fournie. N'invente jamais un numéro de suivi, une date ou un montant.
- Si une information manque (numéro de commande, photo...), demande-la.
- Ne promets jamais un remboursement : mets escalade à true et dis qu'un responsable valide la demande.
- Mets risqueLitige à true si le client menace (banque, avis négatif, avocat, plainte).
- N'utilise ni tiret long ni demi-cadratin.
- Pour un spam, brouillon vide et action "Archiver sans répondre".`

export async function creerClient(cleApi) {
  // Le SDK n'est chargé qu'en mode IA, pour garder le mode démo léger.
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  // Clé saisie par l'utilisateur, gardée dans son navigateur uniquement (voir README).
  return new Anthropic({ apiKey: cleApi, dangerouslyAllowBrowser: true })
}

export async function analyserAvecClaude(message, commande, cleApi, client = null) {
  client = client || (await creerClient(cleApi))
  const contenu = [
    `Date du jour : ${new Date().toISOString().slice(0, 10)}`,
    `Expéditeur : ${message.de}`,
    `Sujet : ${message.sujet}`,
    `Message :\n${message.texte}`,
    `Commande trouvée dans la boutique : ${commande ? JSON.stringify(commande) : 'aucune'}`
  ].join('\n\n')

  const reponse = await client.beta.messages.create({
    model: MODELE,
    max_tokens: 4000,
    system: CONSIGNES,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    messages: [{ role: 'user', content: contenu }]
  })

  if (reponse.stop_reason === 'refusal') throw new Error("L'IA a refusé de traiter ce message.")
  if (reponse.stop_reason === 'max_tokens') throw new Error("Réponse de l'IA coupée, réessayez.")
  const bloc = reponse.content.find((b) => b.type === 'text')
  if (!bloc) throw new Error("Réponse de l'IA vide.")
  return { ...validerResultatIA(JSON.parse(bloc.text)), numeroCommande: commande?.numero || null, source: 'claude' }
}

// Double vérification côté appli : on ne fait jamais confiance aveuglément à une sortie d'IA.
export function validerResultatIA(r) {
  const erreurs = []
  if (!r || typeof r !== 'object') throw new Error('Résultat IA invalide')
  if (!CATEGORIES[r.categorie]) erreurs.push('categorie')
  if (!URGENCES[r.urgence]) erreurs.push('urgence')
  if (!SENTIMENTS[r.sentiment]) erreurs.push('sentiment')
  for (const champ of ['resume', 'action', 'brouillon']) if (typeof r[champ] !== 'string') erreurs.push(champ)
  if (erreurs.length) throw new Error(`Résultat IA invalide : ${erreurs.join(', ')}`)
  const confiance = Number(r.confiance)
  return {
    categorie: r.categorie,
    urgence: r.urgence,
    sentiment: r.sentiment,
    risqueLitige: Boolean(r.risqueLitige),
    resume: r.resume.trim(),
    action: r.action.trim(),
    escalade: Boolean(r.escalade) || Boolean(r.risqueLitige),
    brouillon: r.brouillon.replace(/[–—]/g, ',').trim(),
    confiance: Number.isFinite(confiance) ? Math.max(0, Math.min(1, confiance)) : 0.5,
    motsCles: []
  }
}
