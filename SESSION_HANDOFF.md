# Session Handoff

**Workspace:** `E:\BuildhybridAi`  
**Project:** Fiduciary for #BuildHybridAI 2026  
**Updated:** 2026-11-25

## Current State

- The canonical workspace has been moved to this E: drive folder.
- The previous OpenCode session export is preserved at `previous-session`; an earlier export is at `earlier-session-export.json`.
- Event research, practitioner findings, prototype, and scope documents have been copied into this workspace.
- No runnable Fiduciary app or backend source was found. There is nothing to start with a dev server yet.
- The most recent product scope is a single Web/Chrome, synthetic-deposition Evidence Map workflow. It has not been implemented.
- The previous turn-limit error interrupted a newer request for deeper scientific/psychological research. That research is the active task; do not assume the product decision is final.

## Existing Evidence and Decisions

- Read `handoff/FIDUCIARY_CONTEXT.md` for the earlier end-to-end continuation context.
- Read `handoff/FIDUCIARY_RESEARCH_2026-11-25.md` for current competitor, practitioner, and market research.
- Read `handoff/BUILDHYBRIDAI_EVENT_AUDIT_2026-11-25.md` for the event requirements and recent official updates.
- Read `handoff/FIDUCIARY_MVP_SCOPE.md` for the current proposed MVP, acceptance criteria, and explicit cuts.
- That MVP is a baseline, not a settled answer to the user's latest request to challenge it with psychology, cognition, evidence-review, and human-AI trust research.

## Active Research Pass

Continue the user's upgraded research brief: find an evidence-backed, unusually useful direction by reviewing peer-reviewed/primary research on legal evidence review, cognitive load, memory/source monitoring, decision support, automation bias, human-AI trust, and practitioner workflows. Compare adjacent tools and comparable winners. Separate facts, vendor claims, practitioner anecdotes, and hypotheses. Preserve direct URLs and access dates.

Run this as a 10-source batch, but open and inspect one browser page at a time, then close it before the next source to avoid repeating the earlier laptop slowdown. Do not open ten pages concurrently. Avoid re-reading already captured findings unless needed to verify a claim.

After the batch:

1. Add a dated research note under `handoff/` with sources, findings, limitations, contradictions, and product implications.
2. Challenge whether the proposed Evidence Map is sufficiently novel and whether a more useful cognitive/review workflow is supported by evidence.
3. Recommend one product direction with evidence, novelty, build feasibility, and Firebase AI Logic fit; state what remains uncertain.
4. Update this handoff before starting implementation.

## Implementation Phases

The user prefers work to be split across sessions: backend/core logic, frontend, deployment, submission, then demo video. First verify whether a server backend is actually needed. The current scope is privacy-sensitive and may be safer as a client-side app using Firebase AI Logic directly; never introduce server-side raw-transcript storage or processing just to create a conventional backend phase.

When the research/product gate is satisfied, work in small runnable vertical slices. Keep tests and Firebase configuration reproducible, then hand off with the exact commands and current status. Do not deploy, submit, publish, or make account changes without explicit confirmation.

## Session Rollover Protocol

Before a session ends or approaches its turn limit:

- Update this file with completed work, decisions, changed files, tests, blockers, and the next exact action.
- Save current research and implementation notes to files, not chat only.
- Run `git status` and record whether changes are committed. Never discard user work.
- Keep exports and local source captures out of public commits.
- Start the next session in `E:\BuildhybridAi` and read this file first.

## Verification

- Workspace setup files were created and source material copied on 2026-11-25.
- Git has not yet been initialized or committed; check `.git` and `git status` before doing so.
- No tests or app startup command exist until implementation begins.
