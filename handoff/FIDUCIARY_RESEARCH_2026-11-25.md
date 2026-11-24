# Fiduciary — Hard Research Brief

**Research date:** 25 November 2026  
**Method:** Connected Chrome browser, one source at a time after tab-load throttling was requested. Direct Reddit threads, live #BuildHybridAI Devpost submissions, official Chrome winner posts, official legal-tech documentation, and current anonymization research were reviewed.  
**Status:** Research only. No Fiduciary implementation was started.

## Executive verdict

Fiduciary remains worth pursuing, but its original broad claim is no longer differentiated enough:

> “Mask private text locally, send placeholders to cloud AI, restore locally, and issue an audit receipt”

is now visibly present in multiple live #BuildHybridAI submissions, including **SafeDraft**, **PII-Zero**, **Paperwork Decoder**, and partially **GroundEd/Chaupal**. PII-Zero is especially close: it claims local Gemini Nano scrubbing, a zero-PII gate, cloud Gemini analysis, local restoration, audit receipts, a Chrome side panel, and an Android app.

The winning version of Fiduciary must therefore be:

> **A deposition-specific, fail-closed evidence workspace that finds potential inconsistencies and produces source-verifiable work product while keeping the original transcript local.**

Privacy airlock is the enabling mechanism. It should not be the entire product pitch.

The strongest unclaimed wedge found in this research is the combination of:

1. Deposition-specific source coordinates (page/line, speaker, turn, exhibit).
2. Deterministically verified quotes rather than model-asserted citations.
3. Potential-inconsistency pairs with two visible source spans.
4. Omission/coverage accounting so reviewers can see what the digest did not use.
5. A local pre-egress policy gate plus a remote adversarial test whose final decision remains local.
6. A truthful, reviewable receipt rather than a claim of “zero risk” or legal compliance.

## Evidence classes

- **Official / primary:** Google Chrome winner posts, Firebase/Devpost pages, Filevine and Everlaw documentation, ABA Formal Opinion 512 PDF listing, arXiv paper.
- **Direct practitioner evidence:** Full Reddit threads in `r/LawFirm`, `r/Lawyertalk`, `r/paralegal`, and `r/legaltech`.
- **Self-reported competitor evidence:** Live Devpost project pages. Treat claims, metrics, test counts, and security guarantees as entrant claims until independently verified.
- **Search discovery only:** Google AI summaries/snippets. Useful for finding sources, not sufficient alone for a product claim.

## Practitioner findings from direct Reddit threads

### 1. Verification cost can erase the benefit

Direct thread: `https://www.reddit.com/r/paralegal/comments/1m2a159/ai_for_medical_and_dep_summaries/`

- A paralegal said that reviewing the AI summary, medical records, and transcript to ensure nothing foolish or important was missed can take as long as reviewing the material directly.
- The original poster still accepted the tool because workload was impossible and the summary was for internal orientation rather than pleadings.
- A user reported using Westlaw CoCounsel for multiday depositions because it could export the summary with footnote citations back to the deposition; the add-on was described as expensive.

**Product consequence:** Fiduciary must optimize the *verification workflow*, not merely generation. A reviewer needs one click from every claim to exact source text, plus a list of unrepresented/uncertain source spans.

### 2. Page/line citations are unstable in general AI

Direct thread: `https://www.reddit.com/r/LawFirm/comments/1hk2vqm/does_anyone_use_ai_for_deposition_summaries/`

- “Which AI are you going to use to check and see if your AI summary was accurate?”
- A user said line references were sometimes accurate and sometimes completely off.
- A Filevine user described analysis as hit-and-miss and said omissions are difficult to detect because checking requires doing the analysis manually.
- One firm reported a roughly $20k/year quote based on volume.

Direct thread: `https://www.reddit.com/r/legaltech/comments/180tano/ai_for_summarizing_case_depositions/`

- A lawyer warned against outsourcing deposition summaries without an ironclad data-use agreement.
- CaseMark’s vendor response described narrative, page-line summaries, transcript querying, and Word export.

**Product consequence:** Citation verification and confidentiality are both existing market demands. Fiduciary needs to prove that its local verifier is deterministic, not simply “another AI checking AI.”

### 3. Manual anonymization is a real but not universal pain

Direct thread: `https://www.reddit.com/r/Lawyertalk/comments/1unf45t/how_do_you_handle_client_info_when_using_ai_tools/`

Reported practices included:

- Never use real names, addresses, or businesses; abstract them.
- Use a personal local AI server disconnected from the internet.
- Use an enterprise/in-house tool with assumed privacy controls.
- Use a local anonymizer that emits a Markdown file with anonymous names/places.
- Manually redact or only upload documents safe to publish publicly.
- A commenter explicitly said automatic local scrubbing with local restoration would be genuinely useful because manual deletion misses identifiers.

**Product consequence:** Local masking has demand, but the segment already has multiple entrants. Fiduciary’s value must be the deposition work product and the evidence/attack loop.

### 4. Lawyers use AI as a first-pass assistant, not a final authority

Direct thread: `https://www.reddit.com/r/Lawyertalk/comments/1oif6bi/what_are_you_using_ai_for_that_is_actually/`

- Practitioners described proofreading, drafting, document mining, and extracting salient deposition points as useful.
- They repeatedly rejected blind trust for case research and citations.
- One user said AI can be useful for deposition summaries and questions but still needs review.
- Another described enterprise tools as more acceptable because the organization controls the environment.

**Product consequence:** UI should state “review faster,” not “replace review.” Human-review status belongs in the evidence matrix.

## Live #BuildHybridAI competitor findings

### SafeDraft — closest generic privacy competitor

URL: `https://devpost.com/software/safedraft`

Self-reported features:

- Deterministic local PII shield, not AI.
- Detects ten types of personal data, including names, emails, phones, postal codes, dates, money, addresses, IDs, URLs, and validated card/IBAN patterns.
- Masked preview shown before any AI call; placeholder map only in tab memory.
- Firebase AI Logic hybrid inference with `PREFER_ON_DEVICE` for short text and `PREFER_IN_CLOUD` for long text.
- `response.inferenceSource` badge.
- Placeholder repair/audit for missing, duplicated, or invented placeholders.
- Local restoration after generation.
- 81 unit tests and adversarial review rounds.
- Honest limitation: demo video did not demonstrate on-device inference because Nano was unavailable; all badges were cloud.

**What this eliminates as a unique claim:** local mask, placeholder integrity audit, preview, route badge, local restore, receipt/transparency log.

### PII-Zero — direct and serious competition

URL: `https://devpost.com/software/devpost-buildhybridai-2026-31808`

Self-reported features:

- “Prompt Firewall” for HIPAA/legal/financial policies.
- Local Gemini Nano redaction plus cloud Gemini analysis.
- 18-category policy matcher and SHA-256 pre-send receipt.
- Local Map vault, no localStorage, browser-RAM parsing of PDF/DOCX/TXT.
- Three output modes: Smart Tokens, Synthetic Alias, Blackout.
- Batch Studio with shared cross-document vault and cross-file risk detection.
- Chrome MV3 side panel plus native Kotlin/Compose Android app.
- Legal/medical/financial scope.
- Claims a live SSN leak-blocker test and “0 raw PII sent.”

**Brutal implication:** Fiduciary cannot win by being “another privacy-first legal/clinical airlock,” nor by adding an Android app alone. It needs the deposition-specific evidence layer and a more credible threat model.

### Paperwork Decoder — adjacent legal-document competitor

URL: `https://devpost.com/software/paperwork-decoder`

Self-reported features:

- Explains tax/bank/landlord letters while protecting identity.
- Local detection of names, addresses, IDs, bank accounts, phones, emails.
- Cloud receives placeholders and response is rehydrated locally.
- Per-feature modes: on-device-only for image reading and personal-detail detection; cloud-only for explanation/drafting; preference mode for simplification.
- Deterministic patterns plus on-device model, whole-word matching, name-part splitting, and source validation.
- Honest degradation if Nano is unavailable: pattern masking and manual user review instead of silent cloud egress.
- Web + Android and explicit test instructions.

**Lesson:** The fallback and reviewer-visible redaction screen are strong UX patterns. Fiduciary should copy the honesty, not the generic letter use case.

### GroundEd and Chaupal — benchmark for polish, evidence, and multi-surface scope

URLs:

- `https://devpost.com/software/grounded-wsn2oy`
- `https://devpost.com/software/chaupal`

Self-reported strengths:

- Clear offline-first problem with a named user and measurable behavior.
- Exact `response.inferenceSource` badges rather than guessed routing labels.
- Explicit airplane-mode capability tables.
- Verbatim source quotes on generated questions.
- Cross-tier verification / re-checking.
- Test suites, failure stories, production incident writeups, and live URLs.
- Use of App Check token exchange rather than leaking debug-token secrets.
- Firestore offline behavior and race conditions documented.
- Chaupal reports held-out answer measurements, uncertainty handling, and teacher override.

**Lesson:** Judges are likely to reward proof, measurements, honest limitations, and a complete user workflow. Fiduciary’s receipt should be backed by actual test assertions and network capture, not decorative cards.

### HybridNote AI — generic hybrid baseline

URL: `https://devpost.com/software/hybridnote-ai`

It has a simple note-to-brief workflow, per-result route badges, a hybrid meter, structured cloud output, App Check, and Apache licensing.

**Lesson:** A route badge and structured output are now table stakes in this event.

## Comparable event winners

### Chrome Built-in AI Challenge 2025

Official winner post: `https://developer.chrome.com/blog/ai-challenge-winners-2025`

The event had over 14,000 registrants and 1,300+ submissions. Judges considered functionality, purpose, content, user experience, and technical execution.

Relevant winner patterns:

- **AAC Board AI:** private/offline communication assistance.
- **Mentelo:** hybrid Chrome extension with clear everyday utility.
- **Trail:** offline trail companion with an obvious reason for hybrid architecture.
- Winners were not “AI demos”; they had a user, a concrete workflow, and a reason local/server inference mattered.

### Chrome Built-in AI Challenge 2024

Official winner post: `https://developer.chrome.com/blog/ai-challenge-winners`

The event had 8,600+ participants and 650+ complete submissions. It used the same broad evaluation pattern: functionality, purpose, content, user experience, and technical execution.

Relevant winners:

- **WP on-device AI assistant:** practical on-device WordPress workflows.
- **Mochi:** accessibility-focused reading adaptation.
- **Orma / BrowseGraph:** hybrid browser memory and local knowledge graph.

**Cross-event pattern:** strong products make the local/cloud split feel inevitable for the user problem. Privacy and offline operation are persuasive when the user can see the boundary and still complete a useful task.

### Gemini API Developer Competition 2024

Official Google post: `https://developers.googleblog.com/announcing-the-winners-of-the-gemini-api-developer-competition/`

Relevant winners:

- **Vite Vere:** cognitive-disability support with step-by-step guidance; impact and independence were the story.
- **Gaze Link:** communication for people with ALS; very specific audience and high human stakes.
- **ViddyScribe:** video descriptions for blind/low-vision users; a clear accessibility outcome.
- **Prospera:** real-time sales coaching; practical workflow and feedback loop.

**Lesson:** “This helps a defined person do a high-stakes task better” beats “this uses advanced AI.” Fiduciary needs to present the litigator’s review and confidentiality problem in the same concrete way.

## Research on text anonymization and re-identification

### AURA — agentic re-identification threat model

Paper: `https://arxiv.org/html/2605.30848v3`  
Code: `https://github.com/AaronLi43/AURA`

The paper’s central warning is directly relevant: an LLM agent with web search can turn weak contextual cues into cross-referenceable evidence. Removing explicit identifiers is not enough. The work separates privacy localization from utility-preserving reconstruction, then evaluates candidate rewrites with privacy and utility checks.

Reported paper results include lower agentic re-identification counts for adaptive AURA variants than NER redaction and prior LLM anonymizers while retaining substantial utility. These are paper-specific results, not a guarantee for Fiduciary.

**Product consequence:** A single cloud prompt saying “can you identify this person?” is not a meaningful adversary. Fiduciary needs multiple attack classes and should describe the outcome as “no successful re-identification under this documented test suite,” never “anonymous” or “zero risk.”

### TAB and privacy–utility evaluation

Search results pointed to the Text Anonymization Benchmark (TAB), an annotated corpus of European Court of Human Rights cases with identifier types, confidential attributes, co-reference chains, and privacy/utility metrics. The research direction reinforces that contextual uniqueness and co-reference matter beyond direct names.

**Product consequence:** Preserve relationships and legal meaning with scoped aliases, but generalize rare combinations. Test both privacy and usefulness; do not maximize masking blindly.

## Legal-practice and product-market references

### ABA Formal Opinion 512

Official PDF: `https://www.americanbar.org/content/dam/aba/administrative/professional_responsibility/ethics-opinions/aba-formal-opinion-512.pdf`

The official opinion is the primary source to use when drafting the product’s legal positioning. Fiduciary should not claim Rule 1.6 compliance, privilege protection, or ethical clearance. Position it as workflow support that helps a lawyer make and document a confidentiality decision.

### Filevine

Official page: `https://www.filevine.com/platform/deposition-software/`

Filevine already covers the full deposition cycle: scheduling, live transcription, goal tracking, gap/contradiction flags, follow-up suggestions, same-day rough drafts, summaries, searchable synced video, clips, exhibits, and cross-deposition history.

**Competitive implication:** Fiduciary should not try to match the full cycle. Win on local privacy, evidence provenance, and an inspectable egress decision.

### Everlaw

Official support article: `https://support.everlaw.com/hc/en-us/articles/43716908407963-Introduction-to-Depositions-on-Everlaw`

Everlaw’s deposition object already supports preparation, exhibits, transcript loading, testimony extraction, fact timelines, team permissions, and generative writing assistance.

**Competitive implication:** A matter workspace alone is not novel. The local trust boundary and audit/review mechanics must be first-class.

## Hard product conclusions

### What is now table stakes

- Firebase AI Logic runtime call.
- App Check.
- `response.inferenceSource` route badge.
- Local placeholder/PII masking.
- Visible sanitized preview.
- Local rehydration.
- Structured output.
- Open-source repo and test instructions.
- Honest unavailable-Nano fallback.

### What can be Fiduciary’s moat

1. **Evidence graph:** every proposition links to a source span with page, line, speaker, and quote hash.
2. **Potential inconsistency pairs:** two testimony spans side by side; no unsupported “lie/perjury” labels.
3. **Coverage ledger:** show which source segments contributed to the digest, which were not represented, and which require human review.
4. **Pre-egress policy:** raw transcript never enters a model instance that can cloud-fallback; exact candidate payload and byte count shown before remote testing.
5. **Adversarial ledger:** attack prompt class, candidate clues, local match result, transformation, and repeat count.
6. **Privacy–utility frontier:** refuse when the document cannot be sanitized without destroying legally relevant context.
7. **Diligence receipt:** processing facts, hashes, mode/source, counts, decisions, limitations, and test-suite version—not a certification.

### What to remove or reframe

- Remove “the adversary fails” as a universal proof.
- Remove numeric residual-risk scores unless derived from an explicit, documented policy; avoid fake precision.
- Remove “0 bytes of PII” unless network instrumentation proves the exact claim.
- Do not say cloud processing is blocked until the adversary fails; the adversarial test is itself a controlled cloud egress. Use a **pre-egress local gate** and a **post-attack synthesis gate**.
- Do not say “zero-knowledge,” “Rule 1.6 compliant,” “confidentiality proven,” or “hallucination-free.”
- Do not make an Android companion the first milestone. Current competitors already use Android; a weak second surface is worse than an excellent Web/Chrome product.

## Recommended MVP after this research

### Demo promise

> “Fiduciary turns a deposition into an evidence-linked review map. The original transcript stays local; only a visibly sanitized representation can be attacked or synthesized remotely. If a quote, citation, or privacy check cannot be proved, Fiduciary flags it or stops.”

### Single vertical slice

1. Text-native, public, line-numbered deposition sample.
2. Deterministic page/line/speaker coordinate model.
3. On-device Firebase AI Logic extraction into constrained JSON.
4. Deterministic direct-identifier and quasi-identifier policy layer.
5. Visible token vault and candidate payload preview.
6. Local pre-egress leak scan.
7. One or more cloud attack probes; local comparison against private vault/source.
8. Adaptive generalization with a hard maximum and fail-closed utility refusal.
9. Cloud synthesis only after the documented policy permits it.
10. Deterministic quote/citation resolver.
11. Potential-inconsistency matrix.
12. Coverage/omission ledger.
13. Receipt export with claims limited to observed facts.

### Proof commands/tests

- Raw source never appears in remote request bodies on the privacy-gated path.
- Candidate payload contains no blocked spans.
- Every quote resolves exactly or is visibly marked unresolved.
- Every citation’s page/line range contains the quote.
- Speaker metadata matches source.
- Every potential inconsistency has two distinct source spans.
- Every digest topic reports source coverage or “not found/needs review.”
- Unavailable Nano never triggers silent cloud egress for raw content.
- App Check configuration works without committed secrets.
- Receipt is reproducible from a sanitized test fixture.

## Current competitive position

| Dimension | Fiduciary spec | Current strongest comparable | Required response |
|---|---|---|---|
| Local privacy airlock | Strong concept | PII-Zero / SafeDraft / Paperwork Decoder | Treat as foundation, not moat |
| Placeholder integrity | Proposed | SafeDraft / Paperwork Decoder | Implement deterministically |
| Multi-platform | Planned only | PII-Zero and Paperwork Decoder | Defer until Web core is excellent |
| Deposition workflow | Strong potential | Filevine/Everlaw have broad mature tooling | Stay narrow and provenance-first |
| Citation grounding | Proposed | Everlaw/Filevine/CoCounsel offer links/citations | Deterministic local resolver + coverage ledger |
| Contradictions | Proposed | Filevine and legal tools already flag them | Source-paired, privacy-preserving, reviewable output |
| Adversarial re-identification | Novel in the spec | Not obvious in the live competitor pages | Make threat model and test suite concrete |
| Receipt/audit | Proposed | SafeDraft/PII-Zero have logs/receipts | Include stronger evidence, hashes, and limitations |
| Live proof | Not built | GroundEd/Chaupal show tests, metrics, live demos | Build proof before visual polish |

## Next research/implementation gate

Before coding, settle these five decisions:

1. Exact transcript source and page/line representation.
2. Exact privacy policy and attack classes; no invented score.
3. Whether the first cloud attack can use Firebase-supported Google Search grounding, or must remain model-only; confirm current SDK support.
4. Whether cross-deposition contradictions are MVP or post-demo stretch.
5. How to enable/verify Gemini Nano on the actual demo Chrome, or how to present a truthful no-Nano path without falsely claiming qualification.
