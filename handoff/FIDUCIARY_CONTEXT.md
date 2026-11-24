# Fiduciary — Continuation Context and Decision Record

**Saved:** 24 November 2026  
**Purpose:** Durable handoff for the next working session. This file synthesizes the complete conversation, the attached prototype specification, live Devpost data, existing local research, browser verification, and Reddit findings. It does **not** start implementation.

---

## 1. User’s Objective

Develop and rigorously validate **Fiduciary** for Google/Firebase’s **#BuildHybridAI 2026** hackathon, initially targeting **Web (Chrome)** and potentially expanding to another platform if that materially improves the project and Grand Prize competitiveness.

The user wants:

- Brutal, evidence-led evaluation rather than encouragement without scrutiny.
- Exact compliance with the hackathon’s technical and submission requirements.
- Broader validation from real legal practitioners, especially Reddit communities.
- A compelling, complete product rather than a generic AI chat or summarization demo.
- A later implementation run only after research and direction are settled.

---

## 2. Product Definition from `Fiduciary-Prototype.pdf`

### Current positioning

> **Fiduciary — The clean-room deposition analyst: AI work product for documents you can’t upload.**

### Current one-line workflow

Fiduciary de-identifies and generalizes a deposition transcript on-device, sends only the sanitized version to a cloud adversary that attempts re-identification, refuses further cloud processing until the adversary fails, then produces a quote-grounded digest and a diligence receipt.

### Proposed flow

1. Ingest a deposition transcript as PDF/text or a scanned page/image.
2. Use on-device Gemini Nano 4 to identify direct and quasi-identifiers.
3. Store reversible replacement mappings in a local token vault.
4. Send only sanitized content to a cloud model acting as an adversarial re-identification tester.
5. If the tester finds linkable information, generalize further and repeat.
6. Refuse cloud synthesis if a safe/useful representation cannot be produced.
7. Generate a deposition digest with verbatim supporting quotes and page/line citations.
8. Verify quotes locally against source spans.
9. Generate a diligence receipt describing what was withheld and sent, attack attempts, residual risk, and provenance.

### Original inference-role proposal

| Role | Intended location/mode | Purpose |
|---|---|---|
| Sanitizer | Gemini Nano 4 / `ONLY_ON_DEVICE` | Raw-document privacy boundary |
| Re-identification adversary | Cloud Gemini / `PREFER_IN_CLOUD` | Attack only the sanitized representation |
| Span localization/generalization | On-device / originally `PREFER_ON_DEVICE` | Private structured extraction |
| Quote verification | On-device / `ONLY_ON_DEVICE` | Check output against raw source without egress |
| Digest synthesis | Cloud / `PREFER_IN_CLOUD` | Long-context reasoning over sanitized content |

### Existing stretch concepts

- Multi-transcript matter workspace.
- Contradiction timeline.
- Matter-scoped pseudonyms that remain stable within a matter but are unlinkable across matters.
- Client-update drafting.
- Firm audit log containing receipt metadata only, never document content.

---

## 3. Confirmed Hackathon Facts

Source authority: live Devpost page and authenticated Devpost MCP results collected in this conversation.

### Event

- **Name:** #BuildHybridAI 2026
- **Host:** Google
- **Status on 24 Nov 2026:** Submissions open
- **Submission deadline:** 30 November 2026 at 2:00 PM Pacific / 22:00 UTC
- **Judging:** 10–16 December 2026
- **Winners announced:** 21 December 2026
- **Total cash pool:** $30,000

### Prizes

- Grand Prize: $10,000, interview, featured Firebase blog post, social mention.
- First Runner-Up: $7,000, interview, featured blog post, social mention.
- Second Runner-Up: $4,000, social mention.
- Best Web/Chrome App: $3,000, social mention.
- Best Android App: $3,000, social mention.
- Best iOS App: $3,000, social mention.

### Judge information actually visible on Devpost

- Devpost lists **Ankita Saxena** as the sole judge.
- The Devpost judge card itself contains no title or biography.
- External Firebase sources identify an Ankita Saxena as a **Product Manager** and author of Firebase AI Logic articles. Treat the connection as strongly suggestive but do not claim Devpost itself supplies that biography.

### Judging criteria (each scored on a 5-point scale)

1. **Technological Implementation** — How well built the project is and how effectively it uses Firebase AI Logic hybrid inference.
2. **Design** — Whether it is a complete, coherent product experience rather than merely a proof of concept.
3. **Potential Impact** — Whether it credibly solves a specific real problem for a real audience.
4. **Quality of the Idea** — Whether the use of Firebase AI Logic is creative/non-obvious and reflects real problem understanding.

### Build requirements relevant to Fiduciary

- Build a generative-AI application using Firebase AI Logic.
- Supported platform choice includes **Web (Chrome)**, which may be a web app or Chrome extension.
- Web/Chrome’s local model is Gemini Nano 4 through Firebase AI Logic hybrid inference.
- Firebase App Check is required; debug tokens are accepted for submissions.
- Firestore, Authentication, and Remote Config are encouraged but not mandatory merely for box-checking.
- The repository must visibly import and actually call Firebase AI Logic at runtime—not just mention it in documentation.
- Public GitHub/GitLab repository with all required code, assets, instructions, and an open-source license.
- Apache is preferred, but other open-source licenses are allowed.
- Public YouTube demo in English or with English subtitles, no longer than three minutes for judging purposes.
- Hosted/testable app is strongly encouraged, though the MCP deliverables record says a website is not formally required.
- Submission text must explain technology use, functionality, and value proposition.
- Project must be available free of charge for judging.
- Multiple submissions are allowed only if substantially different.

### Submission form fields already recovered

Important custom questions include:

- Individual/team and country.
- Organization name (form marks it required even though label says “if applicable”).
- Project start date.
- Whether the project existed before 11 Nov 2026 and, if so, what changed during the competition.
- Platform(s): Web (Chrome), Android, iOS; multi-select is allowed.
- Explanation of how the project meets the main technology requirement.
- Hosted demo/test build URL (optional field, strategically important).
- Testing instructions/credentials.
- Direct URL to the repository’s open-source license.
- Eligibility attestations.

### Eligibility summary recovered from Devpost

- Must be above the legal age of majority in the entrant’s jurisdiction.
- All occupations allowed; company and team are not required.
- Devpost returned an excluded-jurisdiction list. Before registration/submission, rely on the exact live official rules rather than a paraphrase.

### Recent announcement relevant to timing

- Sprint 3 was described as the final Google Account Quota window, due 25 Nov 2026 at 10:00 AM PT, with accounts sent 27 Nov.
- Submissions remain due 30 Nov at 2:00 PM PT.
- The build-session recording recovered from the announcement is: `https://youtu.be/lEsZMYkftiU?si=Uul9k8ZoDz-NSfIb`.

---

## 4. Existing Local Research

The system already contains a substantial research archive at:

`C:\Users\ATEC\DevpostResearch\buildhybridai-2026\`

It includes:

- Devpost MCP exports for overview, dates, judging, prizes, rules, announcements, and submission requirements.
- Captures of overview, rules, resources, FAQs, updates, forum topics, and project gallery.
- Firebase AI Logic hybrid web documentation.
- Chrome Prompt API / hybrid AI documentation.
- Firebase production checklist and model documentation.
- Firebase AI Logic blog posts.
- Supporting references and a source manifest.

Key referenced files:

- `references\firebase-google-com-docs-ai-logic-hybrid-web-get-started-f66e808d.txt`
- `references\developer-chrome-com-docs-ai-firebase-ai-logic-abd316ad.txt`
- `references\firebase-google-com-docs-ai-logic-production-checklist-980f5bc9.txt`
- `references\firebase-blog-posts-2025-10-understand-ai-logic-hybrid-inference-de33bfed.txt`
- `mcp\submission-requirements.json`
- `mcp\rules.json`
- `mcp\judging.json`
- `mcp\announcements.json`

The attached prototype was extracted for analysis as `C:\Users\ATEC\Fiduciary-Prototype.pdf`. A temporary plain-text extraction was also created during this session as `fiduciary_extracted.txt` in the then-current workspace.

---

## 5. Browser and Gemini Nano Verification

The connected real Chrome browser was tested through the extension.

### Confirmed environment

- User agent reported **Chrome 157 on Windows 10/64-bit**.
- The modern global **`LanguageModel`** API exists.
- Legacy-style `window.ai` / global `ai` was absent. This is not itself a failure; current API checks should target `LanguageModel`.
- `await LanguageModel.availability()` returned **`"unavailable"`** at the time of testing.

### Meaning

The browser version is new enough according to the captured Firebase documentation, which says Chrome desktop version 139+ is required. However, the on-device model is not presently usable in that browser profile. Likely causes include the required multimodal Prompt API flag not being enabled, model/optimization component not being downloaded, device eligibility, or browser policy/settings.

Captured setup instructions state:

1. Update Chrome.
2. Enable `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`.
3. Restart Chrome.
4. Run `LanguageModel.availability()`.
5. If the result is `downloadable`, call `LanguageModel.create()` and monitor download progress.

### Important correction to an earlier suggestion

A regex/WASM local sanitizer may be a useful deterministic safety layer, test oracle, or graceful-degradation mechanism, but it **cannot be presented as Gemini Nano or as satisfying the contest’s on-device Firebase AI Logic requirement**. The judged path must visibly execute Firebase AI Logic hybrid inference. Any fallback must be labeled truthfully and must not quietly send raw confidential data to cloud inference.

For privacy-critical features, unavailable local inference should normally result in either:

- Local deterministic processing with clearly reduced capabilities and **no cloud egress**, or
- A hard stop with instructions to enable/download the local model.

It should not silently cloud-fallback for raw deposition content.

---

## 6. Practitioner Research Recovered Through the Logged-In Browser

The browser was used to access Reddit directly. The strongest recovered thread was:

`r/LawFirm — “Does anyone use AI for deposition summaries?”`

### Direct practitioner findings

- One attorney asked: **“Which AI are you going to use to check and see if your AI summary was accurate?”**
- A user reported summaries where lines are sometimes accurate and sometimes completely wrong.
- A Filevine user reported “hit and miss” AI analysis and said that discovering what was missed requires doing the underlying analysis and then rechecking the AI, which is time-consuming.
- Another attorney said an Everlaw deposition summary still receives human accuracy review, but this remains faster than authoring from scratch.
- One attorney specifically found value in asking AI to identify contradictions within one deposition or across two depositions.
- A user reported a 300-page deposition being compressed into an overly short summary that omitted many facts; another product was limited to documents under 200 pages.
- Pricing/packaging friction appeared: one firm reported being quoted roughly $20,000/year for an AI add-on based on volume.

Another `r/Lawyertalk` thread on litigation workflows produced a useful adoption insight:

- Practitioners value AI when it performs roughly the first 80% quickly so the lawyer can spend time on reasoning and review instead of typing.
- Multi-agent/cross-checking workflows and local-rule/format checks are considered useful, but users still perform final citation and legal review.

### Validated pain clusters

1. **Verification tax:** AI only saves time if checking it is faster than creating the work manually.
2. **Pinpoint-citation trust:** Wrong page/line references destroy utility and can create professional risk.
3. **Omission risk:** An apparently polished summary may silently omit decisive testimony.
4. **Contradiction discovery:** Cross-transcript inconsistencies are more valuable than generic prose summaries.
5. **Confidentiality burden:** Practitioners manually replace names or avoid consumer tools, but manual sanitization is tedious and incomplete.
6. **Workflow integration:** Legal users prefer matter-oriented outputs, tables, timelines, drafts, and citations over generic chat.
7. **Human review remains necessary:** The product should make review fast, scoped, and evidentiary rather than falsely claiming to eliminate it.

### Evidence discipline

Some broader Reddit claims in earlier summaries came from web-search snippets rather than full direct thread extraction. Treat the direct comments listed above as the strongest evidence. Future research should preserve links, dates, excerpts, and whether each source is a practitioner comment, vendor statement, independent test, formal rule, or marketing material.

---

## 7. Product Assessment

### Overall decision

**Fiduciary is worth pursuing.** It has unusually strong alignment between the user problem and hybrid inference. Its main advantage is not “legal summarization”; that market is crowded. Its defensible hackathon story is the combination of:

1. A local confidentiality boundary.
2. An explicit cloud adversary attacking only sanitized content.
3. A fail-closed egress gate.
4. Citation/span verification against the untouched local source.
5. A reviewable diligence record.

That directly makes hybrid inference structural rather than ornamental.

### Strongest target user

Start with **small/boutique litigation firms and litigation teams that cannot justify enterprise legal-AI contracts and are unwilling or unable to upload raw confidential transcripts to general cloud services**.

The initial workflow should stay narrow:

> Turn a deposition transcript into a privacy-cleared, evidence-linked review workspace and an attorney-reviewable deposition digest.

### Strongest differentiated output

Not a generic summary. The high-value output should be a **Deposition Evidence Matrix** containing:

- Issue/topic.
- Statement or factual proposition.
- Verbatim source quote.
- Page and line range.
- Statement type: admission, denial, uncertainty, chronology, damages, causation, foundation, credibility, etc.
- Related or inconsistent statement links.
- Verification status.
- Human-review status.

Contradictions should be called **potential inconsistencies** until reviewed by an attorney. The model should not make unsupported legal conclusions such as “perjury,” “lie,” or “admissible impeachment.”

---

## 8. Brutal Technical and Product Risks

### A. “The adversary failed” does not prove anonymity

A single cloud model’s inability to name a person is weak evidence. It may decline, lack data, or be poorly prompted. “Residual risk = zero” and “provably anonymous” would be unsafe claims.

**Required reframing:** The adversary is an empirical stress test, not a mathematical or legal guarantee. Report:

- Direct identifiers removed.
- Quasi-identifiers detected/generalized.
- Attack classes attempted.
- Candidate specificity/confidence.
- Transformations applied.
- Policy threshold and decision.
- Known limitations.

Use language such as **“no successful re-identification under the documented test suite”**, not “impossible to identify.”

### B. Sending sanitized text to an adversary is already egress

The original wording “refuses egress until the adversary fails” is logically inaccurate because the adversary itself is a cloud call. The architecture actually has two gates:

1. **Pre-egress local policy gate:** deterministic and local model checks decide whether a candidate sanitized payload may be tested remotely.
2. **Post-attack synthesis gate:** cloud adversary feedback determines whether that representation may proceed to cloud work-product generation.

This distinction must be visible in architecture and UI.

### C. Cloud adversary cannot compare against the secret vault

If the vault never leaves the device, the cloud tester cannot know whether a guessed identity matches it. The safe design is:

- Cloud returns candidate identities, organizations, locations, events, and the clues used.
- Local code compares returned candidates/clues against the private vault and source.
- Only a local decision component can reopen the gate.

### D. A free-form risk score would be pseudo-science

An LLM-generated numeric “re-identification risk” is not defensible. Use an interpretable policy based on observable signals, such as:

- Presence of direct identifiers.
- Number and rarity/specificity of quasi-identifiers.
- Unique combinations of role, organization type, location, date, event, and amount.
- Candidate identity specificity from attack responses.
- Stability across multiple attack prompts/runs.
- Information loss after generalization.

The UI should show evidence and policy decisions, not a mysterious confidence gauge.

### E. Utility destruction

Aggressive generalization can make a deposition legally useless. The system needs a **privacy–utility frontier** and a fail-closed result:

> “Unable to produce a representation that satisfies this policy while preserving required legal context. Cloud processing remains disabled.”

### F. Page/line extraction is harder than it appears

Depositions contain headers, footers, repeated page numbers, line numbers, OCR defects, exhibits, objections, multiple speakers, and errata. Character spans alone are insufficient unless document normalization preserves a traceable mapping back to page/line coordinates.

Build a deterministic source model first:

- Document hash.
- Page → line → text mapping.
- Normalized text with source coordinate mapping.
- Stable span IDs.
- Speaker/turn identification.
- OCR confidence where relevant.

### G. “Quote verified” must mean deterministic resolution

The strongest check is deterministic exact/fuzzy source-span resolution, not another model declaring a quote correct. On-device AI may propose spans, but ordinary code should verify:

- Quote text resolves to source.
- Page/line range contains it.
- Speaker attribution matches.
- Paraphrases are labeled as paraphrases, not quotes.

### H. Local vault security

Avoid ordinary `localStorage` for confidential mappings. Prefer memory-only storage for the demo; if persistence is necessary, encrypt local IndexedDB with a key that is not synced or sent. Receipts sent to Firestore must exclude content, guesses, quotes, identifiers, token mappings, and reconstructive metadata.

### I. Legal/marketing overclaims

Avoid claims such as:

- “Rule 1.6 compliant.”
- “Zero-knowledge” unless a formal protocol supports the term.
- “Zero PII left the browser” unless instrumented and exactly true.
- “Proves confidentiality.”
- “Eliminates hallucinations.”

Safer positioning:

- Privacy-preserving workflow support.
- Fail-closed cloud boundary.
- Evidence-linked output.
- Documented processing receipt.
- Attorney review required; not legal advice.

### J. Scope risk before deadline

PDF/OCR, de-identification, adaptive attack loops, multi-transcript contradictions, cryptographic receipts, browser extension, authentication, Firestore, mobile, and a polished UI cannot all be built deeply in the remaining time without major execution risk.

The winning demo should prioritize a narrow, real, end-to-end path over numerous shallow features.

---

## 9. Recommended Product Shape

### Core demo path

1. Import one text-native, public/sample deposition transcript.
2. Parse deterministic page/line coordinates locally.
3. Perform local entity and quasi-identifier extraction using Firebase AI Logic on-device.
4. Show the private vault and generalized candidate payload locally.
5. Run a deterministic pre-egress scanner.
6. Show an exact payload preview and byte count before cloud transmission.
7. Send the candidate payload to a cloud re-identification attack.
8. Return candidate entities and clues; compare locally.
9. If linked, generalize and repeat; otherwise allow cloud digest generation.
10. Resolve all quotes/page-line citations locally and visibly flag unresolved output.
11. Present an evidence matrix plus a potential-inconsistency view.
12. Export a truthful diligence receipt.

### Features to defer unless the core works

- OCR for arbitrary scanned 200-page documents.
- Full Chrome extension surface.
- Client letter generation.
- Multi-user firm administration.
- Extensive Firestore matter persistence.
- Broad mobile companion.
- Legal-conclusion generation.

### UI moments that best communicate the concept

- **Trust boundary map:** raw/local, sanitized candidate, cloud-tested payload.
- **Wire preview:** exact text and bytes about to leave the browser.
- **Attack ledger:** attack prompt class, candidate clues, local match decision, and transformation taken.
- **Fail-closed gate:** visible refusal when privacy and utility cannot both be satisfied.
- **Evidence matrix:** each result links to highlighted page/line source.
- **Receipt:** processing facts and limitations, not an invented certification.

---

## 10. Multi-Purpose vs Multi-Platform Clarification

The event says multi-platform apps receive strong Grand Prize consideration. A **web app plus Chrome extension is still the same Web (Chrome) platform category**; it may improve product design but does not establish Android/iOS breadth.

### Best strategic order

1. First build an outstanding Web/Chrome submission capable of winning Best Web/Chrome.
2. Only after the web core works, add a genuinely shared Android or iOS client using Firebase AI Logic’s corresponding on-device path.

### Most coherent second platform

An **Android field/courtroom companion** is conceptually stronger than adding an extension merely to claim breadth:

- Photograph a single exhibit or transcript page.
- Run local extraction/sanitization on Android.
- Produce a matter-scoped sanitized artifact or verified source note.
- Sync only non-sensitive receipt metadata or an explicitly approved sanitized representation.

However, mobile should not be attempted if it endangers the complete web path.

### “Multipurpose” without dilution

The privacy-gated document pipeline could later apply to:

- Medical records and chronologies.
- Insurance claims.
- Internal investigations.
- HR interviews.
- Due-diligence documents.

For the hackathon, keep depositions as the wedge. Present other domains as a platform roadmap, not half-built demos.

---

## 11. Judge-Criteria Mapping After Corrections

### Technological Implementation

Best proof:

- Actual Firebase AI Logic calls in runtime source.
- Clear `ONLY_ON_DEVICE` handling for raw privacy-critical processing.
- Cloud inference only over a visible transformed payload.
- Local comparison of adversary output against private data.
- App Check enabled.
- Deterministic page/line and quote verification.
- Network evidence showing raw content never appears in outbound request bodies during the demonstrated path.

### Design

Best proof:

- Coherent ingest → inspect → attack → approve/refuse → work product → receipt flow.
- No generic chatbot as primary interface.
- Review actions and source evidence are prominent.
- Graceful and honest unavailable-model state.

### Potential Impact

Best proof:

- Specific small/boutique litigation audience.
- Quantified review burden where responsibly sourced.
- Addresses confidentiality, omission, pin-cite verification, and expensive enterprise tooling.
- Demonstrates how a lawyer reviews rather than blindly trusts output.

### Quality of the Idea

Best proof:

- Opposing local/cloud models in distinct trust roles.
- Local authority retains final gate control.
- Fail-closed behavior shown live.
- Non-obvious hybrid architecture, not ordinary fallback.

---

## 12. Demo Narrative to Preserve

The existing three-minute structure is good but should use precise claims:

1. **Problem:** A confidential deposition cannot simply be uploaded, and ordinary AI citations cannot be trusted without expensive review.
2. **Local boundary:** Fiduciary maps identifiers and sensitive contextual clues locally.
3. **Wire preview:** The judge sees the exact transformed payload eligible for remote testing.
4. **Adversarial test:** Cloud Gemini identifies residual clues; the local gate blocks and generalizes.
5. **Fail or clear:** The system either refuses processing or permits cloud synthesis under the documented policy.
6. **Evidence-linked work product:** Every quote and pin cite resolves locally to highlighted source text; unresolved claims remain flagged.
7. **Receipt:** Show what processing occurred, which checks passed, and limitations.

Avoid scripting a guaranteed “attacker fails” result. A live visible block can be more convincing than a perfect green path.

---

## 13. Decisions to Carry into the Next Run

### Agreed/strongly recommended

- Continue with Fiduciary.
- Preserve deposition analysis as the narrow wedge.
- Make privacy gating plus evidence verification the central story.
- Use a structured evidence/impeachment matrix rather than a prose-only digest.
- Keep the secret vault local and make local code the final authority.
- Show exact network payloads and failure states.
- Treat the adversarial test as documented evidence, not proof of anonymity.
- Prioritize one polished Web/Chrome flow before genuine Android/iOS expansion.
- Use Firebase AI Logic at runtime and App Check as required.

### Not yet decided

- Final technology stack and repository location.
- Whether an existing Fiduciary codebase exists elsewhere on disk.
- Whether to enable/download Gemini Nano manually in the connected Chrome before implementation.
- Which public/sample deposition will be licensed and safe for the demo.
- Exact privacy policy/scoring mechanism.
- Whether Android can be completed without risking web quality.
- Whether Remote Config, Auth, and Firestore materially improve the demo enough to justify implementation time.

---

## 14. Next-Run Starting Checklist

Do not redo broad background work first. Begin with:

1. Locate any existing Fiduciary source repository/code on disk.
2. Re-open and verify the latest live rules/announcements in case the host changed anything.
3. Resolve `LanguageModel.availability() === "unavailable"` in the connected Chrome profile.
4. Choose and document one legal, public, line-numbered sample transcript.
5. Lock the MVP and explicitly cut deferred features.
6. Define the source-coordinate data model and privacy policy before UI coding.
7. Implement a vertical slice proving actual Firebase AI Logic hybrid inference and fail-closed egress.
8. Instrument and capture network behavior for the demo/test suite.
9. Build UI polish only around the working vertical slice.
10. Prepare submission answers and video from demonstrated behavior only.

---

## 15. Source Confidence Legend for Future Work

Use these labels in future research notes:

- **Official:** Devpost host page/MCP, official rules, Firebase/Chrome documentation.
- **Direct practitioner evidence:** Full Reddit/forum post or interview read directly.
- **Search snippet:** Discovery lead only; must be opened before relying on it.
- **Vendor claim:** Useful for competitive mapping, not independent validation.
- **Inference:** Product/technical conclusion derived from sources; label it clearly.

This distinction is important because previous conversational summaries occasionally stated inferences or search snippets as settled facts.

---

## Final Continuation Summary

Fiduciary should move forward, but as a tightly scoped **privacy-gated deposition evidence workspace**, not a broad “AI for law” product. Its strongest innovation is the explicit trust architecture: raw content stays in the local inference domain, only a transformed payload is remotely attacked, local logic decides whether processing may continue, and every useful output remains reviewable against local source coordinates. The project becomes “wow” through visible, honest proof—wire previews, attack ledgers, fail-closed behavior, and citation resolution—not through unsupported promises of perfect anonymity or legal compliance.

---

## 16. New Live Event Audit (25 November 2026)

The current event page was re-audited through the connected Chrome browser, including the live overview, rules, FAQs, resources, schedule, all recent update posts, and the listed forum topics. The full findings and source links are in:

`C:\Users\ATEC\BUILDHYBRIDAI_EVENT_AUDIT_2026-11-25.md`

Important new confirmations/corrections:

- The FAQ expressly says **all app AI inference must go through Firebase AI Logic** and says the event wants to see both on-device and cloud inference. Other Firebase products besides App Check are optional.
- A single platform is enough; multi-platform is preferred, not required. Windows/macOS native companions do not qualify; Chrome extensions are still Web/Chrome.
- Stage 1 is a pass/fail baseline before the four equally weighted 1–5 criteria. Judges may change or be unlisted; the currently displayed judge is not necessarily the entire judging panel.
- The FAQ explains the Nano Chrome flag as `chrome://flags` → search **“Gemma 4 for Built-in AI”**. A discussion reply relays Firebase guidance accepting the Chrome `v3Nano` component if accessed through Firebase AI Logic; verify actual SDK inference source on the demo setup.
- Event forum contains an unanswered question about free-tier Gemini Developer API access restrictions in EEA/UK/Switzerland and judging. This remains an unresolved product/test-access risk.
- Latest event update gives a final-week schedule and calls out late App Check, unsupported demo-device local inference, secrets, repo readiness, and YouTube processing as common blockers.
- The logged-in overview exposed an existing Devpost project link titled/slugged **“Hybrid Web App (working title)”**. It was not opened or edited; confirm separately whether it is Fiduciary and document contest-period changes honestly.

The event audit file supersedes any stale local summary where the two differ; the live official rules remain authoritative.

---

## 17. Hard Research Pass (25 November 2026)

The latest browser research is saved in:

`C:\Users\ATEC\FIDUCIARY_RESEARCH_2026-11-25.md`

The key correction is strategic: local masking, payload preview, placeholder restoration, route badges, receipts, and even multi-platform airlocks are already visible in current #BuildHybridAI submissions. **PII-Zero** is the closest current competitor, while SafeDraft and Paperwork Decoder establish the generic privacy-airlock baseline. Fiduciary must win on deposition-specific evidence provenance: deterministic page/line/speaker quote resolution, potential-inconsistency pairs, omission/coverage accounting, and a documented local decision over a controlled adversarial egress test.

Direct practitioner threads reinforce that the verification tax is the real problem: users report wrong lines, omissions, expensive add-ons, and the need to re-review source material. The product should make review faster rather than promise to eliminate it. Current Chrome hackathon winners and the strongest #BuildHybridAI submissions demonstrate a recurring judging pattern: named audience, concrete need, visible hybrid reason, live proof, measurable tests, and honest capability limits.

Research on agentic re-identification (AURA, arXiv) confirms that direct-identifier redaction is insufficient against contextual cross-reference attacks. Fiduciary’s adversary must therefore be a documented test suite, not one generic “guess the person” prompt; it must never be described as proof of anonymity. Legal positioning must avoid claims of Rule 1.6 compliance, privilege, zero-knowledge, or guaranteed confidentiality.

---

## 18. Narrow MVP Decision (25 November 2026)

The agreed narrow scope is written in:

`C:\Users\ATEC\FIDUCIARY_MVP_SCOPE.md`

Build one polished Web/Chrome vertical slice over one bundled, clearly synthetic, line-numbered deposition excerpt. Use Firebase AI Logic `ONLY_ON_DEVICE` for privacy-critical extraction; show an exact sanitized wire preview; gate egress locally; run a bounded cloud attack probe only after user approval; then create a compact Evidence Map with potential-inconsistency pairs whose quotes/page-line/speaker coordinates are verified deterministically against the source. Export a receipt of observed processing facts only.

Explicitly defer arbitrary uploads/OCR, real client data, matter management, second platform, broad legal work, and numeric risk/“zero risk” claims. The distinguishing work is deposition evidence provenance and lower review cost—not generic PII masking, which current event entries already cover.

No implementation has been started by making this scope decision.
