import { isNonemptyText, isRecord, isSourceSpan } from "../core/input-validation";
import { verifySourceSpan } from "../core/quote-verifier";
import type { QuoteResolution } from "../core/types";
import { syntheticDeposition } from "../fixtures/synthetic-deposition";

interface VaultEntry { value: string; placeholder: string; category: string }
export interface ReplacementSummary { placeholder: string; category: string; occurrences: number }
export interface PayloadPreview {
  text: string;
  revision: number;
  sha256: string;
  bytes: number;
  issues: string[];
  changes: ReplacementSummary[];
  approvedLocally: boolean;
  cloudAllowed: false;
  method: "deterministic-fixture-policy";
}

const MAX_PAYLOAD_CHARACTERS = 20_000;

// Curated for the bundled fictional fixture only. This is not entity detection.
function fixtureVault(): VaultEntry[] {
  return [
    { value: "Northstar Components", placeholder: "[ORGANIZATION_1]", category: "Organization" },
    { value: "maintenance supervisor", placeholder: "[ROLE_2]", category: "Role" },
    { value: "operations director", placeholder: "[ROLE_1]", category: "Role" },
    { value: "north loading dock", placeholder: "[LOCATION_1]", category: "Location" },
    { value: "March 4, 2025", placeholder: "[DATE_1]", category: "Date" },
    { value: "Jordan Lee", placeholder: "[PERSON_1]", category: "Person" },
    { value: "Dana Park", placeholder: "[PERSON_2]", category: "Person" },
    { value: "7:50 a.m.", placeholder: "[TIME_1]", category: "Time" },
    { value: "7:45 a.m.", placeholder: "[TIME_2]", category: "Time" },
    { value: "7:45", placeholder: "[TIME_2_SHORT]", category: "Time" },
  ].sort((left, right) => right.value.length - left.value.length);
}

const contextVault: VaultEntry[] = [
  { value: "five minutes", placeholder: "[INTERVAL_1]", category: "Interval" },
  { value: "inspection time", placeholder: "[ACTIVITY_1]", category: "Activity" },
  { value: "alarm", placeholder: "[EVENT_1]", category: "Event" },
];

function fixtureLines(vault: readonly VaultEntry[]) {
  return syntheticDeposition.lines.map(({ page, line, speaker, text }) => {
    let sanitized = text;
    for (const entry of vault) sanitized = sanitized.replaceAll(entry.value, entry.placeholder);
    return { page, line, speaker, text: sanitized };
  });
}

export interface ApprovedFixturePayload {
  readonly text: string;
  readonly revision: number;
  readonly sha256: string;
  readonly bytes: number;
}

function normalizedWords(text: string): string {
  return ` ${text.normalize("NFKC").toLocaleLowerCase("en").replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
}

function hasExpectedKeys(value: Record<string, unknown>, keys: string[]): boolean {
  return Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

function validLine(value: unknown, index: number): boolean {
  const source = syntheticDeposition.lines[index];
  return !!source && isRecord(value) && hasExpectedKeys(value, ["page", "line", "speaker", "text"]) &&
    value.page === source.page && value.line === source.line && value.speaker === source.speaker && isNonemptyText(value.text);
}

function decodedPayloadText(text: string): string[] | null {
  try {
    const value: unknown = JSON.parse(text);
    if (!isRecord(value) || !hasExpectedKeys(value, ["document", "lines"]) || value.document !== "synthetic-sample" ||
      !Array.isArray(value.lines) || value.lines.length !== syntheticDeposition.lines.length || !value.lines.every(validLine)) return null;
    return value.lines.map((line: { text: string }) => line.text);
  } catch { return null; }
}

export function checkFixturePayload(text: unknown): string[] {
  if (!isNonemptyText(text, MAX_PAYLOAD_CHARACTERS)) return ["Payload must be nonempty, well-formed text within the sample limit."];
  const issues: string[] = [];
  const decoded = decodedPayloadText(text);
  // Scan decoded JSON too: Unicode escape sequences must not bypass the policy.
  const scanText = `${text}\n${decoded?.join("\n") ?? ""}`;
  // Reject hidden format/control characters instead of silently normalizing them away.
  if (/[\p{Cf}\p{Cc}]/u.test(scanText.replaceAll("\n", "").replaceAll("\r", "").replaceAll("\t", ""))) {
    issues.push("Hidden formatting or unsupported control characters remain.");
  }
  const normalized = normalizedWords(scanText);
  const protectedTerms = [...fixtureVault().map((entry) => entry.value), "Jordan", "Lee", "Dana", "Park", "Northstar", "7:50"];
  if (protectedTerms.some((term) => normalized.includes(normalizedWords(term)))) issues.push("A protected fixture identifier or contextual term remains.");
  if (scanText.includes("@")) issues.push("Email-like text is not permitted by this fixture policy.");
  if (!decoded) issues.push("Payload must preserve exactly the sample document, source coordinates, speakers and line fields.");
  return issues;
}

async function sha256(text: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** In-memory fixture draft. It grants no network access itself; the live gate rechecks its exact approval. */
export class LocalPayloadDraft {
  readonly #vault = fixtureVault();
  readonly #changes: ReplacementSummary[];
  #text: string;
  #revision = 1;
  #lastPreview: PayloadPreview | null = null;
  #approvedRevision: number | null = null;
  #generalized = false;

  constructor() {
    const counts = new Map<string, number>();
    const lines = syntheticDeposition.lines.map(({ page, line, speaker, text }) => {
      let sanitized = text;
      for (const entry of this.#vault) {
        const occurrences = sanitized.split(entry.value).length - 1;
        counts.set(entry.placeholder, (counts.get(entry.placeholder) ?? 0) + occurrences);
        sanitized = sanitized.replaceAll(entry.value, entry.placeholder);
      }
      return { page, line, speaker, text: sanitized };
    });
    this.#text = JSON.stringify({ document: "synthetic-sample", lines }, null, 2);
    this.#changes = this.#vault.map(({ placeholder, category }) => ({ placeholder, category, occurrences: counts.get(placeholder) ?? 0 }));
  }

  edit(text: string): void {
    if (typeof text !== "string" || text.length > MAX_PAYLOAD_CHARACTERS) throw new Error("Payload exceeds the fixture editing limit.");
    this.#text = text;
    this.#revision += 1;
    this.#lastPreview = null;
    this.#approvedRevision = null;
  }

  async preview(): Promise<PayloadPreview> {
    const text = this.#text;
    const revision = this.#revision;
    const hash = await sha256(text);
    if (revision !== this.#revision) throw new Error("The draft changed while checks were running. Check the new text again.");
    const result: PayloadPreview = {
      text, revision, sha256: hash, bytes: new TextEncoder().encode(text).byteLength,
      issues: checkFixturePayload(text), changes: structuredClone(this.#changes),
      approvedLocally: this.#approvedRevision === revision, cloudAllowed: false,
      method: "deterministic-fixture-policy",
    };
    this.#lastPreview = structuredClone(result);
    return result;
  }

  approve(hash: string, revision: number): void {
    const preview = this.#lastPreview;
    if (!preview || preview.sha256 !== hash || preview.revision !== revision || revision !== this.#revision || preview.issues.length > 0) {
      throw new Error("Approval requires a current, checked payload with no fixture-policy issues.");
    }
    this.#approvedRevision = revision;
  }

  /** The live route accepts only our exact fictional fixture, never arbitrary edited testimony. */
  async approvedFixturePayload(): Promise<ApprovedFixturePayload> {
    const preview = await this.preview();
    if (!preview.approvedLocally || preview.issues.length > 0) throw new Error("Approve the current checked payload before inference.");
    const decoded = JSON.parse(preview.text) as { lines: unknown[] };
    const allowed = fixtureLines(this.#vault);
    if (JSON.stringify(decoded.lines) !== JSON.stringify(allowed)) {
      throw new Error("Live inference accepts only the bundled sanitized fictional sample. Restore the sample before sending.");
    }
    return Object.freeze({ text: preview.text, revision: preview.revision, sha256: preview.sha256, bytes: preview.bytes });
  }

  isCurrent(payload: ApprovedFixturePayload): boolean {
    return this.#revision === payload.revision && this.#approvedRevision === payload.revision && this.#text === payload.text;
  }

  /** A single additional, local transformation. New bytes always require new approval. */
  generalizeFixture(): void {
    if (this.#generalized) throw new Error("The sample allows only one generalization retry.");
    this.#generalized = true;
    this.#vault.push(...contextVault);
    this.edit(JSON.stringify({ document: "synthetic-sample", lines: fixtureLines(this.#vault) }, null, 2));
  }

  restoreText(text: string): string {
    let restored = text;
    for (const entry of [...this.#vault].reverse()) restored = restored.replaceAll(entry.placeholder, entry.value);
    return restored;
  }

  restoreSpan(span: unknown): QuoteResolution {
    if (!isSourceSpan(span)) return { status: "invalid-input" };
    const quote = this.restoreText(span.quote);
    // Model coordinates and restored wording must still pass the existing exact verifier.
    return verifySourceSpan(syntheticDeposition, { ...span, quote });
  }
}
