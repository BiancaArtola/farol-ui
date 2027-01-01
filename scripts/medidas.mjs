// Detalles que una vez salieron mal y que ni axe ni un test en jsdom ven. Cada medida abre una
// historia y devuelve los valores que tienen que coincidir entre sí (se comparan con 1 px de
// margen). Corren dentro del navegador: no pueden usar nada de afuera de su función.
//
// Para sumar una: una historia que muestre el caso y una función que lea lo que se desalineó.
// `mouseEncima` (un selector) deja el mouse ahí antes de medir; `window.contraste` viene de
// contraste.mjs.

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
  {
    // La flecha nativa del Select quedaba pegada al borde: se dibuja propia, con su espacio.
    historia: "components-select--default",
    mensaje: "la flecha del Select no es la propia o no tiene lugar",
    medir: () => {
      const estilo = getComputedStyle(document.querySelector("select"));
      const esPropia =
        estilo.appearance === "none" && estilo.backgroundImage !== "none";
      const sobraLugar =
        parseFloat(estilo.paddingRight) > parseFloat(estilo.paddingLeft) + 8;
      return [Number(esPropia && sobraLugar) * 100, 100];
    },
  },
  {
    // El nombre del archivo salía dos veces: el del navegador, cortado, y el de la lista.
    historia: "components-fileupload--default",
    mensaje: "se ve el texto nativo del selector de archivos (tamaño de letra)",
    medir: () => [
      parseFloat(
        getComputedStyle(document.querySelector('input[type="file"]')).fontSize,
      ),
      0,
    ],
  },
  {
    // `click()` no da el foco, igual que un clic en Safari: el diálogo no sabía a quién devolverlo.
    historia: "components-modal--dialog",
    mensaje: "al cerrar el diálogo, el foco no vuelve al botón que lo abrió",
    medir: async () => {
      const cuadro = () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
      const boton = document.querySelector(".story-frame button");
      boton.click();
      await cuadro();
      const abrio = document.querySelector('[role="dialog"]') !== null;
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      await cuadro();
      const volvio = document.activeElement === boton;
      boton.blur();
      return [Number(abrio && volvio) * 100, 100];
    },
  },
  {
    // 0.23.0: en el celular de Cota un detalle largo partía la etiqueta en dos ("Próxi/ma").
    historia: "components-descriptionlist--angosta",
    mensaje: "la etiqueta de un dato se parte en dos renglones",
    medir: () =>
      [...document.querySelectorAll(".story-frame dt")].map(
        (etiqueta) => etiqueta.getBoundingClientRect().height,
      ),
  },
  {
    // 0.23.0: en el celular la acción se partía en dos renglones en vez de bajar "Quitar selección".
    historia: "components-selectionbar--angosta",
    mensaje: "un botón de la barra se parte en dos renglones",
    medir: () =>
      [...document.querySelectorAll(".story-frame button")].map(
        (boton) => boton.getBoundingClientRect().height,
      ),
  },
  {
    // 0.23 y antes: el Tooltip se ubicaba sin mirar la ventana y una tabla con scroll lo recortaba.
    historia: "components-tooltip--en-una-tabla",
    mensaje: "la ayuda se sale de la ventana o la recorta la tabla",
    medir: async () => {
      const cuadro = () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
      const boton = document.querySelector(".story-frame button");
      boton.focus();
      await cuadro();
      const globo = document.querySelector('[role="tooltip"]');
      const caja = globo.getBoundingClientRect();
      const entra =
        caja.left >= 0 &&
        caja.top >= 0 &&
        caja.right <= window.innerWidth &&
        caja.bottom <= window.innerHeight;
      const suelto = getComputedStyle(globo).position === "fixed";
      boton.blur();
      await cuadro();
      return [Number(entra && suelto) * 100, 100];
    },
  },
  {
    // 0.23 y antes: un nombre sin espacios ensanchaba la página en el celular (Cota lo partía con CSS propio).
    historia: "components-pageheader--palabra-larga",
    mensaje: "un título sin espacios se sale de su lugar",
    medir: () => {
      const titulo = document.querySelector(".story-frame h1");
      return [titulo.scrollWidth, titulo.clientWidth];
    },
  },
  {
    // Un campo con "$" adentro tiene que medir lo mismo que uno común, para alinearse en una fila.
    historia: "components-input--with-texts",
    mensaje: "los campos con texto fijo no miden lo mismo que los demás",
    medir: () =>
      [...document.querySelectorAll(".story-frame input")].map(
        (campo) =>
          (campo.parentElement.dataset.farolField
            ? campo
            : campo.parentElement
          ).getBoundingClientRect().height,
      ),
  },
  {
    historia: "components-descriptionlist--etiqueta-larga",
    mensaje: "una etiqueta sin espacios se sale de la lista",
    medir: () =>
      [...document.querySelectorAll(".story-frame dt")].flatMap((etiqueta) => {
        const borde = etiqueta.closest("dl").getBoundingClientRect().right;
        const { right } = etiqueta.getBoundingClientRect();
        return [Math.max(0, right - borde), 0];
      }),
  },
  {
    // El campo con "$" mostraba dos anillos de foco: el del recuadro y otro adentro.
    historia: "components-input--with-texts",
    mensaje: "el campo con texto fijo muestra dos anillos de foco",
    medir: () => {
      const campo = document.querySelector(".story-frame input");
      campo.focus();
      const anillo = (elemento) =>
        Number(getComputedStyle(elemento).outlineStyle !== "none") * 100;
      const medidas = [anillo(campo.parentElement), 100 - anillo(campo), 100];
      campo.blur();
      return medidas;
    },
  },
  {
    // 0.24 y antes: el anillo de foco era del mismo color que el día elegido y no se veía.
    historia: "components-daterangepicker--default",
    mensaje: "el foco no se ve sobre el día elegido",
    medir: async () => {
      const dia = document.querySelector('.story-frame [class*="_day_"]');
      dia.click();
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      dia.focus();
      const seVe = ["light", "dark"].every((tema) => {
        document.documentElement.setAttribute("data-theme", tema);
        return window.contraste.anilloInterior(dia) >= 3;
      });
      const elegido = dia.className.includes("_edge_");
      dia.blur();
      return [Number(seVe && elegido) * 100, 100];
    },
  },
  {
    // 0.24 y antes: con pestañas `block` el anillo de foco era del color del fondo de la activa.
    historia: "theme-presets--presets",
    mensaje: "el foco no se ve sobre la pestaña activa",
    medir: () => {
      const activas = [
        ...document.querySelectorAll(
          '.story-frame [role="tab"][aria-selected="true"]',
        ),
      ];
      const seVen = activas.map((pestana) => {
        pestana.focus();
        const razon = window.contraste.anilloInterior(pestana);
        pestana.blur();
        return Number(razon >= 3) * 100;
      });
      return [...seVen, 100];
    },
  },
  {
    // 0.24 y antes: al pasar el mouse, la pestaña activa `block` tomaba el color del texto común.
    historia: "theme-presets--presets",
    mensaje: "la pestaña activa no se lee con el mouse encima",
    mouseEncima: '[role="tab"][aria-selected="true"] >> nth=-1',
    medir: () => {
      const pestana = document.querySelector('[role="tab"]:hover');
      return [Number(window.contraste.texto(pestana) >= 4.5) * 100, 100];
    },
  },
];
