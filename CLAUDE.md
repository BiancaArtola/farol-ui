# farol-ui

Librería de componentes React accesibles, publicada en npm. Los principios de diseño están
en @docs/DESIGN.md.

## Comandos

- `npm run verificar`: lint, tipos, tests, build y comprobación de `dist`. Es lo mismo que exige publicar.
- `npm run build-storybook && npm run historias`: abre todas las historias en un navegador (claro,
  oscuro y celular) y frena por errores de consola, accesibilidad, desborde o desalineaciones. Con
  `-- table` revisa solo esas. `NAVEGADOR=firefox` o `webkit` (el motor de
  Safari) cambia el navegador. El CI corre los tres.
- `npm run deuda`: código duplicado (jscpd, falla arriba del 3 %) y código sin usar (knip).
- `npm run storybook`: galería en http://localhost:6006.
- Para comprobar un cambio de principio a fin, usar la skill `verify`.

## Reglas del repo

- Sin dependencias en runtime. `react` y `react-dom` (>= 18) son `peerDependencies`.
- Todo cambio de API pública actualiza `src/index.ts`, `src/client.ts`, `llms.txt`, `README.md`
  y `README.es.md`.
- Un cambio que altera el comportamiento de quien ya usa la librería lleva su nota
  "Upgrading to X" en los README.
- Componente nuevo: carpeta en `src/components/<Nombre>/` con `.tsx`, `.module.css`,
  `.test.tsx` y `.stories.tsx`.
- Un error que llegó a publicarse se corrige junto con el chequeo que lo habría frenado, lo más
  arriba posible de esta lista: tipo, regla de lint (`eslint.config.js`, `lint/stylelint-farol.js`,
  con su caso en `lint/lint.test.ts`), test que recorra todos los componentes (`src/capas.test.tsx`,
  `src/docs.test.ts`), paquete armado (`scripts/comprobar-dist.mjs`) o historia en el navegador
  (`scripts/medidas.mjs`). Comprobar que falla con el error puesto de nuevo.
- Una capa flotante nueva se suma a `CAPAS` en `src/capas.test.tsx`.
- `typescript` es un alias de TypeScript 6 (para `typescript-eslint`) y `tsc` viene de
  TypeScript 7: es a propósito.
- No publicar ni crear etiquetas `v*` sin pedido explícito: la etiqueta publica en npm.
- La persona publica con un botón, también desde el celular: [Publicar en npm](https://github.com/BiancaArtola/farol-ui/actions/workflows/publish.yml)
  > Run workflow > "Publicar" (`publish.yml`; sale la versión de `package.json` de `main`). Ese botón **no lo
  > dispara Claude**, ni por la API.
