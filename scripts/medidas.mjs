// Detalles que una vez salieron mal y que ni axe ni un test en jsdom ven. Cada medida abre una
// historia y devuelve los valores que tienen que coincidir entre sí (se comparan con 1 px de
// margen). Corren dentro del navegador: no pueden usar nada de afuera de su función.
//
// Para sumar una: una historia que muestre el caso y una función que lea lo que se desalineó.

export const MEDIDAS = [
  {
    // 0.21: StatCard centraba su contenido y, con textos de distinto largo, los títulos bailaban.
    historia: "components-statcard--uneven-row",
    mensaje: "las etiquetas de las tarjetas no están a la misma altura",
    medir: () =>
      [...document.querySelectorAll('[class*="_label_"]')].map(
        (etiqueta) => etiqueta.getBoundingClientRect().top,
      ),
  },
  {
    // 0.21: TableToolbar centraba los controles y el que tenía etiqueta a la vista quedaba corrido.
    historia: "components-tabletoolbar--with-fields",
    mensaje: "los controles de la barra no están en una línea",
    medir: () =>
      [...document.querySelectorAll(".story-frame :is(input, select)")].map(
        (control) => control.getBoundingClientRect().bottom,
      ),
  },
  {
    // 0.21: la flecha de orden iba después del título y lo corría respecto de los importes.
    historia: "components-table--sortable",
    mensaje:
      "el título de la columna numérica no está alineado con los importes",
    medir: () =>
      [
        ...document.querySelectorAll(
          'th[class*="_numeric_"], td[class*="_numeric_"]',
        ),
      ].map((celda) => {
        const textos = document.createTreeWalker(celda, NodeFilter.SHOW_TEXT);
        const rango = document.createRange();
        rango.selectNodeContents(textos.nextNode());
        return rango.getBoundingClientRect().right;
      }),
  },
  {
    // 0.5.0: con `renderRow` las celdas las dibuja la app y quedaban sin el relleno de la tabla.
    historia: "components-table--custom-row",
    mensaje: "las celdas de renderRow no llevan el relleno de la tabla",
    medir: () =>
      [...document.querySelectorAll(".story-frame :is(th, td)")].map((celda) =>
        parseFloat(getComputedStyle(celda).paddingLeft),
      ),
  },
  {
    // 0.21: Card centraba el ícono con el texto y, según el largo de la descripción, cada uno quedaba a otra altura.
    historia: "components-card--icons-in-a-row",
    mensaje: "los íconos de las tarjetas no están a la misma altura",
    medir: () =>
      [...document.querySelectorAll('.story-frame [class*="_icon_"]')].map(
        (icono) => icono.getBoundingClientRect().top,
      ),
  },
  {
    // 0.4.0: Card atenuaba todo su contenido, también los formularios y tablas que llevara adentro.
    historia: "components-card--default",
    mensaje: "el contenido de la tarjeta no tiene el color del texto",
    medir: () =>
      [
        document.querySelector(".story-frame"),
        document.querySelector(".story-frame article").lastElementChild,
      ].flatMap((elemento) =>
        getComputedStyle(elemento)
          .color.match(/[\d.]+/g)
          .map(Number)
          .reduce((suma, canal) => suma + canal, 0),
      ),
  },
];
