# Catalogue des skills

14 modules, chargés à la demande par l'outil `skill` de DSH. L'orchestrateur est le seul à charger au départ ; les autres s'ajoutent quand la tâche entre dans leur phase, sans dépasser deux modules supplémentaires à la fois.

## Table

| # | Skill | Phase | Déclencheur | Preuve de sortie | Outils |
|---|---|---|---|---|---|
| 1 | `end-ai-slop` | Cadrer | Toute tâche de design, refonte, audit, design system | Brief, plan de preuves, portes, rapport final | — |
| 2 | `reference-forensics` | Analyser | Une ou plusieurs URLs à étudier | `study.json`, captures, fiche par référence, limites | `slop_study`, `slop_knowledge` |
| 3 | `visual-design-analysis` | Analyser | Captures disponibles, besoin d'interprétation | 9–15 observations mesurées, principes, rejets | `slop_study` |
| 4 | `ux-journey-forensics` | Analyser | Produit, flux, interface interactive | Carte de parcours, états, contrat d'interaction | `slop_study` |
| 5 | `cross-reference-synthesis` | Synthétiser | ≥ 2 références ou observations | Matrice, tensions, décision, rejets | `slop_knowledge` |
| 6 | `art-direction` | Diriger | Avant tokens/composants/layout | Thèse, 3 territoires, 3 signatures, charte anti-slop | `slop_knowledge` |
| 7 | `content-and-microcopy` | Diriger | Le texte porte l'interface | Hiérarchie de message, voix, microcopy, interdits | — |
| 8 | `design-system-engineering` | Systématiser | Direction validée | Tokens, composants, états, gouvernance | — |
| 9 | `frontend-implementation` | Implémenter | Écriture/modification d'interface | Mapping décisions → code, écarts, états | `slop_visual_diff`, `slop_study` |
| 10 | `visual-regression-lab` | Vérifier | Après implémentation ou refonte | Matrice de captures, diffs, baselines | `slop_visual_diff`, `slop_study` |
| 11 | `ux-accessibility-audit` | Vérifier | Avant livraison, changement d'interaction | Findings WCAG, tests manuels, non testés | `slop_study` |
| 12 | `design-critique` | Vérifier | Jalon de direction, avant livraison | Grille notée, P0–P3, statut de livraison | `slop_study`, `slop_visual_diff` |
| 13 | `design-knowledge-engine` | Apprendre | Avant conception et après étude | Fiches, confiance, portée, révisions | `slop_knowledge` |
| 14 | `skill-integrity` | Apprendre | Démarrage, installation, conclusion | Rapport d'intégrité, étapes non exécutées | `slop_doctor`, `slop_gate` |

## Portes et preuves minimales

| Porte | Question | Preuve minimale | Échec typique |
|---|---|---|---|
| G0 Cadrer | Le problème est-il décidable ? | Brief, contraintes, plan d'étude | Demande vague, périmètre illimité |
| G1 Étudier | Chaque référence a-t-elle une fiche ? | Dossier par URL + captures | Synthèse prématurée |
| G2 Synthétiser | Une décision est-elle argumentée ? | Matrice + tensions + rejets | Moodboard sans choix |
| G3 Diriger | La direction est-elle spécifique ? | Thèse + 3 territoires + charte | Direction interchangeable |
| G4 Systématiser | Les valeurs ont-elles des rôles ? | Tokens + composants + états | Collection de valeurs |
| G5 Implémenter | Le code suit-il les décisions ? | Mapping + états + écarts | Valeurs arbitraires |
| G6 Vérifier | Le rendu réel est-il prouvé ? | Captures + a11y + critique | « Ça marche » sans capture |
| G7 Apprendre | La connaissance est-elle réutilisable ? | Fiches + intégrité | Slogans, doublons |

## Routage par tâche

| Tâche | Modules |
|---|---|
| Étudier des références | `end-ai-slop` → `reference-forensics` → `visual-design-analysis` → `ux-journey-forensics` si interactif → `design-knowledge-engine` |
| Créer un site | `end-ai-slop` → `art-direction` → `content-and-microcopy` → `design-system-engineering` → `frontend-implementation` → `visual-regression-lab` + `ux-accessibility-audit` + `design-critique` |
| Refonte | `end-ai-slop` → `reference-forensics` → `cross-reference-synthesis` → `art-direction` → `frontend-implementation` → `visual-regression-lab` → `ux-accessibility-audit` |
| Audit | `end-ai-slop` → `design-critique` → `ux-accessibility-audit` → `visual-regression-lab` |
| Design system | `end-ai-slop` → `design-system-engineering` → `frontend-implementation` |
| Correction ciblée | `end-ai-slop` → `frontend-implementation` → `visual-regression-lab` (+ a11y si interaction) |
| Vérifier l'installation | `skill-integrity` |

## Budget de contexte

- L'orchestrateur fait environ 5 000 tokens ; les modules 1 500 à 3 000.
- Charger les 14 modules d'un coup gaspille du contexte et dilue les priorités.
- Charger deux modules au début, puis ajouter un module par porte.
- Ne charger `reference-forensics` que si une URL doit vraiment être étudiée, pas pour « s'inspirer ».
- Ne charger `visual-regression-lab` que si une interface existe.
- Les références détaillées (`skills/*/references/*.md`) ne sont pas fournies dans cette version ; les modules sont autosuffisants.

## Critères d'un bon module

1. Un objectif unique et un déclencheur clair.
2. Une méthode ordonnée, pas une liste d'opinions.
3. Des preuves exigées, avec un critère de sortie.
4. Des limites explicites.
5. Des renvois aux autres modules sans duplication.
6. Une taille compatible avec le chargement à la demande.

## Ajouter un module

1. Créer `plugin/skills/<nom>/SKILL.md` avec le frontmatter DSH.
2. Ajouter une entrée dans `catalog/catalog.json` (titre, phase, résumé, déclencheur, outils).
3. Relancer `node plugin/scripts/build-catalog.mjs`.
4. Ajouter le nom dans les tests si le nombre de skills change (le test attend 14).
5. Mettre à jour ce catalogue et `docs/VERIFICATION.md`.
6. Relancer `node plugin/test/unit.test.mjs`, puis `slop_doctor` après réinstallation.
