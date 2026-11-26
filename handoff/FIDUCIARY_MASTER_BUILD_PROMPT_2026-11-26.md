# Fiduciary master build / continuation brief

This is an independently authored project brief informed by the linked prompt review. It is not a replacement for `AGENTS.md`, the latest handoff or direct user instructions.

## Goal

Build a polished browser review workspace where a person can inspect a synthetic deposition, compare supporting/challenging testimony, dispose of proposed findings, and independently track source-line review. Finish a runnable frontend slice and preserve an exact continuation path for the later Firebase AI Logic/privacy pipeline.

## Context to load

1. `SESSION_HANDOFF.md` — latest state, evidence, commands, blockers.
2. `handoff/FIDUCIARY_MVP_SCOPE.md` — approved narrow scope and privacy requirements.
3. `handoff/CORE_INSPECTION_2026-11-25.md` — repaired defects and frontend API contract.
4. `handoff/FIDUCIARY_HUMAN_AI_RESEARCH_2026-11-25.md` — source-first workflow rationale and evidence limitations.
5. `handoff/AWESOME_PROMPTS_REVIEW_2026-11-26.md` and `DESIGN.md` — selected practices, rejected defaults, visual/interaction decisions.
6. Current `package.json`, core types/validators, synthetic fixture and relevant implementation files before edits.

Do not reread session dumps or bulk research by default. Retrieve original evidence by the saved paths when a specific claim needs checking. Preserve IDs, exact commands/results, test failures and decisions when compacting.

## Build constraints

- Single synthetic fixture and desktop Chrome/Web journey. No arbitrary real transcript import, PDFs, cloud backend, telemetry or remote assets.
- Keep the inspected core API intact. A usable finding requires `errors.length === 0` and `sourceIntegrity === "source-resolved"`. Only a human action changes dispositions or per-line review.
- `unreviewedLineCount` overlaps representation. Show independent review progress and citation coverage; do not sum them as exclusive buckets.
- All initial proposals are hand-authored and `needs-review`. The UI must not imply a model ran.
- Use thin, typed React components and native browser/CSS behavior where sufficient. Keep core logic framework independent. Prefer a small explicit state model over a general workflow platform.
- Persist only bounded, validated review metadata in session storage. No source text in storage/export/network. An exported review snapshot is not an inference/privacy receipt.
- Show unavailable AI/sanitization/cloud states honestly. Do not invent a sanitized preview or approve/send control before its enforcement exists.
- Future inference must use Firebase AI Logic. Raw-source work requires `ONLY_ON_DEVICE`, no cloud fallback. Future cloud approval binds the exact sanitized payload/hash and invalidates on edits. App Check and network proof remain prerequisites for live hybrid claims.
- Apply the design tokens, source-navigation focus, cheap correction, responsive layout, reduced-motion support and meaningful action feedback.
- Preserve unrelated user files (`books/`, EPUB, source exports). No deployment, publication, submission or Devpost change without explicit confirmation. Follow the latest handoff about private repository checkpoint authorization.

## Execution shape

Work in coherent, runnable slices: review state and fixture proposals; app shell and evidence/source views; coverage and processing states; interaction verification and finish. Batch independent reads/checks. Keep one active implementation thread unless the user explicitly asks for delegation. Do not install a fleet of agents or concatenate upstream personas.

At each milestone record what changed, focused verification and limitations in `SESSION_HANDOFF.md`. When stuck, reproduce and localize the failure; make a targeted fix and rerun affected checks. Keep required rules enabled. End with the completed artifact and specific remaining blockers.

## Frontend done criteria

1. `npm run dev` opens the real local application; `npm run build` produces a served production artifact.
2. Three hand-authored findings resolve to real fixture spans. Earlier/later accounts are visible together. Source jumps focus the correct line and keep its question context available.
3. Accept/reject/undo affect finding status only. Per-line reviewed toggles alone change source-review progress. Rejecting findings removes their contribution to citation coverage.
4. Search, empty results, filters, next-unreviewed navigation, coverage navigation, reload and invalid-session recovery work.
5. Processing boundary shows no prepared payload or available AI/cloud run. No runtime source-bearing network call, remote font or tracker exists in this slice.
6. Review snapshot exports only document identity, review metadata and bounded status/limitations; no raw quote or testimony.
7. Existing core tests, TypeScript and SonarJS remain passing; production build and meaningful browser journeys pass. Record actual commands and results, including untested accessibility/privacy/inference areas.
8. Source/review screens remain usable at narrow widths, keyboard focus is visible, dialogs dismiss/return focus, and reduced motion is honored.
9. README, design/build report and handoff describe the actual completed state. Save exact next actions, uncommitted changes, browser/server state and blockers before rollover.

## Later pipeline continuation

The frontend slice and deterministic fixture draft are implemented. Continue from `src/privacy/local-payload.ts` and `src/ui/PayloadWorkbench.tsx`; do not rebuild them from scratch. Resolve the current Chrome 158 `LanguageModel.availability() === "unavailable"` observation, then implement the Firebase AI Logic on-device adapter and App Check setup against the actual selected Firebase project. Extend the current draft with verified on-device provenance, a genuine outbound gate, bounded adversarial probe/retry, runtime output adapter and non-reconstructive receipt. Recheck current SDK/event documentation before coding inference. Do not infer that the current always-blocked draft or frontend network observation validates a live hybrid pipeline. The Sprint 3 list approval email schedules November 27 delivery subject to supply; no issued credentials/active quota were observed in this session.
