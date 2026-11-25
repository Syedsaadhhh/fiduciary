import type { EvidenceFinding, SourceSpan, TranscriptLine } from "./types";

// The MVP is a bounded synthetic fixture, not an arbitrary-document ingestion API.
export const INPUT_LIMITS = {
  lines: 2_000,
  lineCharacters: 8_192,
  transcriptCharacters: 1_000_000,
  findings: 200,
  evidenceLinks: 32,
  quoteCharacters: 8_192,
} as const;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function isNonemptyText(value: unknown, maxLength = 8_192): value is string {
  return typeof value === "string" && value.length <= maxLength &&
    value.trim().length > 0 && hasCompleteCodePoints(value);
}

function hasCompleteCodePoints(value: string): boolean {
  for (const character of value) {
    const codePoint = character.codePointAt(0) ?? 0;
    if (codePoint >= 0xd800 && codePoint <= 0xdfff) return false;
  }
  return true;
}

function isCoordinate(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

export function isTranscriptLine(value: unknown): value is TranscriptLine {
  if (!isRecord(value)) return false;
  return (
    isNonemptyText(value.id, 128) &&
    isCoordinate(value.page) &&
    isCoordinate(value.line) &&
    isNonemptyText(value.speaker, 128) &&
    isNonemptyText(value.text, INPUT_LIMITS.lineCharacters)
  );
}

export function isSourceSpan(value: unknown): value is SourceSpan {
  if (!isRecord(value)) return false;
  const coordinates = [value.pageStart, value.lineStart, value.pageEnd, value.lineEnd];
  return (
    coordinates.every(isCoordinate) &&
    isNonemptyText(value.speaker, 128) &&
    isNonemptyText(value.quote, INPUT_LIMITS.quoteCharacters)
  );
}

function isEvidenceLink(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    typeof value.relation === "string" &&
    ["supports", "challenges", "context"].includes(value.relation) &&
    isSourceSpan(value.span)
  );
}

export function isEvidenceFinding(value: unknown): value is EvidenceFinding {
  if (!isRecord(value)) return false;
  return (
    isNonemptyText(value.id, 128) &&
    isNonemptyText(value.claim) &&
    typeof value.kind === "string" &&
    ["testimony", "potential-inconsistency"].includes(value.kind) &&
    typeof value.reviewStatus === "string" &&
    ["needs-review", "accepted", "rejected"].includes(value.reviewStatus) &&
    Array.isArray(value.evidence) &&
    value.evidence.length <= INPUT_LIMITS.evidenceLinks &&
    Array.from(value.evidence).every(isEvidenceLink)
  );
}
