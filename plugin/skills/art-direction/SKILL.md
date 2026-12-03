---
name: art-direction
description: Choisir et tenir une direction artistique spécifique au lieu d'assembler des tendances. Thèse, trois territoires distincts, signes signature, charte anti-slop, interdits et critères de dérive. À charger avant toute décision de tokens, de composants ou de mise en page.
whenToUse: Nouveau projet, refonte, création d'une identité d'interface, choix entre plusieurs pistes visuelles, correction d'un rendu générique.
---

# Direction artistique

## Objectif

Une direction artistique est une **décision située** : pour qui, pour quel usage, avec quelle intention et quels signes. Elle doit pouvoir être formulée en une phrase, tenue dans le temps et reconnue sans logo.

## Entrées

- Brief G0 : utilisateur, tâche, contexte, contraintes.
- Synthèse `cross-reference-synthesis` avec preuves et tensions.
- Connaissances existantes (`slop_knowledge`) sur la catégorie et le positionnement.
- Contenus réels : textes, images, données, ton de marque.

Sans contenu réel, la direction n'est qu'un habillage. Utilise les vrais titres, les vrais CTA, les vraies longueurs, même approximativement.

## Étape 1 — Positionner

Réponds en 6 lignes :

- **Sujet** : que vend/prouve réellement le produit, sans jargon.
- **Utilisateur** : qui décide, qui utilise, dans quel état d'esprit.
- **Promesse** : le changement concret après usage.
- **Concurrents** : à quoi l'utilisateur compare, y compris l'option « ne rien faire ».
- **Registre** : calme, éditorial, dense, ludique, institutionnel, expérimental, artisanal.
- **Ce que le projet n'est pas** : trois refus.

Le registre n'est pas une esthétique. « Éditorial » décrit une hiérarchie et une voix ; cela ne veut pas dire « serif + beige ».

## Étape 2 — Produire trois territoires

Chaque territoire doit être **réellement différent**, pas trois variantes de la même idée.

Pour chaque territoire :

```markdown
## Territoire A — <nom>
Thèse : une phrase.
Références : [studyId, éléments précis]
Typographie : famille, rôle, échelle, traitement.
Couleur : rôles, accent, contraste, dark mode.
Composition : grille, signature de layout, densité.
Matière : rayons, bordures, ombres, texture, imagerie.
Mouvement : rôle, fréquence, discrétion.
Voix : registre, longueur, vocabulaire.
Pourquoi ça sert ce projet : ...
Risques : ...
Coût : ...
```

Interdits de méthode :

- trois palettes de couleurs ne font pas trois territoires ;
- trois moodboards du même style ne font pas trois territoires ;
- un territoire sans référence nommée est une préférence ;
- un territoire qui ne peut pas porter le contenu réel est éliminé.

## Étape 3 — Choisir

Critères de décision, pondérés :

1. adéquation à la tâche et à l'utilisateur ;
2. distinction réelle dans la catégorie ;
3. faisabilité avec la stack, le contenu et le budget ;
4. accessibilité et performance ;
5. potentiel de cohérence dans le temps.

Écris le choix, les deux rejets, et ce que chaque rejet avait de meilleur. Un bon choix connaît ce qu'il sacrifie.

## Étape 4 — Écrire la thèse

Format :

```text
Pour <utilisateur>, ce projet est <catégorie> qui <promesse>,
avec <registre> et <signature>,
sans <interdit 1> ni <interdit 2>.
```

La thèse doit être :

- spécifique : elle ne peut pas décrire la majorité des concurrents ;
- testable : on peut montrer une capture et dire oui/non ;
- tenable : chaque décision future peut s'y référer ;
- courte : une phrase, pas un paragraphe.

## Étape 5 — Définir les signes signature

Choisis **au maximum trois** signatures. Une signature est un choix récurrent qui rend l'interface reconnaissable :

- un traitement typographique (échelle, italique, casse, mesure) ;
- une logique de composition (marge, débordement, colonne décalée, plein bord) ;
- un rapport couleur/matière (monochrome + accent, papier, contraste dur, profondeur minimale) ;
- un traitement d'image (cadrage, duo, grain, lumière) ;
- un motif de navigation ou de data ;
- un rythme de mouvement.

Pour chaque signature : où elle apparaît, où elle **ne doit pas** apparaître, et comment on évite la surutilisation.

Trop de signatures = bruit. Zéro signature = générique.

## Étape 6 — Charte anti-slop

Écris une liste de 8 à 12 interdits **spécifiques au projet**. Exemples :

- pas de hero centré avec dégradé ;
- pas de trois cartes égales pour des contenus de poids différent ;
- pas d'icônes décoratives sans fonction ;
- pas de copy « seamless, elevate, empower » ;
- pas de rayon > 4 px sur les surfaces principales ;
- pas d'ombre portée sur le texte ;
- pas de mouvement d'entrée supérieur à 300 ms ;
- pas de grille de cartes pour une information séquentielle ;
- pas de photo stock générique en hero ;
- pas de dark mode inversé automatiquement sans contraste vérifié.

Chaque interdit a une raison liée au positionnement, pas au goût personnel.

## Étape 7 — Vérifier la direction

- **Test du logo** : sans logo, reconnaît-on le projet ?
- **Test des 3 secondes** : comprend-on la catégorie et la promesse ?
- **Test de substitution** : avec le contenu d'un concurrent, la direction tient-elle ?
- **Test de cohérence** : les trois signatures survivent-elles à 5 écrans ?
- **Test d'accessibilité** : contrastes, focus, zoom, reduced motion.
- **Test de contenu** : les textes réels ne cassent-ils pas la composition ?

Si un test échoue, corrige la direction, pas la capture.

## Direction et système

La direction décrit **l'intention** ; `design-system-engineering` la traduit en tokens et composants. Ne produis pas de tokens ici. En revanche, fixe les intentions :

- 2 à 4 rôles typographiques dominants ;
- 1 accent maximum, avec son rôle ;
- 1 logique de surface ;
- 1 logique de forme ;
- 1 règle de mouvement ;
- 1 règle de voix.

## Contrôle de dérive

Pendant l'implémentation, chaque écart majeur est consigné :

| Écart | Raison | Impact sur la thèse | Accepté ? |
|---|---|---|---|

Une dérive non consignée devient une incohérence. Une dérive répétée devient une nouvelle direction : il faut alors la réécrire, pas la laisser s'installer.

## Critère de sortie

La direction est prête quand :

1. la thèse tient en une phrase spécifique ;
2. trois territoires ont été explorés et deux rejetés avec des raisons ;
3. trois signatures maximum sont définies avec leurs limites ;
4. la charte anti-slop est écrite et opposable ;
5. les intentions de tokens sont claires ;
6. les tests logo/substitution/accessibilité ont été faits ou explicitement planifiés.
