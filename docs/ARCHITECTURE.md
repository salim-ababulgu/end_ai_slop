# Architecture

## Vue d'ensemble

End AI Slop est un bundle DSH composé de deux moitiés :

- **Host** (`index.js` à la racine, généré depuis `plugin/index.js`, et `plugin/host/`) : publie les skills et enregistre cinq outils ;
- **Client** (`client.js` à la racine, généré depuis `plugin/client.js`) : ajoute une entrée de navigation dans la barre latérale et un panneau central.

La racine du dépôt est le paquet installable. Le dossier `plugin/` contient l'implémentation et les tests ; il n'est pas un paquet DSH séparé.

```text
┌──────────────────────────── DSH Web Client ────────────────────────────┐
│                                                                        │
│  sidebar.panellist                         main (keyed)                 │
│  ┌──────────────────────────┐              ┌─────────────────────────┐ │
│  │ id: end-ai-slop          │  selection   │ key: end-ai-slop        │ │
│  │ label: End AI Slop       │─────────────▶│ Panneau opérationnel    │ │
│  │ icon: PanelIcon          │              │ modules, sources,       │ │
│  │ order: 20                │              │ capacités, prompts      │ │
│  └──────────────────────────┘              └─────────────────────────┘ │
│                                                                        │
│  locale NS: end-ai-slop (en/fr + fallbacks)                            │
│  dsh.client.inject: locale, layout, sidebar, workspace                 │
└────────────────────────────────────────────────────────────────────────┘
                                   │
                                   │ (pas de RPC : panneau statique + prompts)
                                   ▼
┌──────────────────────────── DSH Host ──────────────────────────────────┐
│                                                                        │
│  ctx.skills.registerProvider(createSkillProvider)                      │
│      └─ scan plugin/skills/*/SKILL.md                                  │
│         ├─ name, description, whenToUse                                │
│         ├─ rank 50, source bundled, provider end-ai-slop               │
│         └─ get() relit le corps à la demande                           │
│                                                                        │
│  ctx.tools.register(...)                                                │
│      ├─ slop_study ─────── playwright-core ── Edge/Chrome              │
│      │                     └─ axe-core (injection)                     │
│      ├─ slop_knowledge ─── knowledge/records/*.json                    │
│      ├─ slop_visual_diff ─ pngjs + pixelmatch                          │
│      ├─ slop_gate ──────── rapport JSON + existence des preuves        │
│      └─ slop_doctor ────── registre, deps, navigateur, stockage        │
│                                                                        │
│  createRuntime(config)                                                  │
│      ├─ knowledgeDir / recordsDir / studiesDir                         │
│      ├─ resolveModule() : plugin, repo, cwd, profil, env               │
│      ├─ browserCandidates() : chemins système                          │
│      └─ limites : pages, steps, timeouts, tailles                      │
└────────────────────────────────────────────────────────────────────────┘
```

## Cycle de vie DSH

1. **Installation** : `plugin_manager install_bundle` ajoute le paquet au profil, lie le dossier local et applique `cordis.patch.yml`.
2. **Activation Host** : DSH importe `index.js`, qui applique `plugin/index.js` avec des chemins explicites vers `plugin/host/`.
3. **Skills** : `ctx.skills.registerProvider()` enregistre le provider dans la couche globale. Le catalogue de session voit les 14 skills ; l'outil `skill` charge le corps à la demande.
4. **Outils** : `ctx.tools.register()` enregistre les schémas et les exécuteurs. Le registry DSH les injecte dans le prompt système et les valide avant exécution.
5. **Client** : le module client est chargé par `window.__ModuleLoader__`. Il enregistre la locale, l'icône `sidebar.panellist` et le panneau `main`.
6. **Désinstallation** : la suppression du bundle retire les contributions ; le provider et les outils sont liés au contexte Cordis.

Un code Host modifié n'est pas rechargé par la simple réinstallation si le module est déjà chargé. Il faut retirer/réinstaller le bundle ou redémarrer DSH. Une modification du client peut être rechargée par HMR quand le watcher client tourne.

## Skills

Format DSH :

```yaml
---
name: kebab-case
description: description de routage, une ligne, < 500 caractères
whenToUse: indication complémentaire
---
corps Markdown
```

Le provider :

- scanne `plugin/skills/<nom>/SKILL.md` (pas de récursion) ;
- valide le nom, la présence de `description`, le frontmatter plat ;
- retourne des candidats avec `rank: 50`, `source: 'bundled'`, `provider: 'end-ai-slop'`, `resourceBase: { kind: 'directory', path }` ;
- relit le corps dans `get()` pour que les modifications de fichier changent le prochain chargement ;
- conserve un cache de catalogue invalidable (`slop_doctor action=refresh`).

Les skills sont **model-invocable** et **user-invocable**. Ils ne dépendent pas d'un répertoire projet. Cela évite de dupliquer les fichiers dans `~/.dsh/skills` et de les faire diverger.

### Pourquoi un provider plutôt que des fichiers dans `~/.dsh/skills` ?

- Une seule source versionnée dans le dépôt.
- Installation/désinstallation atomique avec le bundle.
- Pas de conflit de nom silencieux avec les skills utilisateur.
- Le catalogue reste cohérent avec `catalog/catalog.json`.

## Outils

Les outils sont enregistrés comme définitions brutes (JSON Schema pour les paramètres, `output.schema` pour la valeur canonique). Chaque `execute` retourne une valeur JSON sans `undefined` ; `index.js` applique `losslessJson()` pour satisfaire le validateur DSH.

### `slop_study`

Flux par URL et par viewport :

1. contexte navigateur (`viewport`, `colorScheme`, `reducedMotion`, `locale`) ;
2. navigation, attente de `load`, `document.fonts.ready`, settle ;
3. défilement complet pour amorcer les contenus différés, retour en haut ;
4. collecte des faits dans la page (`host/facts.js`) ;
5. capture pleine page + viewport, avec repli si la taille dépasse le budget ;
6. axe-core (tags WCAG 2.x) ;
7. DOM borné, snapshot ARIA ;
8. étapes d'interaction sur le premier viewport, avec capture et ARIA après chaque étape ;
9. écriture de `study.json` et retour d'un digest.

Le navigateur est fermé en `finally`, et sur `AbortSignal`. Aucun cookie, en-tête ou secret n'est journalisé.

### `slop_knowledge`

Stockage JSON un fichier par fiche. Pas d'index central : `query` scanne les fichiers, ce qui évite un index désynchronisé. Les écritures sont atomiques (fichier temporaire + remplacement). Les identifiants sont validés avant tout accès pour empêcher la traversée de chemin.

### `slop_visual_diff`

`capture` réutilise le même lancement navigateur que `slop_study`. `compare` charge les PNG avec `pngjs`, compare avec `pixelmatch`, écrit une image de diff et calcule un ratio. Les dimensions différentes sont un échec explicite, pas un redimensionnement silencieux.

### `slop_gate`

Validation pure d'un rapport JSON :

- résolution des chemins de preuve par rapport à `artifactsRoot` ou au dossier du rapport ;
- vérification d'existence sur disque ;
- classification des statuts et des findings ;
- verdict déterministe, sans jugement esthétique.

### `slop_doctor`

Vérifie :

- fichiers du bundle ;
- parsing des skills et correspondance avec le registre live ;
- outils visibles dans le contexte ;
- résolution des dépendances optionnelles ;
- exécutable navigateur et lancement réel (action `launch`) ;
- accès en écriture à la base ;
- cohérence du catalogue et du client ;
- liste des `warn`/`fail`.

## Client

Le panneau est un composant React fourni par le bundle, pas une iframe. Il utilise les tokens de thème DSH (`--dsw-alias-*`) et des `color-mix()` pour les surfaces et les bordures. Aucun package client DSH n'est importé : React vient de la table de modules du navigateur.

L'icône est un SVG `currentColor` de 36×36, enregistré dans `sidebar.panellist`. Le clic est géré par le shell DSH : il sélectionne le panneau `main` portant le même id.

Le panneau contient :

- les principes du contrat ;
- les huit phases ;
- les 14 modules avec détails repliables ;
- la matrice des capacités de la mission ;
- les sources auditées ;
- quatre prompts qui ouvrent une session (`uiWorkspace.startSession`) ou copient le prompt si le service n'est pas disponible.

Le contenu du catalogue est injecté au build par `plugin/scripts/build-catalog.mjs`. Le test `catalog` vérifie qu'il n'y a pas de dérive entre les skills et le panneau.

## Configuration

La ligne `cordis.patch.yml` accepte :

```yaml
config:
  knowledgeDir: 'C:/chemin/absolu/knowledge'  # défaut : <repo>/knowledge ou $DSH_HOME/end-ai-slop/knowledge
  skillsDir: 'C:/chemin/vers/skills'          # défaut : plugin/skills
  browserChannel: msedge                      # msedge ou chrome
  allowFileUrls: false                        # true pour capturer des file:// locaux
  defaultTimeoutMs: 30000
  maxPages: 5
  maxSteps: 30
  maxScreenshotBytes: 12000000
  maxDomBytes: 1500000
```

Les chemins relatifs de `knowledgeDir` sont résolus depuis la racine du dépôt ; ceux de `skillsDir` depuis le dossier du plugin.

## Sécurité et vie privée

- Aucune exfiltration de cookies, en-têtes ou secrets.
- Pas de contournement d'authentification, de paywall ou de captcha.
- URL `file:` désactivée par défaut ; endpoint de métadonnées cloud bloqué.
- Pas d'étape `evaluate` arbitraire : seules les actions déclarées sont exécutées.
- Les captures peuvent contenir des données visibles ; `knowledge/studies/` est ignoré par Git.
- Les pages tierces sont lues, pas modifiées.
- Le lancement de navigateur s'exécute dans le processus Host ; il n'y a pas de sandbox supplémentaire au niveau de l'outil. Utiliser un profil DSH de confiance et des pages publiques.

## Décisions de conception

1. **Provider de skills plutôt que copie dans `~/.dsh/skills`** : une source, installation atomique.
2. **playwright-core + navigateur système** : pas de téléchargement de binaires, version de navigateur explicite, licences claires.
3. **JSON plutôt que base de données** : lisible, diffable, sans migration, suffisant pour un usage personnel.
4. **Porte de qualité séparée** : la vérification de l'existence des preuves est indépendante du jugement de design.
5. **Pas de vendorisation des dépôts externes** : les licences sont hétérogènes, les tailles importantes, et les méthodes se reformulent mieux qu'elles ne s'importent.
6. **Client sans RPC** : le panneau est un index et un lanceur de prompts, pas un tableau de bord temps réel. Cela évite un service distant et un état à synchroniser.
7. **Fallback honnête** : chaque outil retourne `ok:false` ou `unavailable` avec une raison, jamais une simulation.
