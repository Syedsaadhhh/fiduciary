import { describe, expect, it } from "vitest";
import { syntheticDeposition } from "../fixtures/synthetic-deposition";
import { checkFixturePayload, LocalPayloadDraft } from "./local-payload";

function changeLine(text: string, replacement: string) {
  const value = JSON.parse(text) as { lines: Array<{ text: string }> };
  value.lines[1]!.text = replacement;
  return JSON.stringify(value);
}

describe("local-only fixture payload", () => {
  it("prepares a bounded preview with real byte count, exact hash and no seeded terms", async () => {
    const preview = await new LocalPayloadDraft().preview();
    expect(preview.issues).toEqual([]);
    expect(preview.cloudAllowed).toBe(false);
    expect(preview.method).toBe("deterministic-fixture-policy");
    expect(preview.text).not.toMatch(/Jordan|Lee|Dana|Park|Northstar|north loading dock|7:50|7:45|March 4/);
    expect(preview.bytes).toBe(new TextEncoder().encode(preview.text).byteLength);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(preview.text));
    expect(preview.sha256).toBe([...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join(""));
    expect(preview.changes.find((item) => item.placeholder === "[PERSON_2]")?.occurrences).toBe(2);
    expect(JSON.stringify(preview.changes)).not.toContain("Dana Park");
  });

  it("requires a checked preview and binds local approval to exact hash and revision", async () => {
    const draft = new LocalPayloadDraft();
    expect(() => draft.approve("forged", 1)).toThrow(/current/);
    const preview = await draft.preview();
    expect(() => draft.approve("forged", preview.revision)).toThrow(/current/);
    expect(() => draft.approve(preview.sha256, 100)).toThrow(/current/);
    draft.approve(preview.sha256, preview.revision);
    expect((await draft.preview()).approvedLocally).toBe(true);
    expect((await draft.preview()).cloudAllowed).toBe(false);
    draft.edit(preview.text + "\n");
    expect(() => draft.approve(preview.sha256, preview.revision)).toThrow(/current/);
    const edited = await draft.preview();
    expect(edited.approvedLocally).toBe(false);
    expect(edited.sha256).not.toBe(preview.sha256);
  });

  it("does not let mutated preview objects alter trusted checks or changes", async () => {
    const draft = new LocalPayloadDraft();
    const safe = await draft.preview();
    draft.edit(changeLine(safe.text, "Jordan Lee"));
    const unsafe = await draft.preview();
    unsafe.issues.length = 0;
    unsafe.changes[0]!.occurrences = 999;
    expect(() => draft.approve(unsafe.sha256, unsafe.revision)).toThrow(/current/);
    expect((await draft.preview()).changes[0]!.occurrences).not.toBe(999);
  });

  it.each(["Jordan Lee", "DANA PARK", "Ｎｏｒｔｈｓｔａｒ", "Jordan-Lee", "7:50 a.m."])("blocks a seeded identifier despite formatting: %s", async (term) => {
    const preview = await new LocalPayloadDraft().preview();
    expect(checkFixturePayload(changeLine(preview.text, term))).toContain("A protected fixture identifier or contextual term remains.");
  });

  it.each([null, "", "\ud800", "x".repeat(20_001)])("blocks malformed or oversized runtime input", (value) => {
    expect(checkFixturePayload(value)).toEqual(["Payload must be nonempty, well-formed text within the sample limit."]);
  });

  it("blocks hidden characters, contacts, changed coordinates, extra fields and invalid JSON", async () => {
    const preview = await new LocalPayloadDraft().preview();
    expect(checkFixturePayload(changeLine(preview.text, "Jor\u200bdan"))).toContain("Hidden formatting or unsupported control characters remain.");
    expect(checkFixturePayload(changeLine(preview.text, "person@example.test"))).toContain("Email-like text is not permitted by this fixture policy.");
    const value = JSON.parse(preview.text) as { lines: Array<Record<string, unknown>> };
    value.lines[0]!.line = 100;
    expect(checkFixturePayload(JSON.stringify(value))).not.toEqual([]);
    value.lines[0]!.line = 1;
    value.lines[0]!.privateText = "unrecognized secret";
    expect(checkFixturePayload(JSON.stringify(value))).not.toEqual([]);
    expect(checkFixturePayload("not json")).not.toEqual([]);
    const draft = new LocalPayloadDraft();
    expect(() => draft.edit("x".repeat(20_001))).toThrow(/limit/);
  });

  it("scans decoded JSON escapes and rejects decoded malformed Unicode", async () => {
    const preview = await new LocalPayloadDraft().preview();
    const identifier = changeLine(preview.text, "Jordan Lee").replaceAll("Jordan Lee", "\\u004aordan \\u004cee");
    expect(checkFixturePayload(identifier)).toContain("A protected fixture identifier or contextual term remains.");
    const hidden = changeLine(preview.text, "test").replaceAll('"test"', '"te\\u200bst"');
    expect(checkFixturePayload(hidden)).toContain("Hidden formatting or unsupported control characters remain.");
    const malformed = changeLine(preview.text, "test").replaceAll('"test"', '"\\ud800"');
    expect(checkFixturePayload(malformed)).not.toEqual([]);
  });

  it("rejects asynchronous preview completion after an intervening edit", async () => {
    const draft = new LocalPayloadDraft();
    const pending = draft.preview();
    draft.edit("changed");
    await expect(pending).rejects.toThrow(/changed/);
  });

  it("restores masked wording locally then verifies exact original coordinates", async () => {
    const draft = new LocalPayloadDraft();
    const preview = await draft.preview();
    const payload = JSON.parse(preview.text) as { lines: Array<{ text: string }> };
    for (const line of syntheticDeposition.lines) {
      const span = { pageStart: 1, pageEnd: 1, lineStart: line.line, lineEnd: line.line, speaker: line.speaker, quote: payload.lines[line.line - 1]!.text };
      expect(draft.restoreSpan(span)).toMatchObject({ status: "source-resolved", span: { quote: line.text } });
    }
    expect(draft.restoreSpan(null)).toEqual({ status: "invalid-input" });
    expect(draft.restoreSpan({ pageStart: 1, pageEnd: 1, lineStart: 1, lineEnd: 1, speaker: "A", quote: "[UNKNOWN_1]" }).status).not.toBe("source-resolved");
  });
});
