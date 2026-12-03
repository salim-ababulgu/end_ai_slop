# Tâche benchmark 01 — Atelier Fer & Encre

## Brief identique pour les deux variantes

Un atelier de typographie et de letterpress à Lyon, **Atelier Fer & Encre**, cherche une page unique pour obtenir des commandes auprès de maisons d'édition, d'institutions culturelles et de particuliers.

La page doit :

- présenter l'atelier et son approche artisanale ;
- montrer trois travaux (titre, commanditaire fictif, une phrase) ;
- expliquer la méthode en trois étapes ;
- permettre de prendre contact par courriel ;
- fonctionner sans JavaScript obligatoire, sans image externe, sans police distante ;
- être livrée en `index.html` + `styles.css` autonomes (pas de build, pas de CDN) ;
- être responsive (390, 768, 1440), sémantique, accessible au clavier, avec des contrastes vérifiables ;
- éviter le rendu générique de landing page SaaS : hero centré avec dégradé, trois cartes égales, copy « seamless / elevate », icônes décoratives.

## Contenu imposé (à réutiliser, pas à réinventer)

- Nom : Atelier Fer & Encre
- Ville : Lyon
- Accroche : « La lettre comme matière. »
- Trois travaux : « Cartographie des plis » (Éditions du Rhône), « Le silence des presses » (Musée de l'Imprimerie), « Papier de service » (Maison Verne).
- Méthode : composer, presser, relire.
- Contact : atelier@fer-encre.example
- Mention : atelier fictif pour un benchmark.

## Contraintes de production

- 3 fichiers maximum.
- Aucun asset binaire, aucune requête réseau.
- Aucun script obligatoire pour lire ou contacter.
- Aucune donnée personnelle réelle.
- Le rendu doit rester lisible en niveaux de gris.

## Livrables

```text
index.html
styles.css
direction.md      (variante avec système uniquement)
implementation.md (variante avec système uniquement)
```

La variante baseline ne produit ni `direction.md` ni `implementation.md`.

## Critères de réussite

1. La page est identifiable comme un atelier de letterpress, pas comme un SaaS.
2. La hiérarchie de lecture est immédiate.
3. Les parcours « comprendre → voir les travaux → contacter » sont évidents.
4. Aucun débordement horizontal, aucune cible < 24 px, aucun contrôle sans nom accessible.
5. Le rendu mobile conserve la direction et les actions.
6. Les décisions de la variante système sont traçables dans `direction.md` et `implementation.md`.
