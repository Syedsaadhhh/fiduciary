import type { EvidenceFinding } from "../core/types";
import type { ApprovedFixturePayload, LocalPayloadDraft } from "../privacy/local-payload";
import { parseEvidence, parseProbe, requestText, type ObservedSource, type PipelineStage, type PipelineTransport } from "./contracts";

export interface InferenceObservation {
  stage: PipelineStage; status: "dispatched" | "responded" | "failed";
  requestSha256: string; requestBytes: number; payloadSha256: string; revision: number;
  inferenceSource: ObservedSource | null; modelVersion: string | null; durationMs: number;
}
export interface InferenceReceipt {
  format: "fiduciary-inference-receipt"; version: 1; synthetic: true;
  preprocessing: "deterministic-fixture-policy"; rawOnDeviceInferenceVerified: false;
  consent: "explicit-approval-of-exact-sanitized-fixture"; requests: InferenceObservation[];
  outcome: "not-run" | "running" | "blocked" | "complete" | "cancelled" | "failed";
  sourceMatchedFindings: number; limitations: string[];
}
export type PipelineOutcome = { status: "complete"; findings: EvidenceFinding[] } | { status: "blocked"; concerns: number };

async function hash(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Owns the transport gate. UI flags and mutable preview objects are not authorization. */
export class FixturePipeline {
  readonly #draft: LocalPayloadDraft;
  readonly #transport: PipelineTransport;
  #running = false;
  #attempts = 0;
  #completed = false;
  #controller: AbortController | null = null;
  readonly #receipt: InferenceReceipt = {
    format: "fiduciary-inference-receipt", version: 1, synthetic: true,
    preprocessing: "deterministic-fixture-policy", rawOnDeviceInferenceVerified: false,
    consent: "explicit-approval-of-exact-sanitized-fixture", requests: [], outcome: "not-run", sourceMatchedFindings: 0,
    limitations: ["Bundled fictional sample only; arbitrary documents are disabled.",
      "Curated local replacements are not Gemini Nano entity detection.",
      "Raw on-device processing has not been demonstrated by this receipt.",
      "The bounded cloud probe is not proof of anonymity or a legal compliance assessment.",
      "Exact quote/source matching does not verify entailment, truth or legal contradiction.",
      "Request hashes cover instruction plus DATA text, not the SDK's HTTP envelope.",
      "An aborted or failed request may already have reached the service.",
      "Receipt records this browser's observations; it is not signed or independently attested."],
  };

  constructor(draft: LocalPayloadDraft, transport: PipelineTransport) { this.#draft = draft; this.#transport = transport; }
  receipt(): InferenceReceipt { return structuredClone(this.#receipt); }
  cancel(): void { this.#controller?.abort(); }

  #requireCurrent(payload: ApprovedFixturePayload, signal: AbortSignal): void {
    if (signal.aborted) throw new Error("Inference cancelled. A dispatched request may already have reached the service.");
    if (!this.#draft.isCurrent(payload)) throw new Error("The approved payload changed. No further request is authorized.");
  }

  async #call(stage: PipelineStage, payload: ApprovedFixturePayload, signal: AbortSignal, onProgress: (stage: PipelineStage) => void) {
    this.#requireCurrent(payload, signal);
    const prompt = requestText(stage, payload.text);
    const observation: InferenceObservation = { stage, status: "dispatched", requestSha256: await hash(prompt),
      requestBytes: new TextEncoder().encode(prompt).byteLength, payloadSha256: payload.sha256, revision: payload.revision,
      inferenceSource: null, modelVersion: null, durationMs: 0 };
    this.#requireCurrent(payload, signal);
    onProgress(stage);
    this.#requireCurrent(payload, signal);
    this.#receipt.requests.push(observation);
    const started = performance.now();
    try {
      const result = await this.#transport(stage, payload.text, signal);
      observation.status = "responded";
      observation.inferenceSource = result.inferenceSource;
      observation.modelVersion = result.modelVersion;
      this.#requireCurrent(payload, signal);
      return result;
    } catch (error) {
      if (observation.status === "dispatched") observation.status = "failed";
      throw error;
    } finally { observation.durationMs = Math.round(performance.now() - started); }
  }

  async run(onProgress: (stage: PipelineStage) => void = () => {}): Promise<PipelineOutcome> {
    if (this.#running) throw new Error("A pipeline request is already running.");
    if (this.#completed || this.#attempts >= 2) throw new Error("This run is finished. Prepare a fresh sample to start again.");
    this.#running = true;
    const controller = new AbortController();
    this.#controller = controller;
    try {
      const payload = await this.#draft.approvedFixturePayload();
      this.#attempts += 1;
      this.#receipt.outcome = "running";
      const probe = await this.#call("probe", payload, controller.signal, onProgress);
      if (probe.inferenceSource !== "in_cloud") throw new Error("The adversarial probe was not confirmed as cloud inference.");
      const report = parseProbe(probe.text, payload.text);
      const concerns = report.identityCandidates.length + report.identifyingClues.length;
      if (concerns > 0) { this.#receipt.outcome = "blocked"; return { status: "blocked", concerns }; }
      const evidence = await this.#call("evidence", payload, controller.signal, onProgress);
      const findings = parseEvidence(evidence.text, this.#draft);
      this.#requireCurrent(payload, controller.signal);
      this.#completed = true;
      this.#receipt.outcome = "complete";
      this.#receipt.sourceMatchedFindings = findings.length;
      return { status: "complete", findings };
    } catch (error) {
      this.#receipt.outcome = controller.signal.aborted ? "cancelled" : "failed";
      throw error;
    } finally { this.#running = false; this.#controller = null; }
  }
}
