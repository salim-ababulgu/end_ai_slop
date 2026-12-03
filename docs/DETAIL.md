# End AI Slop

End AI Slop is a design-intelligence bundle for DeepSeek Harness. It adds fourteen on-demand skills, five Host tools, a versioned knowledge base and a global panel entry in the left sidebar.

## What it changes

The bundle registers its own skills with `ctx.skills`, so the modules are visible in every session without copying files into `~/.dsh/skills`. It also registers:

- `slop_study` — real-browser capture of pages, computed facts, DOM, ARIA, axe violations, console/network errors, scripted journeys, bounded safe exploration and explicit unobserved states;
- `slop_knowledge` — evidence-linked, versioned design knowledge with duplicate, contradiction and generalization audit; `seed` imports the 8 curated records from `plugin/seed/` without overwriting existing records;
- `slop_visual_diff` — deterministic captures and pixel comparison;
- `slop_gate` — checks that each important claim is linked to an adequate evidence kind (screenshot/study for visual claims, test/study for functional claims, axe for accessibility), not just to an existing file;
- `slop_doctor` — checks skills, tools, optional dependencies, browser launch and knowledge-store access.

The repository also provides `portable/`, a generated Markdown export of the skills for agents that cannot load a DSH bundle. The DSH tools are not included there; the portable `AGENTS.md` documents the fallbacks.

The Client half adds an **End AI Slop** icon to the sidebar panel list. Its panel is an operational index: modules by phase, capability matrix, audited sources, and four prompts that open a new session.

## How to use it

1. Click the End AI Slop icon in the left sidebar, or ask the agent to use the `end-ai-slop` skill.
2. For references, provide one to five public URLs. The agent captures them with `slop_study` before making claims.
3. For a new project, the agent loads `art-direction`, `design-system-engineering` and `frontend-implementation` in order.
4. Before delivery, `slop_gate` requires an existing artifact for every step marked done; `slop_doctor` verifies the system itself.

The default knowledge store is the repository's `knowledge/` directory when the checkout is present, otherwise `$DSH_HOME/end-ai-slop/knowledge`. Each study writes artifacts under `knowledge/studies/`.

## Requirements and limitations

- Browser capture requires `playwright-core` and a system Microsoft Edge or Google Chrome. No browser binary is downloaded by this bundle.
- Pixel comparison requires `pngjs` and `pixelmatch`; WCAG automation requires `axe-core`.
- Install those optional packages from the repository root with `node plugin/scripts/setup.mjs`.
- Automated accessibility checks cover only part of WCAG. Keyboard, screen-reader and cognitive checks remain manual.
- Content behind authentication, paywalls or personalization is not captured unless a session is supplied; this bundle does not bypass access controls.
- Screenshots are evidence of one browser, one OS and one date. They do not prove other browsers, devices or states.
- The skills encode methods adapted from open sources; the bundle does not vendor those repositories. See the repository `docs/SOURCES.md` and `NOTICE.md`.

## Verification

The repository `docs/VERIFICATION.md` records what was actually executed: browser launch, capture, axe violations on a fixture, pixel diff, knowledge write/query/audit, gate verdicts, skill discovery and sidebar registration. The E2E suite adds a full tool-chain test and a real-browser panel harness. A capability that was not executed is reported as unverified or unavailable.
