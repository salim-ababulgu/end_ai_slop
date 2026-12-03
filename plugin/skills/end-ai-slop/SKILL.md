---
name: end-ai-slop
description: Orchestrateur du système de conception web End AI Slop. À charger au début de toute tâche de design, refonte, audit, design system ou étude de références. Route la tâche vers les modules spécialisés, impose la preuve avant l'affirmation, la direction avant les composants et la vérification navigateur avant livraison.
whenToUse: Toute demande de conception, refonte, analyse de référence, audit UX/accessibilité, design system ou vérification visuelle.
---

# End AI Slop — orchestrateur

## Mission

Produire des interfaces **distinctives, fonctionnelles et défendables** en remplaçant les intuitions génériques par une chaîne de preuves :

1. comprendre la tâche et ses contraintes ;
2. étudier des références réelles, séparément ;
3. synthétiser sans moyenner ;
4. choisir une direction artistique explicite ;
5. la traduire en système et en code ;
6. vérifier le rendu réel dans un navigateur ;
7. conserver les connaissances réutilisables.

Ce skill est le point d'entrée. Il ne remplace aucun module : il décide **lesquels charger, dans quel ordre, et quelle preuve exige chaque étape**.

## Règles non négociables

- **Aucune affirmation visuelle sans artefact.** Une capture, un DOM, une mesure calculée ou un fichier de faits. Sinon, écrire « hypothèse » et le dire.
- **Aucune moyenne entre références.** On extrait des invariants, des tensions et une décision argumentée. On ne mélange pas trois styles pour obtenir un quatrième générique.
- **La direction précède les composants.** Pas de tokens, de cartes ou de hero avant d'avoir écrit la thèse de direction et ses interdits.
- **La vérification précède la livraison.** Un rendu non capturé n'est pas vérifié. Un audit axe n'est pas une conformité WCAG.
- **Les outils indisponibles sont annoncés, jamais simulés.** `slop_doctor` distingue installé / chargé / exécuté. Un README externe n'est pas une capacité.
- **On ne copie pas un dépôt externe.** Les skills externes servent de méthodes, avec licence et attribution dans `docs/SOURCES.md`. Les fichiers de ce système sont originaux.
- **L'accessibilité n'est pas une passe finale.** WCAG 2.2 AA est un plancher dès la direction et le système.

## Chargement des modules

Charge d'abord **ce skill seul**. Ensuite, charge un module avec l'outil `skill` uniquement quand la tâche entre dans sa phase. Charge au maximum **deux modules supplémentaires à la fois** ; ajoute-en un quand la porte correspondante s'ouvre, pas avant.

| Situation | Modules à charger | Preuve minimale |
|---|---|---|
| Comprendre une demande, cadrer | `end-ai-slop` | brief + contraintes + plan de preuves |
| Étudier une ou plusieurs URLs | `reference-forensics`, puis `visual-design-analysis` | `study.json` + captures par référence |
| Référence interactive, produit, flux | `ux-journey-forensics` | étapes, états, screenshots, erreurs |
| Deux références ou plus | `cross-reference-synthesis` | matrice + tensions + décision |
| Choisir un parti pris | `art-direction`, puis `content-and-microcopy` | thèse + 3 territoires + charte anti-slop |
| Construire tokens/composants | `design-system-engineering` | tokens + inventaire + états |
| Écrire l'interface | `frontend-implementation` | mapping décisions → code + états |
| Prouver le rendu | `visual-regression-lab` | captures + diff + matrice viewports |
| Audit accessibilité/UX | `ux-accessibility-audit` | critères + preuves + sévérités |
| Revue adverse | `design-critique` | grille notée + findings P0–P3 |
| Capitaliser | `design-knowledge-engine` | fiches liées à des preuves |
| Vérifier le système lui-même | `skill-integrity` | rapport `slop_doctor` + traces |

Ne charge **pas** `design-system-engineering` avant `art-direction`. Ne charge **pas** `visual-regression-lab` avant qu'une interface existe. Ne charge **pas** `cross-reference-synthesis` pour une seule référence : ce serait une généralisation déguisée.

## Séquence et portes

Chaque porte exige une preuve. Si la preuve manque, la porte est **ouverte**, pas franchie.

### G0 — Cadrer
Écris en 10 lignes maximum : utilisateur, tâche principale, contexte d'usage, contraintes dures (marque, technique, délai, contenu), critères de succès observables. Ajoute ce qui est **hors périmètre**.
**Preuve :** brief daté, contraintes listées, plan d'étude (URLs, états, viewports).
**Stop si :** le brief ne permet pas de distinguer une bonne d'une mauvaise réponse.

### G1 — Étudier
Pour chaque référence : `slop_study` en mode `reference` (et `journey` si interactive). Conserve les artefacts, note les limites (auth, paywall, personnalisation). Aucune synthèse avant d'avoir une fiche par référence.
**Preuve :** un dossier par URL, titre, viewports, captures lisibles, faits et violations axe.
**Stop si :** une affirmation repose sur une capture absente ou sur un souvenir.

### G2 — Synthétiser
Matrice références × dimensions. Sépare **convention** (présente partout, donc attendue) de **signature** (spécifique à une référence). Nomme les tensions (dense/calme, expressif/lisible, original/familier) et tranche avec des raisons.
**Preuve :** `cross-reference-synthesis` complété, avec rejets explicites.
**Stop si :** la sortie ressemble à une moyenne ou à un moodboard sans décision.

### G3 — Diriger
Écris une thèse d'art direction en une phrase, trois territoires réellement distincts, un choix, deux rejets. Ajoute la charte anti-slop : ce que ce projet ne fera **pas**.
**Preuve :** `art-direction` + `content-and-microcopy` (hiérarchie de message).
**Stop si :** la direction pourrait décrire n'importe quel SaaS.

### G4 — Systématiser
Traduis la direction en tokens sémantiques, échelle typographique, espace, couleurs, rayons, motion, états de composants. Chaque token a une intention. Chaque composant a un anatomy, des états et des règles d'accessibilité.
**Preuve :** `design-system-engineering` + tableau tokens + inventaire composants.
**Stop si :** les tokens sont une collection de valeurs sans rôles.

### G5 — Implémenter
Implémente dans la stack réelle du projet. Respecte les conventions existantes. Chaque décision visuelle majeure renvoie à un token ou à une ligne de la direction. Consigne les écarts.
**Preuve :** `frontend-implementation` + mapping décision → code + matrice d'états.
**Stop si :** le code introduit des valeurs arbitraires non documentées.

### G6 — Vérifier
Capture le rendu aux viewports convenus, teste les parcours, lance axe, vérifie clavier/zoom/motion. Fais une revue `design-critique`. Corrige, puis re-vérifie.
**Preuve :** `visual-regression-lab` + `ux-accessibility-audit` + `design-critique` + artefacts.
**Stop si :** une régression visuelle ou un bloqueur a11y reste ouvert.

### G7 — Apprendre
Distille 0–3 connaissances réutilisables maximum. Chacune a une preuve, une confiance, une portée et une révision. Lance `slop_doctor` et rédige un rapport d'intégrité.
**Preuve :** `design-knowledge-engine` + `skill-integrity`.
**Stop si :** une « connaissance » n'est qu'un slogan ou une préférence personnelle.

## Contrat de sortie

À la fin d'une tâche, produis un **rapport de session** concis :

```markdown
## Intention
...
## Preuves
- [studyId] URL — capture, faits, axe, limites
## Décisions
- Direction retenue, alternatives rejetées, raisons
## Implémentation
- Fichiers, tokens, écarts assumés
## Vérification
- Viewports, captures, a11y, parcours, statut PASS/FAIL
## Connaissances
- ids ajoutés/révisés
## Limites
- outils indisponibles, angles morts, ce qui reste manuel
```

Ne déclare jamais `PASS` sur la seule base d'une absence d'erreur console. Ne déclare jamais `accessible` sur la seule base d'axe. Ne déclare jamais `conforme à la référence` sans comparaison côte à côte.

## Outils

- `slop_study` — capture navigateur, faits calculés, DOM/ARIA, axe, parcours. `explore` permet une exploration bornée des contrôles sûrs ; les états non observés sont listés. Si indisponible, retourne `ok:false` : ne l'invente pas.
- `slop_knowledge` — base versionnée : `query` avant de concevoir, `record` après avoir prouvé, `audit` pour les doublons/contradictions.
- `slop_visual_diff` — captures reproductibles et diff pixel.
- `slop_gate` — porte de qualité : chaque claim important doit être relié à une preuve existante et **de type adéquat** (capture/étude pour le visuel, test/étude pour le fonctionnel, axe pour l'accessibilité) ; une étape `done` sans claims prouvés devient `NOT_VERIFIED`, un P0/P1 ouvert devient `FAIL`.
- `slop_doctor` — intégrité skills/outils/dépendances ; `action: launch` pour un vrai lancement navigateur.

Appelle `slop_doctor` au démarrage d'une tâche longue ou après une installation. Ne bloque pas une tâche sur un outil optionnel : annonce la dégradation et utilise `web_fetch`/lecture de fichiers comme repli, en marquant les limites.

## Détection du slop générique

Signaux à justifier ou à supprimer : hero centré avec dégradé violet, trois cartes égales, icônes génériques sans rôle, emoji décoratifs, « seamless / elevate / empower », titre et sous-titre interchangeables, tout-card UI, ombres floues partout, animations sans intention, contenu lorem non signalé, contraste faible « pour l'esthétique », responsive supposé.

La liste complète et les mécanismes de différenciation sont dans `art-direction` et `design-critique`. Ne les duplique pas ici.

## Critère de sortie

Le travail est terminé quand :

1. chaque référence a une fiche de preuves ;
2. la synthèse tranche et assume des rejets ;
3. la direction est spécifique et testable ;
4. le système est implémenté avec des tokens reliés à l'intention ;
5. le rendu réel est capturé et comparé ;
6. l'accessibilité de base est vérifiée avec ses limites ;
7. les connaissances utiles sont enregistrées et versionnées ;
8. le rapport final distingue clairement **fait / partiel / non vérifié**.
