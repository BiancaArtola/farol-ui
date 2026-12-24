# farol-ui

Librería de componentes React accesibles, publicada en npm. Los principios de diseño están
en @docs/DESIGN.md.

## Comandos

- `npm run verificar`: lint, tipos, tests, build y comprobación de `dist`. Es lo mismo que exige publicar.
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
- `typescript` es un alias de TypeScript 6 (para `typescript-eslint`) y `tsc` viene de
  TypeScript 7: es a propósito.
- No publicar ni crear etiquetas `v*` sin pedido explícito: la etiqueta publica en npm.
