import type { TranscriptDocument } from "./types";
import { INPUT_LIMITS, isNonemptyText, isRecord, isTranscriptLine } from "./input-validation";

export function validateTranscriptDocument(document: unknown): string[] {
  if (!isRecord(document)) return ["Transcript must be an object"];
  if (!isNonemptyText(document.id, 128) || !isNonemptyText(document.title)) {
    return ["Transcript must have a nonempty id and title within size limits"];
  }
  if (document.synthetic !== true) return ["Only synthetic transcripts are supported"];
  if (!Array.isArray(document.lines)) return ["Transcript lines must be an array"];
  if (document.lines.length === 0 || document.lines.length > INPUT_LIMITS.lines) {
    return ["Transcript line count is outside supported limits"];
  }
  const lines: unknown[] = Array.from(document.lines);
  if (!lines.every(isTranscriptLine)) {
    return ["Transcript contains malformed or oversized lines"];
  }
  if (lines.reduce((count, line) => count + line.text.length, 0) > INPUT_LIMITS.transcriptCharacters) {
    return ["Transcript exceeds the supported character limit"];
  }
  return validateSourceOrder(lines);
}

function validateSourceOrder(lines: TranscriptDocument["lines"]): string[] {
  const errors: string[] = [];
  const lineIds = new Set<string>();
  const coordinates = new Set<string>();
  let previousPage = 0;
  let previousLine = 0;

  for (const [index, line] of lines.entries()) {
    // Error strings contain positions only; never echo private input values into logs.
    if (lineIds.has(line.id)) errors.push(`Duplicate line id at input position ${index + 1}`);
    lineIds.add(line.id);
    const coordinate = `${line.page}:${line.line}`;
    if (coordinates.has(coordinate)) errors.push(`Duplicate source coordinate: ${coordinate}`);
    coordinates.add(coordinate);

    if (line.page < previousPage || (line.page === previousPage && line.line <= previousLine)) {
      errors.push(`Line at input position ${index + 1} is out of source order`);
    }
    previousPage = line.page;
    previousLine = line.line;
  }

  return errors;
}

export function assertTranscriptDocument(document: unknown): asserts document is TranscriptDocument {
  if (validateTranscriptDocument(document).length > 0) {
    throw new Error("Invalid transcript: source validation failed");
  }
}
