# Notices and attributions

This repository contains original code, original skill instructions and original documentation, released under the MIT license in `LICENSE`.

## No third-party skill files are bundled

The files under `plugin/skills/` are written for this project. They are not copies of external skills. Methods, taxonomies and review procedures were studied in the sources below, then re-expressed and reimplemented. No source text is reproduced at length.

## Method sources

These projects informed the methods. Their repositories are not vendored. Each entry records the license established during the audit on 2026-12-03; see `docs/SOURCES.md` and `docs/research/` for commits, inspected files and limitations.

| Source | License | What informed this project |
|---|---|---|
| [microsoft/playwright](https://github.com/microsoft/playwright) | Apache-2.0 | Browser capture, locators, ARIA snapshots, emulation, visual comparison concepts. Used as a runtime dependency, not copied. |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | MIT | Site classification, screen-by-screen plan, multi-width finish gate, copy lint, asset provenance. |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0 | Scored review, P0–P3 findings, separation of deterministic checks from judgment. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | MIT | Data-driven style reasoning, token structure, override workflow. No CSV data vendored. |
| [aladicf/better-web-ui](https://github.com/aladicf/better-web-ui) | Custom `NOASSERTION` | General ideas only (explicit project context, distinct directions, grayscale hierarchy); no text or code copied. |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | No SPDX file; README claims MIT | No text or code copied because the repository has no LICENSE file. Its MIT upstream `web-interface-guidelines` is listed separately. |
| [RitvikChunamari/rcs-frontend-skill](https://github.com/RitvikChunamari/rcs-frontend-skill) | MIT | Quality gate semantics (a pass without evidence becomes `not_run`), interaction contract, read-only project inspection. The gate implementation here is original. |
| [morluto/rea](https://github.com/morluto/rea) | MIT (with separate third-party obligations) | Evidence vocabulary: stable id, coverage, limits, residual unknowns; resemblance is not causality; absence in partial evidence is not absence. No code copied. |
| [goodnight000/api-anything](https://github.com/goodnight000/api-anything) | MIT | Transport-tier thinking and explicit limits; not integrated, out of visual-audit scope. |
| [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) | MIT | Interface review checklist themes. |
| [anthropics/skills — frontend-design](https://github.com/anthropics/skills) | Apache-2.0 at the skill directory | Anti-slop taxonomy, one bold move, tokens before code. Root license absent; only the skill directory license verified. |
| [Gabriel-Dalton/digital-accessibility-skill](https://github.com/Gabriel-Dalton/digital-accessibility-skill) | MIT | WCAG 2.2 finding format and manual test stack. |
| [dylantarre/design-system-skills](https://github.com/dylantarre/design-system-skills) | MIT | Primitive → semantic → component architecture. |
| [mocasus/unprompted](https://github.com/mocasus/unprompted) | MIT | Slop-rule taxonomy and delivery gate; pilot only, not integrated. |

No endorsement by the authors of these projects is implied.

## Runtime dependencies

These are optional dependencies declared by `plugin/package.json`. They are installed separately into `plugin/node_modules/`; they are not vendored in this repository.

| Package | Version tested | License | Copyright / notice |
|---|---|---|---|
| `playwright-core` | 1.65.2 | Apache-2.0 | Microsoft Corporation and contributors. See the package `LICENSE` and `NOTICE` in `node_modules/playwright-core/`. |
| `axe-core` | 4.14.1 | MPL-2.0 | Deque Systems, Inc. and contributors. Used unmodified. Source: https://github.com/dequelabs/axe-core |
| `pngjs` | 7.0.0 | MIT | Copyright (c) 2013 Krzysztof Kwiatkowski and contributors. |
| `pixelmatch` | 7.2.0 | ISC | Copyright (c) 2019 Vladimir Agafonkin and contributors. |
| `react`, `react-dom` | 18.3.1 | MIT | Dev-only dependency for the panel render test (`panel.test.mjs`); not part of the runtime bundle. Copyright Meta Platforms, Inc. and affiliates. |

`playwright-core` does not download browser binaries. This bundle launches a system Microsoft Edge or Google Chrome. Review Microsoft's or Google's terms for browser automation in your context.

## External pages

The verification run captured public pages from `smashingmagazine.com` and `linear.app`. Those captures remain local under `knowledge/studies/` and are ignored by Git. They are third-party content, not part of this repository's licensed material. Do not redistribute them without checking the sites' terms.

## DeepSeek Harness

DeepSeek Harness and its packages are not included in this repository. The bundle uses their public plugin, skill and tool APIs at runtime. Their licenses and terms remain in force.
