---
name: design-critique
description: Revue adversariale d'une interface contre son intention, ses références et ses preuves. Grille notée, détecteur de slop, tests logo/substitution/grayscale/mobile/clavier, findings P0–P3 et porte de livraison. À charger aux jalons de direction et avant toute livraison.
whenToUse: Revue de design avant livraison, arbitrage d'une direction, diagnostic d'un rendu générique, validation d'une refonte.
---

# Critique de design

## Objectif

Une critique n'est pas un avis. C'est une **évaluation située** : le projet atteint-il son intention, pour son utilisateur, avec des preuves ? Ce module cherche activement ce qui ne va pas, puis distingue ce qui doit bloquer de ce qui peut attendre.

## Entrées

- brief et critères de succès ;
- thèse de direction et charte anti-slop ;
- preuves de référence et de vérification ;
- captures réelles aux viewports et états ;
- audit a11y et diff visuel si disponibles.

Sans captures réelles, la critique est limitée à la structure et aux intentions. Dis-le.

## Trois registres à ne jamais confondre

1. **Différence mesurable** — un fait comparable : contraste 3,2:1, cible 18 px, débordement de 42 px, focus absent, temps de chargement, écart de police. Elle se prouve par une mesure ou un artefact.
2. **Défaut de conception** — un choix qui contredit l'intention, l'usage ou l'accessibilité : hiérarchie illisible, action principale cachée, état d'erreur absent, direction incohérente. Il se prouve par un raisonnement explicite et une observation.
3. **Préférence subjective** — un goût personnel : « je préfère le bleu », « cette ombre me gêne ». Elle peut être discutée, mais elle ne devient jamais un score ou un bloqueur sans critère partagé.

Une mesure n'est pas un défaut en soi. Un défaut n'est pas une préférence. Une préférence ne devient pas une preuve par répétition.

## Fiche de score justifiée

Pour chaque dimension, remplis une ligne. Si la preuve manque, écris **non noté**, pas une note moyenne.

| Dimension | Observation (fait) | Preuve | Registre | Note | Confiance | Limite |
|---|---|---|---|---|---|---|
| Adéquation | ... | capture/brief | défaut | 0–4 ou non noté | haute/moyenne/basse | ... |
| Distinction | ... | comparaison | défaut | ... | ... | ... |
| Craft | ... | mesure | mesurable | ... | ... | ... |
| Usage | ... | parcours | défaut | ... | ... | ... |
| Accessibilité | ... | axe/clavier | mesurable | ... | ... | ... |
| Contenu | ... | copy deck | défaut | ... | ... | ... |
| Résilience | ... | test extrême | mesurable | ... | ... | ... |
| Performance | ... | mesure | mesurable | ... | ... | ... |

Règles :

- une note sans observation et sans preuve est invalide ;
- une note `4` exige une preuve et une comparaison ;
- une dimension non testée est `non noté`, pas `2` par défaut ;
- une préférence subjective ne peut pas faire baisser une note de défaut ;
- le total n'est pas une vérité : il sert à localiser les faiblesses et à prioriser les corrections.

## Grille de notation

Note de 0 à 4 par dimension. Une note sans justification et sans preuve est invalide.

| Dimension | 0 | 2 | 4 |
|---|---|---|---|
| Adéquation à l'intention | contredit le brief | sert le brief | le brief devient évident |
| Distinction | interchangeable | quelques choix propres | reconnaissable sans logo |
| Craft visuel | incohérent | propre mais générique | précis, tenu, durable |
| Usage et parcours | friction majeure | utilisable | évident, récupérable |
| Accessibilité | bloquants | AA partiel | AA prouvé + soin |
| Contenu et voix | remplissage | clair | spécifique et crédible |
| Résilience | casse vite | tient aux cas courants | tient aux extrêmes |
| Performance perçue | lente | correcte | rapide et stable |

Total sur 32. Ce n'est pas une note de concours : c'est un outil pour localiser les faiblesses.

### Règles de notation

- Pas de 4 sans preuve.
- Pas de 3 si un P0 ou P1 reste ouvert.
- Une moyenne ne compense pas un 0 sur l'accessibilité ou l'usage.
- La note globale n'est pas la moyenne arithmétique : les dimensions bloquantes conditionnent le statut.
- Une différence mesurable ne devient un défaut que si elle contredit l'intention, l'usage ou le seuil applicable.
- Une préférence subjective est consignée comme telle, jamais convertie en score de qualité.
- Un score ne remplace pas le jugement contextualisé : il documente une décision, il ne la prend pas.

## Tests rapides

### Test du premier écran
L’action principale est-elle visible ou à un clic évident dès le premier écran ? Si l’objectif est le contact, un `mailto:` enterré à 85 % de la page est un défaut de parcours, pas une préférence.

### Test du logo
Retire le logo et le nom. La direction reste-t-elle reconnaissable comme ce projet ? Si n'importe quelle marque peut se l'installer, la réponse est non.

### Test des 3 secondes
Montre une capture 3 secondes : catégorie compréhensible ? promesse lisible ? action évidente ? Si tout demande un effort, la hiérarchie échoue.

### Test du plissement
Réduis l'image ou plisse les yeux : une structure émerge-t-elle ? Ou est-ce une bouillie de cartes égales ?

### Test du niveau de gris
Convertis en niveaux de gris : la hiérarchie survit-elle ? Les accents ne sont-ils pas le seul porteur de sens ?

### Test de substitution
Remplace le contenu par celui d'un concurrent : la direction tient-elle ? Si oui, elle n'est peut-être pas spécifique.

### Test mobile au pouce
Utilise l'interface sur un écran étroit, avec une main. Les actions principales sont-elles atteignables ?

### Test clavier seul
Débranche la souris. Peux-tu accomplir la tâche principale ? Le focus est-il visible ?

### Test du contenu extrême
Titre deux fois plus long, zéro résultat, 100 éléments, erreur réseau : que casse-t-il ?

### Test du slow network
Throttle 3G. L'interface est-elle compréhensible avant les images/polices ? Le layout saute-t-il ?

## Détecteur de slop

Pour chaque signal, exige une justification ou une correction :

1. Hero centré avec dégradé violet/bleu sans lien avec le sujet.2. Trois cartes égales pour trois contenus de poids différents.
3. Icônes décoratives sans fonction, style incohérent.
4. Emojis dans les titres ou les boutons sans raison de marque.
5. Copy « seamless, elevate, empower, unleash ».
6. Titre et sous-titre interchangeables avec un concurrent.
7. Tout est carte, rayon 16 px, ombre douce.
8. Palette sans rôle, accent partout.
9. Typographie fallback sans traitement.
10. Sections centrées empilées sans rythme.
11. Photos stock génériques en hero.
12. Animations d'entrée uniformes sur tout.
13. Placeholder lorem en production.
14. Contraste faible justifié par l'esthétique.
15. Mobile traité comme un desktop rétréci.
16. Formulaire sans état d'erreur local.
17. Prix, engagement ou délai cachés.
18. Navigation qui change de position entre écrans.
19. États de chargement qui déplacent la mise en page.
20. Design system absent ou contourné.

Un seul signal n'est pas une condamnation. Cinq signaux non justifiés décrivent un rendu générique.

## Findings

Structure obligatoire :

```markdown
## <titre court>
Priorité : P0 / P1 / P2 / P3
Dimension : ...
Preuve : capture, sélecteur, mesure, étape
Constat : ...
Pourquoi c'est un problème : ...
Correction proposée : ...
Propriétaire : ...
Retest : ...
```

Règles :

- Pas de « j'aime / je n'aime pas » sans critère.
- Pas de finding sans preuve.
- Pas de correction qui casse l'intention.
- Un P0 bloque la livraison.
- Un P1 bloque la livraison sauf dérogation écrite.
- Un P2 peut être planifié.
- Un P3 est une dette esthétique ou de cohérence.

## Porte de livraison

| Statut | Condition |
|---|---|
| `PASS` | aucun P0/P1, preuves présentes, a11y AA vérifiée sur la portée |
| `PASS AVEC RÉSERVES` | P2 planifiés, limites déclarées |
| `FAIL` | P0/P1 ou preuve manquante sur une promesse |
| `NOT VERIFIED` | captures ou tests absents |

Ne transforme jamais `NOT VERIFIED` en `PASS` par optimisme.

## Revue de direction

Aux jalons de direction, la critique porte sur :

- la thèse est-elle spécifique et tenable ?
- les trois territoires sont-ils réellement distincts ?
- les signatures sont-elles au bon nombre et au bon endroit ?
- les interdits sont-ils crédibles ?
- la direction survit-elle au contenu réel et à l'accessibilité ?

## Revue finale

Avant livraison, vérifie :

- captures à jour, pas des maquettes ;
- parcours principal exécuté ;
- responsive aux viewports convenus ;
- focus, clavier, contrastes ;
- erreurs, vides, chargements ;
- cohérence entre écrans ;
- performance mesurée ;
- écarts documentés ;
- limites déclarées.

## Ton de la critique

- Attaque le travail, pas la personne.
- Nomme le problème, pas seulement le symptôme.
- Propose une direction de correction, pas une solution miracle.
- Reconnais ce qui fonctionne, avec preuve.
- Distingue goût, convention et défaut objectif.
- Si tu n'as pas de preuve, dis « à vérifier », pas « c'est mauvais ».

## Critère de sortie

La critique est complète quand chaque dimension a une note justifiée, chaque finding a une preuve et une priorité, les tests rapides ont été faits ou explicitement non faits, et le statut de livraison est sans ambiguïté.
