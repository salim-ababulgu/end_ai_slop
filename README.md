# End AI Slop

**Une infrastructure de compétences pour concevoir des interfaces distinctives, fonctionnelles et vérifiées — pas des rendus génériques.**

Dépôt : [github.com/salim-ababulgu/end_ai_slop](https://github.com/salim-ababulgu/end_ai_slop)

Ce dépôt contient deux formats complémentaires :

- un **bundle DeepSeek Harness** avec une entrée dans la barre latérale gauche, 14 skills chargés à la demande, 5 outils Host et une chaîne de vérification navigateur ;
- un **export portable** de 14 skills Markdown pour les autres agents, avec un noyau de 4 modules et un E2E sans DSH.

> **État daté, pas temps réel.** La passe de vérification du 3 décembre 2026 a observé le bundle installé, 14 skills, 5 outils, l’entrée `end-ai-slop` et le panneau `main` actifs, ainsi que les tests listés dans [docs/VERIFICATION.md](docs/VERIFICATION.md). Le benchmark pilote **ne démontre pas** une supériorité de rendu du système (A 4,00 / B 3,80) ; voir [benchmark/pilot/README.md](benchmark/pilot/README.md).
>
> **Après installation ou mise à jour : redémarrez DSH.** Un `disable/enable` du bundle recharge les skills, mais peut laisser les anciens schémas d’outils dans le processus en cours. Le paquet installé et le dépôt peuvent être identiques alors que l’interface expose encore l’ancienne génération.

## Le problème

Les agents de design produisent souvent des interfaces plausibles et interchangeables : hero centré, dégradé, trois cartes égales, copy générique, accessibilité repoussée, « vérifié » sans capture. Le problème n'est pas le manque de style ; c'est le manque de **preuves**, de **direction** et de **vérification**.

End AI Slop impose une chaîne :

```text
Cadrer → Étudier → Synthétiser → Diriger → Systématiser → Implémenter → Vérifier → Apprendre
```

Chaque porte exige un artefact. Une étape déclarée terminée sans preuve est traitée comme non vérifiée.

## Ce qui est livré

| Composant | Rôle |
|---|---|
| Bundle DSH `@salim-ababulgu/end-ai-slop` | Host + Client, installable dans un profil DSH |
| Entrée barre latérale | Icône `end-ai-slop` dans `sidebar.panellist`, panneau `main` associé |
| 14 skills | Orchestrateur + 13 modules spécialisés, chargés via l'outil `skill` |
| `slop_study` | Captures navigateur, faits calculés, DOM/ARIA, axe, parcours scriptés |
| `slop_knowledge` | Base JSON versionnée, preuves liées, requêtes, révisions |
| `slop_visual_diff` | Captures reproductibles et comparaison pixel |
| `slop_gate` | Refuse un rapport qui déclare `done` sans preuve existante |
| `slop_doctor` | Vérifie skills, outils, dépendances, navigateur, base de connaissances |
| Base de connaissances | 8 fiches de seed dans `plugin/seed/`, store utilisateur vide par défaut |
| Format portable | 14 skills exportés en Markdown dans `portable/`, pour les agents non-DSH |
| Tests | 11 unitaires + navigateur + E2E DSH + E2E portable + rendu de panneau |
| Benchmark | Harnais reproductible avec/sans système, métriques et rubrique |
| Documentation | Architecture, sources, licences, vérification, maintenance |

## Démarrage

### Le bundle est déjà installé ?

**Redémarre DSH une fois après l'installation ou la mise à jour** : le processus en cours conserve l'ancienne génération du module Host jusqu'au redémarrage. Ensuite, clique sur l'icône **End AI Slop** dans la barre latérale gauche. Le panneau s'ouvre dans la colonne centrale.

Dans une session, demande simplement :

```text
Étudie ces références avec end-ai-slop : <URL 1>, <URL 2>.
```

L'agent charge l'orchestrateur, capture les pages, analyse séparément, synthétise, puis enregistre les connaissances utiles. Il ne doit pas affirmer un fait visuel sans artefact.

### Vous n'utilisez pas DSH

Ce n'est pas un plugin universel : le panneau et les outils sont DSH. Les **skills** sont exportés en Markdown dans [portable/](portable/). Pour démarrer sans installer le bundle, copiez les 5 dossiers de [portable/CORE.md](portable/CORE.md) dans le dossier de skills de votre agent. L'E2E portable `node portable/e2e/run.mjs` ne dépend pas de DSH.

### Installer sur une autre machine

Prérequis : DeepSeek Harness récent, Node.js ≥ 20, Microsoft Edge ou Google Chrome.

```powershell
# 1. Dépendances optionnelles : navigateur, axe, image
node plugin/scripts/setup.mjs

# 2. Vérification statique
node plugin/scripts/doctor.mjs --launch

# 3. Installation DSH
#    Plugins > Add plugin > choisir la racine du dépôt end_ai_slop/
#    ou, si plugin_manager est disponible :
#    install_bundle target = C:\chemin\vers\end_ai_slop
#
#    Depuis GitHub :
#    Plugins > Add plugin > https://github.com/salim-ababulgu/end_ai_slop
```

**Si le bundle est déjà installé, retire-le d'abord** (Plugins → End AI Slop → Remove), puis ajoute l'URL. Réajouter la même URL sans retirer peut produire l'erreur « Le changement de dépendance ne permet pas de déterminer quel package a été installé » : pnpm ne change pas la dépendance existante et DSH ne peut pas identifier le paquet ajouté. Ce n'est pas un défaut du dépôt. Voir [docs/INSTALL.md](docs/INSTALL.md).

Le dossier `plugin/` contient l’implémentation du bundle ; **c’est la racine du dépôt qui est le bundle installable**. Ne pas installer `plugin/` seul : DSH doit trouver `cordis.patch.yml`, `index.js` et `client.js` à la racine du paquet.

Après une modification du code Host, DSH doit recharger le module : retire le bundle puis réinstalle-le, ou redémarre DSH. Une modification du seul `client.js` peut être rechargée par HMR si le watcher client est actif.

Si une ancienne installation de `plugin/` existe dans le profil, retire-la avant d’installer la racine : `remove_bundle` sur `@salim-ababulgu/end-ai-slop`, puis `install_bundle` sur la racine.

### Si le bundle n'apparaît toujours pas

1. Vérifie que la dépendance du profil est bien `@salim-ababulgu/end-ai-slop` avec `github:salim-ababulgu/end_ai_slop` (ou un chemin racine), et non un paquet `end-ai-slop` sans scope.
2. Vérifie que `package.json` à la racine contient `dsh.bundle` et `dsh.client`.
3. Retire le bundle puis réinstalle-le depuis la **racine** du dépôt ou depuis l'URL GitHub.
4. Redémarre DSH.
5. Ouvre **Plugins** : le bundle doit apparaître comme paquet installé, avec son icône et sa description.
6. Ouvre une nouvelle session et appelle `slop_doctor action=launch`.

Une installation de la racine avant le correctif `3340b6a` créait un simple paquet `end-ai-slop` sans `dsh.bundle` : il n'apparaissait pas comme bundle. Ce cas est corrigé et l'ancien paquet a été retiré du profil.

### Vérifier l'installation dans DSH

```text
slop_doctor action=launch
```

Le résultat doit montrer :

- `skills.registry` : 14 skills visibles ;
- `tools.registry` : 5 outils visibles ;
- `browser.launch` : navigateur réel lancé ;
- `knowledge.write` : base accessible ;
- `catalog.modules` et `client.registration` : bundle et panneau cohérents.

Les instructions sont aussi disponibles en **format portable** pour les agents qui ne sont pas DSH : voir [portable/README.md](portable/README.md). Les skills y sont des Markdown autonomes ; les outils DSH ne sont pas inclus et leurs équivalents sont documentés. Pour un premier usage, [portable/CORE.md](portable/CORE.md) ne charge que l’orchestrateur et quatre modules (étude, synthèse, direction, critique).

## Renforcement récent

- `slop_gate` : validation sémantique des claims par type de preuve, hash, étude avec capture, axe, test/document ; les README ne prouvent plus un rendu visuel.
- `slop_study` : exploration bornée des contrôles sûrs, actions `select/check/focus/waitForSelector`, inventaire interactif, `unobservedStates`.
- `design-critique` : séparation entre différence mesurable, défaut de conception et préférence subjective ; note justifiée ou `non noté`. Exemple concret dans [docs/CRITIQUE-EXAMPLE.md](docs/CRITIQUE-EXAMPLE.md).
- `slop_knowledge` : refus des doublons, portée obligatoire pour les principes/patterns, triangulation par sources distinctes, audit des contradictions.
- E2E système et rendu réel du panneau ; benchmark avec/sans système.

## Les 14 modules

| Module | Phase | Rôle |
|---|---|---|
| `end-ai-slop` | Cadrer | Orchestrateur, routage, portes, contrat de sortie |
| `reference-forensics` | Analyser | URLs → artefacts vérifiables, fiches par référence |
| `visual-design-analysis` | Analyser | Typographie, couleur, composition, espace, matière |
| `ux-journey-forensics` | Analyser | Parcours, états, feedback, clavier, friction |
| `cross-reference-synthesis` | Synthétiser | Matrice, tensions, décision, rejets |
| `art-direction` | Diriger | Thèse, trois territoires, signatures, anti-slop |
| `content-and-microcopy` | Diriger | Voix, hiérarchie de message, CTA, erreurs |
| `design-system-engineering` | Systématiser | Tokens, composants, états, gouvernance |
| `frontend-implementation` | Implémenter | Fidélité, HTML sémantique, responsive, performance |
| `visual-regression-lab` | Vérifier | Matrice de captures, diff pixel, baselines |
| `ux-accessibility-audit` | Vérifier | WCAG 2.2 AA, clavier, contrastes, lecteurs d'écran |
| `design-critique` | Vérifier | Revue adversariale, grille, slop detector, P0–P3 |
| `design-knowledge-engine` | Apprendre | Distillation, confiance, versionnement, réutilisation |
| `skill-integrity` | Apprendre | Chaîne installé → chargé → appliqué → vérifié |

Détail des déclencheurs et des preuves attendues : [docs/SKILLS.md](docs/SKILLS.md).

## Les 5 outils

### `slop_study`

Capture une à cinq URLs dans un vrai navigateur :

- captures pleine page et fenêtre par viewport ;
- faits calculés : typographie, couleurs, layout, débordements, médias, formulaires ;
- DOM borné, snapshot ARIA ;
- violations axe-core WCAG 2.x ;
- erreurs console, erreurs page, requêtes échouées, statuts HTTP ;
- étapes d'interaction : `click`, `fill`, `press`, `hover`, `wait`, `scroll`, `screenshot`, `assertVisible`, `assertText`, `assertUrl`, `goto` ;
- `study.json` + artefacts et hash.

### `slop_knowledge`

- `record`, `revise`, `get`, `query`, `stats`, `archive` ;
- types : principe, pattern, anti-pattern, observation, design-system, question ouverte ;
- confiance : `observed`, `triangulated`, `inferred`, `hypothesis` ;
- `observed` exige une preuve, `triangulated` au moins deux sources distinctes ;
- portée, tags, sourceRefs, historique de révision.

### `slop_visual_diff`

- `capture` : screenshots déterministes par viewport ;
- `compare` : fichiers ou dossiers PNG, image de diff, ratio, seuil ;
- ne juge pas l'esthétique, seulement le changement de pixels.

### `slop_gate`

Prend un rapport JSON et vérifie :

- une étape `done` a un fichier de preuve existant ;
- `partial`, `blocked`, `not_run`, `not_applicable` ont une raison ;
- un P0/P1 ouvert bloque ;
- une capacité `verified` sans preuve n'est pas acceptée ;
- verdict : `PASS`, `PASS_WITH_RESERVES`, `FAIL`, `NOT_VERIFIED`.

### `slop_doctor`

Vérifie la chaîne réelle : fichiers, parsing des skills, registre DSH, outils, dépendances optionnelles, exécutable navigateur, lancement réel, base de connaissances, catalogue, enregistrement client. Aucun `PASS` n'est déduit d'un README.

## Base de connaissances

Les fiches vivent dans le store choisi (`knowledge/records/` par défaut dans le checkout, `$DSH_HOME/end-ai-slop/knowledge` pour une installation GitHub). Le checkout part **vide** : les 8 fiches curatées sont dans `plugin/seed/` et ne sont copiées que sur demande avec `slop_knowledge action=seed`, sans écraser l'existant. Les artefacts de capture vont dans `knowledge/studies/`, ignoré par Git (captures et DOM volumineux, contenu tiers). Aucune fiche de test n'est versionnée.

Voir [knowledge/README.md](knowledge/README.md).

## Architecture

```text
DSH Client
  client.js ── sidebar.panellist (id: end-ai-slop)
             └ main (key: end-ai-slop) ── panneau opérationnel
  locale NS "end-ai-slop"

DSH Host
  index.js
    ├─ SkillProvider ── plugin/skills/*/SKILL.md ── ctx.skills
    └─ ctx.tools
         ├─ slop_study ───── playwright-core ── Edge/Chrome
         │                    └─ axe-core
         ├─ slop_knowledge ── knowledge/records
         ├─ slop_visual_diff ─ pngjs + pixelmatch
         ├─ slop_gate ─────── rapport JSON + fichiers existants
         └─ slop_doctor ───── registre, deps, navigateur, stockage
```

Détail : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Sources et licences

Un exemple d'application de la méthode à l'étude réelle des deux références est disponible dans [docs/EXAMPLE-SYNTHESIS.md](docs/EXAMPLE-SYNTHESIS.md) : matrice, tensions, décision, rejets et connaissances mobilisées. C'est un exercice de synthèse, pas un site livré.

Le système **n'embarque aucun skill externe**. Les méthodes ont été étudiées dans les dépôts officiels, puis reformulées et réimplémentées. Les bibliothèques d'exécution (`playwright-core`, `axe-core`, `pngjs`, `pixelmatch`) sont des dépendances séparées, non vendoriées.

- Inventaire complet, commits, licences, fichiers inspectés et décisions : [docs/SOURCES.md](docs/SOURCES.md)
- Dossiers détaillés par dépôt : [docs/research/](docs/research/)
- Attributions et licences tierces : [NOTICE.md](NOTICE.md)
- Licence du code et des textes originaux : [LICENSE](LICENSE) (MIT)

Points juridiques importants :

- `vercel-labs/agent-skills` n'a **aucun fichier LICENSE** ni SPDX ; aucune copie n'en a été faite.
- `aladicf/better-web-ui` utilise une licence custom `NOASSERTION` ; aucun texte ni code copié.
- `pbakaus/impeccable`, `microsoft/playwright` : Apache-2.0 ; aucun code source copié.
- `Leonxlnx/taste-skill`, `nextlevelbuilder/ui-ux-pro-max-skill`, `RitvikChunamari/rcs-frontend-skill`, `morluto/rea`, `goodnight000/api-anything` : MIT ; méthodes adaptées, pas de vendorisation.
- `anthropics/skills` : Apache-2.0 porté par le dossier `frontend-design`, pas par la racine ; méthode adaptée.

## Vérification

```powershell
node plugin/test/unit.test.mjs
node plugin/test/browser.test.mjs
node --test --test-isolation=none plugin/test/unit.test.mjs plugin/test/browser.test.mjs
node plugin/scripts/doctor.mjs --launch
```

Résultats, commandes, versions et limites : [docs/VERIFICATION.md](docs/VERIFICATION.md).

Résumé :

- 11 tests unitaires passent ;
- 1 test navigateur, 1 E2E système DSH, 1 E2E portable, 1 E2E paquet installé et 1 rendu de panneau passent ;
- `slop_doctor launch` : 15/15 avant la réinstallation GitHub ; le paquet GitHub installé a été validé isolément ;
- 14 skills visibles dans le registre DSH ;
- 5 outils visibles ;
- entrée sidebar et panneau principal actifs ;
- étude réelle de 2 URLs × 2 viewports (25 artefacts, ~12 Mo), captures inspectées ;
- 8 fiches de seed disponibles, aucune fiche de test versionnée dans `knowledge/records/`.

**Non vérifié** : capture visuelle du panneau DSH lui-même (authentification Web 401, aucun jeton recherché), autres navigateurs/OS, lecteur d'écran réel, parcours derrière authentification.

## Limites assumées

- Un navigateur, un OS, une date : une capture n'est pas une preuve universelle.
- axe-core couvre une partie de WCAG ; le clavier, les lecteurs d'écran et la cognition restent manuels.
- Les iframes cross-origin et les canvas ne sont pas analysés en profondeur.
- Le contenu derrière authentification, paywall ou personnalisation n'est pas contourné.
- Le diff pixel ne dit pas si un changement est beau ou voulu.
- Le panneau client est un index opérationnel, pas un tableau de bord temps réel.
- Les connaissances `inferred` doivent être triangulées avant d'être traitées comme des faits.

## Développement

```powershell
node plugin/scripts/build-catalog.mjs        # régénère le catalogue, le client et les fichiers racine du bundle
node plugin/scripts/build-catalog.mjs --check
node plugin/scripts/setup.mjs                # dépendances optionnelles à la racine
npm run test:all                          # DSH + E2E portable (tous agents)
npm run test:installed                    # paquet réellement installé
npm run benchmark                           # benchmark avec/sans système
npm run portable:check                      # export portable à jour
npm run doctor:launch                       # vérification statique + navigateur
```

Pour ajouter un module : créer `plugin/skills/<nom>/SKILL.md`, ajouter une entrée dans `catalog/catalog.json`, relancer le build, les tests et `slop_doctor`. Voir [docs/MAINTENANCE.md](docs/MAINTENANCE.md).

## Structure

```text
.
├─ index.js                entrée Host du bundle installable
├─ client.js               bundle client (généré)
├─ cordis.patch.yml        patch du bundle racine
├─ icon.svg                icône Plugin Manager
├─ locale/                 métadonnées EN/FR du bundle
├─ docs/DETAIL.md          page de détail du bundle
├─ plugin/                 implémentation : host, skills, outils, tests, scripts
├─ portable/               export Markdown pour agents non-DSH
├─ benchmark/              protocole, tâches, évaluateur et pilote
├─ scripts/                export portable
├─ catalog/catalog.json    source de vérité du catalogue affiché
├─ knowledge/records/      store utilisateur (vide au départ)
├─ plugin/seed/            fiches curatées, import explicite
├─ knowledge/studies/      artefacts locaux de capture (ignorés)
├─ docs/                   architecture, sources, vérification, maintenance
├─ docs/research/          dossiers d'audit des dépôts externes
├─ tests/fixtures/         page et serveur de test déterministes
└─ package.json            manifeste du bundle installable
```
