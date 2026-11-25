# BuildhybridAI Workspace

Canonical workspace for the Fiduciary project and its #BuildHybridAI 2026 research and implementation.

## Start Here

1. Read [`SESSION_HANDOFF.md`](SESSION_HANDOFF.md).
2. Review the relevant files in [`handoff/`](handoff/) before changing product scope.
3. Keep this folder as the working directory when moving between OpenCode sessions.

## Layout

- `previous-session` - original exported session; preserve unchanged.
- `earlier-session-export.json` - earlier source conversation export; preserve unchanged.
- `handoff/` - current research, event audit, product scope, and continuation context.
- `research/buildhybridai-2026/` - archived Devpost/Firebase source captures for local reference; do not publish raw captures by default.
- `research/prototype/` - supplied prototype PDF and extracted text; do not publish without checking rights.
- `SESSION_HANDOFF.md` - current state and next steps across sessions.
- `AGENTS.md` - durable instructions for future coding sessions.

## Current State

The first 10-source human-AI evidence-review research pass is saved in [`handoff/FIDUCIARY_HUMAN_AI_RESEARCH_2026-11-25.md`](handoff/FIDUCIARY_HUMAN_AI_RESEARCH_2026-11-25.md). The private GitHub remote is configured. A client-side TypeScript core now models the synthetic deposition, resolves exact quotes to source coordinates, validates evidence links, and tracks review coverage. Its tests, type-check, and dependency audit pass.

There is no frontend or dev server yet. The next phase is the Web/Chrome review interface; start a local server when that phase has a working screen. Firebase AI Logic and App Check are not wired yet.

## Quality inspection

The [pre-frontend audit](handoff/CORE_INSPECTION_2026-11-25.md) records citation, coverage, and input-validation defects found and repaired after the original 14 tests passed. The current suite has 47 tests and includes local SonarJS analysis. It does not certify the unbuilt privacy/inference pipeline.

Use Node 24:

```powershell
npm ci
npm run check
```

`npm run lint:report` writes a local JSON analysis report; `npm run test:coverage` produces HTML and LCOV coverage reports. GitHub Actions runs the same quality checks on pushes and pull requests. No SonarQube server is required.
