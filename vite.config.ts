import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// This build is a local fixture reviewer. No application network access is needed.
const localPolicy = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'",
  "img-src 'self' data:", "font-src 'self'", "connect-src 'none'",
  "base-uri 'none'", "form-action 'none'", "object-src 'none'",
].join("; ");

export default defineConfig({
  plugins: [react(), {
    name: "fixture-content-policy",
    apply: "build",
    transformIndexHtml() {
      return [{ tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: localPolicy }, injectTo: "head-prepend" }];
    },
  }],
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
