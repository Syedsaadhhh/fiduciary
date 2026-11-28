# Fiduciary pipeline readiness and Sprint 3 update

**Access date:** 2026-11-26. No credentials are recorded here.

## IDE and contest requirements

**Evidence class:** prior direct official-page audit. The [official FAQ](https://firebasehybridaihackathon.devpost.com/details/faqs), captured in `BUILDHYBRIDAI_EVENT_AUDIT_2026-11-25.md` (tools section), explicitly allows any IDE/AI coding assistant. Antigravity is not a prerequisite. All product AI inference must use Firebase AI Logic; App Check is required. A fresh unauthenticated fetch of the FAQ returned HTTP 403 on November 26, so the IDE answer relies on the November 25 direct browser audit.

**Relevance:** continue building in this workspace. Do not switch IDEs or inference providers to satisfy an invented restriction.

## Organizer credit email

**Evidence class:** private organizer email, inspected read-only in the user's authenticated Gmail through Chrome, 2026-11-26. Subject: “Your #BuildHybridAI 2026 account request is approved for Sprint 3.” The direct private Gmail source URL is retained locally in ignored `reports/organizer-email-2026-11-26.md`, rather than in submission-facing repository material.

- Request approved; the project is on the Sprint 3 list.
- Accounts scheduled for email delivery Friday, November 27; duration about four days.
- Account supply is limited; projects without a prior account go first. If supply runs out before this project, organizers will notify by email.
- Organizers explicitly recommend continuing to build using the Firebase AI Logic free tier meanwhile.
- This is not an issued account or proof of active quota. No credentials were present in the inspected message. No email was sent and no account, credit form or Devpost project was changed. The agent-opened Gmail tab was closed after reading.

**Relevance:** local pipeline/integration work need not wait. Verify the actual delivered project/account and expiry later; do not assume quota is active or configure billing automatically.

## Current Firebase SDK documentation

**Evidence class:** current official documentation, accessed 2026-11-26.

- [Hybrid Web getting started](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started): Web SDK v12.5.0+; Chrome desktop v139+; `getAI`, `GoogleAIBackend`, `getGenerativeModel`; `InferenceMode.ONLY_ON_DEVICE` throws rather than falling back to cloud. `initializeDeviceModel()` must run after/on a user interaction. App Check must be configured/enforced. Current docs describe model downloads and flags differently from the earlier event FAQ: verify the exact demo browser rather than changing flags blindly.
- [Configuration options](https://firebase.google.com/docs/ai-logic/hybrid/web/configuration-options): `ONLY_IN_CLOUD` for sanitized operations; inference source is observable in response metadata. Documentation currently names `gemini-3.5-flash-lite` as SDK v13's default cloud model. Explicit model selection must be checked against project quota/availability.

**Relevance:** raw-source calls use only on-device mode and must observe on-device provenance; no `PREFER_*` fallback for raw text. Start with deterministic local pipeline contracts and a disabled live boundary. Never represent pattern replacement or a test double as Nano. Sanitizer, vault, payload binding and tests are useful independently of live quota.

## Observed demo-browser capability

**Evidence class:** direct runtime observation on the user's connected Chrome at the local Fiduciary origin, 2026-11-26. Chrome user agent: Windows desktop, `Chrome/158.0.0.0`. `globalThis.LanguageModel` is present; `await LanguageModel.availability()` returned **`unavailable`**. No model was created or downloaded, no transcript was sent to this API, and no flags were changed.

This establishes an immediate on-device integration blocker on the current browser. It does not identify the cause. Check the exact Chrome build, required flags, model eligibility/storage/hardware and Firebase SDK behavior before promising a working local model. Account/quota delivery alone does not resolve an on-device availability result.

## Implemented local foundation

`src/privacy/local-payload.ts` now implements an in-memory draft for the bundled fixture: curated replacement map, exact JSON preview, byte count/hash, strict source-coordinate/field validation, known-term checks including decoded JSON escapes, local hash/revision-bound approval, invalidation on edits, and local placeholder restoration followed by exact source verification. `src/ui/PayloadWorkbench.tsx` exposes it in Processing boundary.

This class has no network transport and always reports `cloudAllowed: false`. Approval records that this exact preview was reviewed locally; it is not an egress authorization. Re-identification probing, semantic preservation evaluation and live Firebase operation remain unimplemented. The manually curated fixture policy is not general entity detection or anonymization.

## Firebase integration boundary added after restart

The `firebase` Web SDK is now installed at `13.4.0`. `src/firebase/config.ts` validates only public Web config and an App Check site key from `.env`; `src/firebase/client.ts` initializes App Check with `ReCaptchaEnterpriseProvider`, enables limited-use App Check tokens, creates a model with `InferenceMode.ONLY_ON_DEVICE`, initializes the device model after the user clicks, and rejects responses unless the SDK reports `InferenceSource.ON_DEVICE` (`"on_device"`). No Firebase client is initialized when configuration is absent or invalid. `src/ui/OnDeviceProbe.tsx` exposes a fixed, transcript-free capability check in the Processing boundary.

The dependency install briefly corrupted `package.json` and `package-lock.json` with zero bytes when the previous server restarted during `npm install`; both were restored from checkpoint `116ba20` before reinstalling. An npm override pins `@grpc/grpc-js` to `1.14.7`; `npm audit --omit=dev` and the full install audit currently report zero vulnerabilities. Firebase's `@firebase/util` and `protobufjs` install scripts remain pending npm allow-scripts review; no scripts were manually approved.

The Firebase project creation dialog was reached in the authenticated console before the restart, but the project was not created and no console settings were changed. The browser is currently disconnected; resume project creation in the next connected browser run. No project ID, Web config, reCAPTCHA key or debug token exists in this workspace.

## Scope expansion authorized in this session

The user explicitly asked to start the pipelines as well as the frontend if IDE restrictions do not prevent it. This authorizes local implementation and testing, and inspection of the credit email. It does not authorize deployment/publication, changing billing, registering a new project/account, changing the Devpost submission, or sending messages.
