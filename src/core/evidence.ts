import { verifySourceSpan } from "./quote-verifier";
import type {
  CoverageLedger,
  CoverageStatus,
  EvidenceFinding,
  FindingValidation,
  SourceSpan,
  TranscriptDocument,
} from "./types";

function spanKey(span: SourceSpan): string {
  return [
    span.pageStart,
    span.lineStart,
    span.pageEnd,
    span.lineEnd,
    span.speaker,
    span.quote,
  ].join(":");
}

export function validateFinding(
  document: TranscriptDocument,
  finding: EvidenceFinding,
): FindingValidation {
  const errors: string[] = [];

  if (!finding.claim.trim()) errors.push("Finding claim is empty");
  if (finding.evidence.length === 0) errors.push("Finding has no source evidence");

  for (const [index, link] of finding.evidence.entries()) {
    if (verifySourceSpan(document, link.span).status !== "source-resolved") {
      errors.push(`Evidence span ${index + 1} does not resolve uniquely`);
    }
  }

  if (finding.kind === "potential-inconsistency") {
    const distinctSpans = new Set(finding.evidence.map((link) => spanKey(link.span)));
    const hasSupport = finding.evidence.some((link) => link.relation === "supports");
    const hasChallenge = finding.evidence.some((link) => link.relation === "challenges");

    if (distinctSpans.size < 2) {
      errors.push("Potential inconsistency requires two distinct source spans");
    }
    if (!hasSupport || !hasChallenge) {
      errors.push("Potential inconsistency requires supporting and challenging spans");
    }
  }

  return {
    sourceIntegrity:
      finding.evidence.length === 0 ||
      errors.some((error) => error.startsWith("Evidence span"))
      ? "unresolved"
      : "source-resolved",
    requiresHumanReview: true,
    errors,
  };
}

export function buildCoverageLedger(
  document: TranscriptDocument,
  findings: EvidenceFinding[],
  reviewedLineIds: Iterable<string>,
): CoverageLedger {
  const reviewedInput = [...reviewedLineIds];
  const knownLineIds = new Set(document.lines.map((line) => line.id));
  const reviewed = new Set(reviewedInput.filter((id) => knownLineIds.has(id)));
  const unknownReviewedLineIds = [...new Set(reviewedInput)].filter(
    (id) => !knownLineIds.has(id),
  );
  const represented = new Set<string>();

  for (const finding of findings) {
    if (validateFinding(document, finding).sourceIntegrity !== "source-resolved") continue;

    for (const link of finding.evidence) {
      for (const line of document.lines) {
        const afterStart =
          line.page > link.span.pageStart ||
          (line.page === link.span.pageStart && line.line >= link.span.lineStart);
        const beforeEnd =
          line.page < link.span.pageEnd ||
          (line.page === link.span.pageEnd && line.line <= link.span.lineEnd);

        if (afterStart && beforeEnd) represented.add(line.id);
      }
    }
  }

  const items = document.lines.map((line) => {
    let status: CoverageStatus = "unreviewed";
    if (represented.has(line.id)) status = "represented";
    else if (reviewed.has(line.id)) status = "reviewed-unrepresented";

    return { lineId: line.id, page: line.page, line: line.line, status };
  });

  return {
    items,
    representedLineCount: items.filter((item) => item.status === "represented").length,
    reviewedUnrepresentedLineCount: items.filter(
      (item) => item.status === "reviewed-unrepresented",
    ).length,
    unreviewedLineCount: items.filter((item) => item.status === "unreviewed").length,
    unknownReviewedLineIds,
  };
}
