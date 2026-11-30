import { describe, it, expect, vi } from 'vitest'
import { analyserAvecClaude, validerResultatIA, SCHEMA, MODELE } from '../src/engine/ia.js'
import { CATEGORIES } from '../src/engine/categories.js'

const valide = {
  categorie: 'livraison', urgence: 'haute', sentiment: 'negatif', risqueLitige: false,
  resume: 'Colis en retard.', action: 'Ouvrir une enquête', escalade: false,
  brouillon: 'Bonjour Claire, votre colis est en route.', confiance: 0.9
}

function faux(reponse) {
  return { beta: { messages: { create: vi.fn().mockResolvedValue(reponse) } } }
}

describe('validerResultatIA', () => {
  it('accepte un résultat correct', () => {
    expect(validerResultatIA(valide).categorie).toBe('livraison')
  })
  it('refuse une catégorie inventée', () => {
    expect(() => validerResultatIA({ ...valide, categorie: 'meteo' })).toThrow(/categorie/)
  })
  it('borne la confiance entre 0 et 1', () => {
    expect(validerResultatIA({ ...valide, confiance: 7 }).confiance).toBe(1)
    expect(validerResultatIA({ ...valide, confiance: 'abc' }).confiance).toBe(0.5)
  })
  it('force l\'escalade en cas de risque de litige', () => {
    expect(validerResultatIA({ ...valide, risqueLitige: true, escalade: false }).escalade).toBe(true)
  })
  it('retire les tirets longs du brouillon', () => {
    expect(validerResultatIA({ ...valide, brouillon: 'Bonjour — merci' }).brouillon).not.toMatch(/—/)
  })
})

describe('schéma JSON', () => {
  it('limite les catégories à celles de l\'appli', () => {
    expect(SCHEMA.properties.categorie.enum).toEqual(Object.keys(CATEGORIES))
    expect(SCHEMA.additionalProperties).toBe(false)
  })
})

describe('analyserAvecClaude (API simulée)', () => {
  const message = { de: 'claire.martin@example.com', sujet: 'Retard', texte: 'Où est mon colis ?' }

  it('envoie le message et la commande, puis lit le JSON', async () => {
    const client = faux({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(valide) }] })
    const r = await analyserAvecClaude(message, { numero: '#1042' }, 'cle', client)
    expect(r.source).toBe('claude')
    expect(r.numeroCommande).toBe('#1042')
    const appel = client.beta.messages.create.mock.calls[0][0]
    expect(appel.model).toBe(MODELE)
    expect(appel.output_config.format.type).toBe('json_schema')
    expect(appel.messages[0].content).toContain('#1042')
  })

  it('signale un refus du modèle', async () => {
    const client = faux({ stop_reason: 'refusal', content: [] })
    await expect(analyserAvecClaude(message, null, 'cle', client)).rejects.toThrow(/refusé/)
  })

  it('signale une réponse coupée', async () => {
    const client = faux({ stop_reason: 'max_tokens', content: [{ type: 'text', text: '{"cat' }] })
    await expect(analyserAvecClaude(message, null, 'cle', client)).rejects.toThrow(/coupée/)
  })
})
