---
name: ux-accessibility-audit
description: Auditer l'ergonomie et l'accessibilité réelles d'une interface, avec WCAG 2.2 AA comme plancher. Analyse automatique, clavier, focus, contrastes, cibles, zoom, mouvement, lecteur d'écran, erreurs et parcours, classés par sévérité avec preuves. À charger avant livraison ou après tout changement d'interaction.
whenToUse: Audit accessibilité, revue UX avant mise en production, vérification clavier/contraste/mobile, correction d'un bloqueur d'usage.
---

# Audit UX et accessibilité

## Objectif

Prouver ce qui fonctionne, ce qui bloque et ce qui n'a pas été testé. Une absence de violation axe n'est pas une conformité. Un audit honnête distingue **automatisé**, **manuel** et **non testé**.

## Cadre

- Référentiel : WCAG 2.2 niveau AA comme plancher. AAA seulement si demandé ou pertinent.
- Portée : écrans, parcours, composants, contenus, thèmes, viewports, claviers, lecteurs d'écran.
- Preuves : captures, nœuds axe, valeurs de contraste, séquence de focus, messages d'erreur, notes de test manuel.
- Sévérité : voir la grille ci-dessous.

## Méthode en six passes

### 1. Inventaire

Liste les écrans, parcours et composants. Pour chacun, note :

- l'état (repos, erreur, chargement, vide) ;
- le thème (clair, sombre) ;
- le viewport ;
- l'état d'authentification/permission ;
- le niveau de risque.

### 2. Automatique

Lance `slop_study` en mode `audit` avec `useAxe: true` sur les écrans et viewports prioritaires. Conserve `axe-*.json`.

Ce que axe détecte bien : contrastes de texte, `alt` manquant, labels, rôles invalides, structure de titres, liens vides, duplication d'`id`, certaines erreurs ARIA.

Ce que axe **ne prouve pas** : ordre de focus réel, utilité d'un `alt`, pertinence d'un label, parcours clavier, qualité de la récupération d'erreur, compréhension, charge cognitive, conformité complète.

Classe chaque violation : `critical`, `serious`, `moderate`, `minor`, avec nœud et correction.

### 3. Clavier

Teste sans souris, sur chaque parcours principal :

- Tab / Shift+Tab : tous les contrôles sont atteignables, dans un ordre logique.
- Focus visible à chaque étape, non masqué par un sticky header, un cookie banner ou une modale.
- Entrée / Espace activent ce qu'ils doivent activer.
- Échap ferme les dialogues, menus et popovers.
- Flèches dans les composants qui l'exigent (tabs, menus, listboxes).
- Pas de piège de focus ; retour du focus après fermeture.
- Liens d'évitement utiles ; landmarks atteignables.
- `tabindex` positif absent.

**Preuve :** séquence de focus (liste des éléments), capture de l'état focus, éventuellement vidéo.

### 4. Lecteur d'écran

Teste au moins un lecteur (NVDA sur Windows, VoiceOver sur macOS/iOS) sur les parcours critiques :

- titres et landmarks annoncés ;
- formulaires : label, type, requis, erreur, aide ;
- boutons et liens : nom accessible, état (pressé, étendu, sélectionné) ;
- images : alt pertinent ou décoratif ;
- messages dynamiques annoncés sans double annonce ;
- tableaux : en-têtes associés ;
- ordre de lecture cohérent.

Si tu n'as pas de lecteur d'écran, écris **non testé au lecteur d'écran**. Ne le déduis pas d'ARIA.

### 5. Visuel et moteur

- **Contraste** : 4,5:1 texte normal, 3:1 grand texte, 3:1 composants et focus. Vérifie les états `disabled`, placeholder, sur image, dark mode.
- **Zoom 200 %** : pas de perte de contenu ni de fonction ; **reflow 320 px** équivalent à 400 %.
- **Text spacing** : espacement des lettres/mots/lignes/paragraphes augmenté sans perte.
- **Cibles** : 24×24 px minimum (2.5.8 AA), 44×44 px recommandé.
- **Mouvement** : `prefers-reduced-motion` respecté ; pas de clignotement > 3/s ; pause/stop possible pour le mouvement automatique > 5 s.
- **Contenu au survol/focus** : dismissible, survolable, persistant (1.4.13).
- **Thème sombre** : contrastes et focus vérifiés séparément.
- **Forced colors** : les composants restent utilisables.

### 6. UX et cognition

- Chaque écran dit où l'on est, ce qui est demandé, ce qui va se passer.
- Les erreurs sont locales, explicites, corrigeables, sans blâme.
- Les actions irréversibles demandent confirmation ou permettent l'annulation.
- Les formulaires ne redemandent pas une information déjà fournie (3.3.7).
- L'aide est cohérente et à la même place relative (3.2.6).
- L'authentification ne repose pas sur un test cognitif mémoriel (3.3.8).
- Pas de compte requis avant d'avoir montré la valeur, sauf raison produit explicite.
- Les états de chargement, vide et succès sont conçus.
- La navigation et l'identification sont cohérentes entre écrans (3.2.3, 3.2.4).

## Grille de sévérité

| Niveau | Définition | Exemple | Délai |
|---|---|---|---|
| P0 Bloquant | Empêche une tâche pour un groupe d'utilisateurs | Formulaire inutilisable au clavier, contraste 2:1 sur le CTA | Avant livraison |
| P1 Majeur | Friction forte ou exclusion partielle | Focus invisible, erreur non associée, cible < 24 px | Avant livraison |
| P2 Modéré | Gêne réelle mais contournable | Ordre de titres incohérent, label ambigu | Prochaine itération |
| P3 Mineur | Qualité, cohérence, dette | `alt` perfectible, focus ring peu esthétique | Planifié |

Chaque finding :

```markdown
## <titre>
Sévérité : P1
Critère : WCAG 2.2 — 2.4.7 Focus visible (AA)
Affectés : utilisateurs clavier, basse vision
Preuve : capture, nœud, sélecteur
Comportement observé : ...
Attendu : ...
Correction : ...
Retest : ...
```

## Rapport

```markdown
# Audit — <projet / date>
Portée et méthodes.
## Résumé
- P0, P1, P2, P3
- Tests automatisés, manuels, non testés
## Findings
...
## Ce qui fonctionne
...
## Non testé / limites
...
## Plan de correction
...
```

La section « ce qui fonctionne » est importante : elle évite de confondre absence de preuve et absence de qualité.

## Limites à déclarer

- axe ne teste qu'une partie des critères ;
- un seul navigateur ne prouve pas tous les navigateurs ;
- le lecteur d'écran dépend de la version, du navigateur et de l'OS ;
- les contenus de test ne couvrent pas tous les cas ;
- l'audit ne remplace pas un test avec des utilisateurs en situation de handicap ;
- les critères subjectifs (charge cognitive, clarté) demandent une évaluation humaine.

## Critère de sortie

L'audit est terminé quand :

1. la portée est explicite ;
2. chaque finding a une preuve, un critère et une correction ;
3. les P0/P1 sont corrigés ou bloquent la livraison ;
4. les tests manuels réalisés et non réalisés sont listés ;
5. aucune conformité globale n'est revendiquée sans base ;
6. les corrections ont été retestées.
