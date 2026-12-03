# Portable skills for non-DSH agents

This directory is the **portable Markdown export** of the 14 End AI Slop skills. It is generated from `plugin/skills/` by `scripts/export-portable-skills.mjs`.

Use it when the agent is **not DeepSeek Harness** and cannot load the DSH bundle. For DSH, install the repository root bundle instead; it adds the sidebar panel and the five Host tools.

## Install

Copy the skill folders into the directory your agent reads for skills, or point the agent at `portable/skills/` directly.

Common locations, depending on the agent:

- project shared: `.agents/skills/<name>/SKILL.md`
- Claude Code–style: `.claude/skills/<name>/SKILL.md`
- user-level locations vary by agent; use the agent's documented skill root.

Do not flatten the folders: each skill must keep its own `SKILL.md`.

## Start here

Load `end-ai-slop` first. It routes to the other modules. Then load only the modules the task needs. The system is deliberately layered; loading all 14 at once dilutes the instructions.

If 14 feels too heavy, start with [`CORE.md`](CORE.md): the orchestrator plus four modules (study, synthesis, direction, critique).

## E2E for any agent

`node portable/e2e/run.mjs` runs a host-agnostic conformance scenario with the portable skills and the repository's reference Node tools. It proves the same chain — evidence, synthesis, memory, semantic gate, diff — without importing DSH. See [`e2e/README.md`](e2e/README.md).

The DSH-specific panel render test is separate: `plugin/test/panel.test.mjs`.

## Tools are not portable

The DSH tools `slop_study`, `slop_knowledge`, `slop_visual_diff`, `slop_gate` and `slop_doctor` are **not included** in this export. The skills still work as methods, but the agent must provide equivalents or declare them unavailable:

| DSH tool | Portable fallback |
|---|---|
| `slop_study` | Playwright, a browser MCP, or manual browser capture; save screenshot, DOM, computed facts, axe results, and limits. |
| `slop_knowledge` | A versioned `knowledge/records/*.json` folder using the same schema; query by tags and scope before designing. |
| `slop_visual_diff` | Playwright screenshots plus `pixelmatch`/ImageMagick; write a diff image and a pass/fail threshold. |
| `slop_gate` | Validate the report and evidence files manually; never mark a step done without an existing artifact. |
| `slop_doctor` | Check that skills parse, tools exist, browser and dependencies are available, and knowledge is writable. |

If the fallback is missing, write `non vérifié` instead of simulating the capability. A screenshot of a mock page is not a substitute for the real product.

## Non-negotiable rules

1. No visual claim without an artifact: screenshot, computed value, DOM selector, or report.
2. No averaging between references. Compare, name tensions, decide, reject explicitly.
3. Direction before tokens and components.
4. Verification before delivery; accessibility is a floor, not a final pass.
5. State what was not observed: authentication, paywalls, error states, loading, mobile, screen readers, other browsers.
6. Never copy third-party skill text; see the repository `docs/SOURCES.md` and `NOTICE.md`.

## Regeneration

```powershell
node scripts/export-portable-skills.mjs
node scripts/export-portable-skills.mjs --check
```

The export is checked in so other agents can consume it without running Node. Run the generator after editing a `SKILL.md`.
