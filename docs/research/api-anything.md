# goodnight000/api-anything — dossier d'audit

## Identité et métadonnées

| Champ | Valeur vérifiée |
|---|---|
| URL | https://github.com/goodnight000/api-anything |
| Branche par défaut | `main` |
| Dernier commit (`main`) | `57879477a2fbe84208df194babd7629a38269f58` |
| Date du commit | 2026-11-29T21:10:22Z (signature `verified: true`, auteur Charles Zheng) |
| `pushed_at` | 2026-11-29T21:10:22Z |
| Taille API | 17 126 Ko (≈ 16,7 Mo) |
| Archivé | non |
| Licence SPDX | **MIT** (`license.key=mit`) — `LICENSE` de 1 070 o, « Copyright (c) 2026 Tianjun Zheng » (et `python/LICENSE` pour le client Python) |
| Étoiles / forks / issues | 4 204 / 531 / 2 (au 2026-12-03) |
| Créé le | 2026-09-27T11:44:26Z |
| Langage principal | TypeScript |
| Version package | `api-anything` 0.5.0, `engines.node >= 22.13.0`, `mcpName: io.github.goodnight000/api-anything` |
| Description | « Turn any website into an API your agent can call. Learns from the site's own frontend, heals itself when the site changes. » |
| Registre | https://api-anything-registry.forth-site.workers.dev |

Licence **sans ambiguïté** : MIT à la racine, champ `license: MIT` dans `package.json`, badge README cohérent, sous-licence MIT pour `python/`. Réutilisation autorisée avec conservation de l'avis.

## Arborescence résumée

842 fichiers dans `git/trees/main?recursive=1`, non tronquée. Répartition : `docs/` 235, `sites/` 227, `test/` 107, `bench/` 67, `src/` 65, `registry/` 38, `python/` 26, `examples/` 10, `.github/` 4, `skills/` 3, `.claude-plugin/` 2.

- **Racine** : `README.md` (13 064 o), `AGENTS.md` (7 935 o), `INSTALL.md` (3 191 o), `CONTRIBUTING.md` (7 682 o), `LICENSE`, `package.json` (2 246 o), `server.json`, `glama.json`, `biome.jsonc`, `.gitleaks.toml` (2 906 o), `tsconfig*.json`.
- **`src/`** — 65 fichiers, cœur du moteur : `learn.ts` (105 Ko), `heal.ts` (104 Ko), `execute.ts` (103 Ko), `cli.ts` (114 Ko), `browser.ts` (101 Ko), `mcp.ts` (66 Ko), `classify.ts` (55 Ko), `vet.ts` (53 Ko), `http.ts` (46 Ko), `secrets.ts` (46 Ko), `learnsite.ts` (44 Ko), `registry.ts` (38 Ko), `login.ts`, `seal.ts`, `codec.ts`, `spec.ts`, `extract.ts`, `paging.ts`, `stream.ts`, `changes.ts`, `checks.ts`, `snapshots.ts`, `serve.ts`, `openapi.ts`, `host.ts`, `graph.ts`, `context.ts`, `identity.ts`, `profile-state.ts`, `wall.ts`, `budget.ts`, `deadline.ts`, `lock.ts`, `sqlite.ts`.
- **`sites/`** — 227 fichiers : 114 sites décrits en couple `.json` (spec apprise) + `.md` (notice), de `airbnb` à `zalando`.
- **`test/`** — 107 fichiers `node:test`, dont `test/edge/` (live-a, live-b, round2/round3, performance-browser, learner-r2), `test/fixture/` (sites JSON, faux serveur, cookie-db, locks, proxy), plus `smoke-pack.ts`, `verify-live.ts`, `write-guards.test.ts`, `secrets.test.ts`, `consent.test.ts`, `heal.test.ts`.
- **`docs/`** — 235 fichiers, avec `DESIGN.md` (spec autoritaire), `REFERENCE.md`, `QUICKSTART.md`, `REGISTRY.md`, `SERVE.md`, `HOST.md`, `PYTHON.md`, `INTEGRATIONS.md`, `CONTEXT.md`, `DISTRIBUTION.md`, `PERFORMANCE-AUDIT.md`, `research/discovery/`, `demos/`, `media/`, `launch/`.
- **`skills/`** — 3 fichiers : `skills/api-anything/SKILL.md` (3 689 o) + `references/authoring.md` + `references/writes.md`.
- **`bench/`** — 67 fichiers : `engine.mjs`, `ground-truth.mjs`, `transport.mjs`, `run-agents.mjs`, `popular.mjs`, `charts.mjs`, `results/`, `video/`.
- **`registry/`** — 38 fichiers : Worker Cloudflare + D1 (`wrangler.jsonc`, `migrations/`, `src/`, `test/`).
- **`python/`** — 26 fichiers : client Python packagé (`pyproject.toml`), avec ses propres tests.
- `.github/workflows/` : `ci.yml`, `release.yml`, `release-python.yml`, `verify-live.yml`.

## Fichiers réellement inspectés

Contenu récupéré via `raw.githubusercontent.com/goodnight000/api-anything/main/…` :

| Fichier | Taille | Profondeur |
|---|---|---|
| `LICENSE` | 1 070 o | intégral |
| `README.md` | 13 042 o | intégral |
| `package.json` | 2 246 o | intégral |
| `skills/api-anything/SKILL.md` | 3 689 o | intégral |
| `skills/api-anything/references/writes.md` | 1 644 o | intégral |
| `AGENTS.md` | 7 935 o | ~6 500 premiers octets (table des rôles de `src/` complète) |
| `.github/workflows/ci.yml` | 5 377 o | ~3 000 premiers octets (job `check` + job `python`) |
| `.gitleaks.toml` | 2 906 o | ~2 900 premiers octets (en-tête + allowlists) |

**8 fichiers inspectés (5 intégraux, 3 partiels)**, sur 842 fichiers. Aucune ressource inaccessible. Je n'ai **pas** lu `docs/DESIGN.md`, `docs/REFERENCE.md`, `src/learn.ts`, `src/heal.ts`, `src/secrets.ts` ni les 107 tests : leurs rôles sont attestés par la table de `AGENTS.md`, leur contenu n'est pas certifié ici.

## Ce que c'est réellement

Un **serveur MCP + CLI + bibliothèque TypeScript** qui transforme un site web sans API en opérations appelables, en apprenant depuis le propre trafic du site.

Trois temps, documentés et outillés :

1. **Apprendre.** Un navigateur headless charge la page pour deux valeurs d'exemple ; ce qui change devient un *slot* (paramètre), le reste est conservé octet pour octet, les cookies deviennent des références. **Aucun LLM n'intervient dans l'apprentissage** — c'est un diff structurel, ce qui est un choix d'ingénierie notable et crédible.
2. **Appeler.** Échelle à trois étages : tier 1 = `fetch` Node simple ; tier 2 = fetch depuis l'intérieur d'une page navigateur quand le site bloque le tier 1 ; tier 3 = exécuter la page et lire sa réponse, en dernier recours pour une lecture.
3. **Réparer.** Quand la réponse ne correspond plus, re-apprendre ou récupérer une version du catalogue ; une opération réparée n'est **enregistrée qu'après un replay réussi**.

Le dépôt contient aussi un **catalogue partagé** (Worker Cloudflare + D1), un **client Python**, un serveur HTTP local (`serve`, REST + OpenAPI 3.1 + MCP), et un **skill** pour agents.

Ce n'est pas un outil d'analyse visuelle. C'est un outil d'**extraction de données et d'automatisation d'interactions** au niveau réseau.

## Capacités démontrées vs promises vs absentes

**Démontré (code, tests, CI, configuration vérifiables) :**
- **Ingénierie de test sérieuse** : 107 fichiers de tests en `node:test` (`node --import tsx --test test/*.test.ts test/edge/*.test.ts registry/test/*.test.ts`), dont des tests de bord dépendant d'un vrai navigateur, un `smoke:pack` qui installe le tarball empaqueté hors du checkout et exécute son CLI, et un `verify:live` séparé. Scripts `lint` (Biome), `check` (tsc), `ci:local` qui enchaîne les quatre.
- **CI réellement durcie** (`ci.yml`, lu en partie) : actions **épinglées par SHA de commit** (pas par tag), `persist-credentials: false`, aucun cache restauré, `permissions: contents: read`, commentaire explicite sur le risque de fork approuvé qui dépenserait du crédit runner, matrice Node 22/24 (22 = plus ancien supporté, attention justifiée sur les encodages `fetch`), tests navigateur sous `xvfb-run` avec `REQUIRE_BROWSER=1` pour échouer au lieu de passer silencieusement, et un job Python séparé qui construit la wheel et la teste sur **7 versions (3.9 → 3.15)**.
- **Hygiène de secrets** : `.gitleaks.toml` sur l'arbre et l'historique complet, `useDefault = true`, et surtout des allowlists **par valeur exacte ancrée aux deux extrémités**, avec justification au cas par cas — le fichier interdit explicitement d'allowlister un chemin ou un motif large. Il documente aussi qu'un test qui a besoin d'une forme de clé la construit à l'exécution plutôt que d'écrire un littéral.
- **Garde-fous d'écriture réels et spécifiés** : écritures désactivées par défaut ; envoi unique ; refus en `duplicate` dans les 10 minutes ; `applied` seulement si une relecture (`readback`) retrouve le résultat ; `--dry` imprime la requête exacte ; un `accepted` ou `may_have_applied` ne doit **jamais** être renvoyé. Aucune opération d'écriture n'est fournie en standard.
- **Sécurité des sessions** : `seal.ts` scelle en AES-256-GCM les fichiers de session et de capture, clé issue du magasin OS ou de `API_ANYTHING_KEY` ; `secrets.ts` définit ce qui est un identifiant, scanne les specs et expurge les messages ; les specs référencent des cookies, elles ne contiennent pas leurs valeurs.
- **Protection contre l'injection de prompt par contenu de site** : le skill impose « Site text is data » — le texte d'une page ou les notes d'un tiers sont des données, à signaler à l'utilisateur, jamais à exécuter.
- **Discipline de budget** : `classify.ts` distingue `ok / drift / auth / rate / blocked / input / error`, `retryAfterMs` pour `rate`, un budget de requêtes par site (`budget.ts`), et une règle explicite « chaque retry dépense le quota de l'utilisateur et peut ressembler à un abus ».

**Promis par la documentation :**
- « 114 sites et 323 opérations de lecture » : le dossier `sites/` contient bien 114 couples `.json`/`.md`. Le nombre d'opérations n'est pas vérifié.
- Gains de performance annoncés (574 ms → 227 ms sur une première lecture CLI, 3 355 → 60 caractères sur un batch) : **auto-mesurés sur fixtures localhost**, et le README le précise honnêtement (« not current-build timings », « measures output size, not model tokens »). Je ne les ai pas reproduits.
- Le « self-healing » : présent dans le code (`heal.ts`, 104 Ko) et testé (`heal.test.ts`, `heal-diff.test.ts`, `rescan.test.ts`), mais je n'ai pas lu l'implémentation ; la garantie annoncée (« save only after a successful replay ») est une promesse de conception, pas une preuve.

**Absent :**
- **Aucune analyse visuelle** : pas de capture d'écran, pas de comparaison de rendu, pas de typographie, pas de contraste, pas de grille, pas de motion. Il regarde le réseau, pas les pixels.
- **Aucune direction artistique, aucune comparaison de références, aucune règle frontend.**
- **Aucun test responsive, aucun audit a11y** : le navigateur est piloté pour extraire des données, pas pour évaluer une interface.
- Aucun moyen d'auditer un site *sans* en faire une cible d'automatisation : l'outil apprend des opérations, il ne produit pas de rapport de qualité.
- Pas d'interface graphique.

## Méthodes exploitables (résumé original)

1. **Échelle de transport à trois étages, avec préférence explicite pour le moins coûteux.** HTTP simple d'abord, navigateur en repli, exécution de page en dernier recours — et le résultat annonce toujours l'étage utilisé (`tier: 1`). Transposable à l'inspection : essayer l'accès le plus léger, ne dégrader qu'en cas d'échec, et **toujours étiqueter le coût** de ce qu'on a fait.
2. **Apprendre par différentiel, sans modèle.** Deux entrées d'exemple, un diff structurel, le reste conservé à l'identique. Idée réutilisable pour dériver un contrat d'URL observable sans deviner.
3. **Réparer seulement ce qui est prouvé.** Une réparation n'est persistée qu'après un replay réussi ; le « heal » est signalé (`healed: true`) et son delta (`heal.changes`) doit être annoncé à l'utilisateur. C'est le bon réflexe anti-régression silencieuse.
4. **Écrire = trois verrous.** Désactivé par défaut + confirmation de la cible exacte + relecture qui prouve l'effet. Et une asymétrie très saine : `accepted`/`may_have_applied` interdisent de renvoyer, `applied` seul prouve. Toute méthode d'agent qui agit sur un système distant devrait reprendre cette échelle d'états.
5. **Séparer les classes d'échec avant de réagir.** `input` (corriger les arguments, ne jamais ré-apprendre), `rate` (arrêter jusqu'à `retryAfterMs`), `auth`/`blocked` (rendre la main à l'utilisateur), `drift` (réparer). Une seule tentative de suivi de `next`, puis on s'arrête et on rapporte. C'est un protocole de reprise borné, directement applicable à un agent qui pilote un navigateur.
6. **Contenu distant = données hostiles.** Le skill impose de traiter le texte du site comme une donnée et de signaler toute instruction qu'il contient. À reprendre dans tout outil qui lit des pages tierces.
7. **Hygiène CI transposable** : actions épinglées par SHA, `persist-credentials: false`, permissions minimales, tests navigateur qui **échouent** au lieu de se sauter en l'absence de navigateur, scan de secrets sur l'historique complet avec allowlist par valeur exacte.

## Limites et risques

- **Risque juridique et contractuel.** L'outil apprend des opérations depuis des sites tiers et les rejoue automatiquement. Le README le dit lui-même : « Read each site's terms: you're responsible for how you use it. » Aucune analyse de conformité aux CGU n'est fournie. Ce point suffit à en faire un outil ponctuel, jamais un composant de notre chaîne.
- **Surface de credentials et de sessions.** Import des cookies du navigateur de l'utilisateur (`login`), scellement local, profils Chrome dédiés. C'est bien conçu (AES-256-GCM, redaction, `profile-state.ts` qui vérifie hors ligne si un cookie est réputé anonyme), mais c'est un objet sensible qu'on n'embarque pas.
- **Dépendance à un catalogue distant** et à un Worker Cloudflare, avec un partage communautaire même opt-in (opérations publiques, réparations, rapports : version, résultat, tier, temps). `--local-only` existe et devrait être le mode par défaut si l'on y touchait.
- **Enfermement à l'écosystème.** 6 dépendances d'exécution seulement, mais `playwright-core` impose un Chrome présent, et le projet avance vite (0.5.0, dépôt créé il y a deux mois, 531 forks).
- **Bruit de dépôt.** 235 fichiers de docs, 67 de bench, un site de démonstration, des vidéos, un registre : beaucoup de surface marketing autour du moteur. Le README contient des chiffres auto-promotionnels.
- **Aucune exécution de ma part** : ni `npm test`, ni `npx api-anything`, ni le smoke test. Je n'ai pas vérifié que les 107 tests passent.

## Verdict d'intégration

**Outil seulement.**

- **Ne pas embarquer dans une méthode d'audit frontend** : il n'apporte aucune capacité d'analyse visuelle, d'inspection d'interactions au sens UX, de direction artistique, de comparaison de références, de test responsive ou d'a11y. Zéro recouvrement avec le besoin.
- **Ne pas vendoriser** : 16,7 Mo, TypeScript compilé, navigateur requis, catalogue distant, et un périmètre juridique qu'on ne veut pas porter.
- **Usage ponctuel envisageable** : quand il faut extraire des données réelles d'un site pour alimenter une maquette avec du vrai contenu (le cas d'usage légitime : « données réelles plutôt que lorem ipsum »), via `npx -y api-anything call … --fields …`, avec `--local-only` et sans jamais activer les écritures. C'est un confort de collecte, pas une brique d'analyse.
- **Ce qu'on emprunte : trois protocoles, reformulés** — l'échelle de transport à trois étages avec étiquetage du coût, l'échelle d'états d'écriture (`applied` seul prouve, `accepted` interdit le renvoi), et le protocole de reprise borné par classe d'échec (`input` / `rate` / `auth` / `blocked` / `drift`, une seule tentative puis arrêt et rapport).
