# ui-ux-pro-max-skill — dossier d'audit

## Identité et métadonnées

| Champ | Valeur vérifiée |
|---|---|
| URL | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill |
| Branche par défaut | `main` |
| Dernier commit (`main`) | `9ef93c0d87e466c23a5352ca0bc59f10c5fcca9f` |
| Date du commit | 2026-12-03T01:06:40Z |
| `pushed_at` | 2026-12-03T01:06:41Z |
| Taille API | 9 148 Ko (≈ 8,9 Mo) |
| Archivé | non |
| Licence | **MIT** (SPDX `MIT`) |
| Étoiles / forks / issues ouvertes | 157 861 / 16 628 / 91 (au 2026-12-03) |
| Langage principal | Python |
| Version skill | `2.15.0` (`skill.json`) |
| Description | « An AI skill that provides design intelligence for building professional UI/UX across multiple platforms and frameworks. » |

Le dépôt est une **base de connaissances design interrogeable** + un **générateur de design system** + un **installateur multi-plateformes**. La partie exécutable est en Python standard library ; le reste est du contenu CSV/Markdown et des templates.

## Arborescence résumée

- Racine : `.agents/plugins/`, `.claude-plugin/`, `.claude/skills/` (5 skills : `banner-design`, `brand`, `design-system`, `design`, `ui-ux-pro-max`), `.github/` (tests, refresh catalogues, smoke stacks, release), `cli/`, `docs/`, `gallery/`, `preview/`, `projects/`, `screenshots/`, `scripts/`, `src/`, `stack/`, `skill.json`, README principal + 10 traductions.
- `src/ui-ux-pro-max/` (source de vérité) :
  - `data/` : `styles.csv` (152 958 o), `products.csv` (78 382 o), `ui-reasoning.csv` (78 979 o), `ux-guidelines.csv` (41 929 o), `typography.csv` (49 997 o), `colors.csv` (38 488 o), `landing.csv` (25 449 o), `charts.csv` (23 682 o), `motion.csv` (22 306 o), `icons.csv` (57 945 o), `google-fonts.csv` (747 241 o), `google-font-licenses.json` (433 127 o), `phosphor-icons-upstream.json` (823 933 o), `catalog-summary.json`, `data-provenance.json`, et 23 CSV de stacks.
  - `scripts/` : `core.py` (46 654 o), `design_system.py` (83 165 o), `search.py` (15 565 o), `preview.py` (20 012 o), `reasoning_contract.py` (5 824 o), `validate_data.py` (52 683 o), `tests/` (24 fichiers `test_*.py` + fixtures).
  - `templates/` : `base/skill-content.md` (30 385 o), `base/quick-reference.md` (30 261 o), et 26 JSON de plateformes (adaptateurs d’agents).
- `cli/` : installateur TypeScript/Bun, publication npm `ui-ux-pro-max-cli`.
- `.claude/skills/ui-ux-pro-max/` : copie construite de `src`, avec les mêmes scripts/données.

L’appel `git/trees/main?recursive=1` a été tronqué à la récupération ; l’arborescence a été complétée par les sous-arbres `src`, `src/ui-ux-pro-max`, `data`, `scripts`, `templates`, et par les listes de fichiers.

## Fichiers réellement inspectés

Contenu récupéré :

- `README.md`, `LICENSE`, `skill.json`
- `src/ui-ux-pro-max/templates/base/skill-content.md`
- `src/ui-ux-pro-max/scripts/search.py`
- `src/ui-ux-pro-max/scripts/tests/test_core.py`
- `src/ui-ux-pro-max/data/catalog-summary.json`
- Listes complètes des sous-arbres `src/`, `src/ui-ux-pro-max/`, `data/`, `scripts/`, `templates/`
- Métadonnées et arbres via `api.github.com` : `/repos/nextlevelbuilder/ui-ux-pro-max-skill`, `/commits?per_page=1`, `/git/trees/main`, `/git/trees/main?recursive=1`, puis sous-arbres `65ed1bf5…`, `110fc6a6…`, `777849f6…`, `5cebc9b4…`.

Je n’ai pas exécuté `search.py`, ni le CLI, ni les tests. Les capacités sont démontrées par le code, les données et les tests présents — pas par un run.

## Ce que c'est réellement

Un **moteur de recommandation design déterministe** :

1. l’agent extrait le type de produit, l’audience, les mots-clés de style et la stack ;
2. `search.py` interroge des catalogues CSV via BM25 (styles, palettes, typographies, landing pages, charts, UX, icônes, stacks) ;
3. `design_system.py` agrège et applique des règles de raisonnement par catégorie de produit pour produire pattern + style + couleurs + typo + effets + anti-patterns + checklist ;
4. le résultat peut être persisté en `MASTER.md` + overrides de pages, exporté en tokens DTCG/CSS, ou prévisualisé en HTML ;
5. l’installateur copie la skill dans le dossier de l’assistant ciblé (Claude, Cursor, Codex, Copilot, Gemini, etc.).

Ce n’est **pas** un outil qui regarde une page, clique dans une interface ou vérifie un rendu. C’est une **base de connaissances + un routeur de requêtes + un générateur de spécification**. La « design intelligence » est éditoriale et déterministe, pas un modèle de vision.

## Capacités démontrées vs promesses vs absent

| Dimension | Démontré par le dépôt | Promis par le README/docs | Absent ou non démontré |
|---|---|---|---|
| Analyse visuelle | Aucune analyse d’image ou de rendu | « professional UI/UX », « design intelligence » | Pas de vision, pas de capture, pas de comparaison pixel |
| Inspection de pages/interactions | Aucune inspection de page | Guide l’implémentation | Pas de navigateur, pas de DOM, pas de clic |
| Compréhension des parcours | Guidelines UX, patterns de landing, catégories produit | « across multiple platforms » | Pas de parcours runtime, pas d’analytics |
| Direction artistique | 80 styles searchable (51 actifs), 194 palettes, 74 paires de fontes, 194 profils de raisonnement | « complete tailored design system in seconds » | Recommandations par correspondance de mots-clés, pas de jugement esthétique |
| Comparaison de références | Galerie/screenshots, exemples avant/après | « examples », « gallery » | Pas de comparaison automatisée à des sites de référence |
| Règles frontend | 141 guidelines UX, 23 stacks, 1 346 lignes de guidelines stack, checklists | « cross-platform support », « pre-delivery checklist » | Les règles sont du texte ; pas de lint ni d’exécution |
| Contrôle visuel navigateur | Aucun | — | Absent |
| Tests responsive/a11y | Tests Python de recherche, ranking, data contracts, RTL, persistence | « accessible », checklist contraste/focus/reduced motion | **Pas de test de rendu, pas de test a11y exécuté** ; l’a11y est du contenu |
| Réutilisation des connaissances | CSV + BM25 + `MASTER.md` + overrides + tokens | « hierarchical retrieval across sessions » | Pas de base vectorielle ; la qualité dépend de la fraîcheur des CSV |

## Règles et checklists exploitables (résumé original)

- **Contrat de requête** : `--design-system` pour un nouveau projet/page ; **un seul** domaine pour une préoccupation ciblée ; `--stack` pour l’implémentation. Requête de 2–5 termes, un seul intent dominant. En cas de résultat vide/hors sujet, reformuler **une fois**, puis dire qu’aucune correspondance vérifiée n’existe.
- **Sortie design system** : pattern de page, style, palette, typographie, effets, anti-patterns, checklist de pré-livraison. Ce sont des recommandations à vérifier, pas des instructions à appliquer aveuglément.
- **Persistance hiérarchique** : `design-system/<projet>/MASTER.md` comme source de vérité, `pages/<page>.md` pour les déviations. Un fichier existant n’est pas écrasé sans `--force`.
- **Tokens** : export DTCG JSON ou variables CSS ; les tokens sont au niveau master, pas au niveau page.
- **Dials** : `--variance` (centré → asymétrique), `--motion` (subtil → chorégraphié), `--density` (spacieux → dashboard) sur 1–10.
- **RTL** : trois niveaux — `full` (miroir sans travail), `partial` (miroir + composants à ajuster), `caveats` (la mise en page dépend du sens de lecture). Filtrer après ranking, avant troncature.
- **Pré-livraison** : pas d’emoji comme icône ; une famille d’icônes cohérente ; contraste texte 4,5:1 ; focus visible ; `prefers-reduced-motion` ; le texte ne se coupe pas ; tests 375/768/1024/1440 ; cibles tactiles ≥ 44 px ; labels et erreurs associés ; dark mode vérifié séparément.
- **Discipline des données** : 1 934 Google Fonts approuvées avec licences, 8 exclusions ; SHA256 des snapshots ; refresh upstream isolé dans un workflow qui ne commit pas ; validation des comptes et des contrats de données avant promotion.
- **Fraîcheur des stacks** : les requêtes récentes renvoient les guidelines actuelles ; les versions legacy ne reviennent que sur demande explicite et sont étiquetées.

## Limites, risques, licence, maintenance

- **Licence** : MIT, copyright 2024 Next Level Builder. La copie et l’adaptation sont autorisées avec notice. Les données incluent des noms de fontes Google et des métadonnées de licences tierces : conserver `google-font-licenses.json` et les attributions.
- **Pas de contrôle qualité visuel** : le dépôt ne peut pas dire si une page *rendue* est bonne ; il produit une spécification. Ne pas le présenter comme un auditeur d’interface.
- **« 194 reasoning rules »** : ce sont des lignes CSV de profils produit, pas un moteur d’inférence. Le résultat reste un matching BM25 + templates.
- **Incohérence de comptage** : le README et `skill.json` annoncent **22 stacks** ; `catalog-summary.json` en compte **23**. Le README annonce 80 styles searchable / 51 actifs, ce que confirme le catalogue (89 au total, 29 supplémentaires, 9 dépréciés). À vérifier avant de citer un chiffre.
- **Sécurité** : les scripts Python sont stdlib-only, sans réseau. Le CLI npm et les 26 templates de plateformes sont une surface d’approvisionnement et de génération ; vérifier la version avant installation. Le refresh des catalogues utilise une clé API Google Fonts dans GitHub Actions, avec permissions read-only et artefact de revue.
- **Maintenance** : très active, 91 issues, version 2.15.0. Le dépôt est toutefois un produit open-core avec une offre premium annoncée ; ne pas supposer que toutes les fonctions brand/logo/CIP/slides sont couvertes au même niveau que le cœur UI/UX.
- **Périmètre** : bon pour choisir une direction, produire une spec de design system, et récupérer des règles UX ; inadapté à l’inspection d’une page, aux tests responsive/a11y réels, et à la comparaison de références.

## Verdict d'intégration

**À VENDORISER SI LA LICENCE LE PERMET.**

La licence MIT le permet, la taille est raisonnable (≈ 9 Mo) et le cœur est autonome (Python stdlib, CSV, aucun réseau). Vendoriser **uniquement** `src/ui-ux-pro-max/data/` + `src/ui-ux-pro-max/scripts/` (et éventuellement `templates/base/`) comme base de connaissances interne, avec attribution MIT et conservation des licences de fontes. Ne pas embarquer les 26 templates de plateformes ni le CLI npm. Vérifier la fraîcheur (`catalog-summary.json` daté 2026-11-26) et l’incohérence 22/23 stacks avant de s’appuyer sur les compteurs.
