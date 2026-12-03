# Maintenance

## Routine

| Fréquence | Action |
|---|---|
| À chaque modification du code Host | Tests unitaires + test navigateur, puis retirer/réinstaller le bundle ou redémarrer DSH |
| À chaque modification du client | Vérifier le watcher HMR ; sinon reconstruire et rafraîchir la page DSH |
| À chaque ajout/suppression de skill | `build-catalog.mjs`, tests, `slop_doctor action=refresh` |
| Chaque mois | Mettre à jour `playwright-core`, `axe-core`, `pngjs`, `pixelmatch` ; relancer les tests |
| Chaque trimestre | Réviser les connaissances les plus utilisées, archiver les hypothèses mortes, revérifier les licences |
| À chaque nouvelle version de DSH | Relire les API de slots, skills et tools avant de mettre à jour |

## Dépendances optionnelles

```powershell
node plugin/scripts/setup.mjs --force
node plugin/scripts/doctor.mjs --launch
```

Versions de référence au 2026-12-03 :

- `playwright-core` 1.65.2 (Apache-2.0) ;
- `axe-core` 4.14.1 (MPL-2.0) ;
- `pngjs` 7.0.0 (MIT) ;
- `pixelmatch` 7.2.0 (ISC).

Les navigateurs ne sont pas téléchargés. Vérifier que Edge ou Chrome est installé et que `browserChannel` correspond. Pour utiliser Chrome :

```yaml
config:
  browserChannel: chrome
```

## Tests

```powershell
node plugin/test/unit.test.mjs
node plugin/test/browser.test.mjs
node --test --test-isolation=none plugin/test/unit.test.mjs plugin/test/browser.test.mjs
```

`--test-isolation=none` évite de spawner un processus de test enfant, ce qui peut être bloqué par un bac à sable. Le test navigateur lance un vrai Edge/Chrome ; il échoue si aucun navigateur n'est disponible.

Matrice minimale avant livraison :

- 8 tests unitaires ;
- test navigateur avec capture, 5 étapes, axe, diff et gate ;
- `slop_doctor launch` sans `fail` ;
- 14 skills dans le registre ;
- 5 outils visibles ;
- entrée sidebar et panneau principal actifs ;
- aucune erreur console dans le panneau client (vérification manuelle si le contrôle navigateur n'est pas disponible).

## Mettre à jour le bundle après une modification

DSH ne recharge pas automatiquement un module Host déjà chargé. Procédure :

1. `plugin_manager remove_bundle` sur `@salim-ababulgu/end-ai-slop` ;
2. `plugin_manager install_bundle` sur la **racine du dépôt** (ou `github:salim-ababulgu/end_ai_slop`) ;
3. redémarrer DSH pour charger la nouvelle génération Host ;
4. vérifier `slop_doctor action=launch` ;
5. vérifier les slots `sidebar.panellist` et `main` via l'inspecteur client.

Une modification du seul `client.js` peut être rechargée par HMR si `pnpm run dev:web` ou le watcher équivalent tourne. Sinon, un rafraîchissement de la page DSH peut suffire, mais le bundle doit avoir été reconstruit.

## Ajouter un module

1. `plugin/skills/<nom>/SKILL.md` avec frontmatter (`name`, `description`, `whenToUse`).
2. Entrée dans `catalog/catalog.json`.
3. `node plugin/scripts/build-catalog.mjs`.
4. Mettre à jour le compteur dans les tests (`14` → `15`) et `docs/SKILLS.md`.
5. Vérifier les doublons et les renvois.
6. Tester le chargement réel avec l'outil `skill`.

Un module doit rester focalisé. Si deux modules se répètent, fusionner plutôt qu'ajouter.

## Mettre à jour un skill

- Le provider relit le corps à chaque `get()`, donc une modification de texte est visible au prochain chargement, sans réinstallation.
- Le catalogue de session peut garder l'ancienne description jusqu'à une invalidation. Utiliser `slop_doctor action=refresh` ou redémarrer la session.
- Ne pas modifier le nom sans mettre à jour le catalogue et les tests.

## Connaissances

- Les fiches sont dans `knowledge/records/`.
- Les artefacts d'étude sont dans `knowledge/studies/`, ignorés par Git.
- Une fiche `observed` doit avoir une preuve ; une fiche `triangulated` doit avoir deux sources distinctes.
- Réviser plutôt que dupliquer ; archiver plutôt que supprimer.
- Ne jamais stocker de secrets, cookies, données personnelles ou captures privées.
- Les affirmations sur les outils externes doivent être datées et vérifiées.

## Licences

- Ne pas copier de texte ou de code d'un dépôt sans licence explicite.
- Pour MIT/Apache-2.0, conserver l'attribution et les notices ; pour Apache-2.0, conserver le NOTICE si fourni.
- Pour les licences custom (`NOASSERTION`), ne pas réutiliser ; s'inspirer uniquement d'idées non protégeables, sans reproduction.
- Revérifier les licences des assets (photos, icônes, fontes) séparément de la licence du dépôt.
- Mettre à jour `NOTICE.md` et `docs/SOURCES.md` à chaque nouvelle inspiration.

## Dépannage

| Symptôme | Cause probable | Action |
|---|---|---|
| Les skills n'apparaissent pas | bundle non installé, provider non chargé, session démarrée avant l'installation | vérifier `slop_doctor`, rouvrir une session |
| Le panneau n'apparaît pas | client non rechargé, `main` non enregistré, erreur de composant | inspecter `sidebar.panellist` et `main`, recharger la page, vérifier la console |
| Le bundle n'apparaît pas dans Plugins | racine installée avant le correctif `3340b6a`, paquet sans `dsh.bundle`, ou ancien paquet `end-ai-slop` non scopé | vérifier `package.json` racine, retirer l'ancien paquet, réinstaller la racine ou GitHub, redémarrer DSH |
| `slop_study` retourne `DEPENDENCY_MISSING` | `playwright-core` absent | `node plugin/scripts/setup.mjs` |
| `slop_study` retourne `BROWSER_NOT_FOUND` | Edge/Chrome absent | installer un navigateur ou définir `END_AI_SLOP_BROWSER_PATH` |
| Capture vide sur une page animée | contenu révélé au scroll ou après interaction | `primeScroll` est actif ; sinon utiliser des étapes de défilement et des captures d'étape |
| Diff trop bruyant | polices, antialiasing, contenu dynamique | masquer les zones dynamiques, fixer les données, ajuster le seuil, revoir le diff |
| `invalid output: value is not lossless JSON` | une valeur `undefined`/non finie dans un résultat | `losslessJson()` doit envelopper l'exécuteur ; ajouter un test |
| `slop_doctor` échoue sur `skills.registry` | snapshot incomplet ou conflit de nom | relancer, vérifier les conflits, `action=refresh` |
| Le bundle refuse de se réinstaller | déjà installé | `remove_bundle` puis `install_bundle` |

## Journal des décisions

Tenir un court journal dans `docs/VERIFICATION.md` ou un fichier dédié :

- date ;
- changement ;
- raison ;
- preuve ;
- impact sur les licences ou les dépendances.
