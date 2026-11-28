import { beforeEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({ client: vi.fn(), getAI: vi.fn(), getGenerativeModel: vi.fn(), init: vi.fn(), generate: vi.fn() }));
vi.mock("./client", () => ({ initializeFirebaseClient: sdk.client }));
vi.mock("firebase/ai", () => ({
  getAI: sdk.getAI, getGenerativeModel: sdk.getGenerativeModel, GoogleAIBackend: class {},
  InferenceMode: { ONLY_IN_CLOUD: "only_in_cloud", PREFER_ON_DEVICE: "prefer_on_device" },
  InferenceSource: { ON_DEVICE: "on_device", IN_CLOUD: "in_cloud" },
}));

beforeEach(() => {
  vi.resetAllMocks();
  sdk.client.mockReturnValue({ status: "ready", app: { name: "test" } });
  sdk.getAI.mockReturnValue({});
  sdk.getGenerativeModel.mockReturnValue({ initializeDeviceModel: sdk.init, generateContent: sdk.generate });
  sdk.init.mockResolvedValue(undefined);
  sdk.generate.mockResolvedValue({ response: { text: () => "{}", inferenceSource: "in_cloud", modelVersion: "observed-version" } });
});

describe("Firebase-only transformed-payload transport", () => {
  it("uses a cloud adversary and SDK prefer-on-device evidence, not a raw-text fallback", async () => {
    const { firebasePipelineTransport } = await import("./pipeline-transport");
    const signal = new AbortController().signal;
    await firebasePipelineTransport("probe", "sanitized fixture", signal);
    expect(sdk.getGenerativeModel.mock.calls[0]?.[1]).toMatchObject({ mode: "only_in_cloud", inCloudParams: { model: "gemini-3.5-flash-lite" } });
    expect(sdk.init).not.toHaveBeenCalled();
    expect(await firebasePipelineTransport("evidence", "sanitized fixture", signal)).toMatchObject({ inferenceSource: "in_cloud", modelVersion: "observed-version" });
    expect(sdk.getGenerativeModel.mock.calls[1]?.[1]).toMatchObject({ mode: "prefer_on_device" });
    expect(sdk.init).toHaveBeenCalledTimes(1);
    expect(sdk.generate.mock.calls[1]?.[1]).toEqual({ signal });
    expect(sdk.getAI).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ useLimitedUseAppCheckTokens: true }));
  });

  it("blocks missing configuration and aborted requests before generation", async () => {
    const { firebasePipelineTransport } = await import("./pipeline-transport");
    sdk.client.mockReturnValueOnce({ status: "not-configured" });
    await expect(firebasePipelineTransport("probe", "sample", new AbortController().signal)).rejects.toThrow(/configured/);
    const controller = new AbortController(); controller.abort();
    await expect(firebasePipelineTransport("evidence", "sample", controller.signal)).rejects.toThrow(/cancelled/);
    expect(sdk.generate).not.toHaveBeenCalled();
  });

  it("rejects missing routing provenance and preserves device provenance when provided", async () => {
    const { firebasePipelineTransport } = await import("./pipeline-transport");
    sdk.generate.mockResolvedValueOnce({ response: { text: () => "{}" } });
    await expect(firebasePipelineTransport("evidence", "sample", new AbortController().signal)).rejects.toThrow(/source/);
    sdk.generate.mockResolvedValueOnce({ response: { text: () => "{}", inferenceSource: "on_device" } });
    expect(await firebasePipelineTransport("evidence", "sample", new AbortController().signal)).toEqual({ text: "{}", inferenceSource: "on_device", modelVersion: null });
  });
});
