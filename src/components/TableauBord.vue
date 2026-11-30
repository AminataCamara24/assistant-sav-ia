<script setup>
import { computed } from 'vue'
import { etat } from '../store.js'
import { CATEGORIES, URGENCES } from '../engine/categories.js'
import { MINUTES_REPONSE_MANUELLE, MINUTES_RELECTURE } from '../engine/stats.js'
import { versCsv } from '../engine/csv.js'

const props = defineProps({ stats: { type: Object, required: true } })
const max = computed(() => Math.max(1, ...Object.values(props.stats.parCategorie)))
const pct = (v) => (v === null ? 'pas encore de données' : Math.round(v * 100) + ' %')

function exporter() {
  const blob = new Blob(['﻿' + versCsv(etat.tickets)], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'tickets-sav.csv'
  a.click()
  URL.revokeObjectURL(a.href)
}
</script>

<template>
  <section class="tableau">
    <div class="kpis">
      <div class="carte kpi"><span class="valeur">{{ stats.aTraiter }}</span><span>messages à traiter</span></div>
      <div class="carte kpi alerte-kpi"><span class="valeur">{{ stats.urgentsOuverts }}</span><span>urgents en attente</span></div>
      <div class="carte kpi"><span class="valeur">{{ pct(stats.tauxAcceptation) }}</span><span>brouillons envoyés sans retouche</span></div>
      <div class="carte kpi"><span class="valeur">{{ stats.minutesGagnees }} min</span><span>de temps gagné (estimation)</span></div>
    </div>

    <div class="deux-colonnes">
      <div class="carte">
        <h3>Messages par catégorie</h3>
        <ul class="barres">
          <li v-for="(n, id) in stats.parCategorie" :key="id">
            <span class="nom">{{ CATEGORIES[id].label }}</span>
            <span class="barre"><span :style="{ width: (n / max) * 100 + '%', background: CATEGORIES[id].couleur }"></span></span>
            <span class="nombre">{{ n }}</span>
          </li>
        </ul>
      </div>
      <div class="carte">
        <h3>Par urgence</h3>
        <ul class="barres">
          <li v-for="(n, id) in stats.parUrgence" :key="id">
            <span class="nom"><span class="urgence" :class="id"></span> {{ URGENCES[id] }}</span>
            <span class="barre"><span :class="'fond-' + id" :style="{ width: (n / Math.max(1, stats.total)) * 100 + '%' }"></span></span>
            <span class="nombre">{{ n }}</span>
          </li>
        </ul>
        <p class="discret">Précision du tri : {{ pct(stats.precisionTri) }} (catégories non corrigées à la main) · Taux d'escalade : {{ pct(stats.tauxEscalade) }}</p>
      </div>
    </div>

    <div class="carte">
      <h3>Comment on sait si l'assistant est utile</h3>
      <ul class="explications">
        <li><strong>Brouillons envoyés sans retouche</strong> : si ce taux monte, l'IA écrit des réponses justes. S'il baisse, on regarde quels types de messages sont corrigés.</li>
        <li><strong>Précision du tri</strong> : chaque catégorie corrigée à la main est une erreur du tri, utile pour améliorer les règles ou les consignes de l'IA.</li>
        <li><strong>Temps gagné</strong> : environ {{ MINUTES_REPONSE_MANUELLE }} min pour écrire une réponse à la main contre {{ String(MINUTES_RELECTURE).replace('.', ',') }} min pour relire un brouillon.</li>
        <li><strong>Urgents en attente</strong> : l'objectif est zéro en fin de journée, c'est là que se jouent les avis négatifs.</li>
      </ul>
      <button class="bouton secondaire" @click="exporter">Exporter les tickets (CSV)</button>
    </div>
  </section>
</template>
