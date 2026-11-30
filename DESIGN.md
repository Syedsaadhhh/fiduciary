---
name: Fiduciary
version: prototype-2
palette:
  canvas: "#f7f3fb"
  paper: "#ffffff"
  ink: "#261a32"
  muted: "#62566d"
  accent: "#69429a"
  accentSoft: "#f1eafb"
  rule: "#e2d8e9"
  warning: "#815019"
  warningSoft: "#fff5e5"
  danger: "#963a4b"
  dangerSoft: "#fff0f2"
typography:
  interface: '"Inter", "Segoe UI Variable", "Segoe UI", Arial, sans-serif'
  display: '"Segoe UI Variable Display", "Segoe UI", "Inter", Arial, sans-serif'
  coordinates: '"Cascadia Code", "SFMono-Regular", Consolas, monospace'
spacing: [4, 8, 12, 16, 20, 24, 32, 40, 48]
radius: { small: 8, medium: 12, large: 18 }
motion: { quick: 140ms, reveal: 220ms, reduced: 0ms }
---

# Fiduciary interface

## Intent

A light metallic-purple working surface for a litigation reviewer. The reference image informs the amethyst/chrome palette, reflective edges and restrained iridescent gradients; it is not used as a full-page background. Testimony stays calm, high-contrast and easy to scan. Interface and evidence use a clean sans-serif; coordinates and hashes use tabular monospace. System font fallbacks avoid third-party font requests.

## Layout

- Deep plum navigation rail on desktop, compact navigation and persistent matter context above content on narrow screens.
- Main heading, small provenance label, and compact review counts lead into the workspace.
- Two unequal working panes: proposed findings and original testimony. Fine borders separate them; avoid a grid of unrelated metric cards.
- Source coverage is a separate navigation view with direct line actions. Processing exposes the sanitized-sample Firebase flow and its limits without claiming verified raw-source Nano extraction.
- At 1100px reduce gutters/sidebar. At 900px stack the working panes. At 600px simplify chrome, wrap controls, and keep transcript coordinates legible. Validate at 320, 390, 768, 1440px and zoom; no hidden overflowing controls.

## Color and meaning

Purple identifies actions and selection. Amber marks a potential inconsistency or incomplete processing; red marks rejection/errors. Color always accompanies a word, symbol or accessible state. Source matching uses a check beside “Source matched,” with an explanation of its narrow meaning. It never becomes a claim-validity badge.

Citation coverage and human review use separate indicators. Progress measures only source lines explicitly marked reviewed by the person. Findings do not automatically mark lines reviewed, including after acceptance.

## Components and states

| Component | Behavior and required states |
| --- | --- |
| Navigation | Named buttons, current view indicated, visible keyboard focus, responsive wrapping. |
| Finding | Selected/unselected; exact source quotes; supporting/challenging/context labels; needs-review/accepted/rejected; unresolved source state blocks acceptance; reject/reset remain available. |
| Review controls | One-action accept/reject, explicit undo to needs-review; no mandatory rationale. These actions affect findings only. |
| Source row | Stable page/line/speaker, explicit per-line reviewed toggle, selected source highlight. Quote navigation focuses and scrolls to the row without marking it reviewed. |
| Search/filter | Permanent accessible label, count, clear action, empty-state recovery. Source jumps clear incompatible filters. |
| Coverage | Counts explicitly separate citation representation and human review. Unknown or rejected evidence never increases represented counts. |
| Processing | Explicitly approved, sanitized bundled sample only; Firebase inference is restricted to the exact reviewed payload. Genuine raw-source on-device extraction remains unverified and real-deposition processing stays blocked. Do not imply anonymity or legal compliance. |
| Dialog | Native modal semantics, title/description, initial close-button focus, Escape close and focus return. |
| Local export | Review metadata only, no quotes/source text. Label as review snapshot; never call it a diligence/privacy receipt. Success/failure feedback is announced. |
| Session storage | Metadata only; validate every restored ID/status; recover to a clean session on invalid data. Surface unavailable storage honestly. |

## Motion and access

Use a short entry reveal and subtle button/selection feedback. Animate transform and opacity only; source text stays stable. Honor `prefers-reduced-motion`; avoid animation libraries, infinite pulses, parallax, autoplay, and canvas effects. Use semantic landmarks, skip link, real buttons, labeled search/selects, status live region, clear focus rings, and comfortable targets. Automated scans supplement keyboard/manual checks; they do not establish full accessibility conformance.

## Copy rules

- Always label the bundled deposition synthetic. Distinguish the opening hand-authored proposals from Firebase-generated proposals; both require human review.
- Say “Source matched” for exact wording/coordinates, “Accepted” for the person's disposition, and “Reviewed” only for explicit per-line actions.
- Explain that matching wording does not establish entailment, truth or legal contradiction.
- No made-up customers, performance improvements, risk scores, AI runs or processing receipts.
- Product screens explain capabilities and limits relevant to review. Technical setup detail belongs in build documentation.
