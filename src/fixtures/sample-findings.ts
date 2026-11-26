import type { EvidenceFinding, SourceSpan } from "../core/types";
import { syntheticDeposition } from "./synthetic-deposition";

function source(lineNumber: number): SourceSpan {
  const line = syntheticDeposition.lines.find((item) => item.line === lineNumber);
  if (!line) throw new Error("Sample finding references a missing source line");
  return {
    pageStart: line.page, lineStart: line.line, pageEnd: line.page,
    lineEnd: line.line, speaker: line.speaker, quote: line.text,
  };
}

// Deliberately authored fixture proposals, not model output or legal conclusions.
export const sampleFindings: EvidenceFinding[] = [
  {
    id: "entry-timing",
    claim: "The witness gives different accounts of entering the loading dock before the alarm.",
    kind: "potential-inconsistency",
    evidence: [
      { relation: "supports", span: source(4) },
      { relation: "challenges", span: source(6) },
    ],
    reviewStatus: "needs-review",
  },
  {
    id: "accompanying-person",
    claim: "The witness places Dana Park at the loading dock.",
    kind: "testimony",
    evidence: [{ relation: "supports", span: source(8) }],
    reviewStatus: "needs-review",
  },
  {
    id: "inspection-record",
    claim: "The witness says the inspection time was not written down.",
    kind: "testimony",
    evidence: [{ relation: "supports", span: source(10) }],
    reviewStatus: "needs-review",
  },
];

export const findingTitles: Record<string, string> = {
  "entry-timing": "When did the witness enter?",
  "accompanying-person": "Who was at the loading dock?",
  "inspection-record": "Was the inspection time recorded?",
};
