import { describe, expect, it } from "vitest";
import { resolveQuote, verifySourceSpan } from "./quote-verifier";
import { syntheticDeposition } from "../fixtures/synthetic-deposition";

describe("resolveQuote", () => {
  it("resolves exact testimony to page, line, and speaker", () => {
    const result = resolveQuote(
      syntheticDeposition,
      "I did not enter the north loading dock before the 7:50 a.m. alarm.",
    );

    expect(result).toEqual({
      status: "source-resolved",
      span: {
        pageStart: 1,
        lineStart: 4,
        pageEnd: 1,
        lineEnd: 4,
        speaker: "A",
        quote: "I did not enter the north loading dock before the 7:50 a.m. alarm.",
      },
    });
  });

  it("normalizes line-break whitespace without changing words", () => {
    const document = {
      ...syntheticDeposition,
      lines: [
        { id: "p1-l01", page: 1, line: 1, speaker: "A", text: "I arrived at the north" },
        { id: "p1-l02", page: 1, line: 2, speaker: "A", text: "loading dock at 7:45 a.m." },
      ],
    };

    const result = resolveQuote(document, "I arrived at the north loading dock at 7:45 a.m.");

    expect(result.status).toBe("source-resolved");
    if (result.status === "source-resolved") {
      expect(result.span).toMatchObject({ pageStart: 1, lineStart: 1, pageEnd: 1, lineEnd: 2 });
    }
  });

  it("does not accept paraphrases as quotes", () => {
    expect(resolveQuote(syntheticDeposition, "The witness denied entering the dock.")).toEqual({
      status: "not-found",
    });
  });

  it("does not match a quote inside a larger word", () => {
    const document = {
      ...syntheticDeposition,
      lines: [{ id: "p1-l01", page: 1, line: 1, speaker: "A", text: "Dockyard inspection." }],
    };

    expect(resolveQuote(document, "dock")).toEqual({ status: "not-found" });
  });

  it("rejects duplicate transcript coordinates before resolving a quote", () => {
    const document = {
      ...syntheticDeposition,
      lines: [
        { id: "p1-l01", page: 1, line: 1, speaker: "A", text: "First." },
        { id: "p1-l02", page: 1, line: 1, speaker: "A", text: "Second." },
      ],
    };

    const result = resolveQuote(document, "First.");

    expect(result.status).toBe("invalid-document");
    if (result.status === "invalid-document") {
      expect(result.errors).toContain("Duplicate source coordinate: 1:1");
    }
  });

  it("reports repeated quotes as ambiguous unless coordinates disambiguate them", () => {
    const document = {
      ...syntheticDeposition,
      lines: [
        { id: "p1-l01", page: 1, line: 1, speaker: "A", text: "I heard the alarm." },
        { id: "p1-l02", page: 1, line: 2, speaker: "A", text: "I heard the alarm." },
      ],
    };

    expect(resolveQuote(document, "I heard the alarm.").status).toBe("ambiguous");
    expect(
      resolveQuote(document, "I heard the alarm.", {
        pageStart: 1,
        lineStart: 2,
        pageEnd: 1,
        lineEnd: 2,
        speaker: "A",
      }),
    ).toMatchObject({ status: "source-resolved", span: { lineStart: 2, lineEnd: 2 } });
  });

  it("rejects a source span when its speaker or coordinates are wrong", () => {
    const result = verifySourceSpan(syntheticDeposition, {
      pageStart: 1,
      lineStart: 4,
      pageEnd: 1,
      lineEnd: 4,
      speaker: "Q",
      quote: "I did not enter the north loading dock before the 7:50 a.m. alarm.",
    });

    expect(result).toEqual({ status: "not-found" });
  });
});
