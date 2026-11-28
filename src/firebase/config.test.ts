import { describe, expect, it } from "vitest";
import { readFirebaseReadiness } from "./config";

const completeEnv = {
  VITE_FIREBASE_API_KEY: "public-api-key",
  VITE_FIREBASE_AUTH_DOMAIN: "fiduciary.firebaseapp.com",
  VITE_FIREBASE_PROJECT_ID: "fiduciary",
  VITE_FIREBASE_STORAGE_BUCKET: "fiduciary.firebasestorage.app",
  VITE_FIREBASE_MESSAGING_SENDER_ID: "123",
  VITE_FIREBASE_APP_ID: "1:123:web:abc",
  VITE_FIREBASE_APP_CHECK_SITE_KEY: "recaptcha-site-key",
};

describe("Firebase setup boundary", () => {
  it("does not initialize an incomplete production setup", () => {
    const result = readFirebaseReadiness({}, false);
    expect(result.status).toBe("not-configured");
    expect(result).toMatchObject({ missing: expect.arrayContaining(["VITE_FIREBASE_PROJECT_ID", "VITE_FIREBASE_APP_CHECK_SITE_KEY"]) });
  });

  it("defaults to debug App Check only in development", () => {
    expect(readFirebaseReadiness(completeEnv, true)).toMatchObject({ status: "ready", config: { appCheckMode: "debug" } });
    expect(readFirebaseReadiness(completeEnv, false)).toMatchObject({ status: "ready", config: { appCheckMode: "enterprise" } });
  });

  it("rejects debug mode in a production build", () => {
    expect(readFirebaseReadiness({ ...completeEnv, VITE_FIREBASE_APP_CHECK_MODE: "debug" }, false)).toEqual({
      status: "invalid", issues: ["App Check debug mode is only allowed in a development build"],
    });
  });

  it("keeps only public config and never reads debug credentials from VITE variables", () => {
    const result = readFirebaseReadiness({ ...completeEnv, VITE_FIREBASE_APP_CHECK_DEBUG_TOKEN: "local-only-token" }, true);
    expect(result).toMatchObject({ status: "ready", config: { firebase: { projectId: "fiduciary" } } });
    expect(JSON.stringify(result)).not.toContain("local-only-token");
    expect(JSON.stringify(result)).not.toContain("service-account");
  });

  it("allows local debug setup without a production reCAPTCHA key", () => {
    const env = { ...completeEnv, VITE_FIREBASE_APP_CHECK_SITE_KEY: "" };
    expect(readFirebaseReadiness(env, true)).toMatchObject({ status: "ready", config: { appCheckMode: "debug", appCheckSiteKey: "" } });
    expect(readFirebaseReadiness(env, false)).toEqual({ status: "not-configured", missing: ["VITE_FIREBASE_APP_CHECK_SITE_KEY"] });
  });

  it("rejects a mistyped mode instead of silently choosing debug", () => {
    expect(readFirebaseReadiness({ ...completeEnv, VITE_FIREBASE_APP_CHECK_MODE: "debig" }, true)).toEqual({
      status: "invalid", issues: ["App Check mode must be debug or enterprise"],
    });
  });

  it("rejects copied example config", () => {
    expect(readFirebaseReadiness({ ...completeEnv, VITE_FIREBASE_API_KEY: "replace-with-firebase-web-api-key" }, true)).toEqual({
      status: "invalid", issues: ["Replace the example Firebase config with this Web app's public config"],
    });
  });

  it("rejects placeholder production App Check keys", () => {
    expect(readFirebaseReadiness({ ...completeEnv, VITE_FIREBASE_APP_CHECK_SITE_KEY: "replace-with-site-key" }, false)).toEqual({
      status: "invalid", issues: ["A production App Check site key is required"],
    });
  });
});
