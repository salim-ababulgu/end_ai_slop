# Inventaire des sources

Audit mené le **3 décembre 2026** sur les dépôts officiels (API GitHub, `raw.githubusercontent.com`, README, LICENSE, fichiers de skills, scripts et tests). Les dossiers détaillés sont dans [`docs/research/`](research/).

## Règle d'intégration

Aucun dépôt externe n'est installé, copié ou vendorisé dans `plugin/`. Les skills de ce système sont des textes originaux. Les méthodes ont été étudiées, reformulées et réimplémentées ; les bibliothèques d'exécution sont des dépendances séparées.

Seuils appliqués :

- licence explicite ou SPDX vérifiable pour toute réutilisation de texte/code ;
- capacité démontrée par du code, des tests ou des artefacts, pas par un README ;
- taille et surface de sécurité proportionnées à la valeur ;
- pas d'intégration d'un dépôt entier quand quelques règles ou un petit outil suffisent.

## Synthèse

| # | Source | Commit | Licence | Verdict | Utilisation réelle |
|---|---|---|---|---|---|
| 1 | microsoft/playwright | `be480cb5` | Apache-2.0 | Intégrer comme instrument | `playwright-core` + Edge système |
| 2 | Leonxlnx/taste-skill | `952435f` | MIT | Adapter | Méthode de portes et classification |
| 3 | pbakaus/impeccable | `85c3eeb` | Apache-2.0 | Outil seulement | Grille notée et P0–P3 reformulés |
| 4 | nextlevelbuilder/ui-ux-pro-max-skill | `9ef93c0` | MIT | Adapter, ne pas vendoriser | Taxonomie et structure de tokens |
| 5 | aladicf/better-web-ui | `af21dcf` | NOASSERTION | Rejeter | Idées générales non copiées |
| 6 | vercel-labs/agent-skills | `5a37a63` | Aucune SPDX | Ne pas copier | Structure de règles ; amont MIT cité |
| 7 | RitvikChunamari/rcs-frontend-skill | `18663cf` | MIT | Adapter | Porte preuve/not_run, contrat d'interaction |
| 8 | morluto/rea | `4630d8a` | MIT (tiers séparés) | Outil seulement | Vocabulaire evidence/couverture/limites |
| 9 | goodnight000/api-anything | `5787947` | MIT | Outil seulement | Hors périmètre visuel |
| 10 | vercel-labs/web-interface-guidelines | `434b7f9` | MIT | Adapter | Grille de revue interface |
| 11 | anthropics/skills — frontend-design | `6e83444` | Apache-2.0 (dossier) | Adapter avec attribution | Taxonomie anti-slop, une seule audace |
| 12 | Gabriel-Dalton/digital-accessibility-skill | `8e40300` | MIT | Adapter | Format de constat WCAG 2.2 |
| 13 | dylantarre/design-system-skills | `45bddad` | MIT | Adapter | Architecture primitive → sémantique |
| 14 | mocasus/unprompted | `10cd954` | MIT | Pilote | Taxonomie et gate, non intégré |

## Les neuf sources demandées

### 1. Playwright — `microsoft/playwright`

- **Licence** : Apache-2.0. Version testée : `playwright-core` 1.65.2, commit `be480cb5`, 2026-12-01.
- **Ce que c'est** : moteur de navigateur pour tests et automatisation. Pas un skill de design.
- **Démontré** : captures, locators, snapshots ARIA, interactions, émulation viewport/thème/mouvement, comparaisons d'images ; API documentée et éprouvée.
- **Non démontré** : analyse sémantique des styles, jugement esthétique, audit WCAG complet, base de connaissances.
- **Décision** : intégré comme dépendance d'exécution (`playwright-core`), pas comme code copié. Lancement d'un Edge/Chrome système, sans téléchargement de binaires.
- **Limites** : un navigateur, un OS, une date ; les iframes cross-origin et canvas restent partiels ; les captures ne jugent pas la qualité.

### 2. Taste Skill — `Leonxlnx/taste-skill`

- **Licence** : MIT, commit `952435f`, 2026-11-26.
- **Ce que c'est** : skill de goût et de garde-fous pour pages web, avec scripts et tests, environ 103 Mo.
- **Démontré** : classification de type de site, plan écran par écran, contrôle multi-largeurs, porte de finition, copy-lint, provenance d'assets ; hook Stop et checker maison.
- **Promesses non vérifiées** : efficacité du scoring, généralité du hook.
- **Décision** : méthode adaptée (classification, plan, porte multi-largeurs, copy-lint). Aucun fichier vendorisé, aucun hook activé. Les photos et icônes du dépôt ont leurs propres licences, non couvertes par le MIT.
- **Utilisé dans** : `reference-forensics`, `visual-regression-lab`, `design-critique`, `content-and-microcopy`.

### 3. Impeccable — `pbakaus/impeccable`

- **Licence** : Apache-2.0, commit `85c3eeb`, 2026-12-03.
- **Ce que c'est** : détecteur de slop et revue de design, CLI, 62 règles, sortie SARIF, dépôt très volumineux.
- **Démontré** : règles déterministes, rapport structuré, intégration CI.
- **Décision** : **outil seulement**, non intégré. La grille 0–4 et les priorités P0–P3 ont été reformulées dans `design-critique`. Aucun code Rust copié.
- **Pourquoi pas vendorisé** : taille, surface d'installation, redondance avec la critique humaine et le gate.

### 4. UI/UX Pro Max — `nextlevelbuilder/ui-ux-pro-max-skill`

- **Licence** : MIT, commit `9ef93c0`, 2026-12-03.
- **Ce que c'est** : base de connaissances design (styles, produits, typographies, couleurs, guidelines, motion, icônes), scripts Python et templates.
- **Démontré** : CSV et scripts autonomes, provenance de données, licences de fontes, validation de comptes.
- **Limites** : incohérence de comptage sur 22/23 stacks ; data fraîche mais dépendante d'un dépôt unique.
- **Décision** : taxonomie et structure de tokens adaptées. **Aucune donnée vendorisée** : environ 9 Mo de CSV auraient dupliqué une base que le système ne sait pas encore maintenir.
- **Utilisé dans** : `visual-design-analysis`, `design-system-engineering`.

### 5. Better Web UI — `aladicf/better-web-ui`

- **Licence** : **pas de SPDX standard**. GitHub `NOASSERTION`, `package.json` `LicenseRef-better-web-ui`, licence maison avec source obligatoire, partage sous même licence et interdiction de revente. Incohérence : un frontmatter de skill déclare Apache-2.0.
- **Ce que c'est** : instructions de design, compatibilité multi-agents, maintenance annoncée, peu de contrôle exécutable.
- **Décision** : **rejeté**. Aucun texte ni code copié. Seules des idées très générales (contexte explicite, directions distinctes, hiérarchie en niveaux de gris) ont influencé la rédaction originale.
- **Pourquoi** : licence non exploitable confortablement, incohérence juridique, maintenance, absence de tests de rendu.

### 6. Vercel Agent Skills — `vercel-labs/agent-skills`

- **Licence** : **aucune licence SPDX**, aucun fichier `LICENSE`, API `license: null`. Le README revendique MIT, mais seuls 4 skills sur 9 déclarent une licence dans leur frontmatter.
- **Ce que c'est** : collection de skills, dont des règles d'interface.
- **Démontré** : règles de code, structure de référence, validateur ; pas de rendu, pas d'interaction, pas de test a11y/responsive.
- **Décision** : **aucune copie**. La structure « une règle = un fichier + exemple faux/vrai » a inspiré l'organisation, et la checklist UI vient de l'amont **MIT** `vercel-labs/web-interface-guidelines` (commit `434b7f9`), cité séparément.
- **Utilisé dans** : `design-critique`, `frontend-implementation` (thèmes, pas texte).

### 7. RCS Frontend Skill — `RitvikChunamari/rcs-frontend-skill`

- **Licence** : MIT, commit `18663cf`, 2026-11-17.
- **Ce que c'est** : orchestrateur frontend, 28 références, scripts `quality_gate.py`, `inspect_project.py`, tests `unittest`, CI.
- **Démontré** : porte de qualité où un `pass` sans preuve devient `not_run` ; rapport de qualité ; inspection projet en lecture seule qui imprime ses limites ; contrat d'interaction.
- **Limites** : bus factor 1, 2 étoiles, projet jeune.
- **Décision** : méthode adaptée ; **aucun fichier vendorisé**. `slop_gate` est une implémentation originale en JavaScript, pas une copie du script Python.
- **Utilisé dans** : `skill-integrity`, `ux-journey-forensics`, la porte `slop_gate`.

### 8. REA — `morluto/rea`

- **Licence** : MIT sur le code propre, mais dépôt multi-licences en pratique (`licenses/` contient GPL-3.0, LGPL-2.0, Apache-2.0, exceptions, licence Node) et 249 Mo / 10 776 fichiers.
- **Ce que c'est** : serveur MCP/CLI de rétro-ingénierie, avec un volet capture web via Playwright.
- **Démontré** : vocabulaire d'évidence structuré (identifiant stable, couverture, limites, inconnues), registre d'inconnues, comparaison de jeux de pages complets.
- **Décision** : **outil seulement**, non installé. Cinq idées de méthode reformulées : identifiant de preuve, couverture explicite, limites, inconnues résiduelles, « ressemblance ≠ causalité », « absence dans une preuve partielle ≠ absence ».
- **Utilisé dans** : `reference-forensics`, `design-knowledge-engine`, `cross-reference-synthesis`.

### 9. API Anything — `goodnight000/api-anything`

- **Licence** : MIT, commit `5787947`, 2026-11-29.
- **Ce que c'est** : outil d'apprentissage et de rejeu d'opérations de sites, avec 107 tests et CI durcie.
- **Démontré** : génération d'outils, tests, hygiène de secrets, matrix Node/Python.
- **Limites** : dépend des CGU des sites, cookies/authentification, aucun recouvrement avec l'audit visuel.
- **Décision** : **outil seulement**, non intégré. Seule l'idée d'étiqueter le coût et la limite de chaque repli a inspiré `skill-integrity`.

## Sources complémentaires

### 10. Web Interface Guidelines — `vercel-labs/web-interface-guidelines`

MIT, commit `434b7f9`, 2026-10-05. Checklist de revue d'interface (hiérarchie, formulaires, focus, labels, mouvement, contenu). Pas un outil automatique. Utilisée comme grille de revue dans `design-critique` et `frontend-implementation`.

### 11. Anthropic — skill `frontend-design`

Apache-2.0 au niveau du dossier du skill, commit `6e83444`, 2026-12-01 ; **aucune licence racine** dans le dépôt. Taxonomie anti-slop, plan tokens avant code, « une seule audace », revue contre le brief. Adaptée avec attribution dans `art-direction`, `design-critique` et `visual-design-analysis`. Aucun texte copié.

### 12. Digital Accessibility Skill — `Gabriel-Dalton/digital-accessibility-skill`

MIT, commit `8e40300`, 2026-09-15. Méthode WCAG 2.2 : chaque constat cite un critère, un niveau, les personnes affectées, une sévérité et un correctif ; distinction loi/norme/recommandation. Adaptée dans `ux-accessibility-audit`. Contenu juridique à revérifier avant publication.

### 13. Design System Skills — `dylantarre/design-system-skills`

MIT, commit `45bddad`, 2025-12-30. Architecture primitive → sémantique → composant, tokens, thèmes, accessibilité. Référence de conventions dans `design-system-engineering` ; dépôt figé depuis fin 2025.

### 14. Unprompted — `mocasus/unprompted`

MIT, commit `10cd954`, 2026-12-02. Suite anti-slop avec règles, archétypes, `DESIGN.md`, linter et gate. **Pilote seulement** : trop jeune, non testé hors fixtures. Seules la taxonomie et l'idée de gate ont influencé la rédaction.

## Sources examinées et rejetées

| Source | Raison |
|---|---|
| `Cornjebus/neo-user-journey` | Aucun fichier LICENSE, API `license: null` ; README revendique MIT. Aucun droit de réutilisation. |
| `obra/superpowers` | Méthodologie de développement généraliste, hors périmètre design ; non intégré. |
| Dépôts « awesome-* » et listes de liens | Pas de méthode opérationnelle, pas de tests, pas de licence exploitable pour un contenu original. |

## Ce qui reste incertain

- Aucun des dépôts externes n'a été installé ou exécuté ; seules leurs sources, scripts, tests et licences ont été inspectés. Les capacités « démontrées » le sont par lecture de code/tests, pas par exécution.
- Les dates et commits sont ceux de l'audit du 2026-12-03 ; les dépôts peuvent avoir changé depuis.
- Les licences de contenus tiers (photos, icônes, fontes) ne sont pas couvertes par la licence du dépôt qui les héberge.
- `anthropics/skills` n'a pas de licence racine : la licence Apache-2.0 a été vérifiée pour `frontend-design` uniquement.
- `vercel-labs/agent-skills` et `aladicf/better-web-ui` ne permettent pas une réutilisation confortable ; aucune de leurs expressions n'est reprise.
