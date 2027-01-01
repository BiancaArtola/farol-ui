// Contraste que axe no mira: textos de ejemplo, bordes de los campos, mouse encima y foco.
// Corre dentro del navegador: no puede usar nada de afuera de la función.

/** Deja `window.contraste` listo para usar en la página. */
export const instalarContraste = () => {
  const MINIMO_TEXTO = 4.5;
  const MINIMO_CONTROL = 3;
  const CAMPOS =
    "select, textarea, input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=hidden])";
  const lienzo = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  });

  // Pinta los colores uno sobre otro: así se leen todos los formatos y las transparencias.
  const mezclar = (colores) => {
    lienzo.fillStyle = "#ffffff";
    lienzo.fillRect(0, 0, 1, 1);
    for (const color of colores) {
      lienzo.fillStyle = color;
      lienzo.fillRect(0, 0, 1, 1);
    }
    return [...lienzo.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const luminancia = (canales) => {
    const [rojo, verde, azul] = canales.map((canal) => {
      const unidad = canal / 255;
      return unidad <= 0.04045
        ? unidad / 12.92
        : ((unidad + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * rojo + 0.7152 * verde + 0.0722 * azul;
  };
  const fondosDe = (elemento) => {
    const fondos = [];
    for (let actual = elemento; actual; actual = actual.parentElement) {
      fondos.unshift(getComputedStyle(actual).backgroundColor);
    }
    return fondos;
  };
  const razon = (color, elemento) => {
    const fondos = fondosDe(elemento);
    const [clara, oscura] = [mezclar([...fondos, color]), mezclar(fondos)]
      .map(luminancia)
      .sort((una, otra) => otra - una);
    return (clara + 0.05) / (oscura + 0.05);
  };

  const problemasDe = (campo) => {
    const problemas = [];
    const anotar = (que, valor, minimo) => {
      if (valor < minimo) {
        problemas.push(
          `contraste: ${que} de "${campo.placeholder || campo.name || campo.id}" da ${valor.toFixed(2)}, mínimo ${minimo}`,
        );
      }
    };
    if (campo.placeholder) {
      const { color } = getComputedStyle(campo, "::placeholder");
      anotar("el texto de ejemplo", razon(color, campo), MINIMO_TEXTO);
    }
    // Con textos fijos ("$"), el borde es del grupo que envuelve al campo.
    const conBorde = [campo, campo.parentElement].find(
      (elemento) => parseFloat(getComputedStyle(elemento).borderTopWidth) > 0,
    );
    if (conBorde) {
      const { borderTopColor } = getComputedStyle(conBorde);
      anotar(
        "el borde",
        razon(borderTopColor, conBorde.parentElement),
        MINIMO_CONTROL,
      );
    }
    return problemas;
  };

  window.contraste = {
    /** Problemas de los campos a la vista. Los deshabilitados no cuentan: WCAG no les pide contraste. */
    campos: () =>
      [...document.querySelectorAll(CAMPOS)]
        .filter((campo) => !campo.disabled && campo.checkVisibility())
        .flatMap(problemasDe),
    texto: (elemento) => razon(getComputedStyle(elemento).color, elemento),
    /**
     * Contraste del anillo de foco con el fondo del elemento. Da 0 si no hay anillo o si llega
     * al borde: ahí, del color de la página, parece un elemento más chico y no un anillo.
     */
    anilloInterior: (elemento) => {
      const estilo = getComputedStyle(elemento);
      const rodeado =
        parseFloat(estilo.outlineOffset) + parseFloat(estilo.outlineWidth) < 0;
      return estilo.outlineStyle === "none" || !rodeado
        ? 0
        : razon(estilo.outlineColor, elemento);
    },
  };
};
