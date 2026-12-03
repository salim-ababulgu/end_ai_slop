---
name: visual-regression-lab
description: Prouver qu'une interface n'a pas régressé et qu'elle tient à tous les formats. Matrice viewports/états/thèmes, captures reproductibles, comparaison pixel, seuils explicites, revue des diffs et gestion des baselines. À charger après une implémentation ou avant/après une refonte.
whenToUse: Vérifier un rendu, comparer avant/après, valider responsive et thèmes, mettre en place des tests visuels.
---

# Laboratoire de régression visuelle

## Objectif

Un pixel diff n'est pas un jugement esthétique, mais c'est une **preuve de changement**. Le laboratoire rend les changements visibles, reproductibles et révisables. Il ne remplace ni la critique de design ni l'audit d'accessibilité.

## Matrice minimale

| Axe | Valeurs |
|---|---|
| Viewports | 320, 390, 768, 1024, 1440, 1920 |
| Thèmes | clair, sombre |
| États | repos, hover, focus, actif, désactivé, chargement, erreur, vide, succès |
| Contenus | nominal, texte long, peu de données, données nombreuses |
| Mouvement | normal, `prefers-reduced-motion: reduce` |
| Zoom | 100 %, 200 % |
| Navigateur | Chromium au minimum ; ajouter Firefox/WebKit si le produit les cible |

On ne capture pas tout à chaque fois. On choisit les combinaisons qui couvrent le risque de la modification.

## Reproductibilité

Pour que deux captures soient comparables :

- même navigateur, même version, même OS ou conteneur ;
- même viewport, même `deviceScaleFactor` ;
- animations désactivées (`animations: 'disabled'`) ;
- caret masqué ;
- polices chargées (`document.fonts.ready`) ;
- données déterministes (dates, aléatoire, personnalisation neutralisés) ;
- images distantes stabilisées ;
- préférences de thème et de mouvement fixées ;
- scroll en haut de page ;
- composants à état temporel (toasts, compteurs) gelés ou masqués.

Une baseline instable est pire qu'aucune baseline : elle habitue à ignorer les échecs.

## Captures

Utilise `slop_visual_diff` :

```text
action: capture
url: http://localhost:3000
outputDir: C:/projet/.design/visual/<date>/candidate
viewports: [desktop 1440x900, mobile 390x844]
colorScheme: light
```

Puis :

```text
action: compare
baseline: C:/projet/.design/visual/baseline
candidate: C:/projet/.design/visual/<date>/candidate
maxDiffRatio: 0.002
```

Le résultat donne : dimensions, pixels différents, ratio, image de diff. Sans image de diff lisible, le test n'est pas révisable.

## Interpréter un diff

1. **Dimension différente** → rupture de layout ou de contenu ; ce n'est pas un détail d'antialiasing.
2. **Diffus sur toute l'image** → police, thème, échelle ou rendu global.
3. **Concentré sur une zone** → composant, contenu ou état modifié.
4. **Lignes fines / texte** → antialiasing ou différence de police ; vérifier avant d'accepter.
5. **Diff sur une zone vide** → ombre, bordure, image de fond, chargement.
6. **Diff sur une image** → asset, ratio, compression.

Ne mets jamais à jour une baseline sans avoir regardé le diff et écrit pourquoi le changement est voulu.

## Seuils

- Un seuil global de 0,2 % est un point de départ, pas une vérité.
- Les zones de texte peuvent tolérer un seuil plus élevé si la police varie, mais le changement doit être compris.
- Un composant critique (prix, bouton, erreur) peut avoir un seuil proche de zéro.
- Consigne le seuil dans le test, pas dans la tête de l'équipe.
- Un échec doit être classé : régression, changement voulu, artefact de capture, environnement.

## Workflow

```text
1. Capturer la baseline sur l'état de référence.
2. Modifier.
3. Capturer le candidat dans les mêmes conditions.
4. Comparer.
5. Lire le diff et les captures côte à côte.
6. Corriger ou accepter avec justification.
7. Mettre à jour la baseline uniquement pour un changement voulu.
8. Rejouer le test.
```

Pour chaque écran, le rapport contient :

| Écran | Viewport | Thème | Baseline | Candidat | Diff | Statut | Décision |
|---|---|---|---|---|---|---|---|

Statuts : `PASS`, `FAIL`, `NO BASELINE`, `CAPTURE ERROR`, `FLAKY`.

## Revue humaine

Le pixel diff dit **où** ça a changé, pas **si c'est bon**. Fais une revue :

- la hiérarchie est-elle préservée ?
- la signature de direction est-elle intacte ?
- l'état au repos reste-t-il lisible ?
- le focus est-il visible ?
- le mobile ne perd-il pas une action ?
- le thème sombre ne casse-t-il pas les contrastes ?
- le texte long déborde-t-il ?

## CI

- Exécute les captures dans un environnement stable et versionné.
- Stocke les baselines avec le code, pas dans un cloud opaque.
- Publie les images de diff comme artefacts de build.
- Bloque la fusion sur les écrans critiques ; avertis sur les autres.
- Isole les tests instables, ne les supprime pas silencieusement.
- Limite le nombre de captures pour garder un feedback rapide.

## Anti-patterns

- Baseline mise à jour automatiquement sans revue.
- Captures prises avec des données différentes à chaque run.
- Seuil global si élevé qu'aucune régression n'est vue.
- Tests visuels uniquement sur desktop.
- Absence de thème sombre alors qu'il est livré.
- Diff accepté « parce que c'est du texte ».
- Captures sans état de focus ni d'erreur.

## Critère de sortie

La vérification visuelle est terminée quand :

1. la matrice de risque est définie ;
2. les captures sont reproductibles ;
3. chaque écart est classé et justifié ;
4. les régressions critiques sont corrigées ;
5. les baselines sont versionnées ;
6. les limites de la comparaison sont déclarées (police, OS, navigateur, données).
