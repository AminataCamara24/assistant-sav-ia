<script setup>
import { ref, computed } from 'vue'
import { etat, reinitialiser } from './store.js'
import { calculerStats } from './engine/stats.js'
import BoiteReception from './components/BoiteReception.vue'
import DetailTicket from './components/DetailTicket.vue'
import TableauBord from './components/TableauBord.vue'
import Reglages from './components/Reglages.vue'
import NouveauMessage from './components/NouveauMessage.vue'

const onglet = ref('boite')
const stats = computed(() => calculerStats(etat.tickets))
const ticketChoisi = computed(() => etat.tickets.find((t) => t.message.id === etat.selection) || null)
</script>

<template>
  <header class="entete">
    <div class="marque">
      <span class="logo" aria-hidden="true">💬</span>
      <div>
        <h1>Assistant SAV IA</h1>
        <p class="sous-titre">L'IA trie, résume et prépare la réponse. L'humain valide.</p>
      </div>
    </div>
    <nav class="onglets" aria-label="Sections">
      <button :class="{ actif: onglet === 'boite' }" @click="onglet = 'boite'">
        Boîte de réception <span class="pastille" v-if="stats.aTraiter">{{ stats.aTraiter }}</span>
      </button>
      <button :class="{ actif: onglet === 'stats' }" @click="onglet = 'stats'">Tableau de bord</button>
      <button :class="{ actif: onglet === 'reglages' }" @click="onglet = 'reglages'">Réglages</button>
    </nav>
    <span class="mode" :class="etat.mode">{{ etat.mode === 'claude' ? 'Mode IA' : 'Mode démo gratuit' }}</span>
  </header>

  <main>
    <p v-if="etat.erreur" class="alerte" role="alert">{{ etat.erreur }} <button class="lien" @click="etat.erreur = ''">Fermer</button></p>

    <section v-if="onglet === 'boite'" class="grille">
      <div class="colonne-liste">
        <NouveauMessage />
        <BoiteReception />
      </div>
      <DetailTicket v-if="ticketChoisi" :ticket="ticketChoisi" :key="ticketChoisi.message.id" />
      <div v-else class="vide carte">
        <p><strong>Choisissez un message</strong> à gauche.</p>
        <p>Les messages sont déjà triés : les urgents en premier, avec un brouillon de réponse prêt à relire.</p>
      </div>
    </section>

    <TableauBord v-else-if="onglet === 'stats'" :stats="stats" />
    <Reglages v-else @reinitialiser="reinitialiser" />
  </main>

  <footer class="pied">
    Projet personnel d'Aminata Sita Camara · boutique et clients fictifs ·
    <a href="https://github.com/AminataCamara24/assistant-sav-ia">code source</a>
  </footer>
</template>
