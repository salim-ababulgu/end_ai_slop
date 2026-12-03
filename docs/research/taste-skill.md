# taste-skill — dossier d'audit

## Identité et métadonnées

| Champ | Valeur vérifiée |
|---|---|
| URL | https://github.com/Leonxlnx/taste-skill |
| Branche par défaut | `main` |
| Dernier commit (`main`) | `952435f63acece7d2fcb4b4d3c1786c1c43603e0` |
| Date du commit | 2026-11-26T23:58:09Z |
| `pushed_at` | 2026-11-26T23:58:12Z |
| Taille API | 105 519 Ko (≈ 103 Mo) |
| Archivé | non |
| Licence | **MIT** (SPDX `MIT`) |
| Étoiles / forks / issues ouvertes | 124 918 / 8 457 / 34 (au 2026-12-03) |
| Langage principal | JavaScript |
| Description | « Agent skills that give coding agents taste: art direction, reference images and a browser check instead of generic AI pages » |

Le dépôt contient une seule skill installable, `design-taste-frontend` (version annoncée `tasteskill 2.5.1`). Les anciennes skills ont été déplacées vers d'autres dépôts ; ce point est explicite dans le README.

## Arborescence résumée

- Racine : `.agents/`, `.claude-plugin/`, `.codex-plugin/`, `.github/`, `assets/`, `examples/`, `skills/`, `tests/`, `install.sh`, `README.md`, `LICENSE`, `CHANGELOG.md`.
- `skills/taste-skill/` :
  - `SKILL.md` (30 970 octets), point d'entrée et contrat d'exécution.
  - `assets/` : 12 sous-dossiers (`backgrounds`, `components`, `diagrams`, `effects`, `icons`, `layout`, `moments`, `motion`, `objects`, `photos`, `scenes`, `ui`) + `starter.html` (34 981 o), `system.css` (102 946 o), `system.js` (35 746 o).
  - `library/` : `palettes.json` (43 118 o), `type.json` (22 998 o).
  - `references/` : 22 fichiers `.md` de procédures (copie, sections, layout, motion, photos, icônes, gate, etc.).
  - `scripts/` : 12 fichiers, dont 10 scripts Node `.mjs` — `consistency.mjs` (1 015 117 o), `gate.mjs` (68 364 o), `copy-lint.mjs` (41 437 o), `photos.mjs` (96 474 o), `icons.mjs` (46 035 o), `moments.mjs` (42 632 o), `shoot.mjs` (40 467 o), `perf.mjs` (34 716 o), `effects.mjs` (33 361 o), `start.mjs` (32 384 o) — et 2 templates HTML (`fx-gallery.template.html`, `fx-lab.template.html`).
  - `tests/` : seulement 3 fichiers (`frontmatter.mjs`, `kit-clean.mjs`, `text-encoding.mjs`).
- `examples/v2/` : captures de pages produites, avec crédits photo.
- `install.sh` : création de liens symboliques (ou jonctions Windows) vers `~/.claude/skills` et/ou `~/.codex/skills`, sans installation de paquets.

L’appel `git/trees/main?recursive=1` a été tronqué par la limite de récupération (réponse > 100 Ko). L’arborescence ci-dessus a donc été complétée par des appels ciblés sur les sous-arbres `skills/taste-skill`, `scripts`, `references`, `assets`, `library` et `tests`.

## Fichiers réellement inspectés

Contenu récupéré (raw ou JSON) :

- `README.md`, `LICENSE`, `install.sh`
- `skills/taste-skill/SKILL.md`
- `skills/taste-skill/references/copy.md`
- `skills/taste-skill/scripts/` : liste complète des 12 fichiers (10 `.mjs` + 2 templates HTML) et tailles (pas d’exécution)
- `skills/taste-skill/tests/` : liste complète des 3 fichiers
- `skills/taste-skill/references/` : liste complète des 22 fichiers
- `skills/taste-skill/assets/` : liste des sous-dossiers et des 3 fichiers racine
- `skills/taste-skill/library/` : liste et tailles des 2 JSON
- Métadonnées et arbres via `api.github.com` : `/repos/Leonxlnx/taste-skill`, `/commits?per_page=1`, `/git/trees/main`, `/git/trees/main?recursive=1`, puis sous-arbres `90f92ba7…`, `8e192701…`, `2b0b1549…`, `fe47c3b7…`, `6fb872a5…`, `03a86c91…`.

Je n’ai pas lu le contenu intégral de `consistency.mjs` (1 Mo) ni exécuté les scripts. Le dossier distingue donc ci-dessous ce qui est démontré par la structure/le code présent et ce qui reste une promesse du README.

## Ce que c'est réellement

Une **skill de production de sites vitrines/landing pages** pour agents de codage, avec une chaîne complète :

1. classification du type d’entreprise (`software`, `gaming`, `tech`, `product`, `service`, `place`) ;
2. plan de page écran par écran ;
3. tirage pseudo-aléatoire mais historique de palettes, typographies, héros et « moments » ;
4. assemblage à partir d’un starter HTML/CSS/JS et d’un kit d’assets ;
5. vérification dans un Chrome headless sur plusieurs largeurs ;
6. porte de finition (`gate.mjs`) qui bloque tant qu’un FAIL corrigeable subsiste ;
7. rapport de fin de build (choix, waivers, faits supposés, assets manquants).

Ce n’est pas un analyseur d’applications existantes ni un outil de parcours utilisateur : le périmètre est la page marketing, le site de marque et la vitrine produit. Le contrôle est **géométrique, textuel et visuel par règles**, pas une compréhension sémantique de l’interface.

## Capacités démontrées vs promesses vs absent

| Dimension | Démontré par le dépôt | Promis par le README/docs | Absent ou non démontré |
|---|---|---|---|
| Analyse visuelle | `consistency.mjs`, `shoot.mjs`, `perf.mjs` : rendu Chrome, captures, contrôle de visuels vides, contraste, alignements, hauteurs de sections | « vérifié dans un vrai navigateur », niveau `figma.com` / `x.ai` | Pas de modèle d’image ni de jugement esthétique indépendant ; le « niveau » reste une affirmation subjective |
| Inspection de pages/interactions | Contrôle du DOM/CSS rendu, du survol, des états réduits, du menu, des formulaires ; `gate.mjs` | « hover micro-animations », « hero entrance », « finish gate » | Pas de parcours multi-pages, pas de clics scénarisés, pas de test d’application réelle |
| Compréhension des parcours | Plan de page par type de commerce, ordre des sections, une action principale | « one section per screen », « screen by screen » | Pas de cartographie de parcours, pas d’analyse de tâche, pas d’analytics |
| Direction artistique | Palettes et fontes tirées d’une bibliothèque JSON, 11 layouts de héros, moments, effets, objets 3D, scènes | « art direction », « real photographs », « real product UI » | Le choix est délégué à des dealers + historique, pas à un raisonnement visuel sur une référence |
| Comparaison de références | Barres citées : `figma.com`, `x.ai` ; exemples `examples/v2` | « at the level of figma.com and x.ai » | Aucun mécanisme de comparaison automatisée à des sites de référence |
| Règles frontend | 22 documents de règles + checklist SKILL.md + `copy-lint` + `consistency` | style system, grille, boutons, nav, footer, formulaires, a11y | Pas de mapping WCAG complet ; les règles sont maison, pas un standard |
| Contrôle visuel navigateur | Oui : Chrome/Edge/Chromium headless, HTTP local, largeurs 1440/1024/820/768/390, 320 pour l’overflow | « check in a real browser over HTTP » | Dépend de Chrome ; pas de Firefox/WebKit ; WebGL sur CPU |
| Tests responsive/a11y | Règles de largeur, tap targets 44 px, focus, contraste, reduced motion, alt, labels | « responsive: 375, 768, 1024, 1440 » | **Les tests du dépôt ne testent pas le checker** : seulement 3 tests d’intégrité (frontmatter, propreté du kit, encodage) ; aucun fixture de non-régression pour `consistency.mjs` |
| Réutilisation des connaissances | `library/`, `references/`, `assets/`, historique `.taste-skill/*.json` | système unique, dealers avec historique | Pas de base de connaissances évolutive ni de retrieval ; pas de mémoire inter-projets au-delà de l’historique local |

## Règles et checklists exploitables (résumé original)

- **Classer avant de dessiner** : logiciel, jeu, matériel/tech, produit, service, lieu. Le type décide des assets, du ton, des effets et de la longueur de page.
- **Une section = un écran** à 1440×900 : le héros seul sur le premier écran, chaque section d’une à deux hauteurs d’écran, pas de titre voisin qui dépasse.
- **Bords égaux** : tous les blocs sur la même grille et les mêmes marges gauche/droite ; aucun débordement horizontal.
- **Tirer au sort, pas choisir au goût** : palette, paire de fontes, héros et moment sont tirés par des scripts avec historique, puis assumés ; on ne reprend pas les mêmes recettes d’une page à l’autre.
- **Assets réels** : photos réelles (ou stand-ins crédités), UI produit réelle, icônes de marque réelles ; jamais de faux avis, faux chiffres, faux clients ni logo redessiné.
- **Pas de légende sous une image** : une seule ligne de crédits en pied de page ; les adresses sont limitées à rue + quartier, sans numéro ni code postal ; contacts en `.example`.
- **Copy vérifiable** : le h1 nomme la catégorie et l’acheteur/lieu ; un fait dur dès le premier écran ; boutons = verbe + objet ; une info = une formulation ; 60–80 mots par écran pour la tech.
- **Mouvement discipliné** : une entrée de héros, un ou deux « moments », micro-interactions au survol ; pas de fade-in au scroll sur chaque section ; `prefers-reduced-motion` doit laisser un état lisible ; quatre contextes WebGL maximum.
- **Contrôle final** : checker aux largeurs 1440/1024/820/768/390, test 320 px, `copy-lint`, `perf`, captures, puis `gate.mjs` ; trois rounds maximum ; tout FAIL doit être corrigé ou explicitement waivé avec raison.
- **Ne jamais tricher** : ne pas modifier les fichiers du kit pour faire passer un check ; ne pas copier le code, le copy ou l’effet signature d’un site de référence.

## Limites, risques, sécurité, licence, maintenance

- **Licence** : MIT, copyright 2026 Leonxlnx. Copie/adaptation autorisée avec conservation de la notice. Les **photos** (Wikimedia Commons, Unsplash) et les **icônes de marque** ont leurs propres licences : la licence MIT du dépôt ne les couvre pas nécessairement. Vérifier chaque asset avant réutilisation.
- **Sécurité** : `SKILL.md` déclare un hook `Stop` qui exécute `gate.mjs` en shell ; `install.sh` crée des liens dans les dossiers de skills de l’agent. Le hook se déclenche à la fin de chaque tour et peut bloquer/consommer. Le checker lance Chrome headless et sert la page en HTTP local. Aucun paquet npm n’est installé, mais Node 22+ et Chrome/Edge/Chromium sont requis ; `ffmpeg` est optionnel.
- **Surface d’audit** : `consistency.mjs` fait 1 Mo ; il est difficile à auditer ligne par ligne. Le dépôt ne fournit pas de fixtures de test pour ce moteur. C’est le principal risque de confiance : les règles sont nombreuses et opaques.
- **Maintenance** : très active (dernier commit il y a une semaine, 34 issues ouvertes). Dépôt volumineux (≈ 103 Mo), ce qui renchérit vendorisation et revue.
- **Fiabilité des promesses** : le README revendique un niveau « figma.com / x.ai » ; c’est un objectif éditorial, pas un résultat mesuré. Le dépôt ne contient pas de benchmark comparatif.
- **Périmètre** : excellent pour des sites vitrines ; inadapté à l’audit d’une application existante, à des parcours complexes, à des tests d’accessibilité normatifs ou à une comparaison de références.

## Verdict d'intégration

**À ADAPTER.**

La licence MIT permet légalement de copier, mais la taille, le hook automatique et l’opacité du checker déconseillent une vendorisation telle quelle. La valeur transposable est la **méthode de garde-fous** : classification du type de site, plan écran par écran, dealers avec historique, contrôle multi-largeurs, porte de finition, linter de copy, provenance des assets. À réimplémenter en interne, sous forme de règles courtes et testables, sans embarquer les 103 Mo ni activer le hook Stop. Si un sous-ensemble de code est réutilisé, conserver la notice MIT et vérifier séparément les licences des photos/icônes.
