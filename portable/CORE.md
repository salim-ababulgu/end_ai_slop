# Core 4 — démarrer léger

Le système complet contient 14 modules. Pour un premier usage, cinq fichiers suffisent : l'orchestrateur et quatre modules.

| Rôle | Skill |
|---|---|
| Orchestrateur / routage | `end-ai-slop` |
| Étude des références | `reference-forensics` |
| Synthèse et décision | `cross-reference-synthesis` |
| Direction artistique | `art-direction` |
| Vérification / critique | `design-critique` |

Les autres modules (`visual-design-analysis`, `ux-journey-forensics`, `design-system-engineering`, `frontend-implementation`, `visual-regression-lab`, `ux-accessibility-audit`, `design-knowledge-engine`, `skill-integrity`, `content-and-microcopy`) s'ajoutent quand la tâche le demande. Ils ne sont pas nécessaires pour une première boucle.

## Installer le noyau portable

Depuis la racine du dépôt :

```powershell
$target = ".agents/skills"   # ou le dossier de skills de votre agent
$core = "end-ai-slop","reference-forensics","cross-reference-synthesis","art-direction","design-critique"
foreach ($name in $core) {
  New-Item -ItemType Directory -Force "$target/$name" | Out-Null
  Copy-Item "portable/skills/$name/SKILL.md" "$target/$name/SKILL.md" -Force
}
```

Vérifiez que l'agent prend en charge les fichiers `SKILL.md` et sait les charger à la demande. Sinon, lisez simplement `portable/skills/end-ai-slop/SKILL.md` et les quatre autres au moment voulu.

## Installer le noyau DSH

Le bundle installe les 14 skills, mais ne charge que ceux que l'agent demande. Pour un premier usage, chargez uniquement `end-ai-slop`, puis les quatre modules ci-dessus. Aucun coût de contexte pour les modules non chargés.

## Ne pas faire

- Charger les 14 modules « au cas où ».
- Installer les 5 outils si vous n'utilisez qu'un agent sans navigateur : les skills restent utilisables en méthode, avec les replis documentés dans `portable/AGENTS.md`.
- Copier les skills sans conserver la provenance et la licence (voir `NOTICE.md`).
