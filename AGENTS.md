# Fiduciary Workspace Instructions

## Continuity

- Treat `E:\BuildhybridAi` as the canonical workspace across sessions.
- Read `SESSION_HANDOFF.md` before continuing work.
- Keep `previous-session` and `earlier-session-export.json` as read-only source records. Never edit, move, or delete them.
- Update `SESSION_HANDOFF.md` whenever a decision, implementation milestone, blocker, or test result changes.
- Save new research as dated Markdown with direct source URLs, access date, evidence class, and a short relevance note. Do not overwrite earlier research.
- When a session is nearing its turn limit, write a complete handoff before stopping; do not depend on chat history alone.

## Product Guardrails

- The current project is Fiduciary, a deposition evidence-review concept for #BuildHybridAI 2026.
- The last approved scope is in `handoff/FIDUCIARY_MVP_SCOPE.md`. Treat it as the working baseline, but revisit it only with evidence and record any change in the handoff.
- Keep raw source text local. Never add a cloud backend that receives raw deposition text.
- Any AI inference for the hackathon must use Firebase AI Logic. Do not represent regex or another local fallback as Gemini Nano.
- Do not claim anonymity, zero risk, legal compliance, privilege, or verified citations unless the exact claim is technically demonstrated and bounded.
- Favor source-linked evidence review over generic legal chat or broad document features.

## Engineering and Data

- Preserve all user files and existing research. Inspect before replacing anything.
- Keep credentials and local configuration out of Git. Use `.env.example` only for non-secret variable names.
- Run focused tests after each implementation slice and record the exact commands/results in `SESSION_HANDOFF.md`.
- Do not deploy, publish, register, submit, or alter the user's Devpost project without explicit confirmation.
