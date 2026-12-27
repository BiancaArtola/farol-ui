// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";
import { configDefaults } from "vitest/config";
import configuracion from "../vite.config";

const RAIZ = resolve(import.meta.dirname, "..");
const COPIA = ".claude/worktrees/otra-rama";

// Caso real: `.claude/worktrees` guarda copias enteras del repo de otras tareas. El lint y los tests
// las recorrían también, y fallaban por código que no era de esta rama.
describe("las copias del repo de otras tareas no se revisan", () => {
  it("en el lint", async () => {
    const eslint = new ESLint({ cwd: RAIZ });
    expect(await eslint.isPathIgnored(`${COPIA}/src/index.ts`)).toBe(true);
    expect(await eslint.isPathIgnored("src/index.ts")).toBe(false);
  });

  it("en los tests", () => {
    const excluidos = configuracion.test?.exclude ?? configDefaults.exclude;
    expect(
      excluidos.some((patron) => patron.startsWith(".claude/worktrees")),
    ).toBe(true);
  });
});

// Caso real: el CI tenía copiados los pasos de `verificar`. Cuando se sumó `comprobar-dist`, ese
// chequeo quedó solo en local y nunca corrió en un PR.
describe("lo que se exige en local también corre en GitHub", () => {
  const leer = (archivo: string) =>
    readFileSync(resolve(RAIZ, archivo), "utf8");

  it("en cada PR", () => {
    expect(leer(".github/workflows/ci.yml")).toMatch(
      /run: npm run verificar$/m,
    );
  });

  it("antes de publicar", () => {
    const { scripts } = JSON.parse(leer("package.json")) as {
      scripts: Record<string, string>;
    };
    expect(scripts.prepublishOnly).toBe("npm run verificar");
  });
});
