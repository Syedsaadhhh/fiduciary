import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode, InferenceSource, type GenerativeModel } from "firebase/ai";
import { CustomProvider, getLimitedUseToken, initializeAppCheck, ReCaptchaEnterpriseProvider, type AppCheck } from "firebase/app-check";
import { currentFirebaseReadiness, type FirebaseReadiness, type FirebaseSetupConfig } from "./config";

export type FirebaseClientResult =
  | { status: "ready"; app: FirebaseApp; appCheck: AppCheck; rawModel: GenerativeModel }
  | Exclude<FirebaseReadiness, { status: "ready" }>;

let cached: Extract<FirebaseClientResult, { status: "ready" }> | null = null;
let cachedAppCheck: AppCheck | null = null;

function configureDebugToken(config: FirebaseSetupConfig): void {
  if (config.appCheckMode !== "debug") return;
  // Firebase generates and keeps the debug credential in this browser. Never
  // accept a VITE_ token: those variables can be embedded in production bundles.
  (globalThis as typeof globalThis & { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

function initializeAppCheckOnce(app: FirebaseApp, config: FirebaseSetupConfig): AppCheck {
  if (cachedAppCheck) return cachedAppCheck;
  configureDebugToken(config);
  // SDK debug mode intercepts token acquisition before this provider is called.
  // Fail closed if that interception ever stops working; do not load reCAPTCHA
  // on localhost or manufacture an attestation token.
  const provider = config.appCheckMode === "debug"
    ? new CustomProvider({ getToken: () => Promise.reject(new Error("App Check debug mode is required for local development")) })
    : new ReCaptchaEnterpriseProvider(config.appCheckSiteKey);
  cachedAppCheck = initializeAppCheck(app, {
    provider,
    isTokenAutoRefreshEnabled: true,
  });
  return cachedAppCheck;
}

export function initializeFirebaseClient(readiness: FirebaseReadiness = currentFirebaseReadiness()): FirebaseClientResult {
  if (readiness.status !== "ready") return readiness;
  if (cached) return cached;
  try {
    const app = getApps().length > 0 ? getApp() : initializeApp(readiness.config.firebase);
    const appCheck = initializeAppCheckOnce(app, readiness.config);
    const ai = getAI(app, { backend: new GoogleAIBackend(), useLimitedUseAppCheckTokens: true });
    const rawModel = getGenerativeModel(ai, {
      mode: InferenceMode.ONLY_ON_DEVICE,
      onDeviceParams: {
        createOptions: {
          expectedInputs: [{ type: "text", languages: ["en"] }],
          expectedOutputs: [{ type: "text", languages: ["en"] }],
        },
      },
    });
    cached = { status: "ready", app, appCheck, rawModel };
    return cached;
  } catch {
    return { status: "invalid", issues: ["Firebase or App Check could not be initialized"] };
  }
}

export type AppCheckProbeResult =
  | { status: "verified"; mode: "debug" | "enterprise" }
  | { status: "blocked"; reason: "not-configured" | "app-check-or-firebase" | "token-exchange-failed" };

/** Exchanges attestation only. No prompt, transcript or source metadata is sent. */
export async function runAppCheckProbe(): Promise<AppCheckProbeResult> {
  const readiness = currentFirebaseReadiness();
  const client = initializeFirebaseClient(readiness);
  if (client.status !== "ready" || readiness.status !== "ready") {
    return { status: "blocked", reason: client.status === "not-configured" ? "not-configured" : "app-check-or-firebase" };
  }
  try {
    const result = await getLimitedUseToken(client.appCheck);
    if (!result.token) return { status: "blocked", reason: "token-exchange-failed" };
    return { status: "verified", mode: readiness.config.appCheckMode };
  } catch {
    return { status: "blocked", reason: "token-exchange-failed" };
  }
}

export type OnDeviceProbeResult =
  | { status: "on-device"; inferenceSource: "on_device"; text: string }
  | { status: "blocked"; reason: "not-configured" | "app-check-or-firebase" | "on-device-unavailable" | "unexpected-inference-source" };

export async function runOnDeviceProbe(): Promise<OnDeviceProbeResult> {
  const client = initializeFirebaseClient();
  if (client.status !== "ready") return { status: "blocked", reason: client.status === "not-configured" ? "not-configured" : "app-check-or-firebase" };
  try {
    await client.rawModel.initializeDeviceModel();
    const result = await client.rawModel.generateContent("Respond with exactly the word OK.");
    const inferenceSource = result.response.inferenceSource;
    if (inferenceSource !== InferenceSource.ON_DEVICE) return { status: "blocked", reason: "unexpected-inference-source" };
    return { status: "on-device", inferenceSource, text: result.response.text() };
  } catch {
    return { status: "blocked", reason: "on-device-unavailable" };
  }
}
