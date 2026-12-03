# Exemple de critique appliquée

Cet exemple applique `design-critique` aux artefacts du benchmark. Il montre la séparation entre **mesurable**, **défaut** et **subjectif**, au lieu d’une grille décorative.

## Ce qui est mesurable

| Fait | A | B | Source |
|---|---:|---:|---|
| Violations axe | 0 | 0 | `benchmark/pilot/review/*/axe-desktop.json` |
| Débordement desktop | 0 px | 0 px | `facts-desktop.json` |
| Débordement mobile | 0 px | 0 px | `facts-mobile.json` |
| Cibles < 24 px | 0 | 0 | `facts-desktop.json` |
| Contraste minimal échantillonné | ≥ 5,1:1 | ≥ 6,44:1 | `facts-desktop.json` |
| Palier 768 capturé | oui | oui | `tablet.png` |
| `h1` | 1 | 1 | `facts-desktop.json` |

Ces chiffres ne sont pas des notes. Ils disent seulement que les deux artefacts sont solides sur ces axes. Ils ne disent pas laquelle des deux directions est la bonne.

## Ce qui est un défaut de conception

- **A** propose un `mailto:` pré-rempli dans le hero et un second en pied de page. Le parcours « comprendre → contacter » est direct.
- **B** place le contact après les travaux et la méthode, à environ 87 % de la page ; la navigation « CONTACT » reste accessible, mais l’action principale n’est pas visible au premier écran. C’est un **défaut de parcours** par rapport au brief « permettre de prendre contact », pas une préférence.

Ce défaut explique l’écart de la revue aveugle : A 4/4/4/4/4 (4,00), B 4/3/4/4/4 (3,80). Les autres critères sont au même niveau.

## Ce qui est subjectif

- La composition asymétrique de B, avec un grand vide à gauche et un titre à droite, est un parti pris. On peut préférer A ou B ; ce n’est pas un défaut mesurable.
- La densité éditoriale de A est plus forte ; B est plus compact. Les deux tiennent leur direction.
- Le choix d’une serif humaniste plutôt que d’une autre famille est une question de direction, pas de conformité.

Ces préférences ne doivent pas modifier la note d’un défaut. Elles peuvent être consignées dans `subjectiveNote`, pas dans `score`.

## Ce que la critique ne remplace pas

- Le test utilisateur.
- Le lecteur d’écran.
- La validation 768/390 au-delà des captures.
- La décision éditoriale sur le bon niveau de contact.

## Conclusion

La critique n’est pas un label « mesurable / défaut / subjectif » posé sur une grille. Elle a produit un finding actionnable : **B doit exposer un contact plus tôt**. C’est ce type d’observation qui peut justifier une itération du système ; le score seul ne la justifie pas.
