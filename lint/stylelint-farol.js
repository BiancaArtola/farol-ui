// Reglas de CSS propias. Cada una frena un error que ya llegó a una versión publicada; el caso
// está arriba de cada regla. Se prueban en lint/lint.test.ts.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import postcss from "postcss";
import stylelint from "stylelint";

const COMPOSES = /^(?<clases>[\w\s-]+?)\s+from\s+["'](?<ruta>[^"']+)["']$/;
const UNA_CLASE = /^\.(?<clase>[\w-]+)$/;

/** Declara una regla sin opciones: se activa con `true`. `revisar` recibe la hoja y cómo avisar. */
const crearRegla = (nombre, mensaje, revisar) => {
  const ruleName = `farol/${nombre}`;
  const messages = stylelint.utils.ruleMessages(ruleName, {
    rejected: mensaje,
  });
  const ruleFunction = (primary) => (root, result) => {
    const esValida = stylelint.utils.validateOptions(result, ruleName, {
      actual: primary,
      possible: [true],
    });
    if (!esValida) {
      return;
    }
    revisar(root, (node, ...datos) =>
      stylelint.utils.report({
        ruleName,
        result,
        node,
        message: messages.rejected,
        messageArgs: datos,
      }),
    );
  };
  ruleFunction.ruleName = ruleName;
  ruleFunction.messages = messages;
  return stylelint.createPlugin(ruleName, ruleFunction);
};

/** Propiedades que declara una clase de otro archivo, incluidas las que ella misma compone. */
const propiedadesDe = (archivo, clase) => {
  const propiedades = new Set();
  postcss.parse(readFileSync(archivo, "utf8")).walkRules((regla) => {
    if (!regla.selectors.includes(`.${clase}`)) {
      return;
    }
    regla.each((nodo) => {
      if (nodo.type !== "decl") {
        return;
      }
      if (nodo.prop !== "composes") {
        propiedades.add(nodo.prop);
        return;
      }
      for (const [ruta, compuesta] of clasesCompuestas(nodo, archivo)) {
        propiedadesDe(ruta, compuesta).forEach((prop) => propiedades.add(prop));
      }
    });
  });
  return propiedades;
};

const clasesCompuestas = (declaracion, archivo) => {
  const { clases, ruta } = COMPOSES.exec(declaracion.value)?.groups ?? {};
  // Sin `from` la clase es del mismo archivo, donde el orden lo decide quien escribe.
  return ruta
    ? clases
        .split(/\s+/)
        .map((clase) => [resolve(dirname(archivo), ruta), clase])
    : [];
};

const seRelacionan = (una, otra) =>
  una === otra || una.startsWith(`${otra}-`) || otra.startsWith(`${una}-`);

// PageHeader (0.14): `.title` componía el título compartido (18 px) y declaba 24 px. Con el mismo
// peso gana el que queda último en el CSS empaquetado, y ese orden no lo decide el componente.
const sinPisarCompuestas = crearRegla(
  "sin-pisar-compuestas",
  (selector, prop) =>
    `"${selector}" declara "${prop}", que también viene de su "composes" de otro archivo: cuál gana depende del orden del CSS empaquetado. Subir el peso, por ejemplo ".contenedor ${selector}"`,
  (root, avisar) => {
    const archivo = root.source?.input.file;
    const compuestas = new Map();
    root.walkDecls("composes", (declaracion) => {
      const clase = UNA_CLASE.exec(declaracion.parent.selector)?.groups.clase;
      if (!clase || !archivo) {
        return;
      }
      const propiedades = compuestas.get(clase) ?? new Set();
      for (const [ruta, compuesta] of clasesCompuestas(declaracion, archivo)) {
        propiedadesDe(ruta, compuesta).forEach((prop) => propiedades.add(prop));
      }
      compuestas.set(clase, propiedades);
    });
    root.walkRules((regla) => {
      for (const selector of regla.selectors) {
        const clase = UNA_CLASE.exec(selector)?.groups.clase;
        const propiedades = [...(compuestas.get(clase) ?? [])];
        regla.each((nodo) => {
          if (
            nodo.type === "decl" &&
            propiedades.some((prop) => seRelacionan(prop, nodo.prop))
          ) {
            avisar(nodo, selector, nodo.prop);
          }
        });
      }
    });
  },
);

// DropdownMenu y Popover (hasta 0.16) y el filtro de Table: con `absolute`, el panel quedaba
// recortado por una tabla con scroll. Fijo y ubicado con `useFloatingPanel` no lo recorta nada.
const panelFijo = crearRegla(
  "panel-fijo",
  (selector) =>
    `"${selector}" flota sobre la página con "position: absolute": un contenedor con scroll lo recorta. Usar "position: fixed" con useFloatingPanel`,
  (root, avisar) => {
    root.walkDecls("position", (posicion) => {
      const flota = posicion.parent.some(
        ({ prop, value }) =>
          (prop === "z-index" && value.includes("--farol-z-popover")) ||
          (prop === "composes" && value.startsWith("floating ")),
      );
      if (flota && posicion.value === "absolute") {
        avisar(posicion, posicion.parent.selector);
      }
    });
  },
);

// Table (hasta 0.21): `.table td` alcanzaba también al calendario del filtro, que es otra tabla
// dentro de la cabecera.
const DESCENDIENTE_DE_TABLA = /[\w\])]\s+(?:t[hdr]|thead|tbody|tfoot|table)\b/;
const tablaSinDescendientes = crearRegla(
  "tabla-sin-descendientes",
  (selector) =>
    `"${selector}" alcanza también a una tabla anidada en una celda. Usar ">" entre los elementos de la tabla`,
  (root, avisar) => {
    root.walkRules((regla) => {
      const selector = regla.selectors.find((texto) =>
        DESCENDIENTE_DE_TABLA.test(texto),
      );
      if (selector) {
        avisar(regla, selector);
      }
    });
  },
);

export default [sinPisarCompuestas, panelFijo, tablaSinDescendientes];
