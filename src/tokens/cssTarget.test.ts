import { describe, expect, it } from "vitest";
import { CSS_TARGETS } from "../../vite.config";

// Primera versión de cada navegador con light-dark() nativo.
const MIN_LIGHT_DARK_VERSION: Record<string, number> = {
  chrome: 123,
  firefox: 120,
  safari: 17.5,
};

// Caso real (Cota): un `data-theme="light"` dentro de una página oscura no cambiaba nada porque
// lightningcss reemplazaba light-dark() por variables resueltas en :root. Con un objetivo de
// CSS más viejo que light-dark() vuelve el problema, así que se fija acá.
describe("objetivo de CSS del build", () => {
  it.each(CSS_TARGETS)("%s no es anterior a light-dark() nativo", (target) => {
    const [, browser, version] = /^([a-z]+)([\d.]+)$/.exec(target) ?? [];
    expect(Number(version)).toBeGreaterThanOrEqual(
      MIN_LIGHT_DARK_VERSION[browser],
    );
  });

  it("cubre los tres motores", () => {
    expect(CSS_TARGETS.map((target) => target.replace(/[\d.]+$/, ""))).toEqual(
      Object.keys(MIN_LIGHT_DARK_VERSION),
    );
  });
});
