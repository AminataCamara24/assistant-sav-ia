<script setup>
import { ref } from 'vue'
import { ajouterMessage } from '../store.js'

const ouvert = ref(false)
const de = ref('')
const sujet = ref('')
const texte = ref('')

function envoyer() {
  if (!texte.value.trim()) return
  ajouterMessage({ de: de.value.trim(), sujet: sujet.value.trim(), texte: texte.value.trim() })
  de.value = ''; sujet.value = ''; texte.value = ''; ouvert.value = false
}
</script>

<template>
  <div class="carte nouveau">
    <button class="bouton secondaire plein" @click="ouvert = !ouvert">{{ ouvert ? 'Fermer' : '+ Tester avec votre propre message' }}</button>
    <form v-if="ouvert" @submit.prevent="envoyer" class="formulaire">
      <input v-model="de" type="email" placeholder="E-mail du client (ex. claire.martin@example.com)" />
      <input v-model="sujet" placeholder="Sujet" />
      <textarea v-model="texte" rows="4" placeholder="Collez ici un message client, par exemple : « Ma commande #1044 n'est pas arrivée »" required></textarea>
      <button class="bouton" type="submit">Analyser</button>
    </form>
  </div>
</template>
