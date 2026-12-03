# Exemple de synthèse croisée

> Exercice de méthode, pas un site livré. Il applique `cross-reference-synthesis` à l'étude réelle `ref-20261203-090922-editorial-and-product-prime` et mobilise trois fiches de la base de connaissances. Les chiffres viennent des artefacts `knowledge/studies/live-2026-12-03/` (non versionnés, car tiers).

## Question de décision

Pour un atelier éditorial qui vend des études de cas et des carnets de terrain, quelle direction visuelle permet de garder la **densité éditoriale** de Smashing Magazine sans perdre la **clarté de preuve produit** de Linear, sans copier ni l'un ni l'autre ?

## Matrice

| Dimension | Smashing Magazine | Linear | Invariant | Signature |
|---|---|---|---|---|
| Type display | Mija, titres 44,72 px, graisse 700 | Inter Variable, display 64 px, graisse 510 | Un display fort, très lisible | Serif éditoriale vs sans géométrique |
| Accent | Rouge/orange saturé sur crème | Quasi monochrome sombre, accent fonctionnel discret | Accent rare | Le rouge porte l'identité éditoriale |
| Composition | Index dense, colonnes, cartes de une | Très grands blocs, produit au centre, beaucoup de vide | Rythme vertical long | Densité d'index vs respiration produit |
| Image | Portraits, couvertures, artefacts éditoriaux | Captures d'interface comme preuve | L'image montre un artefact réel | Portrait/édition vs UI produit |
| Couleur | Papier clair, encre, accent chaud | Noir profond, gris, un jaune électrique | Contraste élevé | Matière papier vs surface technique |
| Contenu | Titres journalistiques, auteurs, dates | Titres bénéfice, court, preuve visuelle | Le texte nomme un bénéfice | Longue traîne éditoriale vs promesse courte |
| Accessibilité mesurée | axe : 2 violations, contraste 2,65:1 sur un rôle display | axe : 1 violation desktop, contraste 3,45:1 sur du corps | Les deux échouent sur certains contrastes | La qualité perçue ne garantit pas la conformité |

## Invariants de catégorie

1. Un titre display réellement traité, pas un fallback système.
2. Une surface dominante (papier ou noir) et un accent rare.
3. Une image qui montre un artefact : un travail, une interface, un objet éditorial.
4. Une narration verticale longue avec des ruptures de rythme.
5. Une hiérarchie qui survit sans couleur.

## Signatures retenues ou rejetées

- **Retenu de Smashing** : l'index dense et la typographie éditoriale comme structure de preuve. Un carnet de terrain se parcourt, ne se scrolle pas comme une landing page.
- **Retenu de Linear** : la capture d'interface comme preuve première, et un vide assumé autour d'elle.
- **Rejeté de Smashing** : la densité publicitaire, les cartes de newsletter et la multiplicité des accents. Elle sert un média, pas un atelier.
- **Rejeté de Linear** : la surface noire et le registre technique. Ils construisent une crédibilité produit qui n'est pas celle d'un atelier éditorial.

## Tensions et arbitrages

| Tension | Choix | Raison | Coût accepté |
|---|---|---|---|
| Densité vs calme | Densité éditoriale maîtrisée | L'utilisateur vient lire des cas, pas scanner une promesse | moins de « respiration » marketing |
| Papier vs écran sombre | Papier clair, encre, un vermillon | Le carnet et l'archive sont le sujet | moins de sensation tech |
| Serif vs sans | Serif display, sans pour les données | La voix éditoriale porte la différence | charge de pairing et de chargement |
| Accent chaud vs monochrome | Un seul vermillon, réservé aux preuves et aux liens | Crée une signature sans saturer | risque de surutilisation à discipliner |
| Preuve produit vs ambiance | Captures réelles au centre, pas de photo stock | La preuve est le contenu | dépend de la qualité des captures |

## Décision

**Thèse** : « Pour un atelier qui vend des études de terrain, l'interface est un carnet d'archive : papier clair, serif éditoriale, un vermillon de preuve, des artefacts réels au centre, une indexation dense — sans surface technique sombre ni cartes marketing. »

Trois signatures maximum :

1. **Index typographique** : une liste dense de cas, titres serif, numéros et dates en mono.
2. **Artefact au centre** : chaque cas ouvre sur une capture ou un objet éditorial réel, avec sa légende.
3. **Vermillon de preuve** : un seul accent, réservé aux liens, aux numéros et aux marques de vérité.

Interdits : pas de hero centré avec dégradé, pas de grille de trois cartes égales, pas de photo stock en ouverture, pas de dark mode inversé par défaut, pas de copy « seamless ».

## Connaissances mobilisées

- `kb-20261203-091026-panneau-produit-comme-preuve-visuelle` — la capture d'interface comme preuve.
- `kb-20261203-091026-qualite-percue-et-contraste-mesure-divergent` — la qualité perçue ne dispense pas de vérifier les contrastes.
- `kb-20261203-091026-amorcer-le-defilement-avant-une-capture-pleine-p` — les preuves de référence doivent être capturées avec un défilement d'amorçage.
- `kb-20261203-090313-la-mesure-de-lecture-est-un-levier-de-fatigue` — la mesure de lecture restera à vérifier sur les pages de cas.

## Ce qui reste à prouver

- La direction n'a pas été implémentée : aucune capture de production, aucun diff, aucun audit de l'interface finale.
- Les contrastes du vermillon et du papier doivent être calculés, pas supposés.
- Le pairing serif/sans doit être testé sur les langues et les longueurs réelles.
- Les deux références ont des violations axe ; les imiter sans corriger serait une faute.
- Une seule date et un seul navigateur : la synthèse doit être révisée si les références changent.
