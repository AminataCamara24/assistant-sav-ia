import { describe, it, expect } from 'vitest'
import { extraire } from '../src/engine/extraction.js'
import { trouverCommande } from '../src/data/commandes.js'

describe('extraire', () => {
  it.each([
    ['commande #1042 pas reçue', '#1042'],
    ['ma commande 1043 est cassée', '#1043'],
    ['la commande n°1044', '#1044'],
    ['commande N° 1045', '#1045']
  ])('trouve le numéro de commande dans « %s »', (texte, attendu) => {
    expect(extraire(texte).numeroCommande).toBe(attendu)
  })

  it("garde l'e-mail de l'expéditeur si le message n'en contient pas", () => {
    expect(extraire('bonjour', 'a@b.fr').email).toBe('a@b.fr')
  })

  it('trouve un téléphone et une nouvelle adresse', () => {
    const r = extraire('Appelez-moi au 06 12 34 56 78. Nouvelle adresse : 12 rue des Lilas, 13200 Arles.')
    expect(r.telephone).toBe('06 12 34 56 78')
    expect(r.nouvelleAdresse).toContain('12 rue des Lilas')
    expect(r.nouvelleAdresse).toContain('13200 Arles')
  })

  it("ne confond pas un montant avec un numéro de commande", () => {
    expect(extraire('Il coûte 25 euros').numeroCommande).toBeNull()
  })
})

describe('trouverCommande', () => {
  it('trouve par numéro, avec ou sans #', () => {
    expect(trouverCommande('#1043').client).toBe('Karim Benali')
    expect(trouverCommande('1043').client).toBe('Karim Benali')
  })
  it("retrouve la dernière commande du client par e-mail", () => {
    expect(trouverCommande(null, 'CLAIRE.MARTIN@example.com').numero).toBe('#1042')
  })
  it('renvoie null si rien ne correspond', () => {
    expect(trouverCommande('#9999', 'inconnu@example.com')).toBeNull()
  })
})
