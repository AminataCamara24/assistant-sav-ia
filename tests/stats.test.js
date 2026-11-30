import { describe, it, expect } from 'vitest'
import { calculerStats, trierTickets, MINUTES_REPONSE_MANUELLE, MINUTES_RELECTURE } from '../src/engine/stats.js'
import { versCsv } from '../src/engine/csv.js'

const t = (id, urgence, statut = 'a_traiter', extra = {}) => ({
  message: { id, recuLe: `2026-11-30T0${id.length}:00:00`, de: 'a@b.fr', sujet: 'Sujet; avec "guillemets"' },
  analyse: { categorie: 'livraison', urgence, sentiment: 'neutre' },
  statut, brouillonModifie: null, categorieCorrigee: false, ...extra
})

describe('calculerStats', () => {
  it('calcule le taux de brouillons envoyés sans retouche', () => {
    const s = calculerStats([
      t('a', 'haute', 'envoye', { brouillonModifie: false }),
      t('b', 'basse', 'envoye', { brouillonModifie: true }),
      t('c', 'haute')
    ])
    expect(s.tauxAcceptation).toBe(0.5)
    expect(s.aTraiter).toBe(1)
    expect(s.urgentsOuverts).toBe(1)
    expect(s.minutesGagnees).toBe(Math.round(2 * (MINUTES_REPONSE_MANUELLE - MINUTES_RELECTURE)))
  })

  it('mesure la précision du tri avec les corrections manuelles', () => {
    const s = calculerStats([t('a', 'haute', 'a_traiter', { categorieCorrigee: true }), t('b', 'basse')])
    expect(s.precisionTri).toBe(0.5)
  })

  it('renvoie null quand il n\'y a pas encore de données', () => {
    expect(calculerStats([]).tauxAcceptation).toBeNull()
  })
})

describe('trierTickets', () => {
  it('met les tickets ouverts et urgents en premier', () => {
    const tries = trierTickets([t('a', 'basse'), t('bb', 'haute', 'envoye'), t('ccc', 'haute')])
    expect(tries.map((x) => x.message.id)).toEqual(['ccc', 'a', 'bb'])
  })
})

describe('versCsv', () => {
  it('échappe les points-virgules et guillemets', () => {
    const csv = versCsv([t('a', 'haute')])
    expect(csv.split('\n')[1]).toContain('"Sujet; avec ""guillemets"""')
  })
})
