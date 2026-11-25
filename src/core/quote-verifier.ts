import { isNonemptyText, isSourceSpan, INPUT_LIMITS } from "./input-validation";
import { validateTranscriptDocument } from "./transcript-validation";
import type { QuoteResolution, SourceSpan, TranscriptDocument, TranscriptLine } from "./types";

interface IndexedLine {
  line: TranscriptLine;
  start: number;
  end: number;
}

interface SourceBlock {
  text: string;
  lines: IndexedLine[];
}

function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/gu, " ");
}

function sameCoordinates(left: SourceSpan, right: SourceSpan): boolean {
  return (
    left.pageStart === right.pageStart && left.lineStart === right.lineStart &&
    left.pageEnd === right.pageEnd && left.lineEnd === right.lineEnd &&
    left.speaker === right.speaker
  );
}

function canJoin(previous: TranscriptLine | undefined, next: TranscriptLine): boolean {
  // No inferred page boundaries or missing source lines: fail closed across either.
  return previous !== undefined && previous.speaker === next.speaker &&
    previous.page === next.page && previous.line + 1 === next.line;
}

function indexSource(document: TranscriptDocument): SourceBlock[] {
  const blocks: SourceBlock[] = [];
  let previous: TranscriptLine | undefined;
  let block: SourceBlock = { text: "", lines: [] };

  for (const line of document.lines) {
    if (!canJoin(previous, line)) {
      block = { text: "", lines: [] };
      blocks.push(block);
    }
    const start = block.text.length + (block.text ? 1 : 0);
    const text = normalizeWhitespace(line.text);
    block.text += `${block.text ? " " : ""}${text}`;
    block.lines.push({ line, start, end: start + text.length });
    previous = line;
  }
  return blocks;
}

function isWordCharacter(character: string): boolean {
  return /[\p{L}\p{N}\p{M}_]/u.test(character);
}

function hasWordBoundaries(text: string, quote: string, start: number): boolean {
  const characters = Array.from(quote);
  const before = Array.from(text.slice(Math.max(0, start - 2), start)).at(-1) ?? "";
  const afterCodePoint = text.codePointAt(start + quote.length);
  const after = afterCodePoint === undefined ? "" : String.fromCodePoint(afterCodePoint);
  return !(isWordCharacter(characters[0] ?? "") && isWordCharacter(before)) &&
    !(isWordCharacter(characters.at(-1) ?? "") && isWordCharacter(after));
}

function findMatches(block: SourceBlock, quote: string): SourceSpan[] {
  const matches: SourceSpan[] = [];
  let offset = block.text.indexOf(quote);
  while (offset >= 0) {
    if (hasWordBoundaries(block.text, quote, offset)) {
      const first = block.lines.find((item) => item.start <= offset && offset < item.end);
      const lastOffset = offset + quote.length - 1;
      const last = block.lines.find((item) => item.start <= lastOffset && lastOffset < item.end);
      if (first && last) {
        matches.push({
          pageStart: first.line.page, lineStart: first.line.line,
          pageEnd: last.line.page, lineEnd: last.line.line,
          speaker: first.line.speaker, quote,
        });
      }
    }
    offset = block.text.indexOf(quote, offset + 1);
  }
  return matches;
}

function resolutionFor(matches: SourceSpan[]): QuoteResolution {
  const [span] = matches;
  if (!span) return { status: "not-found" };
  if (matches.length > 1) return { status: "ambiguous", candidates: matches };
  return { status: "source-resolved", span };
}

export function resolveQuote(
  document: TranscriptDocument,
  quote: string,
  expected?: Omit<SourceSpan, "quote">,
): QuoteResolution {
  const errors = validateTranscriptDocument(document);
  if (errors.length > 0) return { status: "invalid-document", errors };
  if (!isNonemptyText(quote, INPUT_LIMITS.quoteCharacters)) return { status: "not-found" };
  if (expected !== undefined && !isSourceSpan({ ...expected, quote })) {
    return { status: "invalid-input" };
  }

  const normalized = normalizeWhitespace(quote);
  const matches = indexSource(document).flatMap((block) => findMatches(block, normalized));
  const candidates = expected === undefined ? matches :
    matches.filter((candidate) => sameCoordinates(candidate, { ...expected, quote }));
  return resolutionFor(candidates);
}

export function verifySourceSpan(document: TranscriptDocument, span: SourceSpan): QuoteResolution {
  if (!isSourceSpan(span)) return { status: "invalid-input" };
  return resolveQuote(document, span.quote, span);
}
