# Fiduciary release and submission preparation

Date: 2026-11-27

## Authorized work

Deploy the connected current frontend and Firebase sample flow. Complete the existing Devpost draft while leaving the YouTube video link empty. Do not make the final submission. Keep wording original, specific and professional, without em dashes or unsupported claims.

## Initial observations

- The frontend remaster is already on local and remote `main` at `1bb05b780848970ddf25a06b5e1195841817ffa6`.
- The newer Firebase pipeline and related UI/configuration changes are local and uncommitted. The last complete local check passed 119 unit tests and 14 browser journeys.
- The dedicated Firebase project is `fiduciary-7d489`. Existing ignored development configuration uses App Check debug mode and has no production site key. No production Firebase configuration will be invented or debug credential published.
- Existing Devpost project ID: `1561517`, slug `hybrid-web-app-working-title`, event `firebasehybridaihackathon`. It is a draft with no submitted timestamp or video. Reuse it rather than create a duplicate.
- Devpost's project update action can save general project details, but its submit action can finalize an entry. Use the browser for draft-only custom answers as needed. Do not call the submit action.

## Primary sources inspected

Access date for the following: 2026-11-27.

- https://firebase.google.com/docs/hosting/quickstart
  - Evidence class: official Firebase documentation.
  - Relevance: Hosting setup and deployment workflow for the Vite application.
- https://firebase.google.com/docs/hosting/full-config
  - Evidence class: official Firebase documentation.
  - Relevance: scope the deployed directory to compiled application assets and configure headers/rewrites in `firebase.json`.
- https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider
  - Evidence class: official Firebase documentation, page states updated 2026-11-18.
  - Relevance: production App Check requires a score-based Web key with the hosted domains registered, then provider registration in Firebase. Keep the checkbox challenge disabled and do not add localhost to the production key.
- https://firebasehybridaihackathon.devpost.com/
  - Evidence class: authenticated live Devpost MCP response from `get_submission_requirements`.
  - Relevance: records required custom answers, Web (Chrome) platform, public source/license link, YouTube video requirement and optional hosted demo/testing instructions. Personal eligibility attestations must reflect actual user-provided or previously saved facts, never assumptions.

## Remaining work

Configure production App Check and Hosting, verify the hosted application and live sanitized inference, checkpoint connected source, populate and read back the Devpost draft, then update this note and `SESSION_HANDOFF.md` with exact results and any remaining blockers.
