# Base de connaissances

Cette base est lue et écrite par le skill `design-knowledge-engine` via l'outil `slop_knowledge`. Le store du checkout part **vide**. Les fiches curatées sont dans `plugin/seed/` et s'importent explicitement :

```text
slop_knowledge action=seed
```

Aucune fiche produite par les tests n'est versionnée dans `knowledge/records/`.

## Structure

```text
knowledge/
├─ records/             store utilisateur (vide au départ ; .gitkeep)
└─ studies/             artefacts de capture locaux (ignorés par Git)
   └─ <studyId>/
      ├─ study.json
      ├─ facts-*.json
      ├─ axe-*.json
      ├─ aria-*.txt
      ├─ dom-*.html
      └─ shot-*.png
```

## Fiche

```json
{
  "schemaVersion": 1,
  "id": "kb-20261203-...-slug",
  "kind": "principle",
  "title": "...",
  "statement": "Une affirmation testable, avec conditions et contre-exemples.",
  "confidence": "observed | triangulated | inferred | hypothesis",
  "tags": ["typographie", "lecture"],
  "scope": ["contenu long", "editorial"],
  "evidence": [
    {
      "studyId": "ref-...",
      "url": "https://...",
      "artifact": "facts-desktop.json",
      "selector": "article p",
      "note": "...",
      "quote": "..."
    }
  ],
  "sourceRefs": ["https://..."],
  "body": "Méthode, contre-exemple, notes d'implémentation.",
  "status": "active | archived",
  "revision": 1,
  "createdAt": "...",
  "updatedAt": "...",
  "history": []
}
```

## Confiance

- `observed` : fait direct, au moins une preuve.
- `triangulated` : au moins deux études ou URLs distinctes.
- `inferred` : déduction explicite à partir d'observations ou de sources.
- `hypothesis` : piste à tester, sans preuve exigée.

Une connaissance `inferred` ou `hypothesis` ne doit pas fonder seule une décision structurante. Elle doit être triangulée ou explicitement assumée comme hypothèse.

## Commandes

```text
slop_knowledge action=query query=typographie filterTag=lecture limit=10
slop_knowledge action=get id=kb-...
slop_knowledge action=seed
slop_knowledge action=record kind=principle title="..." statement="..." confidence=observed tags=[...] evidence=[...]
slop_knowledge action=revise id=kb-... statement="..." changeNote="..."
slop_knowledge action=stats
slop_knowledge action=archive id=kb-...
```

## Règles

- Une fiche = une idée.
- Pas de secrets, données personnelles, cookies, captures privées.
- Pas de texte copié intégralement d'un site ou d'un dépôt.
- Pas de règle absolue sans portée.
- Réviser plutôt que recréer ; archiver plutôt que supprimer.
- Relier chaque fiche à un artefact ou à une source vérifiable.
- Un ajout nul est une réponse valide.

## Artefacts d'étude

`knowledge/studies/` est ignoré par Git : les captures, DOM et ARIA peuvent être volumineux et contiennent du contenu tiers. Les fiches doivent rester compréhensibles sans les artefacts, avec l'URL, la date, le viewport et le studyId.

Pour conserver une étude précise, déplacer ses fichiers dans un stockage dédié et vérifier les droits sur le contenu tiers.
