---
name: Fiduciary
version: prototype-1
palette:
  canvas: "#f5f5f0"
  paper: "#ffffff"
  ink: "#202d2a"
  muted: "#59645e"
  accent: "#28594c"
  accentSoft: "#edf3ed"
  rule: "#dde1d8"
  warning: "#80501e"
  warningSoft: "#fcf3e4"
  danger: "#973e38"
  dangerSoft: "#fbeeea"
typography:
  interface: '"Segoe UI", Arial, sans-serif'
  editorial: 'Georgia, "Times New Roman", serif'
  coordinates: 'Consolas, "Courier New", monospace'
spacing: [4, 8, 12, 16, 20, 24, 32, 40, 48]
radius: { small: 5, medium: 8, large: 12 }
motion: { quick: 140ms, reveal: 220ms, reduced: 0ms }
---

# Fiduciary interface

## Intent

A calm working surface for a litigation reviewer. The content is testimony and review decisions; visual hierarchy should make evidence easy to inspect. The branded heading and source text may use an editorial serif; controls remain familiar sans serif and coordinates use tabular monospace. System fonts keep the sample independent of remote font requests.

## Layout

- Ink sidebar on desktop, compact navigation above content on narrow screens.
- Main heading, small provenance label, and compact review counts lead into the workspace.
- Two unequal working panes: proposed findings and original testimony. Fine borders separate them; avoid a grid of unrelated metric cards.
- Source coverage is a separate navigation view with direct line actions. Processing boundary is a truthful status view.
- At 1100px reduce gutters/sidebar. At 900px stack the working panes. At 600px simplify chrome, wrap controls, and keep transcript coordinates legible. Validate at 320, 390, 768, 1440px and zoom; no hidden overflowing controls.

## Color and meaning

The accent identifies actions/selection. Amber marks a potential inconsistency or incomplete processing; red marks rejection/errors. Color always accompanies a word, symbol or accessible state. Source matching may use a green check beside “Source matched,” with an explanation of its narrow meaning. It never becomes a claim-validity badge.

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
| Processing | Bundled sample available; on-device extraction, sanitization, cloud analysis unavailable. No fake progress, fake success, generated payload or enabled send action. |
| Dialog | Native modal semantics, title/description, initial close-button focus, Escape close and focus return. |
| Local export | Review metadata only, no quotes/source text. Label as review snapshot; never call it a diligence/privacy receipt. Success/failure feedback is announced. |
| Session storage | Metadata only; validate every restored ID/status; recover to a clean session on invalid data. Surface unavailable storage honestly. |

## Motion and access

Use a short entry reveal and subtle button/selection feedback. Animate transform and opacity only; source text stays stable. Honor `prefers-reduced-motion`; avoid animation libraries, infinite pulses, parallax, autoplay, and canvas effects. Use semantic landmarks, skip link, real buttons, labeled search/selects, status live region, clear focus rings, and comfortable targets. Automated scans supplement keyboard/manual checks; they do not establish full accessibility conformance.

## Copy rules

- Always label the sample synthetic and the proposals hand-authored.
- Say “Source matched” for exact wording/coordinates, “Accepted” for the person's disposition, and “Reviewed” only for explicit per-line actions.
- Explain that matching wording does not establish entailment, truth or legal contradiction.
- No made-up customers, performance improvements, risk scores, AI runs or processing receipts.
- Product screens explain capabilities and limits relevant to review. Technical setup detail belongs in build documentation.
