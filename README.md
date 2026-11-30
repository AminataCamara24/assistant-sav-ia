# 💬 Assistant SAV IA

Un outil interne pour le service client d'une boutique e-commerce : l'IA **trie les messages clients**, **retrouve la commande**, **résume la demande** et **prépare un brouillon de réponse**. Un humain relit et valide avant tout envoi.

👉 **Démo en ligne** : [aminatacamara24.github.io/assistant-sav-ia](https://aminatacamara24.github.io/assistant-sav-ia/) (gratuite, sans compte, sans clé)

![Boîte de réception](docs/boite-reception.png)

---

## Le problème

Dans une petite boutique en ligne qui vend par abonnement, le service client reçoit chaque jour les mêmes types de messages : colis en retard, produit abîmé, pause d'abonnement, changement d'adresse, questions sur un produit... Chaque réponse demande d'ouvrir la boutique, de chercher la commande, de vérifier le suivi, puis d'écrire.

Le risque : un client vraiment mécontent (qui menace d'un avis négatif ou de sa banque) se retrouve noyé au milieu des questions simples.

## Ce que fait l'assistant

| Étape | Ce qui se passe |
|---|---|
| 1. Tri | Chaque message reçoit une catégorie, une urgence et le ton du client. Les urgents passent en haut. |
| 2. Contexte | Le numéro de commande, l'e-mail, le téléphone ou une nouvelle adresse sont extraits du message, puis la commande est retrouvée dans les données de la boutique. |
| 3. Brouillon | Une réponse est rédigée avec les vraies données (transporteur, numéro de suivi, date prévue), plus l'action à faire dans la boutique. |
| 4. Validation | Le conseiller relit, corrige si besoin, puis valide, transmet à un responsable ou archive. |
| 5. Mesure | Un tableau de bord suit le temps gagné et la qualité des brouillons. |

## Deux moteurs au choix

**Mode démo (par défaut, gratuit)**
Un moteur local en JavaScript : mots-clés pondérés, règles d'urgence et de sentiment, modèles de réponse remplis avec la commande. Il est instantané, ne coûte rien et il est **explicable** : l'appli affiche les mots qui ont décidé du tri.

**Mode IA (facultatif)**
Dans *Réglages*, on colle sa propre clé API Anthropic. Le modèle reçoit le message et la commande, et doit répondre dans un **format JSON imposé** (structured outputs) : catégorie parmi une liste fermée, urgence, résumé, action, brouillon. L'appli **revérifie** ensuite ce JSON avant de l'afficher (on ne fait jamais confiance aveuglément à une sortie d'IA).

Consignes données au modèle : ne jamais inventer un numéro de suivi ou un montant, ne jamais promettre un remboursement sans validation d'un responsable, signaler les menaces de litige.

## Choix produit

* **L'humain garde la main.** Rien n'est envoyé automatiquement. Pour un SAV, une mauvaise réponse coûte plus cher que le temps gagné.
* **Les remboursements et les litiges partent chez un responsable.** L'assistant prépare, il ne décide pas de l'argent.
* **Proposer la pause avant la résiliation.** Dans un modèle par abonnement, garder un client compte plus que traiter vite sa demande.
* **Un mode gratuit qui marche toujours.** Si l'API ne répond pas, l'analyse locale reste affichée. La démo est utilisable par n'importe qui, sans clé.
* **Expliquer le tri.** Afficher les mots repérés aide l'équipe à faire confiance à l'outil et à repérer ses erreurs.

## Comment savoir si ça marche

![Tableau de bord](docs/tableau-de-bord.png)

| Indicateur | Pourquoi |
|---|---|
| Brouillons envoyés **sans retouche** | Le meilleur signal de qualité : si le conseiller n'a rien changé, la réponse était juste. |
| Précision du tri | Chaque catégorie corrigée à la main est comptée comme une erreur. On sait quelles règles ou consignes améliorer. |
| Temps gagné | Estimation : 6 min pour écrire une réponse à la main contre 1,5 min pour relire un brouillon. |
| Urgents en attente | L'objectif est zéro en fin de journée : c'est là que se jouent les avis négatifs. |
| Taux d'escalade | S'il est trop haut, l'outil ne soulage pas assez l'équipe. |

Les tickets s'exportent en CSV (lisible dans Excel) pour suivre ces chiffres dans le temps.

## Technique

* **Vue 3** + **Vite**, sans framework CSS (thème clair et sombre, version mobile)
* **API d'Anthropic** pour le modèle de langage (`@anthropic-ai/sdk`), chargé seulement en mode IA pour garder la démo légère
* **Vitest** : 43 tests (tri, extraction, brouillons, validation de la sortie IA avec une API simulée, indicateurs, export CSV)
* **GitHub Actions** : les tests tournent à chaque push, puis le site est publié sur GitHub Pages

```
src/
  data/          commandes et messages fictifs (format proche de l'API Shopify)
  engine/
    classifieur.js   tri : catégorie, urgence, sentiment, risque de litige
    extraction.js    n° de commande, e-mail, téléphone, adresse
    reponse.js       brouillons et actions à faire
    ia.js            appel au modèle d'IA + schéma JSON + validation
    stats.js         indicateurs du tableau de bord
  components/    interface (boîte de réception, détail, tableau de bord, réglages)
tests/           tests Vitest
```

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # lance les tests
npm run build    # version de production dans dist/
```

## Limites et suite

* **Sécurité de la clé** : dans la démo, la clé API est saisie par l'utilisateur et reste dans l'onglet. Dans une vraie boutique, l'appel passerait par une petite fonction serveur pour ne jamais exposer la clé.
* **Brancher la vraie boutique** : remplacer les commandes fictives par l'API Admin de Shopify (commandes, suivi, abonnements) et la boîte de démo par la boîte e-mail ou le helpdesk.
* **Agir, pas seulement répondre** : avec l'accord du conseiller, mettre réellement l'abonnement en pause ou modifier l'adresse via l'API.
* **Apprendre des corrections** : utiliser les brouillons retouchés pour améliorer les consignes du modèle.

---

Projet personnel réalisé par **Aminata Sita Camara**, étudiante en BUT Informatique (IUT d'Aix-Marseille, site d'Arles).
La boutique, les clients et les commandes sont fictifs.
[Portfolio](https://aminatacamara24.github.io/portfolio-aminata-sita-camara/)
