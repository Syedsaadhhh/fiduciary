import { describe, expect, it } from "vitest";
import { buildCoverageLedger, validateFinding } from "./evidence";
import { syntheticDeposition } from "../fixtures/synthetic-deposition";
import type { EvidenceFinding, SourceSpan } from "./types";

const denialSpan: SourceSpan = {
  pageStart: 1,
  lineStart: 4,
  pageEnd: 1,
  lineEnd: 4,
  speaker: "A",
  quote: "I did not enter the north loading dock before the 7:50 a.m. alarm.",
};

const entrySpan: SourceSpan = {
  pageStart: 1,
  lineStart: 6,
  pageEnd: 1,
  lineEnd: 6,
  speaker: "A",
  quote: "I entered the north loading dock at 7:45 a.m., about five minutes before the alarm.",
};

describe("validateFinding", () => {
  it("source-resolves a finding without certifying its truth", () => {
    const finding: EvidenceFinding = {
      id: "finding-denial",
      claim: "The witness denied entering the dock before the alarm.",
      kind: "testimony",
      evidence: [{ relation: "supports", span: denialSpan }],
      reviewStatus: "needs-review",
    };

    expect(validateFinding(syntheticDeposition, finding)).toEqual({
      sourceIntegrity: "source-resolved",
      requiresHumanReview: true,
      errors: [],
    });
  });

  it("keeps a two-span conflict labeled as a potential inconsistency", () => {
    const finding: EvidenceFinding = {
      id: "finding-dock-timing",
      claim: "The testimony gives potentially inconsistent accounts of entering the dock before the alarm.",
      kind: "potential-inconsistency",
      evidence: [
        { relation: "challenges", span: denialSpan },
        { relation: "supports", span: entrySpan },
      ],
      reviewStatus: "needs-review",
    };

    expect(validateFinding(syntheticDeposition, finding)).toEqual({
      sourceIntegrity: "source-resolved",
      requiresHumanReview: true,
      errors: [],
    });
  });

  it("requires distinct supporting and challenging spans for a potential inconsistency", () => {
    const finding: EvidenceFinding = {
      id: "finding-incomplete",
      claim: "Possible inconsistency.",
      kind: "potential-inconsistency",
      evidence: [{ relation: "supports", span: denialSpan }],
      reviewStatus: "needs-review",
    };

    expect(validateFinding(syntheticDeposition, finding).errors).toEqual([
      "Potential inconsistency requires two distinct source spans",
      "Potential inconsistency requires supporting and challenging spans",
    ]);
  });

  it("does not source-resolve a fabricated quote", () => {
    const finding: EvidenceFinding = {
      id: "finding-fabricated",
      claim: "The witness inspected the dock.",
      kind: "testimony",
      evidence: [
        {
          relation: "supports",
          span: { ...denialSpan, quote: "The witness inspected the dock." },
        },
      ],
      reviewStatus: "needs-review",
    };

    expect(validateFinding(syntheticDeposition, finding)).toMatchObject({
      sourceIntegrity: "unresolved",
      requiresHumanReview: true,
      errors: ["Evidence span 1 does not resolve uniquely"],
    });
  });

  it("does not report source integrity when a finding has no evidence", () => {
    const finding: EvidenceFinding = {
      id: "finding-no-evidence",
      claim: "The witness entered the dock.",
      kind: "testimony",
      evidence: [],
      reviewStatus: "needs-review",
    };

    expect(validateFinding(syntheticDeposition, finding)).toMatchObject({
      sourceIntegrity: "unresolved",
      errors: ["Finding has no source evidence"],
    });
  });
});

describe("buildCoverageLedger", () => {
  it("distinguishes represented, reviewed-but-unrepresented, and unreviewed lines", () => {
    const finding: EvidenceFinding = {
      id: "finding-denial",
      claim: "The witness denied entering the dock before the alarm.",
      kind: "testimony",
      evidence: [{ relation: "supports", span: denialSpan }],
      reviewStatus: "needs-review",
    };

    const ledger = buildCoverageLedger(syntheticDeposition, [finding], [
      "p1-l04",
      "p1-l05",
      "not-a-source-line",
    ]);

    expect(ledger.items.find((item) => item.lineId === "p1-l04")?.status).toBe("represented");
    expect(ledger.items.find((item) => item.lineId === "p1-l05")?.status).toBe(
      "reviewed-unrepresented",
    );
    expect(ledger.items.find((item) => item.lineId === "p1-l06")?.status).toBe("unreviewed");
    expect(ledger.unknownReviewedLineIds).toEqual(["not-a-source-line"]);
  });

  it("accepts one-shot iterables for reviewed line ids", () => {
    const reviewed = new Set(["p1-l04"]);
    const ledger = buildCoverageLedger(
      syntheticDeposition,
      [],
      (function* () {
        yield* reviewed;
      })(),
    );

    expect(ledger.items.find((item) => item.lineId === "p1-l04")?.status).toBe(
      "reviewed-unrepresented",
    );
  });
});
