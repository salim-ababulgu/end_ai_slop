---
name: visual-design-analysis
description: Analyser la grammaire visuelle d'une interface à partir de faits calculés et de captures, sans jugement décoratif vague. Typographie, couleur, composition, espace, forme, imagerie, matière et mouvement, avec mesures, contrastes et vocabulaire partageable. À charger après une capture de référence ou avant une décision de tokens.
whenToUse: Interpréter des captures et faits visuels, diagnostiquer un rendu générique, préparer une direction artistique ou un design system.
---

# Analyse visuelle

## Objectif

Décrire **comment** une interface produit son effet, avec un vocabulaire qui se traduit en décisions. Une analyse utile nomme des choix, des relations et des tensions ; elle ne collectionne pas des adjectifs.

## Entrées et sorties

- Entrées : captures (viewports et états), `facts-*.json`, DOM ciblé, ARIA si pertinent.
- Sorties : 9 à 15 observations mesurables, 3 à 5 principes transférables, 3 rejets explicites, une fiche de style.

Si tu n'as que des captures, tu peux analyser la composition et les proportions, mais pas les valeurs exactes. Dis-le.

## Méthode en quatre passes

### Passe 1 — La lecture à distance

Réduis la capture à 25 % ou plisse les yeux. Note ce qui reste :

- une masse, une diagonale, un vide, une grille ?
- une couleur domine-t-elle ? laquelle, à quel pourcentage approximatif ?
- la hiérarchie est-elle lisible en 2 secondes ?
- l'interface ressemble-t-elle à sa catégorie ? à toutes les catégories ?

Puis agrandis et vérifie si l'impression resiste. Toute contradiction entre les deux lectures est un fait à noter.

### Passe 2 — Les mesures

Appuie-toi sur les faits, pas sur l'œil seul :

- familles réellement chargées, tailles, graisses, interlignage, tracking ;
- couleurs de texte, fond, bordure, accents, nombre de valeurs distinctes ;
- largeurs maximales, gouttières, paddings de sections, rayons, ombres ;
- débordement horizontal, nombre de breakpoints, grilles et flex ;
- contrastes calculés, cibles < 24 px, focus visible.

Une observation sans valeur est une impression. Si tu ne peux pas mesurer, dis « estimation visuelle ».

### Passe 3 — Les relations

Le design est un système de rapports :

- rapport entre titre et corps (échelle), entre texte et mesure (confort), entre densité et respiration ;
- rapport entre accent et surface (rareté) ; entre image et texte (poids) ;
- rapport entre espace négatif et information (luxe vs utilité) ;
- rapport entre mouvement et fréquence d'usage (feedback vs spectacle).

Nomme la **logique** : échelle modulaire ou contrastes francs, grille stricte ou composition éditoriale, monochrome + accent ou palette distribuée.

### Passe 4 — Le sens

Demande ce que chaque choix signifie :

- que dit une serif éditoriale sur le produit ?
- que dit une grille de 12 colonnes visibles ?
- que dit l'absence d'images ?
- que dit un rayon de 2 px vs 20 px ?
- que dit un bouton noir unique ?

Relie chaque choix à un effet. Si le lien est arbitraire, c'est un candidat à supprimer, pas un principe.

## Typographie

### Ce qu'il faut relever

- **Rôles** : display, titre, sous-titre, corps, label, bouton, légende, data.
- **Familles** : nombre, pairing, variable ou statique, fallback réel.
- **Échelle** : ratio entre les niveaux, tailles réelles, tailles fluides (`clamp`).
- **Lecture** : mesure (45–75 caractères), interlignage (1,3–1,7 pour le corps), tracking, casse.
- **Hiérarchie** : combien de niveaux visibles, lesquels sont portés par la taille, la graisse, la couleur, l'espace.
- **Détail** : chiffres tabulaires, veuves/orphelines, ponctuation, langues, accents.

### Signaux de qualité

- Une échelle avec des sauts intentionnels, pas 14 tailles presque identiques.
- Une famille display réellement choisie, pas le fallback du système par défaut.
- Une mesure contrôlée, surtout sur les paragraphes longs.
- Des labels et du corps traités comme des rôles distincts.
- Une hiérarchie qui survit en niveaux de gris.

### Signaux de slop

- Interchangeable : la typo pourrait appartenir à n'importe quel site.
- Titres énormes sans relation avec le contenu.
- Corps en 14 px gris clair sur blanc.
- Trois familles sans logique ou une seule famille partout.
- `letter-spacing` négatif appliqué au corps.

## Couleur et contraste

- Compte les valeurs distinctes : plus de 8 couleurs de texte et 5 de fond demandent une justification.
- Identifie les **rôles** : surface, surface élevée, texte, texte secondaire, bordure, accent, succès, avertissement, erreur, focus.
- Vérifie les contrastes aux endroits réels : texte sur image, placeholder, disabled, focus, dark mode.
- Une couleur d'accent devrait être **rare** ; si tout est accent, rien ne l'est.
- Le contraste n'est pas qu'une valeur : la taille, la graisse et la durée de lecture comptent.

Seuils WCAG 2.2 AA à connaître : 4,5:1 pour le texte normal, 3:1 pour le grand texte (≥ 24 px ou ≥ 18,66 px gras), 3:1 pour les composants et les états de focus. Voir `ux-accessibility-audit` pour la méthode complète.

## Composition et espace

- **Grille** : nombre de colonnes, gouttière, alignements, éléments qui cassent la grille et pourquoi.
- **Hiérarchie spatiale** : ce qui est groupé, ce qui est séparé, ce qui flotte.
- **Densité** : information par écran, espace entre sections, rythme vertical.
- **Asymétrie** : déséquilibre assumé ou accident ? Si assumé, où est le contrepoids ?
- **Bords** : pleine largeur, container, marges optiques, alignement du texte et des images.
- **Scroll** : ce qui tient above-the-fold, ce qui récompense le défilement, les ruptures de rythme.

Un design distinctif a souvent **une signature de composition** : une marge très large, un titre qui déborde, une colonne décalée, un traitement d'image plein bord. Identifie-en une, pas cinq.

## Forme et matière

- Rayons : cohérents ? 0, 2, 8, 16, pilule ? Que signifient-ils ?
- Bordures et séparateurs : structurent-ils ou décorent-ils ?
- Ombres : une seule élévation ou cinq ? Sont-elles nécessaires ?
- Textures, grain, verre, dégradés : servent-ils le sujet ou masquent-ils un vide ?
- Iconographie : même famille, même épaisseur, même grille optique.

## Imagerie

- Rôle : preuve, ambiance, explication, décoration.
- Traitement : cadrage, couleur, contraste, ratio, cohérence entre images.
- Rapport texte/image : l'image porte-t-elle du sens ou remplit-elle un cadre ?
- Performance : poids, format, dimensions, `srcset`, chargement paresseux.

## Mouvement

- Inventorie les éléments animés, les durées, les easings, les déclencheurs.
- Le mouvement doit expliquer une transition, pas décorer un chargement.
- Vérifie `prefers-reduced-motion` ; une interface qui ignore cette préférence est incomplète.
- Le feedback (hover, focus, press, succès, erreur) compte plus que les animations d'entrée.

## Fiche de style

Produis un tableau réutilisable :

| Dimension | Observation | Preuve | Principe transférable | À ne pas copier |
|---|---|---|---|---|
| Type display | ... | `facts-facts.json` | ... | ... |
| Accent | ... | capture + valeur | ... | ... |
| Grille | ... | mesure | ... | ... |

Puis une synthèse de 5 lignes :

1. la logique dominante ;
2. la signature visuelle ;
3. la tension principale ;
4. ce qui est transférable ;
5. ce qui est spécifique et ne doit pas être copié.

## Anti-slop visuel

Un rendu paraît générique quand :

- aucune décision n'est dominante (tout est moyen) ;
- les espacements sont des multiples de 8 px sans intention ;
- les cartes, ombres et rayons sont appliqués partout ;
- la palette est un dégradé violet-bleu sans rôle ;
- la typo est le fallback système sans traitement ;
- la composition est un empilement de sections centrées ;
- les images sont des placeholders ou des illustrations stock génériques ;
- le mouvement est décoratif et uniforme ;
- le contenu pourrait être remplacé sans que le design change.

La correction ne consiste pas à ajouter du style, mais à **retirer** ce qui n'est pas décidé, puis à renforcer une intention.

## Critère de sortie

L'analyse est suffisante quand chaque principe proposé peut être implémenté, mesuré et contesté, et quand au moins trois choix ont été explicitement rejetés avec une raison.
