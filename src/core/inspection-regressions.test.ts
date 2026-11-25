import { describe, expect, it } from "vitest";
import { buildCoverageLedger, validateFinding } from "./evidence";
import { resolveQuote, verifySourceSpan } from "./quote-verifier";
import { validateTranscriptDocument } from "./transcript-validation";
import { INPUT_LIMITS } from "./input-validation";
import type { EvidenceFinding, SourceSpan, TranscriptDocument } from "./types";

const source: TranscriptDocument = {
  id: "inspection-fixture",
  title: "Synthetic inspection fixture",
  synthetic: true,
  lines: [
    { id: "one", page: 1, line: 1, speaker: "WITNESS", text: "Unrelated background." },
    { id: "two", page: 1, line: 2, speaker: "WITNESS", text: "I heard the alarm." },
    { id: "three", page: 1, line: 3, speaker: "WITNESS", text: "I left the loading dock." },
  ],
};

const alarm: SourceSpan = {
  pageStart: 1,
  lineStart: 2,
  pageEnd: 1,
  lineEnd: 2,
  speaker: "WITNESS",
  quote: "I heard the alarm.",
};

const finding: EvidenceFinding = {
  id: "alarm-finding",
  claim: "The witness reports hearing the alarm.",
  kind: "testimony",
  evidence: [{ relation: "supports", span: alarm }],
  reviewStatus: "needs-review",
};

describe("inspection: citation integrity", () => {
  it("returns the minimal source range, without unrelated preceding lines", () => {
    expect(resolveQuote(source, alarm.quote)).toEqual({
      status: "source-resolved",
      span: alarm,
    });
  });

  it("rejects a padded citation that falsely covers an unrelated preceding line", () => {
    expect(verifySourceSpan(source, { ...alarm, lineStart: 1 }).status).toBe("not-found");
  });

  it("does not splice testimony across missing line coordinates", () => {
    const gapped = {
      ...source,
      lines: [source.lines[0]!, { ...source.lines[1]!, line: 3 }],
    };
    expect(resolveQuote(gapped, "Unrelated background. I heard the alarm.").status).toBe(
      "not-found",
    );
  });

  it("recognizes Unicode word boundaries and does not quote half a surrogate pair", () => {
    const unicode = {
      ...source,
      lines: [{ ...source.lines[0]!, text: "𐐀alarm a\u0301larm Dockyard" }],
    };
    expect(resolveQuote(unicode, "alarm").status).toBe("not-found");
    expect(resolveQuote(unicode, "larm").status).toBe("not-found");
    expect(resolveQuote(unicode, "Dock").status).toBe("not-found");
    expect(resolveQuote(unicode, "\ud801").status).toBe("not-found");
    expect(resolveQuote(unicode, "𐐀alarm").status).toBe("source-resolved");
  });

  it("keeps repeated occurrences on a single line ambiguous even with page/line coordinates", () => {
    const repeated = { ...source, lines: [{ ...source.lines[1]!, text: "Alarm. Alarm." }] };
    const span = { ...alarm, quote: "Alarm." };
    expect(resolveQuote(repeated, span.quote).status).toBe("ambiguous");
    expect(verifySourceSpan(repeated, span).status).toBe("ambiguous");
  });

  it.each([
    { lines: [{ ...source.lines[0]!, speaker: "Q" }, source.lines[1]!] },
    { lines: [source.lines[0]!, { ...source.lines[1]!, page: 2, line: 1 }] },
  ])("does not join across speaker changes or unverified page boundaries %#", ({ lines }) => {
    expect(resolveQuote({ ...source, lines }, "Unrelated background. I heard the alarm.").status)
      .toBe("not-found");
  });

  it("handles a long same-speaker block without fabricating matches or broadening citations", () => {
    const lines = Array.from({ length: 1_000 }, (_, index) => ({
      id: `line-${index}`, page: 1, line: index + 1, speaker: "WITNESS",
      text: `Source line ${index + 1}: no additional facts recorded.`,
    }));
    const document = { ...source, lines };
    expect(resolveQuote(document, "Source line 1000: no additional facts recorded.")).toMatchObject({
      status: "source-resolved", span: { lineStart: 1_000, lineEnd: 1_000 },
    });
    expect(resolveQuote(document, "A sentence absent from the source.").status).toBe("not-found");
  });
});

describe("inspection: findings and coverage", () => {
  it("does not count a rejected finding as represented evidence", () => {
    const ledger = buildCoverageLedger(source, [{ ...finding, reviewStatus: "rejected" }], []);
    expect(ledger.representedLineCount).toBe(0);
  });

  it("does not count structurally invalid findings as coverage", () => {
    const ledger = buildCoverageLedger(source, [{ ...finding, claim: " " }], []);
    expect(ledger.representedLineCount).toBe(0);
  });

  it("does not treat two substrings of the same testimony as independent conflict evidence", () => {
    const overlapping: EvidenceFinding = {
      ...finding,
      kind: "potential-inconsistency",
      evidence: [
        { relation: "supports", span: alarm },
        { relation: "challenges", span: { ...alarm, quote: "heard the alarm." } },
      ],
    };
    expect(validateFinding(source, overlapping).errors.length).toBeGreaterThan(0);
    expect(buildCoverageLedger(source, [overlapping], []).representedLineCount).toBe(0);
  });

  it("keeps source representation separate from human review", () => {
    const ledger = buildCoverageLedger(source, [finding], []);
    expect(ledger.items.find((item) => item.lineId === "two")).toMatchObject({
      status: "represented",
      reviewed: false,
    });
    expect(ledger.unreviewedLineCount).toBe(3);
  });

  it("includes supporting and contrary spans once each, preserving other unrepresented lines", () => {
    const conflict: EvidenceFinding = {
      ...finding, kind: "potential-inconsistency",
      evidence: [
        { relation: "supports", span: alarm },
        { relation: "challenges", span: { ...alarm, lineStart: 3, lineEnd: 3, quote: "I left the loading dock." } },
      ],
    };
    const ledger = buildCoverageLedger(source, [conflict, finding], ["one", "two"]);
    expect(ledger.representedLineCount).toBe(2);
    expect(ledger.reviewedUnrepresentedLineCount).toBe(1);
    expect(ledger.unreviewedLineCount).toBe(1);
  });
});

describe("inspection: untrusted input", () => {
  it.each([null, {}, { ...source, lines: [null] }, { ...source, synthetic: false }])(
    "fails closed for invalid transcript input %#",
    (input) => {
      expect(validateTranscriptDocument(input as TranscriptDocument).length).toBeGreaterThan(0);
    },
  );

  it.each([null, {}, { ...finding, evidence: [null] }, { ...finding, kind: "perjury" }])(
    "fails closed for invalid model finding input %#",
    (input) => {
      const result = validateFinding(source, input as EvidenceFinding);
      expect(result.errors.length).toBeGreaterThan(0);
    },
  );

  it("rejects malformed documents even when there are no findings to verify", () => {
    const invalid = { ...source, lines: [source.lines[0]!, source.lines[0]!] };
    expect(() => buildCoverageLedger(invalid, [], [])).toThrow(/transcript/i);
  });

  it.each([
    { ...source, lines: Array.from({ length: INPUT_LIMITS.lines + 1 }, () => source.lines[0]!) },
    { ...source, lines: [{ ...source.lines[0]!, text: "x".repeat(INPUT_LIMITS.lineCharacters + 1) }] },
    { ...source, lines: [{ ...source.lines[0]!, page: Number.NaN }] },
    { ...source, lines: [{ ...source.lines[0]!, line: 1.1 }] },
    { ...source, lines: [{ ...source.lines[0]!, speaker: 42 }] },
    { ...source, lines: new Array(1) },
  ])("rejects oversized, sparse, or malformed transcript data %#", (input) => {
    expect(validateTranscriptDocument(input).length).toBeGreaterThan(0);
  });

  it.each([
    { ...finding, evidence: new Array(1) },
    { ...finding, evidence: [{ relation: "verdict", span: alarm }] },
    { ...finding, reviewStatus: "certified" },
    { ...finding, evidence: [{ relation: "supports", span: { ...alarm, quote: null } }] },
  ])("rejects unsupported finding JSON shapes %#", (input) => {
    expect(validateFinding(source, input).sourceIntegrity).toBe("unresolved");
    expect(buildCoverageLedger(source, [input], []).representedLineCount).toBe(0);
  });

  it("bounds one-shot review iterators instead of consuming unbounded input", () => {
    function* reviewIds() {
      for (let index = 0; index <= INPUT_LIMITS.lines; index += 1) yield "one";
    }
    expect(() => buildCoverageLedger(source, [], reviewIds())).toThrow(/limits/i);
  });

});
