// Se corre después de `npm run build` (ver "verificar"): comprueba lo que promete el paquete armado.
// Los tests corren sobre `src/`, así que un error que nace al empaquetar solo se ve acá.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "vite";

/** Lo que pesa importar solo `Button`, comprimido. Subirlo a propósito, no para que pase. */
const MAXIMO_BUTTON_BYTES = 1_500;

/** Cuánto pueden alejarse los pesos de los README de los reales antes de actualizarlos. */
const MARGEN_PESO = 0.05;

const ruta = (archivo) =>
  fileURLToPath(import.meta.resolve(`../dist/${archivo}`));
const leer = (archivo) => readFileSync(ruta(archivo), "utf8");
const errores = [];
const exigir = (condicion, mensaje) => {
  if (!condicion) errores.push(mensaje);
};

// React Server Components (hasta la 0.18 importar `Modal` desde el servidor fallaba).
//  - `farol-ui/client` empieza con la directiva "use client" (Rollup descarta las directivas al empaquetar: se agrega con un banner).
//  - `farol-ui` NO la lleva: así `createTheme`, `sortRows`, etc. se pueden llamar desde un Server Component.
exigir(
  leer("client.js").trimStart().startsWith('"use client";'),
  'dist/client.js tiene que empezar con "use client";',
);
exigir(
  !/^\s*["']use client["']/.test(leer("farol-ui.js")),
  'dist/farol-ui.js no puede llevar "use client": rompería los helpers del servidor.',
);

// Zonas con otro tema (hasta la 0.14 un `data-theme` dentro de la página no cambiaba los colores):
// si el build traduce light-dark() a variables, el tema se resuelve una sola vez en :root.
const css = leer("farol-ui.css");
exigir(
  css.includes("light-dark(") && !css.includes("--lightningcss-"),
  "dist/farol-ui.css perdió light-dark(): revisar build.cssTarget en vite.config.ts.",
);

// Importar la librería no escribe nada en la consola (la 0.21.0 mostraba cuatro avisos en toda app).
const avisos = [];
const original = { warn: console.warn, error: console.error };
console.warn = console.error = (...datos) => avisos.push(datos.join(" "));
await import(import.meta.resolve("../dist/farol-ui.js"));
Object.assign(console, original);
exigir(
  avisos.length === 0,
  `Importar farol-ui escribe en la consola:\n  ${avisos.join("\n  ")}`,
);

// Una app se lleva solo lo que usa (hasta la 0.21.0 importar `Button` traía los seis temas, y hasta
// la 0.21.1 todos los campos).
/** Lo que pesa una app que importa `que` de la librería, minificado y comprimido. */
const pesoAlImportar = async (que) => {
  const ENTRADA = "virtual:entrada";
  const { output } = await build({
    configFile: false,
    logLevel: "silent",
    plugins: [
      {
        name: "entrada",
        resolveId: (id) => (id === ENTRADA ? id : null),
        load: (id) =>
          id === ENTRADA
            ? `export ${que} from ${JSON.stringify(ruta("farol-ui.js"))};`
            : null,
      },
    ],
    build: {
      write: false,
      minify: true,
      rollupOptions: {
        input: ENTRADA,
        preserveEntrySignatures: "strict",
        external: [/^react/],
      },
    },
  });
  return gzipSync(output[0].code).length;
};

const peso = await pesoAlImportar("{ Button }");
exigir(
  peso <= MAXIMO_BUTTON_BYTES,
  `Importar solo Button pesa ${peso} bytes (máximo ${MAXIMO_BUTTON_BYTES}): algo del módulo se ejecuta al importarse y el bundler no lo puede descartar. Suele faltar /* @__PURE__ */.`,
);

// El peso que anuncian los README (en la 0.22 decían 23 y 7,4 kB cuando ya eran 25 y 8,8).
const reales = {
  JS: (await pesoAlImportar("*")) / 1000,
  CSS: gzipSync(css).length / 1000,
};
for (const archivo of ["README.md", "README.es.md"]) {
  const texto = readFileSync(new URL(`../${archivo}`, import.meta.url), "utf8");
  for (const [tipo, real] of Object.entries(reales)) {
    const dicho = texto.match(
      new RegExp(`([\\d.,]+) kB (?:of|de) ${tipo}\\b`),
    )?.[1];
    exigir(
      Math.abs(Number(dicho?.replace(",", ".")) - real) <= real * MARGEN_PESO,
      `${archivo} dice ${dicho} kB de ${tipo} y son ${real.toFixed(1)} kB (gzip).`,
    );
  }
}

if (errores.length > 0) throw new Error(errores.join("\n"));
console.log(`dist en orden (solo Button: ${peso} bytes).`);
