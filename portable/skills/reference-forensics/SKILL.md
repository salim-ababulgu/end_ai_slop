---
name: reference-forensics
description: Transformer des pages web en preuves inspectables plutôt qu'en impressions. Capture reproductible, lecture du DOM et des faits calculés, parcours, limites explicites, fiche d'évidence par référence. À charger dès qu'une URL doit être étudiée, citée ou comparée.
whenToUse: Étude d'une ou plusieurs références web, audit d'une page existante, constitution d'un portfolio de références avant une direction artistique.
---

# Forensique des références

## Objectif

Une référence n'est pas une « inspiration ». C'est un **objet mesurable** : une page à une date, un viewport, un HTML, des styles calculés, des états et des parcours. Ce module produit des artefacts qui survivent à la conversation et permettent de contester une conclusion.

## Entrées

- 1 à 5 URLs publiques (ou servies en local), avec la question à laquelle elles doivent répondre.
- Ce que l'on cherche : composition, typographie, parcours, ton, densité, pattern précis.
- Contraintes : viewports, états, authentification éventuelle, budget de temps.

Si la question de recherche est absente, **écris-la avant de capturer**. Une capture sans question produit une collection, pas une étude.

## Niveaux de profondeur

| Niveau | Quand | Ce qui est capturé |
|---|---|---|
| L1 — Surface | tri rapide, veille | capture above-the-fold + titre + URL |
| L2 — Structure | étude normale | pleine page + DOM + faits typo/couleur/layout + axe |
| L3 — Parcours | produit, flux, interaction | L2 + étapes scriptées + états + ARIA après action |

Ne présente jamais du L1 comme une analyse complète. Note le niveau atteint dans la fiche.

## Protocole

### 1. Pré-vol

- Vérifie que la page est publique et que l'usage respecte les conditions du site. Ne contourne pas un paywall, un captcha ou une authentification.
- Note la date, l'heure, la locale et les viewports. Une capture sans date est une anecdote.
- Définis 2 à 5 viewports. Par défaut : 1440×900 et 390×844. Pour un produit : ajoute 1024×768 et 834×1112.
- Décide si le mode sombre et `prefers-reduced-motion` font partie de l'étude. Sinon, note-le comme angle mort.
- Liste les états à atteindre : accueil, menu ouvert, formulaire en erreur, résultat vide, chargement, confirmation. Un état non atteint est une limite, pas un oubli caché.

### 2. Capture

Utilise `slop_study` en mode `reference` ou `journey`. Pour chaque URL :

```text
urls: [ ... ]
mode: reference | journey
label: nom court et stable
note: question de recherche
viewports: [...]
steps: [...]          # uniquement pour journey, une seule URL
explore: { enabled: true, maxActions: 4 }  # optionnel : contrôles sûrs
useAxe: true
captureDom: true
notObserved: ["contenu derrière authentification", "..."]
```

`explore` clique uniquement des contrôles sûrs (boutons, summaries, cases), évite les formulaires, soumissions et libellés destructifs, capture l'état obtenu puis referme. Les interactions non testées sont listées dans `skipped`. `notObserved` et `unobservedStates` documentent ce qui n'a pas été observé.

Range les artefacts dans un dossier par étude. Pour un audit de projet, préfère un **chemin absolu** sous `<projet>/.design/evidence/<date>/` ; pour la connaissance durable, laisse le dossier par défaut `knowledge/studies/`.

### 3. Lecture

Lis les artefacts dans cet ordre :

1. la **capture** (vue d'ensemble, puis zoom) ;
2. `facts-*.json` (typo, couleurs, layout, a11y, assets) ;
3. le **DOM** seulement pour vérifier une hypothèse précise (structure, ordre, sémantique) ;
4. le snapshot **ARIA** pour comprendre la lecture non visuelle ;
5. `axe-*.json` pour les violations automatiques ;
6. les screenshots d'étapes pour les parcours.

Ne lis pas tout le DOM « pour voir ». Le DOM est une preuve ciblée, pas un document à résumer.

### 4. Fiche par référence

Crée un fichier `references/<studyId>.md` (ou une section équivalente) avec :

```markdown
# <nom> — <URL>
Étude : <studyId> · <date> · viewports · niveau
Question : ...
## Faits observés
- [F1] ... (artefact: fichier, sélecteur, mesure)
## Interprétations
- [I1] ... (appuyée sur F1, F2 ; confiance)
## Signatures
- Ce que cette référence fait d'unique ...
## Conventions
- Ce qu'elle reprend d'un langage commun ...
## Limites
- États non atteints, auth, iframes, polices, personnalisation ...
```

Chaque interprétation cite au moins un fait. Un fait sans chemin d'artefact n'est pas un fait.

## Grille d'observation

Couvre les dimensions sans les confondre :

- **Composition** : grille, alignements, asymétrie, rythme, marges, pleine largeur, densité.
- **Typographie** : rôles, familles, échelle, graisses, interlignage, mesure, tracking, casse, hiérarchie.
- **Couleur** : surfaces, texte, accents, états, contraste, température, saturation, dark mode.
- **Espace** : échelle, respiration, regroupements, séparateurs, densité.
- **Forme** : rayons, bordures, ombres, profondeur, textures, matière.
- **Imagerie** : photographie, illustration, 3D, traitement, cadrage, ratio, rôle.
- **Iconographie** : style, épaisseur, taille, cohérence, sens.
- **Mouvement** : transitions, durées, easing, entrées, feedback, reduced motion.
- **Contenu** : voix, longueur, hiérarchie de message, CTA, preuves.
- **Navigation et états** : menus, focus, formulaires, erreurs, vide, chargement.
- **Responsive** : ruptures réelles, priorités, navigation mobile, débordements.
- **Accessibilité** : sémantique, labels, contrastes, cibles, ordre de focus, ARIA.
- **Performance perçue** : poids, polices, scripts bloquants, CLS visible, latence.

Pour chaque dimension, note **présent / absent / remarquable**, pas une note subjective.

## Ce qui est une preuve

| Preuve forte | Preuve faible |
|---|---|
| Capture datée et viewportée | Souvenir de la page |
| Valeur calculée (`font-size`, `contrast`, `gap`) | Impression « ça respire » |
| DOM ciblé avec sélecteur | Description du README |
| Étape rejouée avec succès | « Le site fait sûrement… » |
| Violation axe avec nœud | « Ça a l'air accessible » |

Une preuve faible peut rester, mais elle doit être étiquetée `hypothèse` et ne peut pas fonder une décision structurante seule.

## Portfolio de références

- 3 à 7 références suffisent pour une direction. Au-delà, le temps d'analyse explose et la moyenne s'installe.
- Varie les archétypes, pas les clones : éditorial, utilitaire, produit dense, expérientiel, institutionnel.
- Inclus au moins une référence **hors de la catégorie** pour éviter le mimétisme sectoriel.
- Élimine les références dont tu ne peux pas expliquer le choix en une phrase.
- Note la raison de chaque inclusion et de chaque rejet.

## Éthique et sécurité

- Ne capture que des pages accessibles sans contournement.
- Ne stocke pas de données personnelles, tokens, cookies ou contenus privés dans les artefacts.
- Les captures peuvent contenir des visages ou des données ; limite le partage au nécessaire.
- Ne lance pas de parcours destructif (achat, suppression, envoi réel) sur un site tiers.
- Les URLs `file:` sont désactivées par défaut ; sers un projet local via `http://localhost`.

## Limites à déclarer

Le rapport doit lister au minimum :

- contenu derrière authentification/paywall non étudié ;
- états non atteints ;
- iframes cross-origin et canvas non analysés ;
- animations neutralisées pour les captures ;
- polices substituées ou non chargées ;
- axe partiel, non-conformité WCAG non prouvée ;
- date et navigateur de capture.

## Critère de sortie

Une étude est recevable quand une autre personne peut, avec les artefacts, vérifier chaque fait, refaire chaque étape et voir exactement ce qui n'a pas été couvert.
