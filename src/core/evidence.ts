import { INPUT_LIMITS, isEvidenceFinding, isNonemptyText } from "./input-validation";
import { verifySourceSpan } from "./quote-verifier";
import { assertTranscriptDocument, validateTranscriptDocument } from "./transcript-validation";
import type {
  CoverageLedger, CoverageStatus, EvidenceFinding, FindingValidation,
  SourceSpan, TranscriptDocument, TranscriptLine,
} from "./types";

function comparePosition(pageA: number, lineA: number, pageB: number, lineB: number): number {
  return Math.sign(pageA - pageB) || Math.sign(lineA - lineB);
}

function spansOverlap(left: SourceSpan, right: SourceSpan): boolean {
  return comparePosition(left.pageStart, left.lineStart, right.pageEnd, right.lineEnd) <= 0 &&
    comparePosition(right.pageStart, right.lineStart, left.pageEnd, left.lineEnd) <= 0;
}

function validateInconsistency(finding: EvidenceFinding): string[] {
  if (finding.kind !== "potential-inconsistency") return [];
  const errors: string[] = [];
  const independentPair = finding.evidence.some((left, index) =>
    finding.evidence.slice(index + 1).some((right) => !spansOverlap(left.span, right.span)),
  );
  if (!independentPair) errors.push("Potential inconsistency requires two distinct source spans");
  const supports = finding.evidence.filter((link) => link.relation === "supports");
  const challenges = finding.evidence.filter((link) => link.relation === "challenges");
  if (supports.length === 0 || challenges.length === 0) {
    errors.push("Potential inconsistency requires supporting and challenging spans");
  } else if (!supports.some((left) => challenges.some((right) => !spansOverlap(left.span, right.span)))) {
    errors.push("Supporting and challenging spans must not overlap");
  }
  return errors;
}

export function validateFinding(document: TranscriptDocument, finding: unknown): FindingValidation {
  if (validateTranscriptDocument(document).length > 0 || !isEvidenceFinding(finding)) {
    return {
      sourceIntegrity: "unresolved", requiresHumanReview: true,
      errors: ["Invalid transcript or finding input"],
    };
  }
  const errors: string[] = [];
  let sourceResolved = finding.evidence.length > 0;
  if (!sourceResolved) errors.push("Finding has no source evidence");
  for (const [index, link] of finding.evidence.entries()) {
    if (verifySourceSpan(document, link.span).status !== "source-resolved") {
      sourceResolved = false;
      errors.push(`Evidence span ${index + 1} does not resolve uniquely`);
    }
  }
  errors.push(...validateInconsistency(finding));
  return {
    sourceIntegrity: sourceResolved ? "source-resolved" : "unresolved",
    requiresHumanReview: true, errors,
  };
}

function lineWithinSpan(line: TranscriptLine, span: SourceSpan): boolean {
  return comparePosition(line.page, line.line, span.pageStart, span.lineStart) >= 0 &&
    comparePosition(line.page, line.line, span.pageEnd, span.lineEnd) <= 0;
}

function representedLineIds(document: TranscriptDocument, findings: unknown[]): Set<string> {
  const represented = new Set<string>();
  for (const finding of findings) {
    if (!isEvidenceFinding(finding) || finding.reviewStatus === "rejected") continue;
    if (validateFinding(document, finding).errors.length > 0) continue;
    for (const link of finding.evidence) {
      for (const line of document.lines) {
        if (lineWithinSpan(line, link.span)) represented.add(line.id);
      }
    }
  }
  return represented;
}

function getCoverageStatus(represented: boolean, reviewed: boolean): CoverageStatus {
  if (represented) return "represented";
  return reviewed ? "reviewed-unrepresented" : "unreviewed";
}

function collectReviewedIds(ids: Iterable<string>): Set<string> {
  const result = new Set<string>();
  let count = 0;
  for (const id of ids) {
    count += 1;
    if (count > INPUT_LIMITS.lines || !isNonemptyText(id, 128)) {
      throw new Error("Review line ids exceed supported limits or contain invalid values");
    }
    result.add(id);
  }
  return result;
}

export function buildCoverageLedger(
  document: TranscriptDocument, findings: unknown[], reviewedLineIds: Iterable<string>,
): CoverageLedger {
  assertTranscriptDocument(document);
  if (!Array.isArray(findings) || findings.length > INPUT_LIMITS.findings) {
    throw new Error("Findings exceed supported limits or are not an array");
  }
  const reviewed = collectReviewedIds(reviewedLineIds);
  const known = new Set(document.lines.map((line) => line.id));
  const represented = representedLineIds(document, findings);
  const items = document.lines.map((line) => ({
    lineId: line.id, page: line.page, line: line.line,
    reviewed: reviewed.has(line.id),
    status: getCoverageStatus(represented.has(line.id), reviewed.has(line.id)),
  }));
  return {
    items,
    representedLineCount: represented.size,
    reviewedUnrepresentedLineCount: items.filter((item) => item.status === "reviewed-unrepresented").length,
    // Representation is not human review; these counts intentionally overlap.
    unreviewedLineCount: items.filter((item) => !item.reviewed).length,
    unknownReviewedLineIds: [...reviewed].filter((id) => !known.has(id)),
  };
}
