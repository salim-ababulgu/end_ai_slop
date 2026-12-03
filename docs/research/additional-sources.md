# Sources additionnelles — audit de 6 dépôts

> Audit daté du **2026-12-03**. Recherche par `web_search` + vérification sur GitHub (API, raw, arbres Git), sans installation ni exécution. Les dates sont celles des commits lus via l'API GitHub ; les étoiles sont un signal, pas une preuve.

## 1. Méthode

**Requêtes utilisées** (extraits) : `web design critique skill github`, `interface guidelines agent skill`, `WCAG 2.2 accessibility audit claude skill`, `visual regression skill agent playwright`, `anti-slop design github skill`, `design tokens skill agent`, `UX journey skill claude`.

**Grille de sélection** :
1. Contenu **opérationnel** (règles, checklists, scripts, tests) et non liste de liens.
2. Licence explicite permettant la réutilisation.
3. Activité et taille du dépôt cohérentes avec la maintenance.
4. Pertinence directe pour au moins un axe : critique design, guidelines, WCAG 2.2, régression visuelle, anti-slop, design tokens, parcours UX.
5. Inspection effective des fichiers (README, licence, SKILL.md, scripts, tests) — pas d'acceptation sur la foi d'un README.

**Exclusions immédiates** : annuaires « awesome-* », listes de liens, dépôts sans fichier de licence, skills purement déclaratifs sans méthode.

## 2. Synthèse

| # | Source | Commit (branche `main`) | Date | Licence SPDX | Verdict |
|---|---|---|---|---|---|
| 1 | `vercel-labs/web-interface-guidelines` | `434b7f91364665f2f733b310ec54809bf8f37937` | 2026-10-05 | **MIT** | **Adopter** (checklist de revue) |
| 2 | `anthropics/skills` — skill `frontend-design` | `6e83444ffacecd38b93d1be8381967de84a427f6` | 2026-12-01 | **Apache-2.0** au niveau du skill ; **aucune licence racine** dans le dépôt | **Adopter avec attribution** |
| 3 | `Gabriel-Dalton/digital-accessibility-skill` | `8e403000b396d8e5a9784ae945fe9d1ac56ac365` | 2026-09-15 | **MIT** | **Adopter** (méthode WCAG 2.2) |
| 4 | `mocasus/unprompted` | `10cd9540403f389b618d216432f633f147726147` | 2026-12-02 | **MIT** | **Pilote seulement** |
| 5 | `dylantarre/design-system-skills` | `45bddad0fb1e3a0c3a05781324621d78bdacd3bc` | 2025-12-30 | **MIT** | **Adopter comme référence** (figé) |
| 6 | `Cornjebus/neo-user-journey` | `cd4e40d1e40cef2749bb46cdf05a9ec0c59eab7b` | 2025-12-14 | **Aucune** (`LICENSE` = 404 ; README revendique MIT) | **Rejeter pour intégration** |

**Meilleur trio pour démarrer** : #1 (règles vérifiables) + #2 (direction esthétique) + #3 (WCAG 2.2). #5 complète pour les tokens. #4 est le plus ambitieux mais le moins prouvé.

---

## 3. Dossiers

### 3.1 `vercel-labs/web-interface-guidelines`

| | |
|---|---|
| **URL** | https://github.com/vercel-labs/web-interface-guidelines |
| **Commit / date** | `434b7f91364665f2f733b310ec54809bf8f37937` — 2026-10-05T20:49:16Z |
| **Licence** | MIT (API + `LICENSE`) |
| **Signaux** | 1 322 étoiles, 89 forks, 118 Ko, dernier push 2026-10-05 |
| **Fichiers inspectés** | `README.md` (l'intégralité des règles), métadonnées API, licence |

**Ce que c'est.** Une liste vivante de règles d'interface, organisée en Interactions, Animations, Layout, Content, Forms, Performance, Design, plus une section « Vercel-specific » explicitement séparée. Le README **est** le contenu : une centaine de règles courtes, prescriptives, avec exemples et références (WAI-ARIA APG, WCAG 2.2, APCA, MDN).

**Démontré vs promis.**
- *Démontré* : des règles directement vérifiables — focus visible et non masqué, cible ≥ 24 px (44 px mobile), input ≥ 16 px sur mobile, `prefers-reduced-motion`, pas de `transition: all`, `tabular-nums`, rayons imbriqués, contraste minimum, états hover/active/focus plus contrastés, `color-scheme`, quotes typographiques, `translate="no"` sur les marques.
- *Promis* : rien de plus que la liste ; pas de script, pas de test, pas de score. Le skill de revue est distribué **ailleurs** (`vercel-labs/agent-skills`, skill `web-design-guidelines`) ; ce dépôt ne contient pas le SKILL.md.
- *Limite* : c'est une checklist humaine, pas un linter ; l'application dépend de la rigueur de l'agent.

**Transposable.** La structure en catégories et le ton impératif ; la séparation **universel vs spécifique à la marque** (la section Vercel est un bon modèle de « brand overlay ») ; une vingtaine de règles à citer telles quelles dans un rubric de revue (focus, cibles, mouvement réduit, états, contraste, typographie).

**Verdict : adopter.** Meilleur rapport signal/bruit de la sélection. À utiliser comme **grille de revue**, pas comme outil automatique. Licence MIT → réutilisation possible avec attribution.

---

### 3.2 `anthropics/skills` — skill `frontend-design`

| | |
|---|---|
| **URL** | https://github.com/anthropics/skills/tree/main/skills/frontend-design |
| **Commit / date** | `6e83444ffacecd38b93d1be8381967de84a427f6` — 2026-12-01T23:11:23Z |
| **Licence** | `skills/frontend-design/LICENSE.txt` = **Apache-2.0** ; l'API GitHub renvoie `license: null` pour le dépôt (pas de licence racine) |
| **Signaux** | 203 809 étoiles, dépôt très actif, 6,1 Mo |
| **Fichiers inspectés** | `README.md`, `skills/frontend-design/SKILL.md`, `LICENSE.txt`, métadonnées API |

**Ce que c'est.** Un skill officiel Anthropic qui cadre la **direction artistique** : se comporter en « design lead », ancrer les choix dans le sujet (industrie, matériaux, vernacular), construire une identité distincte plutôt que le template par défaut.

**Démontré vs promis.**
- *Démontré* : une méthode complète et concrète.
  - **Liste de « tells »** de l'IA : crème `#F4F1EA` + serif + terracotta `#D97757` ; noir + accent acide ; broadsheet à filets ; kit SaaS de cartes identiques ; chrome de template (eyebrow capitales, `A · B · C`, tiret cadratin, `→`).
  - **Processus en deux passes** : plan compact (4–6 couleurs nommées, rôles typo, wireframe ASCII, principes) → **revue du plan contre le brief** → seulement ensuite le code.
  - **Auto-critique** : « une seule audace », retirer un accessoire, capturer des screenshots si l'environnement le permet.
  - **Écriture** : verbes actifs, CTA nommant l'action, erreurs qui disent quoi faire, pas de ton publicitaire.
- *Promis* : « distinctive, intentional » ; c'est un guide de génération, **pas une validation**. Aucun script, aucun test, aucune mesure de « non-généricité ».
- *Limite* : dépend du modèle et du brief ; peut produire l'inverse (originalité gratuite) si mal appliqué.

**Transposable.** La liste des tells comme **rubrique négative** ; le plan tokens avant code ; la revue du plan contre le brief ; la contrainte « une seule audace » ; les principes de copy. Le texte est sous Apache-2.0 au niveau du skill → réutilisation avec attribution et conservation de la licence ; vérifier chaque dossier du dépôt (la licence racine n'existe pas).

**Verdict : adopter avec attribution.** C'est la meilleure source trouvée pour l'anti-« AI slop » **esthétique** (par opposition aux règles d'interface de #1).

---

### 3.3 `Gabriel-Dalton/digital-accessibility-skill`

| | |
|---|---|
| **URL** | https://github.com/Gabriel-Dalton/digital-accessibility-skill |
| **Commit / date** | `8e403000b396d8e5a9784ae945fe9d1ac56ac365` — 2026-09-15T07:47:53Z |
| **Licence** | MIT |
| **Signaux** | 0 étoile, 0 fork, 108 Ko, dernier push 2026-09-15 (bus factor 1) |
| **Fichiers inspectés** | `README.md`, `digital-accessibility/SKILL.md`, arborescence, `tests/test_skill.py` (référencé), métadonnées API |

**Ce que c'est.** Un skill d'audit, de correction, de construction et de documentation de l'accessibilité web contre **WCAG 2.2** et les lois qui y renvoient (ADA, Section 508, AODA, Accessible Canada Act, EAA/EN 301 549, UK PSBAR).

**Démontré vs promis.**
- *Démontré* : une discipline rare et exploitable.
  - **Règle 1** : chaque constat cite un critère WCAG 2.2 par numéro, nom et niveau ; sans critère, c'est une recommandation d'usage, pas un échec de conformité.
  - **Séparation loi / norme / guide** : ne jamais dire « WCAG 2.2 est exigé par la loi » sans dire quelle loi et où.
  - **Table datée** : ADA Title II (échéances 2027/2028 après la règle intérimaire d'avril 2026), Section 508 encore WCAG 2.0 AA, AODA 2.0, ACA (2027/2028), EAA (EN 301 549 v3.2.1, WCAG 2.1 AA), UK PSBAR (2.2 AA).
  - **Audit en 4 principes** avec critères précis (1.4.3, 2.4.11, 2.5.8, 3.3.7, 3.3.8, 4.1.2, 4.1.3…), format de rapport (quoi / critère / qui est affecté / correctif / sévérité), workflow de génération, pile de test (axe, clavier, lecteur d'écran, zoom/reflow, contraste), couverture (30–40 % des critères, 57 % des problèmes par volume), documentation VPAT 2.5Rev et déclarations.
  - **Tests** : le README documente `python tests/test_skill.py` (frontmatter, liens, critères WCAG 2.2 A/AA réels, taille du SKILL.md, date sur les affirmations juridiques) — **non exécuté ici**.
- *Promis* : « every legal claim dated and sourced » — la méthode est là ; **je n'ai pas vérifié indépendamment les affirmations juridiques** (sources primaires citées, non consultées).
- *Limite* : 0 étoile, un seul mainteneur, contenu juridique périssable ; à revérifier avant usage réel.

**Transposable.** Le format de constat (critère + niveau + qui + correctif + sévérité), la distinction loi/norme, la checklist 2.2, la pile de tests manuels, les modèles de documentation. MIT → réutilisation possible.

**Verdict : adopter** comme **méthode d'audit WCAG 2.2**, avec une revue de fraîcheur juridique avant toute publication.

---

### 3.4 `mocasus/unprompted`

| | |
|---|---|
| **URL** | https://github.com/mocasus/unprompted |
| **Commit / date** | `10cd9540403f389b618d216432f633f147726147` — 2026-12-02T15:58:15Z |
| **Licence** | MIT |
| **Signaux** | 536 étoiles, 7 forks, **dépôt créé le 2026-11-29** (4 jours avant l'audit), 40,4 Mo (assets), Node ≥ 20 |
| **Fichiers inspectés** | `README.md`, `package.json`, `skills/unprompted/SKILL.md` (40 règles), `test/run-tests.mjs` (13 blocs de test), arborescence |

**Ce que c'est.** Une « suite anti-slop » pour agents : 40 règles (`U-01`…`U-40`) en 3 niveaux, 6 archétypes visuels (`atelier`, `ledger`, `press`, `instrument`, `nordic`, `brutalist`), un fichier `DESIGN.md` comme source de direction, des exporteurs Tailwind v4 / shadcn, un linter 25 règles `slop-audit`, un auto-fixer, un solveur de contraste, un serveur MCP 5 outils, une GitHub Action et un hook pre-commit.

**Démontré vs promis.**
- *Démontré* (lecture, pas exécution) : le code existe et les tests importent réellement les modules — `auditFileContent`, `fixFileContent`, `evaluatePair`, `validateDesignMd`, `processJsonRpcMessage`, l'installeur. Les tests vérifient que 25 IDs `SLOP-*` se déclenchent sur un fixture « bad AI slop », que le fixer nettoie 6 catégories, que les 6 archétypes produisent du CSS Tailwind/shadcn, que le contraste AA passe sur `tokens.css`, et qu'un aller-retour JSON-RPC MCP fonctionne. 13 blocs, ~350 lignes.
- *Promis* : « WCAG-verified archetypes », score 100/100 sur sa propre doc, « 40 règles » ; **aucune exécution indépendante** n'a été faite (contrainte : pas d'installation). Les tests sont **auto-référentiels** (fixtures conçues pour passer) et ne prouvent pas la qualité du rendu.
- *Signaux négatifs* : dépôt de 4 jours, 536 étoiles très vite (vélocité anormale, non concluante), 40 Mo d'assets, README très marketing. Le linter n'a pas été lu ligne à ligne : on ne sait pas s'il fait de l'analyse AST ou du regex.
- *Limite* : prétend « zéro dépendance » (vérifié : aucune section `dependencies`), mais rien ne garantit la robustesse hors des fixtures.

**Transposable.** La **taxonomie** des règles (couleur, visuel, layout, typo, motion, copy, a11y, mobile, code, SVG) ; le **format de gate** de livraison (Direction / Tier 1 / Tier 2 / Audit / Verdict) ; la résolution `DESIGN.md` avant palette ; l'idée d'un solveur de contraste qui préserve la teinte ; les jeux de tokens d'archétypes. MIT → réutilisation possible avec attribution.

**Verdict : pilote seulement.** À tester dans un bac à sable avant toute dépendance ; ne pas citer comme preuve de qualité. C'est la source la plus proche de « anti-slop + tokens + vérification », mais la plus jeune.

---

### 3.5 `dylantarre/design-system-skills`

| | |
|---|---|
| **URL** | https://github.com/dylantarre/design-system-skills |
| **Commit / date** | `45bddad0fb1e3a0c3a05781324621d78bdacd3bc` — 2025-12-30T09:44:30Z |
| **Licence** | MIT (`LICENSE`, 1 068 o) |
| **Signaux** | 56 étoiles, 4 forks, 166 Ko, dernier push 2025-12-30 (**≈ 11 mois sans activité**) |
| **Fichiers inspectés** | `README.md`, arbre Git complet, `skills/tokens/color-scale/SKILL.md`, tailles des `algorithm.ts` |

**Ce que c'est.** 29 dossiers de skills pour design systems : tokens (couleur, espacement, typo, ombre, rayon, breakpoints, motion, z-index, structure primitive/sémantique/composant, typo fluide), frameworks (React, Vue, Svelte, Angular), outils (Figma, Storybook, Framer, Style Dictionary), accessibilité (contraste, focus, ARIA), patterns (dark mode, composants composés, icônes, layout, animation).

**Démontré vs promis.**
- *Démontré* : instructions concrètes et **algorithmes TypeScript** réels pour les tokens — `color-scale/algorithm.ts` (7,2 Ko), `spacing-scale/algorithm.ts` (3,6 Ko), `type-scale/algorithm.ts` (4,8 Ko). La fiche `color-scale` décrit une échelle **11 pas (50–950)** en OKLCH, avec L fixés, réduction de chroma aux extrêmes, neutres et sémantiques harmonisées, et trois formats de sortie (CSS, Tailwind, JSON).
- *Promis* : « perceptually uniform » ; la table de L est **statique** et rien ne prouve un gamut-mapping correct — à tester avant de faire confiance aux couleurs produites. Aucun test automatisé, aucun `package.json` de validation.
- *Limite* : dépôt figé depuis fin 2025 ; les versions de Tailwind/React citées peuvent avoir bougé.

**Transposable.** L'architecture **primitive → sémantique → composant** ; l'échelle 11 pas ; la séparation token / composant / outil ; les formats de sortie ; la fiche `design-tokens-structure` (15,4 Ko) comme référence de conventions.

**Verdict : adopter comme référence de conventions tokens**, pas comme bibliothèque à installer telle quelle. MIT → réutilisation avec attribution ; revérifier les algos avant usage.

---

### 3.6 `Cornjebus/neo-user-journey` — rejeté

| | |
|---|---|
| **URL** | https://github.com/Cornjebus/neo-user-journey |
| **Commit / date** | `cd4e40d1e40cef2749bb46cdf05a9ec0c59eab7b` — 2025-12-14T15:01:46Z |
| **Licence** | **Aucune** : `LICENSE` renvoie 404, l'API GitHub renvoie `license: null` ; le README affirme « MIT » sans fichier |
| **Signaux** | 23 étoiles, 46 Ko, dernier push 2025-12-14, 0 fork |
| **Fichiers inspectés** | `README.md`, `SKILL.md`, arbre Git complet (4 specs Playwright, 7 références, 1 script Python, 1 JSON) |

**Ce que c'est.** Un skill « agence UX » : parcours utilisateurs (actions, touchpoints, émotions, points de douleur, opportunités), tests Playwright (happy path, walkthrough cognitif, audit accessibilité, utilisateurs synthétiques), critique design (heuristiques de Nielsen, charge cognitive, Fitts), 7 personas, bibliothèque de patterns, sources de recherche.

**Démontré vs promis.**
- *Démontré* : les fichiers existent et sont substantiels — `scripts/journey-happy-path.spec.ts` (6 Ko), `cognitive-walkthrough.spec.ts` (12,8 Ko), `accessibility-audit.spec.ts` (15,8 Ko), `synthetic-user-test.spec.ts` (15,3 Ko), `journey-export.py` (14 Ko), 7 références (~50 Ko). Le SKILL.md décrit une méthode utilisable (mapping émotionnel, critique directe, formats Mermaid/HTML/JSON).
- *Promis* : « top 1 % », « 50+ patterns with success data », « 7 personas », « WCAG AA via axe-core ». **Non vérifié** : pas de tests, pas de `package.json`, pas de preuve d'exécution des specs.
- *Bloquant* : **pas de licence** → aucun droit de réutilisation accordé, malgré la mention « MIT » du README. Un fichier LICENSE manquant n'est pas une licence.

**Transposable (conceptuellement, sans copie).** Le schéma de journey map (actions / touchpoints / émotions / pain points / opportunités), la grille de critique Nielsen, l'idée de tests Playwright par persona. À **réimplémenter** indépendamment, pas à copier.

**Verdict : rejeter pour intégration.** Utile comme inspiration méthodologique, inutilisable légalement en l'état. C'est aussi la seule source « parcours UX » trouvée : le sujet reste un angle mort.

---

## 4. Inspecté et écarté

### `obra/superpowers`
- URL : https://github.com/obra/superpowers — MIT, 331 749 étoiles, dernier push 2026-11-28.
- README lu ; la bibliothèque annoncée couvre TDD, debugging, brainstorming, plans, revue de code, worktrees, subagents, méta-skills. **Aucun skill design, UX, accessibilité ou visuel** dans la liste « What's Inside ».
- Verdict : **hors périmètre**. C'est une méthodologie de développement généraliste, pas une source de qualité design. (Inspection limitée au README et aux métadonnées ; l'arbre complet n'a pas été parcouru.)

### `anthropics/skills` (dépôt entier)
- Le dépôt couvre beaucoup d'autres skills (docx, pdf, pptx, xlsx, MCP, etc.). Seul `frontend-design` a été audité ici.
- **Attention licence** : l'API GitHub ne détecte aucune licence racine ; la licence Apache-2.0 est portée par les dossiers de skills (vérifiée pour `frontend-design`). Ne pas conclure « tout le dépôt est Apache-2.0 » sans vérifier chaque dossier.

---

## 5. Cinq règles/méthodes concrètes à reprendre

1. **Plan en deux passes avant de coder** (source #2) : produire un plan compact — 4 à 6 couleurs nommées, rôles typographiques, wireframe ASCII, 2–3 principes — puis le **confronter au brief** et corriger ce qui ressemble au template par défaut avant d'écrire la première ligne de CSS.
2. **Revue par « tells » + gate de livraison** (sources #1 et #4) : lister les signaux de slop (dégradés indigo/violet, glow orbs, cartes identiques, eyebrow capitales, faux chiffres, `transition: all`), puis un verdict bloquant en fin de tâche (Direction / Tier 1 / Tier 2 / Audit / Verdict) — pas de « PASS » avec une violation non résolue.
3. **Chaque constat d'accessibilité est tracé** (source #3) : critère WCAG 2.2 (numéro + nom + niveau), personne affectée, correctif concret, sévérité ; distinguer loi, norme et recommandation ; ne jamais présenter un scan automatisé comme une preuve de conformité.
4. **Captures reproductibles + diff explicite** (Playwright) : `animations: 'disabled'`, `caret: 'hide'`, masques sur les zones dynamiques, `stylePath` pour les iframes, seuils (`threshold`, `maxDiffPixels`) documentés, baseline par navigateur/OS, revue humaine du diff — un diff n'est pas un verdict esthétique.
5. **Tokens avant composants** (sources #2, #4, #5) : échelle de couleur perceptuelle (OKLCH, 11 pas), structure primitive → sémantique → composant, `DESIGN.md` comme source de vérité, aucune valeur arbitraire hors échelle ; les tokens précèdent le code, pas l'inverse.

## 6. Non vérifié / angles morts

- **Aucune exécution** : les scripts de #4, #5 et #6 n'ont pas été lancés ; leurs tests n'ont pas été reproduits.
- **Affirmations juridiques de #3** non vérifiées indépendamment (sources primaires citées mais non consultées).
- **Qualité réelle des rendus** de #2/#4/#5 non évaluée : ce sont des instructions, pas des preuves.
- **Parcours UX** : seule source trouvée (#6) sans licence → sujet non couvert par une source réutilisable.
- **Régression visuelle** : aucune source bonus ne surpasse Playwright ; le sujet est traité dans `playwright.md`.
- Les étoiles, dates et tailles sont celles observées le **2026-12-03** ; les dépôts peuvent avoir changé depuis.
