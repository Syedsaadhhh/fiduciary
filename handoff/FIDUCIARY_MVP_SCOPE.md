# Fiduciary — Narrow MVP Scope

**Decision date:** 25 November 2026  
**Purpose:** Freeze a feasible, differentiated Web/Chrome vertical slice for #BuildHybridAI. This is a product scope, not implementation.

## Product promise

> **Turn a deposition into a reviewable evidence map: every finding links to the exact testimony that supports it, while the original transcript stays local unless the user approves a sanitized payload.**

The product is for litigators/paralegals who need a first-pass deposition review but cannot afford to trust unsupported summaries or casually upload raw testimony.

## The wedge

**Not:** another generic legal summarizer, PII redactor, “AI privacy firewall,” or all-in-one law-firm workspace.

**Instead:** a deposition-specific **Evidence Map** that reduces the cost of checking model output:

- Topic / factual proposition
- Exact source quote
- Page, line, and speaker
- Potential inconsistency paired with the other exact source span
- Deterministic source-verification status
- Attorney review status

The privacy gate enables this workflow; evidence provenance is the differentiation.

## One demo scenario

Use one short, deliberately **fictional, locally bundled, line-numbered deposition excerpt** with a few direct/contextual identifiers and two statements that may be inconsistent. Label it synthetic in the UI and demo. This avoids client-data exposure, transcript licensing uncertainty, PDF/OCR complexity, and uncontrolled input variance while making the end-to-end behavior reproducible.

For the hackathon MVP, do not accept arbitrary real client documents. If a paste/import affordance is essential later, add it only after the fixture path is reliable and make the confidentiality warning explicit.

## Single user journey

1. **Open sample:** User sees the synthetic transcript with stable page/line/speaker coordinates.
2. **Local pass:** Firebase AI Logic calls Gemini Nano using `ONLY_ON_DEVICE` to propose sensitive spans and extract candidate testimony facts. No silent cloud fallback is allowed for this raw-text operation.
3. **Verify locally:** Ordinary code checks each proposed quote and coordinate against the source. Invalid spans are rejected/flagged. Direct identifiers are also checked by deterministic patterns; the model is not trusted as the only detector.
4. **Review the wire payload:** Show the exact sanitized candidate text, what was replaced/generalized, byte count, and an explicit “nothing sent yet” state.
5. **Pre-egress gate:** Deterministic local policy checks for direct identifiers, unhandled names/aliases, and remaining protected terms. The user may correct/generalize. A blocked document stays local.
6. **Adversarial probe:** After explicit approval, Firebase AI Logic sends only the sanitized sample to a cloud attack probe. It returns candidate entities and the clues used. Local code compares candidates/clues with the private source/vault; the cloud model never gets the vault.
7. **Bounded response:** If the local policy detects a link, apply one additional generalization pass and re-run local checks. Allow at most one retry in the demo; otherwise refuse cloud processing. No endless loops or fake “risk=0.”
8. **Evidence Map:** If the policy permits, Firebase AI Logic cloud inference analyzes the sanitized text and proposes a compact topic/fact map plus potential-inconsistency pairs.
9. **Local verification:** Deterministic code resolves every returned quote to the original page/line and speaker. Unresolved claims are excluded from verified output or shown as “needs review”; no model may self-certify a citation.
10. **Receipt:** Export a JSON/printable record of hashes, inference modes/source, sanitized-payload hash, checks, attempt count, block/allow decision, and limitations. Never include raw text, vault values, or reconstructive detail.

## Firebase and inference requirements

- All model calls go through **Firebase AI Logic**.
- **App Check** must be configured; no debug token, cloud secret, or `.env` file in the public repo.
- Privacy-critical raw-source work uses `ONLY_ON_DEVICE`; inspect the SDK’s actual inference source where available.
- Cloud is used only for the sanitized attack probe and, if locally allowed, the sanitized Evidence Map.
- The final gate decision and vault comparison are ordinary local code, not a cloud model’s self-reported score.
- Other Firebase services are optional. Do not add Auth, Firestore, or Remote Config just to tick boxes; add only if needed for the working demo.
- If Nano is unavailable, show a truthful blocked/degraded state and keep raw text local. A regex/WASM mode may be labeled as deterministic pattern checking, never as Gemini Nano or equivalent contest inference.

## Scope cap

### In scope

- One synthetic fixture, one document, one browser tab/session.
- Text-native page/line layout only.
- Stable source spans and speaker labels.
- Local structured extraction and sanitization.
- Exact wire preview and deterministic pre-egress scan.
- One adversarial attack, maximum one generalization retry, otherwise fail closed.
- Compact Evidence Map with potential-inconsistency pairs.
- Deterministic quote/page-line validation.
- One exportable receipt.
- Desktop Chrome/Web; polished, accessible interface for the single journey.

### Explicitly out of scope

- Arbitrary PDF/DOCX uploads, OCR, photos, audio, video, or 200-page transcripts.
- Real client data or claims of production-ready anonymity.
- Cross-matter vaults, multi-document packets, firm administration, collaboration, or cloud storage of case data.
- Android/iOS companion, Chrome side-panel extension, or second platform before the Web flow works end-to-end.
- Full deposition prep, live deposition coaching, exhibit management, video sync, client letters, or legal conclusions.
- Numeric “re-identification risk” score, “zero risk,” “zero PII” without measured proof, “zero-knowledge,” Rule 1.6 compliance, or privileged status claims.
- Building a generic PII firewall—the current event already has entries in that lane.

## Acceptance tests — must pass before polishing

1. **No raw egress:** In the privacy-gated path, capture outbound requests and assert the original transcript and vault values are absent.
2. **No unreviewed send:** Cloud request is impossible until the user previews and approves the sanitized payload.
3. **Local-only privacy pass:** If `ONLY_ON_DEVICE` is unavailable/fails, raw transcript is not submitted to cloud as a fallback.
4. **Gate works:** Seed a synthetic identifier into a candidate payload; the pre-egress check blocks it.
5. **Adversary cannot decide:** A cloud guess is compared locally to the source/vault; only local code can permit or refuse the next step.
6. **Bounded retry:** One generalization retry maximum; unresolved risk means refusal.
7. **Quote integrity:** Every displayed quote is an exact source substring; invalid quotes never display as verified.
8. **Citation integrity:** Every page/line/speaker reference matches the source coordinate model.
9. **Pair integrity:** A potential inconsistency has two separate verified spans and is labeled as a candidate for human review, not a legal conclusion.
10. **Receipt accuracy:** Receipt records observed processing facts and limitations only; contains no source text or vault values.
11. **Failure UX:** Network failure, quota errors, unsupported Nano, malformed model output, and low-quality source mapping all produce explicit states without implying success.
12. **Contest proof:** Public repo demonstrates Firebase AI Logic imports and runtime calls, App Check, setup steps, license, and a reproducible demo path.

## Demo outline (≤ 3 minutes)

- **0:00–0:20:** Litigator’s problem: useful testimony gets buried; summaries are expensive to verify; raw deposition content is sensitive.
- **0:20–0:50:** Show the synthetic transcript and local extraction; click a quote to prove its page/line.
- **0:50–1:20:** Show the exact sanitized payload and local gate; demonstrate that no request has been sent before approval.
- **1:20–1:45:** Run cloud attack probe; show a clue, local block/generalization, or an honest fail-closed result.
- **1:45–2:30:** Generate the Evidence Map; inspect one potential inconsistency with both source spans and deterministic validation.
- **2:30–2:55:** Export the receipt; state the limitations. Do not claim anonymity or legal compliance.

## Why this is narrower and more defensible

- SafeDraft, PII-Zero, and Paperwork Decoder already establish local masking, placeholder restoration, payload previews, receipts, and broad document analysis as competitive features.
- Filevine and Everlaw already have broad deposition workflows, transcript tools, summaries, inconsistency analysis, and evidence/timeline capabilities.
- Fiduciary should not race them on breadth. Its hackathon proof is the intersection: a narrow deposition task, local raw-source boundary, source-resolved testimony, and a demonstrable audit of what the cloud was allowed to see.

## Freeze rule

Do not add features because a competitor has them. Add a feature only if it improves one of these acceptance tests, strengthens the deposition evidence wedge, or is mandatory for the contest. If the vertical slice is not passing, no second platform or document format is added.
