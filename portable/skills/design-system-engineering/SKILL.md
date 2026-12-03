---
name: design-system-engineering
description: Traduire une direction artistique en système cohérent et implémentable. Tokens primitifs et sémantiques, échelle typographique fluide, espace, couleur, formes, motion, composants, états, thèmes et gouvernance. À charger après validation de la direction et avant l'implémentation.
whenToUse: Créer ou refondre un design system, définir des tokens, harmoniser des composants, préparer un thème clair/sombre, corriger une incohérence d'interface.
---

# Ingénierie du design system

## Objectif

Un design system n'est pas une bibliothèque de composants. C'est un **ensemble de décisions reliées** entre intention, tokens, composants et code. S'il ne permet pas de dire « cette valeur est fausse », ce n'est pas un système.

## Prérequis

- Direction artistique validée (`art-direction`) : thèse, signatures, interdits.
- Stack et conventions du projet connues.
- Contenus réels et états réels listés (`ux-journey-forensics`).
- Contraintes d'accessibilité et de performance.

## Architecture en trois couches

1. **Primitifs** — valeurs brutes : palette, échelles, familles, durées, rayons. Pas d'usage direct dans les composants.
2. **Sémantiques** — rôles : `surface`, `surface-raised`, `text`, `text-muted`, `border`, `accent`, `focus`, `success`, `warning`, `danger`, `space-section`, `text-body`, `motion-enter`.
3. **Composants** — décisions locales documentées : `button-height`, `card-padding`, `dialog-radius`. Elles pointent vers les sémantiques.

Une valeur codée en dur dans un composant est une exception documentée ou une dette.

## Tokens

### Nommage

```text
color.<catégorie>.<rôle>.<variante>
type.<rôle>.<propriété>
space.<échelle>
radius.<taille>
shadow.<élévation>
motion.<rôle>.<propriété>
```

Exemples : `color.surface.canvas`, `color.text.muted`, `type.body.size`, `space.section`, `radius.control`, `motion.enter.duration`.

### Couleur

- Commence par les rôles, pas par une palette de marque.
- 1 surface de base, 1–2 surfaces élevées, 1 texte, 1 texte secondaire, 1 bordure, 1 accent, 4 états (focus, succès, avertissement, erreur).
- Vérifie les contrastes dans **tous** les thèmes avant de figer.
- Le dark mode n'est pas une inversion : les accents, les surfaces et les ombres se rééquilibrent.
- Si tu utilises OKLCH, définis les paliers et vérifie le gamut ; ne te fie pas à une formule magique.

### Typographie

- 2 à 4 rôles dominants, pas 12.
- Échelle fluide avec `clamp()` : borne min, préférence `vw`, borne max.
- Interlignage lié à la taille : plus serré pour le display, plus ouvert pour le corps.
- Mesure cible : 45–75 caractères.
- Prévois les fallbacks et le chargement (`font-display`, preload raisonné).
- Teste les langues longues, les accents, les chiffres.

### Espace

- Une échelle unique, par exemple 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Des rôles : `space.inline`, `space.stack`, `space.section`, `space.page`.
- La densité est une décision de produit, pas un accident de marges.

### Forme et élévation

- 3 rayons maximum, chacun avec un rôle.
- 2 élévations maximum ; si une ombre ne communique pas une hiérarchie, supprime-la.
- Bordures : structure ou décoration, pas les deux.

### Mouvement

- Tokens de durée et d'easing : `fast` 120–160 ms, `base` 180–240 ms, `slow` 280–400 ms.
- Le mouvement explique un changement d'état ; il ne décore pas un chargement.
- Respecte `prefers-reduced-motion` : réduis ou supprime, ne laisse pas une animation indispensable.

## Format de tokens

Utilise un JSON lisible, versionnable, convertible vers CSS/Tailwind/autre :

```json
{
  "$schema": "design-tokens.v1",
  "color": {
    "surface": { "canvas": { "$value": "#f5f1e8", "$type": "color" } },
    "text": { "primary": { "$value": "#1d1d1b", "$type": "color" } }
  },
  "type": {
    "body": {
      "size": { "$value": "1rem", "$type": "dimension" },
      "lineHeight": { "$value": "1.6", "$type": "number" }
    }
  }
}
```

Règles :

- un token = une intention, pas une valeur isolée ;
- pas de tokens orphelins ;
- pas de composants qui référencent des primitifs directement ;
- chaque thème surcharge les sémantiques, pas les primitifs.

## Composants

Pour chaque composant, documente :

```markdown
## Button
Anatomie : conteneur, label, icône optionnelle, indicateur de chargement.
Variantes : primary, secondary, ghost, danger.
Tailles : sm, md, lg.
États : default, hover, focus-visible, active, disabled, loading, success.
Accessibilité : <button> natif, nom accessible, aria-busy en chargement, focus non supprimé.
Contenu : verbe + objet ; pas de label vide.
Tokens : ...
Interdits : ...
```

### Règles

- Un composant doit avoir un rôle unique et un nom qui le décrit.
- Ne crée pas un composant pour deux usages divergents ; compose.
- Ne surcharge pas un composant avec 14 variantes ; extrais une primitive.
- Chaque état interactif est implémenté, pas seulement dessiné.
- Les tailles de cible respectent 24×24 px minimum (AA) et 44×44 px en tactile quand c'est possible.
- Le focus visible est un état de première classe.
- Le disabled n'est pas une excuse pour retirer le contraste ou le sens.

## Inventaire et couverture

Maintiens un tableau :

| Composant | Usage | Variantes | États | Propriétaire | Testé |
|---|---|---|---|---|---|

Un composant sans test d'état n'est pas couvert. Un composant utilisé hors de son usage documenté est une dette.

## Gouvernance

- **Source de vérité** : un fichier de tokens, pas cinq.
- **Versionnement** : change log des décisions, pas seulement des valeurs.
- **Dépréciation** : un token ou composant remplacé a une date, un remplaçant et une migration.
- **Revue** : toute nouvelle valeur doit être justifiée par un usage ; sinon elle utilise l'existant.
- **Documentation** : anatomy, états, accessibilité, exemples faux/vrai.
- **Synchronisation** : le code généré depuis les tokens est vérifié en CI, pas mis à jour à la main.

## Anti-patterns

- Une palette de 47 couleurs sans rôles.
- Des tokens nommés d'après la valeur (`gray-500`) utilisés partout.
- Des composants qui codent des marges en dur.
- Un dark mode obtenu par filtre CSS.
- Des variantes qui divergent sur les états.
- Une doc qui montre des captures mais pas le comportement.
- Un design system qui n'est jamais utilisé par le produit réel.

## Critère de sortie

Le système est prêt quand :

1. chaque token a un rôle et un usage ;
2. les contrastes sont vérifiés dans les thèmes ;
3. chaque composant a ses états et son accessibilité ;
4. les tokens sont la seule source des valeurs ;
5. la dérive est détectable (lint, revue, tests) ;
6. un développeur peut implémenter un écran sans inventer de valeur.
