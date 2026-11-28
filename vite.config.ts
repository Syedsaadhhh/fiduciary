import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  if (env.VITE_FIREBASE_APP_CHECK_DEBUG_TOKEN) {
    throw new Error("Remove VITE_FIREBASE_APP_CHECK_DEBUG_TOKEN. Firebase must generate the local debug credential in Chrome; VITE_ values can enter public bundles.");
  }
  const firebaseConfigured = Boolean(env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_APP_ID);
  // The default build has no application network access. A Firebase-configured
  // build opts into only the documented AI Logic/App Check origins.
  const localPolicy = [
    "default-src 'none'",
    `script-src 'self'${firebaseConfigured ? " https://www.google.com https://www.gstatic.com" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    firebaseConfigured
      ? "connect-src 'self' https://firebasevertexai.googleapis.com https://firebaseappcheck.googleapis.com https://content-firebaseappcheck.googleapis.com https://firebaseinstallations.googleapis.com https://securetoken.googleapis.com https://identitytoolkit.googleapis.com https://www.googleapis.com https://recaptchaenterprise.googleapis.com https://www.google.com https://www.gstatic.com"
      : "connect-src 'none'",
    firebaseConfigured ? "frame-src 'self' https://www.google.com https://www.gstatic.com" : "frame-src 'none'",
    "base-uri 'none'", "form-action 'none'", "object-src 'none'",
  ].join("; ");
  return {
    plugins: [react(), {
      name: "fixture-content-policy",
      apply: "build",
      transformIndexHtml() {
        return [{ tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: localPolicy }, injectTo: "head-prepend" }];
      },
    }],
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
  };
});
