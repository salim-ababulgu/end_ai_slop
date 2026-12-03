# impeccable — dossier d'audit

## Identité et métadonnées

| Champ | Valeur vérifiée |
|---|---|
| URL | https://github.com/pbakaus/impeccable |
| Branche par défaut | `main` |
| Dernier commit (`main`) | `85c3eeb74b44bf31aa9a3e88f29d92eb166b41c1` |
| Date du commit | 2026-12-03T08:36:33Z |
| `pushed_at` | 2026-12-03T08:48:00Z |
| Taille API | 959 674 Ko (≈ 937 Mo) |
| Archivé | non |
| Licence | **Apache-2.0** (SPDX `Apache-2.0`) |
| Étoiles / forks / issues ouvertes | 121 166 / 7 307 / 67 (au 2026-12-03) |
| Langage principal | Rust |
| Version package | `impeccable` 4.13.1 |
| Description | « The design vocabulary for your coding agent. Steer with polish and bolder, review with critique and audit, catch AI slop before it ships. » |

Le dépôt est bien plus qu’un ensemble de prompts : c’est un **produit multi-harnais** (skills, CLI, extension Chrome, extension VS Code, plugin, moteur Rust, site de documentation). Il annonce 24 commandes et 62 règles déterministes.

## Arborescence résumée

- Racine : une trentaine de dossiers d’adaptation par harnais (`.claude/`, `.cursor/`, `.codex/`, `.agents/`, `.dsh/`, `.gemini/`, `.opencode/`, `.pi/`, `.qoder/`, `.trae/`, etc.), `crates/`, `skill/`, `cli/`, `tests/`, `scripts/`, `extension/`, `vscode/`, `docs/`, `demos/`, `plugin/`, `ui/`, `browser-bundle/`.
- `skill/` :
  - `SKILL.src.md` (8 184 o), source de la skill ;
  - `agents/` : 5 rôles de sous-agents (asset producer, documenter, finish reviewer, manual-edit applier, motion reviewer) ;
  - `reference/` : 45 fichiers `.md` (audit, critique + rubrique, polish, live, new-work, native iOS/Android, hooks, etc.) ;
  - `scripts/` : wrappers du moteur, données de fontes (index de 1,1 Mo), scripts live navigateur.
- `crates/` : workspace Rust multi-crates. Les crates repérés incluent `core` (règles, checks navigateur, géométrie, contraste), `browser` (CDP, captures, motion, overlays), `detect` (CLI, SARIF, GitHub annotations, ignores), `context` (PRODUCT.md, DESIGN.md, palette, télémétrie), `agents`, `account`, etc.
- `tests/` : environ 70 fichiers de tests JS (build, hooks, extension, live, release, bundles, sécurité des workflows). Les crates ajoutent leurs propres tests Rust.
- `docs/` : documentation d’architecture, sécurité, signature, contrat CLI, HARNESSES, etc.
- `package.json` : binaire `impeccable`, dépendances optionnelles par plateforme (`@impeccable/cli-*`), devDependencies lourdes (`playwright`, `puppeteer`, SDK Anthropic/OpenAI/Google).

L’appel `git/trees/main?recursive=1` a dépassé la limite de récupération. L’arborescence a été complétée par les sous-arbres `skill`, `crates`, `tests`, `docs` et `skill/reference`.

## Fichiers réellement inspectés

Contenu récupéré :

- `README.md`, `LICENSE`, `package.json`
- `skill/reference/audit.md` (11 899 o)
- `skill/reference/critique-rubric.md` (19 937 o)
- `crates/core/tests/rule_pack.rs`
- `crates/detect/src/list_rules.rs`
- Listes complètes des sous-arbres `skill/`, `skill/reference/`, `crates/`, `tests/`, `docs/`
- Métadonnées et arbres via `api.github.com` : `/repos/pbakaus/impeccable`, `/commits?per_page=1`, `/git/trees/main`, `/git/trees/main?recursive=1`, puis sous-arbres `88a4fd52…`, `8043e474…`, `4a803d5c…`, `3e5ec241…`, `2560afb8…`.

Je n’ai pas exécuté le binaire ni le détecteur, et je n’ai pas lu l’intégralité des 937 Mo. Les capacités ci-dessous sont démontrées par la présence du code, des tests et de l’architecture — pas par un test d’exécution.

## Ce que c'est réellement

Un **système de direction et de revue de design pour agents**, articulé autour de trois modes :

1. **Vocabulaire de commandes** : `bolder`, `quieter`, `distill`, `polish`, `harden`, `critique`, `audit`, `live`, `shape`, `init`, `document`, `extract`, etc. Chaque commande a une procédure écrite et un périmètre.
2. **Détecteur déterministe** : un moteur Rust qui scanne des sources, des pages rendues ou une page distante via Chrome/CDP, et produit des findings avec sévérité, catégories, règles, sortie JSON/SARIF/GitHub.
3. **Boucle live** : overlay dans le navigateur, sélection d’un élément, variantes, application des modifications dans le checkout local.

Le cœur de la valeur n’est pas la génération d’images ou un « goût » magique : c’est la **discipline de contexte** (`PRODUCT.md`, `DESIGN.md`), la **revue notée**, et un **détecteur de 62 règles** sur des signaux observables (couleurs, typo, géométrie, contraste, structure, motion).

## Capacités démontrées vs promesses vs absent

| Dimension | Démontré par le dépôt | Promis par le README/docs | Absent ou non démontré |
|---|---|---|---|
| Analyse visuelle | Moteur de contraste sur pixels, captures pleine page, checks de géométrie/alignement, `screenshot_contrast.rs`, `fullpage.rs`, `visual.rs` | « catch AI slop », revue visuelle, overlay | Pas de modèle esthétique génératif ; les jugements restent des règles et des rubriques |
| Inspection de pages/interactions | Live mode, CDP, sélection d’élément, variantes, motion capture, scan d’URL | « pick an element, cycle through variants », « review with overlay » | Pas de parcours multi-pages automatisé ; le live dépend d’un serveur local |
| Compréhension des parcours | Commandes `shape`, `onboard`, `critique` ; personas et charge cognitive | « plan UX before code », « first-run flows » | Pas d’analytics ni de télémétrie de parcours ; méthode, pas instrumentation |
| Direction artistique | 24 commandes, catalogue de directions visuelles, `new-work` comp-first/code-first, `DESIGN.md` | « design vocabulary », « one picture » case study | Pas de générateur d’images autonome ; s’appuie sur les capacités du harnais |
| Comparaison de références | Exemples avant/après, case study Neo Mirai, catalogue de directions | « same brief, with/without » | Aucun diff automatisé à des sites de référence |
| Règles frontend | 62 règles annoncées, registre Rust, checks source et rendu, ignores, SARIF | « 62 deterministic rules », P0–P3, WCAG | Le nombre exact 62 vient du README ; le registre existe mais je ne l’ai pas compté indépendamment |
| Contrôle visuel navigateur | Oui : Chrome/Edge via CDP, scan d’URL, capture, contraste, motion | « in your browser », extension Chrome | Web uniquement pour le détecteur ; Apps natives non couvertes par le rendu |
| Tests responsive/a11y | Tests Rust/JS nombreux, checks de contraste, cibles tactiles, RTL, `prefers-reduced-motion`, audit 5 dimensions | audit WCAG AA, 24×24/44×44, zoom, RTL | Le rendu dépend du navigateur installé ; pas de matrice Firefox/WebKit |
| Réutilisation des connaissances | `PRODUCT.md`, `DESIGN.md`, `.impeccable/` (config, design, surfaces, critique), rapports | « every later command reads it » | Pas de base de connaissances vectorielle ; contexte projet + références markdown |

## Règles et checklists exploitables (résumé original)

- **Contexte avant commande** : `init` écrit `PRODUCT.md` (audience, jobs, contraintes) ; `document` capture le système visuel dans `DESIGN.md`. Sans ces fichiers, les commandes doivent s’arrêter ou demander le contexte.
- **Critique notée** : 10 heuristiques de Nielsen notées 0–4, 8 questions de charge cognitive, personas (power user, débutant, dépendant à l’accessibilité, testeur d’extrêmes, mobile distrait), findings P0–P3.
- **Audit technique** : 5 dimensions notées 0–4 — accessibilité, performance, théming, responsive, intégrité d’implémentation — sur 20 points. Chaque finding cite le fichier/ligne, l’impact, le standard et une recommandation.
- **Séparer le déterministe du jugement** : les findings du détecteur sont vérifiés en contexte ; les faux positifs sont signalés ; les règles de source (JSX/TSX) et les règles de rendu (contraste, texte minuscule) ne s’appliquent pas au même périmètre.
- **Détecteur en CI** : `detect --sarif` pour le code scanning, `--github` pour les annotations, exit `2` = findings, exit `1` = cible non scannée. Un scan propre ferme les alertes ; les ignores inutilisés sont signalés.
- **Live mode sûr** : édition d’un checkout local uniquement ; ne pas injecter dans un site déployé ni affaiblir une CSP ; l’application des edits passe par le script de validation du projet quand il existe.
- **Hooks** : le hook de design scanne les fichiers UI édités et renvoie les findings avant que l’agent conclue. Les hooks s’exécutent hors approbation du modèle dans Claude Code ; à auditer avant un run non surveillé, ou désactiver globalement.
- **Construction** : comp-first (plus lent, plus fidèle) ou code-first (plus léger) pour les pages ; les écrans d’app et documents se construisent toujours en code. Les apps natives utilisent HIG/Material, pas les règles web.
- **Anti-slop et qualité** : gradients violet/bleu, texte en gradient, glassmorphism décoratif, cartes imbriquées, bordures latérales colorées, polices surexploitées, bounce easing, contrastes faibles, cibles tactiles insuffisantes, titres sautés.

## Limites, risques, sécurité, licence, maintenance

- **Licence** : Apache-2.0, copyright 2025 Paul Bakaus. La redistribution exige de conserver licence et NOTICE, et de signaler les fichiers modifiés. Le dépôt contient un `NOTICE.md` (1 731 o) que j’ai vu dans l’arborescence mais pas lu.
- **Taille et complexité** : ≈ 937 Mo, workspace Rust, binaire moteur téléchargé/signé, plusieurs extensions. Vendoriser le dépôt entier est disproportionné.
- **Sécurité** : le README reconnaît que les hooks s’exécutent hors approbation du modèle et que le premier edit peut télécharger le moteur. Le mode live écrit dans le code source. La télémétrie est **activée par défaut** : elle envoie des directions anonymes et des choix, jamais le code ou `PRODUCT.md` ; désactivable par `npx impeccable telemetry off`, `DO_NOT_TRACK=1` ou config projet.
- **Confiance dans le binaire** : signatures/checksums existent (`BUNDLE-SIGNING.md`, `engine-checksums.txt`), mais l’installation par `npx` et le téléchargement initial restent des points de chaîne d’approvisionnement à vérifier.
- **Faux positifs** : 62 règles heuristiques ; le dépôt insiste sur la vérification en contexte. Ne pas traiter la sortie comme une vérité normative WCAG.
- **Maintenance** : très active (commit le jour de l’audit, 67 issues). Produit commercial/open-core avec partie compte/pro ; prévoir la compatibilité des versions.
- **Périmètre** : excellent pour la revue et le polissage d’interfaces web existantes ; moins adapté à la conception de parcours complexes instrumentés ou à des apps natives (détecteur web seulement).

## Verdict d'intégration

**OUTIL SEULEMENT.**

Utiliser `npx impeccable detect` (ou le binaire) comme **gate externe** en local/CI, sur des URL et des sources, avec sortie SARIF. C’est la capacité la plus mûre, la plus testée et la plus directement réutilisable. Ne pas vendoriser les 937 Mo ni le moteur Rust ; ne pas activer les hooks par défaut sans revue ; désactiver la télémétrie si le projet l’exige. Les rubriques `audit` et `critique` sont utiles comme inspiration, mais doivent être réécrites et adaptées à nos propres critères plutôt que copiées.
