# Audit de maturité et renforcement

Cette passe ne réécrit pas l'architecture et n'ajoute aucune compétence thématique. Elle renforce six zones qui produisaient des preuves trop faibles, puis vérifie le tout.

## 1. `slop_gate` : sémantique des preuves

**Avant** : une étape `done` passait si un fichier existait. Un `README.md` pouvait « prouver » un rendu visuel.

**Après** :

- un rapport `schemaVersion: 2` déclare des `claims` ;
- chaque claim exige une preuve existante, non vide, avec un `kind` compatible : étude/capture/faits pour le visuel, étude/test/ARIA pour le fonctionnel, axe/ARIA/capture pour l'accessibilité, code/test pour le code, document/DOM pour le contenu ;
- un hash `sha256` fourni est vérifié ;
- une étude sans capture ne prouve pas un claim visuel ;
- un fichier `README.md` ou un fichier de code ne prouve pas un rendu ;
- un fichier vide, une image trop petite ou un hash incorrect est refusé ;
- une capture arbitraire n’est acceptée que si une étude fournie référence son chemin/hash (`SCREENSHOT_WITHOUT_PROVENANCE` sinon) ;
- les claims orphelins, les preuves non rattachées et les citations invalides sont signalés ;
- les rapports sans claims restent acceptés en **compatibilité existence**, explicitement marquée.

Preuve : `plugin/test/unit.test.mjs` (claim + capture → PASS ; README pour le visuel → NOT_VERIFIED ; étude sans capture → NOT_VERIFIED ; capture arbitraire sans étude → NOT_VERIFIED ; fichier vide → NOT_VERIFIED ; hash faux → NOT_VERIFIED ; P0 + axe → FAIL) et `plugin/test/e2e.test.mjs` (4 claims → PASS).

## 2. `slop_study` : exploration dynamique

**Avant** : captures et étapes scriptées, mais peu d'exploration autonome.

**Après** :

- `explore` clique des contrôles sûrs (boutons, summaries, cases), capture chaque état, referme les dialogues, revient en arrière après navigation ;
- les formulaires, soumissions, liens par défaut et libellés destructifs sont ignorés et listés dans `skipped` ;
- actions ajoutées : `select`, `check`, `uncheck`, `focus`, `blur`, `waitForSelector` ;
- inventaire interactif, nombre de shadow hosts, iframes, canvas ;
- `unobservedStates` explicite : auth, erreurs serveur, données réelles, lecteur d'écran, autres navigateurs, parcours non testés, interactions non explorées.

Preuve : `plugin/test/browser.test.mjs` (exploration d'une fixture, capture d'état) et `plugin/test/e2e.test.mjs`.

**Limite** : shadow DOM fermé, iframes cross-origin et authentification restent non explorés.

## 3. Critique visuelle

`design-critique` distingue désormais :

1. différence mesurable ;
2. défaut de conception ;
3. préférence subjective.

Chaque score exige une observation, une preuve et une confiance ; une dimension non testée est `non noté`, pas `2`. Une préférence ne peut pas faire baisser un défaut. Le score ne remplace pas le jugement contextualisé.

## 4. Tests de bout en bout

| Test | Portée |
|---|---|
| `plugin/test/e2e.test.mjs` | skills → étude → exploration → synthèse → mémoire → gate → diff → portable, dans l'environnement DSH de test |
| `portable/e2e/run.mjs` | même chaîne **sans importer DSH**, avec les skills portables et les outils Node de référence |
| `plugin/test/panel.test.mjs` | rendu réel du composant Client avec React/Chromium, clair/sombre, captures |

Le panneau est testé hors shell DSH ; le shell authentifié n'est pas capturé (401). Le test portable répond à l'exigence « tous les agents » : il ne dépend pas de DSH.

Le paquet **réellement installé** est aussi vérifié hors processus DSH par `scripts/verify-installed.mjs` : 14/14 checks, dont les schémas `explore`, `audit`, `seed` et claims. Cela ne remplace pas un redémarrage du processus DSH, qui garde son cache de modules.

## 5. Benchmark

Harnais :

- tâche unique `benchmark/tasks/01-letterpress.md` ;
- rubrique à cinq critères avec ancrages et preuves ;
- `benchmark/evaluate.mjs` sert les variantes, exécute `slop_study`, collecte les métriques, charge une revue blindée A/B ;
- les captures, `metrics.json` et `report.md` sont conservés.

Pilote : la variante baseline est un artefact produit par un agent **sans** skill ; la variante système est un artefact produit par un agent **avec** les skills. Les métriques objectives sont à égalité ; la revue aveugle donne **A 4,00 / B 3,80**. Le seul écart est un CTA de contact trop tardif en B. **Le pilote ne démontre donc pas une supériorité du système** ; il démontre que le harnais détecte un défaut réel. Voir [`benchmark/pilot/README.md`](../benchmark/pilot/README.md) et [`CRITIQUE-EXAMPLE.md`](CRITIQUE-EXAMPLE.md).

## 6. Réutilisation des connaissances

`slop_knowledge` :

- refuse un doublon de titre ou d'énoncé quasi identique ;
- exige une portée pour `principle` et `pattern` ;
- exige deux sources **distinctes** pour `triangulated`, pas deux artefacts de la même étude ;
- refuse `hypothesis → observed` sans preuve ;
- `audit` liste doublons, contradictions potentielles (polarité/voisinage) et généralisations.

Preuve : test unitaire dédié + `query` sur les 8 fiches de seed. Le store du checkout est vide ; les fiches de test ne sont pas versionnées, et `seed` copie les graines sans écraser.

## 7. Compétences externes

Audit dans [`CAPABILITY-GAPS.md`](CAPABILITY-GAPS.md) : aucune capacité thématique distincte ne manque. Les manques sont des outils ou des renforcements, pas des skills supplémentaires. Aucun skill n'a été ajouté.

## 8. Compatibilité

- 14 skills inchangés dans leur nom ; aucun nouveau skill ;
- bundle racine toujours installable depuis GitHub ;
- export portable généré et vérifié par SHA-256 ;
- tests DSH et portable séparés ;
- documentation et sources mises à jour.

## Limites

- Un seul navigateur/OS.
- Le panneau n'est pas capturé dans le shell DSH authentifié.
- Le benchmark est un pilote, pas une étude statistique.
- La détection de contradictions est heuristique.
- Le gate vérifie la catégorie des preuves, pas leur vérité absolue.
- Le test portable utilise les outils Node de référence ; un autre agent doit fournir des équivalents.
