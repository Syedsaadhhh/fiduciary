import type { FirebaseOptions } from "firebase/app";

export type AppCheckMode = "debug" | "enterprise";

export interface FirebaseSetupConfig {
  firebase: FirebaseOptions;
  appCheckMode: AppCheckMode;
  appCheckSiteKey: string;
}

export type FirebaseReadiness =
  | { status: "ready"; config: FirebaseSetupConfig }
  | { status: "not-configured"; missing: string[] }
  | { status: "invalid"; issues: string[] };

type Env = Record<string, unknown>;

const firebaseFields = [
  ["VITE_FIREBASE_API_KEY", "apiKey"],
  ["VITE_FIREBASE_AUTH_DOMAIN", "authDomain"],
  ["VITE_FIREBASE_PROJECT_ID", "projectId"],
  ["VITE_FIREBASE_STORAGE_BUCKET", "storageBucket"],
  ["VITE_FIREBASE_MESSAGING_SENDER_ID", "messagingSenderId"],
  ["VITE_FIREBASE_APP_ID", "appId"],
] as const;

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function appCheckMode(value: unknown, isDev: boolean): AppCheckMode {
  const requested = text(value);
  if (requested === "debug" || requested === "enterprise") return requested;
  return isDev ? "debug" : "enterprise";
}

export function readFirebaseReadiness(env: Env, isDev: boolean): FirebaseReadiness {
  const mode = appCheckMode(env.VITE_FIREBASE_APP_CHECK_MODE, isDev);
  const missing: string[] = firebaseFields.filter(([envKey]) => !text(env[envKey])).map(([envKey]) => envKey);
  const siteKey = text(env.VITE_FIREBASE_APP_CHECK_SITE_KEY);
  if (mode === "enterprise" && !siteKey) missing.push("VITE_FIREBASE_APP_CHECK_SITE_KEY");
  if (missing.length > 0) {
    return { status: "not-configured", missing };
  }
  const issues: string[] = [];
  const requestedMode = text(env.VITE_FIREBASE_APP_CHECK_MODE);
  if (requestedMode && requestedMode !== "debug" && requestedMode !== "enterprise") issues.push("App Check mode must be debug or enterprise");
  if (mode === "debug" && !isDev) issues.push("App Check debug mode is only allowed in a development build");
  if (mode === "enterprise" && siteKey?.startsWith("replace-with-")) issues.push("A production App Check site key is required");
  if (firebaseFields.some(([envKey]) => text(env[envKey])?.startsWith("replace-with-"))) issues.push("Replace the example Firebase config with this Web app's public config");
  if (issues.length > 0) return { status: "invalid", issues };
  const firebase = Object.fromEntries(firebaseFields.map(([envKey, field]) => [field, text(env[envKey])])) as FirebaseOptions;
  return {
    status: "ready",
    config: { firebase, appCheckMode: mode, appCheckSiteKey: siteKey ?? "" },
  };
}

export function currentFirebaseReadiness(): FirebaseReadiness {
  return readFirebaseReadiness(import.meta.env as Env, import.meta.env.DEV);
}
