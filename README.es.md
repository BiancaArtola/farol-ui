<p align="right"><a href="README.md">🇬🇧 English</a> · 🇦🇷 Español</p>

# Farol UI

Componentes React accesibles, en azul, con modo claro y oscuro. Chicos, tipados y con tests.

- **Accesibles de entrada:** campos con etiqueta, navegación con teclado, manejo del foco y foco visible. Los tests verifican que cada par de colores cumpla el contraste AA de WCAG en los dos temas.
- **Claro y oscuro desde una sola fuente:** cada color se declara una vez con `light-dark()` de CSS. Sigue al sistema, o se puede forzar.
- **Sin librería de estilos en ejecución:** CSS Modules y variables CSS. La librería entera son unos 28,8 kB de JS (minificado) y 9,8 kB de CSS, comprimidos con gzip; tu bundler descarta casi todo el JS que no importás.
- **Solo dependencias peer:** React 18 o superior.
- **Listos para asistentes de IA:** el paquete incluye `llms.txt` (`node_modules/farol-ui/llms.txt`), un catálogo compacto de componentes, props y errores comunes.

## Instalación

```bash
npm install farol-ui
```

## Uso

Importá los estilos una sola vez y envolvé tu app en `ThemeProvider` si querés el cambio de tema.

```tsx
import "farol-ui/styles.css";
import { Button, Card, Input, ThemeProvider, useTheme } from "farol-ui";

const ThemeButton = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <Button variant="ghost" onClick={toggleTheme}>
      Tema: {theme}
    </Button>
  );
};

export const App = () => (
  <ThemeProvider>
    <Card title="Iniciar sesión">
      <Input label="Correo" type="email" />
      <Button>Continuar</Button>
      <ThemeButton />
    </Card>
  </ThemeProvider>
);
```

### React Server Components (App Router de Next.js)

Los componentes con estado (`Modal`, `Tabs`, `DropdownMenu`…) necesitan el cliente. El bundle principal no lleva la directiva `"use client"`, para que los helpers puros (`createTheme`, `themeToCss`, `sortRows`…) se puedan llamar desde un Server Component. Importá los componentes desde `farol-ui/client`, que es la misma API marcada como módulo de cliente:

```tsx
// app/page.tsx (Server Component)
import { Card, Tabs } from "farol-ui/client";
import { createTheme } from "farol-ui";
```

Las dos entradas comparten una sola copia del código, así que mezclarlas es seguro. Antes de la 0.19 el rodeo era un archivo propio que empieza con `"use client"` y hace `export * from "farol-ui"`.

### Evitar el parpadeo del tema equivocado

Con renderizado en servidor, agregá este script al `<head>` para aplicar el tema guardado antes del primer pintado:

```tsx
import { getThemeInitScript } from "farol-ui";

<script dangerouslySetInnerHTML={{ __html: getThemeInitScript() }} />;
```

## Componentes

| Componente                     | Para qué sirve                                                                                                                                                                                             |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                       | Acciones. Variantes `primary`, `secondary`, `ghost`, `danger`, `link`; tamaños; `isLoading`.                                                                                                               |
| `Input`                        | Campo de texto con etiqueta obligatoria, ayuda y error conectados con `aria-describedby`. `mask` para datos numéricos con separadores.                                                                     |
| `Select`                       | Selector nativo con la misma etiqueta, ayuda y error.                                                                                                                                                      |
| `Checkbox`                     | Casilla nativa con etiqueta y ayuda.                                                                                                                                                                       |
| `Radio`                        | Un radio nativo suelto (por ejemplo, uno por fila de una tabla), con etiqueta obligatoria.                                                                                                                 |
| `Card`                         | Contenedor con título opcional (se elige el nivel del encabezado), descripción, ícono de color y pie.                                                                                                      |
| `Badge`                        | Etiqueta de estado. Tonos `neutral`, `info`, `success`, `warning`, `danger`.                                                                                                                               |
| `Modal`                        | Diálogo o panel lateral (`placement="right"`). Escape (solo el de arriba), foco atrapado, devuelve el foco, scroll bloqueado.                                                                              |
| `CloseButton`                  | El botón "×" de `Modal` y `Toast`, con nombre accesible obligatorio.                                                                                                                                       |
| `Tabs`                         | Pestañas con flechas, Inicio y Fin, saltando las deshabilitadas. Si no entran se desplazan de costado, con la activa a la vista.                                                                           |
| `Table`                        | Tabla de datos accesible: columnas numéricas, cabeceras ordenables (`aria-sort`), estado vacío, fila resaltada con `isRowHighlighted` (no aplica con `renderRow`). Se combina con `sortRows` y `nextSort`. |
| `TableToolbar`                 | Buscador, filtros y contador para poner sobre una `Table`.                                                                                                                                                 |
| `DateRangePicker`              | Calendario para elegir un rango de fechas (dos clics, teclado, atajos como "Este mes"). También es el filtro de una columna de `Table` con `filterType="date"`.                                            |
| `TablePagination`              | Pie de una `Table` paginada: filas por página, filas visibles ("1–25 de 138") y números de página.                                                                                                         |
| `FilterChips`                  | Filtros aplicados como chips que se quitan de a uno, con "Limpiar todo" cuando hay dos o más.                                                                                                              |
| `LoadMore`                     | Cierre "Mostrando 100 de 250" con botón; no dibuja nada cuando ya se ve todo.                                                                                                                              |
| `Alert`                        | Aviso con tonos `info`, `success`, `warning`, `danger` (rol `alert` en los graves).                                                                                                                        |
| `EmptyState`                   | Título (opcionalmente un encabezado), ícono, descripción y una acción para listas sin datos.                                                                                                               |
| `PageHeader`                   | Encabezado de una pantalla: el título `h1`, una línea de contexto, una descripción y acciones a la derecha.                                                                                                |
| `Textarea`                     | Campo multilínea con la misma etiqueta, ayuda y error que `Input`.                                                                                                                                         |
| `Switch`                       | Casilla nativa con `role="switch"`.                                                                                                                                                                        |
| `RadioGroup`                   | Fieldset con leyenda y radios nativos (funcionan las flechas).                                                                                                                                             |
| `Avatar`                       | Iniciales con el nombre completo como nombre accesible.                                                                                                                                                    |
| `StatCard`                     | Dato clave con ícono de color; si tiene `onClick` pasa a ser un botón y `isActive` marca el filtro aplicado.                                                                                               |
| `ButtonLink`                   | Enlace (`<a>`) con el aspecto de un `Button`. Para el `Link` de Next, `className={buttonClassName()}`.                                                                                                     |
| `TextLink`                     | Enlace de texto en el color primario. Para el `Link` de Next, `className={textLinkClassName()}`.                                                                                                           |
| `ToggleChip`                   | Filtro que se prende y se apaga, con contador opcional ("Revisar 5").                                                                                                                                      |
| `DateInput`                    | Fecha que se escribe dd/mm/aaaa, sin depender del idioma del navegador. El valor es ISO (`"2026-11-03"`).                                                                                                  |
| `DialogProvider` / `useDialog` | Reemplazan `confirm()` y `prompt()`: `await confirm({ message })` resuelve un booleano y `await prompt({ message })` el texto o `null`.                                                                    |
| `ConfirmDialog`                | La misma confirmación controlada con `open`, para contenido que cambia mientras está abierta.                                                                                                              |
| `ToastProvider` / `useToast`   | Avisos temporales: `showToast({ message, tone })`. Los errores usan `role="alert"`, el resto `status`; se cierran solos.                                                                                   |
| `Stack`                        | `<div>` con flex que ordena a sus hijos en columna o fila con `gap` de los tokens, `align`, `justify` e `isWrapped`.                                                                                       |
| `Text`                         | Títulos y textos con una sola escala tipográfica: `variant` define cómo se ve (`h1`–`h4`, `body`, `small`, `eyebrow`), `as` la etiqueta HTML y `tone` el color.                                            |
| `Spinner`                      | Indicador de carga para una zona (se anuncia como `status`). Los botones ya traen `isLoading`.                                                                                                             |
| `Skeleton`                     | Marcador gris mientras llega el contenido. Es decorativo: marcar el contenedor con `aria-busy`.                                                                                                            |
| `Progress`                     | Barra de progreso con tonos; indeterminada si no hay `value`; `hideLabel` cuando el texto de al lado ya lo dice.                                                                                           |
| `Accordion`                    | Secciones que se abren y cierran; una a la vez o varias (`allowMultiple`).                                                                                                                                 |
| `Stepper`                      | Pasos con estado (completo, actual, pendiente) que también se anuncia a lectores de pantalla.                                                                                                              |
| `Timeline`                     | Lista ordenada de eventos con un marcador de color según el tono.                                                                                                                                          |
| `Breadcrumbs`                  | Ruta de navegación; el último ítem es la página actual.                                                                                                                                                    |
| `Pagination`                   | Páginas numeradas (1 2 3 … 12) con anterior y siguiente. `LoadMore` es la variante "mostrar más".                                                                                                          |
| `Navbar`                       | Barra superior con marca, enlaces y acciones; en pantallas angostas los enlaces van tras un botón de menú.                                                                                                 |
| `BottomNav`                    | Secciones con ícono fijas abajo en el celular; no se ve en pantallas anchas.                                                                                                                               |
| `UserMenu`                     | Avatar, nombre y menú de la persona que inició sesión, para las acciones de `Navbar`.                                                                                                                      |
| `Sidebar`                      | Navegación vertical agrupada en secciones.                                                                                                                                                                 |
| `Tooltip`                      | Ayuda breve al pasar el mouse o enfocar; Escape la oculta.                                                                                                                                                 |
| `HelpTip`                      | Botón "?" con una explicación breve, con el mouse, el teclado o al tocarlo. En un campo, usar su prop `help`.                                                                                              |
| `Tour`                         | Guía de primer uso: explica de a uno los elementos de una pantalla, sin bloquearla. Se puede saltear.                                                                                                      |
| `Popover`                      | Panel flotante con contenido libre, abierto desde un botón. Escape o un clic afuera lo cierra.                                                                                                             |
| `DropdownMenu`                 | Menú de acciones: la flecha abajo o arriba sobre el botón lo abre; flechas, Inicio, Fin y escribir una letra para moverse, Enter para elegir, Escape para cerrar.                                          |
| `CommandPalette`               | Diálogo con buscador para ejecutar acciones escribiendo.                                                                                                                                                   |
| `Slider`                       | Control deslizante nativo con etiqueta, ayuda, error y valor visible.                                                                                                                                      |
| `FileUpload`                   | Selector de archivos con zona para arrastrar; valida tipo y tamaño y explica los rechazos.                                                                                                                 |
| `Combobox`                     | Campo de texto con lista filtrable (sin distinguir tildes) que un `Modal` no recorta. Para fechas, `<Input type="date">`.                                                                                  |
| `MultiCombobox`                | Un `Combobox` para elegir varias: cada una pasa a ser un chip que se puede quitar.                                                                                                                         |
| `SelectionBar`                 | Acciones para lo tildado en una lista: cantidad, botones y "Quitar selección"; puede quedar a la vista abajo.                                                                                              |
| `DescriptionList`              | Pares de dato y valor (`<dl>` nativo), uno por fila o varios en un recuadro.                                                                                                                               |
| `Disclosure`                   | Un detalle plegado (`<details>` nativo).                                                                                                                                                                   |
| `ErrorSummary`                 | Los errores de un formulario largo, con un enlace que enfoca cada campo.                                                                                                                                   |
| `CopyButton`                   | Copia un texto al portapapeles y avisa si se pudo, también a los lectores de pantalla.                                                                                                                     |
| `ThemeToggle`                  | Botón que alterna entre claro y oscuro, dentro de `ThemeProvider`.                                                                                                                                         |
| `Grid`                         | Columnas parejas según el ancho, para tarjetas o campos; `mobileColumns` fija cuántas en el celular.                                                                                                       |

## Personalización

### Una marca para todos los componentes

`createTheme` convierte un color de marca, una tipografía y un estilo de esquinas en variables CSS, y `ThemeProvider` las aplica a toda la página. Todos los componentes de farol-ui las toman, así que el estilo se define una vez por proyecto:

```tsx
import { ThemeProvider, createTheme } from "farol-ui";

const theme = createTheme({
  primary: "#0e7490", // un solo hex: se ajusta para que se lea en claro y en oscuro
  fontFamily: '"Inter", system-ui, sans-serif',
  radius: "round", // "sharp" | "default" | "round"
});

<ThemeProvider theme={theme}>{/* tu app */}</ThemeProvider>;
```

- Un hex suelto se corrige hasta que el texto y los botones lleguen a WCAG AA (4,5:1) en ambos temas. Para elegir los dos exactos, pasá `{ light, dark }`; si ese par no se lee, `createTheme` falla y dice cuál.
- Sin `fontFamily`, los componentes heredan la fuente de tu página. La fuente se carga por tu cuenta (por ejemplo con `next/font`) y en tu CSS podés usar `font-family: var(--farol-font-family)` para que coincida.
- Ejemplos solo de marca: `farolTheme`, `tealTheme`, `violetTheme`.
- En el servidor, `themeToCss(theme)` devuelve un `:root { ... }` para poner en un `<style>` y que el primer pintado ya tenga tu marca.

### Estilos completos

Además del color de marca, un tema puede cambiar todo el aspecto. Estas opciones son opcionales y, si se omiten, queda el aspecto de siempre:

```tsx
createTheme({
  primary: { light: "#c2410c", dark: "#ff9a6c" },
  buttonShape: "pill", // "default" | "pill" (también redondea las insignias)
  uppercaseButtons: false,
  shadow: "soft", // "none" | "soft" (tarjetas, tablas, acordeones)
  tabs: "pill", // "underline" | "pill" | "block"
  headingFontFamily: '"Fraunces", Georgia, serif',
  neutrals: {
    light: {/* bg, surface, text, muted, border, borderStrong */},
    dark: {/* … */},
  },
});
```

`neutrals` reemplaza los colores de fondo, texto y borde (cálidos, fríos, oscuros…). Cada par que los componentes usan juntos se valida por contraste, y `createTheme` falla si alguno no se lee. Vienen tres estilos terminados: `editorialTheme` (títulos en serif, bordes finos, sin sombras), `softTheme` (esquinas grandes, botones en píldora, colores cálidos) y `technicalTheme` (títulos monoespaciados, bordes marcados, botones en mayúsculas). Las fuentes se nombran con alternativas del sistema; cargarlas es cosa de tu aplicación. Mirá `Theme/Presets` en Storybook.

### CSS directo

Colores, espaciados, radios y tamaños de letra son variables CSS con el prefijo `--farol-`. También se pueden sobrescribir en tu propio CSS:

```css
:root {
  --farol-color-primary: light-dark(#0f766e, #5eead4);
}
```

Forzá un tema en toda la página o en un contenedor con `data-theme="light"` o `data-theme="dark"`.

## Funciones sueltas

La lógica de los componentes se exporta como funciones puras, sin DOM, así que también sirve en un Server Component (importalas desde `farol-ui`):

- Tablas: `sortRows`, `nextSort`, `filterRows`, `setColumnFilter`; `clickableRowProps` y `tableCellProps` para tus propias filas con `renderRow`.
- Fechas: `toIsoDate`, `parseIsoDate`, `isInRange`, `serializeDateRange`, `parseDateRange`; `formatDateText` y `parseDateText` convierten entre ISO y dd/mm/aaaa.
- Archivos: `validateFiles`, `matchesAccept`, `formatFileSize`.
- Búsqueda y texto: `normalizeSearchText` (minúsculas y sin tildes), `filterOptions`, `getInitials`, `getPageItems(page, pageCount)`.

## Compatibilidad con navegadores

El CSS publicado usa `light-dark()` nativo, así que necesita Chrome 123+, Firefox 120+ o Safari 17.5+ (mayo de 2024). En navegadores más viejos los colores no se aplican. A cambio, un `data-theme="light"` o `"dark"` en cualquier elemento (no solo en `<html>`) le da a esa zona su propio tema. Si tu build baja el CSS para navegadores viejos, puede aplanar `light-dark()` a `:root` y las zonas dejan de funcionar.

### Actualizar a 0.24

- Nuevo: `Tour`, una guía de primer uso.
- Los paneles abiertos (`Popover`, `DropdownMenu`, `Combobox`, `HelpTip`) siguen a su botón cuando algo aparece o se va más arriba.
- `DescriptionList` y `SelectionBar` ya no parten en dos renglones sus etiquetas y botones en el celular (0.23.1).
- Nuevo: `CopyButton`, `ThemeToggle`, `Grid` y el hook `useDebouncedValue`.
- `Tooltip`: una tabla con scroll ya no lo recorta y no se sale de la ventana: si del lado pedido no entra, usa otro. Tampoco hereda el `nowrap` ni las mayúsculas de donde está. Si tenías CSS para esto, lo podés borrar.
- `Select`: `options` y `emptyLabel`. `Input`: `startText` y `endText` ("$", "%"). `Text`: `maxLines`. `Button`: `variant="danger-ghost"`.
- `PageHeader` y `Modal` parten una palabra más ancha que la pantalla en vez de desbordar.
- Arreglos de contraste (0.24.1): el texto de ejemplo de los campos usa el color del texto secundario, sus bordes (`--farol-color-border-strong`) son un poco más marcados, y el anillo de foco se ve sobre el día elegido del calendario y sobre la pestaña activa `block`, que además conserva su color al pasar el mouse. Si tenías un color para `::placeholder`, lo podés borrar.

### Actualizar a 0.23

- `Combobox`: la lista flota por encima de todo, así que un `Modal` o una tabla con scroll ya no la recortan, y se abre al hacer clic en el campo. Con las flechas, la opción activa queda siempre a la vista. Con el texto vacío, Enter ya no elige la primera. Si tenías CSS para hacerle lugar a la lista, lo podés borrar.
- `Combobox`: `name` (envía el valor), `onClear` (permite quitar la elección vaciando el texto) y `maxOptions` (para listas de cientos).
- `Input` con `type="date"`, `month`, `time` o `datetime-local` ya no se sale de su columna en iPhone y su texto queda alineado con los demás campos. Si tenías CSS para eso, lo podés borrar.
- `RadioGroup`: `error` e `id`. `DropdownMenu`: `icon` y `description` en cada ítem; el ítem ahora es una fila flex, así que conviene mirar el CSS propio que le cambiaba la disposición.
- Nuevo: `SelectionBar`, `MultiCombobox`, `DescriptionList`, `Disclosure` y `ErrorSummary`.

### Actualizar a 0.22

- Los textos por defecto de `Modal`, `Dialog`, `Toast`, `Table` y `LoadMore` ahora están en español, como el resto de la librería. Si tu app está en inglés, pasalos: `closeLabel` en `Modal`, `labels` en `DialogProvider`, `closeLabel` y `regionLabel` en `ToastProvider`, `emptyMessage` en `Table`, `buttonLabel` y `formatSummary` en `LoadMore`. Los tests que buscan "Close" o "Dismiss" necesitan el texto nuevo.
- `Table` con `onRowClick`: las filas reciben el foco del teclado y se abren con Enter o Espacio, y muestran el cursor de mano y un fondo al pasar el mouse. Con `renderRow`, poné `clickableRowProps(onActivate)` en tu `<tr>`.
- `Table`: en una columna numérica que ordena, la flecha va antes del título, que así queda alineado con los importes. Los estilos de las celdas ya no alcanzan a una tabla anidada en una celda. `density="compact"` es nueva.
- `StatCard` alinea su contenido arriba y no al medio, y `Card` también su ícono. `TableToolbar` alinea los controles por abajo cuando un filtro muestra su etiqueta, y apila los campos en el celular. Si tenías CSS para algo de esto, lo podés borrar.
- `TableToolbar`: lo que se escribe en el buscador antes de que termine de cargar una página armada en el servidor ahora llega a `onSearchChange` al montar.
- `Modal`: en Safari, al cerrar, el foco vuelve al botón que lo abrió.
- `prompt()` deja el foco en el campo y no en el botón de cerrar.
- Nuevo: `TextLink`, `ToggleChip`, `DateInput`, `onSubmit` en `Modal` (el contenido y el pie pasan a ser un formulario) y `onConfirm` en `confirm()` (el diálogo espera la acción y muestra su error). `onClearAll` es opcional en `FilterChips`.
- Nuevo `HelpTip` (un botón "?" con una explicación breve) y `help` en los campos, que lo pone junto a la etiqueta. Si habías puesto un ícono de ayuda dentro de `label`, `help` lo reemplaza y queda fuera del nombre del campo.
- Nuevo `BottomNav` (secciones fijas abajo en el celular) y `linkComponent` en `BottomNav`, `Navbar`, `Sidebar` y `Breadcrumbs`: pasá el `Link` de Next y cambiar de página ya no recarga.
- `Table`: `mobileLayout="cards"` convierte cada fila en una tarjeta en el celular. El fondo al pasar el mouse de las filas que se abren pesa menos en la cascada y sale de `--farol-table-row-hover-bg`, así que ahora puede ganar el fondo que les hayas puesto.
- `StatCard`: `mobileLayout="compact"` la achica en el celular y deja `hint` solo para lectores de pantalla, así entran varias por fila.
- `labelPosition="side"` en los campos y `variant="header"` en `Tabs`.
- Nuevo `ConfirmDialog`, que se controla con `open`, y `cancelLabel` en `confirm()` y `prompt()`. En `confirm()` el foco ahora empieza en el botón de cancelar y no en el de cerrar; Enter sigue cancelando.
- `Tooltip`: Escape lo oculta sin cerrar el `Modal` que lo contiene. El bundler ahora descarta los componentes que no importás: usar solo `Button` pasa de unos 4,5 kB a 0,7 kB de JS (gzip). En `DateRangePicker`, los días del mes anterior y del siguiente se leen con buen contraste.

### Actualizar a 0.21

- Componentes nuevos `TablePagination` (filas por página, filas visibles y números de página debajo de una `Table`) y `FilterChips` (filtros aplicados como chips que se quitan). No hay nada que cambiar.

### Actualizar a 0.20

- `DropdownMenu`: la flecha abajo y la flecha arriba sobre el botón abren el menú (en el primer y en el último ítem), y escribir una letra salta al ítem que empieza con ella. No hay nada que cambiar; si tu botón tiene su propio `onKeyDown`, corre primero y puede hacer `preventDefault()` para que el menú no se abra.

### Actualizar a 0.19

- Entrada nueva `farol-ui/client`: toda la API marcada con `"use client"`, para Server Components. `farol-ui` queda como estaba.

### Actualizar a 0.15

- `FileUpload` oculta por defecto el texto nativo con el nombre del archivo (los archivos ya se listan debajo). Pasar `hideFileName={false}` para dejarlo.
- `createTheme` avisa en desarrollo si el primario tiene casi el mismo tono que un color de estado.

## Desarrollo

```bash
npm install
npm run storybook   # galería de componentes con cambio claro/oscuro en http://localhost:6006 (también publicada en https://biancaartola.github.io/farol-ui/)
npm run deuda       # código duplicado (jscpd, falla si pasa de 3 %) y código sin uso (knip)
npm run build-storybook && npm run historias   # abre todas las historias en un navegador: errores de consola, accesibilidad y desborde (antes: npx playwright install chromium)
npm run verificar   # lint, tipos, tests y build
```

TypeScript está instalado dos veces a propósito: `typescript` es un alias de TypeScript 6 (el que soporta `typescript-eslint`) y `@typescript/native` es TypeScript 7, que aporta el binario `tsc`. `eslint-plugin-jsx-a11y` todavía no declara soporte para ESLint 10, por eso `package.json` tiene una entrada `overrides`; el lint y los tests funcionan con ella. Se quitan las dos cosas cuando los paquetes se pongan al día.

## Licencia

MIT
