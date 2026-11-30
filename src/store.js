// État de l'appli : tickets, mode (démo ou IA), clé API. Sauvegarde dans le navigateur.
import { reactive, watch } from 'vue'
import { MESSAGES_DEMO } from './data/messages.js'
import { COMMANDES, trouverCommande } from './data/commandes.js'
import { analyserLocal } from './engine/analyse.js'
import { analyserAvecClaude } from './engine/ia.js'
import { extraire } from './engine/extraction.js'

const CLE_STOCKAGE = 'assistant-sav-ia:v1'
const AUJOURD_HUI = '2026-11-30' // date fixe pour que la démo reste cohérente avec les commandes fictives

function lire(cle, defaut) {
  try {
    const v = localStorage.getItem(cle)
    return v ? JSON.parse(v) : defaut
  } catch {
    return defaut
  }
}
function ecrire(cle, valeur) {
  try { localStorage.setItem(cle, JSON.stringify(valeur)) } catch { /* navigation privée */ }
}

function nouveauTicket(message) {
  const analyse = analyserLocal(message, { aujourdHui: AUJOURD_HUI })
  return { message, analyse, brouillon: analyse.brouillon, brouillonModifie: null, statut: 'a_traiter', categorieCorrigee: false, historique: [] }
}

function ticketsInitiaux() {
  return MESSAGES_DEMO.map(nouveauTicket)
}

export const etat = reactive({
  tickets: lire(CLE_STOCKAGE, null) || ticketsInitiaux(),
  mode: lire(CLE_STOCKAGE + ':mode', 'demo'),
  cleApi: (() => { try { return sessionStorage.getItem(CLE_STOCKAGE + ':cle') || '' } catch { return '' } })(),
  selection: null,
  chargement: false,
  erreur: ''
})

watch(() => etat.tickets, (v) => ecrire(CLE_STOCKAGE, v), { deep: true })
watch(() => etat.mode, (v) => ecrire(CLE_STOCKAGE + ':mode', v))
watch(() => etat.cleApi, (v) => { try { sessionStorage.setItem(CLE_STOCKAGE + ':cle', v) } catch { /* rien */ } })

export function commandeDuTicket(ticket) {
  const infos = extraire(ticket.message.texte, ticket.message.de)
  return trouverCommande(ticket.analyse?.numeroCommande || infos.numeroCommande, ticket.message.de, COMMANDES)
}

export async function analyserAvecIA(ticket) {
  if (!etat.cleApi) {
    etat.erreur = 'Ajoutez une clé API dans les réglages pour utiliser le mode IA.'
    return
  }
  etat.chargement = true
  etat.erreur = ''
  try {
    const analyse = await analyserAvecClaude(ticket.message, commandeDuTicket(ticket), etat.cleApi)
    analyse.infos = extraire(ticket.message.texte, ticket.message.de)
    ticket.analyse = analyse
    ticket.brouillon = analyse.brouillon
    ticket.brouillonModifie = null
  } catch (e) {
    etat.erreur = `Le mode IA n'a pas répondu (${e.message}). L'analyse du mode démo reste affichée.`
  } finally {
    etat.chargement = false
  }
}

export function ajouterMessage({ de, sujet, texte }) {
  const message = { id: 'm' + Date.now(), de: de || 'client@example.com', sujet: sujet || '(sans sujet)', texte, recuLe: new Date().toISOString().slice(0, 19) }
  const ticket = nouveauTicket(message)
  etat.tickets.push(ticket)
  etat.selection = message.id
  if (etat.mode === 'claude') analyserAvecIA(etat.tickets[etat.tickets.length - 1])
}

export function cloturer(ticket, statut) {
  if (statut === 'envoye') ticket.brouillonModifie = ticket.brouillon.trim() !== (ticket.analyse.brouillon || '').trim()
  ticket.statut = statut
  ticket.historique.push({ statut, le: new Date().toISOString() })
}

export function corrigerCategorie(ticket, categorie) {
  if (ticket.analyse.categorie === categorie) return
  ticket.analyse.categorie = categorie
  ticket.categorieCorrigee = true
}

export function reinitialiser() {
  etat.tickets = ticketsInitiaux()
  etat.selection = null
  etat.erreur = ''
}
