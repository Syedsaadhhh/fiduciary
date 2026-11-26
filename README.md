# Fiduciary

Source-first deposition review prototype for #BuildHybridAI 2026. Check proposed findings beside the original testimony, inspect competing accounts, and track which source lines you have actually reviewed.

The current build uses one explicitly synthetic deposition and three hand-authored findings. It includes a working browser interface and local payload-preparation foundation. **Firebase AI Logic and App Check are not connected; no AI inference runs in this build.**

## Run locally

Use Node 24 and Chrome on Windows:

```powershell
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. For a production build:

```powershell
npm run build
npm run preview
```

Production preview runs at `http://127.0.0.1:4173`. No Firebase credentials are required for the synthetic review path.

## Try the sample

1. Inspect the two accounts in the first proposed finding. Select a quote to focus its exact source line; the surrounding question remains available.
2. Accept, reject or undo a finding. These decisions never mark source lines reviewed.
3. Mark an individual source line reviewed using its gutter button. Open **Source coverage** to find testimony outside findings and see independent citation/review counts.
4. Open **Processing boundary** and prepare a local candidate payload. Inspect/edit its exact JSON, byte count and SHA-256. Known fixture identifiers or malformed coordinates block local approval; every edit invalidates approval. Cloud processing remains blocked.
5. Export review metadata as JSON, or reset the sample review. Export contains no transcript text and is not an inference/privacy receipt.

## Data and trust boundaries

- Source wording/coordinates are checked deterministically. Matching text does not establish entailment, witness truth or a legal contradiction.
- Source review and finding dispositions are separate human actions. Citation coverage is not semantic completeness.
- The payload preparer uses manually curated replacements for this fixture. It is not Gemini Nano, general-purpose entity detection, anonymization or re-identification testing. Do not use real client documents.
- Review metadata persists in this tab's session storage when available. Source text, replacement map, candidate payload and approval are not saved to browser storage or exported. The payload draft clears when its view unmounts or the page reloads.
- No application network transport, remote font, tracker or model call exists. The production build denies connections using CSP; Vite development uses local HMR. This does not validate the future Firebase egress pipeline.
- Planned hybrid inference must use Firebase AI Logic, with raw-source operations restricted to `ONLY_ON_DEVICE`, explicit sanitized-payload approval, an enforced outbound gate and App Check. See the [pipeline readiness note](handoff/PIPELINE_READINESS_2026-11-26.md).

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

## Current state and design

The [human-AI research](handoff/FIDUCIARY_HUMAN_AI_RESEARCH_2026-11-25.md) motivates source-first review and cheap corrections. The [prompt repository review](handoff/AWESOME_PROMPTS_REVIEW_2026-11-26.md) records 17 selected references, Mobbin observations, B2B validation hypotheses and rejected defaults. These are design inputs, not proof of market demand or usability.

[`DESIGN.md`](DESIGN.md) defines the ink/paper/forest visual system, responsive behavior and reduced-motion rules. The [master build brief](handoff/FIDUCIARY_MASTER_BUILD_PROMPT_2026-11-26.md) and [frontend build report](handoff/FRONTEND_BUILD_2026-11-26.md) make the work resumable across sessions.

## Quality inspection

The [pre-frontend audit](handoff/CORE_INSPECTION_2026-11-25.md) records citation, coverage, and input-validation defects found and repaired after the original 14 tests passed. The current suite has 47 tests and includes local SonarJS analysis. It does not certify the unbuilt privacy/inference pipeline.

Run the required static/core/build checks:

```powershell
npm run check
```

`npm run check` runs TypeScript, SonarJS/ESLint, unit tests with coverage, production build and dependency audit. `npm run lint:report` writes local scanner JSON; `npm run test:coverage` produces HTML/LCOV coverage. No SonarQube server is required.

Run the production browser journeys:

```powershell
npm run test:e2e
```

Local browser tests use installed Google Chrome with one worker. CI installs Playwright Chromium and runs the same journeys after `check`. Browser tests cover source focus, independent review/coverage, reload/corrupt state, filters/search, metadata export, modal keyboard behavior, blocked connections, responsive widths, automated accessibility and payload approval invalidation. Screenshots and reports are local artifacts under ignored `reports/` and `test-results/`.

Automated accessibility checks do not establish WCAG conformance. Live on-device/cloud behavior, App Check enforcement, adversarial probing, a complete egress gate, bounded retry and an inference receipt remain to be implemented and tested.
