# Playwright — audit pour un agent de design web

> Audit daté du **2026-12-03** (Europe/Paris). Périmètre volontairement limité aux **docs officielles, pages API et métadonnées npm/GitHub** ; le dépôt n'a pas été parcouru intégralement. Aucune installation, aucun lancement de navigateur, aucune exécution de test n'a été effectuée.

## 1. Verdict

**À intégrer — comme instrument de mesure, pas comme designer.**

- Playwright est excellent pour **capturer, inspecter la structure, interagir, émuler des préférences et comparer des captures**. C'est un moteur d'exécution fiable, Apache-2.0, sans dépendance runtime.
- Il ne produit **aucun jugement esthétique**, **aucune analyse sémantique du CSS**, **aucune base de connaissances** (WCAG, heuristiques UX, design tokens). Ces couches doivent venir d'ailleurs (voir [additional-sources.md](additional-sources.md)).
- Intégration recommandée : **`playwright-core` + navigateur système** (Edge/Chrome via `channel`), API « library », pas les binaires Chromium/Firefox/WebKit téléchargés par défaut.
- Le runner `@playwright/test` n'est nécessaire que si l'on veut des **baselines de régression visuelle** (`toHaveScreenshot`). Il reste léger mais ajoute toute la pile.

## 2. Identité et métadonnées vérifiées

| Élément | Valeur | Source |
|---|---|---|
| Dépôt | `microsoft/playwright` | API GitHub |
| Version stable auditée | **1.65.2** (npm `latest`) | registry.npmjs.org |
| Tag / commit | `v1.65.2` → `be480cb5adbb37990e8c7042025ae2dedfdc330a`, **2026-12-01T17:49:35Z** | API GitHub |
| Branche `main` | `1.66.0-next` (pré-release au moment de l'audit) | `packages/playwright-core/package.json` |
| Licence | **Apache-2.0** (SPDX), LICENSE racine + `license` dans chaque `package.json` | LICENSE, npm |
| Runtime | **Node.js ≥ 20** | `engines` npm |
| Étoiles / forks | 101 656 / 7 052 (signal, pas preuve de qualité) | API GitHub |
| Dernier push dépôt | 2026-12-03 | API GitHub |

### Poids et dépendances (npm, décompressé)

| Paquet | Version | Taille décompressée | Fichiers | Dépendances runtime |
|---|---|---|---|---|
| `playwright-core` | 1.65.2 | **13 973 206 o ≈ 13,97 Mo** | 116 | **aucune** |
| `playwright` | 1.65.2 | 5 064 151 o ≈ 5,06 Mo | 60 | `playwright-core` uniquement |
| `@playwright/test` | 1.65.2 | 28 542 o ≈ 28,5 Ko | 11 | `playwright` (donc core) |

Pile complète `@playwright/test` ≈ **19,1 Mo décompressés, 187 fichiers**, sans dépendance transitive tierce. Les **navigateurs ne sont pas inclus** : ils sont téléchargés séparément par `npx playwright install` (taille non mesurée ici).

## 3. Ce que Playwright sait faire (vérifié)

### 3.1 Capture d'écran

- `page.screenshot()` : fichier (`path`), **page entière** (`fullPage: true`), ou **buffer** pour post-traitement / diff tiers.
- `locator.screenshot()` : capture d'un élément isolé (header, carte, formulaire).
- Options de déterminisme documentées côté API : `animations`, `caret`, `mask`, `maskColor`, `scale` (les valeurs par défaut de `toHaveScreenshot` sont `animations: "disabled"`, `caret: "hide"`, `scale: "css"`).

**Utilité design** : revue de above-the-fold, captures d'états (hover, focus, erreur, vide), exports pour comparaison humaine ou modèle vision. **Limite** : la capture ne dit rien sur la qualité ; c'est un input pour un juge (humain ou règles).

### 3.2 Inspection du DOM et de l'arbre d'accessibilité

- **Locators orientés utilisateur** : `getByRole`, `getByLabel`, `getByText`, `getByPlaceholder`, `getByAltText`, `getByTitle`, `getByTestId` ; chaînage, `filter({ hasText / has / hasNot })`, Shadow DOM traversé par défaut, **strict mode** (échec si plusieurs cibles).
- **Aria snapshot** : `page.ariaSnapshot()` / `locator.ariaSnapshot()` produisent un **YAML** des rôles, noms accessibles, attributs (`checked`, `disabled`, `expanded`, `level`, `pressed`, `selected`) et `/url`. `toMatchAriaSnapshot` permet un matching **partiel** (rôle seul, enfants omis) ou strict (`/children: equal | deep-equal`), avec regex sur les noms.
- `locator.evaluateAll()` / `page.evaluate()` pour lire des **styles calculés** et des mesures (rect, computed style) — mais Playwright ne les interprète pas.

**Utilité design** : vérifier la hiérarchie de titres, les noms accessibles, les libellés de contrôles, la structure sémantique ; produire un inventaire de composants. **Limite** : un aria snapshot est structurel, pas une preuve de conformité ; les locators par rôle « ne remplacent pas les audits d'accessibilité » (formulation de la doc).

### 3.3 Interactions

- Auto-waiting et **actionability** (visible, stable, enabled, reçoit les événements) avant chaque action ; `click`, `fill`, `hover`, `press`, `selectOption`, `check`, `dragTo`.
- Strictness : une action échoue si le locator matche plusieurs éléments ; `first/last/nth` existent mais sont explicitement déconseillés par la doc.
- Utile pour parcourir des **états** : ouvrir un menu, focus clavier, soumettre un formulaire invalide, tester une modale.

### 3.4 Accessibilité

- **Pas de moteur d'audit natif.** La doc officielle renvoie à `@axe-core/playwright` (Deque) et donne des exemples de scan complet ou ciblé.
- Filtrage par tags WCAG : `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` dans l'exemple officiel — **pas d'exemple `wcag22aa`** dans cette page. La couverture WCAG 2.2 dépend donc d'**axe-core**, pas de Playwright.
- La doc elle-même avertit : « les tests automatisés ne peuvent pas détecter tous les types de violations WCAG » et recommande des tests manuels (Accessibility Insights, lecteur d'écran, clavier).
- L'aria snapshot est un bon complément structurel, pas un audit.

### 3.5 Régression visuelle

- `expect(page).toHaveScreenshot()` / `expect(locator).toHaveScreenshot()` via `@playwright/test` ; comparaison **pixelmatch**.
- Options : `threshold` (0 strict → 1 lax, **défaut 0,2**), `maxDiffPixels`, `maxDiffPixelRatio`, `stylePath` (CSS injecté pour masquer iframes/éléments volatils), `mask`, `animations`, `caret`, `scale`, `fullPage` (transmis à la capture).
- Baseline nommée avec **navigateur + plateforme** (`…-chromium-darwin.png`) : les rendus diffèrent entre OS/navigateurs, il faut donc des baselines par environnement. `--update-snapshots` avec modes `default | missing | changed | all | none`.
- Stockage PNG par défaut, WebP possible (lossless).

**Utilité design** : détecter qu'un changement a modifié le rendu (refactor CSS, nouvelle police, régression responsive). **Limite majeure** : c'est un diff de pixels, **pas un diff perceptuel** ; il ne dit pas si le changement est beau ou intentionnel. Il est aussi sensible aux polices, à l'antialiasing, à la plateforme et aux contenus dynamiques.

### 3.6 Émulation et matrice d'environnements

Vérifié dans `docs/src/emulation.md` :

- **Viewport** : `viewport`, `page.setViewportSize`, `deviceScaleFactor`, devices prédéfinis (`devices['iPhone 13']`, `Desktop Chrome`, etc.).
- **Préférences média** : `colorScheme` (`light | dark | no-preference`), `reducedMotion` (`reduce | no-preference`), `forcedColors` (`active | none`), `contrast` (`more | no-preference`), `media: 'print'`.
- **Contexte** : `locale`, `timezoneId`, `permissions` (notifications, geolocalisation), `offline`, `javaScriptEnabled`.
- `page.emulateMedia()` pour changer les médias à chaud sur une page.

**Utilité design** : matrice de revue reproductible (mobile/desktop, light/dark, mouvement réduit, contraste forcé, impression) sans multiplier les navigateurs.

### 3.7 Tracing, runner et CLI

- **Trace viewer** : trace `on-first-retry` par défaut dans le template de config, `--trace on` pour forcer ; `trace.zip` contient les **snapshots DOM interactifs** (on peut ouvrir les DevTools), le réseau, la console, la source et la timeline. `npx playwright show-trace`.
- **Runner** : projets multi-navigateurs, `--shard`, `--only-changed`, `--last-failed`, `--repeat-each`, `--retries`, reporters `html`, `json`, `junit`, `blob`, UI mode, `merge-reports`.
- **CLI** : `test`, `codegen`, `show-report`, `show-trace`, `install`, `install-deps`, `merge-reports`, `clear-cache` ; options `--update-snapshots`, `--ignore-snapshots`, `--trace <mode>`.

### 3.8 Compagnon « agent CLI » (hors paquet principal)

`microsoft/playwright-cli` (dépôt séparé, Apache-2.0, 15 621 étoiles, dernier push 2026-11-30) documente une CLI pensée pour agents : sortie token-efficient, **snapshots d'accessibilité avec refs** pour des interactions déterministes, sessions, daemon, commandes `screenshot`, `pdf`, `tracing-start/stop`, `generate-locator`, `highlight`. C'est une **alternative d'intégration** intéressante si l'agent doit piloter un navigateur par shell plutôt que par API. Je n'ai inspecté que les pages de doc et les métadonnées du dépôt, pas le code.

## 4. Ce que Playwright ne fait pas

1. **Pas d'analyse sémantique du CSS** : aucune notion de « scale d'espacement cohérente », « hiérarchie typographique », « rayons concentriques », « contraste intentionnel ». On peut lire des styles calculés, pas les interpréter.
2. **Pas de jugement esthétique** : aucune évaluation de goût, d'originalité, de pertinence culturelle, de « slop ».
3. **Pas de base de connaissances** : aucune table WCAG 2.2, aucun mapping critère → règle, aucune heuristique UX, aucun design token. L'aria snapshot liste des rôles, pas des manquements.
4. **Accessibilité partielle** : moteur externe (axe), couverture statistique limitée, pas de lecteur d'écran, pas de test clavier automatisé complet (il faut l'écrire).
5. **Pas de diff perceptuel** : pixelmatch compare des pixels, pas des structures ni des intentions.
6. **Pas de conscience du design system** : Playwright ne lit pas `DESIGN.md`, ne connaît pas les tokens, ne vérifie pas qu'une valeur arbitraire sort de l'échelle.
7. **Pas de modèle de parcours UX** : un « journey test » est du code que vous écrivez, pas une capacité du produit.
8. **Coût de maintenance des snapshots** : chaque baseline est liée à un OS/navigateur/version ; les mises à jour de Playwright ou de polices peuvent produire des faux positifs.

## 5. Navigateurs requis et contraintes

- Chaque version de Playwright attend des **versions précises de binaires** ; `npx playwright install` télécharge Chromium/Firefox/WebKit (et un « headless shell » séparé pour Chromium).
- **Navigateurs de marque** : Playwright peut piloter le Chrome/Edge **installés sur la machine** via `channel: 'chrome' | 'msedge'` (aussi beta/dev/canary). Il ne les installe pas par défaut.
- **Firefox et WebKit ne fonctionnent qu'avec les builds patchés de Playwright** ; le Safari de marque n'est pas pilotable.
- **Politiques d'entreprise** : la doc avertit explicitement que les politiques navigateur peuvent empêcher le lancement/contrôle de Chrome/Edge et sortent du périmètre du projet.
- **Headless** : Chrome/Edge utilisent le nouveau mode headless, différent du `chromium headless shell` utilisé par défaut → comportements possiblement différents. À tester.
- Conséquence : sur un poste Windows standard, **Edge est présent** → `channel: 'msedge'` est la voie la plus légère ; Chrome en fallback.

## 6. Décision d'intégration

### 6.1 Option retenue : `playwright-core` + navigateur système

- `playwright-core@1.65.x` (ou version épinglée), Node ≥ 20, zéro dépendance runtime, Apache-2.0.
- Lancement : Chromium via `channel: 'msedge'` (Windows), fallback `channel: 'chrome'`.
- Pas de téléchargement de navigateur au départ ; pas de binaires bundlés.
- API « library » uniquement : capture, locators, aria snapshot, émulation, tracing.

**Pourquoi** : 13,97 Mo, aucune dépendance, licence permissive, pas de postinstall lourd, et toutes les capacités utiles à la revue design sont dans le core. Le runner n'apporte que les baselines et l'orchestration, dont on peut se passer dans un premier temps.

### 6.2 Option conditionnelle : ajouter `@playwright/test`

Si et seulement si l'on veut **des baselines de régression visuelle** et un rapport HTML :
- installer `@playwright/test` (≈ 19,1 Mo au total, toujours zéro dépendance tierce) ;
- épingler la version, stocker les baselines par navigateur/OS, documenter la politique de mise à jour.

### 6.3 Ce qui ferait rejeter Playwright

- Pas de Node 20+ dans l'environnement cible.
- Aucun navigateur système utilisable **et** interdiction de télécharger des binaires.
- Politique d'entreprise verrouillée sur le navigateur (la doc le dit hors périmètre).
- Attente d'un **jugement design** : ce n'est pas le bon outil ; il faut une couche de règles et un juge (humain/modèle).

### 6.4 Garde-fous d'intégration

1. **Matrice minimale** : 360×800, 768×1024, 1280×800, 1440×900 ; light/dark ; `reducedMotion: 'reduce'` ; `forcedColors: 'active'` ; `media: 'print'` une fois.
2. **Déterminisme des captures** : `animations: 'disabled'`, `caret: 'hide'`, `mask` sur horodatages/avatars, `stylePath` pour masquer iframes et éléments volatils ; désactiver les polices web si la baseline doit être stable hors ligne.
3. **Seuils explicites** : partir de `threshold: 0.2` (défaut) et `maxDiffPixels` petit ; ne jamais accepter un diff sans revue humaine ou modèle vision.
4. **Baselines par environnement** : un dossier par navigateur/OS ; ne pas partager les golden files entre machines.
5. **Sécurité** : naviguer sur des URLs non fiables dans un processus isolé, sans secrets ni session persistante ; ne pas exposer le port de debug.
6. **Couplage** : Playwright ne doit pas être le seul juge ; l'associer à axe-core (WCAG) et à un pack de règles design (voir sources bonus).
7. **Mise à jour** : épingler la version ; re-générer les baselines à chaque montée de version majeure.

## 7. Matrice de capacité pour l'agent design

| Besoin | Capacité Playwright | Verdict |
|---|---|---|
| Capturer une page / un composant | `screenshot`, `fullPage`, buffer, locator | ✅ fort |
| Inspecter la structure DOM/ARIA | locators, `ariaSnapshot`, YAML | ✅ fort (structurel) |
| Vérifier les noms accessibles / rôles | `getByRole`, aria snapshot | ✅ bon |
| Auditer WCAG 2.2 | via `@axe-core/playwright` seulement | ⚠️ partiel, externe |
| Tester les interactions et états | auto-wait, click/fill/hover/press | ✅ fort |
| Émuler mobile, dark, reduced motion, contraste | viewport + `emulateMedia` + contexte | ✅ fort |
| Régression visuelle | `toHaveScreenshot`, pixelmatch, seuils | ✅ bon, avec réserves |
| Analyse sémantique du CSS | aucune | ❌ absent |
| Jugement esthétique / anti-slop | aucune | ❌ absent |
| Base de connaissances design | aucune | ❌ absent |
| Design tokens / design system | aucune | ❌ absent |
| Parcours UX | à coder soi-même | ❌ hors produit |

## 8. Preuves inspectées

| Source | Ce qui a été vérifié |
|---|---|
| `github.com/microsoft/playwright` (API) | dépôt, licence, activité, taille, stars |
| `raw.githubusercontent.com/.../LICENSE` | texte Apache-2.0 |
| `registry.npmjs.org/playwright/latest` | 1.65.2, 5,06 Mo, 60 fichiers, dep core |
| `registry.npmjs.org/playwright-core/latest` | 13,97 Mo, 116 fichiers, zéro dépendance, Node ≥ 20 |
| `registry.npmjs.org/@playwright/test/latest` | 28,5 Ko, dep `playwright` |
| `api.github.com/.../tags` + commit `be480cb5…` | tag v1.65.2 daté 2026-12-01 |
| `playwright.dev/docs/screenshots` | capture simple, fullPage, buffer, élément |
| `raw…/docs/src/aria-snapshots.md` | format YAML, matching partiel/strict, `--update-snapshots`, `.aria.yml` |
| `raw…/docs/src/locators.md` | locators, strictness, shadow DOM, filtres, limites ARIA |
| `raw…/docs/src/emulation.md` | viewport, colorScheme, reducedMotion, forcedColors, contrast, locale, timezone, offline |
| `raw…/docs/src/test-snapshots-js.md` | pixelmatch, threshold 0,2, maxDiffPixels, stylePath, baselines par plateforme |
| `raw…/docs/src/accessibility-testing-js.md` | axe-core, tags WCAG, avertissement tests manuels |
| `raw…/docs/src/trace-viewer-intro-js.md` | trace, DOM snapshot, show-trace |
| `raw…/docs/src/test-cli-js.md` | commandes et options CLI |
| `playwright.dev/docs/browsers` | channels chrome/msedge, binaires, politiques d'entreprise, headless |
| `playwright.dev/agent-cli/introduction` | CLI agent, refs, skills, daemon |
| `api.github.com/repos/microsoft/playwright-cli` | dépôt compagnon, Apache-2.0, activité |
| miroirs de l'API `class-pageassertions` | options `mask`, `caret`, `scale`, `maxDiffPixelRatio` |

## 9. Non vérifié / limites de cet audit

- **Aucune exécution** : pas d'installation, pas de lancement de navigateur, pas de mesure réelle de temps, de flakiness ou de qualité de diff.
- **Pas d'audit du code source** de Playwright ni de son implémentation interne ; seules les docs/API et les métadonnées ont été lues.
- **Pas de vérification de la couverture WCAG 2.2 d'axe-core** : la doc Playwright illustre WCAG 2.1 ; la 2.2 dépend d'axe-core et n'a pas été testée ici.
- **Pas de vérification des revendications de sécurité** (isolation, sandbox navigateur) au-delà de ce que dit la doc.
- Les **dates et versions** sont celles observées le 2026-12-03 ; `main` peut avoir avancé depuis.
- Les **étoiles GitHub** sont un signal de notoriété, pas une preuve de qualité ni de maintenance.
