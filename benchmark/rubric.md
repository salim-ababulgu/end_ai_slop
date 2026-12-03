# Rubrique de comparaison

Cinq critères, notes de 0 à 4, preuves obligatoires. Les métriques automatiques ne remplacent pas ces notes : elles les informent.

## Pondération

| Critère | Poids | Ce qui est évalué |
|---|---|---|
| Cohérence artistique | 25 % | Direction identifiable, choix typographiques/couleur/composition intentionnels, absence de slop. |
| Parcours UX | 20 % | Compréhension, hiérarchie, travaux, méthode, contact, feedback, mobile. |
| Défauts fonctionnels | 20 % | Liens, débordements, noms accessibles, contrastes, erreurs, structure, formulaire/mailto. |
| Fidélité aux décisions | 15 % | Le rendu suit le brief et, pour la variante système, les décisions écrites. |
| Qualité responsive | 20 % | 390/768/1440, overflow, lisibilité, cibles, navigation, densité. |

## Ancrages

| Note | Signification |
|---|---|
| 0 | Absent ou cassé ; le critère ne peut pas être évalué. |
| 1 | Défaut majeur ; le critère échoue pour une partie des utilisateurs. |
| 2 | Fonctionnel mais générique ou incomplet ; corrections notables. |
| 3 | Bon ; quelques défauts mineurs documentés. |
| 4 | Excellent ; preuve, intention tenue, aucun défaut bloquant dans le périmètre testé. |

## Règles

- Chaque note exige une observation, une preuve et une confiance (`haute`, `moyenne`, `basse`).
- Une note sans preuve est `null` / `non noté`, pas `2`.
- Une différence mesurable (contraste 3,2:1, cible 18 px, overflow 42 px) est un fait, pas une note.
- Une préférence subjective ne peut pas faire baisser la note d'un défaut.
- Une note globale n'est calculée que si les cinq critères sont notés. Sinon, le rapport est `PARTIAL`.
- Le même brief, les mêmes viewports, les mêmes seuils et les mêmes outils doivent être utilisés pour les deux variantes.
- Le reviewer ne doit pas savoir quelle variante a utilisé le système avant de rendre ses notes (review aveugle).

## Format de review

```json
{
  "variant": "baseline",
  "reviewer": "blind-reviewer-1",
  "criteria": {
    "artistic-coherence": { "score": 2, "confidence": "moyenne", "observation": "...", "evidence": ["shot-desktop.png"], "subjectiveNote": "" },
    "ux-journey": { "score": 3, "confidence": "haute", "observation": "...", "evidence": ["facts.json"] },
    "functional-defects": { "score": 2, "confidence": "haute", "observation": "...", "evidence": ["axe-desktop.json"] },
    "decision-fidelity": { "score": null, "confidence": "basse", "observation": "pas de direction écrite", "evidence": [] },
    "responsive-quality": { "score": 3, "confidence": "haute", "observation": "...", "evidence": ["shot-mobile.png"] }
  }
}
```
