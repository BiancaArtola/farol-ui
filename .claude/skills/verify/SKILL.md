---
name: verify
description: Comprobar de principio a fin un cambio en farol-ui (verificación automática y revisión visual en Storybook en claro y oscuro, teclado y accesibilidad). Usar antes de dar por terminado cualquier cambio en componentes, estilos, temas o API.
---

# Verificar un cambio en farol-ui

## 1. Automático

`npm run verificar`. Arreglar todo lo que falle, sea o no del cambio.

Si cambió un componente o un estilo, también `npm run build-storybook && npm run historias` (pide
una vez `npx playwright install chromium`, o `CHROMIUM_PATH` con uno ya instalado). Revisa consola,
accesibilidad y desborde de todas las historias; no reemplaza mirar las afectadas. Con `NAVEGADOR=firefox` o `NAVEGADOR=webkit` usa esos motores.

## 2. Visual (si cambió algo que se ve o se usa)

1. Levantar Storybook con `preview_start` y el nombre `storybook` (`.claude/launch.json`).
   Sin navegador integrado: `npm run storybook`.
2. `http://localhost:6006/index.json` lista los ids de las historias.
3. Abrir cada historia afectada sola, en los dos temas:
   `http://localhost:6006/iframe.html?id=<id>&viewMode=story&globals=theme:light` (y `theme:dark`).
4. En cada una:
   - mirar una captura: alineación, recortes, contraste, estados hover, foco y deshabilitado;
   - recorrerla solo con teclado (Tab, Enter, Espacio, flechas, Escape) y ver dónde queda el foco;
   - revisar la consola: sin errores ni advertencias;
   - probar el ancho de móvil (`resize_window`, preset `mobile`) y volver a `desktop`.
5. Para accesibilidad, abrir la historia en la vista normal
   (`http://localhost:6006/?path=/story/<id>`) y mirar el panel "Accessibility".

Si el componente no tiene una historia que muestre el caso cambiado, agregarla.

## 3. Documentación

Si cambió la API pública: `llms.txt`, `README.md`, `README.es.md`, `src/index.ts` y `src/client.ts`.

## 4. Cierre

Decir qué se verificó y qué no (por ejemplo, lector de pantalla real u otros navegadores).
