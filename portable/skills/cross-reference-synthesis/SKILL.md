---
name: cross-reference-synthesis
description: Comparer plusieurs références sans les moyenner. Matrice de comparaison, invariants, signatures, tensions, triangulation des preuves et décision argumentée avec alternatives rejetées. À charger dès qu'il y a au moins deux références ou plusieurs observations à synthétiser.
whenToUse: Synthèse de plusieurs références, choix entre plusieurs directions, arbitrage de patterns contradictoires, revue d'un moodboard.
---

# Synthèse croisée

## Objectif

Produire une **décision** à partir de plusieurs sources, pas une moyenne. La moyenne de trois designs est un quatrième design sans auteur. La synthèse doit nommer ce qui est commun, ce qui est propre à chaque référence, ce qui est incompatible, et ce que le projet choisit.

## Prérequis

- Chaque référence a déjà une fiche `reference-forensics` avec des preuves.
- La question de décision est écrite : « Quelle direction pour X, pour qui, avec quelles contraintes ? »
- Les critères de choix sont explicites : distinction, lisibilité, coût, accessibilité, cohérence avec la marque, faisabilité.

Sans fiche par référence, la synthèse est une opinion sur des captures. Refuse de la produire.

## Méthode

### 1. Construire la matrice

Colonnes : références. Lignes : dimensions observables.

| Dimension | Réf. A | Réf. B | Réf. C | Invariant ? | Signature ? |
|---|---|---|---|---|---|
| Échelle typo | ... | ... | ... | oui/non | ... |
| Accent | ... | ... | ... | ... | ... |
| Densité | ... | ... | ... | ... | ... |
| Navigation | ... | ... | ... | ... | ... |
| Imagerie | ... | ... | ... | ... | ... |
| Mouvement | ... | ... | ... | ... | ... |

Remplis uniquement avec des faits déjà consignés. Une case vide reste vide ; elle ne se remplit pas d'intuition.

### 2. Classer les observations

- **Invariant** : présent dans ≥ 3 références, avec la même fonction. C'est une convention de catégorie. La suivre est souvent nécessaire, la casser doit être un choix.
- **Variation** : présent partout mais avec des réglages différents. C'est un curseur de positionnement.
- **Signature** : spécifique à une référence, et c'est ce qui la rend reconnaissable. C'est une occasion, pas un template.
- **Anti-pattern** : présent dans une référence, mais produit une friction prouvée. À rejeter explicitement.
- **Absence signifiante** : ce qu'une référence ne fait pas et qui définit son positionnement.

### 3. Trianguler

Une conclusion structurante a besoin de :

- au moins deux preuves indépendantes pour un fait ;
- au moins deux références pour un invariant ;
- une explication causale plausible, testable.

Sépare toujours :

- **ressemblance** (deux éléments se ressemblent) ;
- **causalité** (ce choix produit cet effet) ;
- **transférabilité** (ce choix fonctionnera dans notre contexte).

Une ressemblance n'est pas une causalité. Une causalité observée ailleurs n'est pas forcément transférable.

### 4. Nommer les tensions

Toute synthèse honnête contient des tensions. Exemples :

- densité informative vs calme ;
- originalité vs familiarité ;
- expression typographique vs lisibilité ;
- richesse visuelle vs performance ;
- guidance vs liberté ;
- cohérence de marque vs adaptation au contexte.

Pour chaque tension :

1. les deux pôles ;
2. ce que chaque référence choisit ;
3. le coût de chaque pôle ;
4. la position du projet, avec une raison liée à l'utilisateur ou à la tâche.

On ne résout pas une tension en prenant 50/50. On choisit un pôle dominant et on compense consciemment.

### 5. Décider

Produis un **mémo de synthèse** :

```markdown
# Synthèse — <projet>
Question : ...
Références : [studyId, URL]

## Invariants de catégorie
- ... (preuves)

## Signatures retenues
- ... (référence, preuve, pourquoi ça sert le projet)

## Tensions et arbitrages
| Tension | Choix | Raison | Coût accepté |
|---|---|---|---|

## Ce que nous ne copions pas
- ... (référence, raison)

## Direction proposée
Une phrase. Trois mots-clés. Deux interdits.

## Risques
- ...
```

Chaque affirmation du mémo renvoie à un fait ou à une fiche.

### 6. Tester la décision

- **Test du logo** : retire le logo et le nom. La direction reste-t-elle reconnaissable comme ce projet ?
- **Test de substitution** : remplace le contenu par celui d'un concurrent. La direction tient-elle encore ?
- **Test de contradiction** : quelqu'un peut-il défendre la décision inverse avec les mêmes preuves ? Si oui, la décision n'est pas assez argumentée.
- **Test de coût** : la direction est-elle implémentable avec le budget, la stack et les contenus réels ?
- **Test d'accessibilité** : la direction survit-elle aux contrastes, au zoom, au clavier, au mobile ?

## Règles anti-moyenne

- Ne fusionne pas deux signatures en une troisième qui n'appartient à personne.
- Ne prends pas « le meilleur de chaque » sans nommer la logique qui les unit.
- Ne compense pas une faiblesse par un emprunt décoratif.
- Ne confonds pas cohérence et uniformité.
- Ne produis pas cinq directions si trois suffisent ; ne produis pas une seule si le choix n'est pas argumenté.
- Ne présente pas une planche de tendances comme une synthèse.

## Différences intentionnelles

Pour une refonte, note explicitement **trois différences intentionnelles** avec l'existant :

1. ce qui change dans la hiérarchie ;
2. ce qui change dans le ton ou la matière ;
3. ce qui change dans le parcours.

Si tu ne peux pas en nommer trois, la refonte risque d'être un déplacement cosmétique.

## Critère de sortie

La synthèse est recevable quand :

- chaque référence est représentée par des faits ;
- les invariants sont distingués des signatures ;
- les tensions sont nommées et arbitrées ;
- les rejets sont explicites ;
- la décision tient au test du logo et au test de substitution ;
- une personne qui n'a pas vu les références peut comprendre **pourquoi** cette direction, et **pourquoi pas** les autres.
