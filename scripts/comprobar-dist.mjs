// Se corre después de `npm run build` (ver "verificar"): comprueba lo que el bundle promete a quien usa React Server Components.
//  - `farol-ui/client` empieza con la directiva "use client" (Rollup descarta las directivas al empaquetar: se agrega con un banner).
//  - `farol-ui` NO la lleva: así `createTheme`, `sortRows`, etc. se pueden llamar desde un Server Component.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dist = (archivo) =>
  fileURLToPath(import.meta.resolve(`../dist/${archivo}`));
const empieza = (archivo) => readFileSync(dist(archivo), "utf8").trimStart();
const errores = [];

if (!empieza("client.js").startsWith('"use client";'))
  errores.push('dist/client.js tiene que empezar con "use client";');
if (/^["']use client["']/.test(empieza("farol-ui.js")))
  errores.push(
    'dist/farol-ui.js no puede llevar "use client": rompería los helpers del servidor.',
  );

if (errores.length > 0) throw new Error(errores.join("\n"));
