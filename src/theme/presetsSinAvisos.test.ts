import { afterEach, describe, expect, it, vi } from "vitest";

// Los temas se arman al importar la librería: un aviso ahí le aparece a toda app que la use,
// aunque nunca elija ese tema, y no puede hacer nada para sacarlo.
describe("presets", () => {
  afterEach(() => vi.restoreAllMocks());

  it("importarlos no muestra avisos", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.resetModules();
    await import("./presets");
    expect(warn).not.toHaveBeenCalled();
  });
});
