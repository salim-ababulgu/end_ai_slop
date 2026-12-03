# Pilote Atelier Fer & Encre

## Ce qui a été produit

| Bras | Producteur | Skills | Fichiers |
|---|---|---|---|
| A (baseline) | sous-agent `bench-baseline`, sans skill | aucun | `baseline/index.html`, `baseline/styles.css` |
| B (système) | sous-agent `bench-system`, avec skills chargés | `end-ai-slop`, `art-direction`, `design-system-engineering`, `frontend-implementation` | `system-agent/index.html`, `system-agent/styles.css`, `direction.md`, `implementation.md` |

Les deux agents ont reçu le même brief et les mêmes contraintes. Aucun n’a lancé de navigateur ; les deux ont déclaré cette limite. Le producteur du bras système a documenté ses décisions dans `system-agent/direction.md` et `system-agent/implementation.md`.

## Revue

Les artefacts ont été copiés sous `review/A` et `review/B` avec des noms neutres, sans les fichiers de direction, pour une revue aveugle. Le reviewer ne connaissait pas la correspondance A/B. La correspondance n’est révélée qu’ici, après la revue.

Les scores et observations sont dans `reviews.json`. Le rapport `results/report.md` reprend les métriques et les scores A/B sans révéler la correspondance.

## Résultat du pilote

Les métriques objectives sont **à égalité** : 0 violation axe, 0 débordement, 0 cible &lt; 24 px, 0 contrôle sans nom, 0 saut de titre, 0 erreur console pour les deux.

La revue aveugle donne :

| Critère | A (baseline) | B (système) |
|---|---:|---:|
| Cohérence artistique | 4 | 4 |
| Parcours UX | 4 | 3 |
| Défauts fonctionnels | 4 | 4 |
| Fidélité aux décisions | 4 | 4 |
| Qualité responsive | 4 | 4 |
| **Pondéré** | **4,00** | **3,80** |

Le seul écart est un **défaut de parcours** en B : le contact n’apparaît qu’à ~87 % de la page, alors que A propose un `mailto:` dès le hero. Ce n’est pas une préférence subjective ; c’est un écart par rapport au brief.

**Conclusion honnête : ce pilote ne démontre pas une supériorité du système.** Il montre qu’un agent sans skill peut produire une excellente page, et que le système n’améliore pas automatiquement le rendu. La valeur démontrée du système est ailleurs : preuves typées, refus des claims non étayés, exploration, mémoire vérifiable. L’itération suivante devrait corriger le CTA et rejouer la revue.

## Limites du pilote

- Un seul artefact par bras : ce n’est pas une étude statistique.
- Les deux agents n’avaient pas de navigateur ; `slop_study` a mesuré les fichiers finaux a posteriori.
- Le brief est unique (letterpress). Les conclusions ne se généralisent pas.
- Le reviewer est un modèle, pas un panel d’utilisateurs ; ses scores sont contextualisés.
- Aucun test lecteur d’écran, autre navigateur ou zoom 200 %.
- Le bras système a chargé les skills mais n’a pas exécuté `slop_study` pendant la génération ; il a donc moins de preuves de référence qu’un run complet.

## Reproduire

```powershell
node benchmark/evaluate.mjs --baseline benchmark/pilot/baseline --system benchmark/pilot/system-agent
node benchmark/evaluate.mjs --review benchmark/pilot/reviews.json
```
