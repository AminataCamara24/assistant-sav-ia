import { describe, it, expect } from 'vitest'
import { classer } from '../src/engine/classifieur.js'
import { normaliser } from '../src/engine/texte.js'

describe('normaliser', () => {
  it('retire accents, majuscules et espaces en trop', () => {
    expect(normaliser('  Colis ABÎMÉ   reçu ')).toBe('colis abime recu')
  })
})

describe('classer', () => {
  it('reconnaît un retard de livraison', () => {
    const r = classer('Où est mon colis ?', "Je n'ai toujours pas reçu ma commande.")
    expect(r.categorie).toBe('livraison')
  })

  it('reconnaît un produit abîmé et le met en urgent', () => {
    const r = classer('Problème', 'Le pot est arrivé cassé et le carton écrasé.')
    expect(r.categorie).toBe('produit_abime')
    expect(r.urgence).toBe('haute')
  })

  it('détecte une menace de litige et un client mécontent', () => {
    const r = classer('Remboursement', 'Remboursez-moi sinon je fais opposition auprès de ma banque. Inadmissible.')
    expect(r.categorie).toBe('remboursement')
    expect(r.sentiment).toBe('negatif')
    expect(r.risqueLitige).toBe(true)
    expect(r.urgence).toBe('haute')
  })

  it('classe la résiliation dans abonnement', () => {
    expect(classer('', 'Je souhaite résilier mon abonnement.').categorie).toBe('abonnement')
  })

  it('met un spam en basse priorité', () => {
    const r = classer('Offre SEO', 'Améliorez votre référencement, cliquez ici.')
    expect(r.categorie).toBe('spam')
    expect(r.urgence).toBe('basse')
  })

  it('reconnaît un avis positif', () => {
    const r = classer('Merci', 'Bravo, produit génial !')
    expect(r.categorie).toBe('avis_positif')
    expect(r.sentiment).toBe('positif')
  })

  it('renvoie une confiance entre 0 et 1 et des mots-clés sans doublon', () => {
    const r = classer('Toujours pas', "toujours pas reçu, toujours pas de colis, je perds patience")
    expect(r.confiance).toBeGreaterThan(0)
    expect(r.confiance).toBeLessThanOrEqual(1)
    expect(new Set(r.motsCles).size).toBe(r.motsCles.length)
  })

  it('ne plante pas sur un message vide', () => {
    const r = classer('', '')
    expect(r.categorie).toBe('question_produit')
    expect(r.confiance).toBeLessThan(0.5)
  })
})
