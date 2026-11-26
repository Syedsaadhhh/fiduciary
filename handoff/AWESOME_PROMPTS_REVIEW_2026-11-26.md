# Awesome Prompts: Fiduciary application review

**Access date:** 2026-11-26

**Repository:** https://github.com/ai-boost/awesome-prompts

**Snapshot:** `8acf111dc82c02eac89e9648d98668063ce944d3`

**Evidence class:** third-party prompt collection; design and workflow suggestions, not empirical proof or an implementation dependency.

## Finding

The useful material helps turn Fiduciary's existing product decisions into repeatable build contracts, a coherent interface, and specific validation tasks. It does not establish market demand, novelty, legal accuracy, security, or measured time savings. The repaired core and existing human-AI research take precedence over generic prompt defaults.

The repository index and tree were inspected, then the following 17 prompt files were read. This is a relevant selection, not a claim to have read thousands of library entries. No upstream prompt is installed as an agent instruction, copied into product runtime, or allowed to override workspace rules.

## Selected material and application

All links pin the reviewed snapshot. Each row's relevance note states what is retained and what is excluded.

| Source | Relevance to Fiduciary / application |
| --- | --- |
| [Agentic coder](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/agentic_coder.txt) | Inspect existing code before edits, define completion, preserve existing tests, validate boundaries. Apply to the frontend build; use our actual tools and risk-based testing policy. |
| [Improve audit planner](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/shadcn_improve_audit_planner.txt) | Self-contained build plans with paths, acceptance commands, known limits, and drift checks. Retain the plan format; its planner-only role and automatic executor dispatch do not apply. |
| [Agent harness designer](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/agent_harness_designer.txt) | Persist decisions/checkpoints, constrain tools, separate instructions from source data, define recovery. Use one implementer and durable handoff; no new orchestration platform. |
| [Context compression architect](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/context_compression_architect.txt) | Compact working context while preserving identifiers, exact failures, commands, and retrieval paths. Keep original source records read-only; no compressor/model installation or claimed token savings. |
| [Codex prompt architect](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/openai_codex_cli_prompt_architect.txt) | Goal/context/constraints/done structure. Apply to the master build brief and future continuation prompts. No platform-specific command assumptions. |
| [Frontend taste engineer](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/frontend_taste_engineer.txt) | Deliberate typography, responsive grid, restrained palette, feedback for actions, transform/opacity motion. Reject perpetual motion, cursor magnetism, forced bento grids, huge radii, and arbitrary bans on fonts; readable evidence matters most. |
| [Generative UI architect](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/generative_ui_architect.txt) | Small typed components, semantic HTML, complete empty/error/disabled/selected states, focus management. Use fixed, inspectable UI rather than runtime-generated controls. |
| [Design system spec architect](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/design_system_spec_architect.txt) | Durable DESIGN.md with named tokens and component behavior. Record exact palette, type, layout, motion and states. Accessibility remains a test target, not an automatic conformance claim. |
| [Anti-AI-slop design architect](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/anti_ai_slop_design_architect.txt) | Fit structure to the task, avoid fabricated metrics/testimonials, keep tokens consistent, check narrow widths. Use a document/review split, not a landing-page template. No invented self-grading badges. |
| [Market research strategist](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/market_research_strategist.txt) | Segment buyer/user, compare substitutes, define validation priorities. No unsourced market sizes or invented willingness to pay. Existing competitor evidence remains dated and bounded. |
| [AI-native product architect](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/ai_native_product_architect.txt) | Work backward from review outcomes; expose failure and undo. Reject conversational-first UI, autonomous legal decisions, self-learning from testimony, and generative layouts. |
| [UX research specialist](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/ux_research_specialist.txt) | Concrete usability tasks, error/time observations, neutral interview questions, record uncertainty. No simplistic sample-size rule treated as statistical proof. |
| [Accessibility auditor](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/accessibility_auditor.txt) | Keyboard, dialog focus, landmarks, reduced motion, zoom, automated checks plus manual limits. Do not repeat its unsubstantiated automation-detection percentages or claim full compliance from a scanner. |
| [Verification specialist](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/verification_specialist.txt) | Exercise actual interactions and failures, run build/tests, verify assets and state. Apply as a review lens in this session; not a separate installed read-only agent. |
| [Deep research](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/deep_research.txt) | Focused questions, provenance, conflicting evidence, explicit gaps. Avoid mandatory source-count quotas when existing evidence already answers the build question. |
| [Brand strategist](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/brand_strategist.txt) | Consistent promise, voice, visual identity, experience aligned with claims. Describe checking source evidence; no claims of market leadership or legal outcomes. |
| [Auditable enterprise harness](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/prompts/auditable_enterprise_llm_agent_harness_architect.txt) | Code owns source admission, validation and trace contracts. Prompts do not replace the quote verifier or future egress gate. Preserve our source-first order and synthetic labels even where its generic output-hygiene rules suggest hiding them. |

## Licensing and supply-chain decision

The [root license](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/LICENSE) is GPL-3.0. The [library source inventory](https://github.com/ai-boost/awesome-prompts/blob/8acf111dc82c02eac89e9648d98668063ce944d3/library/README.md) lists several separately licensed sources (including CC0, MIT, Apache-2.0 and attributed examples). Those library labels must not be assumed to cover every `prompts/` file. We retain links and independently worded project decisions rather than vendoring upstream text or adding a runtime dependency. Revisit exact licensing if copying files later.

No prompts from leak/jailbreak collections, external agent installers, automatic-update systems, tracking services, or image/video generators are needed for this build.

## Fiduciary synthesis

1. **Product:** reviewer sees proposed testimony beside original wording; contrary evidence remains visible; omitted lines have an explicit route back into review.
2. **Trust:** distinguish source matching, finding validity, human disposition, and per-line review. No global “verified” or AI-confidence score.
3. **Visual:** ink navigation, warm paper source surface, forest-green actions, amber potential-inconsistency labels, fine rules and legible coordinates. Motion signals selection and state changes without moving evidence continuously.
4. **Engineering:** thin React/Vite browser application on the existing TypeScript core; no raw-source backend, telemetry, remote fonts, or fake model calls. Use local session state containing review metadata only.
5. **Validation:** existing SonarJS/core checks plus repeatable UI journeys, reload/invalid-state recovery, independent coverage counts, responsive layout, keyboard and bounded network observations.
6. **Continuity:** a master build brief and milestone report carry exact files, decisions, commands and blockers across sessions. Large coherent slices still have verification checkpoints.

## B2B positioning and validation backlog

**Primary user hypothesis:** a litigation associate or paralegal checking a first-pass deposition review. **Buyer hypothesis:** the supervising attorney or small litigation practice choosing a review workflow. These are hypotheses grounded in earlier practitioner anecdotes, not newly interviewed customers.

**Job:** find the testimony behind a proposed point, inspect the competing account, and notice source material that findings do not represent. **Substitutes:** manual transcript annotations, a generic AI digest followed by manual checking, and established deposition tools. Everlaw/Filevine breadth and the privacy-focused hackathon entries are already recorded in the November 25 research; this repo supplies no new competitor evidence.

**Positioning candidate:** “Check each finding against the testimony. Keep the missing pieces in view.” The candidate differentiator is the interaction between source navigation, contrary spans and independent review coverage. Novelty and commercial demand remain unproven.

**Exploratory validation tasks, not completed research:**

- Ask a practitioner to recount their last transcript-review error and demonstrate the current checking workflow before showing Fiduciary.
- Give the synthetic timing pair; observe whether they inspect both answers and their questions before disposing of the finding.
- Ask them to locate testimony outside the findings. Record completion, wrong turns, and whether cited lines are mistaken for reviewed lines.
- Ask what they believe “Source matched” proves. Any interpretation as semantic/legal verification is a design failure to repair.
- Compare with their ordinary annotation workflow on equivalent synthetic tasks; counterbalance task order. Record time and errors without claiming population-level effects.
- Ask who approves tools, what data-handling evidence they need, and what existing spend would be displaced. Do not invent prices or ROI.

**Creative ideas selected for the prototype:** linked earlier/later testimony, a per-line review gutter, independent review/citation indicators, and direct navigation from uncovered lines. **Deferred:** narrative generation, broad matter management, timeline builder, multi-agent legal debate, additional document formats, and cinematic backgrounds.

## Build artifacts

- `DESIGN.md`: persistent visual and interaction specification.
- `handoff/FIDUCIARY_MASTER_BUILD_PROMPT_2026-11-26.md`: project-specific reusable build/continuation brief.
- `handoff/FRONTEND_BUILD_2026-11-26.md`: implementation and observed verification, updated as work completes.
- `SESSION_HANDOFF.md`: current milestone and exact next action.

## Mobbin reference pass

**Access date:** 2026-11-26. **Evidence class:** product screenshots, visual/interaction reference only. Five returned previews were visually inspected through the user's Mobbin MCP. They do not demonstrate animation behavior or usability outcomes.

| Reference | Observed pattern / adaptation |
| --- | --- |
| [Spellbook review](https://mobbin.com/screens/7d6cb2f0-92cf-4134-bedd-131819e9cce3) | Review discussion and a source document occupy adjacent panes. Retain adjacency; replace chat with source-linked findings and explicit human decisions. |
| [WRITER highlights](https://mobbin.com/screens/d4011ba4-081d-431c-a9ca-d0835d2212df) | Narrow highlight/summary pane beside a larger document. Retain a clear distinction between proposed interpretation and source text; do not lead with a narrative summary. |
| [Slite document/comments](https://mobbin.com/screens/de1e7f91-22f2-4b9c-81c2-46fe74ffbcd6) | Navigation, main document and contextual comment rail separate concerns. Retain scoped context and stable navigation; omit collaboration and document editing. |
| [Linear issue detail](https://mobbin.com/screens/beb9d6b3-ec34-46d7-9332-320fcb32a338) | Compact navigation and list alongside a detail panel, with discrete status/properties. Retain restrained chrome, explicit dispositions, and thin dividers. |
| [Linear project/detail](https://mobbin.com/screens/73891735-c12b-4ed3-bd7f-fc6bc3c52228) | Document activity and property rail; contextual actions are local to the object. Keep source actions next to their line rather than in a global approval panel. |

These are reference links, not licensed assets bundled in Fiduciary. No Mobbin account saves/comments were posted. Motion is independently designed from interaction requirements: brief selection/content transitions and reduced-motion support.
