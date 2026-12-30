// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import typescript from "typescript";
import { describe, expect, it } from "vitest";
import * as principal from "./index";

// Caso real: en la 0.21 faltaban en los README `Radio`, `UserMenu` y `CloseButton` (y
// `DateRangePicker` solo en español), y en llms.txt props como `keepFiles` o `formatValue`. La
// documentación viaja en el paquete: lo que no figura ahí, quien usa la librería lo arma a mano.
const RAIZ = resolve(import.meta.dirname, "..");
const leer = (archivo: string) => readFileSync(resolve(RAIZ, archivo), "utf8");
const DOCUMENTOS = {
  "llms.txt": leer("llms.txt"),
  "README.md": leer("README.md"),
  "README.es.md": leer("README.es.md"),
};

/** Función o, si acepta `ref`, el objeto de `forwardRef`. */
const esComponente = (valor: unknown) =>
  typeof valor === "function" ||
  (typeof valor === "object" && valor !== null && "$$typeof" in valor);

const componentes = Object.entries(principal)
  .filter(
    ([nombre, valor]) => /^[A-Z][a-z]/.test(nombre) && esComponente(valor),
  )
  .map(([nombre]) => nombre);

// Funciones sueltas y hooks: empiezan en minúscula.
const funciones = Object.entries(principal)
  .filter(
    ([nombre, valor]) => /^[a-z]/.test(nombre) && typeof valor === "function",
  )
  .map(([nombre]) => nombre);

// Props que no son del componente: las explica la sección general o React.
const PROPS_COMUNES = ["children", "className"];

/** Las props propias de cada componente exportado, leídas de su `interface XxxProps`. */
const propsPorComponente = () => {
  const indice = typescript.createSourceFile(
    "index.ts",
    leer("src/index.ts"),
    typescript.ScriptTarget.Latest,
  );
  const props: [componente: string, prop: string][] = [];
  for (const sentencia of indice.statements) {
    if (
      !typescript.isExportDeclaration(sentencia) ||
      !sentencia.moduleSpecifier ||
      !typescript.isStringLiteral(sentencia.moduleSpecifier) ||
      !sentencia.exportClause ||
      !typescript.isNamedExports(sentencia.exportClause)
    ) {
      continue;
    }
    const exportados = sentencia.exportClause.elements.map(
      ({ name }) => name.text,
    );
    const interfaces = exportados.filter(
      (nombre) =>
        nombre.endsWith("Props") &&
        componentes.includes(nombre.replace(/Props$/, "")),
    );
    if (interfaces.length === 0) {
      continue;
    }
    const ruta = `src/${sentencia.moduleSpecifier.text}.tsx`;
    const archivo = typescript.createSourceFile(
      ruta,
      leer(ruta),
      typescript.ScriptTarget.Latest,
      false,
      typescript.ScriptKind.TSX,
    );
    archivo.forEachChild((nodo) => {
      if (
        !typescript.isInterfaceDeclaration(nodo) ||
        !interfaces.includes(nodo.name.text)
      ) {
        return;
      }
      const componente = nodo.name.text.replace(/Props$/, "");
      for (const { name } of nodo.members) {
        if (name && typescript.isIdentifier(name)) {
          props.push([componente, name.text]);
        }
      }
    });
  }
  return props.filter(([, prop]) => !PROPS_COMUNES.includes(prop));
};

/** Los párrafos de llms.txt que hablan del componente. */
const parrafosDe = (componente: string) =>
  DOCUMENTOS["llms.txt"]
    .split("\n")
    .filter((linea) => new RegExp(`\`${componente}\\b`).test(linea))
    .join("\n");

describe("documentación del paquete", () => {
  it("encuentra los componentes y sus props", () => {
    expect(componentes.length).toBeGreaterThan(50);
    expect(propsPorComponente().length).toBeGreaterThan(150);
    expect(funciones.length).toBeGreaterThan(20);
  });

  it.each(Object.entries(DOCUMENTOS))(
    "%s nombra cada componente exportado",
    (_archivo, texto) => {
      const faltan = componentes.filter(
        (nombre) => !new RegExp(`\`${nombre}\\b`).test(texto),
      );
      expect(faltan).toEqual([]);
    },
  );

  // Caso real: en la 0.22 faltaban en los README `validateFiles`, `filterRows` o `parseDateText`.
  it.each(Object.entries(DOCUMENTOS))(
    "%s nombra cada función exportada",
    (_archivo, texto) => {
      const faltan = funciones.filter(
        (nombre) => !new RegExp(`\\b${nombre}\\b`).test(texto),
      );
      expect(faltan).toEqual([]);
    },
  );

  it("llms.txt nombra cada prop junto a su componente", () => {
    const faltan = propsPorComponente()
      .filter(
        ([componente, prop]) =>
          !new RegExp(`\\b${prop}\\b`).test(parrafosDe(componente)),
      )
      .map(([componente, prop]) => `${componente}: ${prop}`);
    expect(faltan).toEqual([]);
  });
});
