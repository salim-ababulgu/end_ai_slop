# Portable E2E — conformance for any agent

This E2E is **not tied to DeepSeek Harness**. It loads the portable Markdown skills and runs the same chain through the repository's reference Node tools:

```text
skills -> evidence -> synthesis -> memory -> semantic gate -> visual diff
```

The runner imports no DSH package. Another agent can run this scenario if it has Node, Playwright/Edge, and the optional dependencies; or it can use its own tools and compare its artifacts against the same gate/report contract.

## Run

```powershell
node portable/e2e/run.mjs
```

Expected: 10 PASS checks, no DSH import.

## What it verifies

- the 14 portable skills are present and `end-ai-slop` loads;
- a real browser captures the fixture and executes a dialogue journey;
- a synthesis artifact exists;
- knowledge is recorded and retrieved by tag;
- `slop_gate` semantic mode accepts claims linked to a study, screenshot, axe report and document;
- two captures compare with a pixel diff;
- the portable manifest is complete.

## For another agent framework

The reference runner is an adapter, not a requirement. An agent can implement the same checkpoints with its own tools:

1. load `portable/skills/end-ai-slop/SKILL.md`, then the needed modules;
2. capture a page with its browser tool and save date, viewport, screenshot, DOM, facts and axe results;
3. write a synthesis with observation, tension, decision and rejet;
4. store/retrieve a record in a versioned knowledge file;
5. produce a `quality-report.json` with `schemaVersion: 2`, claims and typed evidence;
6. run the semantic gate (or reproduce its rules) and keep the exact verdict;
7. compare two screenshots and keep the diff image.

The panel rendering test is DSH-specific (`plugin/test/panel.test.mjs`) because other agents do not have the DSH sidebar/panel shell. The portable E2E covers the skills, evidence, synthesis, memory and final control that are common to all agents.
