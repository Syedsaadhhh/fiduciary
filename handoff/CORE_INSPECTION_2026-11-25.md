# Fiduciary: pre-frontend core inspection

**Date:** 2026-11-25

**Baseline reviewed:** `493da86`

**Scope:** all tracked TypeScript core, synthetic fixture, tests, package/configuration files, and the implemented trust boundaries. No frontend or inference pipeline exists yet.

## Verdict

The baseline was not ready to build a trustworthy evidence interface on. The existing 14 tests passed, but targeted regression tests reproduced 17 failures involving citations, coverage, and runtime validation. The fixes below make the core suitable for frontend development using the synthetic fixture. They do not establish production readiness, confidentiality, legal accuracy, or hackathon technical qualification.

## Sonar tooling decision

Reviewed the [SonarQube repository](https://github.com/SonarSource/sonarqube), [official host requirements](https://docs.sonarsource.com/sonarqube-community-build/server-installation/server-host-requirements), and [SonarJS repository](https://github.com/SonarSource/SonarJS), accessed 2026-11-25.

The installed laptop environment had about 8 GB total RAM, about 3.5 GB available, Java 17, and no Docker command. The current SonarQube Community Build documents at least 4 GB RAM for startup and Java 21 or 25 for ZIP installation. Per the user's instruction, no SonarQube server, Docker, database, Java upgrade, or SonarSource source build was installed.

Instead, the official `eslint-plugin-sonarjs` **4.2.3** runs locally with ESLint **10.15.0** and `typescript-eslint` **8.74.0**. It is a development dependency, not product runtime code. The plugin's recommended configuration contains **296 configured Sonar rules**, supplemented by recommended ESLint and TypeScript rules. No Sonar rule was disabled or its complexity limit raised to obtain a pass.

**This is a SonarJS ESLint scan, not a SonarQube Server/Cloud analysis or SonarQube Quality Gate certification.** The ESLint plugin does not provide the full platform's analysis, data-flow security capabilities, history, or dashboard. Source code was not uploaded to a Sonar service.

## Findings and repairs

| Finding | Baseline consequence | Repair / evidence |
| --- | --- | --- |
| High: padded quote ranges | A quote on line 2 could resolve to lines 1-2, falsely covering unrelated testimony; a unique quote could appear ambiguous. | Match offsets map back to the smallest touched source range. Regression tests reject padded citations and resolve the unique quote correctly. |
| High: joining across missing evidence | Same-speaker lines separated by a coordinate gap could be concatenated into a quote never present as continuous evidence. | Blocks stop at missing line numbers, speaker changes, and page boundaries. Cross-page quotes are deliberately unsupported until continuity can be established. |
| High: coverage from rejected/invalid findings | Rejected findings and empty/invalid claims could still increase represented-line counts. | Only structurally valid, fully source-resolved, non-rejected findings contribute coverage. |
| High: duplicate conflict evidence | Two different excerpts within the same source range could count as two independent sides of a potential inconsistency. | Supporting and challenging spans must include a non-overlapping pair. This validates structure, not the truth of a contradiction. |
| Medium: representation mistaken for review | A line cited by an AI proposal could disappear from the count of lines awaiting human review. | Each coverage item has an independent `reviewed` boolean. A represented line can remain unreviewed. |
| Medium: no runtime schema boundary | Null/missing fields, wrong enums, malformed links, sparse arrays, and non-synthetic documents could throw or pass invalid assumptions. | Validate JSON-shaped inputs, supported enums, dense arrays, positive safe-integer coordinates, well-formed Unicode, and bounded sizes before matching. Invalid coverage documents throw a generic error instead of producing a ledger. |
| Medium: Unicode phrase boundary | UTF-16 indexing could match a word fragment beside an astral letter or combining mark. | Check Unicode code points/marks and reject lone surrogates. Tests cover actual case-sensitive embedded words and repeated occurrences within one line. |
| Medium: repeated range construction | The old nested scan repeatedly rebuilt and searched growing strings. | Index contiguous source blocks once per quote; test a 1,000-line same-speaker source. This is not an arbitrary-document throughput guarantee. |
| Maintainability: complex functions | SonarJS flagged cognitive complexity 20 and 21, above its default 15. | Split validation, indexing, matching, resolution, and coverage responsibilities; retain the default Sonar configuration. |

The initial reproducer run had 32 tests, 17 failures, and 15 passes (the original 14 plus one fixture sanity check). The redundant sanity check was removed; additional boundary tests brought the final suite to 47. Failures were observed before changing the implementation. Local machine-readable baseline results remain at `reports/tests-before.json` and are excluded from Git.

## Verification results

| Check | Result |
| --- | --- |
| TypeScript strict check | Pass |
| SonarJS / ESLint | 0 errors, 0 warnings across 9 TypeScript files |
| Tests | 47 passing in 3 test files |
| Core line coverage | 98.01% (148/151) |
| Core branch coverage | 94.28% (165/175) |
| Core statement coverage | 96.73% (178/184) |
| Core function coverage | 100% (46/46) |
| npm dependency audit | 0 reported vulnerabilities |

Coverage includes the four executable core modules, including previously unimported files, and excludes test code, the types-only module, and fixture data. High coverage is not proof of correctness. Dependency audit reports only advisories known to the registry at execution time.

## Repeatable checks

Use Node 24, then:

```powershell
npm ci
npm run check
```

`check` runs strict type checking, SonarJS/ESLint with zero warnings allowed, tests with coverage, and `npm audit`. Configured coverage minimums are 90% lines/statements/functions and 80% branches. Test workers are capped at two for this laptop.

For a machine-readable static-analysis report:

```powershell
npm run lint:report
```

Reports are generated under `reports/` and `coverage/` and excluded from commits. A GitHub Actions workflow runs the same check on pushes to `main` and pull requests, using read-only repository permissions and pinned action commits. Its existence alone is not a passing CI result; inspect the actual run.

**Observed CI result:** inspection commit `18fc2933080af8794a271342e80c1861c1ed8e11` passed the complete workflow on Ubuntu/Node 24: [run 45665833344](https://github.com/Syedsaadhhh/fiduciary/actions/runs/45665833344). Local Windows and Linux CI checks both passed.

## Frontend integration contract

- `resolveQuote` can return `source-resolved`, `not-found`, `ambiguous`, `invalid-document`, or `invalid-input`. Never render a green citation for other results. Multiple identical occurrences on one line remain ambiguous.
- Quote comparison is case-sensitive and normalizes whitespace only. No fuzzy matching, paraphrase acceptance, spelling correction, or OCR repair occurs. Display source wording from the transcript.
- A resolved citation establishes that wording exists at those coordinates with that speaker label. It does not prove the claim follows from the wording, that the witness is truthful, or that two statements contradict each other.
- For a finding to be usable, check **both** `errors.length === 0` and source resolution. `sourceIntegrity` alone is not a finding-validity verdict.
- `represented` means a line is touched by a valid citation. It does not mean every fact on that line was captured. Coverage is a source-navigation aid, not semantic recall/completeness measurement.
- `unreviewedLineCount` counts `reviewed === false` independently of representation. It intentionally overlaps `representedLineCount`; do not add them as mutually exclusive buckets.
- Local human actions must own review status. A future model-output adapter must create proposals as `needs-review`; never trust a cloud model's `accepted` field or let it mark source lines reviewed.
- Current limits are 2,000 lines, 8,192 characters per line/quote, 1,000,000 source characters, 200 findings, and 32 evidence links per finding. This remains a synthetic-fixture MVP, not general document ingestion.

## Outstanding product blockers

No sanitizer, secret vault, approved sanitized-payload binding, outbound egress gate, Firebase AI Logic adapter, App Check, adversarial probe, quote-restoration mapping, or diligence receipt exists. A future approval must be bound to the exact payload/hash and invalidated on edits; a cloud response cannot authorize itself or supply trusted human review state.

No raw-data network-capture test can validate that future pipeline today. There is also no OCR/import path, robust multi-witness identity model, licensed real transcript ingestion, document-hash provenance binding, deployment, or user-study evidence of saved review time. Keep real documents and cloud operation out of scope until those controls and tests exist.

For competition positioning, the useful claim is that concrete defects were found, reproduced, repaired, and checked continuously. A scanner badge by itself does not establish novelty or a winning product.
