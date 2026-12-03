---
name: ux-journey-forensics
description: Reconstruire les parcours et interactions réels d'une interface, pas seulement son apparence. Cartographie des tâches, inventaire des états, captures d'étapes, feedback, erreurs, charge cognitive, clavier et responsive. À charger pour toute référence ou interface interactive, avant une refonte de flux ou un audit UX.
whenToUse: Analyser un produit ou un flux, préparer une refonte, vérifier un parcours utilisateur, documenter les états d'une interface.
---

# Forensique des parcours

## Objectif

Comprendre ce qu'un utilisateur **doit faire**, ce que le système **répond**, et où l'expérience se casse. Une capture d'accueil ne prouve pas un parcours. Une liste de fonctionnalités ne prouve pas une ergonomie.

## Entrées

- Une URL interactive, ou un projet local servi en HTTP.
- Une intention : s'inscrire, trouver un prix, filtrer des résultats, publier, configurer, acheter, se tromper et récupérer.
- Les contraintes : comptes de test, données, états à ne pas déclencher (paiement réel, suppression).

## Sortie

1. une carte de parcours avec étapes, intentions, actions, réponses et frictions ;
2. un inventaire d'états par composant ;
3. un contrat d'interaction (Given/When/Then) pour les changements à venir ;
4. des preuves : captures, ARIA, erreurs console, citations de labels ;
5. une liste de limites et d'angles morts.

## Méthode

### 1. Écrire les tâches avant de cliquer

Formule 3 à 7 tâches utilisateur, à la deuxième personne :

- « Depuis l'accueil, trouver le prix de l'offre équipe en moins de 60 secondes. »
- « Créer un compte avec une adresse déjà utilisée et comprendre l'erreur. »
- « Revenir à la liste après avoir appliqué trois filtres sans perdre sa sélection. »

Une tâche a un **critère de succès observable**. « Explorer le site » n'est pas une tâche.

### 2. Cartographier le chemin heureux

Pour chaque tâche :

| # | Intention | Action | Réponse système | Feedback | Friction | Preuve |
|---|---|---|---|---|---|---|
| 1 | ... | clic sur ... | navigation ... | ... | ... | capture |

Ajoute les points de décision, les retours arrière, les abandons possibles.

### 3. Forcer les états

Pour chaque écran du chemin, cherche :

- **vide** : aucune donnée, premier usage, aucun résultat ;
- **chargement** : squelette, spinner, progress, désactivation ;
- **erreur** : réseau, validation, permission, conflit, quota ;
- **succès** : confirmation, prochaine étape, persistance ;
- **limite** : texte long, nombreux éléments, petit écran, zoom ;
- **permission** : lecture seule, non connecté, session expirée.

Un état non conçu est un état par défaut. Note ceux que tu n'as pas pu atteindre et pourquoi.

### 4. Exécuter avec des preuves

Utilise `slop_study` en mode `journey` avec des étapes explicites :

```text
urls: [une seule URL]
mode: journey
steps:
  - { action: click, selector: "..." }
  - { action: fill, selector: "...", text: "..." }
  - { action: select, selector: "...", value: "..." }
  - { action: check, selector: "..." }
  - { action: assertVisible, selector: "..." }
  - { action: screenshot, label: "apres-soumission" }
  - { action: assertText, selector: "...", text: "..." }
explore: { enabled: true, maxActions: 4 }   # optionnel après les étapes
notObserved: ["erreur serveur non provoquée", "..."]
```

Règles :

- une étape = une action observable ; pas de `evaluate` arbitraire ;
- sélecteurs stables : rôle + nom accessible ou attribut de test, pas une classe générée ;
- assertions avant captures finales ;
- après chaque étape, capture + ARIA si le texte ou la structure change ;
- si une étape échoue, note l'erreur, ne « continue pas comme si » ;
- ne déclenche pas d'effet irréversible sur un site tiers ;
- `explore` est borné : il ne soumet pas de formulaire, ne suit pas les liens par défaut, évite les libellés destructifs, et liste les interactions non testées ;
- reporte dans `notObserved` / `unobservedStates` les états que tu n'as pas atteints.

### 5. Lire la friction

Pour chaque écran, évalue :

- **Clarté** : sait-on où l'on est, ce qui est demandé, ce qui va se passer ?
- **Effort** : combien de champs, de clics, de décisions, de mémorisation ?
- **Feedback** : le système répond-il en moins d'une seconde ? en cas d'échec ?
- **Contrôle** : peut-on annuler, revenir, corriger, sauvegarder ?
- **Confiance** : les prix, délais, permissions, engagements sont-ils explicites ?
- **Récupération** : une erreur est-elle expliquée, localisée, réparable ?
- **Cohérence** : mêmes actions, mêmes mots, mêmes positions ?

Note la sévérité : bloque (empêche la tâche), ralentit, agace, ou décoratif.

### 6. Vérifier le clavier et le mobile

- Parcours complet au clavier : Tab, Shift+Tab, Entrée, Espace, Échap, flèches si pertinent.
- Focus visible à chaque étape ; pas de piège ; retour du focus après fermeture d'un dialogue.
- Ordre de focus cohérent avec l'ordre visuel.
- Menu mobile : ouverture, fermeture, focus, scroll, retour.
- Cibles tactiles ≥ 24×24 px (AA) et idéalement ≥ 44×44 px.
- Zoom 200 % et 400 % : pas de perte de contenu, pas de scroll horizontal du texte.
- `prefers-reduced-motion` : pas d'animation indispensable.

### 7. Contrat d'interaction

Avant d'implémenter un changement, écris un contrat testable :

```markdown
## Composant / écran
| État | Déclencheur | Comportement attendu | Feedback | Accessible |
|---|---|---|---|---|
| repos | ... | ... | ... | ... |
| hover | ... | ... | ... | ... |
| focus | ... | ... | ... | ... |
| press | ... | ... | ... | ... |
| loading | ... | ... | ... | ... |
| erreur | ... | ... | ... | ... |
| succès | ... | ... | ... | ... |
| désactivé | ... | ... | ... | ... |

### Scénarios
- Given ... When ... Then ...
```

Un composant sans état d'erreur, de chargement ou de focus n'est pas fini.

## Carte de parcours

Une bonne carte tient sur une page :

- acteur et objectif ;
- étapes numérotées ;
- émotions ou confiance (facultatif, mais pas décoratif) ;
- points de rupture ;
- occasions de supprimer une étape ;
- preuves par étape ;
- ce qui reste inconnu.

## Signaux de slop UX

- Un parcours qui suppose que l'utilisateur connaît le vocabulaire interne.
- Des formulaires qui valident seulement à la soumission, sans localiser l'erreur.
- Des boutons désactivés sans explication.
- Des modales pour tout, sans retour ni Échap.
- Des états de chargement qui déplacent la mise en page.
- Un menu mobile qui cache l'action principale.
- Une confirmation qui ne dit pas ce qui a été fait ni ce qui reste à faire.
- Des notifications qui disparaissent trop vite ou ne sont pas annoncées.
- Un parcours qui exige un compte avant d'avoir montré la valeur.

## Limites à déclarer

- états non atteints ;
- données de test non représentatives ;
- parcours derrière authentification ;
- dépendance à un fournisseur externe ;
- comportement variable (A/B, personnalisation, réseau) ;
- différences entre le navigateur de capture et les navigateurs cibles.

## Critère de sortie

Le parcours est compris quand chaque tâche a un chemin, chaque étape une preuve, chaque état une réponse prévue, et chaque friction une sévérité. Si une étape n'a pas été exécutée, elle est marquée **non exécutée**, pas « validée par lecture ».
