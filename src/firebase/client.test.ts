import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FirebaseReadiness } from "./config";

const sdk = vi.hoisted(() => ({
  getApps: vi.fn(), getApp: vi.fn(), initializeApp: vi.fn(),
  initializeAppCheck: vi.fn(), getLimitedUseToken: vi.fn(),
  getAI: vi.fn(), getGenerativeModel: vi.fn(),
  initializeDeviceModel: vi.fn(), generateContent: vi.fn(),
  customProvider: vi.fn(), enterpriseProvider: vi.fn(),
  readiness: vi.fn(),
}));

vi.mock("firebase/app", () => ({ getApps: sdk.getApps, getApp: sdk.getApp, initializeApp: sdk.initializeApp }));
vi.mock("firebase/ai", () => ({
  getAI: sdk.getAI, getGenerativeModel: sdk.getGenerativeModel,
  GoogleAIBackend: class {},
  InferenceMode: { ONLY_ON_DEVICE: "only_on_device" },
  InferenceSource: { ON_DEVICE: "on_device" },
}));
vi.mock("firebase/app-check", () => ({
  initializeAppCheck: sdk.initializeAppCheck, getLimitedUseToken: sdk.getLimitedUseToken,
  CustomProvider: class { constructor(options: unknown) { sdk.customProvider(options); } },
  ReCaptchaEnterpriseProvider: class { constructor(siteKey: string) { sdk.enterpriseProvider(siteKey); } },
}));
vi.mock("./config", () => ({ currentFirebaseReadiness: sdk.readiness }));

const configured: Extract<FirebaseReadiness, { status: "ready" }> = {
  status: "ready",
  config: { firebase: { projectId: "test-project", apiKey: "public-test-key", appId: "test-app" }, appCheckMode: "debug", appCheckSiteKey: "" },
};

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  Reflect.deleteProperty(globalThis, "FIREBASE_APPCHECK_DEBUG_TOKEN");
  sdk.readiness.mockReturnValue(configured);
  sdk.getApps.mockReturnValue([]);
  sdk.initializeApp.mockReturnValue({ name: "[DEFAULT]" });
  sdk.initializeAppCheck.mockReturnValue({ app: "test-app" });
  sdk.getAI.mockReturnValue({});
  sdk.getGenerativeModel.mockReturnValue({ initializeDeviceModel: sdk.initializeDeviceModel, generateContent: sdk.generateContent });
  sdk.initializeDeviceModel.mockResolvedValue(undefined);
  sdk.generateContent.mockResolvedValue({ response: { inferenceSource: "on_device", text: () => "OK" } });
  sdk.getLimitedUseToken.mockResolvedValue({ token: "private-test-attestation" });
});

describe("Firebase runtime boundary", () => {
  it("does not initialize Firebase, App Check or a model when configuration is incomplete", async () => {
    sdk.readiness.mockReturnValue({ status: "not-configured", missing: ["appId"] });
    const client = await import("./client");
    expect(await client.runOnDeviceProbe()).toEqual({ status: "blocked", reason: "not-configured" });
    expect(await client.runAppCheckProbe()).toEqual({ status: "blocked", reason: "not-configured" });
    expect(sdk.initializeApp).not.toHaveBeenCalled();
    expect(sdk.initializeAppCheck).not.toHaveBeenCalled();
    expect(sdk.generateContent).not.toHaveBeenCalled();
  });

  it("uses only-on-device inference and sends exactly the fixed non-transcript prompt", async () => {
    const { runOnDeviceProbe } = await import("./client");
    expect(await runOnDeviceProbe()).toEqual({ status: "on-device", inferenceSource: "on_device", text: "OK" });
    expect(sdk.getGenerativeModel).toHaveBeenCalledExactlyOnceWith({}, {
      mode: "only_on_device",
      onDeviceParams: { createOptions: { expectedInputs: [{ type: "text", languages: ["en"] }], expectedOutputs: [{ type: "text", languages: ["en"] }] } },
    });
    expect(sdk.generateContent).toHaveBeenCalledExactlyOnceWith("Respond with exactly the word OK.");
    expect(sdk.initializeDeviceModel.mock.invocationCallOrder[0]).toBeLessThan(sdk.generateContent.mock.invocationCallOrder[0]!);
    expect(sdk.getAI).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ useLimitedUseAppCheckTokens: true }));
  });

  it("does not send a prompt or attempt cloud fallback when device initialization fails", async () => {
    sdk.initializeDeviceModel.mockRejectedValue(new Error("unavailable"));
    const { runOnDeviceProbe } = await import("./client");
    expect(await runOnDeviceProbe()).toEqual({ status: "blocked", reason: "on-device-unavailable" });
    expect(sdk.generateContent).not.toHaveBeenCalled();
    expect(sdk.getGenerativeModel).toHaveBeenCalledTimes(1);
  });

  it.each(["in_cloud", undefined])("rejects inference source %s", async (inferenceSource) => {
    sdk.generateContent.mockResolvedValue({ response: { inferenceSource, text: () => "untrusted" } });
    const { runOnDeviceProbe } = await import("./client");
    expect(await runOnDeviceProbe()).toEqual({ status: "blocked", reason: "unexpected-inference-source" });
  });

  it("fails closed on model errors", async () => {
    sdk.generateContent.mockRejectedValue(new Error("model error"));
    const { runOnDeviceProbe } = await import("./client");
    expect(await runOnDeviceProbe()).toEqual({ status: "blocked", reason: "on-device-unavailable" });
  });

  it("exchanges a limited-use App Check token without running inference or exposing the token", async () => {
    const { runAppCheckProbe } = await import("./client");
    const result = await runAppCheckProbe();
    expect(result).toEqual({ status: "verified", mode: "debug" });
    expect(JSON.stringify(result)).not.toContain("private-test-attestation");
    expect(sdk.getLimitedUseToken).toHaveBeenCalledExactlyOnceWith({ app: "test-app" });
    expect(sdk.initializeDeviceModel).not.toHaveBeenCalled();
    expect(sdk.generateContent).not.toHaveBeenCalled();
  });

  it.each(["rejected", "empty"])("blocks %s attestation", async (failure) => {
    if (failure === "rejected") sdk.getLimitedUseToken.mockRejectedValue(new Error("403"));
    else sdk.getLimitedUseToken.mockResolvedValue({ token: "" });
    const { runAppCheckProbe } = await import("./client");
    expect(await runAppCheckProbe()).toEqual({ status: "blocked", reason: "token-exchange-failed" });
    expect(sdk.generateContent).not.toHaveBeenCalled();
  });

  it("uses browser-generated debug credentials with no production provider on localhost", async () => {
    const { initializeFirebaseClient } = await import("./client");
    expect(initializeFirebaseClient().status).toBe("ready");
    expect(Reflect.get(globalThis, "FIREBASE_APPCHECK_DEBUG_TOKEN")).toBe(true);
    expect(sdk.enterpriseProvider).not.toHaveBeenCalled();
    const options = sdk.customProvider.mock.calls[0]?.[0] as { getToken: () => Promise<unknown> };
    await expect(options.getToken()).rejects.toThrow("App Check debug mode is required");
  });

  it("uses the real enterprise provider outside debug mode", async () => {
    sdk.readiness.mockReturnValue({ ...configured, config: { ...configured.config, appCheckMode: "enterprise", appCheckSiteKey: "public-site-key" } });
    const { runAppCheckProbe } = await import("./client");
    expect(await runAppCheckProbe()).toEqual({ status: "verified", mode: "enterprise" });
    expect(sdk.enterpriseProvider).toHaveBeenCalledExactlyOnceWith("public-site-key");
    expect(sdk.customProvider).not.toHaveBeenCalled();
    expect(Reflect.get(globalThis, "FIREBASE_APPCHECK_DEBUG_TOKEN")).toBeUndefined();
  });

  it("returns explicit initialization errors and can retry without initializing App Check twice", async () => {
    sdk.getGenerativeModel.mockImplementationOnce(() => { throw new Error("SDK initialization failure"); });
    const { runAppCheckProbe } = await import("./client");
    expect(await runAppCheckProbe()).toEqual({ status: "blocked", reason: "app-check-or-firebase" });
    expect(await runAppCheckProbe()).toEqual({ status: "verified", mode: "debug" });
    expect(sdk.initializeAppCheck).toHaveBeenCalledTimes(1);
  });

  it("reuses an existing Firebase app and caches the configured client", async () => {
    sdk.getApps.mockReturnValue([{ name: "[DEFAULT]" }]);
    sdk.getApp.mockReturnValue({ name: "[DEFAULT]" });
    const { initializeFirebaseClient } = await import("./client");
    expect(initializeFirebaseClient()).toBe(initializeFirebaseClient());
    expect(sdk.initializeApp).not.toHaveBeenCalled();
    expect(sdk.getApp).toHaveBeenCalledTimes(1);
    expect(sdk.getGenerativeModel).toHaveBeenCalledTimes(1);
  });
});
