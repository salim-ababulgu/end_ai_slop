# morluto/rea — dossier d'audit

## Identité et métadonnées

| Champ | Valeur vérifiée |
|---|---|
| URL | https://github.com/morluto/rea |
| Branche par défaut | `main` |
| Dernier commit (`main`) | `4630d8a7dca1d5d989c509c90e41ca771412d841` |
| Date du commit | 2026-12-03T08:43:47Z (signature `verified: true`, auteur Vincent Koc) |
| `pushed_at` | 2026-12-03T08:46:44Z |
| Taille API | 255 275 Ko (≈ 249 Mo) |
| Archivé | non |
| Licence SPDX | **MIT** (`license.key=mit`) — fichier `LICENSE` de 1 064 o, « Copyright (c) 2026 morluto » |
| Étoiles / forks / issues | 487 776 / 118 035 / 1 189 (valeurs rapportées par l'API au 2026-12-03, non recoupées) |
| Créé le | 2026-04-14T00:51:32Z |
| Langage principal | TypeScript |
| Package publié | `rea-agents` 7.0.0 (`bin`: `rea`, `rea-agents`) |
| Moteur requis | Node `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1` |
| Description | « Reverse engineer anything with agents, from app behavior down to native binaries. » |
| Site | https://rea.tools |

Licence **claire au niveau du dépôt** (MIT), mais le dépôt est **multi-licences en pratique** : `licenses/` contient 23 fichiers, dont `GPL-3.0.txt`, `LGPL-2.0.txt`, `Apache-2.0.txt`, `MIT-template.txt`, `GCC-Runtime-Library-Exception-3.1.txt`, `MinGW-w64-runtime.txt`, `Node-22.19.0-LICENSE.txt`, et `THIRD_PARTY_NOTICES.md` fait 27 781 o. `package.json` déclare aussi un sous-module (`.gitmodules`) et embarque un binaire natif Windows (`native/windows/build/rea-windows-x64.node`). **MIT sur le code propre, obligations séparées sur les composants tiers : toute extraction doit rester dans le périmètre du code original.**

## Arborescence résumée

10 776 fichiers dans `git/trees/main?recursive=1`, non tronquée. Répartition : `src/` 5 284, `tests/` 3 319, `scripts/` 976, `docs/` 216, `website/` 110, `.github/` 55, `bridge/` 50, `licenses/` 23, `.agents/` 20, `native/` 9, `third_party/` 8.

- **Racine** : `README.md` (16 673 o), `AGENTS.md` (13 465 o), `CHANGELOG.md` (583 761 o), `CONTRIBUTING.md` (30 352 o), `DISCLAIMER.md` (7 105 o), `SECURITY.md` (8 027 o), `LICENSE`, `THIRD_PARTY_NOTICES.md`, `install.sh`, `mcp.json`, `server.json`, `package.json` (30 421 o), `turbo.json`, `vitest.config.ts`, 4 configs Stryker, `.oxlintrc.json` (7 613 o), `knip.json`.
- **`src/`** — domaine orienté rétro-ingénierie, avec un sous-dossier par moteur et par format : `adb/`, `android/`, `apkSignature/`, `apktool/`, `application/`, `artifacts/`, `browser/`, `captures/`, `cutter/`, `deb/`, `desktop/`, `dotnet/`, `electron/`, `erlang/`, `evm/`, `firmware/`, `frida/`, `gdb/`, `ghidra/`, `go/`, `gpu/`, `hopper/`, `ida/`, `il2cpp/`, `inspector/`, `java/`, `javascript/`, `jeb/`, `kernel/`, `labview/`, `native/`, `oci/`, `pcap/`, `providers/`, `python/`, `rizin/`, `rust/`, `server/`, `sqlite/`, `uefi/`, `v8/`, `wasm/`, `windows/`, `yara/`… Le cœur « application » contient les services d'analyse : `BrowserObservationService.ts`, `BrowserScenarioCaptureService.ts`, `AnalysisEvidenceSources.ts`, `CallPathTracing.ts`, `CapabilityInventory.ts`, etc.
- **`tests/`** — 3 319 fichiers : `conformance/` (dont un dossier `ghidra/`), `fixtures/` par format (`elf-*`, `pe-*`, `android/`, `wasm/`, `pcap/`, `playwright-trace/`, `openapi/`, `protobuf-scalars/`, `openapi/`, `graphql/`…), `support/analysis-efficiency/`, `third_party/` (`pwntools`, `pwndbg`, `evmole`, `wabt`, `web-network-captures`).
- **`.agents/skills/`** — 6 skills maison : `reverse-engineer-anything/` (SKILL.md 34 716 o + 8 références, dont `native-and-artifacts.md` 89 028 o, `desktop-build.md` 51 836 o, `environments.md` 22 010 o, `connection-and-recovery.md` 17 880 o, `javascript-applications.md` 16 246 o, `runtime-observation.md` 13 361 o, `evidence-workflows.md` 12 418 o, `android-applications.md` 4 092 o), `rea-analysis-optimization/` (+ étude de cas Kuna), `rea-bug-fix/`, `rea-changelog-update/`, `rea-ci-tests-audit/` (+ `measurement-and-ci.md`), `rea-tool-design/`.
- **Plugins harnais** : `.claude-plugin/`, `.codex-plugin/`, `.cursor-plugin/` (chacun embarque un `skills/reverse-engineer-anything/`).
- **`bridge/`** — 50 fichiers d'intégration à des outils propriétaires : `hopper_bridge.py`, `ida/hexrays_queries.py`, `ghidra/*.java` (14 fichiers), `cutter/rea_bridge.py`, `mitmproxy/capture.py`, `agentenv/{capture,computer,solve}.py`, `pwntools/`, `pwndbg/`, `android/ReaJadxBridge.java`, `native/*.swift`.
- **`docs/`** — 216 fichiers, orientés formats et preuve : `playwright-traces.md`, `desktop-application-capture.md`, `javascript-route-inventory.md`, `testing-lanes.md`, `native-function-matching.md`, `binary-hardening.md`, `reconstruction-coverage.md`, `api-contracts.md`, `mcp-catalog-evaluation.md`, `error-contract.schema.json`, `user-visible-errors.csv`.

## Fichiers réellement inspectés

Contenu récupéré via `raw.githubusercontent.com/morluto/rea/main/…` :

| Fichier | Taille | Profondeur |
|---|---|---|
| `LICENSE` | 1 064 o | intégral |
| `README.md` | 16 519 o | ~11 000 premiers octets |
| `DISCLAIMER.md` | 7 105 o | intégral |
| `mcp.json` | 149 o | intégral |
| `.agents/skills/reverse-engineer-anything/SKILL.md` | 34 710 o | partiel : en-tête (3 500 o) + section « Route the target first » (7 500 o) + **tous les titres** |
| `.agents/skills/reverse-engineer-anything/references/evidence-workflows.md` | 12 418 o | ~9 000 premiers octets |
| `package.json` | 30 421 o | téléchargé et analysé par champs (`scripts`, `dependencies`, `engines`, `files`, `license`, `version`) |

**7 fichiers inspectés (4 intégraux, 3 partiels)**, sur une arborescence de 10 776 fichiers. Aucune ressource inaccessible. Les 8 références du skill, les 6 skills annexes, les 216 docs et les 3 319 fichiers de tests n'ont **pas** été lus : je ne certifie pas leur contenu.

## Ce que c'est réellement

Un **MCP server + CLI de rétro-ingénierie**, pas un skill frontend. Il expose à un agent des outils pour inspecter des binaires natifs (via Hopper / Ghidra / IDA / JEB / Kuna), des applications Electron/JavaScript, des assemblies .NET, des APK Android, du firmware, des captures réseau (HAR, SAZ, qlog, mitmproxy) et — c'est la partie qui nous intéresse — des **pages web et des scénarios d'interaction** via `playwright-core`.

C'est un produit lourd et mûr : 44 dépendances d'exécution, 29 de développement, **251 scripts npm**, Vitest + Stryker (mutation testing, 4 configurations), jscpd (duplication), knip (code mort), oxlint, turbo, release-please, CI multi-plateforme, et un `install.sh`. Le dépôt est aussi un **distributeur de skills** (6 skills maison, packagées pour Claude Code / Codex / Cursor).

Le positionnement explicite du skill amont est intéressant : « Skip REA for ordinary source-repository architecture analysis » — l'outil est fait pour les cas où la source n'existe pas ou ne suffit pas.

## Capacités démontrées vs promises vs absentes

**Démontré (code, tests, docs présents) :**
- **Inspection de pages et d'interactions** : `capture_browser_scenario` (actions déclarées : cliquer, taper, naviguer), `list_browser_targets` (page déjà ouverte dans le navigateur de l'utilisateur), `list_electron_targets`, `inspect_electron_fuses`. Le service correspondant existe dans `src/application/BrowserScenarioCaptureService.ts` et `BrowserObservationService.ts`.
- **Captures de trafic** : `inspect_web_network_capture` sur HAR / SAZ / qlog / mitmproxy, avec une vue `api-surface` qui regroupe les requêtes observées par méthode, origine et **template de chemin**, avec noms de paramètres de requête optionnels et **valeurs omises**. `completeness.excluded` permet de compter ce qui a été écarté du périmètre — utile pour ne pas conclure à tort qu'une API est absente.
- **Environnements rejouables (AgentEnv)** : `export_environment_bundle` construit un bundle d'environnement pour agent à partir d'une session web enregistrée ; un guide dédié (`references/environments.md`) encadre l'enregistrement. C'est la brique « apprendre un parcours puis le faire pratiquer par un agent ».
- **Discipline d'évidence, réellement spécifiée** : chaque résultat porte un `evidence_id` stable, un `normalized_result`, une **couverture**, des **limites** et des **inconnues résiduelles**. Les références `retained-evidence` évitent de recopier la preuve. `record_unknown` / `update_unknown` tiennent un registre des questions non résolues avec révision. Les comparaisons exigent des jeux de pages **complets et compatibles** ; les motifs qui se ressemblent sont explicitement « des hypothèses, pas une causalité » ; une absence de correspondance dans une preuve partielle **n'établit pas une absence**.
- **Suite de tests massive** : 3 319 fichiers sous `tests/`, dont des tests de conformance, des fixtures par format binaire et un dossier `support/analysis-efficiency/` (mesure du coût d'analyse). Configuration Vitest + Stryker suggère une exigence de qualité réelle.
- **Sécurité documentée** : `SECURITY.md` (8 027 o), `DISCLAIMER.md` détaillé (usage licite, responsabilité, outils propriétaires, pas de contournement de DRM/anti-triche/authentification, pas de copies crackées).

**Promis par la documentation :**
- « One MCP for reverse engineering across binaries, applications, and runtime behavior » : cohérent avec l'arborescence, non exécuté ici.
- Analyses natives via moteurs tiers : **REA ne fournit aucune licence** et ne peut pas fonctionner sans Hopper/Ghidra/IDA/JEB installés pour la décompilation profonde. Le README et le DISCLAIMER le disent clairement.
- Les études de cas (DX-Ball, Notion, TH04) sont des récits externes, pas des tests du dépôt.

**Absent (pour notre usage) :**
- **Aucune compétence de design** : pas de direction artistique, pas de typographie, pas de grille, pas de motion design, pas de comparaison de références visuelles, pas de grille de notation esthétique. Le skill ne juge pas une interface, il explique un comportement.
- **Aucune analyse de rendu visuel** : pas de diff d'images, pas de mesure de contraste perçu, pas de jugement de composition. Les captures servent de preuve d'un comportement, pas d'objet d'analyse plastique.
- **Aucune règle frontend** au sens de « bonnes pratiques UI » : ce n'est pas son sujet.
- **Aucun test responsive/a11y d'interface** : il peut piloter un navigateur, mais ne fournit ni matrice de viewports ni audit axe.
- Aucun support de harnais léger : l'installation passe par `npx rea-agents setup` qui écrit la configuration MCP, ou par un plugin.

## Méthodes exploitables (résumé original)

1. **Le vocabulaire de l'évidence, transposable presque tel quel.** Un constat n'est pas une phrase : c'est un enregistrement avec identifiant stable, périmètre couvert, limites connues, inconnues résiduelles, et sources liées. Deux règles valent d'être reprises mot pour mot dans une méthode d'audit de page : *une correspondance de motif est une hypothèse, pas une causalité* ; *une absence dans une preuve partielle n'est pas une absence*.
2. **Séparer « ce qui a été observé » de « ce qui a été inféré ».** Les vues dérivées (surface d'API, manifeste d'environnement) déclarent explicitement que templates, paramètres et regroupements sont des inférences, et que les valeurs d'en-tête/cookie/corps ne sont jamais recopiées.
3. **Comparer sur des jeux complets.** Avant de dire « identique » ou « disparu », exiger des ensembles complets et comparables ; sinon marquer la question comme inconnue plutôt que conclure.
4. **Registre d'inconnues versionné.** Tenir une liste de questions non résolues avec révision, autorité requise et preuves contraires ; seule une observation peut clore une inconnue. C'est un excellent contrepoids à la tendance des agents à clore un sujet par une affirmation.
5. **Découverte des origines d'API avant capture.** Pour une SPA, le périmètre par défaut est l'origine de la page, alors que les API vivent souvent ailleurs : il faut découvrir les origines depuis les URL absolues des bundles, puis élargir explicitement — et **lire le compteur d'exclusions avant de déclarer une API absente**. Méthode directement réutilisable pour inspecter le trafic d'une page.
6. **Scénario déclaré, pas exploration libre.** `capture_browser_scenario` prend une liste d'actions déclarées ; le parcours est donc reproductible et citable. À préférer à « promène-toi dans l'app et raconte ».

## Limites et risques

- **Hors sujet pour un skill frontend.** La part « page web » est un sous-produit d'un outil de RE binaire. L'adopter pour analyser des interfaces revient à installer une usine pour percer un trou.
- **Poids et emprise.** 249 Mo, 10 776 fichiers, 44 dépendances d'exécution, 251 scripts, module natif compilé pour Windows, sous-module git. Vendoring ou fork = maintenance impossible pour nous.
- **Dépendance à des outils propriétaires.** Décompilation native : Hopper (payant), IDA Pro / Hex-Rays (payant), JEB (payant). Sans ces moteurs, une partie des capacités est indisponible.
- **Surface de sécurité très large.** L'outil s'attache à des navigateurs et des applications en cours d'exécution, capture du trafic, exécute et instrumente des processus. Le `DISCLAIMER.md` est long précisément parce que le risque est réel. Le skill amont avertit d'ailleurs que les captures de processus « are opt-in behavioral evidence, not a security sandbox ».
- **Licences imbriquées.** MIT sur le code, mais `licenses/` et `THIRD_PARTY_NOTICES.md` imposent des obligations distinctes (GPL-3.0, LGPL-2.0, Apache-2.0, exceptions MinGW/GCC, licence Node). Toute réutilisation de `bridge/` ou de `third_party/` doit être vérifiée fichier par fichier.
- **Chiffres d'audience invraisemblables** (487 776 étoiles, 118 035 forks) : rapportés par l'API, non recoupés, à ne pas utiliser comme argument de qualité.
- **Aucune exécution de ma part** : je n'ai lancé ni `rea`, ni les tests, ni le setup. Les 3 319 fichiers de tests sont un indicateur d'effort, pas une preuve de bon fonctionnement dans notre environnement.

## Verdict d'intégration

**Outil seulement — et même pas nécessairement.**

- **Ne pas vendoriser, ne pas forker, ne pas installer par défaut.** Le rapport poids/valeur est défavorable pour notre besoin : 249 Mo et une chaîne d'outils propriétaires pour obtenir, au mieux, une capture de scénario que Playwright fait déjà en 30 lignes.
- **Ne rien copier des skills** : ils sont MIT, donc copiables, mais ils sont massivement couplés aux noms d'outils et aux schémas de REA (`open_binary`, `inspect_artifact`, `capture_browser_scenario`, `export_evidence_bundle`). Un texte extrait serait inutilisable sans le serveur.
- **Ce qu'on emprunte : uniquement des idées de méthode**, reformulées — le vocabulaire de l'évidence (identifiant, couverture, limites, inconnues), la règle « hypothèse ≠ causalité », la règle « absence dans une preuve partielle ≠ absence », la découverte des origines d'API avant capture, et le scénario d'actions déclarées.
- **Usage ponctuel éventuel** : si un jour il faut expliquer *comment* une application Electron ou une SPA packagée fonctionne (code minifié, ASAR, absence de source), REA est le bon outil — via `npx rea-agents`, jamais embarqué dans notre méthode.
