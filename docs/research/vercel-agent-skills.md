# vercel-labs/agent-skills — dossier d'audit

## Identité et métadonnées

| Champ | Valeur vérifiée |
|---|---|
| URL | https://github.com/vercel-labs/agent-skills |
| Branche par défaut | `main` |
| Dernier commit (`main`) | `5a37a6329fbad3666c3207392a6a7c0110e92efb` |
| Date du commit | 2026-11-20T19:19:46Z |
| `pushed_at` | 2026-11-20T19:20:13Z |
| Taille API | 11 799 Ko (≈ 11,5 Mo) |
| Archivé | non |
| Licence SPDX | **ABSENTE** — `license: null` dans l'API, aucun fichier `LICENSE` dans l'arbre |
| Étoiles / forks / issues | 35 383 / 3 089 / 207 (au 2026-12-03) |
| Langage principal | JavaScript |
| Description | « Vercel's official collection of agent skills » |
| Site | https://skills.sh/vercel-labs/agent-skills |

**Point juridique central.** Le `README.md` termine par une section « License / MIT », mais le dépôt ne contient **aucun fichier `LICENSE`** et l'API GitHub ne détecte **aucune licence** (`license: null`). Sur les 9 skills, seules 4 déclarent `license: MIT` dans le frontmatter de leur `SKILL.md` (`composition-patterns`, `react-best-practices`, `react-native-skills`, `react-view-transitions`) ; les 5 autres n'en déclarent aucune (`deploy-to-vercel`, `vercel-cli-with-tokens`, `vercel-optimize`, `web-design-guidelines`, `writing-guidelines`). Conclusion d'audit : **aucune garantie SPDX au niveau du dépôt, donc aucune autorisation de copie de texte ou de code depuis ce dépôt.** Une mention « MIT » dans un README n'est pas un identifiant SPDX ni un fichier de licence, et elle ne couvre pas l'intégralité des sous-dossiers de façon homogène.

## Arborescence résumée

479 entrées dans `git/trees/main?recursive=1`, non tronquée.

- `README.md` (7 273 o), `AGENTS.md` (3 355 o), `CLAUDE.md`, `package.json` (126 o), `skills.sh.json` (913 o), `package-lock.json`.
- `skills/` — 307 fichiers, 9 skills :
  - `web-design-guidelines/` (2 fichiers : `SKILL.md` + `references/command.md`), `writing-guidelines/` (1), `deploy-to-vercel/` (1), `vercel-cli-with-tokens/` (1) → skills « minces » ;
  - `composition-patterns/` (14 : 9 règles + `_sections.md` + `_template.md` + `AGENTS.md` + `README.md` + `metadata.json`) ;
  - `react-best-practices/` (76 : 8 catégories de règles, `metadata.json`, `AGENTS.md` compilé) ;
  - `react-native-skills/` (42), `react-view-transitions/` (9) ;
  - `vercel-optimize/` (156 : `lib/`, `lib/gates/` avec ~20 gates, `scripts/`, `references/playbooks`, `references/support-topics`) ;
  - 5 archives `.zip` pré-construites à côté des dossiers.
- `packages/` — 128 fichiers, 2 paquets : `react-best-practices-build` (compilateur de règles TypeScript : `build.ts`, `parser.ts`, `validate.ts`, `migrate.ts`, `extract-tests.ts`, `test-cases.json` 68 Ko) et `vercel-optimize-tests` (≈100 tests `node:test` + fixtures de sorties CLI réelles).
- `.github/workflows/` : `agent-skills-discovery.yml`, `react-best-practices-ci.yml`. `scripts/build-discovery-index.mjs`.

Aucun `LICENSE`, aucun `LICENSES/`, aucun en-tête SPDX détecté.

## Fichiers réellement inspectés

Contenu récupéré via `raw.githubusercontent.com/vercel-labs/agent-skills/main/…` :

| Fichier | Taille | Profondeur de lecture |
|---|---|---|
| `README.md` | 7 273 o | intégral |
| `AGENTS.md` | 3 355 o | intégral |
| `package.json` | 126 o | intégral |
| `skills.sh.json` | 913 o | intégral |
| `skills/web-design-guidelines/SKILL.md` | 2 077 o | intégral |
| `skills/web-design-guidelines/references/command.md` | 8 015 o | intégral |
| `skills/writing-guidelines/SKILL.md` | 1 233 o | intégral |
| `skills/composition-patterns/SKILL.md` | 2 882 o | intégral |
| `skills/composition-patterns/metadata.json` | 530 o | intégral |
| `skills/composition-patterns/rules/_template.md` | 329 o | intégral |
| `skills/composition-patterns/rules/architecture-avoid-boolean-props.md` | 2 267 o | intégral |
| `packages/react-best-practices-build/src/validate.ts` | 3 533 o | quasi intégral |

Plus : frontmatter des 9 `SKILL.md` (champ `name` / `license` uniquement), arborescence complète, métadonnées de `vercel-labs/web-interface-guidelines` (amont MIT) et arbre de ce dépôt amont (5 fichiers). **12 fichiers en lecture substantielle, 9 en-têtes de skills, 2 arborescences.**

## Ce que c'est réellement

Une **collection de skills au format Agent Skills**, publiée par Vercel Labs, distribuée via `npx skills add` et un index de découverte propre (`skills.sh`). Ce n'est pas un outil d'analyse de pages : c'est un ensemble de **checklists textuelles appliquées au code source**, plus un gros skill d'optimisation d'infrastructure Vercel.

Trois familles très différentes :

1. **Revue statique de code** (`web-design-guidelines`, `writing-guidelines`) : le skill lit des fichiers et rend des constats `fichier:ligne`. Aucun navigateur, aucune capture, aucun test exécuté.
2. **Règles d'ingénierie React** (`react-best-practices`, `composition-patterns`, `react-native-skills`, `react-view-transitions`) : une règle = un fichier Markdown, avec exemple incorrect / correct, priorité d'impact, et un compilateur TypeScript qui assemble et valide l'ensemble.
3. **Audit d'un déploiement Vercel** (`vercel-optimize`) : collecte de métriques, gates, citations, génération de rapport — le seul skill réellement « instrumenté » avec des scripts et une suite de tests.

## Capacités démontrées vs promises vs absentes

**Démontré (code, scripts, tests présents et lisibles) :**
- `packages/react-best-practices-build/src/validate.ts` impose par code : `title` non vide, `explanation` non vide, au moins un exemple de code, au moins un exemple « incorrect/wrong/bad » et un « correct/good/usage », et un `impact` appartenant à `CRITICAL|HIGH|MEDIUM-HIGH|MEDIUM|LOW-MEDIUM|LOW`. C'est une vraie contrainte machine sur la qualité des règles.
- 66 fichiers `.test.mjs` dans le dépôt, dont `vercel-optimize-tests` : `grade-and-verify.test.mjs` (51 Ko), `render-report.test.mjs` (56 Ko), `sanitizers.test.mjs`, `hallucination-probe.test.mjs`, `public-release-safety.test.mjs`, `voice-drift.test.mjs`, avec fixtures de sorties CLI réelles (`metrics-fdt-by-route.json`, 1,1 Mo, etc.). Le skill `vercel-optimize` est donc testé pour de vrai.
- `references/command.md` du skill `web-design-guidelines` est un **snapshot épinglé** : URL amont + commit `434b7f91364665f2f733b310ec54809bf8f37937` + empreinte `SHA-256 d246b026…0234`, avec une procédure de mise à jour explicite et la consigne « ne pas récupérer les règles depuis le réseau ». Bonne pratique anti-dérive.
- Le pattern « une règle = un fichier + exemple faux/vrai + frontmatter d'impact + table de priorité dans `SKILL.md` » est appliqué de façon cohérente sur 3 skills.

**Promis par la documentation :**
- « 100+ rules covering accessibility, performance, and UX » pour `web-design-guidelines` : comptage effectué sur le fichier livré, 104 puces au total — 90 règles réparties en 16 sections (Accessibility, Focus States, Forms, Animation, Typography, Content Handling, Images, Performance, Navigation & State, Touch & Interaction, Safe Areas & Layout, Dark Mode & Theming, Locale & i18n, Hydration Safety, Hover & Interactive States, Content & Copy) plus 14 anti-patterns. La promesse est tenue en volume, mais ce sont des règles **de code**, pas des mesures.
- « Audits your code » : oui, sur du code. Le README parle d'« UI » et d'« audit design » ; en pratique aucun skill ne regarde un rendu.
- `vercel-optimize` promet un rapport coût/performance classé ; le code (`lib/gates`, `citations.mjs`, `grade-recommendation.mjs`) est là.

**Absent :**
- Aucune analyse visuelle : pas de capture, pas de viewport, pas de comparaison de rendu, pas de jugement typographique sur l'écran réel.
- Aucune inspection de pages ni d'interactions (pas de Playwright, pas de CDP, pas de parcours utilisateur).
- Aucune direction artistique, aucune comparaison de références, aucun style guide créatif.
- Aucun test responsive automatisé : les règles *parlent* de `320px`, de focus, de `prefers-reduced-motion`, mais rien ne les vérifie.
- Aucun test a11y automatisé (pas d'axe, pas de Lighthouse) — seulement des règles à appliquer à la lecture.
- Pas de `LICENSE`.

## Méthodes exploitables (résumé original)

1. **Règle atomique + contre-exemple.** Une règle = un fichier court avec frontmatter (`impact`, `impactDescription`, `tags`), une explication du *pourquoi*, un extrait incorrect, un extrait correct, une référence. La table de priorité du `SKILL.md` sert d'index trié par impact décroissant. Le tout est vérifiable par un validateur.
2. **Sortie de revue en `fichier:ligne`, groupée par fichier, sans préambule**, avec `✓ pass` explicite quand un fichier est conforme. Format directement cliquable en éditeur, très bon marché en tokens.
3. **Snapshot épinglé plutôt que récupération réseau.** Pour une checklist qui vit ailleurs, embarquer la copie + commit + empreinte, et documenter la procédure de rafraîchissement. À l'inverse, `writing-guidelines` fait l'inverse (fetch à chaque revue depuis `raw.githubusercontent.com/vercel-labs/writing-guidelines/main/command.md`) : c'est le contre-exemple à ne pas suivre.
4. **Métriques d'abord, investigation ensuite.** `vercel-optimize` : collecter les métriques, laisser des *gates* désigner les routes suspectes, n'investiguer que ce que les métriques pointent, citer la preuve pour chaque recommandation, dédupliquer, puis noter l'impact. Transposable à un audit frontend (LCP/INP/CLS par route → seulement les routes signalées).
5. **Discipline de contexte.** `AGENTS.md` fixe la règle : `SKILL.md` < 500 lignes, références à un seul niveau de profondeur, scripts exécutés plutôt que code inline, JSON sur stdout et messages sur stderr. C'est un contrat de conception de skill réutilisable tel quel.

## Limites et risques

- **Licence : c'est le risque bloquant.** Pas de SPDX, pas de fichier. Toute copie de texte est interdite depuis ce dépôt. Nuance utile : le contenu de `web-design-guidelines/references/command.md` provient de `vercel-labs/web-interface-guidelines`, qui est **MIT** (vérifié : `license.key=mit`, 5 fichiers, `LICENSE` présent) — c'est de là qu'une réutilisation licite doit partir, pas du dépôt agrégateur.
- **Fausse impression de profondeur.** « audit design / review UX » suggère une analyse du rendu ; le skill ne voit que du JSX/CSS. Un agent peut donc déclarer une UI conforme sans jamais l'avoir ouverte.
- `writing-guidelines` dépend du réseau à chaque exécution (dérive silencieuse des règles, indisponibilité, surface d'injection via contenu distant).
- Aucun test de ces skills dans notre environnement : les tests du dépôt testent le dépôt (compilateur de règles, gates Vercel), pas la qualité d'une page.
- 207 issues ouvertes, dépôt très sollicité ; les skills « minces » (1 fichier) sont fragiles et peu outillés.

## Verdict d'intégration

**À adapter — structure uniquement. Copie de texte interdite depuis ce dépôt.**

- Ce qu'on reprend : le *schéma* (une règle par fichier, frontmatter d'impact, exemple faux/vrai, index priorisé, validateur qui refuse une règle sans contre-exemple, sortie `fichier:ligne`), et l'idée de snapshot épinglé avec empreinte.
- Ce qu'on ne reprend pas : les textes. Si l'on veut les ~100 règles UI, il faut les récupérer depuis l'amont **MIT** (`vercel-labs/web-interface-guidelines`) avec attribution, ou les réécrire.
- Ce dépôt n'apporte **rien** en analyse visuelle, inspection de pages, parcours utilisateurs ou direction artistique : il couvre uniquement les règles frontend côté code. Il est complémentaire d'un skill d'analyse de rendu, pas substitut.
