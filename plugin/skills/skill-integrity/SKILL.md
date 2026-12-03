---
name: skill-integrity
description: Vérifier qu'un skill est réellement installé, chargé, utilisé et appliqué, au lieu de le supposer. Chaîne de preuves, détection des étapes sautées, capacités indisponibles, rapports honnêtes et procédure de réparation. À charger au démarrage, après installation et avant de conclure une tâche.
whenToUse: Vérifier l'installation du système End AI Slop, auditer une session, diagnostiquer un skill qui ne se déclenche pas, préparer un rapport de livraison.
---

# Intégrité des skills

## Objectif

Distinguer quatre états souvent confondus :

1. **installé** — les fichiers existent ;
2. **chargé** — le catalogue et l'outil `skill` le voient ;
3. **utilisé** — le modèle l'a réellement chargé et a suivi ses étapes ;
4. **appliqué** — les artefacts produits satisfont ses critères.

Un skill installé n'est pas un skill fonctionnel. Un fichier `SKILL.md` n'est pas une preuve d'exécution.

## Chaîne de preuves

| Étape | Preuve attendue | Ce que ça ne prouve pas |
|---|---|---|
| Installation | fichiers, manifeste, icône, locale | chargement |
| Découverte | nom dans le catalogue, description | chargement du corps |
| Chargement | résultat de `skill({name})` avec contenu | application |
| Exécution | appels d'outils, commandes, fichiers | qualité |
| Application | artefacts conformes aux critères | exhaustivité |
| Vérification | captures, mesures, tests | absence de tout défaut |

Une chaîne se rompt au premier maillon manquant. Le rapport doit indiquer le dernier maillon prouvé.

## Checklist outillée

Lance `slop_doctor` avec `action: launch`. Vérifie :

- `skills.parse` : chaque `SKILL.md` a un frontmatter valide, un nom kebab-case, une description ;
- `skills.registry` : chaque nom apparaît dans `ctx.skills.snapshot()`, snapshot complet ;
- `tools.registry` : les cinq outils `slop_study`, `slop_knowledge`, `slop_visual_diff`, `slop_gate`, `slop_doctor` visibles ;
- dépendances optionnelles : `playwright-core`, `axe-core`, `pngjs`, `pixelmatch` ;
- navigateur : Edge ou Chrome trouvé, lancement réel ;
- base de connaissances : répertoire lisible/écrivable, nombre de fiches ;
- bundle : fichiers requis, client, catalogue, cohérence ;
- limites : tout ce qui est `warn` ou `fail`.

Ne corrige jamais un `fail` en changeant le rapport. Corrige la cause ou documente le blocage.

## Porte de qualité

`slop_gate` vérifie un rapport JSON avant livraison. En mode sémantique (`schemaVersion: 2` ou présence de `claims`) :

- une étape `done` doit avoir des `claims` ; chaque claim important exige au moins une preuve existante et **compatible avec sa catégorie** :
  - visuel → capture, étude avec capture, faits calculés ou axe pour le contraste ;
  - fonctionnel → étude, capture d'état, ARIA ou test ;
  - accessibilité → axe, étude, ARIA, capture ;
  - contenu → document, DOM ou étude ;
  - code → fichier de code ou test ;
- une preuve `README.md`, un fichier de code ou une URL ne prouve pas un rendu visuel ;
- un hash `sha256` fourni est vérifié ;
- un claim sans preuve, une preuve de mauvais type ou un hash invalide produit `NOT_VERIFIED` ;
- un finding P0/P1 ouvert produit `FAIL` ;
- une capacité déclarée `verified` sans preuve produit `NOT_VERIFIED` ;
- les P2 ouverts et capacités indisponibles produisent `PASS_WITH_RESERVES`.

Les rapports sans `claims` restent acceptés en mode compatibilité « existence seule », mais ce mode ne prouve pas la validité sémantique. Un rapport honnête peut échouer à la porte : c'est attendu.

## Preuve de chargement en session

Le catalogue système liste les skills disponibles. Mais la liste peut être :

- incomplète (découverte en cours) ;
- vide (mauvais `cwd` ou provider non chargé) ;
- présente sans corps chargeable (fichier supprimé après découverte) ;
- présente avec un nom en conflit (un skill projet écrase un skill global).

Pour vérifier un skill précis :

1. appelle `skill({ name: '<nom>' })` et lis le contenu retourné ;
2. vérifie que le contenu correspond au fichier attendu (titre, étapes) ;
3. exécute une étape minimale qui produit un artefact ;
4. vérifie l'artefact.

## Détection des étapes sautées

Compare le plan annoncé aux preuves :

| Étape prévue | Preuve | Statut |
|---|---|---|
| Étude de la référence | `study.json`, captures | FAIT / PARTIEL / ABSENT |
| Analyse séparée | fiche par URL | ... |
| Synthèse | matrice, décisions | ... |
| Direction | thèse, 3 territoires | ... |
| Système | tokens, composants | ... |
| Implémentation | fichiers, mapping | ... |
| Vérification | captures, axe, parcours | ... |
| Connaissances | ids | ... |

Règles :

- une étape sans artefact est **absente**, même si le texte dit qu'elle a été faite ;
- un artefact non lisible n'est pas une preuve ;
- une capture d'une maquette n'est pas une preuve du produit ;
- une affirmation « vérifié » sans commande ni capture est une violation ;
- une étape explicitement hors périmètre est **non applicable**, pas sautée ;
- une étape impossible faute d'outil est **bloquée**, pas réussie.

## Signaux de théâtre

- Le rapport parle de « tests » sans nommer de test ni de résultat.
- « Tous les tests passent » sans commande.
- « Accessible » sans audit.
- « Responsive » sans capture mobile.
- « Conforme à la référence » sans comparaison côte à côte.
- « Skill utilisé » sans contenu chargé.
- Des captures générées par une maquette HTML au lieu du produit.
- Des chiffres inventés (contraste, performance, score).
- Des limitations omises alors que l'outil a échoué.
- Un `PASS` après un `fail` sans correction ni retest.

## Rapport d'intégrité

```markdown
# Intégrité — <date / version>
## Chaîne prouvée
- Installation : ...
- Découverte : ...
- Chargement : ...
- Exécution : ...
- Application : ...
- Vérification : ...
## Capacités
| Capacité | Statut | Preuve | Limite |
## Étapes
| Étape | Statut | Artefact |
## Échecs et dégradations
...
## Non vérifié
...
## Décision
- Peut-on conclure ? oui / non / partiellement
```

## Procédure de réparation

1. Reproduis l'échec.
2. Isole le maillon : fichier, frontmatter, registre, conflit, outil, dépendance, navigateur, permission.
3. Corrige la cause la plus simple.
4. Relance `slop_doctor` et la preuve minimale.
5. Ajoute un test de non-régression si l'échec peut revenir.
6. Documente la cause et la correction.

Ne « répare » pas en réinstallant au hasard. Ne change pas le périmètre pour faire disparaître l'échec.

## Conflits de skills

Un skill projet peut porter le même nom qu'un skill global et l'emporter. Vérifie la source et le provider dans le catalogue. Si un module du système est masqué :

- renomme le skill local, ou
- désactive-le, ou
- documente le conflit et charge le module sous un autre nom.

Ne suppose pas que le nom résout vers le système.

## Limites

- Le doctor voit le registre Host et les fichiers, pas ce que le modèle a réellement lu.
- Le chargement d'un skill est un événement de session ; le contenu peut être tronqué par le contexte.
- Les outils peuvent être visibles mais échouer à l'exécution.
- Une vérification navigateur dépend de l'environnement, du réseau et de l'état de la page.
- Ce module ne peut pas prouver l'absence de défauts, seulement l'absence de preuve contraire dans la portée testée.

## Critère de sortie

L'intégrité est établie quand chaque maillon de la chaîne a une preuve, que les capacités indisponibles sont nommées, que les étapes non exécutées sont marquées comme telles, et que la décision finale (oui/non/partiellement) est justifiée.
