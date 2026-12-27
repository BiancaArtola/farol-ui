// @vitest-environment node
import { resolve } from "node:path";
import { ESLint } from "eslint";
import stylelint from "stylelint";
import { describe, expect, it } from "vitest";

// Caso real: las reglas propias son selectores y expresiones regulares. Si una deja de encontrar lo
// suyo (por un cambio de versión o al retocarla), el lint sigue en verde y nadie se entera. Cada
// caso es el código que llegó a publicarse con el error.
const COMPONENTE = "src/components/Ejemplo/Ejemplo.tsx";
const eslint = new ESLint({ cwd: resolve(import.meta.dirname, "..") });

const erroresDe = async (codigo: string, archivo = COMPONENTE) => {
  const [resultado] = await eslint.lintText(codigo, { filePath: archivo });
  return resultado.messages
    .filter(({ ruleId }) => ruleId === "no-restricted-syntax")
    .map(({ message }) => message)
    .join("\n");
};

describe("reglas de ESLint", () => {
  it.each([
    [
      "Escape escuchado por fuera de la pila",
      'document.addEventListener("keydown", cerrar);',
      /capa de arriba/,
    ],
    [
      "fila que solo se abre con clic",
      "export const Fila = () => <tr onClick={abrir}><td /></tr>;",
      /teclado/,
    ],
    [
      "flecha como carácter en el JSX",
      "export const Flecha = () => <span>↕</span>;",
      /SVG/,
    ],
    [
      "flecha como carácter en una expresión",
      'export const flecha = orden === "asc" ? "▲" : "▼";',
      /SVG/,
    ],
    [
      "texto por defecto en inglés",
      'export const Aviso = ({ closeLabel = "Dismiss" }) => closeLabel;',
      /español/,
    ],
    [
      "plantilla en inglés",
      "export const resumen = `Showing ${visible} of ${total}`;",
      /español/,
    ],
  ])("frena: %s", async (_caso, codigo, mensaje) => {
    expect(await erroresDe(codigo)).toMatch(mensaje);
  });

  it.each([
    [
      "la pila de Modal escucha el teclado",
      'document.addEventListener("keydown", cerrar);',
      "src/components/Modal/Modal.tsx",
    ],
    [
      "una fila con teclado",
      "export const Fila = () => <tr onClick={abrir} onKeyDown={abrir}><td /></tr>;",
      COMPONENTE,
    ],
    [
      "textos en español",
      'export const Aviso = ({ closeLabel = "Cerrar" }) => closeLabel;',
      COMPONENTE,
    ],
  ])("deja pasar: %s", async (_caso, codigo, archivo) => {
    expect(await erroresDe(codigo, archivo)).toBe("");
  });
});

const reglasCssDe = async (codigo: string) => {
  const { results } = await stylelint.lint({
    code: codigo,
    // Un archivo que no existe, en una carpeta que sí: `composes` se resuelve desde ahí.
    codeFilename: resolve(
      import.meta.dirname,
      "../src/components/PageHeader/Ejemplo.module.css",
    ),
    cwd: resolve(import.meta.dirname, ".."),
  });
  return results[0].warnings.map(({ rule }) => rule);
};

describe("reglas de CSS", () => {
  it.each([
    [
      "farol/sin-pisar-compuestas",
      '.title { composes: title from "../../styles/text.module.css"; font-size: 1.5rem; }',
    ],
    [
      "farol/sin-pisar-compuestas",
      '.title { composes: title from "../../styles/text.module.css"; }\n.title { font-size: 1.5rem; }',
    ],
    [
      "farol/panel-fijo",
      ".panel { position: absolute; z-index: var(--farol-z-popover, 900); }",
    ],
    [
      "farol/panel-fijo",
      '.panel { composes: floating from "../../styles/surface.module.css"; position: absolute; }',
    ],
    ["farol/tabla-sin-descendientes", ".table td { padding: 0; }"],
    [
      "farol/tabla-sin-descendientes",
      ".table > tbody .fila td { padding: 0; }",
    ],
    [
      "declaration-property-value-disallowed-list",
      ".title { text-transform: capitalize; }",
    ],
  ])("%s frena: %s", async (regla, codigo) => {
    expect(await reglasCssDe(codigo)).toEqual([regla]);
  });

  it.each([
    '.title { composes: title from "../../styles/text.module.css"; }\n.pageHeader .title { font-size: 1.5rem; }',
    ".punto { position: absolute; top: 0; }",
    ".table > tbody > tr > td { padding: 0; }",
    ".title::first-letter { text-transform: uppercase; }",
  ])("deja pasar: %s", async (codigo) => {
    expect(await reglasCssDe(codigo)).toEqual([]);
  });

  it("una excepción sin motivo no vale", async () => {
    const [resultado] = (
      await stylelint.lint({
        code: ".panel {\n  /* stylelint-disable-next-line farol/panel-fijo */\n  position: absolute;\n  z-index: var(--farol-z-popover);\n}",
        cwd: resolve(import.meta.dirname, ".."),
      })
    ).results;
    expect(resultado.warnings.map(({ rule }) => rule)).toEqual([
      "--report-descriptionless-disables",
    ]);
  });
});
