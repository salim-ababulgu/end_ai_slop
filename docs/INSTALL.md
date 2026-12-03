# Installation et mise à jour

## Installation fraîche

1. **Plugins** → **Add plugin** → **Dépôt Git**.
2. Coller `https://github.com/salim-ababulgu/end_ai_slop`.
3. Attendre `application: applied`, puis **redémarrer DSH**.

Le bundle est à la **racine** du dépôt. Ne pas installer `plugin/` seul.

## Erreur : « Le changement de dépendance ne permet pas de déterminer quel package a été installé »

Cette erreur apparaît quand le paquet est **déjà présent** dans le profil et que l'on réajoute la même URL. pnpm répond « Already up to date », ne modifie pas la dépendance du profil, et DSH ne peut pas déduire quel paquet vient d'être installé. Le log pnpm peut montrer un succès ; l'échec vient de l'identification du changement, pas du téléchargement.

### Correction

Dans **Plugins**, retirer `End AI Slop`, puis ajouter à nouveau l'URL. Vérifier que la dépendance du profil redevient :

```json
"@salim-ababulgu/end-ai-slop": "github:salim-ababulgu/end_ai_slop"
```

Alternative pour forcer un changement de dépendance sans retirer : installer un commit précis,

```text
github:salim-ababulgu/end_ai_slop#e5c4d51
```

mais la méthode recommandée reste **retirer puis réinstaller**.

### Ne pas faire

- Ajouter l'URL deux fois de suite sans retirer.
- Installer `plugin/` au lieu de la racine.
- Lancer `pnpm add` à la main dans le profil : `plugin_manager` gère le profil et les rollbacks.

## Mise à jour d'une installation existante

1. Retirer le bundle.
2. Réinstaller depuis la racine du dépôt ou l'URL GitHub.
3. **Redémarrer DSH.**

Un `disable/enable` recharge les skills, mais peut laisser les anciens **schémas d'outils** dans le processus. Le paquet installé peut contenir le nouveau code alors que l'interface expose encore l'ancien.

## Vérification

```powershell
# Depuis le dépôt
node plugin/scripts/doctor.mjs --launch
node scripts/verify-installed.mjs
```

Dans une nouvelle session DSH :

```text
slop_doctor action=launch
```

Le paquet installé et le dépôt doivent avoir le même hash pour `plugin/host/tools/gate.js`. Si le schéma live ne montre pas `explore`, `audit`/`seed` ou les claims, le redémarrage n'a pas eu lieu.
