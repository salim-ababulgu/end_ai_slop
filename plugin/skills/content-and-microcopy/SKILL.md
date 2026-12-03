---
name: content-and-microcopy
description: Aligner le contenu et la microcopy sur la direction et l'usage. Hiérarchie de message, voix, titres, CTA, erreurs, états vides, chargement et localisation, avec chasse aux formules génériques. À charger pendant la direction et avant d'implémenter des écrans textuels.
whenToUse: Rédiger ou réviser une interface, corriger un ton générique, concevoir des états d'erreur ou vides, préparer une localisation.
---

# Contenu et microcopy

## Objectif

Le texte est une matière première du design, pas un remplissage. Une interface distincte a une **voix** et une **hiérarchie de message** ; une interface générique empile des titres interchangeables.

## Principe

Avant d'écrire, réponds :

- Qui parle ? une marque, un produit, une personne, un système ?
- À qui ? niveau de familiarité, urgence, expertise.
- Pour faire quoi ? informer, rassurer, décider, corriger, confirmer.
- Où ? écran, état, contexte de lecture (mobile, stress, distracteur).
- Qu'est-ce qui est **vrai** ? chiffres, délais, limites, incertitudes.

Le ton ne compense jamais un manque de vérité.

## Hiérarchie de message

Pour chaque écran, écris dans cet ordre :

1. **Promesse** — ce que l'utilisateur peut accomplir, en langage concret.
2. **Preuve** — chiffre, exemple, capture, témoignage, mécanisme.
3. **Action** — ce qu'il fait ensuite, avec un verbe précis.
4. **Réduction de risque** — prix, délai, engagement, permission, annulation.

Une page qui commence par « Bienvenue sur notre plateforme innovante » n'a pas de promesse. Elle décrit l'entreprise.

## Voix

Définis 3 à 5 attributs, chacun avec un **test** :

| Attribut | Ce que ça veut dire | Ce que ça ne veut pas dire | Test |
|---|---|---|---|
| Direct | verbe, sujet, phrase courte | sec ou agressif | un enfant de 12 ans comprend l'action |
| Précis | chiffres, conditions | jargon technique | chaque promesse est vérifiable |
| Calme | pas d'urgence artificielle | mou ou vague | on peut lire sans stress |
| Complice | connaît le contexte | familier sans permission | pas de blague dans une erreur critique |

La voix s'applique aux titres, boutons, erreurs, emails, états vides.

## Titres

Un bon titre :

- dit le bénéfice ou le fait, pas le nom du service ;
- contient un sujet et un verbe quand c'est possible ;
- survit hors contexte (dans un onglet, une carte, un partage) ;
- n'utilise pas « solution, plateforme, expérience, révolution » comme sujet.

Test : remplace le titre par celui d'un concurrent. S'il fonctionne encore, il n'est pas spécifique.

## CTA

- Un verbe + un objet : « Créer mon espace », « Voir les tarifs », « Envoyer la demande ».
- Évite « En savoir plus », « Commencer », « Continuer » seuls.
- Le CTA secondaire ne doit pas concurrencer visuellement le principal.
- Le CTA annonce ce qui se passe : navigation, création, envoi, paiement.
- Un bouton désactivé doit expliquer **pourquoi** et **comment l'activer**.
- Pour une page dont l'objectif est le contact, l'action de contact doit être visible dans le premier écran ou dans la navigation persistante, pas seulement à 85 % du défilement.
- Le premier écran doit contenir soit l'action principale, soit un chemin évident vers elle. Un CTA tardif est un défaut de parcours, pas une préférence.

## Erreurs

Une erreur doit répondre à quatre questions :

1. Que s'est-il passé ?
2. Pourquoi ?
3. Que faire maintenant ?
4. Est-ce que mes données sont conservées ?

Structure :

```text
<Titre court et factuel>
<Cause probable, sans blâmer l'utilisateur>
<Action corrective précise>
<Lien ou bouton de secours si pertinent>
```

À éviter : « Une erreur est survenue », « Veuillez réessayer », « Champ invalide ».

Une erreur de validation est **locale** au champ, pas une bannière en haut de page. Elle reste visible après correction tant que le champ n'est pas valide.

## États vides

Un état vide doit :

- expliquer ce qui apparaîtra ici ;
- dire pourquoi c'est vide (premier usage, filtre, absence réelle) ;
- proposer une action utile ;
- ne pas afficher une illustration générique sans rôle.

Un état vide n'est pas une erreur. Ne les confonds pas.

## Chargement

- Annonce ce qui charge, pas seulement « Chargement… ».
- Préserve la mise en page : squelettes aux bonnes dimensions.
- Au-delà de 3 secondes, donne une explication ou une progression.
- En cas d'échec, propose une reprise ; ne laisse pas un spinner infini.

## Confirmation et succès

- Dis ce qui a été fait, où, et ce qui reste.
- Donne la prochaine étape, pas seulement « Succès ».
- Une confirmation critique doit être persistante ; un toast de 3 secondes ne suffit pas.

## Chasse au slop verbal

Liste noire (à justifier ou supprimer) :

- « seamless », « effortless », « elevate », « empower », « unleash », « revolutionize » ;
- « solution innovante », « plateforme tout-en-un », « expérience unique » ;
- « il suffit de », « c'est simple », « en un clic » quand ce n'est pas vrai ;
- triades vides : « rapide, fiable et sécurisé » sans preuve ;
- majuscules décoratives et points d'exclamation ;
- emojis dans une erreur critique ;
- promesses sans conditions (« illimité », « garanti ») ;
- phrases qui pourraient appartenir à n'importe quel produit.

Test : retire tous les adjectifs. Reste-t-il une information ?

## Longueur et lecture

- Phrases de 15–20 mots en moyenne ; une idée par phrase.
- Paragraphes de 3–4 lignes maximum sur desktop.
- Listes quand il y a 3 éléments ou plus à comparer.
- Un chiffre réel vaut mieux qu'un adverbe.
- La mesure typographique compte : 45–75 caractères par ligne pour le corps.

## Localisation

- Prévois +30 % de longueur (allemand, finnois) et l'expansion des libellés.
- Pas de texte dans les images.
- Dates, nombres, devises, unités localisés.
- RTL : pas de marges/gauche-droite codées en dur, pas d'icônes directionnelles trompeuses.
- Évite les jeux de mots intraduisibles dans les actions critiques.
- Le nom accessible d'un contrôle doit rester compréhensible hors contexte.

## Contrat de contenu

Produis un mini `content.md` :

```markdown
# Voix
Attributs + tests.
# Hiérarchie par écran
| Écran | Promesse | Preuve | Action | Risque réduit |
# Microcopy
| Clé | Contexte | Texte | Contrainte |
# Interdits
...
```

Chaque texte livré doit pouvoir être relié à ce contrat.

## Critère de sortie

Le contenu est prêt quand :

- chaque écran a une promesse et une action ;
- les erreurs, vides et chargements ont un texte réel ;
- la voix est testable ;
- les formules génériques ont été supprimées ;
- la localisation et les longueurs extrêmes ont été considérées ;
- aucun texte ne promet plus que ce que le produit fait.
