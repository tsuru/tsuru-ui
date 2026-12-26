import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

export default defineConfig({
  // The app is served under /ui. The base is inlined at build time, so serving
  // it under a different prefix requires a rebuild.
  base: "/ui/",
  plugins: [
    react(),
    // Every svg import is a component, exported as `ReactComponent`.
    svgr({ include: "**/*.svg", svgrOptions: { exportType: "named" } }),
  ],
  server: { port: 3000 },
  build: { outDir: "build", sourcemap: true },
  test: {
    environment: "jsdom",
    globals: true,
    // As Create React App did: no mock state carries over between tests.
    mockReset: true,
    setupFiles: "src/setupTests.ts",
    coverage: { include: ["src/**/*.{ts,tsx}"] },
  },
});
