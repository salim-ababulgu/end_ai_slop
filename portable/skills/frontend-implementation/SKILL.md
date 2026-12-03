---
name: frontend-implementation
description: Implémenter fidèlement une direction et un design system dans la stack réelle du projet. Découverte de la stack, HTML sémantique, responsive, états, performance, accessibilité et traçabilité des écarts. À charger dès qu'on écrit ou modifie l'interface.
whenToUse: Coder un écran, intégrer une maquette, corriger un rendu, refondre un composant, brancher un design system.
---

# Implémentation frontend

## Objectif

Le code est la dernière preuve de la direction. Il ne doit pas « réinterpréter » silencieusement les décisions. Chaque écart est soit corrigé, soit documenté avec une raison.

## Avant d'écrire

### 1. Découvrir la stack

- framework, routeur, rendu (SSR/CSR/statique) ;
- styling : CSS modules, Tailwind, styled-components, CSS natif, tokens existants ;
- bibliothèque de composants et conventions ;
- gestion d'état, formulaires, i18n ;
- scripts : dev, build, lint, typecheck, tests, visual tests ;
- contraintes : navigateurs cibles, performance, CSP, images, déploiement.

N'introduis pas une dépendance ou un pattern étranger sans raison. Le meilleur code est celui qui ressemble au projet.

### 2. Lire les décisions

- brief et critères de succès ;
- direction : thèse, signatures, interdits ;
- tokens et inventaire composants ;
- contrat d'interaction : états et scénarios ;
- contenus réels et longueurs.

Si une décision manque, ne l'invente pas en silence : propose une valeur, note-la comme hypothèse, ou remonte la question.

## Contrat de fidélité

Maintiens un mapping :

| Décision | Source | Implémentation | Écart | Raison |
|---|---|---|---|---|
| Type display | direction | `--type-display` | non | — |
| Densité | système | `space.section` | oui | contenu plus long |

Un écart non listé est un bug de fidélité. Un écart répété est une décision non assumée.

## HTML sémantique

- Un seul `h1` par page, hiérarchie de titres continue.
- `header`, `nav`, `main`, `aside`, `footer` quand ils ont un rôle.
- Boutons pour les actions, liens pour la navigation. Jamais un `div` cliquable.
- Formulaires : `label` associé, `name`, `autocomplete`, `type` correct, erreurs liées par `aria-describedby`.
- Images : `alt` utile ou `alt=""` si décoratif ; dimensions pour éviter le CLS.
- Tableaux de données : `th`, `scope`, légende si nécessaire.
- Langue : `lang` sur `html`, changements de langue marqués.
- Pas d'`aria-*` pour compenser un HTML incorrect.

## Mise en page et responsive

- Commence par le contenu, pas par les breakpoints.
- Utilise des layouts intrinsèques : `flex`, `grid`, `minmax`, `clamp`, `container queries` si la stack le permet.
- Une seule échelle d'espace ; pas de marges magiques par écran.
- Teste au moins : 320, 390, 768, 1024, 1440, 1920 et zoom 200 %.
- Pas de scroll horizontal involontaire ; pas de texte coupé ; pas de contenu masqué sans alternative.
- Les images et vidéos gardent un ratio ; les composants ne sautent pas au chargement.
- Navigation mobile : une action principale reste accessible, le menu piège le focus correctement.

## États

Implémente les états, pas seulement le repos :

- hover, focus-visible, active, disabled, loading, error, success, empty, read-only, selected.
- Focus visible : `:focus-visible` avec un contour contrasté, jamais `outline: none` sans remplacement.
- Chargement : `aria-busy`, désactivation des actions, dimensions stables.
- Erreur : message local, association au champ, conservation des données.
- Succès : confirmation persistante pour les actions critiques.
- Empty : explication + action.

Un état non implémenté est un état par défaut du navigateur.

## Accessibilité d'implémentation

- Ordre de tabulation = ordre visuel.
- Pas de `tabindex` positif.
- Dialogues : focus initial, piège, Échap, retour du focus, `aria-modal` si nécessaire.
- Menus : rôles et clavier conformes, ou composant natif.
- Contraste : vérifier les couleurs réelles, y compris placeholder et disabled.
- Cibles tactiles : 24×24 px minimum, 44×44 px recommandé.
- `prefers-reduced-motion` : transitions réduites ou supprimées.
- Zoom 200 % : pas de perte de contenu ni de fonction.
- Messages dynamiques : `role="status"` ou `aria-live` pertinent, sans double annonce.

## Performance

Budgets à adapter au projet, jamais ignorés :

- LCP < 2,5 s sur mobile réel ;
- CLS < 0,1 ;
- INP < 200 ms ;
- JS initial raisonnable, images dimensionnées et compressées, polices limitées ;
- pas de script bloquant inutile ; chargement différé pour le hors-écran.

Mesure avant/après. Ne prétends pas « rapide » sans mesure.

## Anti-généricité dans le code

- Pas de valeurs magiques répétées : tokens ou constantes.
- Pas de composant fourre-tout qui fait tout et son inverse.
- Pas de copier-coller de trois cartes identiques pour des contenus différents.
- Pas de contenu lorem en production ; si un placeholder est nécessaire, marque-le clairement.
- Pas de styles inline pour contourner le système.
- Pas de commentaires qui répètent le code ; documente les décisions.

## Tests et vérification

- Typecheck et lint passent.
- Tests unitaires des comportements critiques.
- Tests d'intégration des parcours clés.
- Test visuel aux viewports convenus (`visual-regression-lab`).
- Audit accessibilité (`ux-accessibility-audit`).
- Vérifie la console : aucune erreur, aucun avertissement ignoré.
- Vérifie le réseau : aucune requête 4xx/5xx inattendue.

## Journal de build

À la fin, produis :

```markdown
## Fichiers touchés
...
## Décisions
- ...
## Écarts assumés
| Écart | Raison | Impact |
## Vérifications
- commande, résultat
- viewports, captures
- a11y
## Reste à faire
- ...
```

## Critère de sortie

L'implémentation est prête quand :

1. le mapping décisions → code existe ;
2. les états sont implémentés ;
3. le responsive et le zoom sont vérifiés ;
4. l'accessibilité de base est prouvée ;
5. les budgets de performance sont mesurés ;
6. les écarts sont documentés ;
7. aucune valeur inventée ne contredit la direction.
