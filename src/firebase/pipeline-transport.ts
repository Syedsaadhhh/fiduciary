import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode, InferenceSource, type GenerativeModel } from "firebase/ai";
import { initializeFirebaseClient } from "./client";
import { requestText, stageSchemas, type ModelResult, type PipelineStage, type PipelineTransport } from "../pipeline/contracts";

// Explicit free-tier fallback, configured within the required Firebase SDK.
export const CLOUD_MODEL = "gemini-3.5-flash-lite";

function createModel(stage: PipelineStage): GenerativeModel {
  const client = initializeFirebaseClient();
  if (client.status !== "ready") throw new Error("Firebase AI Logic and App Check must be configured before inference.");
  const ai = getAI(client.app, { backend: new GoogleAIBackend(), useLimitedUseAppCheckTokens: true });
  return getGenerativeModel(ai, {
    mode: stage === "probe" ? InferenceMode.ONLY_IN_CLOUD : InferenceMode.PREFER_ON_DEVICE,
    inCloudParams: { model: CLOUD_MODEL, generationConfig: { temperature: 0, maxOutputTokens: 4096,
      responseMimeType: "application/json", responseJsonSchema: stageSchemas[stage] } },
    onDeviceParams: {
      createOptions: { expectedInputs: [{ type: "text", languages: ["en"] }], expectedOutputs: [{ type: "text", languages: ["en"] }] },
      promptOptions: { responseConstraint: stageSchemas[stage] },
    },
  }, { timeout: 60_000 });
}

/** Receives an approved transformed payload only. No source document or vault argument exists here. */
export const firebasePipelineTransport: PipelineTransport = async (stage, payload, signal): Promise<ModelResult> => {
  const model = createModel(stage);
  if (stage === "evidence") await model.initializeDeviceModel();
  if (signal.aborted) throw new Error("Inference cancelled before the next request.");
  const { response } = await model.generateContent(requestText(stage, payload), { signal });
  if (response.inferenceSource !== InferenceSource.IN_CLOUD && response.inferenceSource !== InferenceSource.ON_DEVICE) {
    throw new Error("Firebase returned no authoritative inference source. Output was withheld.");
  }
  const version: unknown = Reflect.get(response, "modelVersion");
  return { text: response.text(), inferenceSource: response.inferenceSource, modelVersion: typeof version === "string" && version.length <= 100 ? version : null };
};
