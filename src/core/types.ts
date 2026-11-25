export interface TranscriptLine {
  id: string;
  page: number;
  line: number;
  speaker: string;
  text: string;
}

export interface TranscriptDocument {
  id: string;
  title: string;
  synthetic: true;
  lines: TranscriptLine[];
}

export interface SourceSpan {
  pageStart: number;
  lineStart: number;
  pageEnd: number;
  lineEnd: number;
  speaker: string;
  quote: string;
}

export type EvidenceRelation = "supports" | "challenges" | "context";

export interface EvidenceLink {
  relation: EvidenceRelation;
  span: SourceSpan;
}

export interface EvidenceFinding {
  id: string;
  claim: string;
  kind: "testimony" | "potential-inconsistency";
  evidence: EvidenceLink[];
  reviewStatus: "needs-review" | "accepted" | "rejected";
}

export type QuoteResolution =
  | { status: "source-resolved"; span: SourceSpan }
  | { status: "not-found" }
  | { status: "ambiguous"; candidates: SourceSpan[] }
  | { status: "invalid-input" }
  | { status: "invalid-document"; errors: string[] };

export interface FindingValidation {
  sourceIntegrity: "source-resolved" | "unresolved";
  requiresHumanReview: true;
  errors: string[];
}

export type CoverageStatus =
  | "represented"
  | "reviewed-unrepresented"
  | "unreviewed";

export interface CoverageItem {
  lineId: string;
  page: number;
  line: number;
  status: CoverageStatus;
  reviewed: boolean;
}

export interface CoverageLedger {
  items: CoverageItem[];
  representedLineCount: number;
  reviewedUnrepresentedLineCount: number;
  unreviewedLineCount: number;
  unknownReviewedLineIds: string[];
}
