import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Primeras versiones con light-dark() (Baseline 2024).
export const CSS_TARGETS = ["chrome123", "firefox120", "safari17.5"];

export default defineConfig({
  plugins: [react()],
  build: {
    // Objetivo de CSS: navegadores con light-dark() nativo. Con uno más viejo, lightningcss lo
    // reemplaza por variables que se resuelven en :root, y un `data-theme` dentro de la página
    // (una zona con otro tema) deja de cambiar los colores.
    cssTarget: CSS_TARGETS,
    lib: {
      entry: resolve(import.meta.dirname, "src/index.ts"),
      formats: ["es"],
      fileName: "farol-ui",
      cssFileName: "farol-ui",
    },
    rollupOptions: {
      // React lo aporta quien instala la librería; no se empaqueta.
      external: ["react", "react-dom", "react/jsx-runtime"],
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
});
