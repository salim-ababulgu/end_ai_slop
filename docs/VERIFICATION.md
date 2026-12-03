# Vérification

Date de la passe : **3 décembre 2026**, Europe/Paris.
Environnement : Windows, DSH Desktop (profil `desktop`), Node.js 24.21.0, Microsoft Edge 158.0.4370.45, `playwright-core` 1.65.2, `axe-core` 4.14.1, `pngjs` 7.0.0, `pixelmatch` 7.2.0.

Cette page distingue explicitement :

- **vérifié** : une commande, un outil ou une inspection a produit une preuve ;
- **partiel** : une partie seulement a été exécutée ;
- **non vérifié** : aucun test n'a été fait ;
- **indisponible** : l'environnement ne permet pas le test.

## 1. Installation et chargement DSH

| Élément | Résultat | Preuve |
|---|---|---|
| Bundle installé | `application: applied`, `warnings: []` | `plugin_manager install_bundle` |
| Source d'installation | `github:salim-ababulgu/end_ai_slop` | `profiles/desktop/package.json` |
| Paquet installé | import de `index.js` réussi, dépendances optionnelles présentes | import Node + `node_modules` du paquet |
| Lancement navigateur du paquet installé | Edge 158 lancé sans interface | test isolé du runtime installé |
| Skills visibles | 14 / 14 | catalogue DSH de la session |
| Chargement réel d'un skill | contenu `skill-integrity` retourné par l'outil `skill` | appel `skill({ name: 'skill-integrity' })` |
| Outils visibles | 5 / 5 | `slop_doctor` → `tools.registry` |
| `sidebar.panellist` | occupant `end-ai-slop`, ordre 20, actif | inspection `Slots.listSubTree` |
| `main` | clé `end-ai-slop` active | inspection `Slots.listSubTree` |
| Icône et locales | `icon.svg`, `locale/en.json`, `locale/fr.json`, `docs/DETAIL.md` présents | `slop_doctor` → `bundle.files` |
| Catalogue et client | cohérents, 14 modules | `build-catalog.mjs --check`, `catalog.modules` |

État de la chaîne :

| Maillon | Statut | Preuve |
|---|---|---|
| Installé | vérifié | fichiers + installation appliquée |
| Chargé | vérifié | 14 skills dans le registre, 5 outils visibles |
| Utilisé | vérifié pour `slop_study`, `slop_knowledge`, `slop_gate`, `slop_doctor` | appels réels dans la session |
| Appliqué | vérifié sur la capture, la connaissance, la porte et le diff | artefacts et tests |
| Vérifié visuellement dans DSH | **non vérifié** | page Web DSH en 401, aucun jeton recherché |

Le panneau client est **enregistré** dans les slots, mais son rendu visuel dans l'application authentifiée n'a pas été capturé. On ne peut donc pas affirmer « le panneau s'affiche correctement » ; on peut affirmer « les deux slots sont actifs et le client est syntaxiquement valide ».

### 1.1 Correctif d'installation racine

Une première tentative d'installation depuis GitHub a créé un paquet `end-ai-slop` (sans scope) à partir de la racine du dépôt. Cette racine ne déclarait alors **aucun `dsh.bundle`** : DSH l'a installée comme dépendance ordinaire, sans entrée de bundle, donc sans panneau ni skills. C'était la cause du « il n'y a pas de bundle ».

Correctif appliqué :

- la racine est devenue le paquet installable (`package.json` avec `dsh.bundle`, `dsh.client`, `index.js`, `client.js`, `cordis.patch.yml`) ;
- `plugin/` est resté le dossier d'implémentation, sans `package.json` propre ;
- les assets racine (`index.js`, `client.js`, `cordis.patch.yml`, `icon.svg`, `locale`, `docs/DETAIL.md`) sont générés par `plugin/scripts/build-catalog.mjs` pour éviter la dérive ;
- l'ancien paquet `end-ai-slop` non bundle a été retiré du profil ;
- `@salim-ababulgu/end-ai-slop` a été réinstallé depuis `github:salim-ababulgu/end_ai_slop`.

Preuve : l'installation GitHub est appliquée, le paquet installé s'importe, ses dépendances optionnelles sont présentes, et son runtime lance Edge 158. Le profil pointe désormais vers `github:salim-ababulgu/end_ai_slop`.

**Limite courante** : le processus DSH déjà lancé conserve l'ancienne génération du module Host. Après la réinstallation, l'outil `slop_doctor` de cette session peut encore afficher un échec `browser.launch` lié à cet ancien module. Un redémarrage de DSH est nécessaire pour charger le paquet GitHub ; le paquet installé a été testé séparément et fonctionne.

## 2. `slop_doctor`

### Dans DSH

```text
slop_doctor action=launch
```

Résultat **avant la réinstallation depuis GitHub** : **OK — 15/15 checks**.

Après la réinstallation depuis `github:salim-ababulgu/end_ai_slop`, la session DSH déjà ouverte conserve l'ancien module Host : `slop_doctor` y renvoie un échec `browser.launch` stale. Le **paquet GitHub installé** a été testé isolément (import, résolution des dépendances, lancement Edge 158 réussi), mais le doctor in-process ne sera à jour qu'après redémarrage de DSH. Ne pas interpréter cet échec comme un défaut du paquet installé.

Détail des checks (historique et paquet) :

- `skills.parse` : 14 skills parsés ;
- `skills.registry` : 14 visibles ;
- `tools.registry` : 5 visibles ;
- `playwright-core`, `axe-core`, `pngjs`, `pixelmatch` résolus ;
- `browser.executable` : 2 exécutables ;
- `browser.launch` : Edge 158 lancé sans interface ;
- `knowledge.write` : store accessible et vide au départ, 8 fiches de seed disponibles ;
- `catalog.modules` : cohérent ;
- `client.registration` : sidebar + main présents.

### En CLI, sans DSH

```text
node plugin/scripts/doctor.mjs --launch
```

Résultat : **17/17 checks passed**, dont le lancement réel du navigateur. Le CLI précise qu'il ne remplace pas le registre DSH.

## 3. Tests automatisés

```text
node --test --test-isolation=none plugin/test/unit.test.mjs plugin/test/browser.test.mjs plugin/test/e2e.test.mjs plugin/test/panel.test.mjs
node portable/e2e/run.mjs
```

| Suite | Résultat | Durée observée |
|---|---|---|
| Tests unitaires | 11/11 | ~0,9 s |
| Test navigateur | 1/1 | ~22 s |
| E2E système DSH | 1/1 | ~17 s |
| Rendu du panneau | 1/1 | ~6 s |
| E2E portable sans DSH | 10/10 checks | ~17 s |
| E2E paquet installé | 14/14 checks | ~15 s |

Le test navigateur couvre :

- capture d'une page fixture servie en HTTP local ;
- 2 viewports (1440×900, 390×844) ;
- 5 étapes : clic, `assertVisible`, `assertText`, capture, clic de fermeture ;
- exploration bornée (`explore`) avec capture d'état ;
- axe-core : détection de `image-alt` et `color-contrast` ;
- débordement horizontal détecté sur mobile ;
- `study.json`, DOM, ARIA, faits, captures et screenshots d'étape ;
- `slop_visual_diff` : capture, comparaison identique, comparaison modifiée ;
- `slop_gate` : `PASS_WITH_RESERVES` avec une réserve P2.

L'E2E portable n'importe aucun package DSH. Il charge `portable/skills/`, appelle les outils Node de référence et vérifie 10 points : skills, preuve navigateur, synthèse, mémoire, gate sémantique, deux captures, diff et manifeste portable.

L'E2E du **paquet installé** (`node scripts/verify-installed.mjs`) importe le paquet du profil desktop, pas les sources du workspace. Résultat observé : **14/14 checks**, dont `explore` dans le schéma de `slop_study`, `seed/audit` dans `slop_knowledge`, les claims dans `slop_gate`, 8 seeds copiées, un audit, un enregistrement/requête, un gate `PASS` et un diff. Cela prouve l'artefact installé ; le processus DSH déjà lancé doit quand même être redémarré pour charger les nouveaux schémas.

## 4. Étude réelle de références

```text
slop_study urls=[smashingmagazine.com, linear.app]
           mode=reference
           viewports=[1440×900, 390×844]
           useAxe=true
           fullPage=true
```

- Study ID : `ref-20261203-090922-editorial-and-product-prime`
- 2 URLs × 2 viewports = 4 captures ;
- 25 fichiers d'artefacts, 11 990 018 octets, dans `knowledge/studies/live-2026-12-03/` (ignoré par Git) ;
- captures inspectées visuellement ;
- Smashing Magazine : HTTP 200, axe 2 violations par viewport (`color-contrast`, `list`), contraste mesuré 2,65:1 sur un rôle display ;
- Linear : HTTP 200, axe 1 violation en desktop (`color-contrast`, 16 nœuds), 4 en mobile (`button-name`, `color-contrast`, `scrollable-region-focusable`, `target-size`) ;
- typographie calculée : Mija chez Smashing, Inter Variable 64 px en display chez Linear ;
- aucune erreur console bloquante dans la capture finale.

### Ce que cette étude a révélé

La première capture de `linear.app` montrait un premier écran presque vide : les révélations au scroll n'étaient pas déclenchées. Le test a conduit à ajouter un **amorçage par défilement complet** avant capture. La seconde capture montre le hero et les sections. Ce comportement est documenté comme limite : un état dépendant d'une interaction précise peut encore manquer.

Cette étude a aussi produit trois connaissances `observed` :

- `kb-20261203-091026-panneau-produit-comme-preuve-visuelle` ;
- `kb-20261203-091026-qualite-percue-et-contraste-mesure-divergent` ;
- `kb-20261203-091026-amorcer-le-defilement-avant-une-capture-pleine-p`.

La qualité perçue et le contraste mesuré divergent : c'est un résultat, pas un défaut de l'outil.

## 5. Base de connaissances

```text
slop_knowledge action=record   # appels réels en test
slop_knowledge action=query
slop_knowledge action=stats
slop_knowledge action=revise   # testé unitairement
```

- 8 fiches de seed dans `plugin/seed/` (aucune fiche de test dans `knowledge/records/`) ;
- import explicite `seed` : 8 copiées, second import 0 copiée / 8 ignorées ;
- rôles : certaines `observed` avec artefacts, d'autres `inferred` avec sourceRefs ;
- les enregistrements `observed` ont au moins une preuve ;
- une révision incrémente `revision`, conserve `createdAt` et ajoute `history` (test unitaire) ;
- une requête par tag retourne la fiche attendue ;
- doublons : un titre identique est refusé (`DUPLICATE`) ;
- principe/pattern sans portée refusé ;
- `triangulated` avec deux artefacts de la même étude refusé ;
- promotion `hypothesis → observed` refusée sans preuve, acceptée avec preuve ;
- `audit` expose doublons, contradictions potentielles (heuristique) et généralisations ;
- aucune donnée personnelle ou secrète stockée.

## 6. Porte de qualité

Cas testés :

| Cas | Verdict attendu | Résultat |
|---|---|---|
| `done` sans fichier de preuve | `NOT_VERIFIED` | OK |
| `done` avec fichier existant | `PASS` | OK |
| P0 ouvert | `FAIL` | OK |
| `partial` avec raison | `PASS_WITH_RESERVES` | OK |
| Rapport réel de l'étude | `PASS_WITH_RESERVES` | OK |
| Claim visuel prouvé par un `README.md` | `NOT_VERIFIED` | OK (`EVIDENCE_KIND_MISMATCH`) |
| Claim visuel prouvé par une étude sans capture | `NOT_VERIFIED` | OK |
| Fichier de preuve vide | `NOT_VERIFIED` | OK (`EVIDENCE_INVALID`) |
| Capture arbitraire non référencée par une étude | `NOT_VERIFIED` | OK (`SCREENSHOT_WITHOUT_PROVENANCE`) |
| Hash de preuve incorrect | `NOT_VERIFIED` | OK (`EVIDENCE_INVALID`) |
| Claim sans preuve | `NOT_VERIFIED` | OK (`CLAIM_WITHOUT_EVIDENCE`) |
| Finding P0 avec axe | `FAIL` | OK |
| Claim visuel + capture valide, claim fonctionnel + étude, claim a11y + axe | `PASS` | OK |

Le rapport réel contient une étape `partial` (audit clavier/lecteur d'écran non fait) et une capacité `unavailable` (lecteur d'écran). La porte refuse donc un `PASS` sec, ce qui est le comportement voulu.

## 7. Défauts trouvés et corrigés pendant la vérification

| Défaut | Impact | Correction | Preuve |
|---|---|---|---|
| Serveur de fixture pointant vers `fixtures/fixtures` | page 404 vide, axe sur une page blanche | chemin racine corrigé | test navigateur |
| Valeurs `undefined` dans le résultat `slop_study` | `invalid output: value is not lossless JSON` | wrapper `losslessJson()` sur tous les outils | test + appel réel |
| Artefacts écrasés entre plusieurs URLs | captures d'une URL perdues | préfixe `url-N-` | étude 2 URLs |
| `done` sans preuve classé `FAIL` | verdict trop dur, confondait absence de preuve et échec métier | reclassé `NOT_VERIFIED` | test unitaire |
| `slop_gate` ne vérifiait que l'existence | un `README.md` pouvait prouver un rendu visuel | mode sémantique v2, types de preuve, hash, claims | test + E2E |
| `slop_study` ne découvrait pas les états | captures statiques seulement | `explore`, inventaire, `unobservedStates`, actions étendues | test navigateur |
| `slop_knowledge` acceptait les doublons et généralisations | base non fiable | refus doublons, portée obligatoire, triangulation stricte, audit | test unitaire |
| Panneau seulement testé par un faux rendu | pas de preuve visuelle | harnais React/Chromium, captures clair/sombre | `panel.test.mjs` |
| Benchmark inexistant | pas de comparaison reproductible | tâche, rubrique, évaluateur, pilote | `benchmark/` |
| `partial` forcé en `NOT_VERIFIED` | une réserve honnête bloquait tout | `partial` → `PASS_WITH_RESERVES` | test + rapport réel |
| Capture pleine page vide sur contenu révélé au scroll | fausse preuve d'une page vide | `primePage()` avant capture | constat de la passe + capture finale conservée |
| `--check` du catalogue toujours en échec | faux drift | comparaison avec le saut de ligne final | `build-catalog --check` |

## 8. Non vérifié / limites

- **Panneau dans le shell DSH** : la page Web renvoie 401 sans le jeton d'authentification ; aucun jeton n'a été recherché. Le composant réel est rendu et capturé hors shell via `panel.test.mjs` ; l'intégration exacte à la colonne DSH n'est pas vérifiée visuellement.
- **Rechargement des outils dans le processus en cours** : après une réinstallation GitHub, le paquet installé peut contenir le nouveau code alors que le processus DSH continue d'exposer les anciens schémas d'outils. Un `disable/enable` du bundle a rechargé le catalogue de skills mais **pas** les schémas d'outils ; un redémarrage de DSH est requis. Preuve observée : hash du `gate.js` installé identique au dépôt, mais schéma live encore ancien avant redémarrage.
- **Lecteur d'écran** : aucun test NVDA/VoiceOver dans cette passe.
- **Clavier réel** : la sonde de focus automatique existe, mais aucun parcours clavier manuel complet n'a été exécuté sur les références.
- **Autres navigateurs/OS/appareils** : un seul Edge sur Windows.
- **Sites derrière authentification/paywall** : non capturés.
- **Dépôts externes** : inspectés, ni installés ni exécutés. Les capacités dites démontrées le sont par lecture de code/tests.
- **Panneau client** : le composant réel est rendu et capturé via `panel.test.mjs` (React 18, Chromium, clair/sombre), mais pas dans le shell DSH authentifié.
- **`slop_study`** : iframes cross-origin, shadow DOM fermé, canvas, authentification et états dépendant d'interactions précises restent partiels ; `unobservedStates` les liste.
- **`slop_gate`** : vérifie la catégorie et l'existence des preuves, pas la qualité du design ; un document peut être vrai mais insuffisant.
- **Base de connaissances** : la détection de contradictions est heuristique (polarité/voisinage) et signale des candidats à vérifier, pas des contradictions prouvées.

## 9. Ce qui peut être affirmé

Avec les preuves ci-dessus :

1. le bundle est installé et activé dans le profil DSH desktop ;
2. 14 skills sont découverts et chargeables ;
3. 5 outils sont enregistrés et exécutables ;
4. l'entrée `end-ai-slop` et le panneau `main` sont enregistrés ;
5. `slop_study` capture réellement des pages, des faits, des parcours et des violations axe ;
6. `slop_visual_diff` compare réellement des pixels et écrit un diff ;
7. `slop_knowledge` écrit, lit, révise, refuse les doublons et audite les généralisations ;
8. `slop_gate` refuse les affirmations non étayées et les preuves de mauvais type ;
9. `slop_doctor` vérifie la chaîne et signale les dépendances manquantes ;
10. `slop_study` explore des contrôles sûrs et documente les états non observés ;
11. l'export portable et son E2E fonctionnent sans importer DSH ;
12. le paquet installé expose les nouveaux schémas (`explore`, `audit`, `seed`, claims) et exécute la chaîne en 14/14 checks ;
13. le panneau client se rend avec React/Chromium en clair et sombre ;
13. le benchmark produit des métriques identiques et un rapport comparatif.

## 10. Ce qui ne peut pas être affirmé

- que le panneau s'affiche parfaitement dans l'interface DSH ;
- que les 14 skills ont tous été chargés et appliqués dans une tâche complète ;
- que les sites capturés sont accessibles au-delà de ce qui a été testé ;
- que les références sont conformes WCAG sur la base d'axe ;
- que les méthodes externes ont été exécutées dans leur dépôt d'origine ;
- que le système fonctionne sur macOS, Linux, Firefox ou Safari ;
- que le benchmark démontre une supériorité générale du système (voir le pilote et ses limites).

## 11. Dépôt distant

- Dépôt public : [github.com/salim-ababulgu/end_ai_slop](https://github.com/salim-ababulgu/end_ai_slop)
- Branche par défaut : `main`
- Commit initial : `3baeaa8f3f5272450da35ce4c39a182fd690f9fb`
- Poussé le 3 décembre 2026.
- Les dépendances `node_modules` et les artefacts `knowledge/studies/` ne sont pas poussés : ils sont ignorés par `.gitignore`. Le code, les skills, les fiches de connaissances, les tests et la documentation le sont.

## 12. Benchmark pilote

- Tâche : [benchmark/tasks/01-letterpress.md](../benchmark/tasks/01-letterpress.md), mêmes contraintes pour A et B.
- A = baseline produite par un agent sans skill ; B = artefact produit par un agent ayant chargé les skills.
- Métriques `slop_study` : **égalité** sur axe (0), débordement (0), cibles (0), noms accessibles (0), titres (0), console (0), 768/390 capturés.
- Revue aveugle (`reviews.json`, reviewer `blind-reviewer-3`) : A **4,00**, B **3,80**. Seul écart : B n’expose pas de CTA de contact avant 87 % de la page ; A a un `mailto:` dans le hero.
- Conclusion : **le pilote ne démontre pas de supériorité du système**. Il démontre que le harnais détecte un défaut réel et que les métriques seules ne suffisent pas. Voir [benchmark/pilot/README.md](../benchmark/pilot/README.md).

## 13. Reproduction

```powershell
# Dépendances
node plugin/scripts/setup.mjs

# Cohérence du catalogue et de l'export portable
node plugin/scripts/build-catalog.mjs --check
node scripts/export-portable-skills.mjs --check

# Tests
node --test --test-isolation=none plugin/test/unit.test.mjs plugin/test/browser.test.mjs plugin/test/e2e.test.mjs plugin/test/panel.test.mjs
node portable/e2e/run.mjs
node scripts/verify-installed.mjs

# Benchmark
node benchmark/evaluate.mjs

# Vérification statique + navigateur
node plugin/scripts/doctor.mjs --launch
```

Pour vérifier dans DSH après une modification Host : retirer le bundle, le réinstaller, puis **redémarrer DSH** (le `disable/enable` peut laisser les anciens schémas d'outils), puis appeler `slop_doctor action=launch`. Vérifier les slots `sidebar.panellist` et `main`.
