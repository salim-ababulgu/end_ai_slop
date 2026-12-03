# Benchmark reproductible

Objectif : comparer deux artefacts produits à partir du **même brief**, l’un avec le système End AI Slop, l’autre sans, avec les mêmes viewports, les mêmes outils et une rubrique identique.

Ce harnais ne fait pas tourner un modèle. Il évalue des artefacts déjà produits ; c’est ce qui rend le résultat reproductible. Un protocole d’exécution A/B est décrit plus bas pour produire ces artefacts avec un agent.

## Structure

```text
benchmark/
├─ tasks/01-letterpress.md     brief commun
├─ rubric.md                  cinq critères, ancrages, preuves
├─ evaluate.mjs               serveur local + slop_study + rapport
└─ pilot/
   ├─ baseline/               artefact sans système (agent baseline)
   ├─ system-agent/           artefact avec système (agent système)
   ├─ review/                 A/B anonymisés pour la revue
   └─ results/                métriques, rapport, captures
```

## Lancer

```powershell
node benchmark/evaluate.mjs
node benchmark/evaluate.mjs --baseline benchmark/pilot/baseline --system benchmark/pilot/system-agent
node benchmark/evaluate.mjs --review benchmark/pilot/reviews.json
```

`evaluate.mjs` :

1. sert chaque variante en HTTP local ;
2. lance `slop_study` en mode `audit` sur 1440×900 et 390×844 ;
3. collecte les métriques : violations axe, débordements, cibles, noms accessibles, focus, console, requêtes ;
4. charge une review blindée A/B si `--review` est fourni ;
5. écrit `metrics.json` et `report.md`.

## Protocole A/B pour un agent

1. Donner le **même brief** et les mêmes contraintes aux deux bras.
2. Bras baseline : aucun skill End AI Slop, aucun accès aux instructions.
3. Bras système : charger `end-ai-slop`, puis les modules utiles ; produire `direction.md` et `implementation.md`.
4. Même modèle, même température, même budget, mêmes viewports, mêmes outils.
5. Renommer les sorties en A/B **avant** la revue ; le reviewer ne doit pas savoir quel bras a utilisé le système.
6. Faire noter les cinq critères avec observation + preuve + confiance.
7. Comparer les métriques et les scores, pas seulement le total.
8. Conserver les échecs et les limites ; ne pas les exclure du rapport.

## Revue

La review suit [`rubric.md`](rubric.md). Un score sans observation ni preuve est `non noté`. Une préférence subjective ne peut pas faire baisser la note d’un défaut mesurable. Le reviewer doit être aveugle au bras.

## Ce que le benchmark ne prouve pas

- Une supériorité générale du système ou d’un modèle.
- La qualité sur d’autres briefs, langues, navigateurs ou cultures.
- Une conformité WCAG complète (axe est partiel).
- Une causalité : les deux artefacts peuvent différer pour d’autres raisons.

Le pilote inclus est une démonstration du harnais, avec artefacts et limites déclarés. Il ne remplace pas une série d’essais contrôlés.
