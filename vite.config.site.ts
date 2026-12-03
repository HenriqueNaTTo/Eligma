import { copyFileSync, existsSync, mkdirSync, renameSync } from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Build exclusivo do site público (Vercel, Pages etc.).
 *
 * Gera somente a landing promocional como `index.html`: o shell do app
 * (`index.html`) e as rotas internas ficam de fora.
 */

function siteEntry(): Plugin {
  return {
    name: "eligma-site-entry",
    apply: "build",
    closeBundle() {
      const outDir = path.resolve(__dirname, "dist-site");
      const html = path.join(outDir, "landing.html");
      mkdirSync(outDir, { recursive: true });
      if (existsSync(html)) renameSync(html, path.join(outDir, "index.html"));
      if (existsSync(path.resolve(__dirname, "public/favicon.svg"))) {
        copyFileSync(path.resolve(__dirname, "public/favicon.svg"), path.join(outDir, "favicon.svg"));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), siteEntry()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  publicDir: false,
  clearScreen: false,
  envPrefix: ["VITE_", "TAURI_"],
  build: {
    target: "chrome110",
    outDir: "dist-site",
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 6000,
    rollupOptions: {
      input: { index: path.resolve(__dirname, "landing.html") },
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react") || id.includes("node_modules/scheduler")) return "react";
          if (id.includes("@radix-ui") || id.includes("cmdk") || id.includes("sonner")) return "ui-kit";
          return undefined;
        },
      },
    },
  },
});
