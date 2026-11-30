import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    outDir: "../backend/static",
    emptyOutDir: true,
    assetsDir: "assets",
  },
  server: {
    proxy: {
      "/api": "http://127.0.0.1:8080",
      "/healthz": "http://127.0.0.1:8080",
      "/ready": "http://127.0.0.1:8080",
      "/startup": "http://127.0.0.1:8080",
      "/metrics": "http://127.0.0.1:8080",
      "/break": "http://127.0.0.1:8080",
    },
  },
});
