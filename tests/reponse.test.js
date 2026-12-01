import { describe, it, expect } from 'vitest'
import { analyserLocal } from '../src/engine/analyse.js'
import { proposerReponse } from '../src/engine/reponse.js'
import { MESSAGES_DEMO } from '../src/data/messages.js'
import { trouverCommande } from '../src/data/commandes.js'

const JOUR = '2026-11-30'
const msg = (id) => MESSAGES_DEMO.find((m) => m.id === id)

describe('brouillons de réponse', () => {
  it('signale le retard et ouvre une enquête quand la date prévue est passée', () => {
    const a = analyserLocal(msg('m1'), { aujourdHui: JOUR })
    expect(a.brouillon).toContain('Bonjour Claire')
    expect(a.brouillon).toContain('6A12345678901')
    expect(a.brouillon).toContain('retard')
    expect(a.action).toBe('Ouvrir une enquête transporteur')
  })

  it("utilise uniquement les données de la commande (pas d'invention)", () => {
    const a = analyserLocal(msg('m2'), { aujourdHui: JOUR })
    expect(a.brouillon).toContain('#1043')
    expect(a.brouillon).not.toMatch(/6A\d+/)
  })

  it('ne promet jamais un remboursement seul : escalade obligatoire', () => {
    const a = analyserLocal(msg('m6'), { aujourdHui: JOUR })
    expect(a.categorie).toBe('remboursement')
    expect(a.escalade).toBe(true)
    expect(a.brouillon).not.toMatch(/nous vous remboursons/i)
  })

  it("modifie l'adresse si la commande n'est pas encore partie", () => {
    const a = analyserLocal(msg('m4'), { aujourdHui: JOUR })
    expect(a.categorie).toBe('modification_commande')
    expect(a.brouillon).toContain('12 rue des Lilas')
  })

  it("propose une redirection si la commande est déjà expédiée", () => {
    const r = proposerReponse({ categorie: 'modification_commande', sentiment: 'neutre' }, trouverCommande('#1042'), { aujourdHui: JOUR })
    expect(r.escalade).toBe(true)
    expect(r.texte).toContain('redirection')
  })

  it('distingue la pause et la résiliation d\'abonnement', () => {
    expect(analyserLocal(msg('m10'), { aujourdHui: JOUR }).action).toContain('pause')
    expect(analyserLocal(msg('m3'), { aujourdHui: JOUR }).action).toContain('Résilier')
  })

  it('demande le numéro de commande quand il est introuvable', () => {
    const a = analyserLocal(msg('m12'), { aujourdHui: JOUR })
    expect(a.brouillon).toContain('numéro de commande')
  })

  it("n'écrit pas de réponse à un spam", () => {
    const a = analyserLocal(msg('m8'), { aujourdHui: JOUR })
    expect(a.brouillon).toBe('')
    expect(a.action).toBe('Archiver sans répondre')
  })

  it("n'utilise ni tiret long ni demi-cadratin dans les brouillons", () => {
    for (const m of MESSAGES_DEMO) {
      expect(analyserLocal(m, { aujourdHui: JOUR }).brouillon).not.toMatch(/[–—]/)
    }
  })

  it('classe correctement les 12 messages de démo', () => {
    const attendu = {
      m1: 'livraison', m2: 'produit_abime', m3: 'abonnement', m4: 'modification_commande', m5: 'question_produit', m6: 'remboursement',
      m7: 'avis_positif', m8: 'spam', m9: 'paiement', m10: 'abonnement', m11: 'question_produit', m12: 'livraison'
    }
    for (const m of MESSAGES_DEMO) expect(analyserLocal(m, { aujourdHui: JOUR }).categorie, m.id).toBe(attendu[m.id])
  })
})

describe('livraison pas encore expédiée', () => {
  it("propose de confirmer la date d'envoi plutôt qu'un lien de suivi", () => {
    const a = analyserLocal({ de: 'sophie.leroy@example.com', sujet: 'Commande', texte: "Ma commande #1044 n'est toujours pas arrivée, je suis déçue." }, { aujourdHui: JOUR })
    expect(a.urgence).toBe('haute')
    expect(a.action).toBe("Confirmer la date d'envoi")
    expect(a.brouillon).toContain('en cours de préparation')
  })
})
