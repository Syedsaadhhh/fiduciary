import { describe, expect, it } from "vitest";
import { sampleFindings } from "../fixtures/sample-findings";
import { syntheticDeposition } from "../fixtures/synthetic-deposition";
import { deriveReview, emptyReview, exportReview, prepareFindings, restoreReview, reviewReducer, serializeReview } from "./model";

describe("review boundary", () => {
  it("starts with matched proposals and overlapping cited/unreviewed counts", () => {
    const { findings, coverage } = deriveReview(emptyReview());
    expect(findings.every((item) => item.usable && item.finding.reviewStatus === "needs-review")).toBe(true);
    expect(coverage.representedLineCount).toBe(4);
    expect(coverage.unreviewedLineCount).toBe(10);
  });

  it("accepts a finding without silently marking either source line reviewed", () => {
    const state = reviewReducer(emptyReview(), { type: "disposition", id: "entry-timing", status: "accepted" });
    expect(state.dispositions["entry-timing"]).toBe("accepted");
    expect(deriveReview(state).coverage.unreviewedLineCount).toBe(10);
  });

  it("removes rejected citations while preserving explicit source review", () => {
    let state = reviewReducer(emptyReview(), { type: "toggle-line", id: "p1-l04" });
    state = reviewReducer(state, { type: "disposition", id: "entry-timing", status: "rejected" });
    const { coverage } = deriveReview(state);
    expect(coverage.representedLineCount).toBe(2);
    expect(coverage.reviewedUnrepresentedLineCount).toBe(1);
    expect(coverage.unreviewedLineCount).toBe(9);
  });

  it("toggles only the known line and leaves finding review independent", () => {
    const state = reviewReducer(emptyReview(), { type: "toggle-line", id: "p1-l04" });
    expect(state.dispositions["entry-timing"]).toBe("needs-review");
    expect(reviewReducer(state, { type: "toggle-line", id: "p1-l04" })).toEqual(emptyReview());
    expect(reviewReducer(state, { type: "toggle-line", id: "missing" })).toBe(state);
    expect(reviewReducer(state, { type: "disposition", id: "missing", status: "accepted" })).toBe(state);
  });

  it("does not use sourceIntegrity alone to admit an invalid finding", () => {
    const proposal = structuredClone(sampleFindings[0]!);
    proposal.claim = "";
    expect(prepareFindings(syntheticDeposition, [proposal], emptyReview())[0]?.usable).toBe(false);
    proposal.claim = "A candidate pair";
    proposal.evidence[1] = { relation: "challenges", span: proposal.evidence[0]!.span };
    const result = prepareFindings(syntheticDeposition, [proposal], emptyReview())[0]!;
    expect(result.validation.sourceIntegrity).toBe("source-resolved");
    expect(result.usable).toBe(false);
  });

  it("flags wording mismatches instead of rendering a matched source", () => {
    const proposal = structuredClone(sampleFindings[1]!);
    proposal.evidence[0]!.span.quote = "Invented testimony";
    expect(prepareFindings(syntheticDeposition, [proposal], emptyReview())[0]?.usable).toBe(false);
  });

  it("round trips only review metadata", () => {
    const state = reviewReducer(emptyReview(), { type: "toggle-line", id: "p1-l02" });
    expect(restoreReview(serializeReview(state))).toEqual({ state, recovered: false });
    expect(serializeReview(state)).not.toContain("Jordan Lee");
    expect(restoreReview(null).recovered).toBe(false);
  });

  it.each(["broken json", "[]", '{"version":2}', "x".repeat(5000)])("recovers malformed sessions: %s", (input) => {
    expect(restoreReview(input)).toEqual({ state: emptyReview(), recovered: true });
  });

  it("rejects unknown line IDs, duplicate IDs, documents and model-owned dispositions", () => {
    const value = JSON.parse(serializeReview(emptyReview())) as Record<string, unknown>;
    for (const ids of [["unknown"], ["p1-l01", "p1-l01"], [null]]) {
      expect(restoreReview(JSON.stringify({ ...value, reviewedLineIds: ids })).recovered).toBe(true);
    }
    expect(restoreReview(JSON.stringify({ ...value, documentId: "another-document" })).recovered).toBe(true);
    expect(restoreReview(JSON.stringify({ ...value, dispositions: { "entry-timing": "verified" } })).recovered).toBe(true);
  });

  it("exports no raw transcript, quotes, names or model claims", () => {
    const exported = exportReview(emptyReview());
    for (const line of syntheticDeposition.lines) expect(exported).not.toContain(line.text);
    expect(exported).not.toMatch(/Jordan Lee|Dana Park|Northstar Components/);
    expect(JSON.parse(exported)).toMatchObject({ inferencePerformed: false, synthetic: true, proposalOrigin: "hand-authored" });
  });
});
