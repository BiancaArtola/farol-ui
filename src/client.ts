// Punto de entrada `farol-ui/client`: lo mismo que `farol-ui`, marcado como módulo de cliente (ver vite.config.ts, que le
// agrega la directiva "use client" al archivo empaquetado). Es para quien usa React Server Components (Next.js App Router):
// los componentes con estado (Modal, Tabs, DropdownMenu…) importados desde un Server Component fallan sin la directiva.
// La entrada principal `farol-ui` queda sin ella a propósito: así los helpers puros (`createTheme`, `themeToCss`,
// `sortRows`, `validateFiles`…) se siguen pudiendo llamar desde el servidor.
export * from "./index";
