# Fiduciary frontend build

**Date:** 2026-11-26

**Starting point:** inspected core checkpoint `18fc293`; 47 passing tests; no frontend.

**Status:** frontend and local pipeline foundation implemented and locally verified.

## Decisions

- Applied selected practices from `AWESOME_PROMPTS_REVIEW_2026-11-26.md`; preserved source-first scope and all inspected core contracts.
- Add a thin React/Vite frontend with plain CSS, system fonts and a small icon package. No animation framework or hosted assets.
- Three hand-authored synthetic findings, independent finding dispositions/source-line review, local session metadata, review snapshot export.
- Evidence review, source coverage and processing-boundary views. AI/sanitization/cloud remain unavailable and visibly blocked.
- Use the existing local SonarJS rules without disabling rules to make the frontend pass.

## Implemented

- Ink/sidebar and warm source workspace, original editorial typography, separate proposed findings and transcript panes, purposeful short transitions and reduced-motion support.
- Three validated hand-authored findings; supporting/challenging testimony; source jumps clear incompatible filters, focus the exact row and preserve question context.
- Accept/reject/undo changes finding dispositions only. Per-line source review remains independent. Coverage view exposes all lines and the overlap between cited/unreviewed counts.
- Literal source search, empty-state recovery, filters, next-unreviewed navigation, guide/reset modal, session-only metadata persistence, corrupt-state recovery, metadata-only JSON export.
- Production CSP denies application connections. Runtime resources are bundled locally; no telemetry, hosted fonts or model calls.
- Following the user's additional pipeline request: an in-memory, deterministic fixture payload draft with curated replacement mapping, exact JSON editor, UTF-8 byte count/SHA-256, strict coordinate/schema checks, protected-term/contact/hidden-character checks, local approval bound to hash+revision, and invalidation on every edit. JSON escape sequences are checked after decoding too. Returned previews are defensive copies; asynchronous checks cannot approve a newer revision.
- Local placeholder restoration verifies the restored quote against the original source. All ten fixture lines round-trip in tests.
- This draft has no network transport; `cloudAllowed` is always false. Its curated rules are not entity detection, Nano, anonymization, re-identification measurement, a complete egress gate or live Firebase integration.

## Files

- `src/review/`: framework-independent review metadata/model and React storage hook.
- `src/fixtures/sample-findings.ts`: labelled sample proposals, sourced from the unchanged transcript.
- `src/ui/`: app shell, findings/source workspace, coverage/processing views, payload workbench, native dialog, token-based CSS.
- `src/privacy/local-payload.ts`: local fixture draft, policy checks, approval binding, quote restoration.
- `vite.config.ts`, `index.html`, `public/favicon.svg`: runnable app and build-time local-only content policy.
- `e2e/review.spec.ts`, `playwright.config.ts`: production-browser journeys; Windows uses installed Chrome, CI uses Playwright Chromium, one worker.

## Verification

- Initial review-model slice: `npm test -- src/review/model.test.ts` — 13 passing.
- First production UI slice: `npm run test:e2e` — 8 passing (source navigation, independent decisions/coverage, reload, search/filters, corrupt state, export, keyboard/modal, CSP/network, responsive layout and automated accessibility).
- Before pipeline changes, `npm run check` — passed: 60 tests, original core coverage 98.01% lines/94.28% branches, build and audit clear.
- After local pipeline foundation, `npm run typecheck` — passed. `npm run test:coverage` — 76 passing in 5 files; combined core/review/privacy coverage 98.80% lines, 95.16% branches, 100% functions. The original core code has not changed; additional callers cover some previously unexecuted core branches.
- Final `npm run check` — passed: TypeScript, SonarJS/ESLint (0 errors/warnings), 76 tests in 5 files, V8 thresholds, production build, npm audit (0 reported vulnerabilities).
- Final combined core/review/privacy coverage: **98.80% lines (249/252), 95.20% branches (258/271), 97.74% statements (303/310), 100% functions (87/87)**. Privacy draft module: 100% lines/functions/statements and 97.91% branches. Coverage excludes React rendering/hooks, fixture data, config and browser-test code; browser journeys provide separate interaction evidence.
- Final `npm run test:e2e` — **10 passing in 52.3s**, one Chrome worker. Includes approved-preview edit invalidation, blocked seeded identifier, no payload/vault in browser storage, reload clearing the candidate, prepared-preview axe check, and 320px fit.
- Automated axe A/AA scans: no reported violations for evidence review, coverage, default processing and prepared payload states. Keyboard Enter/Escape, initial/returned modal focus and source-row focus are exercised. No screen-reader conformance claim.
- Responsive checks: 320, 390, 768 and 1440px across all three views, with reduced motion; prepared payload also checked at 320px. Production captures inspected visually at `reports/frontend-desktop.png`, `reports/frontend-mobile.png`, and `reports/payload-preview-desktop.png`. Captures are ignored local artifacts.
- Production bundle: 271.17 kB JS / 84.15 kB gzip; 32.34 kB CSS / 6.75 kB gzip at final code build. No remote assets or model calls. The observed review journey issued local GET asset requests only; CSP blocked a harmless outbound fetch probe.
- `git diff --check` — passed (only Windows line-ending notices).
- After normalizing the focused capture's scroll/focus position, `npm run test:e2e -- --grep "prepared payload UI"` — 1 passing; refreshed payload capture visually inspected. Only screenshot setup changed after the full 10-journey run.
- GitHub workflow installs Chromium and runs the production journeys after `check`. **Observed remote result:** implementation checkpoint `9d432b1df2ea5b0d94ed5856c5bb3e414596c225` passed all checks and the 10 production journeys on Ubuntu/Node 24/Chromium: [run 45728558590](https://github.com/Syedsaadhhh/fiduciary/actions/runs/45728558590), completed successfully in 1m5s. This is separate from the local Windows/Chrome result.

## Limits and next integration

- No Firebase AI Logic/App Check configured, no actual Nano/cloud inference, no attack probe, retry budget, runtime transport gate or inference/privacy receipt. Full no-raw-egress acceptance for that future pipeline is unproven.
- Fixture replacements are manually curated, retain some context, and cannot be applied to real client documents. Structure validation and known-term checks do not establish anonymity. Source hashes/document binding for external documents are still unbuilt.
- UI review metadata is per-tab session storage. Candidate text/vault/approval are memory only and clear when the processing view unmounts or the page reloads. Replacement counts explicitly describe initial fixture transformations, not later manual edits.
- Automated axe checks do not establish WCAG conformance. No NVDA/JAWS study, litigator usability study, field effectiveness or novelty validation has occurred.
- Gmail/IDE/credit findings and current Firebase setup sources are in `PIPELINE_READINESS_2026-11-26.md`.
- Connected Chrome 158 on Windows exposes the Prompt API, but its `LanguageModel.availability()` returned `unavailable`. No flag/model download changes were made. Resolve that actual device/browser state before claiming live on-device inference.

## Firebase integration slice

- Added `.env.example` with public Firebase Web config and App Check site-key names only; `.env*` remains ignored. Added `src/firebase/config.ts` setup validation and `src/firebase/client.ts` Firebase AI Logic/App Check initialization boundary.
- `ONLY_ON_DEVICE`, limited-use App Check tokens, post-interaction device initialization and strict `InferenceSource.ON_DEVICE` response checking are implemented. A fixed capability probe is available in `src/ui/OnDeviceProbe.tsx`; it never sends transcript text.
- No project was created before the server restart. No actual Firebase config, App Check key or debug token is present. The probe stays disabled and the app remains local-only until the next connected console run supplies a dedicated project/Web app.
- Firebase SDK installation initially reported four high findings through the transitive Firestore package; pinning `@grpc/grpc-js` to `1.14.7` via npm override reduced `npm audit` and `npm audit --omit=dev` to zero. Recheck this against the current registry on future installs; do not use `npm audit fix --force` blindly because its suggested Firebase downgrade is breaking.

## Checkpoint

Implementation/research checkpoint `9d432b1` is committed and pushed to private `main`. A following documentation-only checkpoint records the observed remote result and rollover state; it does not change executable code. Unrelated `books/` and `The_Count_of_Monte_Cristo.epub` remain untracked and untouched. Raw/private email source reference and generated screenshots stay under ignored `reports/`. Both agent-opened Chrome tabs (Gmail and the app inspection tab) were closed; the development server remains running.
