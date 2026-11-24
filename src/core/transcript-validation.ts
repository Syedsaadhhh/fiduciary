import type { TranscriptDocument } from "./types";

export function validateTranscriptDocument(document: TranscriptDocument): string[] {
  const errors: string[] = [];

  if (!document.id.trim()) errors.push("Transcript id is empty");
  if (!document.title.trim()) errors.push("Transcript title is empty");
  if (document.lines.length === 0) errors.push("Transcript has no lines");

  const lineIds = new Set<string>();
  const coordinates = new Set<string>();
  let previousPage = 0;
  let previousLine = 0;

  for (const [index, line] of document.lines.entries()) {
    if (!line.id.trim()) errors.push(`Line ${index + 1} has an empty id`);
    if (lineIds.has(line.id)) errors.push(`Duplicate line id: ${line.id}`);
    lineIds.add(line.id);

    if (!Number.isInteger(line.page) || line.page < 1) {
      errors.push(`Line ${line.id} has an invalid page number`);
    }
    if (!Number.isInteger(line.line) || line.line < 1) {
      errors.push(`Line ${line.id} has an invalid line number`);
    }

    const coordinate = `${line.page}:${line.line}`;
    if (coordinates.has(coordinate)) errors.push(`Duplicate source coordinate: ${coordinate}`);
    coordinates.add(coordinate);

    if (line.page < previousPage || (line.page === previousPage && line.line <= previousLine)) {
      errors.push(`Line ${line.id} is out of source order`);
    }
    previousPage = line.page;
    previousLine = line.line;

    if (!line.speaker.trim()) errors.push(`Line ${line.id} has no speaker`);
    if (!line.text.trim()) errors.push(`Line ${line.id} has no text`);
  }

  return errors;
}
