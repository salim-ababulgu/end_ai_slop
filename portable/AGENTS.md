# End AI Slop — portable agent instructions

You are using the portable export of End AI Slop. Read this file before loading a module.

## What this is

14 skills: `end-ai-slop` (orchestrator) and 13 specialised modules. They encode a chain of evidence, direction, implementation and verification for web design work. They are plain Markdown instructions; the automation tools are DSH-specific and are not part of this export.

## Load order

1. Load `skills/end-ai-slop/SKILL.md`.
2. Route the task using its table.
3. Load at most two specialised modules at a time; add one when its gate opens.
4. Do not load all modules pre-emptively.

## Available actions map

| Need | Portable action |
|---|---|
| Capture a web page | Use a browser tool / Playwright; save screenshot, DOM, computed styles, console errors, axe results, viewports, date. |
| Compare references | Write one evidence sheet per URL before synthesis; use a matrix with explicit tensions and rejections. |
| Store knowledge | Maintain `knowledge/records/*.json` with title, statement, confidence, tags, scope, evidence and revision. |
| Pixel regression | Capture deterministic screenshots, compare with pixelmatch/ImageMagick, write a diff image and threshold. |
| Quality gate | Check that every `done` step cites an existing artifact; an unproven step is `NOT_VERIFIED`, not `PASS`. |
| Accessibility | Automated checks plus keyboard, focus, contrast, zoom, motion and screen-reader spot checks. |
| Visual critique | Separate measurable differences, design defects, and subjective preferences; no score without evidence. |

## Evidence vocabulary

- **Observed**: direct artifact (file, screenshot, DOM, computed value).
- **Triangulated**: at least two independent sources.
- **Inferred**: explicit reasoning from observations; not a fact.
- **Hypothesis**: a question to test; never present it as a finding.

## Mandatory honesty

If you cannot inspect a page, say so. If you cannot test a state, list it as unobserved. If a tool is missing, name the fallback or block the step. Do not claim that a skill was applied because its file exists.

## Output contract

Use the sections: Intention, Preuves, Décisions, Implémentation, Vérification, Connaissances, Limites. Keep evidence links and file paths. A short honest report is better than a complete-looking fabrication.

## Sources and licenses

Methods were informed by the sources listed in the repository `docs/SOURCES.md`. No third-party skill text is included. The original instructions are MIT-licensed; see `LICENSE` and `NOTICE.md`.
