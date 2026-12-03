# better-web-ui — dossier d'audit

## Identité et métadonnées

| Champ | Valeur vérifiée |
|---|---|
| URL | https://github.com/aladicf/better-web-ui |
| Branche par défaut | `main` |
| Dernier commit (`main`) | `af21dcfa71d83104a9e0beb04ffedf79f800f53c` |
| Date du commit | 2026-05-21T16:17:16Z |
| `pushed_at` | 2026-11-18T15:29:21Z (écart avec le dernier commit de `main`) |
| Taille API | 6 904 Ko (≈ 6,7 Mo) |
| Archivé | non |
| Licence | **aucun SPDX standard** : GitHub `NOASSERTION` ; `package.json` `LicenseRef-better-web-ui` ; fichier `LICENSE` = « better-web-ui License » (2 003 o) |
| Étoiles / forks / issues ouvertes | 73 / 5 / 0 (au 2026-12-03) |
| Langage principal | JavaScript |
| Version package | `2.4.0` |
| Description | « better-web-ui is a web frontend design skill library for AI coding agents. » |

Le README commence par un encart **Maintenance Mode** : le dépôt reste disponible, mais le développement actif est déplacé vers `better-react-web-ui`. C’est un signal de maintenance important.

## Arborescence résumée

- Racine : 7 arbres de compatibilité (`.agents/`, `.claude/`, `.codex/`, `.cursor/`, `.github/`, `.opencode/`, `.pi/`), `skills/` (canonique), `scripts/`, `test-fixtures/`, `AGENTS.md`, `SKILL_COMPATIBILITY_MATRIX.md`, `package.json`, `NOTICE.md`, `LICENSE`.
- `skills/` : **33 skills canoniques**, 249 entrées d’arbre, 210 blobs. Chaque skill a un `SKILL.md` ; certaines ont `assets/` et `reference/`.
- `skills/frontend-design/reference/` : **86 fichiers `.md`** (typo, couleur, espacement, hiérarchie, composants, formulaires, navigation, commerce, motion, a11y, etc.).
- `scripts/` : 11 scripts `.mjs` de validation/génération (`validate-skill-library.mjs`, `generate-wrappers.mjs`, `check-generated-wrapper-diff.mjs`, `check-skill-descriptions.mjs`, `check-skill-routing-fixtures.mjs`, `check-reference-index.mjs`, `smoke-install-skill.mjs`, etc.).
- `test-fixtures/` : un seul fichier, `skill-routing-prompts.yml`.
- `.github/workflows/validate.yml` : CI de validation statique (lint, validate, génération des wrappers, smoke install), pas de test de rendu.

Les 7 arbres de compatibilité sont des **copies générées** de `skills/` ; le dépôt insiste sur le fait que la source canonique est `skills/`. Le validateur vérifie l’absence de dérive entre canonical et wrappers.

## Fichiers réellement inspectés

Contenu récupéré :

- `README.md`, `LICENSE`, `package.json`, `NOTICE.md`
- `skills/add-ui/SKILL.md`
- `skills/audit/SKILL.md`
- `skills/frontend-design/SKILL.md`
- `skills/test/SKILL.md`
- `skills/a11y/SKILL.md`
- `scripts/validate-skill-library.mjs`
- `.github/workflows/validate.yml`
- Listes complètes des sous-arbres `skills/`, `scripts/`, `test-fixtures/`
- Métadonnées et arbres via `api.github.com` : `/repos/aladicf/better-web-ui`, `/commits?per_page=1`, `/git/trees/main`, `/git/trees/main?recursive=1`, puis sous-arbres `0a4a73e4…`, `906452fe…`, `fa260d34…`.

Je n’ai pas exécuté les scripts npm, ni le CLI `skills`, ni le validateur. Les capacités sont démontrées par le contenu et les scripts présents — pas par un run.

## Ce que c'est réellement

Une **bibliothèque de doctrine design pour agents**, au format Agent Skills : 33 skills textuelles, 86 références partagées, des workflows de génération/revue, et des validateurs de structure. Elle couvre un spectre large : génération de variantes (`add-ui`), critique (`critique`), audit technique (`audit`), accessibilité (`a11y`), motion (`animate`), formulaires (`forms`), onboarding (`onboard`), recherche (`search`), sécurité UX (`security-ux`), tests (`test`), etc.

Ce n’est **pas un outil exécutable de design** : pas de navigateur, pas de capture, pas de lint de rendu, pas de test a11y. C’est un **corpus de procédures** que l’agent est censé suivre. La qualité dépend donc du modèle, du contexte projet et de la discipline d’exécution.

## Capacités démontrées vs promesses vs absent

| Dimension | Démontré par le dépôt | Promis par le README/docs | Absent ou non démontré |
|---|---|---|---|
| Analyse visuelle | Aucune analyse d’image ou de rendu | « gives AI agents taste », « production-grade » | Pas de vision, pas de capture, pas de comparaison pixel |
| Inspection de pages/interactions | Aucune inspection de page | Workflows de revue | Pas de navigateur, pas de DOM, pas de clic |
| Compréhension des parcours | Skills `onboard`, `forms`, `search`, `security-ux`, `harden` ; références détaillées | Couverture large des surfaces | Pas de parcours runtime, pas d’analytics |
| Direction artistique | `design-directions.md`, `design-principles.md`, 5 variantes dans `add-ui`, 86 références | « generate 5 distinct directions », « avoid AI slop » | Guidance textuelle ; pas de génération visuelle |
| Comparaison de références | Avant/après décrits, lineage Impeccable/Anthropic/Refactoring UI | « inspired by » | Pas d’outil de comparaison à des sites de référence |
| Règles frontend | Corpus très riche : hiérarchie, typo, couleur, espacement, composants, formulaires, motion, data-viz | Règles DO/DON’T, checklists | Pas de lint, pas de vérification automatique |
| Contrôle visuel navigateur | Aucun | — | Absent |
| Tests responsive/a11y | `test/SKILL.md` décrit la stratégie ; `a11y/SKILL.md` décrit les procédures | « measurable accessibility, performance, responsive checks » | **Aucun test exécuté par le dépôt** ; `audit` demande à l’agent de lancer axe/WAVE/Pa11y, mais ne les embarque pas |
| Réutilisation des connaissances | `.better-web-ui.md` (contexte projet), 86 références, wrappers | « project-specific context », « canonical shared reference set » | Pas de retrieval ; l’agent doit lire les fichiers |

## Règles et checklists exploitables (résumé original)

- **Contexte d’abord** : audience, cas d’usage, personnalité de marque. Lire `.better-web-ui.md` ; si absent, exécuter `setup` — ne pas déduire le contexte du code.
- **Cinq directions réellement distinctes** : varier layout, hiérarchie, densité, ton, modèle d’interaction et cadrage du contenu. Changer palette/rayon/icônes ne compte pas. Pour une refonte, conserver les « os » reconnaissables et expliciter ce qui reste vs ce qui change.
- **Hiérarchie en niveaux de gris** : si l’écran ne fonctionne pas sans couleur, la couleur ne le sauvera pas. Systèmes avant détails ; personnalité par des leviers concrets (typo, température de couleur, rayon, langage) ; polish en dernier.
- **Anti-slop** : éviter Inter/Roboto par défaut, dégradés violet-bleu, texte en dégradé, glassmorphism partout, cartes imbriquées, grilles de cartes identiques, template « hero metric », tuile d’icône arrondie au-dessus de chaque titre, dark mode + glow, bounce/elastic easing.
- **Audit en 5 dimensions** : accessibilité, performance, théming, responsive, anti-patterns, notées 0–4 ; findings P0–P3 avec localisation, impact, standard et recommandation. Vérifier la hiérarchie, l’unité du système, l’action principale, les frontières, le contraste gris-sur-couleur, les dark patterns.
- **Accessibilité** : navigation clavier complète, focus visible, HTML sémantique, ARIA seulement si nécessaire, contraste 4,5:1 (3:1 grands textes/UI), zoom 200–400 %, `prefers-reduced-motion`, labels et erreurs associés.
- **Tests UI** : pyramide unitaire/intégration/E2E/visuel ; baseline de captures revue en PR ; données déterministes ; tests a11y dans le pipeline ; ne pas tester les widgets tiers ; ne pas tout faire en E2E.
- **Éthique produit** : ordre de priorité clarté > rapidité d’accomplissement > prévention d’erreur > familiarité > polish > flexibilité ; pas de dark patterns, pas de cancellation plus difficile que l’inscription.
- **Framework** : détecter et respecter la stack existante ; choix explicite de l’utilisateur ensuite ; défauts seulement pour un projet neuf ; container queries ; ne pas amputer les fonctionnalités en mobile.

## Limites, risques, licence, maintenance

- **Licence** : ce n’est **pas** du MIT. Le fichier `LICENSE` est une licence maison « better-web-ui License », basée sur MIT mais avec des conditions de **source disponible obligatoire**, de **partage sous la même licence** et d’**interdiction de revente en produit propriétaire**. GitHub la classe `NOASSERTION` ; `package.json` utilise `LicenseRef-better-web-ui`. La redistribution d’une version modifiée exige de publier le code source complet sous la même licence. Ne pas décrire ce dépôt comme MIT.
- **Incohérence de licence** : `skills/frontend-design/SKILL.md` déclare `license: Apache 2.0` (lignée Anthropic) alors que le dépôt applique sa licence custom. Le `NOTICE.md` reconnaît la lignée Apache-2.0 d’Anthropic, mais la combinaison avec des restrictions supplémentaires n’est pas clarifiée. Traiter ce point comme un risque juridique non résolu ; ne copier aucun texte/code sans avis.
- **Maintenance** : mode maintenance annoncé ; dernier commit de `main` en mai 2026 ; 0 issue ouverte ; 73 étoiles. Le développement actif est ailleurs. Risque de dérive et de liens morts à moyen terme.
- **Pas de capacité exécutable** : les validateurs vérifient la structure (noms, descriptions, liens, wrappers), pas la qualité des interfaces. `audit` et `a11y` décrivent des outils externes (axe, WAVE, Pa11y) sans les fournir. Les tests de rendu, de régression visuelle et d’a11y ne sont pas dans le dépôt.
- **Duplication** : 7 arbres de wrappers générés (33 × 7 fichiers) ; le validateur protège contre la dérive, mais toute contribution doit passer par `skills/` et régénérer. La CI est statique et rapide.
- **Sécurité** : pas de code runtime, pas de réseau, pas d’installation de paquets par les skills. Le dépôt utilise Node 24.14.1 et des devDependencies (`oxlint`, `yaml`) pour la validation. Le risque principal est juridique et de maintenance, pas technique.

## Verdict d'intégration

**REJETER** comme dépendance ou base de vendorisation.

Le dépôt ne fournit aucune capacité exécutable vérifiable (pas de navigateur, pas de tests de rendu, pas de lint a11y), il est en maintenance, et sa licence custom non-SPDX avec copyleft/no-resale — aggravée par une incohérence Apache-2.0 dans un frontmatter — interdit une réutilisation confortable. **Ne copier ni texte ni code.** Seules des idées génériques et non protégeables (contexte projet explicite, cinq directions réellement distinctes, hiérarchie en niveaux de gris, audit noté P0–P3, ordre éthique clarté > polish) peuvent inspirer une réécriture indépendante, sans reproduire la formulation ni les fichiers.
