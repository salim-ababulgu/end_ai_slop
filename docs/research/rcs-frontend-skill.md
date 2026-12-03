# RitvikChunamari/rcs-frontend-skill — dossier d'audit

## Identité et métadonnées

| Champ | Valeur vérifiée |
|---|---|
| URL | https://github.com/RitvikChunamari/rcs-frontend-skill |
| Branche par défaut | `main` |
| Dernier commit (`main`) | `18663cfff2564a306431663e7c4d151400b104bb` |
| Date du commit | 2026-11-17T23:48:25Z (signature `verified: false`) |
| `pushed_at` | 2026-11-17T23:48:26Z |
| Taille API | 158 Ko |
| Archivé | non |
| Licence SPDX | **MIT** (`license.key=mit`) — fichier `LICENSE` présent, 1 089 o, « Copyright (c) 2026 RC's Frontend Skill contributors » |
| Étoiles / forks / issues | 2 / 0 / 0 (au 2026-12-03) |
| Créé le | 2026-10-27T23:48:23Z |
| Langage principal | Python (les scripts) |
| Version skill | frontmatter `name: rcs-frontend`, sans champ `version` |
| Description | « Open-source frontend design skill for Claude Code, Codex, Cursor, and AI coding agents — UI/UX, motion, 3D, accessibility, and production QA. » |
| Site | https://ritvikchunamari.github.io/rcs-frontend-site/ |

Licence **sans ambiguïté** : MIT, un fichier unique à la racine, cohérent avec le README et avec `CONTRIBUTING.md`. Réutilisation et modification autorisées, y compris commerciales, sous réserve de conserver l'avis de copyright et la permission.

## Arborescence résumée

61 fichiers dans `git/trees/main?recursive=1`, non tronquée.

- Racine : `SKILL.md` (19 910 o — orchestrateur), `README.md` (14 009 o), `LICENSE`, `AGENTS.md` (504 o), `CHANGELOG.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `.gitignore`.
- `references/` — **28 fichiers**, ≈ 150 Ko cumulés. Trois familles :
  - direction et style : `adaptive-direction.md`, `art-direction.md`, `style-atlas.md` (16 351 o), `style-composition.md` (9 485 o), `premium-creative-direction.md`, `typography-and-composition.md`, `design-systems.md`, `design-system-architecture.md` ;
  - exécution : `frontend-engineering.md`, `backend-integration.md`, `motion.md`, `motion-graphics.md`, `3d-and-graphics.md`, `creative-tech-production.md`, `api-and-state-resilience.md`, `interaction-architecture.md`, `ux-and-content.md` ;
  - recherche et qualité : `reference-research.md`, `comparison-protocol.md`, `critique-and-refinement.md`, `design-and-test-development.md`, `testing-and-quality.md`, `premium-qa-gates.md`, `scorecard.md`, `design-discipline.md`, `field-recipes.md`, `portability.md`, `resource-registry.md`.
- `assets/` — 9 fichiers : 4 gabarits (`creative-direction-brief.md`, `reference-teardown.md`, `interaction-contract.md`, `quality-report.md`), 4 exemples (`direction-scenarios.md`, `quality-evidence.example.json`, `registration-ident.html`, `visual-qa.spec.ts`), `assets/AGENTS.md` (adaptateur pour harnais qui ne lisent que `AGENTS.md`).
- `scripts/` — 8 fichiers : 3 outils (`inspect_project.py` 6 354 o, `design_consistency_audit.py` 4 398 o, `quality_gate.py` 3 820 o), 1 validateur (`validate_skill.py` 2 344 o) et **4 fichiers de tests** (`test_inspect_project.py`, `test_premium_tools.py`, `test_quality_contract.py`, `test_style_atlas.py`).
- `agents/openai.yaml` (373 o) — métadonnées d'interface ChatGPT.
- `.github/` — `workflows/validate-skill.yml` + 4 gabarits d'issue + gabarit de PR.

## Fichiers réellement inspectés

Contenu récupéré via `raw.githubusercontent.com/RitvikChunamari/rcs-frontend-skill/main/…` :

| Fichier | Taille | Profondeur |
|---|---|---|
| `LICENSE` | 1 089 o | intégral |
| `README.md` | 13 922 o | intégral |
| `SKILL.md` | 19 888 o | intégral |
| `references/adaptive-direction.md` | 6 449 o | ~80 % (les 5 200 premiers octets) |
| `references/critique-and-refinement.md` | 3 999 o | intégral |
| `references/comparison-protocol.md` | 1 349 o | intégral |
| `references/scorecard.md` | 2 867 o | intégral |
| `references/premium-qa-gates.md` | 4 150 o | intégral |
| `references/reference-research.md` | 4 675 o | intégral |
| `scripts/inspect_project.py` | 6 354 o | intégral |
| `scripts/quality_gate.py` | 3 820 o | intégral |
| `scripts/validate_skill.py` | 2 344 o | intégral |
| `scripts/test_quality_contract.py` | 2 769 o | intégral |
| `assets/templates/interaction-contract.md` | 647 o | intégral |
| `.github/workflows/validate-skill.yml` | 587 o | intégral |

**15 fichiers lus (14 intégralement, 1 à 80 %), arborescence complète des 61 fichiers, aucune ressource inaccessible.** Les 13 autres `references/*.md` et les 3 autres fichiers de tests n'ont **pas** été ouverts : leurs noms, tailles et la table de routage du `SKILL.md` sont connus, leur contenu n'est pas certifié ici.

## Ce que c'est réellement

Un **skill d'orchestration pour agent** (format Agent Skills) qui encadre une chaîne complète « recherche → direction artistique → implémentation → critique du rendu → preuve de QA », accompagné de trois petits outils Python sans dépendances et de gabarits documentaires.

Ce n'est **pas** un framework, ni un serveur, ni une bibliothèque de composants. C'est un paquet d'instructions + checklists + gabarits + scripts de contrôle. Le dépôt le dit lui-même explicitement à plusieurs endroits : « The skill does not execute tests or validate a website by itself », « A portable skill is a reusable instruction package, not a universal installed runtime ».

## Capacités démontrées vs promises vs absentes

**Démontré (exécutable, testé) :**
- `scripts/quality_gate.py` : vérificateur de complétude de preuves. Il exige 7 gates de base (`preservation`, `visual`, `functionality`, `backend`, `accessibility`, `performance`, `responsiveness`), accepte 5 statuts (`pass`, `fail`, `warning`, `not_run`, `not_applicable`), et applique trois règles décisives : un `pass` **sans preuve textuelle non vide est rétrogradé en `not_run`** ; un `not_applicable` **sans `reason` est rétrogradé en `not_run`** ; les gates déclarés dans `required_gates` ne peuvent pas disparaître du rapport. Codes de sortie : `1` = BLOCKED, `2` = NOT VERIFIED / warnings, `0` = tout passe. Le disclaimer est imprimé dans le rapport : « Evidence is user-supplied. Tool verifies completeness, not whether test claims are true. »
- `scripts/inspect_project.py` : inventaire **en lecture seule** d'un projet frontend. Il ignore `.env`/secrets, saute `node_modules`, `.next`, `dist`, `coverage`, les symlinks, les fichiers > 256 Ko, plafonne à 5 000 fichiers, détecte les bibliothèques via `package.json` (React, Next, Vue, Svelte, Astro, Tailwind, Playwright, axe, GSAP, Lenis, Three, R3F, Radix, TanStack, Zod, Vitest, Cypress…), relève les lockfiles et des indices par mots-clés (routes, motion, WebGL, `prefers-reduced-motion`, états d'erreur). Il **imprime ses propres limites** dans la sortie (heuristique, pas de vérification runtime, pas de sécurité).
- `scripts/validate_skill.py` : auto-cohérence du paquet — fichiers requis présents, frontmatter YAML, `name: rcs-frontend`, liens locaux non cassés dans tous les `.md`, absence de placeholder `npx skills add OWNER/`.
- **4 fichiers de tests unitaires** (`unittest`), dont `test_quality_contract.py` qui vérifie précisément les règles ci-dessus : un test `unit_tests` en échec bloque un rapport par ailleurs complet ; un gate planifié disparu devient `not_run` ; un site statique peut justifier `backend: not_applicable` ; une raison d'inapplicabilité vide redevient `not_run` ; un `pass` avec preuve blanche redevient `not_run` ; des noms de gates malformés lèvent `ValueError`.
- **CI réelle** (`.github/workflows/validate-skill.yml`) : Python 3.12, `validate_skill.py`, `unittest discover`, `compileall`, `permissions: contents: read` (principe du moindre privilège respecté).
- Gabarits opérationnels : `interaction-contract.md` fournit une table d'états (état courant / événement / état suivant / retour UI+a11y / effet backend / erreur-rollback) **et** des tests d'acceptation Given/When/Then (chemin heureux, erreur/refus, répétition rapide/retour/annulation, clavier, tactile, reduced-motion/no-WebGL).

**Promis par la documentation (non vérifiable ici) :**
- « 12 directions » de style : `references/style-atlas.md` existe (16 Ko) et la table de routage le confirme, mais je ne l'ai pas lu ; le contenu réel des 12 fiches n'est pas certifié.
- Cibles WCAG 2.2 AA et Core Web Vitals p75 (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1) : présentées comme **cibles**, jamais comme résultats. C'est la formulation honnête.
- « CI runs these checks » : vérifié pour le dépôt lui-même, pas pour un site tiers.
- **Je n'ai pas exécuté** les scripts ni la suite `unittest` (contrainte : aucune installation, aucun environnement Python autorisé). Les tests sont lus, pas exécutés. C'est une différence à garder en tête.

**Absent :**
- Aucune automatisation visuelle : pas de capture d'écran, pas de Playwright embarqué, pas de serveur, pas de CDP. `quality_gate.py` ne mesure rien, il agrège des preuves fournies par l'agent.
- Aucune vérification a11y automatisée (pas d'axe-core) : la checklist est manuelle.
- Aucun benchmark embarqué — et le dépôt l'assume : « No controlled benchmark results are bundled yet. Never present illustrative examples as measured evidence. »
- Pas de mesure de performance, pas de budget de bundle, pas de test responsive automatisé (les viewports 320/375/768/1024/1440+ sont une **consigne de revue**, pas un test).
- Pas de dépendance externe : tout est stdlib, ce qui est un choix de portabilité, pas une capacité d'analyse.

## Méthodes exploitables (résumé original)

1. **Contrat d'évidence anti-fabrication.** Trois états seulement sont recevables : `pass` avec preuve, `not_applicable` avec raison circonstanciée, sinon `not_run`. Le `fail` bloque, `not_run` interdit de dire « terminé ». C'est la meilleure pièce du dépôt : elle rend la triche documentaire coûteuse.
2. **Contrat d'interaction avant le code.** Une table d'états + des tests Given/When/Then par interaction, y compris répétition rapide, annulation, retour arrière, clavier, tactile, reduced-motion. À remplir *avant* d'implémenter, puis à rejouer après.
3. **Direction adaptative en trois régimes.** (a) l'utilisateur impose → suivre, y compris ses exclusions ; (b) combinaison → attribuer un **rôle** à chaque influence (grille, typo, image, motion) avant d'emprunter, une dominante + une support par défaut ; (c) contexte seul → préserver un système existant pour un ajout, inférer pour un nouveau projet et **énoncer la raison + une alternative rejetée**. Six facteurs de preuve à documenter avant le « look » : activité primaire et fréquence, audience et contexte de lecture, contenu et actifs réellement disponibles, plateforme et besoins d'assistance, marque/système existant, budget device/maintenance. Règle utile : ne jamais déduire une personnalité, une palette ou des capacités des mots « AI », « finance » ou « luxe ».
4. **Protocole de démontage de référence en 6 étapes** : capturer des preuves (accueil, navigation, une page interne, mobile, un parcours complet) ; relever l'anatomie visuelle (proportions du hero, grilles/gouttières, échelle et interlignage, contraste, espace négatif, recadrages, transitions) ; relever le comportement par phase (déclencheur, délai/durée, easing estimé, transformations, chevauchement, scrub, seuils, sortie, reduced-motion, clavier) ; formuler la technique **en hypothèse** si la source n'est pas accessible ; inspecter la qualité réelle (a11y, coût GPU, pièges de scroll, CLS) ; extraire une règle transférable dans une matrice puis inventer une exécution originale. Filtre d'originalité : **trois différences intentionnelles** minimum par rapport à une source.
5. **Grille de notation pondérée 0-5 avec veto fonctionnel.** 9 dimensions (distinctivité 18, hiérarchie 14, UX 15, motion 12, responsive 10, qualité frontend 10, intégration backend 9, a11y 7, performance 5), plus une règle de release : jamais « terminé » avec un parcours critique cassé, une régression a11y majeure ou une erreur API silencieuse, quel que soit le score ; toute dimension < 3 exige une remédiation avant d'ajouter du décor.
6. **Gates de release P0→P5** avec la distinction **blocker vs warning** et l'interdiction explicite de reclasser un blocker en warning pour gonfler le score. P3 rappelle un point souvent faux : WCAG 2.2 n'impose pas 44 px de cible partout, il faut appliquer le critère et ses exceptions ; et le contraste se vérifie sur le fond **réellement composité** (verre, aurora, vidéo).
7. **Critique du rendu en deux passes** avec une fiche de constat à 6 champs (localisation/état, observation, attendu, impact/priorité, réparation bornée, vérification), plafonnée à 5 priorités par passe, et clôture explicite (`resolved` / `partially resolved` / `deferred` / `unverified`). Règle saine : une préférence stylistique n'est pas un défaut si son impact pratique ne peut pas être expliqué.
8. **Protocole de comparaison de skills** (pour évaluer un skill, pas un site) : figer commit de départ, brief, assets, versions, modèle, réglages, budget ; sessions indépendantes ; désactiver les autres skills de design dans les deux bras ; ne jamais souffler la sortie du baseline au traitement ; anonymiser pour les relecteurs ; conserver les échecs ; ne pas conclure à une supériorité générale depuis une démo.

## Limites et risques

- **Bus factor 1.** 2 étoiles, 0 fork, 0 issue, un seul auteur, commit non signé, publié il y a un mois. Le code est propre mais sans communauté de relecture.
- **Le dépôt ne mesure rien.** Toute la valeur dépend des outils de l'agent hôte (navigateur, Playwright, axe) et de son honnêteté. `design_consistency_audit.py` est heuristique et le dit ; `quality_gate.py` valide la **complétude** d'un rapport, pas sa véracité.
- **Volume de contexte.** 28 références ≈ 150 Ko ; `SKILL.md` fait 20 Ko. La table de routage atténue le problème (lecture à la demande), mais un agent peu discipliné peut charger large et noyer le contexte.
- **Surface de conseil non vérifiée.** Beaucoup d'affirmations techniques pointues (typographie optique, budget GPU, GSAP/Lenis/Three) sont des recommandations, pas des résultats mesurés dans ce dépôt. Plusieurs liens externes dans `resource-registry.md` peuvent pourrir (non inspecté).
- **Pas de garde-fou d'exécution.** Rien n'empêche l'agent d'écrire `pass` avec une preuve bidon (« looks good ») : le script exige une chaîne non vide, pas une preuve authentique. La valeur réelle vient de la checklist de gates, pas du script.
- **Aucun test exécuté de mon côté**, donc pas de preuve que les 4 fichiers de test passent aujourd'hui.

## Verdict d'intégration

**À adapter pour les méthodes + à vendoriser pour les petits outils (licence MIT, donc autorisé).**

- **À vendoriser tel quel (avec `LICENSE` et attribution) :** `scripts/quality_gate.py` + son gabarit `assets/templates/quality-report.md` + `scripts/test_quality_contract.py`, et `scripts/inspect_project.py`. Ce sont trois fichiers stdlib, sans dépendance, sans réseau, à surface de sécurité quasi nulle, dont le comportement est directement lisible et testable. C'est le meilleur rapport valeur/risque de tout le lot.
- **À adapter (réécriture, pas copie) :** la table de routage du `SKILL.md`, la fiche de constat à 6 champs, la grille 0-5 avec veto, les gates P0-P5, le protocole de démontage de référence, le contrat d'interaction. Ce sont des **procédures** ; on les reformule, on ne récupère pas 150 Ko de prose.
- **Ce qu'il faut ignorer :** les 12 styles du `style-atlas` comme « menu ». Le dépôt lui-même prévient que c'est un vocabulaire, pas une liste fermée — et c'est précisément le genre de catalogue qui pousse un agent vers des presets génériques.
- **Ne pas installer le dépôt entier** : aucun intérêt, il n'apporte aucun runtime. Le `npx skills add` ajouterait 61 fichiers dont on n'utiliserait que 3 scripts et 4 gabarits.
