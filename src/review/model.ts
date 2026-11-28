import { buildCoverageLedger, validateFinding } from "../core/evidence";
import type { EvidenceFinding, TranscriptDocument } from "../core/types";
import { sampleFindings } from "../fixtures/sample-findings";
import { syntheticDeposition } from "../fixtures/synthetic-deposition";

export type Disposition = EvidenceFinding["reviewStatus"];
export interface ReviewState {
  dispositions: Record<string, Disposition>;
  reviewedLineIds: string[];
}
export type ReviewAction =
  | { type: "disposition"; id: string; status: Disposition }
  | { type: "toggle-line"; id: string }
  | { type: "reset" };

export const SESSION_KEY = "fiduciary-review-v1";

export function emptyReview(): ReviewState {
  return {
    dispositions: Object.fromEntries(sampleFindings.map((finding) => [finding.id, "needs-review"])),
    reviewedLineIds: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDisposition(value: unknown): value is Disposition {
  return value === "needs-review" || value === "accepted" || value === "rejected";
}

function validDispositions(value: unknown): value is Record<string, Disposition> {
  return isRecord(value) && Object.keys(value).length === sampleFindings.length &&
    sampleFindings.every((finding) => Object.hasOwn(value, finding.id) && isDisposition(value[finding.id]));
}

function validReviewedLines(value: unknown): value is string[] {
  return Array.isArray(value) && value.length <= syntheticDeposition.lines.length &&
    value.every((id: unknown) => typeof id === "string" && syntheticDeposition.lines.some((line) => line.id === id)) &&
    new Set(value).size === value.length;
}

export function restoreReview(serialized: string | null): { state: ReviewState; recovered: boolean } {
  if (serialized === null) return { state: emptyReview(), recovered: false };
  try {
    if (serialized.length > 4096) throw new Error("Oversized review state");
    const value: unknown = JSON.parse(serialized);
    if (!isRecord(value) || value.version !== 1 || value.documentId !== syntheticDeposition.id ||
      !validDispositions(value.dispositions) || !validReviewedLines(value.reviewedLineIds)) {
      throw new Error("Invalid review state");
    }
    return {
      state: { dispositions: { ...value.dispositions }, reviewedLineIds: [...value.reviewedLineIds] },
      recovered: false,
    };
  } catch {
    return { state: emptyReview(), recovered: true };
  }
}

export function serializeReview(state: ReviewState): string {
  return JSON.stringify({
    version: 1, documentId: syntheticDeposition.id,
    dispositions: state.dispositions, reviewedLineIds: state.reviewedLineIds,
  });
}

export function reviewReducer(state: ReviewState, action: ReviewAction, proposals: EvidenceFinding[] = sampleFindings): ReviewState {
  if (action.type === "reset") return emptyReview();
  if (action.type === "toggle-line") {
    if (!syntheticDeposition.lines.some((line) => line.id === action.id)) return state;
    const ids = new Set(state.reviewedLineIds);
    if (ids.has(action.id)) ids.delete(action.id);
    else ids.add(action.id);
    return { ...state, reviewedLineIds: [...ids] };
  }
  const proposal = proposals.find((finding) => finding.id === action.id);
  if (!proposal || !isDisposition(action.status)) return state;
  if (action.status === "accepted" && validateFinding(syntheticDeposition, proposal).errors.length > 0) return state;
  return { ...state, dispositions: { ...state.dispositions, [action.id]: action.status } };
}

export function prepareFindings(document: TranscriptDocument, proposals: EvidenceFinding[], state: ReviewState) {
  return proposals.map((proposal) => {
    const finding = { ...proposal, reviewStatus: state.dispositions[proposal.id] ?? "needs-review" };
    const validation = validateFinding(document, finding);
    return { finding, validation, usable: validation.errors.length === 0 && validation.sourceIntegrity === "source-resolved" };
  });
}

export function deriveReview(state: ReviewState, proposals: EvidenceFinding[] = sampleFindings) {
  const findings = prepareFindings(syntheticDeposition, proposals, state);
  const coverage = buildCoverageLedger(syntheticDeposition, findings.map((item) => item.finding), state.reviewedLineIds);
  return { findings, coverage };
}

export function exportReview(state: ReviewState, proposals: EvidenceFinding[] = sampleFindings): string {
  const { findings, coverage } = deriveReview(state, proposals);
  return JSON.stringify({
    format: "fiduciary-review-snapshot", version: 1,
    documentId: syntheticDeposition.id, synthetic: true, proposalOrigin: proposals === sampleFindings ? "hand-authored" : "firebase-ai-logic",
    findings: findings.map(({ finding, usable }) => ({ id: finding.id, disposition: finding.reviewStatus, sourceMatched: usable })),
    sourceReview: coverage.items.map((item) => ({ lineId: item.lineId, reviewed: item.reviewed, cited: item.status === "represented" })),
    inferencePerformed: proposals !== sampleFindings,
    limitations: ["Review snapshot, not a privacy or inference receipt.", "Source matching does not establish claim entailment, truth or legal contradiction."],
  }, null, 2);
}
