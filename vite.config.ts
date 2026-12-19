import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { readFileSync, writeFileSync } from "node:fs";
import { backendConfigProblems, requiresBackendConfig } from "./scripts/backend-config.mjs";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), {
    // LDI-01: the form endpoints are explicit deployment configuration; a production build never falls back.
    name: "require-backend-config",
    apply: "build" as const,
    buildStart() {
      const env = { ...loadEnv(mode, process.cwd(), ""), ...process.env };
      if (!requiresBackendConfig(env)) return;
      const problems = backendConfigProblems(env);
      if (problems.length) this.error(`Website backend configuration is incomplete:\n- ${problems.join("\n- ")}`);
    },
  }, {
    name: "preview-noindex",
    apply: "build" as const,
    transformIndexHtml() {
      if (process.env.VERCEL_ENV === "production") return [];
      return [{ tag: "meta", attrs: { name: "robots", content: "noindex, nofollow" }, injectTo: "head" }];
    },
    closeBundle() {
      if (process.env.VERCEL_ENV === "production") return;
      const sms = path.resolve(__dirname, "dist/sms-consent/index.html");
      const html = readFileSync(sms, "utf8");
      writeFileSync(sms, html.replace('name="robots" content="index,follow"', 'name="robots" content="noindex,nofollow"'));
    },
  }],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom"],
  },
  // Force clear cache on rebuild - timestamp: 2025-12-15T02
  optimizeDeps: {
    force: true,
  },
  // Define env vars explicitly for debugging
  define: {
    '__BUILD_TIME__': JSON.stringify(new Date().toISOString()),
  },
}));
