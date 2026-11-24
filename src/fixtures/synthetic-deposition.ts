import type { TranscriptDocument, TranscriptLine } from "../core/types";

const transcriptLines: Array<Omit<TranscriptLine, "id">> = [
  { page: 1, line: 1, speaker: "Q", text: "Please state your name and employer." },
  {
    page: 1,
    line: 2,
    speaker: "A",
    text: "My name is Jordan Lee. I am an operations director at Northstar Components.",
  },
  {
    page: 1,
    line: 3,
    speaker: "Q",
    text: "Did you enter the north loading dock before the 7:50 a.m. alarm on March 4, 2025?",
  },
  {
    page: 1,
    line: 4,
    speaker: "A",
    text: "No. I did not enter the north loading dock before the 7:50 a.m. alarm.",
  },
  {
    page: 1,
    line: 5,
    speaker: "Q",
    text: "Where were you at about 7:45 that morning?",
  },
  {
    page: 1,
    line: 6,
    speaker: "A",
    text: "I entered the north loading dock at 7:45 a.m., about five minutes before the alarm.",
  },
  {
    page: 1,
    line: 7,
    speaker: "Q",
    text: "Was Dana Park with you?",
  },
  {
    page: 1,
    line: 8,
    speaker: "A",
    text: "Yes. Dana Park, the maintenance supervisor, was with me at the north loading dock.",
  },
  {
    page: 1,
    line: 9,
    speaker: "Q",
    text: "Did you write down the inspection time?",
  },
  { page: 1, line: 10, speaker: "A", text: "No. I did not write down the inspection time." },
];

export const syntheticDeposition: TranscriptDocument = {
  id: "synthetic-loading-dock-deposition",
  title: "Synthetic Loading Dock Deposition",
  synthetic: true,
  lines: transcriptLines.map((line) => ({
    ...line,
    id: `p${line.page}-l${String(line.line).padStart(2, "0")}`,
  })),
};
