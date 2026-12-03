---
name: design-knowledge-engine
description: Faire croître une connaissance de design réutilisable, versionnée et reliée à des preuves. Lecture avant conception, distillation observation-pattern-principe, niveaux de confiance, portée, révisions, contradictions et maintenance. À charger avant une nouvelle tâche et après chaque étude.
whenToUse: Capitaliser après une étude, préparer une nouvelle conception, arbitrer des connaissances contradictoires, maintenir la base de connaissances.
---

# Moteur de connaissances

## Objectif

Transformer des observations coûteuses en connaissance réutilisable, sans fabriquer de fausses évidences. Le moteur doit répondre à trois questions :

1. Que savons-nous ?
2. À quel point le savons-nous ?
3. Dans quels cas cela s'applique-t-il ?

## Cycle

```text
Observer → Distiller → Valider → Enregistrer → Récupérer → Appliquer → Réviser → Archiver
```

Une connaissance qui n'est jamais récupérée est un journal intime. Une connaissance qui n'est jamais révisée devient une croyance.

## Avant une nouvelle tâche

Appelle `slop_knowledge` en `query` avec :
- le domaine : SaaS, éditorial, e-commerce, institutionnel, outil interne ;
- les tags : typographie, densité, couleur, navigation, formulaire, accessibilité ;
- la portée : mobile, grand public, B2B, marque.

Lis les résultats. Ne sélectionne que ce qui s'applique. Une connaissance hors contexte n'est pas une règle.

Si le store est vide et que l'utilisateur veut le socle fourni, `action=seed` importe les 8 fiches curatées de `plugin/seed/`. Ce sont des graines, pas des fiches de test ; elles ne sont copiées qu'une fois et ne remplacent jamais une fiche existante.

Pour chaque principe retenu, cite l'id dans le brief ou la synthèse.

## Trois niveaux de distillation

### Observation
Un fait local et daté : « sur cette page, la mesure de lecture du corps est de 58 caractères, avec un interlignage de 1,55 ». Utilisable comme preuve, pas comme règle générale.

### Pattern
Une configuration récurrente dans plusieurs observations : « les pages éditoriales à longue lecture de ces trois références utilisent une colonne de 55–65 caractères et un contraste élevé ». Utilisable dans un contexte proche.

### Principe
Une règle transférable, testable et conditionnelle : « lorsque le texte est le produit principal, réduire la mesure et augmenter l'interlignage améliore la lecture soutenue ; ne pas appliquer à des interfaces de contrôle dense ». Utilisable pour décider, à condition de nommer la portée.

Ne saute pas de l'observation au principe sans plusieurs preuves. C'est ainsi qu'on produit des slogans.

## Niveaux de confiance

| Confiance | Sens | Preuve minimale |
|---|---|---|
| `observed` | fait direct | 1 artefact daté |
| `triangulated` | recoupé | ≥ 2 études/URLs indépendantes |
| `inferred` | déduction explicite | observations + raisonnement, hypothèse de causalité |
| `hypothesis` | piste à tester | aucune obligation de preuve, doit être testée |

Le niveau est stocké et affiché. Une hypothèse ne doit jamais être présentée comme un fait dans une décision structurante.

## Schéma d'enregistrement

```json
{
  "kind": "principle",
  "title": "Mesure de lecture courte pour le contenu éditorial",
  "statement": "Quand le texte porteur dépasse 3 paragraphes, une mesure de 45 à 70 caractères et un interlignage de 1,5 à 1,7 réduisent la fatigue sans réduire la densité perçue.",
  "confidence": "triangulated",
  "tags": ["typographie", "lecture", "editorial"],
  "scope": ["contenu long", "desktop", "mobile"],
  "evidence": [
    { "studyId": "ref-...", "url": "https://...", "artifact": "facts-desktop.json", "selector": "article p" }
  ],
  "sourceRefs": ["https://..."],
  "body": "Contre-exemple : les interfaces de contrôle dense privilégient 14–16 px et une mesure plus courte."
}
```

Champs obligatoires : `kind`, `title`, `statement`, `confidence`, `tags`. `observed` et `triangulated` exigent des preuves. `triangulated` exige deux sources distinctes.

## Règles d'écriture

- Un enregistrement = une idée.
- Titre concret, pas « Réflexions sur la typo ».
- Énoncé testable, avec conditions et limites.
- Pas de « il faut », « il ne faut pas » sans contexte.
- Nommer les contre-exemples.
- Relier à l'artefact, pas seulement à l'URL.
- Éviter les doublons ; réviser plutôt que recréer.
- Inclure la portée : où cela s'applique, où cela ne s'applique pas. Un principe ou un pattern sans portée est une généralisation injustifiée et doit être refusé.
- `triangulated` exige deux sources indépendantes : deux artefacts de la même étude ne suffisent pas.
- Une hypothèse ne devient `observed` ou `triangulated` que si des preuves suffisantes sont ajoutées à la révision.
- `query` avant une tâche, `audit` après une série d'ajouts pour repérer doublons, contradictions et généralisations.

## Contradictions

Deux connaissances peuvent se contredire légitimement si les contextes diffèrent. Traite la contradiction :

1. compare les portées ;
2. vérifie les preuves ;
3. si les deux tiennent, conserve-les avec des conditions ;
4. si l'une est fausse, révise-la et note la raison ;
5. ne moyenne pas.

## Révision

Utilise `action: revise` avec `changeNote`. Une révision conserve l'historique. Ne supprime pas une connaissance : archive-la.

Une connaissance est révisée quand :

- une nouvelle preuve contredit l'énoncé ;
- le contexte a changé ;
- une formulation trop vague est précisée ;
- deux enregistrements sont fusionnés.

## Maintenance

- Revue trimestrielle des connaissances les plus utilisées.
- Détection des enregistrements jamais cités.
- Vérification des liens et artefacts morts.
- Fusion des doublons.
- Archivage des hypothèses jamais testées.
- Mise à jour des portées quand le produit change.

## Ce qu'il ne faut pas stocker

- Des préférences personnelles sans preuve.
- Des secrets, données personnelles, captures privées.
- Des contenus copiés intégralement depuis un site.
- Des règles absolues sans conditions.
- Des affirmations sur des outils externes non vérifiées.

## Sortie d'une session

```markdown
## Delta de connaissances
- Ajouté : kb-... (confiance)
- Révisé : kb-... (raison)
- Contredit : kb-... (preuve)
- Hypothèse laissée ouverte : ...
- Aucun ajout : pourquoi
```

Zéro ajout est une réponse valide. Mieux vaut zéro connaissance fausse que dix slogans.

## Critère de sortie

La base est saine quand :

1. chaque principe a une preuve et une portée ;
2. les niveaux de confiance sont honnêtes ;
3. les contradictions sont explicites ;
4. les doublons sont fusionnés ;
5. les connaissances sont réellement réutilisées ;
6. les connaissances mortes sont archivées.
