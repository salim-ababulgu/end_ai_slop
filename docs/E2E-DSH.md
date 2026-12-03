# Tests de bout en bout

## Pour tous les agents

`portable/e2e/run.mjs` est le test **indépendant de DSH** :

```powershell
node portable/e2e/run.mjs
```

Il charge les 14 skills depuis `portable/skills/`, puis exécute la chaîne avec les outils Node de référence : capture navigateur, parcours, synthèse, mémoire, porte sémantique et diff. Il n'importe aucun package DSH. Résultat observé : **10/10 PASS**.

Un autre agent peut exécuter ce scénario avec ses propres outils ; `portable/e2e/README.md` décrit les points de contrôle équivalents. C'est le test de conformance commun.

## Pour DSH

| Suite | Fichier | Ce qui est prouvé | Durée observée |
|---|---|---|---|
| Unitaire | `plugin/test/unit.test.mjs` | gate sémantique, provenance des captures, doublons/contradictions, diff pixel, client smoke, racine/portable, doctor | ~0,6 s |
| Navigateur | `plugin/test/browser.test.mjs` | étude, 5 étapes, exploration, axe, responsive, diff, gate | ~22 s |
| E2E système | `plugin/test/e2e.test.mjs` | skills → étude → exploration → synthèse → mémoire → gate → diff → portable | ~12-17 s |
| Panneau | `plugin/test/panel.test.mjs` | rendu réel du composant client avec React/Chromium, thèmes clair et sombre | ~6-7 s |
| E2E portable | `portable/e2e/run.mjs` | même chaîne sans DSH | ~17 s |
| E2E paquet installé | `scripts/verify-installed.mjs` | schémas et chaîne du paquet du profil desktop, hors processus DSH | ~15 s |
| Benchmark | `benchmark/evaluate.mjs` | métriques identiques sur deux artefacts, rapport comparatif | ~30 s |

Commande :

```powershell
node --test --test-isolation=none plugin/test/unit.test.mjs plugin/test/browser.test.mjs plugin/test/e2e.test.mjs plugin/test/panel.test.mjs
node benchmark/evaluate.mjs
```

## Chaîne couverte par `e2e.test.mjs`

1. **Chargement des skills** : le provider `end-ai-slop` liste 14 skills et charge le corps de `end-ai-slop`, `reference-forensics` et `cross-reference-synthesis`.
2. **Collecte de preuves** : `slop_study` capture la fixture locale, exécute un parcours dialogue, explore des contrôles sûrs, collecte les faits, le DOM, l'ARIA et axe.
3. **Synthèse** : un artefact `synthesis.md` sépare observation, tension et décision.
4. **Mémoire** : `slop_knowledge` enregistre une observation liée à l'étude, la retrouve par tag et lance un audit.
5. **Contrôle final** : `slop_gate` reçoit quatre claims, chacun lié à une preuve de type adéquat (étude, capture, axe, document). Verdict `PASS`.
6. **Régression visuelle** : `slop_visual_diff` capture deux fois la fixture et compare les pixels.
7. **Format portable** : le manifeste et les 14 copies portables sont vérifiés par SHA-256.

Cette suite n'appelle pas un modèle : elle teste l'infrastructure et les outils, pas la qualité d'une génération LLM. C'est volontaire et reproductible.

## Rendu du panneau

`panel.test.mjs` charge le vrai `client.js` dans un harnais HTML, avec React 18 UMD et un faux contexte de slots. Il vérifie :
- l'enregistrement de `main` et `sidebar.panellist` ;
- le rendu du panneau sans erreur console ;
- les 14 modules ;
- l'ouverture d'une fiche module ;
- les thèmes clair et sombre.

Captures : [clair](assets/panel-harness-light.png) et [sombre](assets/panel-harness-dark.png).

**Limite** : c'est le composant réel, pas le shell DSH authentifié. Le panneau dans l'application complète n'a pas pu être capturé (page Web DSH en 401 ; aucun jeton recherché). Le harnais ne prouve pas la géométrie exacte de la colonne DSH.

## Preuves live dans DSH

Dans la session DSH de cette passe :

- 14 skills visibles, 5 outils visibles ;
- chargement réel de `skill-integrity` et `end-ai-slop` via l'outil `skill` ;
- entrée `sidebar.panellist` `end-ai-slop` active et clé `main` correspondante active ;
- étude réelle de 2 URLs × 2 viewports ;
- 9 fiches de connaissances ;
- appels réels à `slop_study`, `slop_knowledge`, `slop_gate`, `slop_visual_diff` et `slop_doctor`.

Après la réinstallation GitHub du bundle, le processus DSH en cours conserve l'ancienne génération Host. Le paquet installé a été importé et lancé dans un processus séparé (Edge 158), mais un redémarrage de DSH reste nécessaire pour que les nouveaux outils soient actifs dans l'interface. Ce test ne prétend pas que le redémarrage a été observé.

## Limites

- Pas de test avec un modèle réel dans la boucle DSH automatisée.
- Un seul navigateur/OS (Edge 158, Windows).
- Pas de lecteur d'écran ni de test utilisateur.
- Le benchmark est un pilote, pas une étude statistique.
- Les preuves de référence restent locales et datées.
