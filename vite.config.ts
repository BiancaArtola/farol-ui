import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { configDefaults, defineConfig } from "vitest/config";

// Primeras versiones con light-dark() (Baseline 2024).
export const CSS_TARGETS = ["chrome123", "firefox120", "safari17.5"];

/**
 * Marca `forwardRef()` y `createContext()` como sin efectos en el paquete. Sin la marca, el bundler
 * de la app no puede descartar los componentes que no usa: importar solo `Button` traía también
 * todos los campos. Va acá y no en cada componente para que uno nuevo no se la olvide
 * (`npm run comprobar-dist` mide el resultado).
 */
const marcarSinEfectos = (): Plugin => ({
  name: "farol:sin-efectos",
  apply: "build",
  renderChunk: (code) => ({
    code: code.replace(
      /= (forwardRef|createContext)\(/g,
      "= /* @__PURE__ */ $1(",
    ),
    map: null,
  }),
});

export default defineConfig({
  plugins: [react(), marcarSinEfectos()],
  build: {
    // Objetivo de CSS: navegadores con light-dark() nativo. Con uno más viejo, lightningcss lo
    // reemplaza por variables que se resuelven en :root, y un `data-theme` dentro de la página
    // (una zona con otro tema) deja de cambiar los colores.
    cssTarget: CSS_TARGETS,
    lib: {
      // `farol-ui` (sin directiva) y `farol-ui/client` (con "use client"): ver src/client.ts.
      entry: {
        "farol-ui": resolve(import.meta.dirname, "src/index.ts"),
        client: resolve(import.meta.dirname, "src/client.ts"),
      },
      formats: ["es"],
      fileName: (_formato, nombre) => `${nombre}.js`,
      cssFileName: "farol-ui",
    },
    rollupOptions: {
      // React lo aporta quien instala la librería; no se empaqueta.
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: {
        // Rollup descarta las directivas de módulo al empaquetar: se agrega a mano, solo al archivo de `farol-ui/client`.
        banner: (chunk) => (chunk.name === "client" ? '"use client";' : ""),
      },
    },
  },
  test: {
    environment: "jsdom",
    // Un jsdom por worker en lugar de uno por archivo, con cada archivo aislado en su propio
    // contexto: la suite tarda mucho menos.
    pool: "vmThreads",
    include: ["{src,lint}/**/*.test.{ts,tsx}"],
    exclude: [...configDefaults.exclude, ".claude/worktrees/**"],
    setupFiles: ["./src/test-setup.ts"],
    // En orden al azar dentro de cada archivo: una prueba que depende de otra falla.
    sequence: { shuffle: { tests: true } },
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
});
