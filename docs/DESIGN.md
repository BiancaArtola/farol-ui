# Principios de diseño

Qué priorizar cuando hay más de una forma razonable de hacer algo.

## Accesibilidad por defecto

- Todo control tiene nombre accesible, y la prop que lo da es obligatoria (`label`, `legend`,
  `caption`, `title`).
- Todo lo que se hace con mouse se hace con teclado, con foco visible (`--farol-color-focus`).
- Las capas manejan el foco y lo devuelven a quien las abrió. Escape cierra solo la de arriba.
- Primero el elemento HTML nativo; ARIA solo donde no alcanza.

## Claro y oscuro desde una sola fuente

- Cada color se declara una vez con `light-dark()` en `src/tokens/tokens.css`.
- Los componentes usan variables `--farol-*`, nunca colores sueltos.
- Contraste AA: 4,5:1 en texto y 3:1 en bordes y controles. Un par nuevo de colores se agrega
  a `src/tokens/tokens.test.ts`.

## API

- Seguir lo nativo: se aceptan los atributos HTML del elemento raíz y `className`.
- Una variante que falta se agrega al componente, no se resuelve en la app que lo usa.
- Lo que no toca el DOM (ordenar, filtrar, validar, calcular temas) es una función pura
  exportada y con tests, usable desde un Server Component.
- El componente no decide sobre los datos: `Table` no ordena ni filtra, `TablePagination`
  no recorta filas.
- Los textos visibles tienen valor por defecto en español y se pueden reemplazar por props.

## Liviana

- CSS Modules plano, sin librerías de estilos ni de íconos (los íconos son SVG propios).
- Antes de sumar un componente, comprobar que no se resuelve combinando los existentes.
