import type {
  QuoteResolution,
  SourceSpan,
  TranscriptDocument,
  TranscriptLine,
} from "./types";
import { validateTranscriptDocument } from "./transcript-validation";

function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function sameCoordinates(left: SourceSpan, right: SourceSpan): boolean {
  return (
    left.pageStart === right.pageStart &&
    left.lineStart === right.lineStart &&
    left.pageEnd === right.pageEnd &&
    left.lineEnd === right.lineEnd &&
    left.speaker === right.speaker
  );
}

function includesExactPhrase(source: string, quote: string): boolean {
  const isWordCharacter = (character: string | undefined): boolean =>
    character !== undefined && /[\p{L}\p{N}_]/u.test(character);

  let index = source.indexOf(quote);
  while (index >= 0) {
    const before = source[index - 1];
    const after = source[index + quote.length];
    const quoteStartsWithWordCharacter = isWordCharacter(quote[0]);
    const quoteEndsWithWordCharacter = isWordCharacter(quote.at(-1));
    const startsInsideWord = quoteStartsWithWordCharacter && isWordCharacter(before);
    const endsInsideWord = quoteEndsWithWordCharacter && isWordCharacter(after);

    if (!startsInsideWord && !endsInsideWord) return true;
    index = source.indexOf(quote, index + 1);
  }

  return false;
}

function spanFor(lines: TranscriptLine[], quote: string): SourceSpan {
  const first = lines[0];
  const last = lines.at(-1);

  if (!first || !last) {
    throw new Error("Cannot build a source span from an empty line range");
  }

  return {
    pageStart: first.page,
    lineStart: first.line,
    pageEnd: last.page,
    lineEnd: last.line,
    speaker: first.speaker,
    quote,
  };
}

export function resolveQuote(
  document: TranscriptDocument,
  quote: string,
  expected?: Pick<SourceSpan, "pageStart" | "lineStart" | "pageEnd" | "lineEnd" | "speaker">,
): QuoteResolution {
  const documentErrors = validateTranscriptDocument(document);
  if (documentErrors.length > 0) {
    return { status: "invalid-document", errors: documentErrors };
  }

  const normalizedQuote = normalizeWhitespace(quote);
  if (!normalizedQuote) return { status: "not-found" };

  const candidates: SourceSpan[] = [];

  for (let start = 0; start < document.lines.length; start += 1) {
    const first = document.lines[start];
    if (!first) continue;

    const range: TranscriptLine[] = [];

    for (let end = start; end < document.lines.length; end += 1) {
      const line = document.lines[end];
      if (!line || line.speaker !== first.speaker) break;
      range.push(line);

      // Line breaks are layout, so compare exact wording after whitespace normalization.
      const sourceText = normalizeWhitespace(range.map((item) => item.text).join(" "));
      if (!includesExactPhrase(sourceText, normalizedQuote)) continue;

      candidates.push(spanFor(range, normalizedQuote));
      break;
    }
  }

  const uniqueCandidates = candidates.filter(
    (candidate, index) =>
      candidates.findIndex((other) => sameCoordinates(candidate, other)) === index,
  );

  if (expected) {
    const matching = uniqueCandidates.filter((candidate) =>
      sameCoordinates(candidate, { ...candidate, ...expected }),
    );
    if (matching.length === 1) {
      return { status: "source-resolved", span: matching[0]! };
    }
    return matching.length > 1
      ? { status: "ambiguous", candidates: matching }
      : { status: "not-found" };
  }

  if (uniqueCandidates.length === 1) {
    return { status: "source-resolved", span: uniqueCandidates[0]! };
  }
  if (uniqueCandidates.length > 1) {
    return { status: "ambiguous", candidates: uniqueCandidates };
  }
  return { status: "not-found" };
}

export function verifySourceSpan(
  document: TranscriptDocument,
  span: SourceSpan,
): QuoteResolution {
  return resolveQuote(document, span.quote, span);
}
