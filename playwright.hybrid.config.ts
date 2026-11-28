import { defineConfig } from "@playwright/test";

// Uses the real Firebase SDK with intercepted test HTTP responses. No real token or inference leaves the machine.
export default defineConfig({
  testDir: "./e2e", testMatch: "**/*.hybrid.spec.ts", fullyParallel: false, workers: 1, retries: 0, reporter: "list",
  use: { baseURL: "http://127.0.0.1:5174", viewport: { width: 1440, height: 1000 },
    ...(process.env.CI ? {} : { channel: "chrome" }), headless: true, trace: "retain-on-failure" },
  webServer: {
    command: "node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5174 --mode hybrid-test",
    url: "http://127.0.0.1:5174", reuseExistingServer: false,
    env: {
      VITE_FIREBASE_API_KEY: "fake-public-test-config", VITE_FIREBASE_PROJECT_ID: "fiduciary-intercepted-test",
      VITE_FIREBASE_APP_ID: "1:123456789:web:synthetic", VITE_FIREBASE_AUTH_DOMAIN: "fiduciary-intercepted-test.firebaseapp.com",
      VITE_FIREBASE_STORAGE_BUCKET: "fiduciary-intercepted-test.firebasestorage.app", VITE_FIREBASE_MESSAGING_SENDER_ID: "123456789",
      VITE_FIREBASE_APP_CHECK_MODE: "debug",
    },
  },
});
