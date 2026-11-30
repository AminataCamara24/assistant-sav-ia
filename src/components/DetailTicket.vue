<script setup>
import { computed } from 'vue'
import { etat, commandeDuTicket, analyserAvecIA, cloturer, corrigerCategorie } from '../store.js'
import { CATEGORIES, URGENCES, SENTIMENTS, STATUTS } from '../engine/categories.js'

const props = defineProps({ ticket: { type: Object, required: true } })
const a = computed(() => props.ticket.analyse)
const commande = computed(() => commandeDuTicket(props.ticket))
const modifie = computed(() => props.ticket.brouillon.trim() !== (a.value.brouillon || '').trim())

const ETATS_EXPEDITION = { expediee: 'Expédiée', livree: 'Livrée', en_preparation: 'En préparation', non_expediee: 'Non expédiée' }
const ETATS_PAIEMENT = { payee: 'Payée', en_attente: 'En attente' }

function copier() {
  navigator.clipboard?.writeText(props.ticket.brouillon).catch(() => {})
}
</script>

<template>
  <article class="detail">
    <div class="carte">
      <div class="entete-msg">
        <div>
          <h2>{{ ticket.message.sujet }}</h2>
          <p class="discret">De {{ ticket.message.de }} · {{ new Date(ticket.message.recuLe).toLocaleString('fr-FR') }}</p>
        </div>
        <span class="tag statut" v-if="ticket.statut !== 'a_traiter'">{{ STATUTS[ticket.statut] }}</span>
      </div>
      <p class="message">{{ ticket.message.texte }}</p>
    </div>

    <div class="carte analyse">
      <div class="titre-bloc">
        <h3>Analyse</h3>
        <span class="source">{{ a.source === 'claude' ? 'par l\'IA' : 'par le moteur local' }}</span>
        <button v-if="etat.mode === 'claude'" class="bouton petit" :disabled="etat.chargement" @click="analyserAvecIA(ticket)">
          {{ etat.chargement ? 'Analyse en cours...' : 'Analyser avec l\'IA' }}
        </button>
      </div>
      <p class="resume">{{ a.resume }}</p>
      <dl class="infos">
        <div>
          <dt>Catégorie</dt>
          <dd>
            <select :value="a.categorie" @change="corrigerCategorie(ticket, $event.target.value)" aria-label="Corriger la catégorie">
              <option v-for="(c, id) in CATEGORIES" :key="id" :value="id">{{ c.label }}</option>
            </select>
            <small v-if="ticket.categorieCorrigee" class="discret">corrigée à la main</small>
          </dd>
        </div>
        <div><dt>Urgence</dt><dd><span class="urgence" :class="a.urgence"></span> {{ URGENCES[a.urgence] }}</dd></div>
        <div><dt>Ton du client</dt><dd>{{ SENTIMENTS[a.sentiment] }}</dd></div>
        <div><dt>Confiance</dt><dd>
          <span class="jauge"><span :style="{ width: Math.round(a.confiance * 100) + '%' }"></span></span> {{ Math.round(a.confiance * 100) }} %
        </dd></div>
      </dl>
      <p v-if="a.motsCles?.length" class="pourquoi"><strong>Pourquoi ce tri ?</strong> Mots repérés :
        <code v-for="m in a.motsCles" :key="m">{{ m }}</code>
      </p>
      <p v-if="a.risqueLitige" class="avertissement">⚠️ Le client menace d'un recours ou d'un avis négatif : à traiter en priorité.</p>
    </div>

    <div class="carte commande" v-if="commande">
      <h3>Commande {{ commande.numero }} <small class="discret">(données de la boutique)</small></h3>
      <dl class="infos">
        <div><dt>Client</dt><dd>{{ commande.client }}</dd></div>
        <div><dt>Date</dt><dd>{{ commande.date }}</dd></div>
        <div><dt>Montant</dt><dd>{{ commande.total.toFixed(2).replace('.', ',') }} €</dd></div>
        <div><dt>Paiement</dt><dd>{{ ETATS_PAIEMENT[commande.paiement] }}</dd></div>
        <div><dt>Expédition</dt><dd>{{ ETATS_EXPEDITION[commande.expedition] }}<span v-if="commande.suivi"> · {{ commande.transporteur }} {{ commande.suivi }}</span></dd></div>
        <div><dt>Articles</dt><dd>{{ commande.articles.join(', ') }}<span v-if="commande.abonnement" class="tag">abonnement</span></dd></div>
      </dl>
    </div>
    <div class="carte commande vide-commande" v-else>
      <h3>Commande</h3>
      <p class="discret">Aucune commande trouvée pour ce client. Le brouillon demande le numéro de commande.</p>
    </div>

    <div class="carte reponse">
      <div class="titre-bloc">
        <h3>Brouillon de réponse</h3>
        <span v-if="modifie" class="source">modifié</span>
      </div>
      <p class="action"><strong>Action à faire :</strong> {{ a.action }}</p>
      <p v-if="a.escalade" class="avertissement">Validation d'un responsable conseillée avant d'agir.</p>
      <textarea v-model="ticket.brouillon" rows="10" :disabled="ticket.statut !== 'a_traiter'" aria-label="Brouillon de réponse"></textarea>
      <div class="actions" v-if="ticket.statut === 'a_traiter'">
        <button class="bouton" @click="cloturer(ticket, 'envoye')" :disabled="!ticket.brouillon.trim()">Valider et envoyer</button>
        <button class="bouton secondaire" @click="cloturer(ticket, 'escalade')">Transmettre à un responsable</button>
        <button class="bouton secondaire" @click="cloturer(ticket, 'ignore')">Archiver</button>
        <button class="bouton lien" @click="copier">Copier</button>
      </div>
      <p v-else class="discret">Ticket clos. L'envoi est simulé dans cette démo.</p>
    </div>
  </article>
</template>
