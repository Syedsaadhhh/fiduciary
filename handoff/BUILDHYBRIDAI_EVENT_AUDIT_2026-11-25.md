# #BuildHybridAI 2026 — Live Event Page Audit

**Checked:** 25 November 2026, through the user-connected Chrome extension.  
**Scope:** Live Devpost overview, official rules, FAQ, resources, schedule, update posts, discussions, project gallery. This records page content for Fiduciary planning; official rules control over summaries/FAQs if they conflict.

## Event identity and current page state

- Event: **#BuildHybridAI 2026** — “Build AI apps that run on-device and in the cloud with Firebase AI Logic.”
- Sponsor: Google LLC. Administrator: Devpost, Inc. Event is online, public, managed by Devpost.
- The page showed approximately **5,098 participants** at the time of this audit; the count changed while pages loaded.
- Page currently lists **Ankita Saxena** in its Judges section. Official rules say judges are selected by the sponsor, may be employees or third parties, may or may not be individually listed, and can change before or during judging. Do not treat the current page card as a guarantee of a sole judge or final panel.
- The logged-in event overview exposed an “Edit project” link for a Devpost project titled/slugged **“Hybrid Web App (working title)”**. It was not opened or edited. Confirm separately whether this is the Fiduciary entry and what existed before Nov 11; the official form requires truthful disclosure of prior work.
- Project gallery page currently says the managers have not published the gallery.

## Dates and timezone conversion

The page’s schedule was set to **GMT+5**:

| Period | Page display (GMT+5) | Official rules / Pacific Time |
|---|---|---|
| Submissions | Nov 12, 2026 2:30 AM – Dec 1, 2026 3:00 AM | Nov 11 1:30 PM – Nov 30 2:00 PM PT |
| Judging | Dec 10, 2026 10:00 PM – Dec 17, 2026 3:00 AM | Dec 10 9:00 AM – Dec 16 2:00 PM PT |
| Winners announced | Dec 22, 2026 1:00 AM | On or around Dec 21, 2026 noon PT |

- Submission cutoff is fixed; the FAQ says no extension. Drafts can be saved/edited through cutoff. After cutoff the submission is locked and post-deadline repository commits will not be evaluated. If continuing development, FAQ recommends cloning the submitted repo and leaving the submitted version untouched.
- Current “last build week” update (posted about 16 hours before page access) recommends: lock features and start Devpost entry Tue Nov 24; quota requests close Wed Nov 25 10 AM PT; script the video; record/upload Friday Nov 27; polish README and submit Sat–Sun; reserve deadline-day morning for a final check. Upload YouTube early because processing can take hours.
- Sprint 3 is the final Google Account Quota request window: due Wed Nov 25 10 AM PT; accounts expected Fri Nov 27. Account is four days from issuance, approval discretionary, and out-of-window charges are the participant’s responsibility.

## Main challenge brief

- Build a generative-AI app using Firebase AI Logic that combines on-device and cloud inference.
- On-device model choices: Gemini Nano 4 on Chrome/Web and Android; Apple Foundation Models on iOS. Cloud models are those supported through Firebase AI Logic.
- A single platform is sufficient; multi-platform solutions are preferred and receive strong consideration for the Grand Prize. A strong single-platform app can still win.
- Web category permits a web app or Chrome extension. Native Windows/macOS apps are not eligible platform targets.
- The page pitches hybrid inference as running locally when available and falling back to cloud when not. The FAQ says choose modes by feature; sensitive data can be on-device-only while other features use hybrid/cloud. It explicitly says the Firebase team wants to see both on-device and cloud inference.
- New projects and significantly updated existing apps are eligible. Existing projects must summarize what was built during the contest period and disclose pre-existing work; apps with public users must describe their existing value, with usage numbers optional.
- Practical everyday tasks for a specific audience are encouraged; the idea should use hybrid inference creatively rather than making the AI architecture itself the only feature.

## Technical and platform requirements

- Firebase AI Logic is required; **App Check is required**. Debug tokens are accepted for submissions, but must never be committed to a public repo. Do not commit service-account keys, `.env` files, production API keys, live Google Cloud secrets, confidential data, or PII.
- Remote Config, Firestore, Authentication, and other supported Firebase products are encouraged but **optional**. A local summary PDF had incorrectly described several as mandatory.
- FAQ states **all app AI inference must go through Firebase AI Logic**; do not call other model APIs directly. Third-party SDKs/APIs/open-source code are allowed if terms/licenses permit and the entry builds on them rather than merely repackaging them.
- FAQ says Chrome on-device inference uses the Chrome Prompt API. To enable it, go to `chrome://flags`, search for **“Gemma 4 for Built-in AI”**, and enable it; only supported Chrome versions/devices can run it. The FAQ does not promise an official remote Nano testing environment.
- A public Devpost discussion asked whether Chrome’s `v3Nano` Optimization Guide component satisfies the event’s Gemini Nano 4 requirement. The sole reply links to Firebase’s Discord answer: yes, if accessed via Firebase AI Logic; the reply also recommends enabling “Gemma 4 on built-in AI” in Chrome flags. This is a manager/community reply relaying Firebase guidance, not a full formal technical specification.
- Firebase inference modes can be configured per feature with separate model instances (on-device preferred, cloud preferred, on-device only, cloud only). Temporary 503 errors may be retried with exponential backoff; check model names and billing requirements against the Firebase model list.
- All required tools, including Firebase AI Logic and Gemini Nano 4, are stated to be usable at no cost through free tiers, subject to limits. Billing-required models need quota or billing. Quota approval is not guaranteed; each account lasts four days.
- Resources page lists Firebase AI Logic overview, hybrid docs, platform setup guides, Chrome hybrid prompting guide, production checklist, agent skills, Android sample video, and Android/iOS guides. It references the FriendlyMeals Android sample (`github.com/FirebaseExtended/FriendlyMeals-Android`). It says iOS/web sample links would be added later.
- Build Session with Cynthia Jiang was Thu Nov 12, 10 AM PT / 1 PM ET; replay: `https://youtu.be/lEsZMYkftiU?si=Uul9k8ZoDz-NSfIb`. Page says roughly 30 min walkthrough + 15 min Q&A; beginner/intermediate. The live resource page listed inspiration products “Finnish IT and Jojo Apps” and “Karrot”.
- Free-tier idea examples in the event update/resources: real-time voice/camera coach with Gemini Live and function calling; PDF reader/read-aloud using the listed Gemini/TTS models; multiplayer AI tabletop game master with the listed models. Verify current model availability/names and billing status before depending on these examples.

## Submission requirements and judging

### Stage 1 — pass/fail viability

Submission must include all requirements, reasonably address a challenge, and reasonably apply the requirements. A project must run consistently on its intended platform and function as shown in the video/description.

### Stage 2 — four equally weighted 1–5 criteria

1. Technological Implementation — quality of build and effective Firebase AI Logic hybrid inference.
2. Design — complete, coherent product experience, beyond a technical proof-of-concept.
3. Potential Impact — credible, specific real problem/audience and demonstrated response.
4. Quality of the Idea — creative, non-obvious Firebase AI Logic use and genuine problem understanding.

Scores are averaged. Tie-break order is the criteria order above; if still tied, judges vote. Judging may involve expert panels, peer review, automated AI-assisted analysis, or combinations. The FAQ says individual scores/feedback are generally not shared and judges’ decisions are final. A project can receive the Grand Prize and up to one “Best of” category prize.

### Materials / access

- Select at least one eligible platform.
- Submit text describing Firebase AI Logic use, features, and value proposition.
- Public GitHub or GitLab repo with all source/assets/run instructions and runtime Firebase AI Logic use (import plus actual call). Include an open-source license file visible on the repo page; Apache preferred, any open-source license accepted.
- Public YouTube demo, at most three minutes (only first three evaluated), English or English subtitles, showing the project running on the selected platform(s). Avoid third-party marks/content without rights.
- First 30 seconds should establish who it is for, the problem, and how Firebase AI Logic makes it work; hybrid behavior should appear early because judges may judge from the video alone.
- Hosted test/demo URL is encouraged but optional. Judges are not required to test and may rely on text/images/video. If login is needed, provide test credentials in instructions.
- App must at least support English; submitted materials must be English or have English translations.
- Project must be freely available and without restriction for judging/testing/use through the end of judging.
- No production keys, live cloud secrets, confidential data, or PII in repository, submission form, or testing instructions.
- Third-party content/data and open-source materials require appropriate rights/licenses. Submission must be original, solely owned by entrant/team/org, and respect IP/privacy/publicity/confidentiality rights.
- Google retains entrant ownership, but entry grants Google a perpetual, irrevocable, worldwide, royalty-free, nonexclusive license to use/adapt/publish/distribute/display the submission for judging and promotional purposes.
- Once submission period ends, materials cannot be changed except narrow sponsor/Devpost permission for infringing, PII, or inappropriate content. Repository commits after close will not be evaluated.

## Eligibility and legal conditions

- Must be above the age of majority where resident (at least 20 in Taiwan), with Internet access as of Nov 11, 2026.
- Eligibility is based on residence, not citizenship. Excluded: Brazil, Italy, Quebec, Crimea, Cuba, Iran, Syria, North Korea, Sudan, Belarus, Russia, OFAC-sanctioned countries/territories, people/entities under US export controls/sanctions, and other prohibited/conflict-of-interest cases.
- Google/Devpost/other Contest Entity employees, interns, contractors, office-holders, immediate family/household members are ineligible; government agency employees and participants creating apparent conflicts are also ineligible.
- Individual, team, or organization entries allowed. Team members must all be eligible and added to the Devpost project; choose one authorized representative. Employer entries require employer awareness/consent and must comply with work-for-hire/policies.
- No project developed with prior Google/Devpost financial or preferential support, contract, or commercial license; sponsor may disqualify conflicts.
- Rules contain binding agreement, sponsor/administrator identity, entry steps, eligibility, periods, entry instructions, project/submission requirements, modifications, judging, prizes, fees/taxes, general conditions, IP, privacy, publicity, warranties/indemnity/release, elimination, internet/technical failures, cancellation/modification rights, no employment offer, California law/forum/arbitration, incorporated Devpost terms, and entrant-personal-information provisions.
- Quota form data is processed under Google Privacy Policy; the resources page says approved participants undergo third-party identity verification (ID photo and selfie) before approval/account delivery.

## Prizes

- Total cash pool: **$30,000**.
- Grand Prize: $10,000, one winner, interview, featured blog post, social mention.
- 1st Runner-Up: $7,000, one winner, featured blog post, social mention (the overview’s prize card additionally lists interview).
- 2nd Runner-Up: $4,000, one winner, social mention.
- Best iOS: $3,000; Best Android: $3,000; Best Web/Chrome: $3,000; each one winner and social mention.
- FAQ/rules: one project may win one Grand Prize and up to one Best-of category prize.
- Potential winners are identity/eligibility/role-verified. Notification response window is three business days; required affidavits/forms may be due within ten business days. Taxes and payment/transfer fees are winner’s responsibility; delivery within 60 days after completed forms.
- Older discussion raised inconsistent prize wording before the official rules launched; current overview/rules/FAQ consistently show $10k Grand Prize and $30k total, not a $30k Grand Prize.

## FAQ inventory captured (43 entries)

### Eligibility/schedule (7)

1. Event dates: Nov 11 1:30 PM PT–Nov 30 2 PM PT; judging Dec 10–16; winners around Dec 21 noon PT.
2. No deadline extension; submission locks after close; post-deadline commits not evaluated; clone repo if continuing; upload video early.
3. Age/residence/sanctions eligibility and Internet requirement.
4. Eligibility depends on residence, not citizenship.
5. Minors cannot enter even with parental permission or on an adult’s team.
6. Contest Entity employees/families/household and government/conflict cases excluded.
7. Organization/employer entries permitted with consent; Google/Devpost-funded/contracted/licensed work excluded.

### Submissions/what to build (18)

1. Firebase AI Logic GenAI combining local/cloud; eligible platforms are Web/Chrome, Android, iOS.
2. One platform sufficient; multi-platform preferred.
3. Windows/macOS native app not eligible.
4. App Check required; never publish debug token/secrets.
5. Other Firebase products optional.
6. Event expects both local and cloud inference; choose per feature.
7. Existing app allowed only if significantly updated after Nov 11, with new-work summary and pre-existing code disclosure; existing public apps also describe their value.
8. Third-party APIs/SDKs/OSS allowed under terms, but model inference must use Firebase AI Logic.
9. Seek practical everyday use, specific audience, and creative hybrid use.
10. Start with platform hybrid guide, Build Session, Discord support.
11. Required materials: platform, text, public repo, ≤3-min YouTube video; existing-app work summary; hosted URL optional.
12. Repo must be public GitHub/GitLab, open-source license, full run materials, runtime SDK call.
13. Video up to 3 min, YouTube public, linked, English/subtitled, show project on target platform; respect third-party rights.
14. First 30 seconds: idea/user/problem/Firebase AI Logic; show hybrid early.
15. Hosting encouraged not required; judges may not test; test access must be free; share login credentials if needed; no secrets/PII.
16. App at least English; all materials English or translated.
17. Multiple projects only if unique/substantially different.
18. Duplicate draft deletion/withdrawal via Devpost controls/manager contact.

### Tools/technology (9)

1. Any IDE/AI coding assistant allowed if product inference uses Firebase AI Logic.
2. Local models by platform and cloud Gemini via Firebase AI Logic.
3. Use hybrid guides and `PREFER_ON_DEVICE` for local-when-available/cloud-fallback example.
4. Chrome enable flag: search `chrome://flags` for “Gemma 4 for Built-in AI”.
5. Android example devices include Pixel 10/11, Galaxy S26+, Z Fold8, Z Flip8; unsupported devices may fall back online.
6. Android sample: FirebaseExtended/FriendlyMeals-Android; iOS/web links promised for resources.
7. Android: check model availability and download before offline use; online cloud preference can support older devices.
8. Separate model instances/modes can be used per feature.
9. Validate model names/billing, retry temporary 503 with exponential backoff; contact Firebase for account/billing problems.

### Quota (5)

1. Free tier/no purchase required; text inference free within limits.
2. Billing-required features use quota form; account four days; discretionary approval and out-of-window fees apply.
3. Sprint request dates: Nov 11, Nov 18, and final Nov 25 10 AM PT; anticipated delivery Nov 12, 19, 27 (later Sprint 2 update changed activation to Nov 20–23 midnight PT).
4. One account per entrant/project/sprint for individual or team representative; may reapply later for a fresh project.
5. Billing/account holds are Google's/Firebase's responsibility; free-tier build remains possible.

### Judging/prizes (4)

1. Stage 1 pass/fail requirements; Stage 2 equal 1–5 scores; tie-break in criterion order; possible AI-assisted analysis.
2. Prize totals and one Grand + one category maximum.
3. Payment/forms/tax obligations.
4. Scores/feedback generally not shared; decisions final.

## Recent updates and discussions

### Updates

- “Last build week: your schedule, and what slows builds down” (Nov 24/25): lock features; set up submission; quota deadline; write script; Thanksgiving planning; record/upload video Nov 27; polish/README and submit weekend; final check Nov 30. Common blockers: billing models without quota, quota expiring, late App Check, on-device only working on builder’s machine, repo/license/setup not ready, secrets in repo, slow video processing. Test fallback and actual demo device/browser. Says Apple on-device model can pair with cloud Gemini via Firebase AI Logic.
- “Sprint 2 quota dates have changed”: Sprint 2 active Fri Nov 20 through Mon Nov 23 midnight PT; final Sprint 3 form due Nov 25 10 AM PT; deadline reminder Nov 30 2 PM PT.
- “#BuildHybridAI is open”: Build Session details; free-tier examples; quota process and model billing caveat; Discord `#hackathon-help` and `#buildhybridai-chat`.
- Earlier date update confirms Nov 30 deadline and Build Session.

### Discussions opened

- **Web track: verifying Gemini Nano 4 versus Chrome’s v3Nano component:** question says Firebase AI Logic `ONLY_ON_DEVICE` returned `inferenceSource: on_device` and no cloud `generateContent`; Chrome 157/Windows 11 had an Optimization Guide `v3Nano` component. One reply relays Firebase Discord guidance that it is acceptable if accessed through Firebase AI Logic, and recommends enabling the “Gemma 4 on built-in AI” flag. No official remote test environment was identified.
- **Free-tier Gemini API terms vs free judge access:** participant asks about Gemini Developer API terms in EEA/UK/Switzerland and under-18 access, and whether regional cloud blocking is acceptable. The thread had no answer when read. Treat this as unresolved; verify official terms and design judging access accordingly.
- **AI-generated voiceover allowed?** A participant asked; zero comments when checked. Rules only clearly say English/subtitles and rights-safe content; don't treat an unanswered forum question as permission.
- **Need of Mac user:** participant seeking Mac/Xcode/IOS collaborator; zero comments. Not a platform requirement for Fiduciary unless choosing iOS.
- **Certificate for every participant?** question unanswered.
- **Official Rules:** manager Keshya Williams stated the rules would appear at submission opening. Later replies direct users to the published rules and clarify excluded countries. This predates the current rules page.

## Implications for Fiduciary

1. Keep Web/Chrome as the first complete target. The event explicitly says one platform is enough; a Chrome extension remains within Web/Chrome and does not itself establish another platform.
2. Demonstrate both Firebase AI Logic local and cloud modes, but make raw-text handling genuinely local and show exactly what can go to cloud. Every model call must use Firebase AI Logic; no direct alternative model API.
3. Avoid unsupported security claims. Build a documented, deterministic gate and show its evidence; the event asks for hybrid use, not a claim of formal anonymization.
4. Since the Nano flag and component mapping remain version-sensitive, test Firebase AI Logic's own `inferenceSource` / mode behavior on the exact demo browser. The previous Chrome 157 check found `LanguageModel` present but availability `unavailable`; it must be re-tested after the flag/model setup.
5. Resolve the EEA/UK/Swiss judge access question from official API terms before promising a globally accessible hosted cloud demo. Keep a cloud-free/local demonstration path if permitted and ensure it still demonstrates the product honestly.
6. A current Devpost project draft is visible; determine if it belongs to Fiduciary before writing existing-project disclosure and contest-period work summary.
7. First 30 seconds of video should identify litigators, confidentiality/verification problem, and the hybrid feature; show real execution early. Keep total ≤180 seconds and upload before final hours.
8. Reserve time for App Check, clean repo/license, public test access, secrets scan, truthful testing instructions, and the official submission text. Avoid optional Firebase services unless they support the product.

## Primary event links

- Overview: https://firebasehybridaihackathon.devpost.com/
- Rules: https://firebasehybridaihackathon.devpost.com/rules
- FAQs: https://firebasehybridaihackathon.devpost.com/details/faqs
- Resources: https://firebasehybridaihackathon.devpost.com/resources
- Schedule: https://firebasehybridaihackathon.devpost.com/details/dates
- Updates: https://firebasehybridaihackathon.devpost.com/updates
- Discussions: https://firebasehybridaihackathon.devpost.com/forum_topics
- Firebase hybrid web setup: https://firebase.google.com/docs/ai-logic/hybrid/web/get-started
- Firebase production checklist: https://firebase.google.com/docs/ai-logic/production-checklist
- Chrome/Firebase hybrid article: https://developer.chrome.com/docs/ai/firebase-ai-logic
- Quota form: https://forms.gle/uPcDhaYW3iVo2AYw5
- Build Session recording: https://youtu.be/lEsZMYkftiU?si=Uul9k8ZoDz-NSfIb
