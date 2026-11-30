<script setup>
import { etat } from '../store.js'
import { MODELE } from '../engine/ia.js'
defineEmits(['reinitialiser'])
</script>

<template>
  <section class="reglages">
    <div class="carte">
      <h3>Moteur d'analyse</h3>
      <label class="choix">
        <input type="radio" value="demo" v-model="etat.mode" />
        <span><strong>Mode démo (gratuit)</strong><br />Tri par mots-clés pondérés et règles, brouillons remplis avec les données de la commande. Instantané, sans clé, explicable.</span>
      </label>
      <label class="choix">
        <input type="radio" value="claude" v-model="etat.mode" />
        <span><strong>Mode IA</strong><br />Un modèle de langage (API d'Anthropic, {{ MODELE }}) classe le message et rédige le brouillon. Sortie au format JSON imposé, puis revérifiée par l'appli.</span>
      </label>
      <div v-if="etat.mode === 'claude'" class="cle">
        <label for="cle">Clé API Anthropic</label>
        <input id="cle" type="password" v-model.trim="etat.cleApi" placeholder="sk-ant-..." autocomplete="off" />
        <p class="discret">La clé reste dans cet onglet (sessionStorage) et part uniquement vers l'API d'Anthropic. Dans une vraie boutique, l'appel passerait par un petit serveur pour ne jamais exposer la clé.</p>
      </div>
    </div>
    <div class="carte">
      <h3>Données de démo</h3>
      <p>Vos actions (réponses validées, corrections) sont gardées dans ce navigateur.</p>
      <button class="bouton secondaire" @click="$emit('reinitialiser')">Remettre la boîte de réception à zéro</button>
    </div>
  </section>
</template>
