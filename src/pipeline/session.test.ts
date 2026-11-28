import { describe, expect, it, vi } from "vitest";
import { LocalPayloadDraft } from "../privacy/local-payload";
import { parseEvidence, parseProbe, type ModelResult, type PipelineTransport } from "./contracts";
import { FixturePipeline } from "./session";

const clearProbe = JSON.stringify({ identityCandidates: [], identifyingClues: [] });
const finding = { claim: "The witness did not record the inspection time.", kind: "testimony", evidence: [
  { relation: "supports", line: 10, quote: "No. I did not write down the inspection time." },
] };
const evidenceText = JSON.stringify({ findings: [finding] });
const result = (text: string, inferenceSource: ModelResult["inferenceSource"] = "in_cloud"): ModelResult => ({ text, inferenceSource, modelVersion: "test-model-1" });

async function approved() {
  const draft = new LocalPayloadDraft();
  const preview = await draft.preview();
  draft.approve(preview.sha256, preview.revision);
  return draft;
}

describe("approved fixture inference pipeline", () => {
  it("dispatches nothing without exact approval and rejects arbitrary edits even after local approval", async () => {
    const transport = vi.fn<PipelineTransport>();
    const draft = new LocalPayloadDraft();
    await expect(new FixturePipeline(draft, transport).run()).rejects.toThrow(/Approve/);
    const original = await draft.preview();
    const edited = JSON.parse(original.text) as { lines: Array<{ text: string }> };
    edited.lines[0]!.text = "an arbitrary private statement not caught by a name regex";
    draft.edit(JSON.stringify(edited));
    const preview = await draft.preview();
    draft.approve(preview.sha256, preview.revision);
    await expect(new FixturePipeline(draft, transport).run()).rejects.toThrow(/fictional sample/);
    expect(transport).not.toHaveBeenCalled();
  });

  it("sends only sanitized sample content, restores quotes locally, and produces metadata-only observations", async () => {
    const draft = await approved();
    const transport = vi.fn<PipelineTransport>().mockResolvedValueOnce(result(clearProbe)).mockResolvedValueOnce(result(evidenceText));
    const pipeline = new FixturePipeline(draft, transport);
    const outcome = await pipeline.run();
    expect(outcome.status).toBe("complete");
    if (outcome.status !== "complete") throw new Error("Expected complete");
    expect(outcome.findings[0]?.reviewStatus).toBe("needs-review");
    expect(transport.mock.calls.map(([stage]) => stage)).toEqual(["probe", "evidence"]);
    expect(transport.mock.calls.every(([, payload]) => !/Jordan|Lee|Dana|Park|Northstar|March 4|7:45|7:50/.test(payload))).toBe(true);
    const receipt = pipeline.receipt();
    expect(receipt).toMatchObject({ outcome: "complete", sourceMatchedFindings: 1, rawOnDeviceInferenceVerified: false });
    expect(receipt.requests.every((request) => request.status === "responded" && request.inferenceSource === "in_cloud" && request.requestSha256.length === 64)).toBe(true);
    expect(JSON.stringify(receipt)).not.toMatch(/Jordan|No\. I did not|identityCandidates|testimony|private-test/);
    receipt.requests.length = 0;
    expect(pipeline.receipt().requests).toHaveLength(2);
    await expect(pipeline.run()).rejects.toThrow(/finished/);
  });

  it("blocks synthesis on any probe concern and caps execution at two attempts", async () => {
    const draft = await approved();
    const transport = vi.fn<PipelineTransport>().mockResolvedValue(result(JSON.stringify({ identityCandidates: ["A specific identity"], identifyingClues: [] })));
    const pipeline = new FixturePipeline(draft, transport);
    expect(await pipeline.run()).toEqual({ status: "blocked", concerns: 1 });
    draft.generalizeFixture();
    await expect(pipeline.run()).rejects.toThrow(/Approve/);
    const preview = await draft.preview();
    draft.approve(preview.sha256, preview.revision);
    expect(await pipeline.run()).toEqual({ status: "blocked", concerns: 1 });
    await expect(pipeline.run()).rejects.toThrow(/finished/);
    expect(transport.mock.calls.map(([stage]) => stage)).toEqual(["probe", "probe"]);
    expect(() => draft.generalizeFixture()).toThrow(/one/);
    expect(pipeline.receipt().outcome).toBe("blocked");
  });

  it("invalidates authorization during the probe and never dispatches synthesis", async () => {
    const draft = await approved();
    const transport = vi.fn<PipelineTransport>().mockImplementation(() => {
      draft.edit("changed while pending");
      return Promise.resolve(result(clearProbe));
    });
    await expect(new FixturePipeline(draft, transport).run()).rejects.toThrow(/changed/);
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it("rechecks after an asynchronous hash or progress callback before dispatch", async () => {
    const draft = await approved();
    const transport = vi.fn<PipelineTransport>();
    await expect(new FixturePipeline(draft, transport).run(() => draft.edit("invalidated"))).rejects.toThrow(/changed/);
    expect(transport).not.toHaveBeenCalled();
  });

  it("rejects duplicate clicks, cancels pending work, and records uncertain egress", async () => {
    const draft = await approved();
    let release: ((value: ModelResult) => void) | undefined;
    let dispatched: (() => void) | undefined;
    const started = new Promise<void>((resolve) => { dispatched = resolve; });
    const transport = vi.fn<PipelineTransport>().mockImplementation(() => new Promise<ModelResult>((resolve) => { release = resolve; dispatched?.(); }));
    const pipeline = new FixturePipeline(draft, transport);
    const running = pipeline.run();
    await started;
    await expect(pipeline.run()).rejects.toThrow(/already/);
    pipeline.cancel();
    release?.(result(clearProbe));
    await expect(running).rejects.toThrow(/cancelled/);
    expect(pipeline.receipt().outcome).toBe("cancelled");
    expect(pipeline.receipt().requests).toHaveLength(1);
  });

  it.each(["not JSON", JSON.stringify({}), JSON.stringify({ identityCandidates: [], identifyingClues: [{ line: 999, quote: "missing" }] })])("fails closed on a malformed probe: %s", async (text) => {
    const transport = vi.fn<PipelineTransport>().mockResolvedValue(result(text));
    const pipeline = new FixturePipeline(await approved(), transport);
    await expect(pipeline.run()).rejects.toThrow();
    expect(transport).toHaveBeenCalledTimes(1);
    expect(pipeline.receipt().outcome).toBe("failed");
  });

  it("rejects a device-only adversary and records a transport failure without output content", async () => {
    const pipeline = new FixturePipeline(await approved(), vi.fn<PipelineTransport>().mockResolvedValue(result(clearProbe, "on_device")));
    await expect(pipeline.run()).rejects.toThrow(/cloud inference/);
    const failed = new FixturePipeline(await approved(), vi.fn<PipelineTransport>().mockRejectedValue(new Error("service down")));
    await expect(failed.run()).rejects.toThrow(/service down/);
    expect(failed.receipt().requests[0]?.status).toBe("failed");
  });
});

describe("untrusted model adapters", () => {
  it("verifies clues against approved text", async () => {
    const payload = (await new LocalPayloadDraft().preview()).text;
    expect(parseProbe(JSON.stringify({ identityCandidates: [], identifyingClues: [{ line: 10, quote: "inspection time" }] }), payload).identifyingClues).toHaveLength(1);
    expect(() => parseProbe("[]", payload)).toThrow();
    expect(() => parseProbe("x".repeat(40_001), payload)).toThrow();
    expect(() => parseProbe(JSON.stringify({ identityCandidates: [false], identifyingClues: [] }), payload)).toThrow();
  });

  it("restores placeholders and never accepts model-supplied human-review status", () => {
    const text = JSON.stringify({ findings: [{ ...finding, reviewStatus: "accepted", evidence: [{ relation: "supports", line: 8,
      quote: "Yes. [PERSON_2], the [ROLE_2], was with me at the [LOCATION_1]." }] }] });
    const parsed = parseEvidence(text, new LocalPayloadDraft());
    expect(parsed[0]).toMatchObject({ reviewStatus: "needs-review", evidence: [{ span: { quote: "Yes. Dana Park, the maintenance supervisor, was with me at the north loading dock." } }] });
  });

  it.each([
    { findings: [] }, { findings: [null] }, { findings: [{ ...finding, kind: "perjury" }] },
    { findings: [{ ...finding, evidence: [{ relation: "supports", line: 999, quote: "made up" }] }] },
    { findings: [{ ...finding, evidence: [{ relation: "supports", line: 10, quote: "I recorded it." }] }] },
    { findings: [{ ...finding, evidence: [null] }] },
    { findings: [{ ...finding, kind: "potential-inconsistency" }] },
  ])("withholds invalid or fabricated evidence", (value) => {
    expect(() => parseEvidence(JSON.stringify(value), new LocalPayloadDraft())).toThrow();
  });
});
