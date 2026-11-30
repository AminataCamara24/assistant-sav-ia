<script setup>
import { ref, computed } from 'vue'
import { etat } from '../store.js'
import { CATEGORIES, URGENCES, STATUTS } from '../engine/categories.js'
import { trierTickets } from '../engine/stats.js'

const filtre = ref('a_traiter')
const categorie = ref('')
const liste = computed(() => trierTickets(etat.tickets).filter((t) =>
  (filtre.value === 'tous' || t.statut === filtre.value || (filtre.value === 'traites' && t.statut !== 'a_traiter')) &&
  (!categorie.value || t.analyse?.categorie === categorie.value)
))

function heure(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
  <div class="carte boite">
    <div class="filtres">
      <select v-model="filtre" aria-label="Statut">
        <option value="a_traiter">À traiter</option>
        <option value="traites">Traités</option>
        <option value="tous">Tous</option>
      </select>
      <select v-model="categorie" aria-label="Catégorie">
        <option value="">Toutes catégories</option>
        <option v-for="(c, id) in CATEGORIES" :key="id" :value="id">{{ c.label }}</option>
      </select>
    </div>
    <p v-if="!liste.length" class="discret">Rien ici. Bravo, la boîte est vide !</p>
    <ul class="tickets">
      <li v-for="t in liste" :key="t.message.id">
        <button class="ticket" :class="{ choisi: etat.selection === t.message.id, ferme: t.statut !== 'a_traiter' }" @click="etat.selection = t.message.id">
          <span class="ligne1">
            <span class="urgence" :class="t.analyse.urgence" :title="URGENCES[t.analyse.urgence]"></span>
            <strong class="sujet">{{ t.message.sujet }}</strong>
            <span class="heure">{{ heure(t.message.recuLe) }}</span>
          </span>
          <span class="ligne2">
            <span class="tag" :style="{ '--c': CATEGORIES[t.analyse.categorie].couleur }">{{ CATEGORIES[t.analyse.categorie].label }}</span>
            <span v-if="t.analyse.risqueLitige" class="tag risque">Risque litige</span>
            <span v-if="t.statut !== 'a_traiter'" class="tag statut">{{ STATUTS[t.statut] }}</span>
          </span>
          <span class="extrait">{{ t.message.texte }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>
