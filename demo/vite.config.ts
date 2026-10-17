import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "./",
  build: { modulePreload: { polyfill: false } },
  plugins: [react(), tailwindcss()],
  server: { port: 5193, strictPort: true },
  preview: { port: 5193, strictPort: true },
  test: { environment: "jsdom" },
});
