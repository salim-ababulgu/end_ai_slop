# Audit des lacunes de compétences

Objectif : vérifier si les sources externes déjà auditées apportent une capacité **distincte** qui manque réellement, ou si le système peut être renforcé sans ajouter de skill.

## Matrice

| Capacité | Sources externes | Couverture actuelle | Lacune réelle | Décision |
|---|---|---|---|---|
| Analyse visuelle de références | taste-skill, UI/UX Pro Max, Better Web UI | `visual-design-analysis` + `slop_study` (faits calculés) | non | pas de nouveau skill |
| Inspection navigateur et interactions | Playwright, REA, RCS | `slop_study` + exploration bornée | partielle : iframes cross-origin, auth, lecteur d'écran | renforcer `slop_study`, pas de skill |
| Parcours UX | RCS, sources UX | `ux-journey-forensics`, étapes, ARIA, états | non | conserver |
| Direction artistique | Anthropic frontend-design, Better Web UI | `art-direction`, charte anti-slop | non | conserver |
| Comparaison de références | taste-skill, REA | `cross-reference-synthesis`, exemple réel | non | conserver |
| Design system / tokens | Design System Skills, UI/UX Pro Max | `design-system-engineering` | non | conserver |
| Implémentation frontend | RCS, Vercel guidelines | `frontend-implementation` | non | conserver |
| Régression visuelle | Playwright, Impeccable | `visual-regression-lab`, `slop_visual_diff` | non | conserver |
| Accessibilité | Digital Accessibility Skill, axe | `ux-accessibility-audit` | non | conserver |
| Critique et scoring | Impeccable, Anthropic | `design-critique` | scoring séparait mal mesurable/défaut/subjectif | renforcer le skill existant |
| Preuve et qualité | RCS, REA | `slop_gate`, `skill-integrity` | validité sémantique des preuves insuffisante | renforcer `slop_gate` |
| Mémoire et réutilisation | REA, sources design systems | `design-knowledge-engine`, `slop_knowledge` | doublons/contradictions/généralisations peu détectés | renforcer `slop_knowledge` |
| Benchmark | aucune source directe | absent | oui | ajouter un **harnais**, pas un skill |
| Export multi-agents | aucune source directe | absent | oui | ajouter un **export portable**, pas un skill |

## Conclusion

Aucune nouvelle compétence thématique n'est justifiée : les capacités manquantes sont des **outils** (validation sémantique, exploration, benchmark, export) ou des **renforcements** de modules existants. Ajouter un skill « benchmark » ou « audit de preuve » dupliquerait `skill-integrity` et `design-critique` sans apporter de méthode nouvelle.

Décisions :

1. Renforcer `slop_gate` avec des claims liés à des preuves typées et vérifiables.
2. Renforcer `slop_study` avec exploration, états et zones non observées.
3. Renforcer `design-critique` avec les trois registres et les scores justifiés.
4. Renforcer `slop_knowledge` avec doublons, contradictions et généralisations.
5. Ajouter un harnais de benchmark et un export portable, hors du catalogue de skills.
6. Ne pas ajouter de skill redondant.

## Limites

- Cette matrice est une décision de conception, pas une preuve que chaque source a été exécutée.
- Les sources externes restent des méthodes inspectées ; aucune n'est installée.
- Une future source pourrait justifier un skill si elle couvre une capacité absente **et** si la méthode est distincte, testable et maintenable.
