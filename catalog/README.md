# Catalogue

`catalog/catalog.json` est la source de vérité du contenu affiché par le panneau DSH :

- `principles` : les trois engagements affichés ;
- `phases` : la séquence en huit étapes ;
- `modules` : les 14 skills, avec titre, phase, résumé, déclencheur et outils ;
- `tools` : les cinq outils ;
- `capabilities` : la matrice des capacités de la mission ;
- `sources` : les sources auditées, leur licence et la décision d'intégration.

Le script `plugin/scripts/build-catalog.mjs` :

1. lit ce fichier ;
2. vérifie qu'il correspond exactement aux dossiers de `plugin/skills/` ;
3. vérifie que les cinq outils sont déclarés ;
4. fusionne la description de chaque `SKILL.md` ;
5. écrit `plugin/catalog.json` ;
6. injecte le JSON dans `plugin/client.js` entre les marqueurs `@catalog:start` et `@catalog:end`.

```powershell
node plugin/scripts/build-catalog.mjs
node plugin/scripts/build-catalog.mjs --check
```

`--check` échoue si le fichier généré ou le client a dérivé. Le test unitaire vérifie aussi que les noms des modules correspondent aux dossiers de skills.

Ne pas modifier `plugin/catalog.json` ni le bloc injecté dans `client.js` à la main : relancer le build.
